import { eras } from './data.ts'
import { worth, CAPITAL, benchmark, type Run, type Decision } from './game.ts'
export const mechanisms = [
  'Условия могут изменить расходы, спрос или прибыль',
  'Результат зависит от масштаба события',
  'Новость гарантирует движение цены',
]
export const revisions = [
  'Сохраняю прежнюю гипотезу после проверки',
  'Меняю гипотезу с учётом новых сведений',
  'Пока не пересматривал',
]
export function evaluate(r: Run, d: Decision, index: number) {
  const e = eras[r.era].events.find((x) => x.id === d.reason.eventId)
  const read = !!e && d.readNews.includes(e.id)
  const compared =
    d.metrics.length >= 2 || (d.otherAssets.length > 0 && d.metrics.length > 0)
  const previous = r.decisions
    .slice(0, index)
    .findLast((x) => x.asset === d.asset && !x.automatic)
  const fresh =
    previous && d.readNews.some((id) => !previous.readNews.includes(id))
  const assessed = read && d.reason.source === e?.reliability
  const condition = !!d.reason.condition.trim(),
    explained = !!d.reason.note.trim()
  const cause = read && mechanisms.slice(0, 2).includes(d.reason.mechanism)
  const revised = !!fresh && revisions.slice(0, 2).includes(d.reason.revision)
  function row(criteria: [string, number, boolean][]) {
    const terms = criteria.map(([label, weight, met]) => ({
      label,
      weight,
      earned: met ? weight : 0,
    }))
    return { terms, points: terms.reduce((s, t) => s + t.earned, 0) }
  }
  return [
    row([
      ['Открыт показатель', 35, !!d.metrics.length],
      ['Сопоставлены данные', 40, compared],
      ['При сравнении указано основание', 25, compared && !!d.reason.basis],
    ]),
    row([
      ['Выбрана открытая новость', 20, read],
      ['Указана возможная связь с бизнесом', 40, cause],
      ['Связь пояснена', 20, cause && explained],
      ['Записано условие пересмотра при этой связи', 20, cause && condition],
    ]),
    row([
      ['Выбрана открытая новость', 25, read],
      ['Оценка совпала с пометкой источника', 50, assessed],
      ['При оценке записано условие проверки', 25, assessed && condition],
    ]),
    row([
      [
        'Признана нехватка данных или задано условие',
        40,
        d.reason.basis === 'Недостаточно информации' || condition,
      ],
      ['Есть условие пересмотра', 40, condition],
      [
        'Условие подкреплено новостью или сравнением',
        20,
        condition && (read || compared),
      ],
    ]),
    row([
      ['Изучены новые сведения по прежнему решению', 35, !!fresh],
      ['Гипотеза подтверждена или пересмотрена после проверки', 35, revised],
      ['Пересмотр пояснён', 30, revised && explained],
    ]),
  ]
}
export const rubrics = [
  [
    'Анализ информации',
    '35 за открытый показатель, 40 за сопоставление двух показателей или предприятий, 25 за выбранное основание при сопоставлении.',
    'Перед решением открой два показателя и запиши, где их сигналы расходятся.',
  ],
  [
    'Причинно-следственная логика',
    '20 за прочитанную и выбранную новость, 40 за условную связь с бизнесом, ещё по 20 за пояснение и условие пересмотра.',
    'Назови одно звено между новостью и прибылью предприятия и проверь его по следующей сводке.',
  ],
  [
    'Оценка достоверности',
    '25 за прочитанную и выбранную новость, 50 за совпадение оценки надёжности с пометкой редакции, 25 за условие проверки.',
    'Сопоставь источник слуха с независимым сообщением и укажи, что подтвердит версию.',
  ],
  [
    'Работа с неопределённостью',
    '40 за признание нехватки данных или условие пересмотра, 40 за записанное условие, 20 за его сочетание с прочитанной новостью или сравнением.',
    'Запиши наблюдаемое условие, при котором изменишь своё решение.',
  ],
  [
    'Адаптивность',
    '35 за новые прочитанные сведения по прежней позиции, 35 за явный пересмотр или подтверждение гипотезы, 30 за пояснение этого выбора.',
    'Вернись к прежней гипотезе после следующей новости и объясни, почему она сохранилась или изменилась.',
  ],
]
export function analysis(r: Run) {
  const records = r.decisions.map((d, i) => ({ d, i, v: evaluate(r, d, i) }))
  const assessed = records.filter((x) => x.d.significant)
  const skills = rubrics.map(([name, formula, tip], i) => {
    const eligible = assessed.filter(({ d, i: index }) =>
      i === 4
        ? r.decisions
            .slice(0, index)
            .some((prev) => prev.asset === d.asset && !prev.automatic)
        : i === 1 || i === 2
          ? d.available.length > 0
          : true,
    )
    return {
      name,
      formula,
      tip,
      n: eligible.length,
      rows: eligible.map((x) => ({
        index: x.i,
        day: x.d.day,
        action: x.d.action,
        asset: x.d.asset,
        ...x.v[i],
      })),
      sum: eligible.reduce((total, x) => total + x.v[i].points, 0),
      score: eligible.length
        ? Math.round(
            eligible.reduce((s, x) => s + x.v[i].points, 0) / eligible.length,
          )
        : 0,
    }
  })
  const covered = skills.filter((s) => s.n > 0)
  const scoreSum = covered.reduce((total, s) => total + s.score, 0)
  const completeness = (arr: typeof assessed) =>
    arr.length
      ? arr.reduce(
          (s, { d }) =>
            s +
            Number(!!d.reason.basis) +
            Number(!!d.reason.note.trim()) +
            Number(!!d.reason.condition.trim()),
          0,
        ) / arr.length
      : null
  const helped = assessed.filter((x) => x.d.hintIds.length),
    solo = assessed.filter((x) => !x.d.hintIds.length)
  const firstHelp = r.hints[0]?.index
  const beforeHelp =
    firstHelp === undefined
      ? null
      : completeness(assessed.filter((x) => x.i < firstHelp))
  const afterHelp =
    firstHelp === undefined
      ? null
      : completeness(assessed.filter((x) => x.i >= firstHelp))
  return {
    skills,
    covered: covered.length,
    overall: covered.length ? Math.round(scoreSum / covered.length) : null,
    beforeHelp,
    afterHelp,
    helped: helped.length,
    solo: solo.length,
    helpQuality: completeness(helped),
    soloQuality: completeness(solo),
    verified: r.hints.filter((h) => h.hypothesis.trim()).length,
    initial: CAPITAL,
    final: worth(r),
    gain: (worth(r) / CAPITAL - 1) * 100,
    index: benchmark(r),
    tips: [...skills].sort((a, b) => a.score - b.score).slice(0, 3),
  }
}
