import React from 'react'
import Icon from '../../../../shared/Icon'
import { Button, Checkbox, Dialog, Input } from '../../../../material'

// ─── EditTrackDialog ──────────────────────────────────────────────────────────

// Editar el nombre y el código de idioma de un subtítulo o de un audio, con la opción de repetir el
// cambio en el resto de episodios del anime. Quien lo usa lo monta solo mientras se edita, así que
// el formulario siempre arranca con los valores de la pista.

const COPY = {
  subtitle: {
    heading: 'Editar subtítulos',
    nameLabel: 'Nombre que se muestra',
    nameHint: 'Hasta 60 caracteres. Es lo que ve el espectador en el menú de subtítulos.',
    max: 60,
    required: true,
    code: /^[a-z]{2,3}(-[a-z0-9]{2,8})?$/i,
    all: 'Se cambia también en los demás episodios del anime que tengan estos mismos subtítulos (mismo idioma y nombre).',
  },
  audio: {
    heading: 'Editar audio',
    nameLabel: 'Nombre que se muestra',
    nameHint: 'Hasta 40 caracteres. Si lo dejas vacío se muestra el nombre del idioma.',
    max: 40,
    required: false,
    code: /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/,
    all: 'Se cambia también en el audio de ese idioma de los demás episodios del anime. Los que ya tengan otro audio con ese nombre o idioma se omiten.',
  },
};

const Hint = ({ children }) => <p className="text-xs text-muted">{children}</p>

const EditTrackDialog = ({ open, kind = 'subtitle', initial, placeholder = '', busy = false, error = null, onSave, onClose }) => {

  const copy = COPY[kind];

  const [name, setName] = React.useState(initial.name ?? '');
  const [code, setCode] = React.useState(initial.code ?? '');
  const [all, setAll] = React.useState(false);

  const valid = copy.code.test(code.trim()) && (!copy.required || name.trim().length > 0);

  const submit = (event) => {
    event.preventDefault();
    if (valid && !busy) onSave({ name: name.trim(), code: code.trim(), all });
  };

  return (
    <Dialog open={open} onClose={busy ? () => {} : onClose} size="md">
      <form onSubmit={submit} className="flex flex-col gap-5">
        <div className="flex items-start gap-4">
          <span className="grid size-11 shrink-0 place-items-center border border-accent/40 bg-accent/10 text-accent-text" aria-hidden="true">
            <Icon name="pencil" className="size-5" />
          </span>

          <div className="min-w-0">
            <h2 className="font-display text-sm font-bold uppercase tracking-[0.1em]">{copy.heading}</h2>
            <p className="mt-2 truncate text-sm text-muted">
              Ahora: <strong className="font-semibold text-fg">{initial.title}</strong>
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Input
              autoFocus
              full
              name="track-name"
              label={copy.nameLabel}
              value={name}
              maxLength={copy.max}
              placeholder={placeholder}
              onChange={(event) => setName(event.target.value)}
            />
            <Hint>{copy.nameHint}</Hint>
          </div>

          <div className="flex flex-col gap-1.5">
            <Input
              full
              name="track-code"
              label="Código de idioma"
              value={code}
              maxLength={12}
              placeholder="es, en, es-419…"
              className="font-mono"
              onChange={(event) => setCode(event.target.value)}
            />
            <Hint>
              {code.trim() && !copy.code.test(code.trim())
                ? <span className="text-red-400">Usa un código como es, en, ja o es-419.</span>
                : 'Distingue las variantes: es-419 para Latinoamérica, es-es para España.'}
            </Hint>
          </div>
        </div>

        <div className="border border-line bg-surface-2/40 px-4 py-3">
          <Checkbox
            label="Aplicar también al resto de episodios del anime"
            checked={all}
            onChange={(event) => setAll(event.target.checked)}
          />
          <p className="mt-2 pl-7 text-xs leading-relaxed text-muted">{copy.all}</p>
        </div>

        {error && <p role="alert" className="border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm font-medium text-red-400">{error}</p>}

        <div className="-mx-5 -mb-5 flex justify-end gap-2 border-t border-line bg-bg/40 px-5 py-3.5">
          <Button type="button" color="ghost" size="sm" disabled={busy} onClick={onClose}>Cancelar</Button>
          <Button type="submit" size="sm" disabled={!valid} loading={busy}>Guardar</Button>
        </div>
      </form>
    </Dialog>
  )
}

export default EditTrackDialog
