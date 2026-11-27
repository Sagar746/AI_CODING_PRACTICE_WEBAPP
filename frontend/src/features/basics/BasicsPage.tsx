
import { useState } from 'react'
import { Link } from 'react-router-dom'
import './BasicsPage.css'
import { basicsLessons, basicsExercises } from './basicsData'

function BasicsPage() {
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [showResults, setShowResults] = useState(false)

  const score = basicsExercises.filter(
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
    <main className="basics-page">
      <div className="basics-container">
        <header className="basics-header">
          <Link
            to="/dashboard"
            className="basics-back-link"
          >
            ← Back to Dashboard
          </Link>

          <p className="basics-level-label">
            LEVEL 1 · PYTHON
          </p>

          <h1>Python Basics</h1>

          <p>
            Start your Python journey by learning variables,
            input and output, and operators.
          </p>
        </header>

        <section className="basics-section">
          <h2>Learn the concepts</h2>

          {basicsLessons.map((lesson) => (
            <article key={lesson.id} className="basics-lesson-card">
              <h3>
                {lesson.id}. {lesson.title}
              </h3>

              <p className="basics-explanation">
                {lesson.explanation}
              </p>

              <div className="basics-code-box">
                <p>PYTHON EXAMPLE</p>
                <pre>
                  <code>{lesson.example}</code>
                </pre>
              </div>

              <div className="basics-output-box">
                <strong>Expected output</strong>
                <pre>{lesson.expectedOutput}</pre>
              </div>

              <p className="basics-key-point">
                <strong>Remember:</strong> {lesson.keyPoint}
              </p>
            </article>
          ))}
        </section>

        <section className="basics-quiz-section">
          <h2>Test your knowledge</h2>

          <p className="basics-quiz-description">
            Answer all five questions to check your understanding.
          </p>

          {basicsExercises.map((exercise) => (
            <article
              key={exercise.id}
              className="basics-exercise-card"
            >
              <h3>
                {exercise.id}. {exercise.question}
              </h3>

              <div className="basics-options">
                {exercise.options.map((option) => {
                  const isSelected = answers[exercise.id] === option
                  const isCorrect = option === exercise.correctAnswer

                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => handleAnswer(exercise.id, option)}
                      className={`basics-option ${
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
                        <span className="basics-correct-label">
                          ✓ Correct
                        </span>
                      )}

                      {showResults && isSelected && !isCorrect && (
                        <span className="basics-incorrect-label">
                          ✗ Incorrect
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>

              {showResults && (
                <p className="basics-feedback">
                  {exercise.explanation}
                </p>
              )}
            </article>
          ))}

          <div className="basics-actions">
            <button
              type="button"
              onClick={() => setShowResults(true)}
              disabled={
                Object.keys(answers).length !== basicsExercises.length
              }
              className="basics-check-button"
            >
              Check my answers
            </button>

            <button
              type="button"
              onClick={handleTryAgain}
              className="basics-retry-button"
            >
              Try again
            </button>
          </div>

          {showResults && (
            <div className="basics-result">
              <h3>
                Your score: {score} / {basicsExercises.length}
              </h3>

              <p>
                {score === basicsExercises.length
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

export default BasicsPage
