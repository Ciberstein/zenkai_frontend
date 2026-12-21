import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { configureStore } from '@reduxjs/toolkit';

const vite = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false }, optimizeDeps: { noDiscovery: true } });
after(() => vite.close());
const { default: api } = await vite.ssrLoadModule('/src/api/axios.js');
const { default: resume, changeResumeVisibility } = await vite.ssrLoadModule('/src/store/slices/resume.slice.js');
const { default: player } = await vite.ssrLoadModule('/src/services/player.services.js');
const entry = { id: 7, animeId: 10 };
const other = { id: 8, animeId: 20 };
const store = () => configureStore({ reducer: { resume }, preloadedState: { resume: [entry, other] } });

test('hide immediately, then refill and undo from server order', async t => {
  const state = store();
  const patch = t.mock.method(api, 'patch', async () => ({}));
  let data = [other, { id: 9, animeId: 30 }];
  t.mock.method(api, 'get', async () => ({ data }));
  const pending = state.dispatch(changeResumeVisibility(10, true));
  assert.deepEqual(state.getState().resume, [other]);
  await pending;
  assert.deepEqual(state.getState().resume, data);
  data = [entry, other];
  await state.dispatch(changeResumeVisibility(10, false));
  assert.deepEqual(state.getState().resume, data);
  assert.deepEqual(patch.mock.calls.map(c => c.arguments), [true, false].map(hidden =>
    ['/api/v1/me/history/resume/10', { hidden }]));
});

test('failed hide restores the original cards', async t => {
  const state = store();
  t.mock.method(api, 'patch', async () => { throw new Error('offline'); });
  await assert.rejects(state.dispatch(changeResumeVisibility(10, true)), /offline/);
  assert.deepEqual(state.getState().resume, [entry, other]);
});

test('only actual playback is flagged in progress reports', async t => {
  const post = t.mock.method(api, 'post', async () => ({}));
  for (const played of [undefined, false, true]) {
    await player.progress({ episodeId: 7, progress: 12.5, duration: 100, played });
    assert.equal(post.mock.calls.at(-1).arguments[1].played, played === true);
  }
});

test('a failed undo keeps the title hidden and allows retry', async t => {
  const state = store();
  const patch = t.mock.method(api, 'patch', async () => ({}));
  const get = t.mock.method(api, 'get', async () => ({ data: [other] }));
  await state.dispatch(changeResumeVisibility(10, true));
  patch.mock.mockImplementationOnce(async () => { throw new Error('offline'); });
  await assert.rejects(state.dispatch(changeResumeVisibility(10, false)), /offline/);
  assert.deepEqual(state.getState().resume, [other]);
  get.mock.mockImplementation(async () => ({ data: [entry, other] }));
  await state.dispatch(changeResumeVisibility(10, false));
  assert.deepEqual(state.getState().resume, [entry, other]);
});
