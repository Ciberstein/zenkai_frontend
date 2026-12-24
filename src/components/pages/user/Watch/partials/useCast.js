import React from 'react'
import { isIOS } from '../../../../../utils/install'
import createRemoteVideo from './remoteVideo'

// ─── useCast ──────────────────────────────────────────────────────────────────

// Transmitir el video a una TV. Hay dos mundos y el navegador decide cual toca:
//   · AirPlay (Safari y los navegadores de iPhone): el propio <video> se manda a la TV, asi que
//     los controles de siempre siguen valiendo y aqui solo se abre el selector del sistema.
//   · Google Cast (Chrome, Edge...): la TV (Chromecast o con Chromecast integrado) descarga el
//     video por su cuenta; el reproductor local se pausa y los controles pasan al panel de
//     transmision, que maneja el reproductor remoto.
// El boton solo aparece cuando de verdad hay una TV cerca.
//
// Google Cast carga el SDK de Google, y solo en navegadores donde puede funcionar.

const SDK = 'https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1';

let sdk = null;

const loadSdk = () => {
  sdk ??= new Promise((resolve) => {
    if (window.cast?.framework) return resolve(true);

    window.__onGCastApiAvailable = (ok) => resolve(Boolean(ok));

    const script = document.createElement('script');
    script.src = SDK;
    script.async = true;
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });

  return sdk;
};

// Chromecast reproduce lo que ve en una URL: se le da la del manifiesto o la del mp4.
const mediaFor = ({ source, isHls, subtitles, audio, cors, title, subtitle, image }, url = null) => {
  const { chrome } = window;

  const media = new chrome.cast.media.MediaInfo(url ?? source.url, isHls ? 'application/x-mpegURL' : 'video/mp4');
  media.streamType = chrome.cast.media.StreamType.BUFFERED;

  const meta = new chrome.cast.media.GenericMediaMetadata();
  meta.title = title ?? '';
  meta.subtitle = subtitle ?? '';
  if (image) meta.images = [new chrome.cast.Image(image)];
  media.metadata = meta;

  // Subtitulos aparte (WebVTT): el receptor los pide por su cuenta, y necesita CORS.
  const list = cors ? subtitles : [];
  media.tracks = list.map((item, index) => {
    const track = new chrome.cast.media.Track(index + 1, chrome.cast.media.TrackType.TEXT);
    track.trackContentId = item.url;
    track.trackContentType = 'text/vtt';
    track.subtype = chrome.cast.media.TextTrackType.SUBTITLES;
    track.name = item.label;
    track.language = item.language;
    return track;
  });

  // Audios del manifiesto HLS, en el orden que ya conoce el reproductor local. El receptor por defecto
  // no deja cambiarlos desde aqui, asi que no se declaran en el video: solo alimentan el panel, y al
  // elegir uno se vuelve a cargar el episodio con un manifiesto que lo trae como predeterminado.
  const audioIds = (isHls ? (audio?.tracks ?? []) : [])
    .filter((item) => item.dir)
    .map((item, index) => ({ key: item.key, dir: item.dir, label: item.label, id: list.length + index + 1 }));

  return { media, list, audioIds };
};

// Pistas de audio y de subtitulos que tiene el receptor, y cuales suenan ahora. Las de audio las
// saca el propio receptor del manifiesto HLS; las de texto son los .vtt que se le mandaron.
const readTracks = (remotePlayer, session) => {
  const mediaSession = session?.getMediaSession();
  const list = mediaSession?.media?.tracks ?? remotePlayer.mediaInfo?.tracks ?? [];
  const active = mediaSession?.activeTrackIds ?? [];

  const pick = (type) => list
    .filter((track) => track.type === type)
    .map((track) => ({ id: track.trackId, label: track.name || track.language || `Pista ${track.trackId}`, language: track.language ?? null }));

  return { audio: pick('AUDIO'), text: pick('TEXT'), active };
};

