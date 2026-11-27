import test from 'node:test'
import assert from 'node:assert/strict'
import { eras } from '../src/historical/data.ts'
import {
  CAPITAL,
  newGame,
  advance,
  decide,
  worth,
  quote,
  metrics,
  observe,
  blankReason,
  news,
  companyNews,
} from '../src/historical/game.ts'
import { analysis, evaluate, mechanisms } from '../src/historical/analysis.ts'
for (const era of Object.values(eras)) {
  test(
    era.title + ' — 14 дней, воспроизводимость и целостность сообщений',
    () => {
      const run = (seed) => {
        let r = newGame(era.id, seed)
        for (let day = 1; day <= 14; day++) {
          assert.equal(r.day, day)
          assert.equal(r.market.length, day)
          assert.equal(r.closed, false)
          assert.ok(news(r).every((e) => e.day <= r.day))
          assert.equal(new Set(news(r).map((e) => e.id)).size, news(r).length)
          for (const c of era.companies) {
            const s = r.market.at(-1).stocks[c.id]
            assert.ok(s.price >= 1 && Number.isSafeInteger(s.price))
            assert.equal(metrics(s)[0] === 'Н/Д', s.eps <= 0)
            assert.ok(s.dividend >= 0)
          }
          r = advance(r)
        }
        return r
      }
      const a = run(214)
      assert.deepEqual(a, run(214))
      assert.notDeepEqual(a.market, run(215).market)
      assert.equal(a.cash, CAPITAL)
      assert.equal(a.decisions.length, 14)
      assert.ok(a.closed)
      assert.throws(() => advance(a))
      assert.equal(analysis(a).overall, null)
      assert.ok(analysis(a).skills.every((s) => s.score === 0))
      assert.equal(analysis(a).tips.length, 3)
      const ids = era.companies.map((c) => c.id)
      assert.ok(era.events.length >= 15)
      assert.equal(new Set(era.events.map((e) => e.id)).size, era.events.length)
      assert.equal(new Set(era.events.map((e) => e.type)).size, 4)
      for (const e of era.events) {
        assert.ok(e.duration >= 1 && e.duration <= 6)
        assert.ok(e.targets.length)
        assert.ok(
          [...e.targets, ...e.secondary].every((id) => ids.includes(id)),
        )
      }
    },
  )
}
test('денежная точность, защита от неверных заявок и повторного завершения', () => {
  let r = newGame('now', 0)
  const c = eras.now.companies[0].id
  const old = structuredClone(r)
  for (const q of [0, -1, 1.5, Infinity, 999999])
    assert.throws(() => decide(r, c, 'Купить', q))
  assert.throws(() => decide(r, c, 'Продать', 1))
  assert.deepEqual(r, old)
  r = decide(r, c, 'Купить', 3)
  assert.equal(r.cash, CAPITAL - 3 * quote(r, c))
  assert.equal(worth(r), CAPITAL)
  r = decide(r, c, 'Продать', 3)
  assert.deepEqual(r.holdings, {})
  assert.equal(r.cash, CAPITAL)
  assert.throws(() => decide(r, c, 'Удержать', 0))
  assert.throws(() => newGame('now', -1))
})
test('снимок свидетельств, подсказки и отделение аргументации от доходности', () => {
  let r = newGame('us', 91)
  const e = news(r)[0],
    id = e.targets[0]
  assert.ok(companyNews(r, id).length)
  for (const [kind, key] of [
    ['metric', 'pe'],
    ['metric', 'growth'],
    ['news', e.id],
  ])
    r = observe(r, { asset: id, kind, key })
  const reason = {
    ...blankReason,
    basis: 'Новые события',
    note: 'Сравниваю расходы и продажи.',
    eventId: e.id,
    source: e.reliability,
    condition: 'Проверю следующий отчёт о расходах.',
    mechanism: mechanisms[0],
  }
  r = {
    ...r,
    hints: [
      { day: 1, index: 0, asset: id, hypothesis: 'Сравню два показателя.' },
    ],
  }
  r = decide(r, id, 'Купить', 2, reason)
  const d = r.decisions[0]
  assert.deepEqual(d.hintIds, [0])
  assert.equal(evaluate(r, d, 0)[0].points, 100)
  assert.equal(evaluate(r, d, 0)[2].points, 100)
  const before = analysis(r).skills
  r = decide(r, id, 'Продать', 1)
  assert.deepEqual(r.decisions[1].hintIds, [])
  const demo = { ...r, decisions: [d], cash: r.cash + 1000000 }
  assert.deepEqual(analysis(demo).skills, before)
  assert.equal(analysis(demo).overall, 100)
  r = advance(r)
  assert.equal(analysis(r).covered, 5)
  assert.deepEqual(r.decisions[0], d)
})
test('согласованные показатели привязаны к цене и операционным данным', () => {
  const a = { price: 10000, eps: 5, growth: 8, debt: 0.6, dividend: 2 },
    b = { ...a, price: 20000 }
  assert.deepEqual(metrics(a), ['20,0', '+8,0 %', '0,60', '2,0 %'])
  assert.deepEqual(metrics(b), ['40,0', '+8,0 %', '0,60', '1,0 %'])
  assert.equal(metrics({ ...a, eps: -0.1 })[0], 'Н/Д')
})
