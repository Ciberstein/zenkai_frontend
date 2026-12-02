// ─── remoteVideo ──────────────────────────────────────────────────────────────

// Un «video» que en realidad es la TV. Tiene lo mismo que usa PlayerControls de un <video> (tiempo,
// pausa, volumen, saltos y sus eventos), pero lee y manda las ordenes al reproductor remoto de Google
// Cast. Asi, mientras se transmite, los controles de siempre manejan la TV sin saberlo.
//
// `player` y `controller` son refs al RemotePlayer y su controlador (llegan cuando carga el SDK).

// Al empezar a transmitir los controles fijan el volumen guardado del navegador: eso no debe tocar el
// de la TV, que es de la sala. Solo cuenta lo que se mueve despues.
const SETTLE_MS = 600;

const createRemoteVideo = ({ player, controller, local }) => {

  const target = new EventTarget();
  const emit = (name) => target.dispatchEvent(new Event(name));

  // `seen`/`last`: si la TV ya reprodujo este video y hasta donde llego (para saber que acabo cuando no lo dice).
  const snap = { time: 0, at: 0, duration: 0, state: 'IDLE', paused: true, finished: false, volume: 1, muted: false, activatedAt: 0, seen: false, last: 0 };

  const position = () => {
    const base = snap.time + (snap.state === 'PLAYING' ? (performance.now() - snap.at) / 1000 : 0);
    return snap.duration ? Math.min(base, snap.duration) : base;
  };

  const settled = () => performance.now() - snap.activatedAt > SETTLE_MS;

  const video = {
    addEventListener: (...args) => target.addEventListener(...args),
    removeEventListener: (...args) => target.removeEventListener(...args),

    get currentTime() { return position(); },
    set currentTime(seconds) {
      if (!player.current) return;

      player.current.currentTime = seconds;
      controller.current.seek();

      snap.time = seconds;
      snap.at = performance.now();
      emit('timeupdate');
    },

    get duration() { return snap.duration > 0 ? snap.duration : NaN; },
    get paused() { return snap.paused; },
    get ended() { return snap.finished; },
    // Siempre listo: el "cargando" de la TV no se muestra en el reproductor.
    get readyState() { return 4; },

    get volume() { return snap.volume; },
    set volume(value) {
      if (!player.current || !settled()) return;

      player.current.volumeLevel = value;
      controller.current.setVolumeLevel();
      snap.volume = value;
      emit('volumechange');
    },

    get muted() { return snap.muted; },
    set muted(value) {
      if (!player.current || !settled() || player.current.isMuted === value) return;

      controller.current.muteOrUnmute();
      snap.muted = value;
      emit('volumechange');
    },

    // La TV no cambia de velocidad.
    get playbackRate() { return 1; },
    set playbackRate(_value) {},

    buffered: { length: 0, end: () => 0 },
    textTracks: [],

    play: () => { if (snap.paused) controller.current?.playOrPause(); return Promise.resolve(); },
    pause: () => { if (!snap.paused) controller.current?.playOrPause(); },

    requestPictureInPicture: () => Promise.reject(new Error('No disponible mientras se transmite')),
  };

  return {
    video,

    // Empieza a transmitir: desde aqui cuentan los cambios de volumen.
    activate: () => {
      snap.activatedAt = performance.now();
      snap.seen = false;
      snap.last = 0;
      snap.finished = false;
    },

    // Pone al dia la foto de la TV y avisa de lo que cambio, como haria un <video>.
    update: (finished = snap.finished) => {
      const remote = player.current;
      if (!remote) return;

      const before = { ...snap };

      snap.time = remote.currentTime ?? 0;
      snap.at = performance.now();
      // La TV a veces no da la duracion: se usa la del video local, que lee el mismo manifiesto.
      const known = remote.duration || local.current?.duration;
      snap.duration = Number.isFinite(known) ? known : 0;
      snap.state = remote.playerState ?? 'IDLE';
      snap.paused = Boolean(remote.isPaused);

      // Acabo si la TV lo dice, o si se quedo inactiva tras reproducir hasta casi el final: no siempre
      // informa del motivo.
      if (snap.state !== 'IDLE') { snap.seen = true; snap.last = snap.time; }
      const reachedEnd = snap.seen && snap.state === 'IDLE' && snap.duration > 0 && snap.last >= snap.duration - 4;
      snap.finished = finished || reachedEnd;

      snap.volume = remote.volumeLevel ?? 1;
      snap.muted = Boolean(remote.isMuted);

      if (snap.duration !== before.duration) emit('durationchange');
      if (snap.volume !== before.volume || snap.muted !== before.muted) emit('volumechange');

      if (snap.state !== before.state || snap.paused !== before.paused) {
        if (snap.paused) emit('pause');
        else { emit('play'); emit('playing'); }
      }

      if (snap.finished && !before.finished) emit('ended');

      emit('timeupdate');
    },
  };
};

export default createRemoteVideo;
