import { useId, useState, type ReactNode } from 'react'
import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  ChartNoAxesCombined,
  Landmark,
  Wallet,
  Layers3,
  CircleDollarSign,
} from 'lucide-react'
import { positions, value, initial, type Run } from './engine.ts'
import { benchmark, days } from './scenario.ts'
export const money = (c: number, frac = 2) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: frac,
    maximumFractionDigits: frac,
  }).format(c / 100)
export const pct = (x: number) => (x > 0 ? '+' : '') + x.toFixed(2) + '%'
export function Logo() {
  return (
    <span className="brand">
      <img src="./mark.svg" alt="" />
      Invest<span>IQ</span>
    </span>
  )
}
export function HeroArt() {
  const tile = (
    x: number,
    y: number,
    w: number,
    h: number,
    front: string,
    side: string,
    top: string,
    key: string,
  ) => {
    const a = w / 2,
      b = w / 4
    return (
      <g key={key} stroke="#142f36" strokeWidth="1.2">
        <path d={`M${x - a} ${y}l${a} ${b}v${h}l-${a} -${b}z`} fill={front} />
        <path d={`M${x} ${y + b}l${a} -${b}v${h}l-${a} ${b}z`} fill={side} />
        <path
          d={`M${x} ${y - b}l${a} ${b}l-${a} ${b}l-${a} -${b}z`}
          fill={top}
        />
      </g>
    )
  }
  return (
    <svg className="hero-art" aria-hidden="true" viewBox="0 0 420 190">
      <defs>
        <pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="0.8" fill="#a3b8c5" opacity=".33" />
        </pattern>
      </defs>
      <rect width="420" height="190" fill="url(#dots)" />
      <g fill="none" stroke="#628275" opacity=".42" strokeWidth=".8">
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i}>
            <path d={`M${i * 36 - 230} 160l325 -162`} />
            <path d={`M${i * 36 - 40} 190l-325 -162`} />
          </g>
        ))}
      </g>
      {[
        [88, 130, 24],
        [145, 113, 44],
        [202, 92, 67],
        [259, 65, 100],
        [316, 34, 131],
      ].map(([x, y, h], i) =>
        tile(
          x,
          y,
          53,
          h,
          ['#446e66', '#5c8976', '#73a080', '#94b780', '#b2d987'][i],
          ['#305652', '#3a635a', '#49745d', '#648765', '#81a66e'][i],
          ['#6d9484', '#85af93', '#9ac49b', '#b6d79c', '#d6edac'][i],
          String(i),
        ),
      )}
      <g fill="none" stroke="#d0f69a" strokeWidth="2.6" strokeLinejoin="round">
        <path d="M50 117l60 -29 27 7 60 -43 25 7 60 -38" />
        <path d="m268 21 15 -2 -3 14" />
      </g>
      <g fill="#b9e194">
        <circle cx="110" cy="88" r="3" />
        <circle cx="197" cy="52" r="3" />
      </g>
    </svg>
  )
}
export function PageTitle({
  title,
  sub,
  children,
}: {
  title: string
  sub: string
  children?: ReactNode
}) {
  return (
    <div className="page-title">
      <div>
        <h1>{title}</h1>
        <p>{sub}</p>
      </div>
      {children}
    </div>
  )
}
export function Metrics({ r }: { r: Run }) {
  const ret = (value(r) / initial - 1) * 100
  const stats = [
    {
      title: 'Initial capital',
      val: money(initial, 0),
      caption: 'Starting balance',
      ico: Landmark,
      color: 'neutral',
    },
    {
      title: 'Portfolio value',
      val: money(value(r)),
      caption: 'Holdings + cash',
      ico: Wallet,
      color: 'blue',
    },
    {
      title: 'Total return',
      val: pct(ret),
      caption:
        money(Math.abs(value(r) - initial)) + (ret < 0 ? ' loss' : ' gain'),
      ico: ChartNoAxesCombined,
      color: ret < 0 ? 'rose' : 'green',
    },
    {
      title: 'Cash available',
      val: money(r.cash),
      caption: 'Virtual buying power',
      ico: Banknote,
      color: 'sand',
    },
  ]
  return (
    <div className="metrics">
      {stats.map(({ title, val, caption, ico: Icon, color }, i) => (
        <article className="metric card" key={title}>
          <div className="metric-label">
            <span className={'iconbox ' + color}>
              <Icon size={18} />
            </span>
            {title}
          </div>
          <strong
            className={i === 2 ? (ret < 0 ? 'negative' : 'positive') : ''}
          >
            {val}
          </strong>
          <small>
            {i === 2 &&
              (ret < 0 ? (
                <ArrowDownLeft size={13} />
              ) : (
                <ArrowUpRight size={13} />
              ))}
            {caption}
          </small>
        </article>
      ))}
    </div>
  )
}
export function LineChart({
  values,
  reference,
  labels,
  label = 'Portfolio',
  format = (v: number) => money(v, 0),
}: {
  values: number[]
  reference?: number[]
  labels: string[]
  label?: string
  format?: (v: number) => string
}) {
  const uid = useId().replace(/:/g, ''),
    [selected, setSelected] = useState<number | null>(null),
    series = [...values, ...(reference ?? [])],
    min = Math.min(...series),
    max = Math.max(...series),
    padding = Math.max((max - min) * 0.14, min * 0.003, 1),
    lo = min - padding,
    hi = max + padding
  const W = 580,
    H = 180,
    left = 72,
    right = 14,
    top = 14,
    bottom = 31
  const x = (i: number) =>
      left + (i * (W - left - right)) / Math.max(1, values.length - 1),
    y = (v: number) => top + ((hi - v) / (hi - lo)) * (H - top - bottom)
  const points = (vs: number[]) => vs.map((v, i) => x(i) + ',' + y(v)).join(' ')
  const pick = selected !== null && selected < values.length ? selected : null
  return (
    <div className="plot">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={
          label +
          ' · ' +
          labels.map((l, i) => l + ': ' + format(values[i])).join(', ')
        }
        onMouseLeave={() => setSelected(null)}
      >
        <defs>
          <linearGradient id={uid} x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="#88b79d" stopOpacity=".30" />
            <stop offset="1" stopColor="#88b79d" stopOpacity=".015" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((t) => {
          const v = hi - ((hi - lo) * t) / 3
          return (
            <g key={t}>
              <line
                x1={left}
                x2={W - right}
                y1={y(v)}
                y2={y(v)}
                stroke="#dfe6e7"
                strokeDasharray="4 4"
              />
              <text x={left - 10} y={y(v) + 4} textAnchor="end">
                {format(v)}
              </text>
            </g>
          )
        })}
        <polygon
          points={
            x(0) +
            ',' +
            (H - bottom) +
            ' ' +
            points(values) +
            ' ' +
            x(values.length - 1) +
            ',' +
            (H - bottom)
          }
          fill={'url(#' + uid + ')'}
        />
        {reference && (
          <polyline
            points={points(reference)}
            fill="none"
            stroke="#aab6c5"
            strokeWidth="2.3"
            strokeDasharray="5 5"
          />
        )}
        <polyline
          points={points(values)}
          fill="none"
          stroke="#278268"
          strokeWidth="3.3"
          strokeLinejoin="round"
        />
        {values.map((v, i) => (
          <g key={i}>
            {(i === values.length - 1 || i === pick) && (
              <circle
                cx={x(i)}
                cy={y(v)}
                r="4.5"
                fill="#278268"
                stroke="white"
                strokeWidth="2"
              />
            )}
            {(values.length < 9 || i % 2 === 0 || i === values.length - 1) && (
              <text x={x(i)} y={H - 7} textAnchor="middle">
                {labels[i]}
              </text>
            )}
            <rect
              x={x(i) - 14}
              y="0"
              width="28"
              height={H - bottom}
              fill="transparent"
              onMouseEnter={() => setSelected(i)}
            >
              <title>
                {labels[i]} · {format(v)}
              </title>
            </rect>
          </g>
        ))}
      </svg>
      {pick !== null && (
        <span className="plot-tip">
          {labels[pick]} · {format(values[pick])}
        </span>
      )}
    </div>
  )
}
export function Performance({ r }: { r: Run }) {
  const [range, setRange] = useState('All days'),
    n = range === 'Last 3 days' ? 3 : days,
    start = Math.max(0, r.day - n),
    vs = r.history.slice(start),
    ds = vs.map((_, i) => start + i + 1)
  return (
    <section className="card chart-card">
      <div className="card-head">
        <div>
          <h2>Portfolio performance</h2>
          <p>Simulated value over time</p>
        </div>
        <select
          aria-label="Performance chart range"
          value={range}
          onChange={(e) => setRange(e.target.value)}
        >
          <option>All days</option>
          <option>Last 3 days</option>
        </select>
      </div>
      <div className="legend-line">
        <span>
          <i />
          Portfolio
        </span>
        <span>
          <i />
          Benchmark
        </span>
      </div>
      <LineChart
        values={vs}
        reference={ds.map(benchmark)}
        labels={ds.map((d) => 'D' + d)}
      />
    </section>
  )
}
export function Allocation({ r }: { r: Run }) {
  const total = value(r),
    items = [
      ...positions(r).map((h) => ({
        label: h.company.name,
        value: h.worth,
        color: h.company.color,
      })),
      { label: 'Cash', value: r.cash, color: '#c6cfd5' },
    ].filter((i) => i.value > 0)
  let offset = 0
  const stops = items
    .map((i) => {
      const start = offset
      offset += (i.value / total) * 100
      return i.color + ' ' + start + '% ' + offset + '%'
    })
    .join(',')
  return (
    <section className="card chart-card allocation">
      <div className="card-head">
        <div>
          <h2>Portfolio allocation</h2>
          <p>Current asset distribution</p>
        </div>
        <Layers3 size={17} />
      </div>
      <div className="alloc-body">
        <div
          className="donut"
          style={{ background: 'conic-gradient(' + stops + ')' }}
          role="img"
          aria-label={items
            .map(
              (i) => i.label + ' ' + ((i.value / total) * 100).toFixed(1) + '%',
            )
            .join(', ')}
        >
          <div>
            <CircleDollarSign size={16} />
            <b>{items.length}</b>
            <small>{items.length === 1 ? 'allocation' : 'allocations'}</small>
          </div>
        </div>
        <ul>
          {items.map((i) => (
            <li key={i.label}>
              <i style={{ background: i.color }} />
              <span>{i.label}</span>
              <b>{((100 * i.value) / total).toFixed(1)}%</b>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

