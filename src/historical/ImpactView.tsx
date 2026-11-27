import { eras } from './data.ts'
import {
  num,
  units,
  metrics,
  CAPITAL,
  type Run,
  type PriceFactors,
} from './game.ts'
import { actionLedger, type Ledger } from './impact.ts'

const pp = (n: number) => (n > 0 ? '+' : '') + num(n, 3) + ' п. п.'
const names = [
  'P/E',
  'Рост выручки',
  'Долг / капитал',
  'Дивидендная доходность',
]
function PriceStep({
  r,
  from,
  id,
  factors,
}: {
  r: Run
  from: number
  id: string
  factors?: PriceFactors
}) {
  const before = r.market[from - 1].stocks[id],
    after = r.market[from].stocks[id]
  const start = metrics(before),
    end = metrics(after)
  return (
    <div className="price-step">
      <p>
        <b>
          День {from} → {from + 1}.
        </b>{' '}
        {units(before.price)} → {units(after.price)} за акцию.
      </p>
      {factors ? (
        <>
          <p>
            Тенденция компании {pp(factors.trend)}, рынок {pp(factors.market)},
            отрасль {pp(factors.sector)}, индивидуальное колебание{' '}
            {pp(factors.individual)}.
          </p>
          {factors.events.length ? (
            factors.events.map((x) => {
              const e = eras[r.era].events.find((e) => e.id === x.id)!
              return (
                <p key={x.id}>
                  <b>
                    «{e.title}» · {pp(x.points)}.
                  </b>{' '}
                  Выпуск дня {x.day}, {e.source}, надёжность {e.reliability}.{' '}
                  {e.context}
                </p>
              )
            })
          ) : (
            <p>В этот переход модель не применяла новости к компании.</p>
          )}
          <p>
            Сумма факторов после ограничения ±9 %: {num(factors.change, 3)} %.
            Новая цена = {num(before.price / 100, 2)} × (1 +{' '}
            {num(factors.change, 3)} / 100) ≈ {units(after.price)}. Игра
            округляет цену до сотых по полным значениям факторов.
          </p>
        </>
      ) : (
        <p>
          Сохранены фактические котировки. Детализация факторов этого перехода
          недоступна.
        </p>
      )}
      <p>
        <b>Показатели до и после.</b>{' '}
        {names
          .map(
            (n, i) =>
              n + ' ' + start[i] + (start[i] === end[i] ? '' : ' → ' + end[i]),
          )
          .join(' · ')}
        .
      </p>
    </div>
  )
}
function ActionDetail({
  r,
  a,
  ledger,
}: {
  r: Run
  a: Ledger['days'][number]['actions'][number]
  ledger: Ledger
}) {
  const { d } = a,
    c = eras[r.era].companies.find((x) => x.id === d.asset)!,
    cashOnly = d.action === 'Оставить деньги свободными',
    last = d.day === r.day,
    day = ledger.days[d.day - 1]
  return (
    <details className="impact-row">
      <summary>
        <span>
          <small>
            День {d.day} · действие {a.index + 1}
            {d.automatic ? ' · автоматический перенос' : ''}
          </small>
          <b>
            {d.action}
            {cashOnly ? '' : ' · ' + c.name}
            {d.qty ? ' · ' + d.qty + ' шт.' : ''}
          </b>
        </span>
        <strong>{units(a.finalEffect)}</strong>
      </summary>
      <p>
        <b>Сразу после действия.</b> Свободные средства {units(a.cashBefore)} →{' '}
        {units(a.cashAfter)}.{' '}
        {!cashOnly && (
          <>
            Позиция {a.beforeQty} → {a.afterQty} шт. Цена {units(d.price)}.
          </>
        )}{' '}
        Стоимость портфеля в момент исполнения сохранилась.
      </p>
      {a.realized !== null && (
        <p>
          За продажу получено {units(a.cashChange)}. Себестоимость проданной
          доли по средней цене — {units(a.releasedCost)}. Зафиксированный
          результат продажи — {units(a.realized)}.
        </p>
      )}
      <p>
        <b>Вклад к концу партии.</b>{' '}
        {a.delta !== 0 ? (
          <>
            {a.delta} × ({num(a.finalPrice / 100, 2)} − {num(d.price / 100, 2)})
            = {units(a.finalEffect)}.{' '}
            {a.delta < 0
              ? 'После продажи этот пакет больше не участвовал в последующем движении цены.'
              : ''}
          </>
        ) : (
          <>
            Состав портфеля сохранился, изменение количества акций равно нулю.{' '}
            {cashOnly
              ? 'Свободные средства не приносят процентов.'
              : 'Движение ранее купленных акций учтено в результате дня.'}
          </>
        )}
      </p>
      {last ? (
        <p>
          Это последний день партии. Позднейшей котировки для проверки ожиданий
          нет.
        </p>
      ) : (
        <p>
          <b>До следующего дня.</b>{' '}
          {a.delta !== 0
            ? 'Вклад изменения позиции при следующей котировке — ' +
              units(a.nextEffect!) +
              '. '
            : ''}
          Весь портфель за ночь изменился на {units(day.overnight!)} по итоговым
          позициям дня.
        </p>
      )}
      {!cashOnly && (
        <>
          <p>
            <b>Было известно при выборе.</b>{' '}
            {names
              .map(
                (name, i) =>
                  name + ' ' + metrics(r.market[d.day - 1].stocks[d.asset])[i],
              )
              .join(' · ')}
            .
          </p>
          <p>
            Доступные новости:{' '}
            {d.available.length
              ? d.available
                  .map((id) => {
                    const e = eras[r.era].events.find((x) => x.id === id)!
                    return (
                      '«' +
                      e.title +
                      '» (' +
                      (d.readNews.includes(id) ? 'открыта' : 'не открыта') +
                      ')'
                    )
                  })
                  .join(', ')
              : 'связанных выпусков ещё не было'}
            .
          </p>
          {!last && (
            <>
              <PriceStep
                r={r}
                from={d.day}
                id={d.asset}
                factors={ledger.movements[d.day]?.[d.asset]}
              />
              {d.day + 1 < r.day && a.delta !== 0 && (
                <details>
                  <summary>Остальные изменения цены до финала</summary>
                  {Array.from(
                    { length: r.day - d.day - 1 },
                    (_, i) => d.day + i + 1,
                  ).map((t) => (
                    <PriceStep
                      key={t}
                      r={r}
                      from={t}
                      id={d.asset}
                      factors={ledger.movements[t]?.[d.asset]}
                    />
                  ))}
                </details>
              )}
            </>
          )}
        </>
      )}
      {d.reason.basis && (
        <p>
          Основание игрока — {d.reason.basis}. {d.reason.note}
        </p>
      )}
    </details>
  )
}
export function ImpactView({ r }: { r: Run }) {
  const ledger = actionLedger(r)
  return (
    <section className="panel impacts">
      <h2>Последствия каждого действия</h2>
      <p>
        Строка показывает, сколько изменение позиции добавило к результату к
        концу партии. Для покупки количество положительное, для продажи —
        отрицательное. Удержание и ожидание сохраняют существующую позицию.
      </p>
      <p className="math-line">
        Вклад = изменение количества × (конечная цена − цена действия)
      </p>
      <p>
        Начальный капитал {units(CAPITAL)} + сумма вкладов (
        {units(ledger.finalEffect)}) ={' '}
        <b>{units(CAPITAL + ledger.finalEffect)}</b>. Результаты следующих дней
        и прибыль, зафиксированная продажей, служат отдельными пояснениями.
      </p>
      {ledger.days.map((day) => (
        <div className="impact-day" key={day.day}>
          <h3>День {day.day}</h3>
          {day.actions.map((a) => (
            <ActionDetail r={r} a={a} ledger={ledger} key={a.index} />
          ))}
          <details>
            <summary>
              {day.overnight === null
                ? 'Портфель на финише'
                : 'Изменение всего портфеля за день ' +
                  day.day +
                  ' → ' +
                  (day.day + 1) +
                  ' · ' +
                  units(day.overnight)}
            </summary>
            <p>
              Свободно {units(day.cash)}. Стоимость портфеля после заявок —{' '}
              {units(day.equity)}.
            </p>
            {day.holdings.map((h) => (
              <p key={h.id}>
                {eras[r.era].companies.find((c) => c.id === h.id)!.name} ·{' '}
                {h.qty} шт.{' '}
                {h.nextPrice === null
                  ? '× ' + units(h.price)
                  : '× (' +
                    num(h.nextPrice / 100, 2) +
                    ' − ' +
                    num(h.price / 100, 2) +
                    ') = ' +
                    units(h.qty * (h.nextPrice - h.price))}
              </p>
            ))}
            {!day.holdings.length && (
              <p>Весь капитал остался в свободных средствах.</p>
            )}
          </details>
        </div>
      ))}
    </section>
  )
}
