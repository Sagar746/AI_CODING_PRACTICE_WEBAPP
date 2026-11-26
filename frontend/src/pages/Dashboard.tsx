import { useState } from 'react'
import { Link } from 'react-router-dom'
import ProgressBar from '../components/ProgressBar'
import ProgressRing from '../components/ProgressRing'
import { generateExercise, type GeneratedExercise } from '../api/exercises'
import { getErrorMessage } from '../api/client'
import { mockProgress as data } from '../data/mockProgress'
import { countDone, levelPercent, levelStatus, masteryCaption, percent, summarize } from '../utils/progress'
import { useAuth } from '../auth/useAuth'
import { activity } from '../data/mockActivity'
import { goalProgress, submissionText } from '../utils/activity'

type Filter = 'all' | 'progress' | 'done'

const filters: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'progress', label: 'In progress' },
  { id: 'done', label: 'Completed' },
]

const emptyText: Record<Filter, string> = {
  all: 'No levels yet.',
  progress: 'No levels in progress yet. Start one to see it here.',
  done: 'No completed levels yet.',
}

const actionLabel = { done: 'Review', progress: 'Continue', new: 'Start' }
const card = 'rounded-xl border border-line bg-white p-6'
const ESTIMATED_MINUTES = 8 // placeholder until the backend provides challenge times
const apiDifficulty = { Easy: 'easy', Medium: 'medium', Hard: 'hard' } as const

