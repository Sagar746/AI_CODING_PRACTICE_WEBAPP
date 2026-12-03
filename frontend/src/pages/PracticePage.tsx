import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { getErrorMessage } from '../api/client'
import {
  completeExercise,
  EXERCISES_PER_TOPIC,
  generateExercise,
  getExerciseProgress,
  type ExerciseProgress,
  type GeneratedExercise,
} from '../api/exercises'
import { mockProgress as data } from '../data/mockProgress'
import { runPythonExamples, type PythonTestResult } from '../utils/runPythonExamples'

const apiDifficulty = { Easy: 'easy', Medium: 'medium', Hard: 'hard' } as const

type RouterState = { autoGenerate?: boolean } | null

export default function PracticePage() {
  const [searchParams] = useSearchParams()
  const levelNumber = Number(searchParams.get('level'))
  const selectedLevel = data.levels.find((level) => level.number === levelNumber) ?? null
  const location = useLocation()
  const navigate = useNavigate()
  const autoGenerateStarted = useRef<number | null>(null)
  const editorRef = useRef<HTMLTextAreaElement>(null)
  const [generatingLevel, setGeneratingLevel] = useState<number | null>(null)
  const [runningTests, setRunningTests] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [solutionCode, setSolutionCode] = useState('')
  const [testResults, setTestResults] = useState<{
    exerciseId: number
    results: PythonTestResult[]
  } | null>(null)
  const [runError, setRunError] = useState<string | null>(null)
  const [submissionError, setSubmissionError] = useState<string | null>(null)
  const [completedExerciseId, setCompletedExerciseId] = useState<number | null>(null)
  const [generated, setGenerated] = useState<{
    levelNumber: number
    exercise: GeneratedExercise
  } | null>(null)
  const [exerciseProgress, setExerciseProgress] = useState<ExerciseProgress | null>(null)
  const [progressError, setProgressError] = useState<string | null>(null)
  const [generationError, setGenerationError] = useState<{
    levelNumber: number
    message: string
  } | null>(null)

  const exercise =
    selectedLevel && generated?.levelNumber === selectedLevel.number
      ? generated.exercise
      : null
  const error =
    selectedLevel && generationError?.levelNumber === selectedLevel.number
      ? generationError.message
      : null
  const allTestsPassed =
    exercise !== null &&
    testResults?.exerciseId === exercise.exercise_id &&
    testResults.results.length === exercise.examples.length &&
    testResults.results.every((result) => result.passed)
  const isCompleted = exercise !== null && completedExerciseId === exercise.exercise_id
  const completedInTopic = exerciseProgress?.topics[selectedLevel?.title ?? ''] ?? 0
  const topicIsComplete = completedInTopic >= EXERCISES_PER_TOPIC
  const nextLevel = selectedLevel
    ? data.levels.find(
        (level) =>
          level.number > selectedLevel.number &&
          (exerciseProgress?.topics[level.title] ?? 0) < EXERCISES_PER_TOPIC,
      ) ?? null
    : null

  useEffect(() => {
    let active = true
    void getExerciseProgress()
      .then((result) => {
        if (active) setExerciseProgress(result)
      })
      .catch((requestError: unknown) => {
        if (active) setProgressError(getErrorMessage(requestError))
      })

    return () => {
      active = false
    }
  }, [])

  const handleGenerate = useCallback(async (level: (typeof data.levels)[number]) => {
    setGeneratingLevel(level.number)
    setGenerationError(null)
    setTestResults(null)
    setRunError(null)
    setSubmissionError(null)
    setCompletedExerciseId(null)

    try {
      const result = await generateExercise({
        title: level.title,
        topic: level.concepts.map((concept) => concept.name).join(', '),
        difficulty: apiDifficulty[level.difficulty],
        concepts: level.concepts.map((concept) => concept.name),
      })
      setGenerated({ levelNumber: level.number, exercise: result })
      setSolutionCode(result.starter_code)
    } catch (requestError) {
      setGenerationError({
        levelNumber: level.number,
        message: getErrorMessage(requestError),
      })
    } finally {
      setGeneratingLevel(null)
    }
  }, [])

  useEffect(() => {
    const state = location.state as RouterState
    if (
      !state?.autoGenerate ||
      !selectedLevel ||
      exerciseProgress === null ||
      (exerciseProgress.topics[selectedLevel.title] ?? 0) >= EXERCISES_PER_TOPIC ||
      autoGenerateStarted.current === selectedLevel.number
    ) {
      return
    }

    autoGenerateStarted.current = selectedLevel.number
    navigate(`${location.pathname}${location.search}`, { replace: true, state: null })
    void handleGenerate(selectedLevel)
  }, [
    exerciseProgress,
    handleGenerate,
    location.pathname,
    location.search,
    location.state,
    navigate,
    selectedLevel,
  ])

  const handleRunTests = useCallback(async () => {
    if (!exercise) return

    setRunningTests(true)
    setRunError(null)
    setTestResults(null)

    try {
      const results = await runPythonExamples(solutionCode, exercise.examples)
      setTestResults({ exerciseId: exercise.exercise_id, results })
    } catch (runError) {
      setRunError(
        runError instanceof Error ? runError.message : getErrorMessage(runError),
      )
    } finally {
      setRunningTests(false)
    }
  }, [exercise, solutionCode])

  const handleSubmit = useCallback(async () => {
    if (!exercise || !allTestsPassed) return

    setSubmitting(true)
    setSubmissionError(null)

    try {
      await completeExercise(exercise.exercise_id, solutionCode)
      setCompletedExerciseId(exercise.exercise_id)
    } catch (submitError) {
      setSubmissionError(getErrorMessage(submitError))
      setSubmitting(false)
      return
    }

    try {
      setExerciseProgress(await getExerciseProgress())
    } catch (progressRequestError) {
      setProgressError(getErrorMessage(progressRequestError))
    } finally {
      setSubmitting(false)
    }
  }, [allTestsPassed, exercise, solutionCode])

  if (!selectedLevel) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col gap-4 rounded-xl border border-line bg-white p-6">
        <h1 className="text-3xl font-bold">Choose a topic from your dashboard</h1>
        <p className="text-muted">
          Select a level’s Start, Continue, or Review button to open its practice exercise.
        </p>
        <Link to="/dashboard" className="self-start rounded-lg bg-brand px-5 py-3 font-semibold text-white">
          Back to dashboard
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <div>
        <Link to="/dashboard" className="text-sm font-medium text-brand-dark hover:underline">
          &larr; Back to dashboard
        </Link>
        <h1 className="mt-3 text-4xl font-bold">Python practice</h1>
        <p className="mt-2 text-muted">Practice this topic with an exercise generated for your level.</p>
      </div>

      <section className="flex flex-col gap-5 rounded-xl border border-line bg-white p-6">
        <div>
          <div className="flex flex-wrap items-baseline gap-2">
            <h2 className="text-2xl font-semibold">{selectedLevel.title}</h2>
            <span className="text-sm capitalize text-muted">
              {selectedLevel.difficulty} difficulty
            </span>
          </div>
          <ul className="mt-3 flex flex-wrap gap-2">
            {selectedLevel.concepts.map((concept) => (
              <li key={concept.name} className="rounded-md border border-line px-3 py-1 text-sm">
                {concept.name}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted">
            {completedInTopic} of {EXERCISES_PER_TOPIC} exercises solved in this topic
          </p>
        </div>

        <button
          type="button"
          disabled={
            generatingLevel !== null ||
            runningTests ||
            submitting ||
            topicIsComplete ||
            exerciseProgress === null
          }
          onClick={() => void handleGenerate(selectedLevel)}
          className="self-start rounded-lg bg-brand px-5 py-3 font-semibold text-white hover:bg-brand-dark disabled:cursor-wait disabled:opacity-60"
        >
          {generatingLevel === selectedLevel.number
            ? 'Generating exercise…'
            : exercise
              ? 'Generate another exercise'
              : topicIsComplete
                ? 'Topic completed'
                : 'Generate exercise'}
        </button>

        {progressError && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
            Could not load topic progress: {progressError}
          </p>
        )}
        {topicIsComplete && (
          <p role="status" className="text-green-700">
            You have solved all 15 exercises for this topic.
          </p>
        )}

        {error && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
            {error}
          </p>
        )}

        {generatingLevel === selectedLevel.number && (
          <p role="status" className="text-muted">
            Gemini is creating an exercise for {selectedLevel.title}…
          </p>
        )}
      </section>

      {exercise && (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <article className="flex flex-col gap-4 rounded-xl border border-line bg-white p-6">
            <div>
              <h3 className="text-xl font-semibold">{exercise.title}</h3>
              <p className="mt-1 text-muted">{exercise.description}</p>
            </div>
            <p className="whitespace-pre-wrap">{exercise.instructions}</p>
            <div className="flex flex-col gap-3">
              {exercise.examples.map((example, index) => (
                <div key={`${index}-${example.input}`} className="text-sm">
                  <p className="font-medium">Example {index + 1}</p>
                  <pre className="mt-1 overflow-x-auto rounded-md border border-line bg-page p-3">
                    <code>
                      Input: {example.input}
                      {'\n'}Output: {example.output}
                    </code>
                  </pre>
                </div>
              ))}
            </div>
            <details>
              <summary className="cursor-pointer font-medium text-brand-dark">
                Show solution and explanation
              </summary>
              <pre className="mt-3 overflow-x-auto rounded-md bg-gray-900 p-4 text-sm text-white">
                <code>{exercise.solution}</code>
              </pre>
              <p className="mt-3 whitespace-pre-wrap text-sm text-muted">{exercise.explanation}</p>
            </details>
          </article>

          <section className="overflow-hidden rounded-xl border border-line bg-white">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h3 className="font-semibold">Code editor</h3>
                <p className="text-sm text-muted">Python</p>
              </div>
              <button
                type="button"
                disabled={isCompleted || runningTests}
                onClick={() => {
                  setSolutionCode(exercise.starter_code)
                  setTestResults(null)
                  setRunError(null)
                }}
                className="rounded-md border border-line px-3 py-2 text-sm font-medium hover:bg-page"
              >
                Reset starter code
              </button>
            </div>
            <textarea
              ref={editorRef}
              aria-label="Python solution editor"
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              className="min-h-[30rem] w-full resize-y bg-gray-950 p-5 font-mono text-sm leading-6 text-slate-100 outline-none focus:ring-2 focus:ring-inset focus:ring-brand"
              onChange={(event) => {
                setSolutionCode(event.target.value)
                setTestResults(null)
                setRunError(null)
              }}
              onKeyDown={(event) => {
                if (event.key !== 'Tab' || isCompleted || runningTests) return

                event.preventDefault()
                const editor = event.currentTarget
                const start = editor.selectionStart
                const end = editor.selectionEnd
                const nextCode = `${solutionCode.slice(0, start)}    ${solutionCode.slice(end)}`
                const nextCursor = start + 4
                setSolutionCode(nextCode)
                setTestResults(null)
                setRunError(null)
                requestAnimationFrame(() => {
                  editorRef.current?.setSelectionRange(nextCursor, nextCursor)
                })
              }}
              readOnly={isCompleted || runningTests}
              spellCheck={false}
              value={solutionCode}
              wrap="off"
            />
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3">
              <p className="text-xs text-muted">
                Runs locally in a browser worker against the examples.
              </p>
              <button
                type="button"
                disabled={runningTests || submitting || isCompleted || !solutionCode.trim()}
                onClick={() => void handleRunTests()}
                className="rounded-lg bg-brand px-4 py-2 font-semibold text-white hover:bg-brand-dark disabled:cursor-wait disabled:opacity-60"
              >
                {runningTests ? 'Running tests…' : 'Run tests'}
              </button>
            </div>
            {runError && (
              <p role="alert" className="m-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                {runError}
              </p>
            )}
            {testResults?.exerciseId === exercise.exercise_id && (
              <div className="flex flex-col gap-3 border-t border-line p-5">
                <h4 className="font-semibold">
                  {allTestsPassed
                    ? 'All example tests passed'
                    : 'Some example tests failed'}
                </h4>
                {testResults.results.map((result, index) => (
                  <div
                    key={`${index}-${result.input}`}
                    className="rounded-lg border border-line p-3 text-sm"
                  >
                    <p className={result.passed ? 'font-semibold text-green-700' : 'font-semibold text-red-700'}>
                      Test {index + 1}: {result.passed ? 'Passed' : 'Failed'}
                    </p>
                    {result.error ? (
                      <p className="mt-2 whitespace-pre-wrap text-red-700">{result.error}</p>
                    ) : (
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        <div>
                          <p className="font-medium">Expected output</p>
                          <pre className="mt-1 overflow-x-auto rounded bg-page p-2">
                            <code>{result.output || '(no output)'}</code>
                          </pre>
                        </div>
                        <div>
                          <p className="font-medium">Your output</p>
                          <pre className="mt-1 overflow-x-auto rounded bg-page p-2">
                            <code>{result.actual || '(no output)'}</code>
                          </pre>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {exercise && !isCompleted && (
        <div className="flex flex-col items-start gap-3">
          {submissionError && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
              {submissionError}
            </p>
          )}
          <button
            type="button"
            disabled={!allTestsPassed || submitting}
            onClick={() => void handleSubmit()}
            className="rounded-lg bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? 'Submitting…' : 'Submit as completed'}
          </button>
          {!allTestsPassed && (
            <p className="text-sm text-muted">
              Pass every example test before submitting this exercise.
            </p>
          )}
        </div>
      )}

      {exercise && isCompleted && (
        <section
          role="status"
          className="flex flex-col items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-6"
        >
          <h3 className="text-xl font-semibold text-green-800">Exercise completed!</h3>
          {!topicIsComplete ? (
            <button
              type="button"
              disabled={generatingLevel !== null || runningTests || submitting}
              onClick={() => void handleGenerate(selectedLevel)}
              className="rounded-lg bg-brand px-5 py-3 font-semibold text-white hover:bg-brand-dark disabled:cursor-wait disabled:opacity-60"
            >
              Solve another {selectedLevel.title} exercise
            </button>
          ) : nextLevel ? (
            <Link
              to={`/practice?level=${nextLevel.number}`}
              state={{ autoGenerate: true }}
              className="rounded-lg bg-brand px-5 py-3 font-semibold text-white hover:bg-brand-dark"
            >
              Continue to {nextLevel.title}
            </Link>
          ) : (
            <Link
              to="/dashboard"
              className="rounded-lg bg-brand px-5 py-3 font-semibold text-white hover:bg-brand-dark"
            >
              Return to dashboard
            </Link>
          )}
        </section>
      )}
    </div>
  )
}
