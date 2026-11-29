
import { useState } from 'react'
import { Link } from 'react-router-dom'
import './StringsPage.css'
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
    <main className="strings-page">
      <header className="strings-header">
        <p className="strings-level-label">
          LEVEL 5 · PYTHON
        </p>

        <h1>Strings</h1>

        <p>
          Learn how to work with text, access characters,
          slice strings, and manipulate text in Python.
        </p>
      </header>

      <section className="strings-section">
        <h2>Learn the concepts</h2>

        {stringsLessons.map((lesson) => (
          <article
            key={lesson.id}
            className="strings-lesson-card"
          >
            <h3>
              {lesson.id}. {lesson.title}
            </h3>

            <p className="strings-explanation">
              {lesson.explanation}
            </p>

            <div className="strings-code-box">
              <p className="strings-code-label">
                PYTHON EXAMPLE
              </p>

              <pre>
                <code>{lesson.example}</code>
              </pre>
            </div>

            <div className="strings-output-box">
              <strong>Expected output</strong>
              <pre>{lesson.expectedOutput}</pre>
            </div>

            <p className="strings-key-point">
              <strong>Remember:</strong> {lesson.keyPoint}
            </p>
          </article>
        ))}
      </section>

      <section className="strings-section">
        <div>
          <h2>Test your knowledge</h2>

          <p className="strings-explanation">
            Answer all three questions to check your understanding.
          </p>
        </div>

        {stringsExercises.map((exercise) => (
          <article
            key={exercise.id}
            className="strings-exercise-card"
          >
            <h3>
              {exercise.id}. {exercise.question}
            </h3>

            <div className="strings-options">
              {exercise.options.map((option) => {
                const isSelected = answers[exercise.id] === option
                const isCorrect = option === exercise.correctAnswer

                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => handleAnswer(exercise.id, option)}
                    className={`strings-option ${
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
                      <span className="strings-correct-label">
                        ✓ Correct
                      </span>
                    )}

                    {showResults && isSelected && !isCorrect && (
                      <span className="strings-incorrect-label">
                        ✗ Incorrect
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            {showResults && (
              <p className="strings-feedback">
                {exercise.explanation}
              </p>
            )}
          </article>
        ))}

        <div className="strings-actions">
          <button
            type="button"
            onClick={() => setShowResults(true)}
            disabled={
              Object.keys(answers).length !== stringsExercises.length
            }
            className="strings-button primary"
          >
            Check my answers
          </button>

          <button
            type="button"
            onClick={() => {
              setAnswers({})
              setShowResults(false)
            }}
            className="strings-button secondary"
          >
            Try again
          </button>
        </div>

        {showResults && (
          <div className="strings-result">
            <h3>
              Your score: {score} / {stringsExercises.length}
            </h3>

            <p>
              {score === stringsExercises.length
                ? 'Excellent! You answered every question correctly.'
                : 'Good effort! Review the explanations and try again.'}
            </p>
          </div>
        )}
      </section>

      <Link to="/dashboard" className="strings-back-link">
        ← Back to Dashboard
      </Link>
    </main>
  )
}

export default StringsPage
