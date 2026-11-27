import { eras, type EraId, type Company, type Bulletin } from './data.ts'

export const DAYS = 14
export const CAPITAL = 10_000_000 // hundredths of a game unit
export const reasons = [
  'Финансовые показатели компании',
  'Новые события',
  'Сравнение с другими компаниями',
  'Ожидание изменений рынка',
  'Недостаточно информации',
  'Интуиция',
]
export type Action =
  | 'Купить'
  | 'Продать'
  | 'Удержать'
  | 'Оставить деньги свободными'
export type Reason = {
  basis: string
  note: string
  source: string
  eventId: string
  mechanism: string
  condition: string
  revision: string
}
export const blankReason: Reason = {
  basis: '',
  note: '',
  source: '',
  eventId: '',
  mechanism: '',
  condition: '',
  revision: '',
}
export type Reading = {
  day: number
  asset: string
  kind: 'metric' | 'news' | 'profile'
  key: string
}
export type Hint = {
  day: number
  asset: string
  hypothesis: string
  index: number
}
export type Decision = {
  day: number
  asset: string
  action: Action
  qty: number
  price: number
  weight: number
  automatic: boolean
  significant: boolean
  reason: Reason
  metrics: string[]
  readNews: string[]
  available: string[]
  otherAssets: string[]
  hintIds: number[]
  exposure: number
}
export type Snapshot = {
  price: number
  eps: number
  growth: number
  debt: number
  dividend: number
}
export type PriceFactors = {
  trend: number
  market: number
  sector: number
  individual: number
  change: number
  events: { id: string; day: number; points: number }[]
}
export type MarketDay = {
  stocks: Record<string, Snapshot>
  released: string[]
  factors?: Record<string, PriceFactors>
}
export type Run = {
  version: 2
  era: EraId
  seed: number
  day: number
  cash: number
  holdings: Record<string, number>
  market: MarketDay[]
  decisions: Decision[]
  readings: Reading[]
  hints: Hint[]
  seen: string[]
  closed: boolean
}
export const num = (n: number, d = 0) =>
  n.toLocaleString('ru-RU', {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  })
export const units = (cents: number) =>
  num(cents / 100, Number.isInteger(cents / 100) ? 0 : 2) + ' ед.'
