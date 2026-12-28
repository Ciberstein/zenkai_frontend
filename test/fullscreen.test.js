import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enterNativeFullscreen } from '../src/utils/player.util.js';

const makeVideo = () => Object.assign(new EventTarget(), {
  textTracks: [
    { id: 'zk-1', mode: 'hidden' },
    { id: 'zk-2', mode: 'disabled' },
    { id: 'manifest', mode: 'hidden' },
  ],
  webkitEnterFullscreen() {},
});

const modes = (video) => video.textTracks.map((track) => track.mode);

test('native fullscreen shows only the active Zenkai track and restores the inline selection', () => {
  const video = makeVideo();
  const before = modes(video);
  let during;
  video.webkitEnterFullscreen = () => { during = modes(video); };
  assert.equal(enterNativeFullscreen(video), true);
  assert.deepEqual(during, ['showing', 'disabled', 'hidden']);
  video.textTracks[1].mode = 'showing';
  video.dispatchEvent(new Event('webkitendfullscreen'));
  assert.deepEqual(modes(video), before);
  video.textTracks[0].mode = 'disabled';
  video.dispatchEvent(new Event('emptied'));
  assert.equal(video.textTracks[0].mode, 'disabled');
});

test('unavailable or rejected fullscreen allows fallback without leaving native captions on', () => {
  const video = makeVideo();
  const before = modes(video);
  assert.equal(enterNativeFullscreen(null), false);
  assert.equal(enterNativeFullscreen({}), false);
  video.webkitSupportsFullscreen = false;
  assert.equal(enterNativeFullscreen(video), false);
  video.webkitSupportsFullscreen = true;
  video.webkitEnterFullscreen = () => { throw new Error('denied'); };
  assert.equal(enterNativeFullscreen(video), false);
  assert.deepEqual(modes(video), before);
  video.textTracks[0].mode = 'disabled';
  video.dispatchEvent(new Event('webkitendfullscreen'));
  assert.equal(video.textTracks[0].mode, 'disabled');
});

test('disabled captions stay off and changing source cleans up native mode', () => {
  const video = makeVideo();
  video.textTracks[0].mode = 'disabled';
  const before = modes(video);
  assert.equal(enterNativeFullscreen(video), true);
  assert.deepEqual(modes(video), before);
  video.dispatchEvent(new Event('emptied'));
  video.textTracks[0].mode = 'hidden';
  assert.equal(enterNativeFullscreen(video), true);
  video.dispatchEvent(new Event('emptied'));
  assert.equal(video.textTracks[0].mode, 'hidden');
});
