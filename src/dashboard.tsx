import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Activity,
  ChevronRight,
  Compass,
  NotebookPen,
  Radio,
  Flag,
} from 'lucide-react'
import type { Run } from './engine.ts'
import { events } from './scenario.ts'
import {
  Metrics,
  Performance,
  Allocation,
  HeroArt,
  PageTitle,
  money,
} from './visuals.tsx'
import { byId } from './scenario.ts'
import { CompanyMark } from './market.tsx'
export function Dashboard({
  r,
  demo,
  nav,
  start,
  next,
}: {
  r: Run
  demo: boolean
  nav: (p: string) => void
  start: () => void
  next: () => void
}) {
  const upcoming = events.filter((e) => e.day > r.day)
  return (
    <>
      <PageTitle
        title="Dashboard"
        sub={
          demo
            ? 'Welcome to InvestIQ. Explore the demo or start your own simulation.'
            : 'Welcome back. Review your portfolio and recent decisions.'
        }
      >
        <button onClick={() => nav('Market Explorer')}>
          <Compass size={16} /> Explore market <ArrowUpRight size={14} />
        </button>
      </PageTitle>
      <section className="hero">
        <div className="hero-content">
          <div className="hero-label">
            <span className="live-dot" />
            {demo
              ? 'Demo simulation'
              : r.closed
                ? 'Completed simulation'
                : 'Active simulation'}
          </div>
          <h2>Simulation overview</h2>
          <div className="hero-progress">
            <CalendarDays size={15} />
            <span>
              Day <b>{String(r.day).padStart(2, '0')}</b> of 14
            </span>
            <div className="ticks">
              {Array.from({ length: 14 }, (_, i) => (
                <i className={i < r.day ? 'on' : ''} key={i} />
              ))}
            </div>
          </div>
          <button
            onClick={demo ? start : r.closed ? () => nav('My Report') : next}
          >
            {demo
              ? 'Start my simulation'
              : r.closed
                ? 'View my report'
                : r.day === 14
                  ? 'Finish simulation'
                  : 'Advance to next day'}
            <ArrowRight size={15} />
          </button>
        </div>
        <HeroArt />
      </section>
      <Metrics r={r} />
      <div className="chart-grid">
        <Performance r={r} />
        <Allocation r={r} />
      </div>
      <div className="bottom-grid">
        <section className="card section">
          <div className="card-head">
            <div className="inline-heading">
              <NotebookPen size={17} />
              <h2>Recent decisions</h2>
            </div>
            <button className="text-btn" onClick={() => nav('Decision Log')}>
              View log <ArrowRight size={14} />
            </button>
          </div>
          {r.trades
            .slice(-3)
            .reverse()
            .map((t) => (
              <button
                className="recent-row"
                key={t.id}
                onClick={() => nav('Decision Log')}
              >
                <CompanyMark c={byId[t.asset]} />
                <span className="grow">
                  <b>{byId[t.asset].name}</b>
                  <small>
                    Day {t.day} · {t.rationale || 'No rationale recorded'}
                  </small>
                </span>
                <span className={'trade-chip ' + t.action.toLowerCase()}>
                  {t.action}
                </span>
                <b>{money(t.price * t.quantity)}</b>
              </button>
            ))}
          {!r.trades.length && (
            <p className="empty">
              <Activity />
              Your virtual transactions will appear here.
            </p>
          )}
        </section>
        <section className="card section">
          <div className="card-head">
            <div className="inline-heading">
              <Radio size={17} />
              <h2>Upcoming events</h2>
            </div>
            <button
              className="text-btn"
              onClick={() => nav('Market Events')}
              aria-label="View all market events"
            >
              <ArrowUpRight size={16} />
            </button>
          </div>
          {upcoming.slice(0, 2).map((e) => (
            <button
              className="event-row"
              key={e.id}
              onClick={() => nav('Market Events')}
            >
              <span className="day-tile">
                <small>DAY</small>
                <b>{String(e.day).padStart(2, '0')}</b>
              </span>
              <span className="grow">
                <b>{e.title}</b>
                <small>{e.type}</small>
              </span>
              <ChevronRight size={15} />
            </button>
          ))}
          {upcoming.length === 0 && (
            <p className="empty">
              <Flag />
              All scenario events have been released.
            </p>
          )}
        </section>
      </div>
    </>
  )
}
