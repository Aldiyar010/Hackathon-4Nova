import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  LayoutDashboard,
  Compass,
  BriefcaseBusiness,
  NotebookPen,
  Radio,
  FileChartColumn,
  BookOpen,
  Settings,
  ChevronRight,
  PanelLeft,
  Menu,
  X,
  ArrowUpRight,
  CalendarDays,
  ArrowRight,
  FlaskConical,
  ChevronsUpDown,
  ShieldCheck,
} from 'lucide-react'
import { newRun, advance, demoRun, type Run } from './engine.ts'
import { eventOn } from './scenario.ts'
import { Dashboard } from './dashboard.tsx'
import { Portfolio, Market, Profile } from './market.tsx'
import { EventPage, Journal } from './history.tsx'
import { Learning, LessonView, Onboarding } from './learning.tsx'
import { lessons } from './education.ts'
import { PersonalSettings } from './settings.tsx'
import { ReportPage as ReportScreen, recommended } from './report.tsx'

import { Logo } from './visuals.tsx'
import './style.css'
const navItems = [
  ['Dashboard', LayoutDashboard],
  ['Market Explorer', Compass],
  ['My Portfolio', BriefcaseBusiness],
  ['Decision Log', NotebookPen],
  ['Market Events', Radio],
  ['My Report', FileChartColumn],
  ['Learning Center', BookOpen],
  ['Settings', Settings],
] as const
export type Store = {
  version: 1
  name: string
  run: Run | null
  archive: Run[]
  lessons: Record<string, number>
}
const key = 'investiq.workspace.v1',
  fresh = (): Store => ({
    version: 1,
    name: 'Student',
    run: null,
    archive: [],
    lessons: {},
  })
function read(): Store {
  const raw = localStorage.getItem(key)
  if (!raw) return fresh()
  const s = JSON.parse(raw)
  if (
    s.version !== 1 ||
    typeof s.name !== 'string' ||
    !Array.isArray(s.archive) ||
    !s.lessons ||
    (s.run !== null &&
      (!s.run ||
        !Number.isInteger(s.run.day) ||
        s.run.day < 1 ||
        s.run.day > 14 ||
        !Array.isArray(s.run.history) ||
        s.run.history.length !== s.run.day ||
        !Array.isArray(s.run.trades) ||
        !s.run.holdings ||
        !s.run.reviewed ||
        !s.run.reflections))
  )
    throw Error('Invalid saved workspace.')
  return s
}
const slug = (s: string) => s.toLowerCase().replaceAll(' ', '-')
function pageFromHash() {
  return (
    navItems.find(([p]) => slug(p) === location.hash.slice(1))?.[0] ??
    'Dashboard'
  )
}
type Modal =
  | { kind: 'start' | 'finish' }
  | { kind: 'profile' | 'lesson'; id: string }
  | null
