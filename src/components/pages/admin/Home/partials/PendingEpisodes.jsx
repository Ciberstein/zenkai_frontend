import React from 'react'
import { Link } from 'react-router-dom'
import { Tag } from '../../../../material'
import stats from '../../../../../services/stats.services'

// "3-5" o "4": que episodios faltan.
const range = (item) => (item.firstNumber === item.lastNumber ? `${item.firstNumber}` : `${item.firstNumber}–${item.lastNumber}`);

// Cuando el primero que falta ya pasó su fecha de estreno.
const when = (days) => {
  if (days <= 0) return { label: 'Estreno hoy', color: 'accent' };
  return { label: days === 1 ? 'Atrasado 1 día' : `Atrasado ${days} días`, color: 'danger' };
};

// Series en emisión (con episodios ya subidos) cuyo nuevo episodio llegó a su fecha de estreno y sigue sin
// video. Moderador y administrador. Sin pendientes no se pinta nada: es un aviso, no un bloque fijo.
const PendingEpisodes = () => {

  const [list, setList] = React.useState([]);

  React.useEffect(() => {
    stats.pending().then(setList).catch(() => {});
  }, []);

  if (!list.length) return null;

  return (
    <section className="flex flex-col gap-3 border border-red-500/40 bg-red-500/5 p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-lg">Pendientes de subir</h2>
        <span className="font-mono text-xs uppercase tracking-wider text-muted tnum">
          {list.length} {list.length === 1 ? 'serie' : 'series'} en emisión con estrenos sin video
        </span>
      </div>

      <ul className="flex max-h-80 flex-col gap-2 overflow-y-auto pr-1">
        {list.map((item) => {
          const state = when(item.daysLate);

          return (
            <li key={item.id}>
              <Link
                to={`/admin/catalog/${item.id}`}
                className="flex flex-wrap items-center gap-x-3 gap-y-1 border border-line bg-surface px-3 py-2 text-sm transition-colors hover:border-accent/60 hover:bg-surface-2"
              >
                <span className="min-w-0 flex-1 truncate font-semibold">{item.title}</span>
                <span className="font-mono text-xs text-muted tnum">
                  {item.missing === 1 ? `Ep. ${range(item)}` : `${item.missing} episodios (${range(item)})`}
                </span>
                <Tag color={state.color}>{state.label}</Tag>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  )
}

export default PendingEpisodes
