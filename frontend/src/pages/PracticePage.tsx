import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { getErrorMessage } from '../api/client'
import { generateExercise, type GeneratedExercise } from '../api/exercises'
import { mockProgress as data } from '../data/mockProgress'

const apiDifficulty = { Easy: 'easy', Medium: 'medium', Hard: 'hard' } as const

type RouterState = { autoGenerate?: boolean } | null

export default function PracticePage() {
  const [searchParams] = useSearchParams()
  const levelNumber = Number(searchParams.get('level'))
  const selectedLevel = data.levels.find((level) => level.number === levelNumber) ?? null
  const location = useLocation()
  const navigate = useNavigate()
  const autoGenerateStarted = useRef(false)
  const editorRef = useRef<HTMLTextAreaElement>(null)
  const [generatingLevel, setGeneratingLevel] = useState<number | null>(null)
  const [solutionCode, setSolutionCode] = useState('')
  const [generated, setGenerated] = useState<{
    levelNumber: number
    exercise: GeneratedExercise
  } | null>(null)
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

  const handleGenerate = useCallback(async (level: (typeof data.levels)[number]) => {
    setGeneratingLevel(level.number)
    setGenerationError(null)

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
    if (!state?.autoGenerate || !selectedLevel || autoGenerateStarted.current) return

    autoGenerateStarted.current = true
    navigate(`${location.pathname}${location.search}`, { replace: true, state: null })
    void handleGenerate(selectedLevel)
  }, [handleGenerate, location.pathname, location.search, location.state, navigate, selectedLevel])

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
        </div>

        <button
          type="button"
          disabled={generatingLevel !== null}
          onClick={() => void handleGenerate(selectedLevel)}
          className="self-start rounded-lg bg-brand px-5 py-3 font-semibold text-white hover:bg-brand-dark disabled:cursor-wait disabled:opacity-60"
        >
          {generatingLevel === selectedLevel.number
            ? 'Generating exercise…'
            : exercise
              ? 'Generate another exercise'
              : 'Generate exercise'}
        </button>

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
                onClick={() => setSolutionCode(exercise.starter_code)}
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
              onChange={(event) => setSolutionCode(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== 'Tab') return

                event.preventDefault()
                const editor = event.currentTarget
                const start = editor.selectionStart
                const end = editor.selectionEnd
                const nextCode = `${solutionCode.slice(0, start)}    ${solutionCode.slice(end)}`
                const nextCursor = start + 4
                setSolutionCode(nextCode)
                requestAnimationFrame(() => {
                  editorRef.current?.setSelectionRange(nextCursor, nextCursor)
                })
              }}
              spellCheck={false}
              value={solutionCode}
              wrap="off"
            />
            <div className="border-t border-line px-5 py-3 text-xs text-muted">
              Your work stays in this page. Running code is not available yet.
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