export default function Dashboard() {
  const { user } = useAuth()
  const firstName = user?.username?.trim().split(' ')[0] || data.userName
  const [filter, setFilter] = useState<Filter>('all')
  const [generatedExercises, setGeneratedExercises] = useState<Record<number, GeneratedExercise>>({})
  const [generationError, setGenerationError] = useState<Record<number, string>>({})
  const [generatingLevel, setGeneratingLevel] = useState<number | null>(null)
  const s = summarize(data)
  const goal = goalProgress(activity.exercisesToday, activity.dailyGoal)

  async function handleGenerateExercise(level: (typeof data.levels)[number]) {
    setGeneratingLevel(level.number)
    setGenerationError((current) => ({ ...current, [level.number]: '' }))

    try {
      const exercise = await generateExercise({
        title: level.title,
        topic: level.concepts.map((concept) => concept.name).join(', '),
        difficulty: apiDifficulty[level.difficulty],
        concepts: level.concepts.map((concept) => concept.name),
      })
      setGeneratedExercises((current) => ({ ...current, [level.number]: exercise }))
    } catch (error) {
      setGenerationError((current) => ({
        ...current,
        [level.number]: getErrorMessage(error),
      }))
    } finally {
      setGeneratingLevel(null)
    }
  }

  const visibleLevels = data.levels.filter((level) => {
    const status = levelStatus(level)
    if (filter === 'done') return status === 'done'
    if (filter === 'progress') return status === 'progress'
    return true
  })

  const maxWeekly = Math.max(...data.weekly.map((d) => d.count), 1)
  const todayIndex = (new Date().getDay() + 6) % 7
  const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

  const stats = [
    { value: `${s.mastery}%`, label: 'Overall mastery' },
    { value: `${s.conceptsMastered} of ${s.conceptsTotal}`, label: 'Concepts mastered' },
    { value: `${data.exercisesPassed}`, label: 'Exercises passed' },
    { value: plural(data.streakDays, 'day'), label: 'Current streak' },
  ]

  let subtitle = `All ${s.levelsTotal} levels complete. Great work!`
  if (s.nextLevel) {
    subtitle = s.started
      ? `${s.levelsDone} of ${s.levelsTotal} levels complete. Next up: ${s.nextLevel.title}.`
      : `Welcome! Start with ${s.nextLevel.title} to begin your path.`
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-4xl font-bold">Hi, {firstName}</h1>
          <p className="mt-2 text-lg text-muted">{subtitle}</p>
        </div>
        {s.nextLevel && (
          <Link
            to="/practice"
            className="rounded-lg bg-brand px-8 py-4 text-center text-lg font-semibold text-white hover:bg-brand-dark"
          >
            {s.started ? 'Continue' : 'Start'} {s.nextLevel.title}
          </Link>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-white p-5">
                <div className="text-3xl font-bold">{stat.value}</div>
                <div className="text-muted">{stat.label}</div>
              </div>
            ))}
          </div>

          <section className={card}>
            <h2 className="text-2xl font-semibold">Skill proficiency</h2>
            <p className="mt-1 text-muted">Your performance across the Python curriculum</p>
            <div className="mt-6 flex flex-col items-center gap-8 sm:flex-row">
              <ProgressRing value={s.mastery} caption={masteryCaption(s.mastery)} />
              <div className="flex w-full flex-1 flex-col gap-4">
                {s.areas.map((area) => (
                  <div key={area.name} className="flex flex-col gap-1">
                    <div className="flex justify-between">
                      <span>{area.name}</span>
                      <span className="text-muted">{area.percent}%</span>
                    </div>
                    <ProgressBar value={area.percent} label={`${area.name} progress`} />
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-semibold">Practice challenges</h2>
              <div role="group" aria-label="Filter challenges" className="flex rounded-lg border border-line bg-white p-1">
                {filters.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={filter === f.id}
                    onClick={() => setFilter(f.id)}
                    className={`rounded-md px-4 py-2 text-sm ${
                      filter === f.id ? 'bg-page font-semibold text-ink' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {visibleLevels.length === 0 && (
              <p className="rounded-xl border border-line bg-white p-5 text-muted">{emptyText[filter]}</p>
            )}

            <ul className="flex flex-col gap-4">
              {visibleLevels.map((level) => {
                const status = levelStatus(level)
                return (
                  <li key={level.number} className="flex flex-col gap-4 rounded-xl border border-line bg-white p-5">
                    <div className="flex items-start gap-4">
                      <div className="grid h-14 w-14 shrink-0 place-items-center rounded-lg border border-brand bg-chip text-xl font-semibold text-brand-dark">
                        {level.number}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-2">
                          <h3 className="text-lg font-semibold">{level.title}</h3>
                          <span className="text-sm text-muted">{level.difficulty}</span>
                        </div>
                        <ul className="mt-2 flex flex-wrap gap-2">
                          {level.concepts.map((c) => (
                            <li
                              key={c.name}
                              className={`rounded-md border px-3 py-1 text-sm ${
                                c.done ? 'border-brand bg-chip text-brand-dark' : 'border-line text-muted'
                              }`}
                            >
                              {c.name}
                              {c.done && ' ✓'}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <Link
                        to={
                          level.number === 5
                            ? '/learn/strings'
                            : level.number === 6
                              ? '/learn/lists'
                              : level.number === 7
                                ? '/learn/tuples'
                                : '/practice'
                        }
                        className="rounded-lg border border-line px-5 py-3 font-medium hover:bg-gray-50"
                      >
                        {actionLabel[status]}
                      </Link>
                    </div>
                    <ProgressBar value={levelPercent(level)} label={`${level.title} progress`} />
                    <div className="flex flex-col gap-3 border-t border-line pt-4">
                      <button
                        type="button"
                        disabled={generatingLevel !== null}
                        onClick={() => void handleGenerateExercise(level)}
                        className="self-start rounded-lg bg-brand px-4 py-2 font-semibold text-white hover:bg-brand-dark disabled:cursor-wait disabled:opacity-60"
                      >
                        {generatingLevel === level.number
                          ? 'Generating exercise…'
                          : generatedExercises[level.number]
                            ? 'Generate another'
                            : 'Generate exercise'}
                      </button>
                      {generationError[level.number] && (
                        <p role="alert" className="text-sm text-red-700">
                          {generationError[level.number]}
                        </p>
                      )}
                      {generatedExercises[level.number] && (
                        <article className="flex flex-col gap-3 rounded-lg bg-page p-4">
                          <div>
                            <h4 className="font-semibold">{generatedExercises[level.number].title}</h4>
                            <p className="mt-1 text-sm text-muted">
                              {generatedExercises[level.number].description}
                            </p>
                          </div>
                          <p className="whitespace-pre-wrap">{generatedExercises[level.number].instructions}</p>
                          {generatedExercises[level.number].starter_code && (
                            <pre className="overflow-x-auto rounded-md bg-gray-900 p-3 text-sm text-white">
                              <code>{generatedExercises[level.number].starter_code}</code>
                            </pre>
                          )}
                          {generatedExercises[level.number].examples.map((example, index) => (
                            <div key={`${index}-${example.input}`} className="text-sm">
                              <p className="font-medium">Example {index + 1}</p>
                              <pre className="mt-1 overflow-x-auto rounded-md border border-line bg-white p-2">
                                <code>
                                  Input: {example.input}
                                  {'\n'}Output: {example.output}
                                </code>
                              </pre>
                            </div>
                          ))}
                          <details>
                            <summary className="cursor-pointer font-medium text-brand-dark">
                              Show solution and explanation
                            </summary>
                            <pre className="mt-2 overflow-x-auto rounded-md bg-gray-900 p-3 text-sm text-white">
                              <code>{generatedExercises[level.number].solution}</code>
                            </pre>
                            <p className="mt-2 whitespace-pre-wrap text-sm text-muted">
                              {generatedExercises[level.number].explanation}
                            </p>
                          </details>
                        </article>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>

        <aside className="flex flex-col gap-6">
          <section className={`${card} flex flex-col gap-3`}>
            <h2 className="text-xl font-semibold">Recommended challenge</h2>
            {s.nextLevel && s.nextConcept ? (
              <>
                <div className="mt-2 text-sm font-semibold uppercase tracking-wide text-brand">
                  Level {s.nextLevel.number} · {s.nextLevel.difficulty}
                </div>
                <h3 className="text-2xl font-bold">{s.nextConcept.name}</h3>
                <p className="text-muted">
                  Practice {s.nextConcept.name} with a guided exercise and instant feedback.
                </p>
                <ProgressBar
                  value={percent(countDone(s.nextLevel), s.nextLevel.concepts.length)}
                  label="Concepts mastered in this level"
                />
                <div className="flex justify-between text-sm text-muted">
                  <span>
                    {countDone(s.nextLevel)} of {s.nextLevel.concepts.length} concepts mastered
                  </span>
                  <span>{ESTIMATED_MINUTES} min</span>
                </div>
                <Link
  to={
  s.nextLevel.number === 5
    ? '/learn/strings'
    : s.nextLevel.number === 6
      ? '/learn/lists'
      : s.nextLevel.number === 7
        ? '/learn/tuples'
        : '/practice'
}
  className="mt-2 rounded-lg bg-brand px-4 py-3 text-center font-semibold text-white hover:bg-brand-dark"
>
  {actionLabel[levelStatus(s.nextLevel)]}
</Link>
              </>
            ) : (
              <p className="text-muted">You completed every challenge. Review any level to keep practicing.</p>
            )}
          </section>

          <section className={card}>
            <h2 className="text-xl font-semibold">Weekly activity</h2>
            <p className="mt-1 text-muted">Challenges completed</p>
            {s.weeklyTotal === 0 && (
              <p className="mt-3 text-sm text-muted">No activity yet. Solve your first challenge to see your week here.</p>
            )}
            <div className="mt-6 flex h-36 items-end gap-2">
              {data.weekly.map((d, i) => (
                <div key={d.day} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                  <div
                    title={`${d.day}: ${d.count}`}
                    className={`min-h-[4px] w-full rounded-t ${i === todayIndex ? 'bg-brand' : 'bg-brand/30'}`}
                    style={{ height: `${(d.count / maxWeekly) * 85}%` }}
                  />
                  <span className="text-xs text-muted">{d.day}</span>
                </div>
              ))}
            </div>
          </section>
          <section className={card}>
            <h2 className="text-xl font-semibold">Daily goal</h2>
            <div className="mt-4 flex flex-col items-center gap-4">
              <ProgressRing value={goal.percent} display={`${goal.counted}/${goal.target}`} size={130} />
              <p className="text-center text-muted">{goal.message}</p>
            </div>
          </section>

          <section className={card}>
            <h2 className="text-xl font-semibold">Recent submissions</h2>
            {activity.recentSubmissions.length === 0 ? (
              <p className="mt-3 text-sm text-muted">No submissions yet. Solve your first challenge to see it here.</p>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {activity.recentSubmissions.slice(0, 5).map((item) => (
                  <li key={item.id} className="py-3">
                    {submissionText(item)}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </div>
  )
}
