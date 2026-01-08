import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiFetch } from '../lib/api'

const questions = [
  {
    id: 1,
    question: 'What brings you here today?',
    type: 'select',
    options: ['Safety support', 'Wellness tracking', 'Staying connected', 'Just exploring'],
  },
  {
    id: 2,
    question: 'How would you prefer to communicate?',
    type: 'select',
    options: ['Visual signals', 'Sound patterns', 'Shape gestures', 'Any method'],
  },
  {
    id: 3,
    question: 'Who would you like to connect with?',
    type: 'select',
    options: ['Trusted friends', 'Family members', 'Support counselors', 'All of the above'],
  },
  {
    id: 4,
    question: 'How often would you like check-in reminders?',
    type: 'select',
    options: ['Daily', 'Every few days', 'Weekly', 'Only when I need them'],
  },
  {
    id: 5,
    question: 'Anything else we should know?',
    type: 'text',
    placeholder: 'Optional notes...',
  },
]

export function OnboardingWizard() {
  const navigate = useNavigate()
  const [currentStep, setCurrentStep] = useState(0)
  const [answers, setAnswers] = useState({})
  const [submitting, setSubmitting] = useState(false)

  function handleAnswer(questionId, value) {
    setAnswers((prev) => ({ ...prev, [questionId]: value }))
  }

  function handleNext() {
    if (currentStep < questions.length - 1) {
      setCurrentStep((prev) => prev + 1)
    }
  }

  function handleBack() {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1)
    }
  }

  async function handleSubmit() {
    setSubmitting(true)
    try {
      await apiFetch('/profile', {
        method: 'POST',
        body: JSON.stringify({
          onboarding_data: answers,
        }),
      })
      navigate('/dashboard', { replace: true })
    } catch (error) {
      console.error('Failed to save onboarding:', error)
      navigate('/dashboard', { replace: true })
    } finally {
      setSubmitting(false)
    }
  }

  const currentQuestion = questions[currentStep]
  const isLastStep = currentStep === questions.length - 1
  const hasAnswer = answers[currentQuestion.id] !== undefined

  return (
    <section className="mx-auto mt-10 max-w-2xl">
      <div className="rounded-3xl bg-white/5 p-8 ring-1 ring-white/10">
        {/* Progress */}
        <div className="mb-8">
          <div className="mb-2 flex items-center justify-between text-xs text-white/60">
            <span>Question {currentStep + 1} of {questions.length}</span>
            <span>{Math.round(((currentStep + 1) / questions.length) * 100)}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-white/5">
            <div
              className="h-2 rounded-full bg-gradient-to-r from-blue-400 to-purple-400 transition-all duration-300"
              style={{ width: `${((currentStep + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Question */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold tracking-tight">{currentQuestion.question}</h2>

          {currentQuestion.type === 'select' && (
            <div className="mt-6 space-y-3">
              {currentQuestion.options.map((option) => (
                <button
                  key={option}
                  onClick={() => handleAnswer(currentQuestion.id, option)}
                  className={`w-full rounded-2xl bg-white/5 px-5 py-3 text-left text-sm font-medium ring-1 ring-white/10 transition ${
                    answers[currentQuestion.id] === option
                      ? 'bg-white/10 ring-white/20'
                      : 'hover:bg-white/10'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          )}

          {currentQuestion.type === 'text' && (
            <textarea
              value={answers[currentQuestion.id] || ''}
              onChange={(e) => handleAnswer(currentQuestion.id, e.target.value)}
              placeholder={currentQuestion.placeholder}
              className="mt-6 w-full rounded-2xl bg-white/5 px-4 py-3 text-sm text-white ring-1 ring-white/10 outline-none placeholder:text-white/30 focus:ring-white/25"
              rows={4}
            />
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={handleBack}
            disabled={currentStep === 0}
            className="rounded-full bg-white/5 px-5 py-2.5 text-sm font-medium text-white ring-1 ring-white/10 transition hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Back
          </button>

          {isLastStep ? (
            <button
              onClick={handleSubmit}
              disabled={!hasAnswer || submitting}
              className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-slate-100 disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Complete'}
            </button>
          ) : (
            <button
              onClick={handleNext}
              disabled={!hasAnswer}
              className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-slate-100 disabled:opacity-60"
            >
              Next
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
