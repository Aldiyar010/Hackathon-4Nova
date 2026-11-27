import { useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Coins,
  Hourglass,
  Compass,
  Play,
  HelpCircle,
  LibraryBig,
} from 'lucide-react'
import { eras, type EraId } from './data.ts'
import {
  Brand,
  Modal,
  Photo,
  Rules,
  Tutorial,
  cover,
  eraList,
  Sources,
} from './shared.tsx'
import { freshSeed, type Run } from './game.ts'
export function Lobby({
  start,
  resume,
  run,
}: {
  start: (era: EraId, seed: number) => void
  resume: () => void
  run: Run | null
}) {
  const [selected, select] = useState<EraId | null>(null),
    [guide, setGuide] = useState(false),
    [seed, setSeed] = useState(''),
    [error, setError] = useState('')
  const scroll = () =>
    document.getElementById('eras')?.scrollIntoView({ behavior: 'smooth' })
  const choose = (id: EraId) => {
    select(id)
    setSeed('')
    setError('')
  }
  function begin() {
    if (!selected) return
    if (
      seed.trim() &&
      (!/^\d{1,10}$/.test(seed.trim()) || Number(seed) > 4294967295)
    ) {
      setError('Введи целый код от 0 до 4 294 967 295.')
      return
    }
    start(selected, seed.trim() ? Number(seed) : freshSeed())
  }
  return (
    <div className="lobby">
      <header className="mast">
        <div className="mast-inner">
          <Brand
            click={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          />
          <nav aria-label="Путеводитель">
            <button
              className="current"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              Обзор
            </button>
            <button onClick={scroll}>Эпохи</button>
            {run?.closed && <button onClick={resume}>Итоги партии</button>}
          </nav>
          <button className="manual" onClick={() => setGuide(true)}>
            <BookOpen size={16} />
            Правила игры
          </button>
        </div>
      </header>
      <main className="lobby-body">
        <section className="cover-hero">
          <div className="hero-copy">
            <div className="overline">
              <i />
              Исторический симулятор
            </div>
            <h1>
              Цена <em>решения</em>
            </h1>
            <h2>14 дней. Три эпохи. Твои решения</h2>
            <p>
              Читай новости эпохи, сопоставляй факты и решай, куда вложить
              игровой капитал. В конце узнай, какие аргументы повлияли на твой
              выбор.
            </p>
            <div className="hero-actions">
              <button
                className="primary"
                onClick={run && !run.closed ? resume : scroll}
              >
                {run && !run.closed ? 'Продолжить игру' : 'Выбрать эпоху'}
                <ArrowRight size={17} />
              </button>
              <button className="play-link" onClick={() => setGuide(true)}>
                <span>
                  <Play size={11} fill="currentColor" />
                </span>
                Как играть
              </button>
            </div>
            <div className="hero-facts">
              <span>
                <Coins />
                100 000 ед. на старте
              </span>
              <i />
              <span>
                <CalendarDays />
                14 игровых дней
              </span>
            </div>
          </div>
          <figure className="archive-cover">
            <div className="photo-back" />
            <div className="photo-sheet">
              <div className="cover-photo">
                <Photo
                  src="/art/hero.jpg"
                  alt="Архивная фотография финансового квартала Нью-Йорка"
                />
                <span className="photo-corner tl" />
                <span className="photo-corner br" />
              </div>
              <figcaption>
                <span>Уолл-стрит, Нью-Йорк</span>
                <span>1929 г.</span>
              </figcaption>
            </div>
            <div className="stamp" aria-hidden="true">
              <span>ИСТОРИЧЕСКИЙ</span>
              <Hourglass size={24} />
              <span>АРХИВ</span>
            </div>
          </figure>
        </section>
        <section id="eras" className="eras">
          <div className="era-heading">
            <div>
              <div className="overline">
                <i />
                Игровые сценарии
              </div>
              <h2>Выбери свою эпоху</h2>
            </div>
            <span className="era-count">
              <LibraryBig size={16} /> Три исторические главы
            </span>
          </div>
          <div className="era-grid">
            {eraList.map((id) => (
              <button
                key={id}
                className={'era-card ' + id}
                onClick={() => choose(id)}
              >
                <div className="era-photo">
                  <Photo src={cover[id].image} alt={cover[id].title} />
                  <span className="year">{cover[id].year}</span>
                </div>
                <div className="era-text">
                  <small>{cover[id].sub}</small>
                  <h3>{cover[id].title}</h3>
                  <p>{cover[id].line}</p>
                  <span className="era-enter">
                    Открыть эпоху <ArrowUpRight size={16} />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
        <footer>
          <span>
            <Compass size={15} /> Цена решения
          </span>
          <a href="/art/credits.html" target="_blank" rel="noreferrer">
            Фотографии и авторы ↗
          </a>
          <span>Учебная симуляция · Игровые котировки и новости</span>
        </footer>
      </main>
      {guide && (
        <Modal title="Путеводитель игрока" close={() => setGuide(false)}>
          <Rules />
          <button
            className="primary full"
            onClick={() => {
              setGuide(false)
              scroll()
            }}
          >
            К выбору эпохи <ArrowRight size={16} />
          </button>
        </Modal>
      )}
      {selected && (
        <Modal title="Начало партии" close={() => select(null)}>
          <div className={'setup-photo ' + selected}>
            <Photo src={cover[selected].image} alt={cover[selected].title} />
            <b>{cover[selected].year}</b>
          </div>
          <div className="overline">{cover[selected].sub}</div>
          <h2>{cover[selected].title}</h2>
          <p>{eras[selected].summary}</p>
          <p className="callout">
            <HelpCircle size={17} />
            {eras[selected].uncertainty}
          </p>
          <small>
            Котировки, показатели и сообщения смоделированы.{' '}
            {selected === 'post'
              ? 'Предприятия вымышлены.'
              : 'Реальные названия компаний используются в учебном сценарии.'}
          </small>
          <section className="mini-rules">
            <h3>Перед первым днём</h3>
            <p>
              На счёте 100 000 ед. У тебя 14 дней, чтобы покупать, продавать или
              ждать. Новости бывают противоречивыми, исход сделки неизвестен.
            </p>
            <p>
              Разбор риска сохраняется в журнале. В финале оцениваются твои
              проверки и аргументы.
            </p>
            <details>
              <summary>Попробовать показатели на примере</summary>
              <Tutorial />
            </details>
          </section>
          <Sources items={eras[selected].sources} />
          <details>
            <summary>Задать код для повтора</summary>
            <label>
              Код сценария
              <input
                inputMode="numeric"
                value={seed}
                onChange={(e) => setSeed(e.target.value)}
                placeholder="Случайный код"
              />
            </label>
          </details>
          {run && !run.closed && (
            <p className="warning">
              Начало новой партии заменит текущий прогресс дня {run.day}.
            </p>
          )}
          {error && (
            <p className="warning" role="alert">
              {error}
            </p>
          )}
          <button className="primary full" onClick={begin}>
            Начать игру <ArrowRight size={16} />
          </button>
        </Modal>
      )}
    </div>
  )
}
