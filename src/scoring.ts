import { positions, value, initial, type Run } from './engine.ts'
import { benchmark, byId } from './scenario.ts'
export function report(run: Run) {
  const trades = run.trades,
    n = trades.length,
    held = positions(run),
    invested = value(run) - run.cash
  const fields = [
    'rationale',
    'research',
    'downside',
    'alternative',
    'outcome',
  ] as const
  const counts = Object.fromEntries(
    fields.map((k) => [k, trades.filter((t) => t[k].trim()).length]),
  )
  const read = trades.filter((t) => t.riskRead).length
  const sectors: Record<string, number> = {}
  held.forEach((h) => {
    sectors[h.company.industry] = (sectors[h.company.industry] ?? 0) + h.worth
  })
  const sectorCount = Object.keys(sectors).length,
    top = invested ? (held[0]?.worth ?? 0) / invested : 0
  const topSector = invested
    ? Math.max(...Object.values(sectors)) / invested
    : 0
  const repeats = trades.filter((t, i) =>
    trades.slice(0, i).some((old) => old.asset === t.asset),
  )
  const revised = repeats.filter((t) => t.rationale.trim()).length
  const during = trades.filter((t) => t.activeEvent)
  const ratio = (count: number) => (n ? count / n : 0)
  const cats = [
    {
      label: 'Research quality',
      points: Math.round(20 * ratio(counts.research)),
      formula:
        '20 × fraction of decisions with a named source or research note.',
      evidence: counts.research + ' of ' + n + ' decisions cite information.',
      lesson: 'research',
    },
    {
      label: 'Diversification',
      points: invested
        ? Math.round(
            5 * Math.min(held.length / 3, 1) +
              5 * Math.min(sectorCount / 3, 1) +
              5 * (1 - top) +
              5 * (1 - topSector),
          )
        : 0,
      formula:
        'Up to 5 each for three holdings and three sectors. Add 5 × (1 − largest weight) for both asset and sector weights. Weights exclude cash.',
      evidence:
        held.length +
        ' holdings across ' +
        sectorCount +
        ' industries. Largest sector is ' +
        Math.round(topSector * 100) +
        '% of invested assets.',
      lesson: 'diversification',
    },
    {
      label: 'Risk awareness',
      points: Math.round(10 * ratio(counts.downside) + 10 * ratio(read)),
      formula:
        '10 × fraction with a downside note, plus 10 × fraction preceded by a review of the company risk section.',
      evidence:
        counts.downside +
        ' downside notes. Risk information reviewed before ' +
        read +
        ' of ' +
        n +
        ' decisions.',
      lesson: 'risk',
    },
    {
      label: 'Decision rationale',
      points: Math.round(4 * fields.reduce((s, k) => s + ratio(counts[k]), 0)),
      formula:
        'Up to 4 each for rationale, research, downside, alternative and expected outcome, averaged over all decisions.',
      evidence:
        counts.alternative +
        ' alternatives and ' +
        counts.outcome +
        ' expected outcomes documented in ' +
        n +
        ' decisions.',
      lesson: 'research',
    },
    {
      label: 'Strategy consistency',
      points: Math.round(
        20 *
          (repeats.length ? revised / repeats.length : ratio(counts.rationale)),
      ),
      formula:
        '20 × share of repeat trades with reasoning. Before any repeat trades, use the share of all trades with reasoning.',
      evidence: repeats.length
        ? revised +
          ' of ' +
          repeats.length +
          ' repeat decisions include a reason.'
        : counts.rationale + ' of ' + n + ' first positions include a reason.',
      lesson: 'concentration',
    },
  ]
  const history = run.history,
    returns = history.slice(1).map((v, i) => v / history[i] - 1)
  const avg = returns.reduce((s, v) => s + v, 0) / (returns.length || 1)
  const volatility =
    returns.length >= 2
      ? Math.sqrt(
          returns.reduce((s, v) => s + (v - avg) ** 2, 0) /
            (returns.length - 1),
        ) * 100
      : null
  let peak = history[0],
    drawdown = 0
  history.forEach((v) => {
    peak = Math.max(peak, v)
    drawdown = Math.max(drawdown, 1 - v / peak)
  })
  const turnover = (action: string) =>
    trades
      .filter((t) => t.action === action)
      .reduce((s, t) => s + t.price * t.quantity, 0)
  const changes = trades.map((t) => ({
    day: t.day,
    name: byId[t.asset].name,
    change:
      (((t.action === 'Buy' ? 1 : -1) * t.quantity * t.price) /
        history[t.day - 1]) *
      100,
  }))
  return {
    cats,
    total: cats.reduce((s, c) => s + c.points, 0),
    counts,
    sectors,
    top,
    topSector,
    invested,
    changes,
    read,
    repeats: repeats.length,
    eventTrades: during.length,
    eventWithoutAlt: during.filter((t) => !t.alternative.trim()).length,
    purchases: turnover('Buy'),
    sales: turnover('Sell'),
    volatility,
    drawdown: history.length > 1 ? drawdown * 100 : null,
    benchmarkReturn: (benchmark(run.day) / initial - 1) * 100,
    returnPct: (value(run) / initial - 1) * 100,
  }
}
