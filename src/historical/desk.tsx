import { useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChartNoAxesCombined,
  ChevronRight,
  CircleHelp,
  FileClock,
  LibraryBig,
  Newspaper,
  ShieldQuestion,
  Wallet,
} from 'lucide-react'
import { LineChart } from '../visuals.tsx'
import { eras } from './data.ts'
import { EventArt } from './EventArt.tsx'
import { Order, Risk } from './orders.tsx'
import { GameReport } from './report.tsx'
import { Brand, Modal, Rules, cover, guides } from './shared.tsx'
import {
  CAPITAL,
  advance,
  chartSeries,
  companyNews,
  dateText,
  metrics,
  news,
  num,
  observe,
  percent,
  quote,
  units,
  worth,
  type Action,
  type Released,
  type Run,
} from './game.ts'
type DialogState =
  | { kind: 'event'; event: Released }
  | { kind: 'order'; action: Action }
  | { kind: 'risk' | 'rules' }
  | { kind: 'metric'; idx: number }
  | null
export function Desk({
  r,
  save,
  home,
}: {
  r: Run
  save: (r: Run) => void
  home: () => void
}) {
  const era = eras[r.era],
    cfg = cover[r.era]
  const [asset, setAsset] = useState(era.companies[0].id),
    [tab, setTab] = useState('Биржа'),
    [detail, setDetail] = useState('Котировки'),
    [modal, setModal] = useState<DialogState>(null),
    [msg, setMsg] = useState('')
  const company = era.companies.find((c) => c.id === asset)!,
    snapshot = r.market.at(-1)!.stocks[asset],
    price = snapshot.price,
    available = news(r),
    related = companyNews(r, asset),
    pending = available.find((e) => !r.seen.includes(e.id))
  const displayed =
    modal ??
    (!r.closed && pending ? { kind: 'event' as const, event: pending } : null)
  const close = () => {
    if (displayed?.kind === 'event') {
      const e = displayed.event
      const next = observe(r, { asset: e.targets[0], kind: 'news', key: e.id })
      save({ ...next, seen: [...new Set([...next.seen, e.id])] })
    }
    setModal(null)
  }
  function pick(id: string) {
    setAsset(id)
    setDetail('Котировки')
    save(observe(r, { asset: id, kind: 'profile', key: id }))
    setTab('Биржа')
  }
  function next() {
    const n = advance(r)
    save(n)
    setMsg(
      n.closed
        ? ''
        : n.market.at(-1)!.released.length
          ? ''
          : 'Новых сообщений сегодня нет. Котировки обновились.',
    )
    setTab('Биржа')
  }
  function openNews(e: Released) {
    setModal({ kind: 'event', event: e })
  }
  function newsList(group: Released[]) {
    return group.length ? (
      <div className="bulletins">
        {group.map((e) => (
          <button key={e.id} onClick={() => openNews(e)}>
            <div>
              <small>
                День {e.day} · {e.source}
              </small>
              <b>{e.title}</b>
            </div>
            <ChevronRight size={16} />
          </button>
        ))}
      </div>
    ) : (
      <p className="empty">Связанных сообщений пока нет.</p>
    )
  }
  const holdingRows = Object.entries(r.holdings)
  const portfolio = (compact = false) => (
    <section className="panel">
      <div className="panel-head">
        <h2>Портфель</h2>
        <Wallet size={19} />
      </div>
      <small>Общая стоимость</small>
      <div className="big-value">{units(worth(r))}</div>
      <p className="delta">
        С начала партии {percent((worth(r) / CAPITAL - 1) * 100)}
      </p>
      <div className="split-row">
        <span>Свободные средства</span>
        <b>{units(r.cash)}</b>
      </div>
      {holdingRows.map(([id, n]) => (
        <button className="portfolio-line" key={id} onClick={() => pick(id)}>
          <span>
            {era.companies.find((c) => c.id === id)!.name}
            <small>
              {n} шт. · {units(quote(r, id))}
            </small>
          </span>
          <strong>{units(n * quote(r, id))}</strong>
        </button>
      ))}
      {!holdingRows.length && (
        <p className="empty">Весь капитал пока в свободных средствах.</p>
      )}
      {!compact && (
        <button
          onClick={() =>
            setModal({ kind: 'order', action: 'Оставить деньги свободными' })
          }
        >
          Оставить деньги свободными
        </button>
      )}
    </section>
  )
  return (
    <div className={'game era-' + r.era}>
      <header className="game-head">
        <Brand click={home} />
        <span>
          {cfg.sub} · {era.year}
        </span>
        <span>
          <Wallet size={15} />
          {units(r.cash)}
        </span>
        <span>
          <CalendarDays size={15} />
          День {r.day} из 14
        </span>
        <button
          className="icon-btn"
          aria-label="Правила игры"
          onClick={() => setModal({ kind: 'rules' })}
        >
          <CircleHelp size={19} />
        </button>
      </header>
      <main className="desk-body">
        {r.closed ? (
          <GameReport r={r} again={home} />
        ) : (
          <>
            <div className="desk-title">
              <div>
                <div className="overline">
                  <i />
                  {r.era === 'us'
                    ? 'Биржевой бюллетень'
                    : r.era === 'post'
                      ? 'Оперативная сводка'
                      : 'Рыночный терминал'}
                </div>
                <h1>{cfg.title}</h1>
                <p>{dateText(r)} · Учебная сессия</p>
              </div>
              <div className="day-action">
                <button className="primary" onClick={next}>
                  {r.day === 14 ? 'Завершить 14-й день' : 'Следующий день'}
                  <ArrowRight size={16} />
                </button>
                <progress max="14" value={r.day} aria-label="Прогресс партии" />
              </div>
            </div>
            <nav className="desk-nav" aria-label="Игровые разделы">
              {(
                [
                  ['Биржа', ChartNoAxesCombined],
                  ['Портфель', Wallet],
                  ['Новости', Newspaper],
                  ['Журнал', FileClock],
                ] as const
              ).map(([name, Icon]) => (
                <button
                  className={tab === name ? 'on' : ''}
                  onClick={() => setTab(name)}
                  key={name}
                >
                  <Icon size={16} />
                  {name}
                </button>
              ))}
            </nav>
            {msg && (
              <p role="status" className="status-note">
                {msg}
              </p>
            )}
            {tab === 'Биржа' ? (
              <div className="market-layout">
                <section className="panel watch">
                  <div className="panel-head">
                    <h2>Компании</h2>
                    <LibraryBig size={17} />
                  </div>
                  {era.companies.map((c) => (
                    <button
                      className={asset === c.id ? 'picked' : ''}
                      key={c.id}
                      onClick={() => pick(c.id)}
                    >
                      <span>
                        <b>{c.name}</b>
                        <small>{c.sector}</small>
                      </span>
                      <span>{num(quote(r, c.id) / 100, 2)}</span>
                    </button>
                  ))}
                </section>
                <div className="market-column">
                  <section className="panel company-profile">
                    <small>
                      {company.sector} · {company.id}
                    </small>
                    <h2>{company.name}</h2>
                    <p>{company.description}</p>
                    <div className="subnav">
                      {['Котировки', 'История событий'].map((s) => (
                        <button
                          className={detail === s ? 'on' : ''}
                          onClick={() => setDetail(s)}
                          key={s}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                    {detail === 'История событий' ? (
                      newsList(related)
                    ) : (
                      <>
                        <div className="quote">
                          <strong>{units(price)}</strong>
                          <small
                            className={
                              r.day === 1
                                ? ''
                                : price >= quote(r, asset, r.day - 1)
                                  ? 'up'
                                  : 'down'
                            }
                          >
                            {r.day > 1
                              ? percent(
                                  (price / quote(r, asset, r.day - 1) - 1) *
                                    100,
                                ) + ' за день'
                              : 'Стартовая цена'}
                          </small>
                        </div>
                        <LineChart
                          label={'Учебные котировки ' + company.name}
                          {...chartSeries(r, asset)}
                          format={(v) => num(v / 100, 2)}
                        />
                        <small className="chart-note">
                          Первые пять точек — модельные котировки до начала
                          партии.
                        </small>
                        <div className="indicators">
                          {guides.map((g, i) => (
                            <button
                              key={g.key}
                              onClick={() => {
                                save(
                                  observe(r, {
                                    asset,
                                    kind: 'metric',
                                    key: g.key,
                                  }),
                                )
                                setModal({ kind: 'metric', idx: i })
                              }}
                              aria-label={'Пояснить: ' + g.name}
                            >
                              <span>
                                {i === 0 ? 'P/E' : g.name}{' '}
                                <CircleHelp size={13} />
                              </span>
                              <b>{metrics(snapshot)[i]}</b>
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                    <div className="trade-bar">
                      <button
                        className="primary"
                        onClick={() =>
                          setModal({ kind: 'order', action: 'Купить' })
                        }
                      >
                        Купить
                      </button>
                      <button
                        disabled={!r.holdings[asset]}
                        onClick={() =>
                          setModal({ kind: 'order', action: 'Продать' })
                        }
                      >
                        Продать
                      </button>
                      <button
                        onClick={() =>
                          setModal({
                            kind: 'order',
                            action: r.holdings[asset]
                              ? 'Удержать'
                              : 'Оставить деньги свободными',
                          })
                        }
                      >
                        {r.holdings[asset]
                          ? 'Удержать'
                          : 'Оставить деньги свободными'}
                      </button>
                    </div>
                    <button
                      className="hint-btn"
                      onClick={() => setModal({ kind: 'risk' })}
                    >
                      <ShieldQuestion size={16} />
                      Оценить риск
                    </button>
                  </section>
                </div>
                <aside className="market-column">
                  {portfolio(true)}
                  <section className="panel">
                    <div className="panel-head">
                      <h2>Лента новостей</h2>
                      <Newspaper size={17} />
                    </div>
                    {newsList(available.slice(0, 3))}
                    <button
                      className="link-btn"
                      onClick={() => setTab('Новости')}
                    >
                      Все сообщения <ArrowRight size={14} />
                    </button>
                  </section>
                </aside>
              </div>
            ) : tab === 'Портфель' ? (
              portfolio()
            ) : tab === 'Новости' ? (
              <section className="panel">
                <h2>Новости эпохи</h2>
                <p>Доступные выпуски к {r.day}-му игровому дню.</p>
                {newsList(available)}
              </section>
            ) : (
              <section className="panel">
                <h2>Журнал решений</h2>
                {!r.decisions.length && (
                  <p className="empty">
                    Здесь появятся твои сделки и дни без изменения портфеля.
                  </p>
                )}
                {r.decisions
                  .map((d, i) => (
                    <details key={i} className="journal-entry">
                      <summary>
                        <span>
                          День {d.day} · {d.action}
                        </span>
                        <b>
                          {d.action === 'Оставить деньги свободными'
                            ? 'Свободные средства'
                            : era.companies.find((c) => c.id === d.asset)!.name}
                        </b>
                      </summary>
                      <p>
                        {d.qty
                          ? d.qty + ' шт. × ' + units(d.price) + ' · '
                          : ''}
                        {d.automatic
                          ? 'День завершён без заявки.'
                          : d.reason.basis || 'Основание не указано.'}{' '}
                        {d.reason.note}
                      </p>
                      {d.reason.condition && (
                        <p>Условие пересмотра — {d.reason.condition}</p>
                      )}
                      <small>
                        Подсказок перед решением: {d.hintIds.length}
                      </small>
                    </details>
                  ))
                  .reverse()}
                {r.hints.length > 0 && (
                  <>
                    <h3>Обращения за подсказками</h3>
                    {r.hints.map((h, i) => (
                      <p key={i}>
                        День {h.day} ·{' '}
                        {era.companies.find((c) => c.id === h.asset)!.name} ·{' '}
                        {h.hypothesis || 'Гипотеза не записана'}
                      </p>
                    ))}
                  </>
                )}
              </section>
            )}
          </>
        )}
        <footer>
          <span>Код сценария · {r.seed}</span>
          <button onClick={home}>
            <BookOpen size={14} /> Путеводитель
          </button>
        </footer>
      </main>
      {displayed && (
        <Modal
          key={
            displayed.kind +
            (displayed.kind === 'event' ? displayed.event.id : '')
          }
          title={
            displayed.kind === 'event'
              ? 'Специальный выпуск'
              : displayed.kind === 'order'
                ? 'Решение игрока'
                : displayed.kind === 'metric'
                  ? 'Справочник показателей'
                  : displayed.kind === 'rules'
                    ? 'Путеводитель'
                    : 'Разбор риска'
          }
          close={close}
        >
          {displayed.kind === 'event' && (
            <div className="event-story">
              <EventArt era={r.era} theme={displayed.event.theme} />
              <div className="overline">
                Игровая новость · {dateText(r, displayed.event.day)}
              </div>
              <h2>{displayed.event.title}</h2>
              <p>{displayed.event.body}</p>
              <blockquote>{displayed.event.context}</blockquote>
              <dl>
                <div>
                  <dt>Источник</dt>
                  <dd>{displayed.event.source}</dd>
                </div>
                <div>
                  <dt>Надёжность</dt>
                  <dd>{displayed.event.reliability}</dd>
                </div>
              </dl>
              <button className="primary full" onClick={close}>
                Понятно <ArrowRight size={15} />
              </button>
            </div>
          )}
          {displayed.kind === 'order' && (
            <Order
              r={r}
              asset={asset}
              action={displayed.action}
              commit={(n) => {
                save(n)
                setModal(null)
                setMsg('Решение записано в журнал.')
              }}
            />
          )}
          {displayed.kind === 'metric' && (
            <>
              <div className="overline">{company.name}</div>
              <h2>{guides[displayed.idx].name}</h2>
              <div className="big-value">
                {metrics(snapshot)[displayed.idx]}
              </div>
              <p>{guides[displayed.idx].text}</p>
              <blockquote>{guides[displayed.idx].example}</blockquote>
              <button className="primary full" onClick={close}>
                Понятно
              </button>
            </>
          )}
          {displayed.kind === 'risk' && (
            <Risk r={r} asset={asset} update={save} />
          )}
          {displayed.kind === 'rules' && <Rules />}
        </Modal>
      )}
    </div>
  )
}
