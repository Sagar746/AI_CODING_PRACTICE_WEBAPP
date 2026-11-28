
import { useState } from 'react'
import { Link } from 'react-router-dom'
import './ConditionsPage.css'
import { conditionsLessons, conditionsExercises } from './conditionsData'

function ConditionsPage() {
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [showResults, setShowResults] = useState(false)

  const score = conditionsExercises.filter(
    (exercise) => answers[exercise.id] === exercise.correctAnswer,
  ).length

  const handleAnswer = (exerciseId: number, answer: string) => {
    setAnswers((previousAnswers) => ({
      ...previousAnswers,
      [exerciseId]: answer,
    }))
    setShowResults(false)
  }

  const handleTryAgain = () => {
    setAnswers({})
    setShowResults(false)
  }

  return (
    <main className="conditions-page">
      <div className="conditions-container">
        <header className="conditions-header">
          <Link to="/dashboard" className="conditions-back-link">
            ← Back to Dashboard
          </Link>

          <p className="conditions-level-label">
            LEVEL 2 · PYTHON
          </p>

          <h1>Python Conditions</h1>

          <p>
            Learn how to make decisions in Python using if, elif,
            else and comparison operators.
          </p>
        </header>

        <section className="conditions-section">
          <h2>Learn the concepts</h2>

          {conditionsLessons.map((lesson) => (
            <article key={lesson.id} className="conditions-lesson-card">
              <h3>
                {lesson.id}. {lesson.title}
              </h3>

              <p className="conditions-explanation">
                {lesson.explanation}
              </p>

              <div className="conditions-code-box">
                <p>PYTHON EXAMPLE</p>
                <pre>
                  <code>{lesson.example}</code>
                </pre>
              </div>

              <div className="conditions-output-box">
                <strong>Expected output</strong>
                <pre>{lesson.expectedOutput}</pre>
              </div>

              <p className="conditions-key-point">
                <strong>Remember:</strong> {lesson.keyPoint}
              </p>
            </article>
          ))}
        </section>

        <section className="conditions-quiz-section">
          <h2>Test your knowledge</h2>

          <p className="conditions-quiz-description">
            Answer all five questions to check your understanding.
          </p>

          {conditionsExercises.map((exercise) => (
            <article
              key={exercise.id}
              className="conditions-exercise-card"
            >
              <h3>
                {exercise.id}. {exercise.question}
              </h3>

              <div className="conditions-options">
                {exercise.options.map((option) => {
                  const isSelected = answers[exercise.id] === option
                  const isCorrect = option === exercise.correctAnswer

                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => handleAnswer(exercise.id, option)}
                      className={`conditions-option ${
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
                        <span className="conditions-correct-label">
                          ✓ Correct
                        </span>
                      )}

                      {showResults && isSelected && !isCorrect && (
                        <span className="conditions-incorrect-label">
                          ✗ Incorrect
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>

              {showResults && (
                <p className="conditions-feedback">
                  {exercise.explanation}
                </p>
              )}
            </article>
          ))}

          <div className="conditions-actions">
            <button
              type="button"
              onClick={() => setShowResults(true)}
              disabled={
                Object.keys(answers).length !== conditionsExercises.length
              }
              className="conditions-check-button"
            >
              Check my answers
            </button>

            <button
              type="button"
              onClick={handleTryAgain}
              className="conditions-retry-button"
            >
              Try again
            </button>
          </div>

          {showResults && (
            <div className="conditions-result">
              <h3>
                Your score: {score} / {conditionsExercises.length}
              </h3>

              <p>
                {score === conditionsExercises.length
                  ? 'Excellent! You answered every question correctly.'
                  : 'Good effort! Review the explanations and try again.'}
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

export default ConditionsPage
