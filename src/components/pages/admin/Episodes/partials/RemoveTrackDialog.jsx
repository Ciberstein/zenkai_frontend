import React from 'react'
import clsx from 'clsx'
import Icon from '../../../../shared/Icon'
import { Button, Dialog } from '../../../../material'

// ─── RemoveTrackDialog ────────────────────────────────────────────────────────

// Alerta al quitar un subtítulo o un audio: se elige entre quitarlo solo de este episodio o de
// todos los del anime que tengan la misma pista. Las dos opciones van como tarjetas bajo el texto.

const COPY = {
  subtitle: {
    heading: 'Quitar subtítulos',
    one: 'Los demás episodios del anime no cambian.',
    all: 'Se quitan también de los demás episodios del anime que tengan estos mismos subtítulos (mismo idioma y nombre).',
  },
  audio: {
    heading: 'Quitar audio',
    one: 'Los demás episodios del anime no cambian.',
    all: 'Se quita también el audio de ese idioma de los demás episodios del anime, y se borran sus archivos del bucket.',
  },
};

const Choice = ({ danger = false, busy, loading, onClick, title, text }) => (
  <button
    type="button"
    disabled={busy}
    onClick={onClick}
    className={clsx(
      'group flex w-full cursor-pointer items-start gap-3 border px-4 py-3 text-left transition-colors',
      'disabled:cursor-default disabled:opacity-60',
      danger
        ? 'border-red-500/40 bg-red-500/8 hover:bg-red-500/15'
        : 'border-line bg-surface-2/40 hover:border-fg/40 hover:bg-surface-2',
    )}
  >
    <span className="min-w-0 flex-1">
      <span className={clsx('block text-sm font-semibold', danger && 'text-red-400')}>{title}</span>
      <span className="mt-1 block text-xs leading-relaxed text-muted">{text}</span>
    </span>

    {loading
      ? <span className="mt-0.5 size-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent text-muted" aria-hidden="true" />
      : <Icon name="chevron-right" className="mt-0.5 size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />}
  </button>
)

const RemoveTrackDialog = ({ open, kind = 'subtitle', name, code = null, busy = false, onThis, onAll, onClose }) => {

  // Cuál de las dos opciones se pulsó, para mostrar el giro solo en esa.
  const [choice, setChoice] = React.useState(null);

  const copy = COPY[kind];

  const pick = (which, action) => () => { setChoice(which); action(); };

  return (
    <Dialog open={open} onClose={busy ? () => {} : onClose} size="md" className="border-red-500/30">
      <div className="flex items-start gap-4">
        <span className="grid size-11 shrink-0 place-items-center border border-red-500/40 bg-red-500/10 text-red-400" aria-hidden="true">
          <Icon name="trash" className="size-5" />
        </span>

        <div className="min-w-0">
          <h2 className="font-display text-sm font-bold uppercase tracking-[0.1em]">{copy.heading}</h2>
          <p className="mt-2 text-sm text-fg/90">
            ¿Quieres quitar <strong className="font-semibold text-fg">«{name}»</strong>
            {code && <span className="ml-2 bg-surface-2 px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-[0.12em] text-fg/70">{code}</span>}
            ?
          </p>
          <p className="mt-1 text-xs text-muted">Esta acción no se puede deshacer.</p>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Choice title="Solo este episodio" text={copy.one} busy={busy} loading={busy && choice === 'one'} onClick={pick('one', onThis)} />
        <Choice danger title="En todos los episodios" text={copy.all} busy={busy} loading={busy && choice === 'all'} onClick={pick('all', onAll)} />
      </div>

      <div className="-mx-5 -mb-5 flex justify-end border-t border-line bg-bg/40 px-5 py-3.5">
        <Button color="ghost" size="sm" disabled={busy} onClick={onClose}>Cancelar</Button>
      </div>
    </Dialog>
  )
}

export default RemoveTrackDialog
