import React from 'react'
import { API_ROUTES } from '../../../../../api/routes'
import api from '../../../../../api/axios'
import { Button, Dialog, Input } from '../../../../material'

// ─── EpisodeEditDialog ────────────────────────────────────────────────────────

// Corrige el título y la fecha de emisión de un episodio. Lo corregido aquí no lo pisa la
// sincronización con Jikan/Kitsu.
const EpisodeEditDialog = ({ episode, open, onClose, onSaved }) => {

  const [form, setForm] = React.useState({
    title: episode.title ?? '',
    // El servidor guarda la fecha a medianoche UTC: los diez primeros caracteres son el día.
    aired: episode.aired ? String(episode.aired).slice(0, 10) : '',
  });
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState(null);

  const setInput = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const onSubmit = async () => {
    setSaving(true);
    setError(null);

    try {
      await api.patch(`${API_ROUTES.ADMIN}/anime/episodes/${episode.id}`, {
        title: form.title,
        aired: form.aired || null,
      });
      onSaved();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message ?? 'No se pudo guardar el episodio');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title={`Episodio ${episode.number}`}
      actions={
        <>
          <Button color="ghost" size="sm" onClick={onClose}>Cancelar</Button>
          <Button size="sm" loading={saving} onClick={onSubmit}>Guardar</Button>
        </>
      }
    >
      <Input full name="title" label="Título" value={form.title} onChange={setInput('title')} />
      <Input full name="aired" type="date" label="Fecha de emisión" value={form.aired} onChange={setInput('aired')} />

      {error && <p role="alert" className="text-sm font-medium text-red-400">{error}</p>}
    </Dialog>
  )
}

export default EpisodeEditDialog
