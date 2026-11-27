import { Printer, ArrowRight, Target, TrendingUp, BookOpen } from 'lucide-react'
import { report } from './scoring.ts'
import { value, initial, type Run } from './engine.ts'
import { Allocation, Performance, PageTitle, money, pct } from './visuals.tsx'
import { assessmentLessons, lessons } from './education.ts'
export function recommended(r: Run) {
  const weak = [...report(r).cats]
    .sort((a, b) => a.points - b.points)
    .slice(0, 2)
    .map((c) => c.lesson)
  const intro = r.assessment
    ? assessmentLessons
        .filter((l, i) => r.assessment![i] !== l.quiz[0].correct)
        .map((l) => l.id)
    : ['stocks']
  return [...new Set([...intro, ...weak])]
}
export function ReportPage({
  r,
  demo,
  finish,
  lesson,
}: {
  r: Run
  demo: boolean
  finish: () => void
  lesson: (id: string) => void
}) {
  const a = report(r),
    best = [...a.cats].sort((x, y) => y.points - x.points)[0],
    weak = [...a.cats].sort((x, y) => x.points - y.points)[0],
    pathways = recommended(r)
  const financial = [
    ['Initial capital', money(initial)],
    ['Portfolio value', money(value(r))],
    ['Total return', pct(a.returnPct)],
    ['Cash remaining', money(r.cash)],
    ['Total purchases', money(a.purchases)],
    ['Total sales', money(a.sales)],
    [
      'Daily volatility',
      a.volatility === null ? 'Needs 3 days' : a.volatility.toFixed(2) + '%',
    ],
    [
      'Maximum drawdown',
      a.drawdown === null ? 'Needs 2 days' : a.drawdown.toFixed(2) + '%',
    ],
    ['Benchmark return', pct(a.benchmarkReturn)],
  ]
  return (
    <>
      <PageTitle
        title="My Report"
        sub={
          (demo
            ? 'Example report'
            : r.closed
              ? 'Final learning report'
              : 'Learning report in progress') +
          ' · Day ' +
          r.day +
          ' of 14'
        }
      >
        <button onClick={() => window.print()}>
          <Printer size={16} /> Print report
        </button>
      </PageTitle>
      <section className="report-banner">
        <div>
          <small>OVERALL LEARNING SCORE</small>
          <h2>
            {a.total}
            <span> / 100</span>
          </h2>
          <p>
            Five equally weighted categories measure your recorded decisions.
          </p>
        </div>
        <Target size={60} />
      </section>
      <div className="report-grid">
        <section className="card section">
          <h2>Learning score breakdown</h2>
          {a.cats.map((c) => (
            <details className="score" key={c.label}>
              <summary>
                <div className="spread">
                  <b>{c.label}</b>
                  <span>{c.points} / 20</span>
                </div>
                <div className="progress-track">
                  <i style={{ width: c.points * 5 + '%' }} />
                </div>
              </summary>
              <p>{c.formula}</p>
              <small>{c.evidence}</small>
            </details>
          ))}
          <small>
            Expand a category for its formula and evidence. Points are rounded
            per category. Financial return is reported separately.
          </small>
        </section>
        <section className="card section">
          <h2>Simulated financial performance</h2>
          <dl>
            {financial.map(([l, v]) => (
              <div key={l}>
                <dt>{l}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <small>
            Benchmark starts with equal amounts in NovaTech, MediCore and
            GreenGrid on day 1 and holds fractional shares throughout.
          </small>
        </section>
      </div>
      <div className="chart-grid">
        <Performance r={r} />
        <Allocation r={r} />
      </div>
      <section className="card section">
        <h2>Evidence from your decisions</h2>
        <div className="report-grid">
          <div>
            <h3>
              <TrendingUp size={16} />{' '}
              {a.total ? 'Strength to build on' : 'Starting point'}
            </h3>
            <p>
              {a.total
                ? best.label + ' · ' + best.evidence
                : 'Your recorded actions will provide evidence for each category.'}
            </p>
          </div>
          <div>
            <h3>
              <BookOpen size={16} /> Area for practice
            </h3>
            <p>
              {weak.label} · {weak.evidence} Review the linked lessons and
              record an example in your next decision.
            </p>
          </div>
        </div>
        <ul className="observations">
          <li>
            {a.counts.rationale} of {r.trades.length} decisions have a
            rationale. {a.counts.research} cite research, {a.counts.downside}{' '}
            describe downside, {a.counts.alternative} consider alternatives and{' '}
            {a.counts.outcome} record an expected outcome.
          </li>
          <li>
            {a.repeats} changes revisited a previously traded asset.{' '}
            {a.eventTrades} transactions occurred on an event day, including{' '}
            {a.eventWithoutAlt} without an alternative scenario.{' '}
            {Object.keys(r.reflections).length} event reflections saved.
          </li>
          <li>
            {a.invested
              ? 'Largest holding represents ' +
                (a.top * 100).toFixed(1) +
                '% of invested capital. ' +
                (a.top > 0.5
                  ? 'One holding accounts for more than half of invested capital. '
                  : '') +
                Object.entries(a.sectors)
                  .map(
                    ([s, v]) =>
                      s + ' ' + ((v / a.invested) * 100).toFixed(0) + '%',
                  )
                  .join(' · ')
              : 'The portfolio currently holds cash only.'}{' '}
            Diversification can reduce exposure to a single company. Losses
            remain possible.
          </li>
        </ul>
      </section>
      <section className="card section">
        <h2>Personal learning pathway</h2>
        <div className="lesson-links">
          {pathways.map((id) => (
            <button onClick={() => lesson(id)} key={id}>
              {lessons.find((l) => l.id === id)!.title}
              <ArrowRight size={14} />
            </button>
          ))}
        </div>
      </section>
      <section className="card section">
        <h2>Simulation history</h2>
        <p>
          {r.day} virtual days observed · {r.trades.length} portfolio changes
        </p>
        {a.changes.map((t, i) => (
          <div className="history-line" key={i}>
            <small>Day {t.day}</small>
            <b>{t.name}</b>
            <span>{pct(t.change)} portfolio weight change at execution</span>
          </div>
        ))}
        {!r.closed && !demo && (
          <button onClick={finish}>Finish simulation and save report</button>
        )}
      </section>
    </>
  )
}
