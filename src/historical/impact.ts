import {
  CAPITAL,
  marketAttribution,
  quote,
  type Run,
  type Decision,
} from './game.ts'

export function actionLedger(r: Run) {
  let cash = CAPITAL
  const positions: Record<string, { qty: number; cost: number }> = {}
  const movements = r.market.map((_, index) => marketAttribution(r, index))
  let cursor = 0
  const days = r.market.map((_, index) => {
    const day = index + 1,
      following = day < r.day
    const actions = []
    while (cursor < r.decisions.length && r.decisions[cursor].day === day) {
      const d: Decision = r.decisions[cursor],
        before = positions[d.asset] ?? { qty: 0, cost: 0 }
      const delta =
        d.action === 'Купить' ? d.qty : d.action === 'Продать' ? -d.qty : 0
      const cashChange = -delta * d.price
      const cashBefore = cash
      cash += cashChange
      const releasedCost =
        delta < 0 ? Math.round((before.cost * d.qty) / before.qty) : 0
      const realized = delta < 0 ? cashChange - releasedCost : null
      const afterQty = before.qty + delta
      if (afterQty)
        positions[d.asset] = {
          qty: afterQty,
          cost: before.cost + Math.max(0, delta) * d.price - releasedCost,
        }
      else delete positions[d.asset]
      const finalPrice = quote(r, d.asset)
      actions.push({
        index: cursor++,
        d,
        delta,
        cashChange,
        cashBefore,
        cashAfter: cash,
        beforeQty: before.qty,
        afterQty,
        realized,
        releasedCost,
        finalPrice,
        finalEffect: delta * (finalPrice - d.price) || 0,
        nextEffect: following
          ? delta * (quote(r, d.asset, day + 1) - d.price) || 0
          : null,
      })
    }
    const holdings = Object.entries(positions).map(([id, h]) => ({
      id,
      qty: h.qty,
      price: quote(r, id, day),
      nextPrice: following ? quote(r, id, day + 1) : null,
    }))
    const equity = cash + holdings.reduce((v, h) => v + h.qty * h.price, 0)
    const overnight = following
      ? holdings.reduce((v, h) => v + h.qty * (h.nextPrice! - h.price), 0)
      : null
    return { day, actions, holdings, cash, equity, overnight }
  })
  const finalEffect = days.reduce(
    (sum, day) => sum + day.actions.reduce((s, a) => s + a.finalEffect, 0),
    0,
  )
  return { days, movements, finalEffect }
}
export type Ledger = ReturnType<typeof actionLedger>
