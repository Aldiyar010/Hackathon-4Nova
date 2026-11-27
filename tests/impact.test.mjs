import test from 'node:test'
import assert from 'node:assert/strict'
import {
  newGame,
  advance,
  decide,
  observe,
  blankReason,
  quote,
  worth,
  CAPITAL,
  news,
} from '../src/historical/game.ts'
import { analysis, mechanisms } from '../src/historical/analysis.ts'
import { actionLedger } from '../src/historical/impact.ts'

test('пример отчёта — США, код 19, десять акций и частичная продажа', () => {
  let r = newGame('us', 19)
  const e = news(r)[0],
    asset = 'KO'
  for (const [kind, key] of [
    ['metric', 'pe'],
    ['metric', 'growth'],
    ['news', e.id],
  ])
    r = observe(r, { asset, kind, key })
  r = decide(r, asset, 'Купить', 10, {
    ...blankReason,
    basis: 'Новые события',
    source: e.reliability,
    eventId: e.id,
    mechanism: mechanisms[0],
  })
  r = advance(r)
  r = decide(r, asset, 'Продать', 4)
  while (!r.closed) r = advance(r)
  const a = analysis(r),
    l = actionLedger(r)
  assert.deepEqual(
    [1, 2, 14].map((d) => quote(r, asset, d)),
    [9850, 10099, 9402],
  )
  assert.equal(l.days[0].actions[0].finalEffect, -4480)
  assert.equal(l.days[0].overnight, 2490)
  assert.equal(l.days[1].actions[0].finalEffect, 2788)
  assert.equal(l.days[1].actions[0].realized, 996)
  assert.equal(l.finalEffect, -1692)
  assert.equal(l.days.at(-1).equity, 9998308)
  assert.deepEqual(
    a.skills.map((s) => s.score),
    [100, 60, 75, 0, 0],
  )
  assert.equal(a.covered, 4)
  assert.equal(a.overall, 59)
  assert.equal(l.movements[1].KO.events[0].id, e.id)
  assert.ok(Math.abs(l.movements[1].KO.events[0].points - 0.81125) < 1e-8)
  const old = structuredClone(r)
  for (const m of old.market) delete m.factors
  assert.deepEqual(actionLedger(old), l)
})

test('вклады и ночная переоценка сходятся при нескольких активах и заявках внутри дня', () => {
  let r = newGame('now', 42)
  r = decide(r, 'AAPL', 'Купить', 7)
  r = decide(r, 'MSFT', 'Купить', 5)
  r = decide(r, 'AAPL', 'Удержать', 0)
  r = decide(r, 'AAPL', 'Продать', 3)
  r = advance(r)
  r = decide(r, 'MSFT', 'Оставить деньги свободными', 0)
  while (r.day < 14) r = advance(r)
  r = decide(r, 'AAPL', 'Продать', 4)
  r = decide(r, 'MSFT', 'Купить', 1)
  r = advance(r)
  const l = actionLedger(r),
    actions = l.days.flatMap((d) => d.actions)
  assert.equal(actions.length, r.decisions.length)
  assert.equal(
    l.days[0].overnight,
    4 * (quote(r, 'AAPL', 2) - quote(r, 'AAPL', 1)) +
      5 * (quote(r, 'MSFT', 2) - quote(r, 'MSFT', 1)),
  )
  assert.equal(
    l.days.reduce((s, x) => s + (x.overnight ?? 0), 0),
    l.finalEffect,
  )
  assert.equal(l.finalEffect, worth(r) - CAPITAL)
  assert.equal(l.days.at(-1).cash, r.cash)
  assert.equal(l.days.at(-1).overnight, null)
  for (const a of l.days.at(-1).actions) {
    assert.equal(a.nextEffect, null)
    assert.ok(a.finalEffect === 0)
  }
  for (const a of actions.filter((a) => !a.delta))
    assert.equal(a.finalEffect, 0)
})

test('разложение цены использует только предшествующие выпуски и воспроизводит каждую котировку', () => {
  for (const era of ['us', 'post', 'now']) {
    let r = newGame(era, 192)
    while (!r.closed) r = advance(r)
    const l = actionLedger(r)
    for (let i = 1; i < r.day; i++)
      for (const [id, m] of Object.entries(l.movements[i])) {
        const sum =
          m.events.reduce((s, e) => s + e.points, 0) +
          m.trend +
          m.market +
          m.sector +
          m.individual
        assert.ok(Math.abs(Math.max(-9, Math.min(9, sum)) - m.change) < 1e-9)
        assert.equal(
          Math.max(1, Math.round(quote(r, id, i) * (1 + m.change / 100))),
          quote(r, id, i + 1),
        )
        for (const e of m.events) {
          assert.ok(e.day <= i)
          assert.ok(r.market[e.day - 1].released.includes(e.id))
        }
      }
  }
})
