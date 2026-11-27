import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { eras, type EraId } from './data.ts'
import { newGame, type Run } from './game.ts'
import { Lobby } from './lobby.tsx'
import { Desk } from './desk.tsx'
import './style.css'
const key = 'price-of-decision.v2'
function read() {
  const raw = localStorage.getItem(key)
  if (!raw) return null
  const data = JSON.parse(raw) as Run
  if (
    data.version !== 2 ||
    !Object.hasOwn(eras, data.era) ||
    !Number.isInteger(data.day) ||
    data.day < 1 ||
    data.day > 14 ||
    data.market?.length !== data.day ||
    !Array.isArray(data.decisions) ||
    !Array.isArray(data.hints) ||
    !Array.isArray(data.seen) ||
    !Array.isArray(data.readings) ||
    !data.holdings ||
    !Number.isFinite(data.cash)
  )
    throw Error('Повреждённые данные')
  return data
}
function App() {
  const [initial] = useState(() => {
    try {
      return { run: read(), warning: '' }
    } catch {
      return {
        run: null,
        warning: 'Сохранение недоступно. Можно начать новую партию.',
      }
    }
  })
  const [r, setRun] = useState<Run | null>(initial.run),
    [warning, warn] = useState(initial.warning),
    [view, setView] = useState(
      location.hash === '#путеводитель' ||
        decodeURI(location.hash) === '#путеводитель'
        ? 'home'
        : initial.run
          ? 'desk'
          : 'home',
    )
  function save(v: Run) {
    setRun(v)
    try {
      localStorage.setItem(key, JSON.stringify(v))
      warn('')
    } catch {
      warn(
        'Браузер не смог сохранить партию. Прогресс доступен в открытой вкладке.',
      )
    }
  }
  function go(v: 'desk' | 'home') {
    setView(v)
    location.hash = v === 'desk' ? 'игра' : 'путеводитель'
    window.scrollTo(0, 0)
  }
  function begin(era: EraId, seed: number) {
    save(newGame(era, seed))
    go('desk')
  }
  useEffect(() => {
    const nav = () => {
      setView(decodeURI(location.hash) === '#игра' ? 'desk' : 'home')
      window.scrollTo(0, 0)
    }
    const sync = (e: StorageEvent) => {
      if (e.key === key || e.key === null) {
        try {
          setRun(read())
        } catch {
          warn('Не удалось прочитать обновление партии.')
        }
      }
    }
    window.addEventListener('hashchange', nav)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('hashchange', nav)
      window.removeEventListener('storage', sync)
    }
  }, [])
  return (
    <>
      {warning && (
        <div className="save-alert" role="status">
          {warning}
        </div>
      )}
      {view === 'desk' && r ? (
        <Desk
          key={r.era + '-' + r.seed}
          r={r}
          save={save}
          home={() => go('home')}
        />
      ) : (
        <Lobby run={r} resume={() => go('desk')} start={begin} />
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
