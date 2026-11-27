import { useState } from 'react'
import { assessmentLessons } from './education.ts'
import type { Store } from './main.tsx'
import type { Run } from './engine.ts'
import { PageTitle, money } from './visuals.tsx'
import { value } from './engine.ts'
export function PersonalSettings({
  db,
  save,
  start,
  finish,
  archive,
}: {
  db: Store
  save: (name: string) => void
  start: () => void
  finish: () => void
  archive: (r: Run) => void
}) {
  const [name, setName] = useState(db.name)
  return (
    <>
      <PageTitle
        title="Settings"
        sub="Manage your local profile and simulation."
      />
      <section className="card section">
        <h2>Local profile</h2>
        <p>Your nickname, decisions and reports are stored in this browser.</p>
        <form
          className="settings-form"
          onSubmit={(e) => {
            e.preventDefault()
            if (name.trim()) save(name.trim())
          }}
        >
          <label>
            Nickname
            <input
              value={name}
              required
              maxLength={32}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <button disabled={!name.trim() || name.trim() === db.name}>
            Save nickname
          </button>
        </form>
        {db.run && (
          <p>
            <b>Initial assessment</b> ·{' '}
            {db.run.assessment
              ? db.run.assessment.filter(
                  (answer, i) =>
                    assessmentLessons[i].quiz[0].correct === answer,
                ).length + ' / 6 correct'
              : 'Skipped'}
          </p>
        )}
      </section>
      <section className="card section">
        <h2>Simulation controls</h2>
        <p>
          {!db.run
            ? 'Previewing an example. Start a fresh simulation with $10,000 in virtual cash.'
            : db.run.closed
              ? 'Completed runs are archived when you start again.'
              : 'You can finish early and review a report based on the days observed.'}
        </p>
        {db.run && !db.run.closed ? (
          <button onClick={finish}>Finish simulation early</button>
        ) : (
          <button className="primary" onClick={start}>
            Start a new simulation
          </button>
        )}
      </section>
      <section className="card section">
        <h2>Archived reports</h2>
        {db.archive.map((r, i) => (
          <div className="spread archive" key={r.id}>
            <span>
              Run {db.archive.length - i} · {r.day} days · {money(value(r))}
            </span>
            <button onClick={() => archive(r)}>View report</button>
          </div>
        ))}
        {!db.archive.length && <p>No archived runs yet.</p>}
      </section>
    </>
  )
}
