import test from 'node:test'
import assert from 'node:assert/strict'
import {
  newRun,
  advance,
  execute,
  emptyNotes,
  value,
  initial,
  demoRun,
} from '../src/engine.ts'
import { quote, benchmark, companies, events } from '../src/scenario.ts'
import { report } from '../src/scoring.ts'
import { lessons, assessmentLessons } from '../src/education.ts'

test('fresh portfolio and hypothetical benchmark start at $10,000', () => {
  const run = newRun()
  assert.equal(value(run), initial)
  assert.equal(benchmark(1), initial)
  assert.equal(run.cash, initial)
  assert.deepEqual(run.trades, [])
  assert.equal(companies.length, 12)
  assert.deepEqual(
    events.map((e) => e.day),
    [3, 6, 9, 12],
  )
})
test('transactions conserve portfolio value and partial sales release weighted cost basis', () => {
  let run = newRun()
  const before = JSON.stringify(run)
  const bought = execute(run, 'NOVA', 'Buy', 4)
  assert.equal(JSON.stringify(run), before)
  assert.equal(value(bought), initial)
  run = advance(bought)
  const p = quote('NOVA', 2),
    oldCost = 4 * quote('NOVA', 1)
  run = execute(run, 'NOVA', 'Buy', 2)
  const balance = value(run),
    cost = oldCost + 2 * p
  run = execute(run, 'NOVA', 'Sell', 3)
  assert.deepEqual(run.holdings.NOVA, { qty: 3, cost: Math.round(cost / 2) })
  assert.equal(value(run), balance)
  run = execute(run, 'NOVA', 'Sell', 3)
  assert.equal(run.holdings.NOVA, undefined)
  assert.equal(balance, run.cash)
  assert.equal(run.trades.length, 4)
  assert.equal(run.history.at(-1), balance)
})
test('unfunded, oversized, fractional, invalid or closed trades fail atomically', () => {
  const run = newRun()
  for (const q of [-1, 0, Infinity, NaN, 0.5, 1e8])
    assert.throws(() => execute(run, 'NOVA', 'Buy', q))
  assert.throws(() => execute(run, 'NOVA', 'Sell', 1))
  assert.throws(() => execute(run, 'unknown', 'Buy', 1))
  assert.throws(() => execute(run, 'NOVA', 'Hold', 2))
  assert.throws(() => execute({ ...run, closed: true }, 'NOVA', 'Buy', 1))
  assert.throws(() =>
    execute(run, 'NOVA', 'Buy', 1, { ...emptyNotes, related: 'chips' }),
  )
  assert.throws(() =>
    execute(run, 'NOVA', 'Buy', 1, { ...emptyNotes, confidence: 6 }),
  )
  assert.equal(run.cash, initial)
  assert.equal(run.trades.length, 0)
})
test('each event is released on its assigned day and captured independently of selected context', () => {
  let run = advance(advance(newRun()))
  run = execute(run, 'NOVA', 'Buy', 1)
  assert.equal(run.trades[0].activeEvent, 'chips')
  assert.equal(run.trades[0].related, '')
  run = advance(run)
  run = execute(run, 'NOVA', 'Sell', 1, { ...emptyNotes, related: 'chips' })
  assert.equal(run.trades[1].activeEvent, '')
  assert.equal(run.trades[1].related, 'chips')
})
test('identical trades produce identical day histories and stop at day 14', () => {
  const simulate = () => {
    let run = demoRun()
    while (run.day < 14) run = advance(run)
    return run
  }
  const a = simulate(),
    b = simulate()
  assert.deepEqual(a.history, b.history)
  assert.equal(a.history.length, 14)
  assert.throws(() => advance(a))
  assert.deepEqual(report(a), report(b))
  assert.equal(report(a).benchmarkReturn, (benchmark(14) / initial - 1) * 100)
})
test('learning scores use evidence independent of gain, and preserve risk-review timing', () => {
  const start = newRun(),
    blank = execute(start, 'NOVA', 'Buy', 1)
  const notes = {
    rationale: 'Review a scenario',
    research: 'Company profile',
    downside: 'Delayed orders',
    alternative: 'Wait',
    outcome: 'Observe costs',
    confidence: 4,
    related: '',
  }
  const documented = execute(
    { ...start, reviewed: ['NOVA'] },
    'NOVA',
    'Buy',
    1,
    notes,
  )
  const minimal = report(blank),
    full = report(documented)
  assert.equal(minimal.returnPct, full.returnPct)
  assert.equal(report({ ...blank, reviewed: ['NOVA'] }).read, 0)
  assert.deepEqual(
    full.cats.map((c) => c.points),
    [20, 3, 20, 20, 20],
  )
  assert.deepEqual(
    minimal.cats.map((c) => c.points),
    [0, 3, 0, 0, 0],
  )
  assert.equal(full.total, 83)
  assert.equal(report(start).total, 0)
  assert.equal(report(start).volatility, null)
})
test('recorded portfolio changes, event activity and cash-only volatility are measurable', () => {
  let r = advance(advance(newRun()))
  assert.equal(report(r).volatility, 0)
  assert.equal(report(r).drawdown, 0)
  r = execute(r, 'NOVA', 'Buy', 2)
  r = execute(r, 'NOVA', 'Sell', 1)
  const a = report(r)
  assert.equal(a.eventTrades, 2)
  assert.equal(a.eventWithoutAlt, 2)
  assert.equal(a.repeats, 1)
  assert.equal(a.purchases, quote('NOVA', 3) * 2)
  assert.equal(a.sales, quote('NOVA', 3))
  assert.equal(a.changes.length, 2)
  assert.equal(a.topSector, 1)
})
test('every introductory question and lesson quiz has an explanation and a valid answer', () => {
  assert.equal(lessons.length, 10)
  assert.equal(assessmentLessons.length, 6)
  for (const l of lessons) {
    assert.equal(l.quiz.length, 2)
    for (const q of l.quiz) {
      assert.ok(q.choices[q.correct])
      assert.ok(q.explanation)
    }
  }
})
