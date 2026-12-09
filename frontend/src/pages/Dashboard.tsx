import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProgressBar from '../components/ProgressBar'
import ProgressRing from '../components/ProgressRing'
import { mockProgress as data } from '../data/mockProgress'
import { levelPercent, levelStatus, masteryCaption, summarize } from '../utils/progress'
import { useAuth } from '../auth/useAuth'
import { activity } from '../data/mockActivity'
import { goalProgress } from '../utils/activity'
import {
  getExerciseProgress,
  updateDailyGoal,
  type ExerciseProgress,
} from '../api/exercises'
import { getErrorMessage } from '../api/client'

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

export default function Dashboard() {
  const { user } = useAuth()
  const firstName = user?.username?.trim().split(' ')[0] || data.userName
  const [filter, setFilter] = useState<Filter>('all')
  const [exerciseProgress, setExerciseProgress] = useState<ExerciseProgress | null>(null)
  const [progressError, setProgressError] = useState<string | null>(null)
  const [dailyGoalDraft, setDailyGoalDraft] = useState(String(activity.dailyGoal))
  const [savingDailyGoal, setSavingDailyGoal] = useState(false)
  const [dailyGoalError, setDailyGoalError] = useState<string | null>(null)
  const [reminderDismissed, setReminderDismissed] = useState(false)
  const progressData = {
    ...data,
    exercisesPassed: exerciseProgress?.total_completed ?? 0,
    streakDays: exerciseProgress?.current_streak ?? data.streakDays,
    weekly: exerciseProgress?.weekly ?? data.weekly,
    levels: data.levels.map((level) => ({
      ...level,
      completedExercises: exerciseProgress?.topics[level.title] ?? 0,
    })),
  }
  const s = summarize(progressData)
  const goal = goalProgress(
    exerciseProgress?.completed_today ?? activity.exercisesToday,
    exerciseProgress?.daily_goal ?? activity.dailyGoal,
  )

  const visibleLevels = progressData.levels.filter((level) => {
    const status = levelStatus(level)
    if (filter === 'done') return status === 'done'
    if (filter === 'progress') return status === 'progress'
    return true
  })

  const maxWeekly = Math.max(...progressData.weekly.map((d) => d.count), 1)
  const [todayIndex] = useState(() => (new Date().getUTCDay() + 6) % 7)
  const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

  const stats = [
    { value: `${s.mastery}%`, label: 'Overall mastery' },
    { value: `${s.topicsCompleted} of ${s.topicsTotal}`, label: 'Topics completed' },
    { value: `${s.exercisesCompleted}`, label: 'Exercises passed' },
    { value: plural(progressData.streakDays, 'day'), label: 'Current streak' },
  ]

  let subtitle = `All ${s.levelsTotal} topics complete. Great work!`
  if (s.nextLevel) {
    subtitle = s.started
      ? `${s.levelsDone} of ${s.levelsTotal} topics complete. Next up: ${s.nextLevel.title}.`
      : `Welcome! Start with ${s.nextLevel.title} to begin your path.`
  }

  useEffect(() => {
    let active = true
    void getExerciseProgress()
      .then((result) => {
        if (active) {
          setExerciseProgress(result)
          setDailyGoalDraft(String(result.daily_goal))
        }
      })
      .catch((error: unknown) => {
        if (active) setProgressError(getErrorMessage(error))
      })

    return () => {
      active = false
    }
  }, [])

  async function handleDailyGoalSave() {
    const dailyGoal = Number(dailyGoalDraft)
    if (!Number.isInteger(dailyGoal) || dailyGoal < 1 || dailyGoal > 50) {
      setDailyGoalError('Choose a daily goal between 1 and 50.')
      return
    }

    setSavingDailyGoal(true)
    setDailyGoalError(null)
    try {
      const result = await updateDailyGoal(dailyGoal)
      setExerciseProgress((current) =>
        current ? { ...current, daily_goal: result.daily_goal } : current,
      )
    } catch (error: unknown) {
      setDailyGoalError(getErrorMessage(error))
    } finally {
      setSavingDailyGoal(false)
    }
  }

  return (
    <div className="flex flex-col gap-8">
      {exerciseProgress?.daily_goal_reminder_due && !reminderDismissed && (
        <div
          role="status"
          className="flex items-start justify-between gap-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-950"
        >
          <p>
            You still have{' '}
            {Math.max(exerciseProgress.daily_goal - exerciseProgress.completed_today, 0)}{' '}
            {Math.max(exerciseProgress.daily_goal - exerciseProgress.completed_today, 0) === 1
              ? 'exercise'
              : 'exercises'}{' '}
            left to reach today’s goal. Two hours or less remain in the UTC day.
          </p>
          <button
            type="button"
            onClick={() => setReminderDismissed(true)}
            className="shrink-0 font-medium underline"
          >
            Dismiss
          </button>
        </div>
      )}
      {progressError && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
          Could not load exercise progress: {progressError}
        </p>
      )}
      <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-4xl font-bold">Hi, {firstName}</h1>
          <p className="mt-2 text-lg text-muted">{subtitle}</p>
        </div>
        {s.nextLevel && (
          <Link
            to={`/practice?level=${s.nextLevel.number}`}
            state={{ autoGenerate: true }}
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
            <p className="mt-1 text-muted">Your solved exercises across the Python curriculum</p>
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
                            </li>
                          ))}
                        </ul>
                      </div>
                      <Link
                        to={`/practice?level=${level.number}`}
                        state={{ autoGenerate: true }}
                        className="rounded-lg border border-line px-5 py-3 font-medium hover:bg-gray-50"
                      >
                        {actionLabel[status]}
                      </Link>
                    </div>
                    <div className="flex justify-between text-sm text-muted">
                      <span>Exercises solved</span>
                      <span>{level.completedExercises} / 15</span>
                    </div>
                    <ProgressBar value={levelPercent(level)} label={`${level.title} exercise progress`} />
                  </li>
                )
              })}
            </ul>
          </section>
        </div>

        <aside className="flex flex-col gap-6">
          <section className={`${card} flex flex-col gap-3`}>
            <h2 className="text-xl font-semibold">Recommended challenge</h2>
            {s.nextLevel ? (
              <>
                <div className="mt-2 text-sm font-semibold uppercase tracking-wide text-brand">
                  Level {s.nextLevel.number} · {s.nextLevel.difficulty}
                </div>
                <h3 className="text-2xl font-bold">{s.nextLevel.title}</h3>
                <p className="text-muted">
                  Solve up to 15 exercises in this topic to complete its level.
                </p>
                <ProgressBar
                  value={levelPercent(s.nextLevel)}
                  label={`${s.nextLevel.title} exercise progress`}
                />
                <div className="flex justify-between text-sm text-muted">
                  <span>
                    {s.nextLevel.completedExercises} of 15 exercises solved
                  </span>
                  <span>{ESTIMATED_MINUTES} min</span>
                </div>
                <Link
                  to={`/practice?level=${s.nextLevel.number}`}
                  state={{ autoGenerate: true }}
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
              {progressData.weekly.map((d, i) => (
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
            <label className="mt-5 block text-sm font-medium text-ink" htmlFor="daily-goal">
              Exercises per day
            </label>
            <div className="mt-2 flex gap-2">
              <input
                id="daily-goal"
                type="number"
                min={1}
                max={50}
                value={dailyGoalDraft}
                onChange={(event) => setDailyGoalDraft(event.target.value)}
                className="min-w-0 flex-1 rounded-lg border border-line px-3 py-2"
              />
              <button
                type="button"
                onClick={handleDailyGoalSave}
                disabled={savingDailyGoal || exerciseProgress === null}
                className="rounded-lg bg-brand px-4 py-2 font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
              >
                {savingDailyGoal ? 'Saving...' : 'Save'}
              </button>
            </div>
            {dailyGoalError && (
              <p role="alert" className="mt-2 text-sm text-red-700">
                {dailyGoalError}
              </p>
            )}
          </section>

          <section className={card}>
            <h2 className="text-xl font-semibold">Recent submissions</h2>
            {exerciseProgress === null ? (
              <p className="mt-3 text-sm text-muted">Loading recent submissions...</p>
            ) : exerciseProgress.recent_submissions.length === 0 ? (
              <p className="mt-3 text-sm text-muted">No submissions yet. Solve your first challenge to see it here.</p>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {exerciseProgress.recent_submissions.map((item) => (
                  <li key={item.exercise_id} className="py-3">
                    <div className="font-medium">{item.title}</div>
                    <div className="mt-1 flex justify-between gap-3 text-sm text-muted">
                      <span>{item.topic}</span>
                      <time dateTime={item.completed_at}>
                        {new Date(item.completed_at).toLocaleString()}
                      </time>
                    </div>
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
