import { useEffect, useRef, useState, type ReactNode } from 'react'
import { X, Layers3, ChevronRight, ArrowUpRight, BookOpen } from 'lucide-react'
import { type EraId } from './data.ts'
export const eraList: EraId[] = ['us', 'post', 'now']
export const cover = {
  us: {
    year: 1935,
    sub: 'США',
    title: 'Великая депрессия',
    image: '/art/1930.jpg',
    line: 'Банковские сводки, первые признаки оживления и осторожный спрос.',
  },
  post: {
    year: 1996,
    sub: 'Постсоветские страны',
    title: 'Время перемен',
    image: '/art/1990.jpg',
    line: 'Приватизация, нестабильные расчёты и новости из заводских проходных.',
  },
  now: {
    year: 2026,
    sub: 'Современность',
    title: 'Технологическая гонка',
    image: '/art/2026.jpg',
    line: 'Искусственный интеллект, цепочки поставок и скорость цифровых медиа.',
  },
}
export const guides = [
  {
    key: 'pe',
    name: 'Цена / прибыль',
    short: 'P/E',
    example:
      'Цена акции — 120 ед., годовая прибыль на акцию — 10 ед. P/E равен 12.',
    text: 'Сколько единиц цены приходится на одну единицу годовой прибыли. Низкое значение бывает и при слабых перспективах. Для убыточной компании показываем «Н/Д».',
    ask: 'У одной компании P/E ниже. Этого достаточно для решения?',
    answers: [
      'Да, она точно дешевле своей реальной стоимости',
      'Нужно сравнить риски и прибыль в отрасли',
    ],
    correct: 1,
  },
  {
    key: 'growth',
    name: 'Рост выручки',
    short: 'Выручка',
    example: 'Продажи выросли со 100 до 110 ед. Рост выручки — 10 %.',
    text: 'Как изменилась сумма продаж за год. Даже быстрый рост продаж может сопровождаться убытком, если затраты растут быстрее.',
    ask: 'Продажи выросли на 10 %. Что проверить дальше?',
    answers: ['Затраты и прибыль', 'Только вчерашнюю цену акции'],
    correct: 0,
  },
  {
    key: 'debt',
    name: 'Долг / капитал',
    short: 'Долг',
    example: 'Долг 80 ед. при собственном капитале 100 ед. даёт отношение 0,8.',
    text: 'Сколько долга приходится на единицу собственного капитала. Сравнивай предприятия одной отрасли и их способность обслуживать долг.',
    ask: 'С чем полезнее сравнить уровень долга?',
    answers: [
      'С ценой одной акции',
      'С долгом похожих предприятий и их доходами',
    ],
    correct: 1,
  },
  {
    key: 'yield',
    name: 'Дивидендная доходность',
    short: 'Дивиденды',
    example:
      'Прошлая выплата 3 ед. при цене акции 100 ед. даёт доходность 3 %.',
    text: 'Отношение годовой выплаты к цене акции. Размер следующей выплаты может снизиться до нуля. В игре показатель справочный.',
    ask: 'Прошлая выплата гарантирует следующую?',
    answers: ['Нет, решение о выплатах может измениться', 'Да, на все 14 дней'],
    correct: 0,
  },
]
export function Brand({ click }: { click: () => void }) {
  return (
    <button
      className="brand"
      onClick={click}
      aria-label="Цена решения — на главную"
    >
      <span className="seal">
        <Layers3 size={25} strokeWidth={1.6} />
      </span>
      <b>Цена решения</b>
    </button>
  )
}
export function Modal({
  title,
  children,
  close,
  wide = false,
}: {
  title: string
  children: ReactNode
  close: () => void
  wide?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = ref.current!
    node.showModal()
    const before = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      node.close()
      document.body.style.overflow = before
    }
  }, [])
  return (
    <dialog
      className={'h-modal ' + (wide ? 'wide' : '')}
      aria-label={title}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
    >
      <div className="modal-top">
        <span>{title}</span>
        <button className="icon-btn" onClick={close} aria-label="Закрыть окно">
          <X size={18} />
        </button>
      </div>
      <div className="modal-inside">{children}</div>
    </dialog>
  )
}
export function Tutorial() {
  const [idx, set] = useState(0),
    [a, answer] = useState<number | null>(null),
    g = guides[idx]
  return (
    <div className="tutorial">
      <div className="pill-row">
        {guides.map((x, i) => (
          <button
            className={idx === i ? 'on' : ''}
            key={x.key}
            onClick={() => {
              set(i)
              answer(null)
            }}
          >
            {x.short}
          </button>
        ))}
      </div>
      <h3>{g.name}</h3>
      <p>{g.text}</p>
      <blockquote>{g.example}</blockquote>
      <b>{g.ask}</b>
      <div className="option-list">
        {g.answers.map((s, i) => (
          <button
            key={s}
            onClick={() => answer(i)}
            className={a === i ? 'on' : ''}
          >
            {s}
            <ChevronRight size={15} />
          </button>
        ))}
      </div>
      {a !== null && (
        <p role="status" className="feedback">
          {a === g.correct ? 'Верно. ' : 'Попробуй ещё раз. '}
          {g.answers[g.correct]}.
        </p>
      )}
    </div>
  )
}
export function Rules() {
  return (
    <div className="rules">
      <h2>Как устроена игра</h2>
      <ol>
        <li>
          <b>Выбери историческую эпоху.</b> На старте у тебя 100 000 игровых
          единиц и 14 дней.
        </li>
        <li>
          <b>Проверь сведения.</b> Читай новости, сравнивай показатели и замечай
          противоречия между источниками.
        </li>
        <li>
          <b>Прими решение.</b> Покупай, продавай, удерживай акции или оставляй
          деньги свободными. Точное движение цен неизвестно.
        </li>
        <li>
          <b>Подведи итог.</b> Подсказки входят в журнал самостоятельности. В
          отчёте увидишь, как работали твои аргументы.
        </li>
      </ol>
      <h3>
        <BookOpen size={18} /> Практика с показателями
      </h3>
      <Tutorial />
    </div>
  )
}
export function Photo({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false)
  return failed ? (
    <div aria-label={alt} role="img" className="photo-fallback">
      <Layers3 size={50} />
    </div>
  ) : (
    <img src={src} alt={alt} onError={() => setFailed(true)} />
  )
}
export function Sources({
  items,
}: {
  items: { label: string; url: string }[]
}) {
  return (
    <details className="sources">
      <summary>Исторические источники</summary>
      {items.map((s) => (
        <a href={s.url} target="_blank" rel="noreferrer" key={s.url}>
          {s.label}
          <ArrowUpRight size={13} />
        </a>
      ))}
    </details>
  )
}
