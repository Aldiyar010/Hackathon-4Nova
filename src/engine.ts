import { byId, days, eventOn, events, quote } from './scenario.ts'
export const initial = 1000000
export type Action = 'Buy' | 'Sell'
export type Notes = {
  rationale: string
  research: string
  downside: string
  alternative: string
  outcome: string
  confidence: number
  related: string
}
export const emptyNotes: Notes = {
  rationale: '',
  research: '',
  downside: '',
  alternative: '',
  outcome: '',
  confidence: 3,
  related: '',
}
export type Trade = Notes & {
  id: number
  asset: string
  action: Action
  quantity: number
  price: number
  day: number
  time: string
  activeEvent: string
  riskRead: boolean
}
export type Holding = { qty: number; cost: number }
export type Run = {
  id: string
  day: number
  closed: boolean
  cash: number
  holdings: Record<string, Holding>
  trades: Trade[]
  history: number[]
  reviewed: string[]
  reflections: Record<string, string>
  assessment: number[] | null
}
export function newRun(assessment: number[] | null = null): Run {
  return {
    id: crypto.randomUUID(),
    day: 1,
    closed: false,
    cash: initial,
    holdings: {},
    trades: [],
    history: [initial],
    reviewed: [],
    reflections: {},
    assessment,
  }
}
export const value = (r: Run) =>
  r.cash +
  Object.entries(r.holdings).reduce(
    (s, [id, h]) => s + h.qty * quote(id, r.day),
    0,
  )
export const positions = (r: Run) =>
  Object.entries(r.holdings)
    .map(([id, h]) => ({
      id,
      ...h,
      worth: h.qty * quote(id, r.day),
      company: byId[id],
    }))
    .sort((a, b) => b.worth - a.worth)
export function execute(
  r: Run,
  asset: string,
  action: Action,
  quantity: number,
  notes: Notes = emptyNotes,
): Run {
  if (r.closed) throw Error('This simulation has finished.')
  if (!Object.hasOwn(byId, asset) || !['Buy', 'Sell'].includes(action))
    throw Error('Choose a valid company and action.')
  if (!Number.isSafeInteger(quantity) || quantity < 1)
    throw Error('Enter a positive whole number of shares.')
  if (
    !Number.isInteger(notes.confidence) ||
    notes.confidence < 1 ||
    notes.confidence > 5
  )
    throw Error('Choose a confidence level from 1 to 5.')
  if (
    notes.related &&
    !events.some((e) => e.id === notes.related && e.day <= r.day)
  )
    throw Error('Choose an event already released.')
  const price = quote(asset, r.day),
    amount = price * quantity,
    old = r.holdings[asset] ?? { qty: 0, cost: 0 }
  if (action === 'Buy' && amount > r.cash)
    throw Error('This purchase exceeds your available virtual cash.')
  if (action === 'Sell' && quantity > old.qty)
    throw Error('You cannot sell more shares than you hold.')
  const holdings = { ...r.holdings },
    cash = r.cash + (action === 'Buy' ? -amount : amount)
  const qty = old.qty + (action === 'Buy' ? quantity : -quantity)
  if (qty)
    holdings[asset] = {
      qty,
      cost:
        action === 'Buy'
          ? old.cost + amount
          : Math.round((old.cost * qty) / old.qty),
    }
  else delete holdings[asset]
  const trade: Trade = {
    ...notes,
    id: r.trades.length + 1,
    asset,
    action,
    quantity,
    price,
    day: r.day,
    time: new Date().toISOString(),
    activeEvent: eventOn(r.day)?.id ?? '',
    riskRead: r.reviewed.includes(asset),
  }
  return { ...r, cash, holdings, trades: [...r.trades, trade] }
}
export function advance(r: Run): Run {
  if (r.closed || r.day >= days) throw Error('The timeline is complete.')
  const next = { ...r, day: r.day + 1 }
  return { ...next, history: [...r.history, value(next)] }
}
export function demoRun() {
  let r = newRun()
  const notes = (
    rationale: string,
    research: string,
    downside: string,
  ): Notes => ({
    ...emptyNotes,
    rationale,
    research,
    downside,
    outcome: 'Review the result after the next scenario event.',
    confidence: 4,
  })
  r = execute(
    r,
    'NOVA',
    'Buy',
    40,
    notes(
      'Compare chip demand with the rest of the portfolio.',
      'Business model and simulated margin.',
      'Orders may slow.',
    ),
  )
  r = execute(
    r,
    'MEDI',
    'Buy',
    35,
    notes(
      'Include a company with recurring service contracts.',
      'Clinic contract profile.',
      'Budgets may change.',
    ),
  )
  r = advance(r)
  r = execute(
    r,
    'GRID',
    'Buy',
    45,
    notes(
      'Add exposure to a different industry.',
      'Power contract overview.',
      'Repair costs may rise.',
    ),
  )
  r = advance(advance(r))
  r = execute(
    r,
    'NOVA',
    'Sell',
    5,
    notes(
      'Reduce the size of the largest position.',
      'Portfolio weights after the chip event.',
      'Technology demand may weaken.',
    ),
  )
  return advance(advance(r))
}
