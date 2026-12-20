import React from 'react'
import clsx from 'clsx'
import { useDispatch, useSelector } from 'react-redux'
import { setProfile } from '../../../../../store/slices/account.slice'
import { API_ROUTES } from '../../../../../api/routes'
import api from '../../../../../api/axios'
import { Button, Select } from '../../../../material'
import { Panel, Status } from './Panel'
import { CAPTION_DEFAULTS, CAPTION_FONTS, captionCss, readCaptionStyle } from '../../../../../utils/player.util'

// Un deslizador con su valor a la derecha.
const Slider = ({ id, label, value, min, max, step = 5, onChange }) => (
  <div className="flex flex-col gap-2">
    <div className="flex items-baseline justify-between">
      <label htmlFor={id} className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">{label}</label>
      <span className="tnum font-mono text-xs">{value}%</span>
    </div>

    <input
      id={id}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(event) => onChange(Number(event.target.value))}
      className="w-full cursor-pointer accent-accent"
    />
  </div>
)

const COLORS = [
  { value: '#ffffff', label: 'Blanco' },
  { value: '#ffe14d', label: 'Amarillo' },
  { value: '#5eead4', label: 'Turquesa' },
  { value: '#86efac', label: 'Verde' },
  { value: '#f9a8d4', label: 'Rosa' },
];

// Aspecto de los subtitulos del reproductor. La vista previa cambia al momento; lo elegido solo se
// guarda en el perfil (profile.preferences.subtitles) al pulsar «Guardar», y entonces sigue a la
// cuenta en cualquier dispositivo.
const PlayerForm = () => {

  const dispatch = useDispatch();
  const saved = useSelector((state) => state.account?.profile?.preferences?.subtitles);

  const stored = React.useMemo(() => readCaptionStyle(saved), [saved]);
  const [style, setStyle] = React.useState(stored);
  const [status, setStatus] = React.useState(null);   // null | 'saving' | 'saved' | 'error'

  const dirty = Object.keys(stored).some((key) => stored[key] !== style[key]);

  const update = (key) => (value) => {
    setStyle((current) => ({ ...current, [key]: value }));
    setStatus(null);
  };

  const reset = () => {
    setStyle(CAPTION_DEFAULTS);
    setStatus(null);
  };

  const save = async () => {
    setStatus('saving');

    try {
      const res = await api.patch(`${API_ROUTES.USER}/profile`, { preferences: { subtitles: style } });
      dispatch(setProfile(res.data));
      setStatus('saved');
    } catch {
      setStatus('error');
    }
  };

  const status_ = status === 'error'
    ? <Status tone="error">No se pudo guardar, inténtalo de nuevo</Status>
    : status === 'saved' && !dirty ? <Status tone="ok">Guardado en tu cuenta</Status>
      : dirty ? <Status tone="dirty">Cambios sin guardar</Status> : null;

  return (
    <Panel
      title="Subtítulos"
      description="Cómo se ven los subtítulos en el reproductor. Se guardan en tu cuenta y te siguen en cualquier dispositivo."
      footer={
        <>
          {status_}
          <Button type="button" color="outline" onClick={reset}>Restablecer</Button>
          <Button type="button" loading={status === 'saving'} disabled={!dirty} onClick={save}>Guardar cambios</Button>
        </>
      }
    >
      {/* Vista previa sobre una escena clara (nubes) para que se note el fondo del subtitulo */}
      <div
        aria-hidden="true"
        style={{ backgroundImage: 'url(/images/subtitles-bg.webp)', containerType: 'inline-size' }}
        className="cut grid aspect-video place-items-end justify-items-center overflow-hidden bg-cover bg-center px-[7%] pb-[6%] text-center"
      >
        <p
          style={captionCss(style, true)}
          className="max-w-full px-[1.5cqw] py-[0.3cqw] font-semibold leading-snug [text-shadow:0_1px_2px_rgb(0_0_0/0.9)]"
        >
          Así se verán los subtítulos
        </p>
      </div>

      <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
        <Slider id="caption-size" label="Tamaño" value={style.size} min={50} max={200} onChange={update('size')} />
        <Slider id="caption-opacity" label="Opacidad del fondo" value={style.opacity} min={0} max={100} onChange={update('opacity')} />
      </div>

      <Select
        full
        label="Fuente"
        value={style.font}
        onChange={update('font')}
        data={CAPTION_FONTS.map(({ value, label }) => ({ value, label }))}
      />

      <div className="flex flex-col gap-2">
        <span id="caption-color" className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Color del texto</span>

        <div role="radiogroup" aria-labelledby="caption-color" className="flex flex-wrap items-center gap-2">
          {COLORS.map((item) => (
            <button
              key={item.value}
              type="button"
              role="radio"
              aria-checked={style.color === item.value}
              aria-label={item.label}
              title={item.label}
              onClick={() => update('color')(item.value)}
              style={{ backgroundColor: item.value }}
              className={clsx(
                'size-8 cursor-pointer rounded-full border-2 transition-transform hover:scale-110',
                style.color === item.value ? 'border-accent ring-2 ring-accent/40' : 'border-line',
              )}
            />
          ))}

          <label className="ml-1 flex cursor-pointer items-center gap-2 text-xs text-muted">
            <input
              type="color"
              value={style.color}
              onChange={(event) => update('color')(event.target.value)}
              className="size-8 cursor-pointer border border-line bg-transparent p-0"
            />
            Otro
          </label>
        </div>
      </div>
    </Panel>
  )
}

export default PlayerForm
