
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { setLessons, setExercises } from './setsData'

function SetsPage() {
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [submitted, setSubmitted] = useState(false)

  const handleAnswer = (questionId: number, answer: string) => {
    setAnswers((previousAnswers) => ({
      ...previousAnswers,
      [questionId]: answer,
    }))
  }

  const calculateScore = () => {
    return setExercises.filter(
      (exercise) => answers[exercise.id] === exercise.correctAnswer,
    ).length
  }

  const handleSubmit = () => {
    setSubmitted(true)
  }

  const handleTryAgain = () => {
    setAnswers({})
    setSubmitted(false)
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        {/* Page Header */}
        <div className="mb-10">
          <Link
            to="/dashboard"
            className="mb-5 inline-block text-sm font-semibold text-blue-600 hover:text-blue-800"
          >
            &larr; Back to Dashboard
          </Link>

          <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-blue-600">
            Level 7
          </p>

          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            Python Sets
          </h1>

          <p className="mt-3 text-gray-600">
            Learn how to create, add, remove, and perform operations with
            Python sets. Complete all six lessons and test your knowledge
            with a quiz.
          </p>
        </div>

        {/* Lessons */}
        <div className="space-y-8">
          {setLessons.map((lesson, index) => (
            <section
              key={lesson.id}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                  {index + 1}
                </span>

                <h2 className="text-xl font-bold text-gray-900">
                  {lesson.title}
                </h2>
              </div>

              <p className="mb-5 leading-7 text-gray-600">
                {lesson.explanation}
              </p>

              <h3 className="mb-2 font-semibold text-gray-800">
                Python Example
              </h3>

              <pre className="overflow-x-auto rounded-lg bg-gray-900 p-4 text-sm text-green-300">
                <code>{lesson.example}</code>
              </pre>

              <h3 className="mb-2 mt-5 font-semibold text-gray-800">
                Expected Output
              </h3>

              <pre className="overflow-x-auto rounded-lg bg-gray-100 p-4 text-sm text-gray-800">
                <code>{lesson.expectedOutput}</code>
              </pre>

              <div className="mt-5 rounded-lg border border-blue-100 bg-blue-50 p-4">
                <p className="font-semibold text-blue-800">
                  Key Point
                </p>

                <p className="mt-1 text-sm leading-6 text-blue-700">
                  {lesson.keyPoint}
                </p>
              </div>
            </section>
          ))}
        </div>

        {/* Quiz */}
        <section className="mt-12 rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
              Knowledge Check
            </p>

            <h2 className="mt-2 text-2xl font-bold text-gray-900">
              Sets Quiz
            </h2>

            <p className="mt-2 text-gray-600">
              Answer all three questions to test what you have learned.
            </p>
          </div>

          <div className="space-y-8">
            {setExercises.map((exercise, index) => (
              <div key={exercise.id}>
                <h3 className="mb-4 font-semibold text-gray-900">
                  {index + 1}. {exercise.question}
                </h3>

                <div className="space-y-3">
                  {exercise.options.map((option) => {
                    const isSelected = answers[exercise.id] === option
                    const isCorrect = exercise.correctAnswer === option

                    let optionStyle =
                      'border-gray-200 hover:border-blue-400 hover:bg-blue-50'

                    if (isSelected) {
                      optionStyle =
                        'border-blue-500 bg-blue-50 text-blue-800'
                    }

                    if (submitted && isCorrect) {
                      optionStyle =
                        'border-green-500 bg-green-50 text-green-800'
                    } else if (submitted && isSelected && !isCorrect) {
                      optionStyle =
                        'border-red-500 bg-red-50 text-red-800'
                    }

                    return (
                      <button
                        key={option}
                        type="button"
                        disabled={submitted}
                        onClick={() => handleAnswer(exercise.id, option)}
                        className={`flex w-full items-center rounded-lg border p-4 text-left transition ${optionStyle} ${
                          submitted ? 'cursor-default' : 'cursor-pointer'
                        }`}
                      >
                        <span className="flex-1">{option}</span>

                        {submitted && isCorrect && (
                          <span className="font-semibold">
                            ✓ Correct
                          </span>
                        )}

                        {submitted && isSelected && !isCorrect && (
                          <span className="font-semibold">
                            ✗ Incorrect
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>

                {submitted && (
                  <div className="mt-3 rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
                    <strong>Explanation:</strong> {exercise.explanation}
                  </div>
                )}
              </div>
            ))}
          </div>

          {!submitted ? (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={Object.keys(answers).length !== setExercises.length}
              className="mt-8 w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              Submit Answers
            </button>
          ) : (
            <div className="mt-8 rounded-xl bg-blue-50 p-6 text-center">
              <h3 className="text-xl font-bold text-gray-900">
                Your Quiz Result
              </h3>

              <p className="mt-3 text-3xl font-bold text-blue-700">
                {calculateScore()} / {setExercises.length}
              </p>

              <p className="mt-2 text-gray-700">
                {calculateScore() === setExercises.length
                  ? 'Excellent! You answered all questions correctly.'
                  : calculateScore() >= 2
                    ? 'Good job! Review the explanations and keep practising.'
                    : 'Keep learning! Review the lessons and try again.'}
              </p>

              <button
                type="button"
                onClick={handleTryAgain}
                className="mt-5 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
              >
                Try Again
              </button>
            </div>
          )}
        </section>

        {/* Bottom Navigation */}
        <div className="mt-10 border-t border-gray-200 pt-6">
          <Link
            to="/dashboard"
            className="inline-block rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-100"
          >
            &larr; Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}

export default SetsPage
