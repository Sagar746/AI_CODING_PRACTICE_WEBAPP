
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  stringsLessons,
  stringsExercises,
} from './stringsData'

function StringsPage() {
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [showResults, setShowResults] = useState(false)

  const score = stringsExercises.filter(
    (exercise) => answers[exercise.id] === exercise.correctAnswer,
  ).length

  const handleAnswer = (exerciseId: number, answer: string) => {
    setAnswers((previousAnswers) => ({
      ...previousAnswers,
      [exerciseId]: answer,
    }))
    setShowResults(false)
  }

  return (
    <main className="functions-page">
      <header className="functions-header">
        <p className="level-label">
          LEVEL 5 · PYTHON
        </p>

        <h1 className="mt-2 text-3xl font-bold text-gray-900">
          Strings
        </h1>

        <p className="mt-2 text-gray-600">
          Learn how to work with text, access characters,
          slice strings, and manipulate text in Python.
        </p>
      </header>

      <section className="functions-section">
        <h2 className="text-2xl font-bold text-gray-900">
          Learn the concepts
        </h2>

        {stringsLessons.map((lesson) => (
          <article
            key={lesson.id}
            className="lesson-card"
          >
            <h3 className="text-xl font-semibold text-gray-900">
              {lesson.id}. {lesson.title}
            </h3>

            <p className="lesson-explanation">
              {lesson.explanation}
            </p>

            <div className="code-example">
              <p className="code-label">
                PYTHON EXAMPLE
              </p>

              <pre className="text-sm text-white">
                <code>{lesson.example}</code>
              </pre>
            </div>

            <div className="output-box">
              <p className="text-sm font-semibold text-gray-700">
                Expected output
              </p>

              <pre className="mt-2 text-sm text-green-700">
                {lesson.expectedOutput}
              </pre>
            </div>

            <p className="key-point">
              <strong>Remember:</strong> {lesson.keyPoint}
            </p>
          </article>
        ))}
      </section>

      <section className="space-y-5">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Test your knowledge
          </h2>

          <p className="mt-1 text-gray-600">
            Answer all three questions to check your understanding.
          </p>
        </div>

        {stringsExercises.map((exercise) => (
          <article
            key={exercise.id}
            className="exercise-card"
          >
            <h3 className="font-semibold text-gray-900">
              {exercise.id}. {exercise.question}
            </h3>

            <div className="mt-4 space-y-3">
              {exercise.options.map((option) => {
                const isSelected = answers[exercise.id] === option
                const isCorrect = option === exercise.correctAnswer

                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => handleAnswer(exercise.id, option)}
                    className={`exercise-option ${
                      showResults && isCorrect
                        ? 'correct'
                        : showResults && isSelected
                          ? 'incorrect'
                          : isSelected
                            ? 'selected'
                            : ''
                    }`}
                  >
                    {option}

                    {showResults && isCorrect && (
                      <span className="float-right font-semibold text-green-700">
                        ✓ Correct
                      </span>
                    )}

                    {showResults && isSelected && !isCorrect && (
                      <span className="float-right font-semibold text-red-600">
                        ✗ Incorrect
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            {showResults && (
              <p className="mt-4 text-sm text-gray-600">
                {exercise.explanation}
              </p>
            )}
          </article>
        ))}

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => setShowResults(true)}
            disabled={
              Object.keys(answers).length !== stringsExercises.length
            }
            className="rounded-lg bg-green-700 px-6 py-3 font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Check my answers
          </button>

          <button
            type="button"
            onClick={() => {
              setAnswers({})
              setShowResults(false)
            }}
            className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-50"
          >
            Try again
          </button>
        </div>

        {showResults && (
          <div className="rounded-xl bg-green-50 p-5">
            <h3 className="text-xl font-bold text-green-900">
              Your score: {score} / {stringsExercises.length}
            </h3>

            <p className="mt-1 text-green-800">
              {score === stringsExercises.length
                ? 'Excellent! You answered every question correctly.'
                : 'Good effort! Review the explanations and try again.'}
            </p>
          </div>
        )}
      </section>

      <div className="mt-10 flex justify-between border-t border-gray-200 pt-6">
        <Link
          to="/dashboard"
          className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-50"
        >
          ← Back to Dashboard
        </Link>
      </div>
    </main>
  )
}

export default StringsPage