export const percent = (n: number) => (n > 0 ? '+' : '') + num(n, 1) + ' %'
export function random(seed: number) {
  let x = seed >>> 0
  return () => {
    x = (x + 0x6d2b79f5) >>> 0
    let t = Math.imul(x ^ (x >>> 15), x | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export const freshSeed = () => crypto.getRandomValues(new Uint32Array(1))[0]
function initialStock(c: Company): Snapshot {
  return {
    price: Math.round(c.price * 100),
    eps: c.eps,
    growth: c.revenueGrowth,
    debt: c.debtEquity,
    dividend: c.dividend,
  }
}
function nextMarket(r: Run): MarketDay {
  const config = eras[r.era],
    day = r.market.length + 1,
    rand = random((r.seed ^ Math.imul(day, 2654435761)) >>> 0)
  const past = r.market.flatMap((d) => d.released)
  const pool = config.events.filter((e) => !past.includes(e.id))
  const released =
    pool.length && (day === 1 || rand() < 0.78)
      ? [pool[Math.floor(rand() * pool.length)].id]
      : []
  const stocks: Record<string, Snapshot> = {}
  const factors: Record<string, PriceFactors> = {}
  const market = (rand() - 0.5) * (r.era === 'post' ? 3.2 : 2)
  const sectorNoise: Record<string, number> = {}
  for (const c of config.companies) {
    const prev = r.market.at(-1)?.stocks[c.id] ?? initialStock(c)
    const sector = (sectorNoise[c.sector] ??= (rand() - 0.5) * 2)
    const effects: PriceFactors['events'] = []
    let shock = 0,
      business = 0
    for (let j = Math.max(0, day - 7); j < day - 1; j++) {
      for (const id of r.market[j].released) {
        const e = config.events.find((e) => e.id === id)!
        const age = day - (j + 1)
        if (age > e.duration) continue
        const exposure = e.targets.includes(c.id)
          ? 1
          : e.secondary.includes(c.id)
            ? 0.32
            : 0
        const trust =
          e.reliability === 'низкая'
            ? 0.25
            : e.reliability === 'средняя'
              ? 0.65
              : 1
        const impact = e.direction * e.strength * exposure
        const points = (impact * (0.25 + 0.75 * trust)) / age
        if (exposure) effects.push({ id, day: j + 1, points })
        shock += points
        if (age === 1 && e.type !== 'информационное') business += impact * trust
      }
    }
    const individual = (rand() - 0.5) * 2.8
    const change = Math.max(
      -9,
      Math.min(9, c.trend + market + sector + individual + shock),
    )
    if (day > 1)
      factors[c.id] = {
        trend: c.trend,
        market,
        sector,
        individual,
        change,
        events: effects,
      }
    stocks[c.id] =
      day === 1
        ? prev
        : {
            price: Math.max(1, Math.round(prev.price * (1 + change / 100))),
            eps:
              prev.eps +
              Math.max(Math.abs(prev.eps), c.price * 0.015) * business * 0.045,
            growth: prev.growth + business * 0.36,
            debt: Math.max(0.01, prev.debt * (1 - business * 0.008)),
            dividend: Math.max(
              0,
              prev.dividend *
                (business < 0
                  ? Math.max(0.75, 1 + business * 0.018)
                  : 1 + business * 0.005),
            ),
          }
  }
  return { stocks, released, factors }
}
// Earlier v2 saves contain quotes and the seed, but no factor breakdown.
export function marketAttribution(r: Run, index: number) {
  const saved = r.market[index]
  if (index === 0 || !saved) return {}
  if (saved.factors) return saved.factors
  const replay = nextMarket({ ...r, market: r.market.slice(0, index) })
  return Object.fromEntries(
    Object.entries(replay.factors ?? {}).filter(
      ([id]) => replay.stocks[id].price === saved.stocks[id]?.price,
    ),
  )
}
export function newGame(era: EraId, seed: number): Run {
  if (
    !Object.hasOwn(eras, era) ||
    !Number.isInteger(seed) ||
    seed < 0 ||
    seed > 0xffffffff
  )
    throw Error('Код сценария должен быть целым числом от 0 до 4 294 967 295.')
  const r: Run = {
    version: 2,
    era,
    seed,
    day: 1,
    cash: CAPITAL,
    holdings: {},
    market: [],
    decisions: [],
    readings: [],
    hints: [],
    seen: [],
    closed: false,
  }
  r.market.push(nextMarket(r))
  return r
}
export const quote = (r: Run, id: string, day = r.day) =>
  r.market[day - 1].stocks[id].price
export function chartSeries(r: Run, id: string) {
  const c = eras[r.era].companies.find((x) => x.id === id)!
  const hash = Array.from(id).reduce(
    (n, ch) => Math.imul(n, 31) + ch.charCodeAt(0),
    17,
  )
  const rand = random(r.seed ^ hash),
    before: number[] = []
  let price = quote(r, id, 1)
  for (let i = 0; i < 5; i++) {
    price = Math.max(
      1,
      Math.round(price / (1 + (c.trend + (rand() - 0.5) * 3.4) / 100)),
    )
    before.unshift(price)
  }
  return {
    values: [...before, ...r.market.map((m) => m.stocks[id].price)],
    labels: [
      ...before.map((_, i) => '−' + (5 - i)),
      ...r.market.map((_, i) => 'Д' + (i + 1)),
    ],
  }
}
export const worth = (r: Run) =>
  r.cash +
  Object.entries(r.holdings).reduce((sum, [id, n]) => sum + n * quote(r, id), 0)
export const news = (r: Run) =>
  r.market
    .flatMap((m, i) =>
      m.released.map((id) => ({
        ...eras[r.era].events.find((e) => e.id === id)!,
        day: i + 1,
      })),
    )
    .reverse()
export type Released = Bulletin & { day: number }
export const companyNews = (r: Run, id: string) =>
  news(r).filter((e) => e.targets.includes(id) || e.secondary.includes(id))
export function dateText(r: Run, day = r.day) {
  const date = new Date(eras[r.era].startDate + 'T12:00:00Z')
  date.setUTCDate(date.getUTCDate() + day - 1)
  return date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}
export function observe(r: Run, reading: Omit<Reading, 'day'>): Run {
  if (
    r.closed ||
    r.readings.some(
      (x) =>
        x.day === r.day &&
        x.asset === reading.asset &&
        x.kind === reading.kind &&
        x.key === reading.key,
    )
  )
    return r
  return { ...r, readings: [...r.readings, { ...reading, day: r.day }] }
}
export function significant(
  r: Run,
  asset: string,
  action: Action,
  qty: number,
) {
  if (
    !r.decisions.some((d) => d.asset === asset && !d.automatic) ||
    action === 'Удержать' ||
    action === 'Оставить деньги свободными'
  )
    return true
  return (
    qty * quote(r, asset) >= worth(r) * 0.15 ||
    companyNews(r, asset).some((e) => e.day === r.day)
  )
}
export function decide(
  r: Run,
  asset: string,
  action: Action,
  qty: number,
  reason: Reason = blankReason,
  automatic = false,
): Run {
  if (r.closed) throw Error('Партия уже завершена.')
  if (!eras[r.era].companies.some((c) => c.id === asset))
    throw Error('Выбери предприятие.')
  if (
    !['Купить', 'Продать', 'Удержать', 'Оставить деньги свободными'].includes(
      action,
    )
  )
    throw Error('Неизвестное действие.')
  const trade = action === 'Купить' || action === 'Продать',
    old = r.holdings[asset] ?? 0,
    price = quote(r, asset)
  if (trade && (!Number.isSafeInteger(qty) || qty < 1))
    throw Error('Введи целое количество акций больше нуля.')
  if (action === 'Купить' && qty > Math.floor(r.cash / price))
    throw Error('Для такой покупки недостаточно свободных средств.')
  if (action === 'Продать' && qty > old)
    throw Error('В портфеле меньше акций этого предприятия.')
  if (action === 'Удержать' && !old)
    throw Error('Для удержания нужна открытая позиция.')
  const delta = action === 'Купить' ? qty : action === 'Продать' ? -qty : 0
  const holdings = { ...r.holdings }
  if (delta) holdings[asset] = old + delta
  if (holdings[asset] === 0) delete holdings[asset]
  const last = r.decisions.findLastIndex((d) => d.asset === asset)
  const matching = r.readings.filter(
    (x) => x.asset === asset && x.day === r.day,
  )
  const decision: Decision = {
    day: r.day,
    asset,
    action,
    qty: trade ? qty : 0,
    price,
    automatic,
    significant: !automatic && significant(r, asset, action, qty),
    reason: { ...reason },
    weight: Math.abs(delta * price) / worth(r),
    metrics: matching.filter((x) => x.kind === 'metric').map((x) => x.key),
    readNews: r.readings
      .filter(
        (x) =>
          x.kind === 'news' &&
          companyNews(r, asset).some((e) => e.id === x.key),
      )
      .map((x) => x.key)
      .filter((s, i, a) => a.indexOf(s) === i),
    available: companyNews(r, asset).map((e) => e.id),
    otherAssets: [
      ...new Set(
        r.readings
          .filter(
            (x) => x.kind === 'profile' && x.asset !== asset && x.day === r.day,
          )
          .map((x) => x.asset),
      ),
    ],
    hintIds: r.hints.flatMap((h, i) =>
      h.asset === asset && h.day === r.day && h.index > last ? [i] : [],
    ),
    exposure: old,
  }
  return {
    ...r,
    cash: r.cash - delta * price,
    holdings,
    decisions: [...r.decisions, decision],
  }
}
export function advance(run: Run): Run {
  if (run.closed) throw Error('Партия уже завершена.')
  let r = run
  if (!r.decisions.some((d) => d.day === r.day)) {
    const held = Object.keys(r.holdings).sort(
      (a, b) => r.holdings[b] * quote(r, b) - r.holdings[a] * quote(r, a),
    )[0]
    r = decide(
      r,
      held ?? eras[r.era].companies[0].id,
      held ? 'Удержать' : 'Оставить деньги свободными',
      0,
      blankReason,
      true,
    )
  }
  if (r.day === DAYS) return { ...r, closed: true }
  return { ...r, day: r.day + 1, market: [...r.market, nextMarket(r)] }
}
export const benchmark = (r: Run) =>
  100 *
  (eras[r.era].companies.reduce(
    (s, c) => s + quote(r, c.id) / quote(r, c.id, 1),
    0,
  ) /
    eras[r.era].companies.length -
    1)
export function metrics(s: Snapshot) {
  return [
    s.eps > 0 ? num(s.price / 100 / s.eps, 1) : 'Н/Д',
    percent(s.growth),
    num(s.debt, 2),
    num((s.dividend / (s.price / 100)) * 100, 1) + ' %',
  ]
}
