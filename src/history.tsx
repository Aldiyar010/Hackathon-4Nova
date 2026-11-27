import { useState } from 'react'
import { ArrowRight, BookOpen, ChevronDown, CalendarDays } from 'lucide-react'
import { byId, events, companies } from './scenario.ts'
import type { Run, Trade } from './engine.ts'
import { PageTitle, money, pct } from './visuals.tsx'
import { CompanyMark } from './market.tsx'
const eventTitle = (id: string) =>
  events.find((e) => e.id === id)?.title || 'None'
export function DecisionRow({
  t,
  compact = false,
}: {
  t: Trade
  compact?: boolean
}) {
  const c = byId[t.asset]
  return (
    <details className="decision">
      <summary>
        <CompanyMark c={c} />
        <div className="grow">
          <b>{c.name}</b>
          <small>
            Day {t.day} · {t.quantity} shares
          </small>
        </div>
        <span className={'trade-chip ' + t.action.toLowerCase()}>
          {t.action}
        </span>
        <b>{money(t.price * t.quantity)}</b>
        <ChevronDown size={14} />
      </summary>
      {compact && (
        <p className="brief">{t.rationale || 'No rationale recorded.'}</p>
      )}
      <dl>
        {[
          ['Simulated share price', money(t.price)],
          ['Rationale', t.rationale],
          ['Research', t.research],
          ['Downside', t.downside],
          ['Alternative', t.alternative],
          ['Expected outcome', t.outcome],
          ['Confidence', t.confidence + ' / 5'],
          ['Event on decision day', eventTitle(t.activeEvent)],
          ['Selected event', eventTitle(t.related)],
        ].map(([l, v]) => (
          <div key={l}>
            <dt>{l}</dt>
            <dd>{v || 'No note recorded'}</dd>
          </div>
        ))}
      </dl>
    </details>
  )
}
export function Journal({ r }: { r: Run }) {
  const [asset, setAsset] = useState(''),
    [action, setAction] = useState(''),
    [day, setDay] = useState('')
  const ts = r.trades
    .filter(
      (t) =>
        (!asset || t.asset === asset) &&
        (!action || t.action === action) &&
        (!day || t.day === Number(day)),
    )
    .reverse()
  return (
    <>
      <PageTitle
        title="Decision Log"
        sub="Revisit each transaction and the evidence behind it."
      />
      <div className="filters">
        <select
          aria-label="Filter action"
          value={action}
          onChange={(e) => setAction(e.target.value)}
        >
          <option value="">All actions</option>
          <option>Buy</option>
          <option>Sell</option>
        </select>
        <select
          aria-label="Filter asset"
          value={asset}
          onChange={(e) => setAsset(e.target.value)}
        >
          <option value="">All assets</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter day"
          value={day}
          onChange={(e) => setDay(e.target.value)}
        >
          <option value="">All days</option>
          {r.history.map((_, i) => (
            <option key={i} value={i + 1}>
              Day {i + 1}
            </option>
          ))}
        </select>
      </div>
      <section className="card section">
        <h2>
          Decision history <small>{ts.length} entries</small>
        </h2>
        {ts.map((t) => (
          <DecisionRow t={t} key={t.id} />
        ))}
        {!ts.length && (
          <p className="empty">
            <BookOpen />
            No decisions match this view.
          </p>
        )}
      </section>
    </>
  )
}
export function EventPage({
  r,
  demo,
  update,
  open,
}: {
  r: Run
  demo: boolean
  update: (r: Run) => void
  open: (id: string) => void
}) {
  return (
    <>
      <PageTitle
        title="Market Events"
        sub="Follow the fictional scenarios shaping this simulation."
      />
      <p className="notice">
        Price effects are predefined for this exercise. Real markets can respond
        differently.
      </p>
      {events.map((e) => (
        <EventCard
          key={r.id + e.id}
          r={r}
          e={e}
          demo={demo}
          update={update}
          open={open}
        />
      ))}
    </>
  )
}
function EventCard({
  r,
  e,
  demo,
  update,
  open,
}: {
  r: Run
  e: (typeof events)[number]
  demo: boolean
  update: (r: Run) => void
  open: (id: string) => void
}) {
  const released = e.day <= r.day,
    [reflection, setReflection] = useState(r.reflections[e.id] ?? '')
  return (
    <section className="card section event-block">
      <div className="spread">
        <small className="eyeline">
          <CalendarDays size={15} /> DAY {String(e.day).padStart(2, '0')} ·{' '}
          {e.type}
        </small>
        <span className="chip">
          {e.day === r.day
            ? 'Active today'
            : released
              ? 'Released'
              : 'Upcoming'}
        </span>
      </div>
      <h2>{e.title}</h2>
      <p>{e.text}</p>
      {released && (
        <>
          <p>{e.context}</p>
          <div className="filters">
            {Object.entries(e.impacts).map(([id, impact]) => (
              <button key={id} onClick={() => open(id)}>
                {id} {pct(impact)} <ArrowRight size={13} />
              </button>
            ))}
          </div>
          {!demo && (
            <form
              onSubmit={(ev) => {
                ev.preventDefault()
                update({
                  ...r,
                  reflections: { ...r.reflections, [e.id]: reflection.trim() },
                })
              }}
            >
              <label>
                How did this event change your expectations?
                <textarea
                  maxLength={2000}
                  disabled={r.closed}
                  value={reflection}
                  onChange={(ev) => setReflection(ev.target.value)}
                />
              </label>
              {!r.closed && (
                <button
                  disabled={
                    !reflection.trim() ||
                    r.reflections[e.id] === reflection.trim()
                  }
                >
                  Save reflection
                </button>
              )}
              {r.reflections[e.id] && (
                <small>Saved reflection · Day {e.day} event</small>
              )}
            </form>
          )}
        </>
      )}
    </section>
  )
}
