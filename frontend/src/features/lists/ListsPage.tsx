
import { useState } from 'react'
import { Link } from 'react-router-dom'
import './ListsPage.css'
import {
  listsLessons,
  listsExercises,
} from './listsData'

function ListsPage() {
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [showResults, setShowResults] = useState(false)

  const score = listsExercises.filter(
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
    <main className="lists-page">
      <header className="lists-header">
        <p className="lists-level-label">
          LEVEL 6 · PYTHON
        </p>

        <h1>Lists</h1>

        <p>
          Learn how to create lists, access items, update values,
          add and remove items, and work with list length and slicing.
        </p>
      </header>

      <section className="lists-section">
        <h2>Learn the concepts</h2>

        {listsLessons.map((lesson) => (
          <article
            key={lesson.id}
            className="lists-lesson-card"
          >
            <h3>
              {lesson.id}. {lesson.title}
            </h3>

            <p className="lists-explanation">
              {lesson.explanation}
            </p>

            <div className="lists-code-box">
              <p className="lists-code-label">
                PYTHON EXAMPLE
              </p>

              <pre>
                <code>{lesson.example}</code>
              </pre>
            </div>

            <div className="lists-output-box">
              <strong>Expected output</strong>
              <pre>{lesson.expectedOutput}</pre>
            </div>

            <p className="lists-key-point">
              <strong>Remember:</strong> {lesson.keyPoint}
            </p>
          </article>
        ))}
      </section>

      <section className="lists-section">
        <div>
          <h2>Test your knowledge</h2>

          <p className="lists-explanation">
            Answer all three questions to check your understanding.
          </p>
        </div>

        {listsExercises.map((exercise) => (
          <article
            key={exercise.id}
            className="lists-exercise-card"
          >
            <h3>
              {exercise.id}. {exercise.question}
            </h3>

            <div className="lists-options">
              {exercise.options.map((option) => {
                const isSelected = answers[exercise.id] === option
                const isCorrect = option === exercise.correctAnswer

                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => handleAnswer(exercise.id, option)}
                    className={`lists-option ${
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
                      <span className="lists-correct-label">
                        ✓ Correct
                      </span>
                    )}

                    {showResults && isSelected && !isCorrect && (
                      <span className="lists-incorrect-label">
                        ✗ Incorrect
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            {showResults && (
              <p className="lists-feedback">
                {exercise.explanation}
              </p>
            )}
          </article>
        ))}

        <div className="lists-actions">
          <button
            type="button"
            onClick={() => setShowResults(true)}
            disabled={
              Object.keys(answers).length !== listsExercises.length
            }
            className="lists-button primary"
          >
            Check my answers
          </button>

          <button
            type="button"
            onClick={() => {
              setAnswers({})
              setShowResults(false)
            }}
            className="lists-button secondary"
          >
            Try again
          </button>
        </div>

        {showResults && (
          <div className="lists-result">
            <h3>
              Your score: {score} / {listsExercises.length}
            </h3>

            <p>
              {score === listsExercises.length
                ? 'Excellent! You answered every question correctly.'
                : 'Good effort! Review the explanations and try again.'}
            </p>
          </div>
        )}
      </section>

      <Link to="/dashboard" className="lists-back-link">
        ← Back to Dashboard
      </Link>
    </main>
  )
}

export default ListsPage
