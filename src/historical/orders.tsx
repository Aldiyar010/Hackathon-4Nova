import { useState } from 'react'
import { ArrowRight, ShieldQuestion } from 'lucide-react'
import { eras } from './data.ts'
import {
  worth,
  quote,
  companyNews,
  num,
  units,
  significant,
  reasons,
  blankReason,
  decide,
  type Reason,
  type Run,
  type Action,
} from './game.ts'
import { mechanisms, revisions } from './analysis.ts'
export function Order({
  r,
  asset,
  action,
  commit,
}: {
  r: Run
  asset: string
  action: Action
  commit: (r: Run) => void
}) {
  const c = eras[r.era].companies.find((c) => c.id === asset)!,
    price = quote(r, asset),
    held = r.holdings[asset] ?? 0
  const [qty, setQty] = useState('1'),
    [reason, setReason] = useState<Reason>({ ...blankReason }),
    [error, setError] = useState('')
  const trade = action === 'Купить' || action === 'Продать',
    quantity = Number(qty),
    amount = price * quantity,
    important = significant(r, asset, action, quantity),
    related = companyNews(r, asset).filter((e) =>
      r.readings.some((x) => x.kind === 'news' && x.key === e.id),
    )
  const previous = r.decisions
    .filter((d) => d.asset === asset && !d.automatic)
    .at(-1)
  const field = (key: keyof Reason, value: string) =>
    setReason({ ...reason, [key]: value })
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        try {
          commit(
            decide(
              r,
              asset,
              action,
              quantity,
              important ? reason : blankReason,
            ),
          )
        } catch (err) {
          setError((err as Error).message)
        }
      }}
    >
      <div className="overline">
        День {r.day} · {c.name}
      </div>
      <h2>
        {action === 'Купить'
          ? 'Покупка акций'
          : action === 'Продать'
            ? 'Продажа акций'
            : action}
      </h2>
      {trade ? (
        <>
          <p>
            Цена за акцию — {units(price)}. В портфеле {held} шт.
          </p>
          <label>
            Количество акций
            <input
              type="number"
              min="1"
              step="1"
              required
              value={qty}
              onChange={(e) => setQty(e.target.value)}
            />
          </label>
          <div className="split-row">
            <span>Сумма операции</span>
            <strong>{Number.isFinite(amount) ? units(amount) : '—'}</strong>
          </div>
          <small>Свободно {units(r.cash)}</small>
        </>
      ) : (
        <p>
          Портфель сохранит текущий состав. Этот выбор попадёт в журнал дня.
        </p>
      )}
      {action === 'Купить' && (held + quantity) * price > worth(r) * 0.5 && (
        <p className="warning">
          После покупки больше половины капитала будет зависеть от одной
          компании. Падение её цены заметно изменит стоимость портфеля.
        </p>
      )}
      {important && (
        <div className="reason">
          <h3>Почему ты считаешь это решение разумным?</h3>
          <label>
            Основание решения
            <select
              value={reason.basis}
              onChange={(e) => field('basis', e.target.value)}
            >
              <option value="">Выбери, если хочешь пояснить</option>
              {reasons.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Твой аргумент <small>по желанию</small>
            <textarea
              rows={2}
              maxLength={600}
              value={reason.note}
              onChange={(e) => field('note', e.target.value)}
              placeholder="Какие факты повлияли на выбор?"
            />
          </label>
          <details>
            <summary>Добавить источник или условие пересмотра</summary>
            {related.length > 0 ? (
              <>
                <label>
                  Изученное сообщение
                  <select
                    value={reason.eventId}
                    onChange={(e) => field('eventId', e.target.value)}
                  >
                    <option value="">Выбрать источник</option>
                    {related.map((e) => (
                      <option value={e.id} key={e.id}>
                        {e.title}
                      </option>
                    ))}
                  </select>
                </label>
                {reason.eventId && (
                  <>
                    <label>
                      Моя оценка надёжности
                      <select
                        value={reason.source}
                        onChange={(e) => field('source', e.target.value)}
                      >
                        <option value="">Выбрать</option>
                        {['низкая', 'средняя', 'высокая'].map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Как новость связана с бизнесом?
                      <select
                        value={reason.mechanism}
                        onChange={(e) => field('mechanism', e.target.value)}
                      >
                        <option value="">Выбрать</option>
                        {mechanisms.map((m) => (
                          <option key={m}>{m}</option>
                        ))}
                      </select>
                    </label>
                  </>
                )}
              </>
            ) : (
              <small>
                Здесь появятся связанные сообщения, которые ты откроешь в ленте.
              </small>
            )}
            <label>
              При каком условии ты изменишь решение?
              <input
                maxLength={300}
                value={reason.condition}
                onChange={(e) => field('condition', e.target.value)}
              />
            </label>
            {previous && (
              <>
                <small>
                  Предыдущее решение · день {previous.day} · {previous.action}.{' '}
                  {previous.reason.note}
                </small>
                <label>
                  Как изменилась гипотеза?
                  <select
                    value={reason.revision}
                    onChange={(e) => field('revision', e.target.value)}
                  >
                    <option value="">Выбрать</option>
                    {revisions.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
              </>
            )}
          </details>
        </div>
      )}
      {error && (
        <p className="warning" role="alert">
          {error}
        </p>
      )}
      <button className="primary full">
        {trade ? 'Подтвердить сделку' : 'Записать решение'}
        <ArrowRight size={16} />
      </button>
    </form>
  )
}
export function Risk({
  r,
  asset,
  update,
}: {
  r: Run
  asset: string
  update: (r: Run) => void
}) {
  const [hyp, setHyp] = useState(''),
    [shown, show] = useState(false),
    s = r.market.at(-1)!.stocks[asset],
    current = companyNews(r, asset)[0],
    weight = ((r.holdings[asset] ?? 0) * s.price) / worth(r)
  const risky = s.eps <= 0 || s.debt > 1.5 || weight > 0.5,
    uncertain =
      current?.reliability === 'низкая' || s.growth < 0 || s.debt > 0.8
  return (
    <>
      <div className="overline">
        <ShieldQuestion size={16} /> Подсказка аналитика
      </div>
      <h2>Оценить риск</h2>
      {!shown ? (
        <>
          <p>
            Можно сначала записать свою гипотезу, а затем сопоставить её с
            разбором. Открытие разбора будет отмечено в журнале.
          </p>
          <label>
            Моя гипотеза <small>по желанию</small>
            <textarea
              rows={2}
              value={hyp}
              maxLength={400}
              onChange={(e) => setHyp(e.target.value)}
            />
          </label>
          <button
            className="primary full"
            onClick={() => {
              update({
                ...r,
                hints: [
                  ...r.hints,
                  {
                    asset,
                    day: r.day,
                    hypothesis: hyp.trim(),
                    index: r.decisions.length,
                  },
                ],
              })
              show(true)
            }}
          >
            Открыть разбор <ArrowRight size={15} />
          </button>
        </>
      ) : (
        <>
          <h3>
            Предполагаемый риск —{' '}
            {risky ? 'высокий' : uncertain ? 'средний' : 'низкий'}
          </h3>
          <p>
            {s.eps <= 0
              ? 'У компании убыток. Проверь, сможет ли выручка покрыть расходы.'
              : s.debt > 0.8
                ? 'При текущем долге стоимость заимствований может повлиять на прибыль.'
                : 'Прибыль положительна, но спрос и затраты могут измениться.'}
          </p>
          <p>
            Доля в портфеле — {num(weight * 100, 1)} %.{' '}
            {weight > 0.5
              ? 'Одно предприятие определяет большую часть результата.'
              : 'Сопоставь эту долю с другими позициями.'}
          </p>
          <p className="callout">
            {current
              ? 'Изучи сообщение «' +
                current.title +
                '». Что сообщает первоисточник, а что остаётся предположением?'
              : 'Связанных сводок пока мало. Сравни рост продаж, прибыль и долг ближайшего по отрасли предприятия.'}
          </p>
        </>
      )}
    </>
  )
}
