
import { useState } from 'react'
import { Link } from 'react-router-dom'
import './LoopsPage.css'
import { loopsLessons, loopsExercises } from './loopsData'

function LoopsPage() {
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [showResults, setShowResults] = useState(false)

  const score = loopsExercises.filter(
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
    <main className="loops-page">
      <div className="loops-container">
        <header className="loops-header">
          <Link to="/dashboard" className="loops-back-link">
            ← Back to Dashboard
          </Link>

          <p className="loops-level-label">
            LEVEL 3 · PYTHON
          </p>

          <h1>Python Loops</h1>

          <p>
            Learn how to repeat instructions using for loops, while loops,
            range(), break, continue and nested loops.
          </p>
        </header>

        <section className="loops-section">
          <h2>Learn the concepts</h2>

          {loopsLessons.map((lesson) => (
            <article key={lesson.id} className="loops-lesson-card">
              <h3>
                {lesson.id}. {lesson.title}
              </h3>

              <p className="loops-explanation">
                {lesson.explanation}
              </p>

              <div className="loops-code-box">
                <p>PYTHON EXAMPLE</p>
                <pre>
                  <code>{lesson.example}</code>
                </pre>
              </div>

              <div className="loops-output-box">
                <strong>Expected output</strong>
                <pre>{lesson.expectedOutput}</pre>
              </div>

              <p className="loops-key-point">
                <strong>Remember:</strong> {lesson.keyPoint}
              </p>
            </article>
          ))}
        </section>

        <section className="loops-quiz-section">
          <h2>Test your knowledge</h2>

          <p className="loops-quiz-description">
            Answer all five questions to check your understanding.
          </p>

          {loopsExercises.map((exercise) => (
            <article
              key={exercise.id}
              className="loops-exercise-card"
            >
              <h3>
                {exercise.id}. {exercise.question}
              </h3>

              <div className="loops-options">
                {exercise.options.map((option) => {
                  const isSelected = answers[exercise.id] === option
                  const isCorrect = option === exercise.correctAnswer

                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => handleAnswer(exercise.id, option)}
                      className={`loops-option ${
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
                        <span className="loops-correct-label">
                          ✓ Correct
                        </span>
                      )}

                      {showResults && isSelected && !isCorrect && (
                        <span className="loops-incorrect-label">
                          ✗ Incorrect
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>

              {showResults && (
                <p className="loops-feedback">
                  {exercise.explanation}
                </p>
              )}
            </article>
          ))}

          <div className="loops-actions">
            <button
              type="button"
              onClick={() => setShowResults(true)}
              disabled={
                Object.keys(answers).length !== loopsExercises.length
              }
              className="loops-check-button"
            >
              Check my answers
            </button>

            <button
              type="button"
              onClick={handleTryAgain}
              className="loops-retry-button"
            >
              Try again
            </button>
          </div>

          {showResults && (
            <div className="loops-result">
              <h3>
                Your score: {score} / {loopsExercises.length}
              </h3>

              <p>
                {score === loopsExercises.length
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

export default LoopsPage