const useCast = ({ video, mediaKey, source, isHls, episodeId, subtitles, audio, caption, cors, title, subtitle, image }) => {

  const [kind, setKind] = React.useState(null);             // 'airplay' | 'cast' | null
  const [available, setAvailable] = React.useState(false);  // hay TVs cerca
  // Con una sesion de Cast ya abierta (se pasa al episodio siguiente: el reproductor se vuelve a montar)
  // se arranca transmitiendo, para seguir en la TV sin cortarla.
  const [casting, setCasting] = React.useState(() => {
    try { return Boolean(window.cast?.framework?.CastContext.getInstance().getCurrentSession()); } catch { return false; }
  });
  const [device, setDevice] = React.useState(null);
  const [remote, setRemote] = React.useState({ paused: false, time: 0, duration: 0, state: 'IDLE' });
  const [error, setError] = React.useState(null);
  const [tracks, setTracks] = React.useState({ audio: [], text: [], active: [] });

  // Ultimo valor de lo que hace falta al cargar, sin reiniciar los escuchas del SDK.
  const live = React.useRef({});
  live.current = { source, isHls, episodeId, subtitles, audio, caption, cors, title, subtitle, image };

  const timeRef = React.useRef(null);      // posicion remota mientras se transmite (null si no)
  const player = React.useRef(null);       // cast.framework.RemotePlayer
  const controller = React.useRef(null);   // cast.framework.RemotePlayerController

  // La TV vista como un <video>: es lo que manejan los controles del reproductor mientras se transmite.
  const [remoteVideo] = React.useState(() => createRemoteVideo({ player, controller, local: video }));
  const remoteRef = React.useMemo(() => ({ current: remoteVideo.video }), [remoteVideo]);
  const loadedUrl = React.useRef(null);

  // Lo que se declaro al cargar: la TV no siempre devuelve sus pistas, asi que el panel se apoya
  // en esto cuando ella no las da. `active` lleva la cuenta de lo elegido.
  const declared = React.useRef({ audio: [], text: [], active: [] });

  const tracksNow = React.useCallback((remotePlayer, session) => {
    // Mandan las pistas declaradas al cargar: tienen la carpeta de cada audio, que es lo que hace falta
    // para cambiarlo. Las de la TV (si las da) tienen otros nombres e ids y solo sirven de respaldo.
    if (declared.current.audio.length || declared.current.text.length) return { ...declared.current };

    return readTracks(remotePlayer, session);
  }, []);

  // ── AirPlay ────────────────────────────────────────────────────────────────

  React.useEffect(() => {
    const node = video.current;
    if (!node || typeof node.webkitShowPlaybackTargetPicker !== 'function') return;

    setKind('airplay');

    const onAvailability = (event) => setAvailable(event.availability === 'available');
    const onWireless = () => setCasting(Boolean(node.webkitCurrentPlaybackTargetIsWireless));

    node.addEventListener('webkitplaybacktargetavailabilitychanged', onAvailability);
    node.addEventListener('webkitcurrentplaybacktargetiswirelesschanged', onWireless);

    return () => {
      node.removeEventListener('webkitplaybacktargetavailabilitychanged', onAvailability);
      node.removeEventListener('webkitcurrentplaybacktargetiswirelesschanged', onWireless);
    };
  }, [mediaKey, video]);

  // ── Google Cast ────────────────────────────────────────────────────────────

  // `pick`: un audio ({ key, dir }) distinto del que trae el manifiesto; se carga con el manifiesto
  // que la API arma con ese audio como predeterminado.
  const load = React.useCallback(async (session, start, pick = null) => {
    const { chrome } = window;
    const current = live.current;
    if (!current.source) return;

    setError(null);

    // El audio que ya suena en el reproductor es el que debe sonar en la TV: sin eleccion expresa se
    // usa el del menu, y la TV recibe el manifiesto con ese audio como predeterminado.
    const chosen = pick ?? (current.isHls ? current.audio?.tracks?.find((item) => item.key === current.audio.current && item.dir) : null) ?? null;

    // La TV pide este manifiesto por su cuenta: si la API esta en localhost (desarrollo) no puede llegar
    // y se queda en el logo para siempre. En ese caso se manda el manifiesto original del bucket.
    const base = new URL(import.meta.env.VITE_API_URL || '/', window.location.origin);
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(base.hostname);
    const url = chosen && current.episodeId && !local
      ? `${base.href.replace(/\/$/, '')}/cast/${current.episodeId}/master.m3u8?audio=${encodeURIComponent(chosen.dir)}`
      : null;

    const { media, list, audioIds } = mediaFor(current, url);
    const request = new chrome.cast.media.LoadRequest(media);
    request.currentTime = start ?? video.current?.currentTime ?? 0;
    request.autoplay = true;

    const active = [];
    const index = list.findIndex((item) => `db:${item.id}` === current.caption);
    if (index >= 0) active.push(index + 1);

    // Subtitulos: se activan en la peticion. El audio no: ya viene elegido en el manifiesto.
    if (active.length) request.activeTrackIds = active;

    const texts = [...active];

    const dub = audioIds.find((item) => item.key === (chosen?.key ?? current.audio?.current));
    if (dub) active.push(dub.id);

    declared.current = {
      audio: audioIds.map((item) => ({ id: item.id, key: item.key, dir: item.dir, label: item.label, language: null })),
      text: list.map((item, position) => ({ id: position + 1, label: item.label, language: item.language })),
      active,
    };

    video.current?.pause();

    // El SDK rechaza la promesa (no la resuelve con el codigo) cuando la sesion con la TV ya no vale
    // ("session_error"): una sesion vieja que se retoma, o un Chromecast que se desconecto. Sin captura la
    // transmision se quedaba en el icono sin decir nada.
    let failure = null;

    try {
      failure = await session.loadMedia(request);
    } catch (reason) {
      failure = reason ?? 'load_media_failed';
    }

    if (failure) {
      if (failure === 'session_error') {
        // Se cierra la sesion rota para que el siguiente intento empiece limpio.
        try { window.cast.framework.CastContext.getInstance().endCurrentSession(true); } catch { /* ya cerrada */ }
        setCasting(false);
        setError('Se perdió la conexión con la TV. Vuelve a pulsar transmitir.');
      } else {
        setError('No se pudo transmitir este video a la TV.');
      }

      video.current?.play().catch(() => {});
      return;
    }

    loadedUrl.current = current.source.url;
    remoteVideo.activate();
    setCasting(true);

    // Subtitulos: se fijan tambien una vez cargado, con la lista vacia si no hay ninguno elegido. Si no,
    // el receptor puede dejar activa la primera pista por su cuenta.
    session.getMediaSession()?.editTracksInfo(new chrome.cast.media.EditTracksInfoRequest(texts), () => {}, () => {});

    // La TV descubre las pistas de audio al leer el manifiesto y avisa despues de cargar: se escucha
    // la sesion de medios para recogerlas cuando lleguen.
    const mediaSession = session.getMediaSession();
    const refresh = () => setTracks(tracksNow(player.current, session));

    mediaSession?.addUpdateListener(refresh);
    refresh();
  }, [video, tracksNow, remoteVideo]);

  React.useEffect(() => {
    // Safari/iPhone van por AirPlay; el SDK de Google solo existe en navegadores de Chromium.
    if (isIOS() || !window.chrome || typeof video.current?.webkitShowPlaybackTargetPicker === 'function') return;

    let live_ = true;
    let cleanup = () => {};

    loadSdk().then((ok) => {
      if (!ok || !live_ || !window.cast?.framework) return;

      const { cast, chrome } = window;
      const context = cast.framework.CastContext.getInstance();

      context.setOptions({
        receiverApplicationId: chrome.cast.media.DEFAULT_MEDIA_RECEIVER_APP_ID,
        autoJoinPolicy: chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED,
      });

      setKind('cast');

      // Sesion que sigue abierta de antes: se retoma. El efecto de "otro episodio" carga el nuevo.
      const open = context.getCurrentSession();

      if (open) {
        setDevice(open.getCastDevice()?.friendlyName ?? 'tu TV');
        video.current?.pause();
        remoteVideo.activate();
        setCasting(true);
      }

      const remotePlayer = new cast.framework.RemotePlayer();
      const remoteController = new cast.framework.RemotePlayerController(remotePlayer);
      player.current = remotePlayer;
      controller.current = remoteController;

      const onCastState = () => {
        const state = context.getCastState();
        setAvailable(state !== cast.framework.CastState.NO_DEVICES_AVAILABLE);
      };

      const sync = () => {
        if (remotePlayer.isConnected) timeRef.current = remotePlayer.currentTime;

        // La TV acepto la orden pero no pudo reproducir (lo tipico: el almacenamiento no manda CORS
        // al receptor de Chromecast, que pide el video desde www.gstatic.com). Sin esto el panel
        // se quedaria esperando para siempre.
        const reason = context.getCurrentSession()?.getMediaSession()?.idleReason;

        if (remotePlayer.playerState === 'IDLE' && reason === 'ERROR') {
          setError('La TV no pudo reproducir este video. Prueba con otro servidor o vuelve a transmitir.');
        } else if (remotePlayer.playerState && remotePlayer.playerState !== 'IDLE') {
          setError(null);
        }

        setRemote({
          paused: remotePlayer.isPaused,
          time: remotePlayer.currentTime,
          duration: remotePlayer.duration,
          state: remotePlayer.playerState ?? 'IDLE',
        });

        setTracks(tracksNow(remotePlayer, context.getCurrentSession()));

        // "Terminado" solo cuenta si es el episodio que se cargo aqui: al volver a montar, la sesion aun
        // recuerda que el anterior acabo y no debe saltar otra vez al siguiente.
        remoteVideo.update(reason === 'FINISHED' && loadedUrl.current === live.current.source?.url);
      };

      // Al cortar la transmision el video local sigue donde iba la TV.
      const onConnected = () => {
        if (remotePlayer.isConnected) return;

        const at = timeRef.current;
        timeRef.current = null;
        loadedUrl.current = null;
        setCasting(false);
        setDevice(null);

        const node = video.current;
        if (node && at != null) {
          node.currentTime = at;
          node.play().catch(() => {});
        }
      };

      const onSession = (event) => {
        const { SessionState } = cast.framework;

        if (event.sessionState === SessionState.SESSION_STARTED || event.sessionState === SessionState.SESSION_RESUMED) {
          setDevice(event.session.getCastDevice()?.friendlyName ?? 'tu TV');

          // Reabrir la pagina con la TV ya reproduciendo esto: se retoma el control sin recargar.
          if (remotePlayer.isConnected && remotePlayer.mediaInfo?.contentId === live.current.source?.url) {
            loadedUrl.current = live.current.source.url;
            video.current?.pause();
            remoteVideo.activate();
            setCasting(true);
          } else {
            load(event.session);
          }
        }
      };

      context.addEventListener(cast.framework.CastContextEventType.CAST_STATE_CHANGED, onCastState);
      context.addEventListener(cast.framework.CastContextEventType.SESSION_STATE_CHANGED, onSession);
      remoteController.addEventListener(cast.framework.RemotePlayerEventType.ANY_CHANGED, sync);
      remoteController.addEventListener(cast.framework.RemotePlayerEventType.IS_CONNECTED_CHANGED, onConnected);

      onCastState();

      cleanup = () => {
        context.removeEventListener(cast.framework.CastContextEventType.CAST_STATE_CHANGED, onCastState);
        context.removeEventListener(cast.framework.CastContextEventType.SESSION_STATE_CHANGED, onSession);
        remoteController.removeEventListener(cast.framework.RemotePlayerEventType.ANY_CHANGED, sync);
        remoteController.removeEventListener(cast.framework.RemotePlayerEventType.IS_CONNECTED_CHANGED, onConnected);
        // Salir del reproductor corta la transmision (ya no habria desde donde controlarla), salvo al
        // pasar a otro episodio: ahi el reproductor se vuelve a montar y la TV sigue.
        if (remotePlayer.isConnected && !window.location.pathname.startsWith('/watch/')) context.endCurrentSession(true);
      };
    });

    return () => { live_ = false; cleanup(); };
  }, [load, video, tracksNow, remoteVideo]);

  // El SDK no avisa de todos los cambios (pausa, duracion): mientras se transmite se vuelve a leer
  // la TV cada medio segundo, para que los controles no se queden con un estado viejo.
  React.useEffect(() => {
    if (!casting || kind !== 'cast') return;

    const timer = setInterval(() => remoteVideo.update(), 500);
    return () => clearInterval(timer);
  }, [casting, kind, remoteVideo]);

  // Tras montar de nuevo (episodio siguiente) los audios del manifiesto llegan despues de cargar: el
  // panel los recoge cuando aparecen, sin volver a cargar la TV.
  React.useEffect(() => {
    if (!casting || kind !== 'cast' || !isHls || declared.current.audio.length) return;

    const list = (audio?.tracks ?? []).filter((item) => item.dir);
    if (!list.length) return;

    const base = declared.current.text.length;
    const found = list.map((item, index) => ({ id: base + index + 1, key: item.key, dir: item.dir, label: item.label, language: null }));

    declared.current = { ...declared.current, audio: found, active: declared.current.active.filter((id) => id <= base) };
    setTracks({ ...declared.current });
  }, [casting, kind, isHls, audio?.tracks]);

  // Otro episodio (o servidor) mientras se transmite: la TV pasa al nuevo, sin cortar la sesion.
  // Se espera a que el reproductor conozca los audios (para mandar a la TV el elegido), con un tope.
  React.useEffect(() => {
    if (kind !== 'cast' || !casting || !source?.url || loadedUrl.current === source.url) return;

    const go = () => {
      const session = window.cast.framework.CastContext.getInstance().getCurrentSession();
      if (session && loadedUrl.current !== live.current.source?.url) load(session, 0);
    };

    if (isHls && !audio?.tracks?.length) {
      const timer = setTimeout(go, 2500);
      return () => clearTimeout(timer);
    }

    go();
  }, [kind, casting, source?.url, isHls, audio?.tracks?.length, load]);

  // ── Acciones ───────────────────────────────────────────────────────────────

  const request = () => {
    setError(null);

    if (kind === 'airplay') {
      video.current?.webkitShowPlaybackTargetPicker();
    } else if (kind === 'cast') {
      window.cast.framework.CastContext.getInstance().requestSession().catch(() => {});
    }
  };

  const stop = () => {
    if (kind === 'cast') window.cast.framework.CastContext.getInstance().endCurrentSession(true);
    else video.current?.webkitShowPlaybackTargetPicker?.();
  };

  const toggle = () => controller.current?.playOrPause();

  const seekTo = (seconds) => {
    if (!player.current) return;

    player.current.currentTime = Math.max(0, Math.min(seconds, player.current.duration || seconds));
    controller.current.seek();
  };

  const seekBy = (delta) => seekTo((player.current?.currentTime ?? 0) + delta);

  // Cambia el audio o los subtitulos en la TV: `type` es 'audio' o 'text'; `id` null apaga (solo texto).
  const chooseTrack = (type, id) => {
    // Audio: recargar el episodio en la misma posicion con ese audio como predeterminado.
    if (type === 'audio') {
      const item = tracks.audio.find((track) => track.id === id);
      const session = window.cast?.framework?.CastContext.getInstance().getCurrentSession();

      if (item?.dir && session) load(session, player.current?.currentTime ?? 0, item);
      return;
    }

    const mediaSession = window.cast?.framework?.CastContext.getInstance().getCurrentSession()?.getMediaSession();
    if (!mediaSession) return;

    const same = new Set(tracks[type].map((track) => track.id));
    const active = [...tracks.active.filter((value) => !same.has(value)), ...(id == null ? [] : [id])];

    mediaSession.editTracksInfo(
      new window.chrome.cast.media.EditTracksInfoRequest(active),
      () => {
        declared.current = { ...declared.current, active };
        setTracks((current) => ({ ...current, active }));
      },
      () => setError('La TV no pudo cambiar la pista.'),
    );
  };

  // Con Cast el panel propio lleva el control; con AirPlay el video local sigue mandando.
  const remoteControl = kind === 'cast' && casting;

  // El subtitulo elegido en el reproductor llega un instante despues de montarse (al cambiar de
  // episodio): si ya se cargo la TV con otro, se ajusta sin recargar.
  React.useEffect(() => {
    if (!casting || kind !== 'cast' || loadedUrl.current !== source?.url) return;

    const list = cors ? subtitles : [];
    const index = list.findIndex((item) => `db:${item.id}` === caption);
    const wanted = index >= 0 ? index + 1 : null;
    const current = tracks.text.find((track) => tracks.active.includes(track.id))?.id ?? null;

    if (tracks.text.length && wanted !== current && (caption === 'off' || index >= 0)) chooseTrack('text', wanted);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caption, casting, kind, tracks.text.length, source?.url]);

  // Lo elegido en la TV, con las claves del reproductor (las del menu de audio y de subtitulos).
  const audioKey = tracks.audio.find((track) => tracks.active.includes(track.id))?.key ?? null;

  const chooseAudio = (key) => {
    const item = tracks.audio.find((track) => track.key === key);
    if (item) chooseTrack('audio', item.id);
  };

  // `key` es "off" o "db:<id>"; los subtitulos que vienen dentro del manifiesto no se pueden mandar a la TV.
  const chooseCaption = (key) => {
    const list = cors ? subtitles : [];
    const index = list.findIndex((item) => `db:${item.id}` === key);

    if (key === 'off' || index >= 0) chooseTrack('text', index >= 0 ? index + 1 : null);
  };

  return {
    kind, available, casting, remoteControl, device, remote, error, tracks, audioKey, timeRef,
    video: remoteRef, request, stop, toggle, seekTo, seekBy, chooseTrack, chooseAudio, chooseCaption,
  };
};

export default useCast;
