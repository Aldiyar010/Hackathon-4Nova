import { ArrowRight, Printer } from 'lucide-react'
import { analysis } from './analysis.ts'
import { ImpactView } from './ImpactView.tsx'
import { eras } from './data.ts'
import { units, num, percent, quote, type Run } from './game.ts'
export function GameReport({ r, again }: { r: Run; again: () => void }) {
  const a = analysis(r),
    companies = eras[r.era].companies
  const find = (id: string) => companies.find((c) => c.id === id)!.name
  return (
    <article className="report">
      <div className="overline">
        Итоги партии · {eras[r.era].year} · 14 дней
      </div>
      <h1>Как ты принимаешь решения?</h1>
      <p>
        Игровая оценка опирается на наблюдаемые действия в этой партии. Она
        описывает записи в журнале и не служит психологической диагностикой.
      </p>
      <div className="hero-actions">
        <button className="primary" onClick={again}>
          Пройти другую эпоху <ArrowRight size={16} />
        </button>
        <button onClick={() => window.print()}>
          <Printer size={15} />
          Распечатать
        </button>
      </div>
      <div className="summary-grid">
        {[
          ['Начальный капитал', units(a.initial)],
          ['Конечный капитал', units(a.final)],
          ['Доходность портфеля', percent(a.gain)],
          ['Условный индекс', percent(a.index)],
        ].map(([k, v]) => (
          <div className="panel" key={k}>
            <small>{k}</small>
            <b>{v}</b>
          </div>
        ))}
      </div>
      <small>
        Индекс поровну распределяет стартовый капитал между компаниями эпохи и
        сохраняет купленные акции до конца. Код сценария — {r.seed}.
      </small>
      <details className="financial-formulas"><summary>Формулы доходности и индекса</summary>
        <p>Доходность портфеля = (конечный капитал / начальный капитал − 1) × 100 % = ({num(a.final/100,2)} / {num(a.initial/100,2)} − 1) × 100 % ≈ {percent(a.gain)}.</p>
        <p>Индекс = среднее доходностей всех {companies.length} компаний = ({companies.map(c=>num((quote(r,c.id)/quote(r,c.id,1)-1)*100,2)).join(' + ')}) / {companies.length} ≈ {percent(a.index)}. Значения отдельных компаний приведены в процентах.</p>
      </details>
      <section className="panel">
        <h2>Как рассчитан учебный балл</h2>
        <p>
          Для каждого навыка игра складывает баллы подходящих значимых решений и
          делит сумму на их количество. Затем берёт среднее оценок навыков с
          наблюдениями. На каждом этапе среднее округляется до ближайшего
          целого.
        </p>
        <p className="math-line">
          {a.covered
            ? 'Итог = округл((' +
              a.skills
                .filter((s) => s.n)
                .map((s) => s.score)
                .join(' + ') +
              ') / ' +
              a.covered +
              ') = ' +
              a.overall +
              ' из 100'
            : 'Итог пока не определён: в журнале нет подходящих решений.'}
        </p>
        <small>
          Охвачено навыков: {a.covered} из 5. Доходность и число подсказок не
          входят в формулу. Раскрой навык для проверки слагаемых.
        </small>
        <details>
          <summary>Какие решения входят в среднее?</summary>
          <p>
            Игра запрашивает аргументацию при первом самостоятельном решении по
            компании, при явном удержании или ожидании, при сделке от 15 %
            капитала либо при связанном выпуске в день сделки. Автоматический
            перенос дня пропускается. Для логики и достоверности нужна доступная
            новость по компании, для адаптивности — предыдущее самостоятельное
            решение по той же компании. Доступный навык с нулём заработанных
            баллов учитывается в среднем.
          </p>
        </details>
        {a.skills.map((s) => (
          <details className="skill" key={s.name}>
            <summary>
              <strong>{s.name}</strong>
              <b>{s.n ? s.score + ' / 100' : 'Нет наблюдений'}</b>
            </summary>
            <p>{s.formula}</p>
            {s.n > 0 ? (
              <>
                <p className="math-line">
                  Балл навыка = округл({s.sum} / {s.n}) = {s.score}
                </p>
                {s.rows.map((row) => (
                  <div className="point-row" key={row.index}>
                    <b>
                      День {row.day} · действие {row.index + 1} · {row.action} ·{' '}
                      {find(row.asset)}
                    </b>
                    <p>
                      {row.terms.map((t) => t.earned).join(' + ')} ={' '}
                      {row.points} из 100
                    </p>
                    <small>
                      {row.terms
                        .map(
                          (t) => t.label + ' — ' + t.earned + ' из ' + t.weight,
                        )
                        .join(' · ')}
                    </small>
                  </div>
                ))}
              </>
            ) : (
              <small>
                Подходящих решений нет. Этот навык пропущен при вычислении
                среднего.
              </small>
            )}
          </details>
        ))}
      </section>
      <ImpactView r={r} />
      <section className="panel">
        <h2>Подсказки и самостоятельность</h2>
        <p>
          Открыто разборов: {r.hints.length}. Из них {a.verified} сопровождались
          собственной гипотезой до просмотра. Самостоятельных значимых решений —{' '}
          {a.solo}, после подсказки — {a.helped}.
        </p>
        <p>
          {a.helpQuality !== null && a.soloQuality !== null
            ? 'Полнота записи (основание, аргумент, условие пересмотра) в среднем: с разбором — ' +
              num(a.helpQuality, 1) +
              ' из 3, без разбора — ' +
              num(a.soloQuality, 1) +
              ' из 3. Такое сравнение не устанавливает причину различия.'
            : 'Для сравнения полноты аргументации нужны значимые решения и с подсказкой, и без неё.'}
        </p>
        {r.hints.length > 0 && (
          <p>
            {a.beforeHelp !== null && a.afterHelp !== null
              ? 'До первого разбора полнота записи составляла ' +
                num(a.beforeHelp, 1) +
                ' из 3, после — ' +
                num(a.afterHelp, 1) +
                ' из 3.'
              : 'Для сравнения «до и после» пока мало записей по одну из сторон первого разбора.'}
          </p>
        )}
        {r.hints.length > 0 && (
          <details>
            <summary>История обращений</summary>
            {r.hints.map((h, i) => (
              <p key={i}>
                День {h.day} · {find(h.asset)} ·{' '}
                {r.decisions.find((d) => d.hintIds.includes(i))?.action ??
                  'Без последующего решения'}
                {h.hypothesis ? ' · Гипотеза: ' + h.hypothesis : ''}
              </p>
            ))}
          </details>
        )}
      </section>
      <section className="panel">
        <h2>Что попробовать в следующей партии</h2>
        <ol>
          {a.tips.map((t) => (
            <li key={t.name}>
              <b>
                {t.name} · {t.n ? t.score + '/100' : 'пока нет наблюдений'}.
              </b>{' '}
              {t.tip}
            </li>
          ))}
        </ol>
      </section>
    </article>
  )
}
