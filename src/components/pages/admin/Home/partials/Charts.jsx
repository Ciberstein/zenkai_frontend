import React from 'react'

// ─── Barras ───────────────────────────────────────────────────────────────────

const W = 640;
const H = 180;
const PAD = { top: 12, right: 8, bottom: 22, left: 30 };

// Un valor "redondo" por encima del maximo, para que las marcas del eje no sean 37, 74, 111...
const ceil = (max) => {
  if (max <= 4) return 4;
  const step = 10 ** Math.floor(Math.log10(max));
  return Math.ceil(max / step) * step;
};

const label = (day) => {
  const [, month, date] = day.split('-');
  return `${Number(date)}/${Number(month)}`;
};

// Barras por dia, en SVG a pelo (sin libreria). Al pasar el cursor por una columna sale su valor.
// `data` = [{ day: '2026-12-01', value: 3 }].
export const BarChart = ({ data = [], color = 'var(--accent)', unit = '' }) => {

  const [hover, setHover] = React.useState(null);

  const top = ceil(Math.max(0, ...data.map((item) => item.value)));
  const width = W - PAD.left - PAD.right;
  const height = H - PAD.top - PAD.bottom;
  const slot = width / Math.max(1, data.length);
  const bar = Math.max(2, slot * 0.68);
  const every = Math.ceil(data.length / 8);
  const ticks = [0, 0.5, 1].map((fraction) => Math.round(top * fraction));

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" onMouseLeave={() => setHover(null)}>
        {ticks.map((tick) => {
          const y = PAD.top + height - (tick / top) * height;
          return (
            <g key={tick}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y} y2={y} stroke="var(--line)" strokeDasharray={tick ? '3 4' : undefined} />
              <text x={PAD.left - 6} y={y + 3} textAnchor="end" className="fill-muted font-mono text-[9px]">{tick}</text>
            </g>
          );
        })}

        {data.map((item, index) => {
          const h = (item.value / top) * height;
          const x = PAD.left + index * slot + (slot - bar) / 2;

          return (
            <g key={item.day} onMouseEnter={() => setHover(index)}>
              <rect x={PAD.left + index * slot} y={PAD.top} width={slot} height={height} fill="transparent" />
              <rect x={x} y={PAD.top + height - h} width={bar} height={Math.max(h, item.value ? 1 : 0)} fill={color} opacity={hover === null || hover === index ? 1 : 0.45} />
              {index % every === 0 && (
                <text x={x + bar / 2} y={H - 6} textAnchor="middle" className="fill-muted font-mono text-[9px]">{label(item.day)}</text>
              )}
            </g>
          );
        })}
      </svg>

      {hover !== null && data[hover] && (
        <div
          className="pointer-events-none absolute top-0 -translate-x-1/2 border border-line bg-bg px-2 py-1 font-mono text-[11px] shadow-lg"
          style={{ left: `${((PAD.left + (hover + 0.5) * slot) / W) * 100}%` }}
        >
          {label(data[hover].day)} · <b className="tnum">{data[hover].value}</b> {unit}
        </div>
      )}
    </div>
  )
}

// ─── Anillo ───────────────────────────────────────────────────────────────────

const R = 52;
const C = 2 * Math.PI * R;

// Anillo con segmentos y, al centro, el total. `parts` = [{ label, value, color }].
export const Donut = ({ parts = [], total = 0, caption = '' }) => {

  let offset = 0;

  return (
    <svg viewBox="0 0 140 140" className="size-36 shrink-0 -rotate-90" role="img">
      <circle cx="70" cy="70" r={R} fill="none" stroke="var(--surface-2)" strokeWidth="16" />
      {total > 0 && parts.filter((part) => part.value > 0).map((part) => {
        const length = (part.value / total) * C;
        const circle = (
          <circle
            key={part.label}
            cx="70" cy="70" r={R} fill="none"
            stroke={part.color} strokeWidth="16"
            strokeDasharray={`${Math.max(length - 1.5, 0.5)} ${C}`}
            strokeDashoffset={-offset}
          />
        );
        offset += length;
        return circle;
      })}
      <g className="rotate-90 origin-center">
        <text x="70" y="70" textAnchor="middle" className="fill-fg font-display text-[22px] font-bold">{total.toLocaleString('es')}</text>
        <text x="70" y="86" textAnchor="middle" className="fill-muted font-mono text-[8px] uppercase tracking-widest">{caption}</text>
      </g>
    </svg>
  )
}