function Dialog({
  title,
  close,
  children,
  wide,
}: {
  title: string
  close: () => void
  children: ReactNode
  wide?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      d.close()
      document.body.style.overflow = ''
    }
  }, [])
  return (
    <dialog
      className={wide ? 'wide-dialog' : ''}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const b = e.currentTarget.getBoundingClientRect()
          if (
            e.clientX < b.left ||
            e.clientX > b.right ||
            e.clientY < b.top ||
            e.clientY > b.bottom
          )
            close()
        }
      }}
    >
      <div className="dialog-head">
        <b>{title}</b>
        <button className="icon-btn" aria-label="Close dialog" onClick={close}>
          <X size={18} />
        </button>
      </div>
      <div className="dialog-content">{children}</div>
    </dialog>
  )
}
function App() {
  const [init] = useState(() => {
    try {
      return { db: read(), error: '' }
    } catch {
      return {
        db: fresh(),
        error:
          'Saved data could not be loaded. This workspace is temporary until local storage is available.',
      }
    }
  })
  const [db, setDb] = useState(init.db),
    [storageError, setStorageError] = useState(init.error),
    [example] = useState(demoRun),
    [page, setPage] = useState<string>(pageFromHash),
    [modal, setModal] = useState<Modal>(null),
    [drawer, setDrawer] = useState(false),
    [toast, setToast] = useState('')
  const [previewArchive, setPreviewArchive] = useState<Run | null>(null)
  const r = db.run ?? example,
    demo = !db.run
  const save = (next: Store) => {
    try {
      if (init.error) throw Error()
      localStorage.setItem(key, JSON.stringify(next))
      setStorageError('')
    } catch {
      setStorageError(
        'Local saving is unavailable. Keep this tab open to retain this session.',
      )
    }
    setDb(next)
  }
  useEffect(() => {
    function pageChange() {
      setPage(pageFromHash())
      setDrawer(false)
      setModal(null)
      setPreviewArchive(null)
      window.scrollTo(0, 0)
    }
    function sync(e: StorageEvent) {
      if (e.key === key || e.key === null) {
        try {
          setDb(read())
          setModal(null)
          setPreviewArchive(null)
        } catch {
          setStorageError('Saved data could not be read.')
        }
      }
    }
    window.addEventListener('hashchange', pageChange)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('hashchange', pageChange)
      window.removeEventListener('storage', sync)
    }
  }, [])
  useEffect(() => {
    document.title = page + ' · InvestIQ'
  }, [page])
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(''), 4300)
      return () => clearTimeout(timer)
    }
  }, [toast])
  const nav = (p: string) => {
    location.hash = slug(p)
    setPage(p)
    setDrawer(false)
    setModal(null)
    setPreviewArchive(null)
    window.scrollTo(0, 0)
  }
  const mutate = (run: Run) => {
    if (!demo) save({ ...db, run })
  }
  const start = () => setModal({ kind: 'start' }),
    open = (id: string) => setModal({ kind: 'profile', id }),
    lesson = (id: string) => setModal({ kind: 'lesson', id })
  function begin(a: number[] | null) {
    save({
      ...db,
      run: newRun(a),
      archive: db.run ? [db.run, ...db.archive] : db.archive,
    })
    nav('Dashboard')
    setToast('Your virtual portfolio is ready.')
  }
  function finish() {
    mutate({ ...r, closed: true })
    nav('My Report')
    setToast('Simulation complete. Your report is ready.')
  }
  function next() {
    if (r.day === 14) {
      setModal({ kind: 'finish' })
      return
    }
    const updated = advance(r)
    mutate(updated)
    setToast(
      'Day ' +
        updated.day +
        ' · ' +
        (eventOn(updated.day)?.title ?? 'Simulated prices updated.'),
    )
  }
  const recs = recommended(r)
  return (
    <div className="app-shell">
      <a
        className="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('content')?.focus()
        }}
      >
        Skip navigation
      </a>
      {drawer && (
        <button
          className="scrim"
          aria-label="Close navigation"
          onClick={() => setDrawer(false)}
        />
      )}
      <aside className={'sidebar ' + (drawer ? 'shown' : '')}>
        <a
          className="brand-wrap"
          href="#dashboard"
          onClick={() => nav('Dashboard')}
        >
          <Logo />
        </a>
        <div className="side-nav">
          <small className="nav-label">WORKSPACE</small>
          {navItems.map(([p, Icon], i) => (
            <div key={p}>
              {i === 6 && (
                <div className="nav-divider">
                  <small className="nav-label">RESOURCES</small>
                </div>
              )}
              <a
                href={'#' + slug(p)}
                onClick={() => nav(p)}
                aria-current={page === p ? 'page' : undefined}
                className={'nav-link ' + (page === p ? 'active' : '')}
              >
                <Icon size={18} />
                {p}
                {page === p && <i />}
              </a>
            </div>
          ))}
        </div>
        <div className="side-bottom">
          <button className="guide" onClick={() => nav('Market Events')}>
            <span className="guide-ico">
              <CalendarDays size={20} />
            </span>
            <span>
              <b>Scenario timeline</b>
              <small>Day {r.day} of 14</small>
            </span>
            <ArrowUpRight size={14} />
          </button>
          <button className="userbox" onClick={() => nav('Settings')}>
            <span className="avatar">{db.name.slice(0, 2).toUpperCase()}</span>
            <span>
              <b>{db.name}</b>
              <small>Local workspace</small>
            </span>
            <ChevronsUpDown size={14} />
          </button>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <button
            className="mobile-menu icon-btn"
            onClick={() => setDrawer(true)}
            aria-label="Open navigation"
          >
            <Menu size={21} />
          </button>
          <span className="breadcrumb">
            <PanelLeft size={16} />
            Workspace <ChevronRight size={13} /> <b>{page}</b>
          </span>
          <span className="sim-tag">
            <i />
            Simulation mode
          </span>
        </header>
        <main id="content" tabIndex={-1}>
          {storageError && (
            <p className="error" role="alert">
              {storageError}
            </p>
          )}
          {demo && page !== 'Dashboard' && (
            <div className="demo-note">
              <FlaskConical size={15} /> Demo workspace{' '}
              <button onClick={start}>
                Start my simulation <ArrowRight size={13} />
              </button>
            </div>
          )}
          {page === 'Dashboard' && (
            <Dashboard r={r} demo={demo} nav={nav} start={start} next={next} />
          )}
          {page === 'Market Explorer' && <Market r={r} open={open} />}
          {page === 'My Portfolio' && (
            <Portfolio
              r={r}
              open={open}
              explore={() => nav('Market Explorer')}
              log={() => nav('Decision Log')}
            />
          )}
          {page === 'Decision Log' && <Journal r={r} />}
          {page === 'Market Events' && (
            <EventPage r={r} demo={demo} update={mutate} open={open} />
          )}
          {page === 'Learning Center' && (
            <Learning completed={db.lessons} recommended={recs} open={lesson} />
          )}
          {page === 'My Report' && (
            <ReportScreen
              r={r}
              demo={demo}
              finish={() => setModal({ kind: 'finish' })}
              lesson={lesson}
            />
          )}
          {page === 'Settings' && (
            <PersonalSettings
              db={db}
              save={(name) => {
                save({ ...db, name })
                setToast('Profile updated.')
              }}
              start={start}
              finish={() => setModal({ kind: 'finish' })}
              archive={(run) => setPreviewArchive(run)}
            />
          )}
          <footer>
            <ShieldCheck size={13} /> Educational simulation · All funds,
            companies and market data are fictional.
          </footer>
        </main>
      </div>
      {toast && (
        <div className="toast" role="status">
          <ShieldCheck size={16} />
          {toast}
        </div>
      )}
      {modal && (
        <Dialog
          key={modal.kind + ('id' in modal ? modal.id : '')}
          title={
            modal.kind === 'profile'
              ? 'Simulated company profile'
              : modal.kind === 'lesson'
                ? 'Learning Center'
                : modal.kind === 'finish'
                  ? 'Complete simulation'
                  : 'Start your simulation'
          }
          close={() => setModal(null)}
        >
          {modal.kind === 'start' && <Onboarding start={begin} />}
          {modal.kind === 'finish' && (
            <>
              <h2>Finish on day {r.day}?</h2>
              <p>
                {r.day < 14
                  ? 'Finishing early gives your report fewer days of observations. '
                  : ''}
                Your portfolio and decision log will be saved for review.
              </p>
              <div className="actions">
                <button onClick={() => setModal(null)}>Keep reviewing</button>
                <button className="primary" onClick={finish}>
                  Finish and view report
                </button>
              </div>
            </>
          )}
          {modal.kind === 'profile' && (
            <Profile
              r={r}
              id={modal.id}
              mutate={mutate}
              demo={demo}
              start={start}
              done={() => {
                setModal(null)
                setToast('Transaction confirmed and saved to Decision Log.')
              }}
            />
          )}
          {modal.kind === 'lesson' && (
            <LessonView
              lesson={lessons.find((l) => l.id === modal.id)!}
              onComplete={(n) =>
                save({ ...db, lessons: { ...db.lessons, [modal.id]: n } })
              }
              report={() => nav('My Report')}
            />
          )}
        </Dialog>
      )}
      {previewArchive && (
        <Dialog
          wide
          title="Archived simulation"
          close={() => setPreviewArchive(null)}
        >
          <ReportScreen
            r={previewArchive}
            demo={false}
            finish={() => {}}
            lesson={(id) => {
              setPreviewArchive(null)
              lesson(id)
            }}
          />
        </Dialog>
      )}
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
