
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'

const questions = [
  {
    question: 'Do I need programming experience?',
    answer:
      'No! PyPath starts with Python basics and gradually introduces more advanced programming concepts.',
  },
  {
    question: 'How do I start learning Python?',
    answer:
      'Start with Level 1 and follow the learning path step by step.',
  },
  {
    question: 'Can I repeat exercises?',
    answer:
      'Yes! You can practise exercises again to strengthen your understanding.',
  },
  {
    question: 'How can I track my learning progress?',
    answer:
      'Visit your dashboard to follow your learning progress and completed levels.',
  },
  {
    question: 'What should I learn after completing a level?',
    answer:
      'Continue to the next level in your learning path and build on what you have learned.',
  },
]

export default function Footer() {
  const { user } = useAuth()
  const location = useLocation()

  const isLoginPage = location.pathname === '/login'
  const isRegisterPage = location.pathname === '/register'

  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="mx-auto max-w-6xl px-6 py-10">

        <div className="mb-8 text-center sm:text-left">
          <h2 className="text-2xl font-bold text-green-700">
            PyPath
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Learn Python, one step at a time.
          </p>
        </div>

        <div className="mb-8">
          <h3 className="mb-4 text-lg font-bold text-gray-800">
            Quick Links
          </h3>

          <nav className="flex flex-wrap gap-5 text-sm text-gray-600">
            {!user ? (
              <>
                <Link
                  to="/"
                  className="hover:text-green-700"
                >
                  Home
                </Link>

                {isLoginPage && (
                  <Link
                    to="/register"
                    className="hover:text-green-700"
                  >
                    Register
                  </Link>
                )}

                {isRegisterPage && (
                  <Link
                    to="/login"
                    className="hover:text-green-700"
                  >
                    Login
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link
                  to="/dashboard"
                  className="hover:text-green-700"
                >
                  My Path
                </Link>

                <Link
                  to="/practice"
                  className="hover:text-green-700"
                >
                  Practice
                </Link>

                <Link
                  to="/account"
                  className="hover:text-green-700"
                >
                  Account
                </Link>
              </>
            )}
          </nav>
        </div>

        <div className="mb-8">
          <h3 className="mb-4 text-lg font-bold text-gray-800">
            Frequently Asked Questions
          </h3>

          <div className="space-y-3">
            {questions.map((item, index) => (
              <details
                key={index}
                className="rounded-lg border border-gray-200 p-4"
              >
                <summary className="cursor-pointer font-semibold text-gray-700 hover:text-green-700">
                  {item.question}
                </summary>

                <p className="mt-3 text-sm leading-6 text-gray-600">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>

        <div className="border-t border-gray-200 pt-5 text-center">
          <p className="text-xs text-gray-500">
            © 2026 PyPath. All rights reserved.
          </p>
        </div>

      </div>
    </footer>
  )
}
