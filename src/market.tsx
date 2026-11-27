import { useState } from 'react'
import {
  Search,
  ArrowUpRight,
  ArrowRight,
  Shield,
  Building2,
  Plus,
  Minus,
} from 'lucide-react'
import {
  companies,
  byId,
  quote,
  dailyChange,
  priceHistory,
  events,
  eventOn,
  type Company,
} from './scenario.ts'
import {
  execute,
  emptyNotes,
  positions,
  type Notes,
  type Run,
  type Action,
} from './engine.ts'
import {
  LineChart,
  PageTitle,
  Allocation,
  Metrics,
  money,
  pct,
} from './visuals.tsx'
export function CompanyMark({ c }: { c: Company }) {
  return (
    <span
      className="company-mark"
      style={{
        background: c.color + '24',
        color: '#283f40',
        borderColor: c.color + '70',
      }}
    >
      {c.id.slice(0, 2)}
    </span>
  )
}
export function Market({ r, open }: { r: Run; open: (id: string) => void }) {
  const [search, setSearch] = useState(''),
    [industry, setIndustry] = useState(''),
    [risk, setRisk] = useState(''),
    [sort, setSort] = useState('Featured')
  const rows = companies.filter(
    (c) =>
      (c.name + c.id).toLowerCase().includes(search.toLowerCase()) &&
      (!industry || c.industry === industry) &&
      (!risk || c.risk === risk),
  )
  if (sort !== 'Featured')
    rows.sort((a, b) =>
      sort === 'Price: low to high'
        ? quote(a.id, r.day) - quote(b.id, r.day)
        : sort === 'Price: high to low'
          ? quote(b.id, r.day) - quote(a.id, r.day)
          : dailyChange(b.id, r.day) - dailyChange(a.id, r.day),
    )
  return (
    <>
      <PageTitle
        title="Market Explorer"
        sub="Research fictional companies and compare their simulated prices."
      />
      <div className="filters">
        <label className="search">
          <Search size={16} />
          <input
            placeholder="Search companies or tickers"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <select
          aria-label="Industry"
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
        >
          <option value="">All industries</option>
          {companies.map((c) => (
            <option key={c.id}>{c.industry}</option>
          ))}
        </select>
        <select
          aria-label="Risk level"
          value={risk}
          onChange={(e) => setRisk(e.target.value)}
        >
          <option value="">All risk levels</option>
          {['Low', 'Moderate', 'High'].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select
          aria-label="Sort companies"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          {[
            'Featured',
            'Price: low to high',
            'Price: high to low',
            'Daily change: highest first',
          ].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <div className="company-grid">
        {rows.map((c) => (
          <article className="card company" key={c.id}>
            <div className="spread">
              <CompanyMark c={c} />
              <small className="chip">{c.risk} risk</small>
            </div>
            <small>
              {c.id} · {c.industry}
            </small>
            <h2>{c.name}</h2>
            <p>{c.business}</p>
            <div className="spread">
              <strong>{money(quote(c.id, r.day))}</strong>
              <span
                className={
                  dailyChange(c.id, r.day) < 0 ? 'negative' : 'positive'
                }
              >
                {pct(dailyChange(c.id, r.day))}
              </span>
            </div>
            <button className="quiet wide" onClick={() => open(c.id)}>
              View details <ArrowRight size={15} />
            </button>
          </article>
        ))}
      </div>
      {!rows.length && (
        <div className="empty card">
          <Search />
          No companies match these filters.
          <button
            onClick={() => {
              setSearch('')
              setIndustry('')
              setRisk('')
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </>
  )
}
export function Profile({
  r,
  id,
  mutate,
  start,
  demo,
  done,
}: {
  r: Run
  id: string
  mutate: (r: Run) => void
  start: () => void
  demo: boolean
  done: () => void
}) {
  const c = byId[id],
    price = quote(id, r.day),
    qty = r.holdings[id]?.qty ?? 0
  const [action, setAction] = useState<Action>('Buy'),
    [amount, setAmount] = useState('1'),
    [notes, setNotes] = useState<Notes>({
      ...emptyNotes,
      related: eventOn(r.day)?.id ?? '',
    }),
    [error, setError] = useState(''),
    [confirm, setConfirm] = useState(false)
  const [riskOpen, setRiskOpen] = useState(false)
  const record = (k: keyof Notes, v: string | number) => {
    setNotes({ ...notes, [k]: v })
    setConfirm(false)
  }
  function submit() {
    try {
      const next = execute(r, id, action, Number(amount), notes)
      if (!confirm) {
        setConfirm(true)
        setError('')
        return
      }
      mutate(next)
      done()
    } catch (e) {
      setError((e as Error).message)
      setConfirm(false)
    }
  }
  return (
    <>
      <div className="profile-name">
        <CompanyMark c={c} />
        <div>
          <small>
            {c.id} · {c.industry}
          </small>
          <h2>{c.name}</h2>
        </div>
        <span className="chip">{c.risk} risk</span>
      </div>
      <p>{c.business}</p>
      <h3>
        {money(price)}{' '}
        <small className={dailyChange(id, r.day) < 0 ? 'negative' : 'positive'}>
          {pct(dailyChange(id, r.day))} today
        </small>
      </h3>
      <LineChart
        values={priceHistory[id].slice(0, r.day)}
        labels={r.history.map((_, i) => 'D' + (i + 1))}
        label={c.name}
        format={moneyCents}
      />
      <div className="mini-grid">
        {[
          ['Revenue growth', c.growth + '%'],
          ['Profit margin', c.margin + '%'],
          ['Debt / equity', c.debt + '×'],
        ].map(([l, v]) => (
          <div key={l}>
            <small>{l}</small>
            <b>{v}</b>
          </div>
        ))}
      </div>
      <button
        className="quiet wide"
        onClick={() => {
          setRiskOpen(!riskOpen)
          if (!riskOpen && !demo && !r.closed && !r.reviewed.includes(id))
            mutate({ ...r, reviewed: [...r.reviewed, id] })
        }}
        aria-expanded={riskOpen}
      >
        <Shield size={16} /> {riskOpen ? 'Hide' : 'Review'} risk factors
      </button>
      {riskOpen && <p className="notice">{c.downside}</p>}
      <h3>Relevant market events</h3>
      <p>
        {events
          .filter((e) => e.day <= r.day && id in e.impacts)
          .map(
            (e) =>
              'Day ' +
              e.day +
              ' · ' +
              e.title +
              ' (' +
              pct(e.impacts[id]) +
              ')',
          )
          .join(' / ') || 'No related events have been released.'}
      </p>
      <hr />
      {demo ? (
        <button className="primary" onClick={start}>
          Start my simulation to trade <ArrowRight size={16} />
        </button>
      ) : r.closed ? (
        <p className="notice">
          Simulation complete. This portfolio is read-only.
        </p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
        >
          <div className="spread">
            <h2>Virtual transaction</h2>
            <small>{qty} shares held</small>
          </div>
          <div className="tabs">
            {(['Buy', 'Sell'] as const).map((a) => (
              <button
                type="button"
                className={a === action ? 'selected' : ''}
                key={a}
                onClick={() => {
                  setAction(a)
                  setError('')
                  setConfirm(false)
                }}
              >
                {a === 'Buy' ? <Plus size={14} /> : <Minus size={14} />} {a}
              </button>
            ))}
          </div>
          <label>
            Quantity
            <input
              type="number"
              min="1"
              step="1"
              required
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value)
                setConfirm(false)
              }}
            />
          </label>
          <div className="spread note">
            <span>Available {money(r.cash)}</span>
            <b>
              Total{' '}
              {Number.isFinite(Number(amount))
                ? money(price * Number(amount))
                : '—'}
            </b>
          </div>
          <h3>Decision journal</h3>
          <small>Optional notes help you review your reasoning later.</small>
          {(
            [
              ['rationale', 'What influenced this decision?'],
              ['research', 'Which sources did you consider?'],
              ['downside', 'What could go wrong?'],
              ['alternative', 'What alternative did you consider?'],
              ['outcome', 'What outcome do you expect?'],
            ] as const
          ).map(([k, l]) => (
            <label key={k}>
              {l}
              <input
                value={notes[k]}
                maxLength={1200}
                onChange={(e) => record(k, e.target.value)}
              />
            </label>
          ))}
          <div className="form-pair">
            <label>
              Confidence
              <select
                value={notes.confidence}
                onChange={(e) => record('confidence', Number(e.target.value))}
              >
                {[1, 2, 3, 4, 5].map((i) => (
                  <option value={i} key={i}>
                    {i} of 5
                  </option>
                ))}
              </select>
            </label>
            <label>
              Related event
              <select
                value={notes.related}
                onChange={(e) => record('related', e.target.value)}
              >
                <option value="">None selected</option>
                {events
                  .filter((e) => e.day <= r.day)
                  .map((e) => (
                    <option value={e.id} key={e.id}>
                      {e.title}
                    </option>
                  ))}
              </select>
            </label>
          </div>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          {confirm && (
            <p className="notice">
              {action} {amount} {id} shares at {money(price)} each for{' '}
              {money(price * Number(amount))} in virtual funds?
            </p>
          )}
          <button className="primary wide">
            {confirm
              ? 'Confirm virtual ' + action.toLowerCase()
              : 'Review transaction'}{' '}
            <ArrowRight size={16} />
          </button>
        </form>
      )}
    </>
  )
}
const moneyCents = (v: number) => money(v)
export function Portfolio({
  r,
  open,
  explore,
  log,
}: {
  r: Run
  open: (id: string) => void
  explore: () => void
  log: () => void
}) {
  const held = positions(r)
  return (
    <>
      <PageTitle
        title="My Portfolio"
        sub="Review your virtual holdings, cost basis and available cash."
      >
        <button className="primary" onClick={explore}>
          <Plus size={15} /> Explore market
        </button>
      </PageTitle>
      <Metrics r={r} />
      <section className="card section">
        <h2>Current holdings</h2>
        {held.length ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  {[
                    'Company',
                    'Shares',
                    'Avg. cost',
                    'Price',
                    'Invested',
                    'Value',
                    'Gain / loss',
                    '',
                  ].map((s) => (
                    <th key={s}>{s}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {held.map((h) => (
                  <tr key={h.id}>
                    <td>
                      <b>{h.company.name}</b>
                      <small>{h.id}</small>
                    </td>
                    <td>{h.qty}</td>
                    <td>{money(h.cost / h.qty)}</td>
                    <td>{money(quote(h.id, r.day))}</td>
                    <td>{money(h.cost)}</td>
                    <td>{money(h.worth)}</td>
                    <td className={h.worth >= h.cost ? 'positive' : 'negative'}>
                      {money(h.worth - h.cost)}
                    </td>
                    <td>
                      <button onClick={() => open(h.id)}>
                        Manage <ArrowUpRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty">
            <Building2 />
            Your virtual cash is ready. Explore a company to add your first
            holding.
          </p>
        )}
      </section>
      <Allocation r={r} />
      <div className="card section spread">
        <div>
          <h2>Transaction history</h2>
          <p>{r.trades.length} recorded virtual transactions</p>
        </div>
        <button onClick={log}>
          View decision log <ArrowRight size={14} />
        </button>
      </div>
    </>
  )
}
