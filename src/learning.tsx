import { useState } from 'react'
import { ArrowRight, BookOpen, CheckCircle2, GraduationCap } from 'lucide-react'
import {
  assessmentLessons,
  lessons,
  type Lesson,
  type Question,
} from './education.ts'
import { PageTitle } from './visuals.tsx'
export function Quiz({
  questions,
  onDone,
  button = 'Finish quiz',
}: {
  questions: Question[]
  onDone: (answers: number[]) => void
  button?: string
}) {
  const [answers, setAnswers] = useState<number[]>([]),
    [answer, setAnswer] = useState<number | null>(null)
  const idx = answers.length,
    current = questions[idx]
  return (
    <div className="quiz">
      <small>
        Question {idx + 1} of {questions.length}
      </small>
      <div className="progress-track">
        <i style={{ width: ((idx + 1) / questions.length) * 100 + '%' }} />
      </div>
      <h3>{current.prompt}</h3>
      {current.choices.map((o, i) => (
        <button
          disabled={answer !== null}
          className={
            'answer ' +
            (answer !== null && i === current.correct
              ? 'correct'
              : answer === i
                ? 'chosen'
                : '')
          }
          onClick={() => setAnswer(i)}
          key={o}
        >
          {String.fromCharCode(65 + i)}
          <span>{o}</span>
        </button>
      ))}
      {answer !== null && (
        <>
          <p className="notice">
            {answer === current.correct
              ? 'Correct. '
              : 'Answer: ' + current.choices[current.correct] + '. '}
            {current.explanation}
          </p>
          <button
            className="primary"
            onClick={() => {
              const a = [...answers, answer]
              if (a.length === questions.length) onDone(a)
              else {
                setAnswers(a)
                setAnswer(null)
              }
            }}
          >
            {idx === questions.length - 1 ? button : 'Next question'}
            <ArrowRight size={16} />
          </button>
        </>
      )}
    </div>
  )
}
export function Onboarding({ start }: { start: (a: number[] | null) => void }) {
  const [stage, setStage] = useState<'intro' | 'quiz' | 'result'>('intro'),
    [answers, setAnswers] = useState<number[]>([])
  const missed = assessmentLessons.filter(
    (l, i) => answers[i] !== l.quiz[0].correct,
  )
  return (
    <>
      <span className="big-icon">
        <GraduationCap />
      </span>
      <h2>
        {stage === 'result' ? 'Your starting point' : 'Start your simulation'}
      </h2>
      {stage === 'intro' ? (
        <>
          <p>Learn to think, not just to trade.</p>
          <p>
            Practise with $10,000 in virtual capital over 14 simulated days. A
            six-question check helps choose your first lessons.
          </p>
          <button className="primary wide" onClick={() => setStage('quiz')}>
            Take the assessment <ArrowRight size={16} />
          </button>
          <button className="quiet wide" onClick={() => start(null)}>
            Skip assessment and start
          </button>
        </>
      ) : stage === 'quiz' ? (
        <>
          <Quiz
            questions={assessmentLessons.map((l) => l.quiz[0])}
            onDone={(a) => {
              setAnswers(a)
              setStage('result')
            }}
            button="See my results"
          />
          <button className="quiet wide" onClick={() => start(null)}>
            Skip assessment and start
          </button>
        </>
      ) : (
        <>
          <h3>
            {answers.length - missed.length} / {answers.length} correct
          </h3>
          <p>
            {missed.length
              ? 'Suggested first lesson: ' + missed[0].title
              : 'Try the benchmark lesson to connect these concepts to your portfolio.'}
          </p>
          <button className="primary" onClick={() => start(answers)}>
            Start with $10,000 <ArrowRight size={16} />
          </button>
        </>
      )}
    </>
  )
}
export function Learning({
  completed,
  recommended,
  open,
}: {
  completed: Record<string, number>
  recommended: string[]
  open: (id: string) => void
}) {
  return (
    <>
      <PageTitle
        title="Learning Center"
        sub="Short explanations, worked examples and practice questions."
      />
      <div className="company-grid">
        {[...lessons]
          .sort(
            (a, b) =>
              Number(recommended.includes(b.id)) -
              Number(recommended.includes(a.id)),
          )
          .map((l) => (
            <article className="card company lesson-card" key={l.id}>
              <div className="spread">
                <span className="iconbox green">
                  <BookOpen size={18} />
                </span>
                {l.id in completed ? (
                  <span className="pill">Quiz {completed[l.id]}/2</span>
                ) : recommended.includes(l.id) ? (
                  <span className="pill">Recommended</span>
                ) : null}
              </div>
              <h2>{l.title}</h2>
              <p>{l.text}</p>
              <button className="quiet wide" onClick={() => open(l.id)}>
                Open lesson <ArrowRight size={14} />
              </button>
            </article>
          ))}
      </div>
    </>
  )
}
export function LessonView({
  lesson,
  onComplete,
  report,
}: {
  lesson: Lesson
  onComplete: (n: number) => void
  report: () => void
}) {
  const [score, setScore] = useState<number | null>(null)
  return (
    <>
      <span className="big-icon">
        <BookOpen />
      </span>
      <h2>{lesson.title}</h2>
      <p>{lesson.text}</p>
      <div className="notice">
        <b>Worked example</b>
        <p>{lesson.example}</p>
      </div>
      <hr />
      {score === null ? (
        <Quiz
          questions={lesson.quiz}
          onDone={(ans) => {
            const n = ans.filter((a, i) => a === lesson.quiz[i].correct).length
            setScore(n)
            onComplete(n)
          }}
        />
      ) : (
        <>
          <h3>
            <CheckCircle2 size={18} /> Quiz complete · {score}/2
          </h3>
          <p>Revisit this lesson as your simulation develops.</p>
          <button onClick={report}>
            View learning report <ArrowRight size={15} />
          </button>
        </>
      )}
    </>
  )
}
