import React from 'react'
import { Link } from 'react-router-dom'
import { image, malId, title, year } from '../../../../../utils/anime.util'

// ─── Constantes ───────────────────────────────────────────────────────────────

// MyAnimeList devuelve el tipo de relacion en ingles.
const RELATIONS = {
  Sequel: 'Secuela',
  Prequel: 'Precuela',
  'Side story': 'Historia paralela',
  'Spin-off': 'Spin-off',
  'Alternative version': 'Versión alternativa',
  'Alternative setting': 'Ambientación alternativa',
  Summary: 'Resumen',
  'Full story': 'Historia completa',
  'Parent story': 'Historia principal',
  Character: 'Personaje',
  Other: 'Otro',
};

// De mas antiguo a mas reciente; lo que no trae fecha, al final.
const group = (items) => {
  const years = new Map();
  items.forEach((item) => {
    const key = year(item) ?? null;
    years.set(key, [...(years.get(key) ?? []), item]);
  });

  return [...years.entries()].sort(([a], [b]) => (a ?? Infinity) - (b ?? Infinity));
};

// ─── Related ──────────────────────────────────────────────────────────────────

// Temporadas, peliculas y demas entradas ligadas a esta: cada una es su propia ficha,
// aqui se enlazan en orden cronologico para saltar de una a otra.
const Related = ({ items = [] }) => {


  if (!items.length) return null;

  return (
    <section className="flex flex-col gap-5">
      <h2 className="text-[24px] md:text-[32px]">Relacionados</h2>

      <div className="flex flex-wrap gap-x-6 gap-y-6">
        {group(items).map(([when, list]) => (
          <div key={when ?? 'none'} className="flex min-w-0 flex-col gap-3 max-sm:w-full">
            <div className="flex items-center gap-3">
              <span className="cut-xs bg-surface-2 px-2.5 py-1 font-mono text-xs font-bold tracking-wider text-muted tnum">
                {when ?? '—'}
              </span>
              <span aria-hidden="true" className="h-px flex-1 bg-line" />
            </div>

            <ul className="flex flex-wrap gap-3 max-sm:flex-col">
              {list.map((item) => (
                <li key={malId(item)} className="max-sm:w-full">
                  <Link
                    to={`/anime/${malId(item)}`}
                    className="group/rel cut-sm cut-ring relative flex w-full items-center gap-3 bg-surface p-2 pr-4 transition-colors [--ring-color:var(--line)] hover:bg-surface-2 hover:[--ring-color:var(--accent)] sm:w-68"
                  >
                    <img
                      src={image(item)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-14 w-10 shrink-0 object-cover"
                    />

                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="line-clamp-2 text-sm font-semibold leading-snug transition-colors group-hover/rel:animate-glitch group-hover/rel:text-accent-text">{title(item)}</span>
                      <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                        {RELATIONS[item.relation] ?? item.relation}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

export default Related
