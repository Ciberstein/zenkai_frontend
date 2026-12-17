import React from 'react'

// ─── useUpscale ───────────────────────────────────────────────────────────────

// Mejora de imagen en el navegador (Anime4K sobre WebGPU) para videos de baja resolucion: cada fotograma
// pasa por una red de reescalado x2 y se dibuja en un canvas colocado sobre el <video>. Es una opcion del
// espectador (Premium), apagada de serie; la libreria pesa varios MB, asi que solo se descarga al activarla.
//
// La libreria trae su propio bucle de dibujo, pero no se puede detener: aqui se usan solo sus pipelines y el
// bucle es propio, para poder apagarlo (y soltar la GPU) en cuanto se desactiva.

// Dibuja la textura reescalada en el canvas.
const SHADER = `
struct Out { @builtin(position) pos: vec4f, @location(0) uv: vec2f };

@vertex fn vert(@builtin(vertex_index) i: u32) -> Out {
  var p = array<vec2f, 6>(vec2f(-1, -1), vec2f(1, -1), vec2f(-1, 1), vec2f(-1, 1), vec2f(1, -1), vec2f(1, 1));
  var o: Out;
  o.pos = vec4f(p[i], 0, 1);
  o.uv = vec2f((p[i].x + 1) / 2, (1 - p[i].y) / 2);
  return o;
}

@group(0) @binding(0) var smp: sampler;
@group(0) @binding(1) var tex: texture_2d<f32>;

@fragment fn frag(i: Out) -> @location(0) vec4f { return textureSample(tex, smp, i.uv); }
`;

// Por debajo de esto el video se considera de baja resolucion; de 720p en adelante no hace falta.
export const LOW_HEIGHT = 720;

export const supported = () => typeof navigator !== 'undefined' && Boolean(navigator.gpu);

// Arranca el reescalado de `video` en `canvas`. Devuelve { stop }. Lanza si WebGPU o el video no lo permiten.
const start = async (video, canvas, fail) => {
  const { ModeA } = await import('anime4k-webgpu');

  const adapter = await navigator.gpu.requestAdapter();
  if (!adapter) throw new Error('Tu navegador no puede usar la GPU para esto');

  const device = await adapter.requestDevice();
  const context = canvas.getContext('webgpu');
  const format = navigator.gpu.getPreferredCanvasFormat();
  context.configure({ device, format, alphaMode: 'opaque' });

  let width = 0;
  let height = 0;
  let input = null;
  let pipeline = null;
  let bind = null;
  let draw = null;
  let handle = null;
  let stopped = false;

  const sampler = device.createSampler({ magFilter: 'linear', minFilter: 'linear' });
  const layout = device.createBindGroupLayout({ entries: [
    { binding: 0, visibility: GPUShaderStage.FRAGMENT, sampler: {} },
    { binding: 1, visibility: GPUShaderStage.FRAGMENT, texture: {} },
  ] });
  const module = device.createShaderModule({ code: SHADER });

  draw = device.createRenderPipeline({
    layout: device.createPipelineLayout({ bindGroupLayouts: [layout] }),
    vertex: { module, entryPoint: 'vert' },
    fragment: { module, entryPoint: 'frag', targets: [{ format }] },
    primitive: { topology: 'triangle-list' },
  });

  // Las texturas dependen del tamano del video (que cambia si el reproductor cambia de calidad).
  const build = () => {
    input?.destroy();

    width = video.videoWidth;
    height = video.videoHeight;
    input = device.createTexture({
      size: [width, height, 1],
      format: 'rgba16float',
      usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT,
    });

    // Modo A de Anime4K: primero limpia (restaura) y luego escala x2. Es el que mas se nota; CNNx2M solo escala
    // y apenas se distingue del escalado normal del navegador.
    pipeline = new ModeA({
      device,
      inputTexture: input,
      nativeDimensions: { width, height },
      targetDimensions: { width: width * 2, height: height * 2 },
    });
    bind = device.createBindGroup({ layout, entries: [
      { binding: 0, resource: sampler },
      { binding: 1, resource: pipeline.getOutputTexture().createView() },
    ] });

    canvas.width = width * 2;
    canvas.height = height * 2;
  };

  const draw1 = () => {
    if (!video.videoWidth || !video.videoHeight) return;
    if (video.videoWidth !== width || video.videoHeight !== height) build();

    device.queue.copyExternalImageToTexture({ source: video }, { texture: input }, [width, height]);

    const encoder = device.createCommandEncoder();
    pipeline.pass(encoder);

    const pass = encoder.beginRenderPass({ colorAttachments: [{
      view: context.getCurrentTexture().createView(), clearValue: { r: 0, g: 0, b: 0, a: 1 }, loadOp: 'clear', storeOp: 'store',
    }] });
    pass.setPipeline(draw);
    pass.setBindGroup(0, bind);
    pass.draw(6);
    pass.end();

    device.queue.submit([encoder.finish()]);
  };

  const frame = () => {
    if (stopped) return;

    try {
      draw1();
    } catch (err) {
      // Lo tipico: el video viene de otro dominio sin CORS y el navegador no deja leer sus fotogramas.
      stopped = true;
      fail(err.name === 'SecurityError' ? 'Este video no permite la mejora de imagen' : 'No se pudo activar la mejora de imagen');
      return;
    }

    handle = video.requestVideoFrameCallback(frame);
  };

  handle = video.requestVideoFrameCallback(frame);

  // Un video cargado y en pausa (o recien buscado) no emite fotogramas hasta que se mueve: se pide uno.
  const kick = () => { if (!stopped && video.readyState >= 2) { video.cancelVideoFrameCallback(handle); frame(); } };
  video.addEventListener('seeked', kick);
  video.addEventListener('loadeddata', kick);
  kick();

  return {
    stop: () => {
      stopped = true;
      video.cancelVideoFrameCallback(handle);
      video.removeEventListener('seeked', kick);
      video.removeEventListener('loadeddata', kick);
      input?.destroy();
      device.destroy();
    },
  };
};

// `active`: activa el reescalado sobre el canvas. Cualquier fallo (sin WebGPU, video sin CORS...) lo apaga y
// deja el motivo en `error`, y el reproductor sigue con el video normal.
const useUpscale = ({ video, canvas, active }) => {
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    if (!active) { setError(null); return; }

    const node = video.current;
    const target = canvas.current;
    if (!node || !target || !supported() || !('requestVideoFrameCallback' in node)) return;

    let session = null;
    let alive = true;
    setError(null);

    start(node, target, (message) => { if (alive) setError(message); })
      .then((result) => { if (alive) session = result; else result.stop(); })
      .catch((err) => { if (alive) setError(err.message || 'No se pudo activar la mejora de imagen'); });

    return () => { alive = false; session?.stop(); };
  }, [active, video, canvas]);

  return { error };
};

export default useUpscale;
