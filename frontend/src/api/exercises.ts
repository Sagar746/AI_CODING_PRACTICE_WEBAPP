import { api } from './client'

export type ExerciseDifficulty = 'easy' | 'medium' | 'hard'

export type GeneratedExercise = {
  exercise_id: number
  title: string
  description: string
  instructions: string
  starter_code: string
  examples: { input: string; output: string }[]
  solution: string
  explanation: string
}

export type ExerciseCompletion = {
  exercise_id: number
  status: 'completed'
  is_completed: boolean
  completed_at: string
}

export type ExerciseProgress = {
  total_completed: number
  topics: Record<string, number>
  weekly: { day: string; count: number }[]
  completed_today: number
  daily_goal: number
  current_streak: number
  daily_goal_reminder_due: boolean
  recent_submissions: {
    exercise_id: number
    title: string
    topic: string
    completed_at: string
  }[]
}

export const EXERCISES_PER_TOPIC = 15

export async function generateExercise(input: {
  title: string
  topic: string
  difficulty: ExerciseDifficulty
  concepts: string[]
}) {
  const { data } = await api.post<GeneratedExercise>('/exercises/generate', input)
  return data
}

export async function completeExercise(exerciseId: number, userAnswer: string) {
  const { data } = await api.post<ExerciseCompletion>(
    `/exercises/${exerciseId}/complete`,
    { user_answer: userAnswer },
  )
  return data
}

export async function getExerciseProgress() {
  const { data } = await api.get<ExerciseProgress>('/exercises/progress')
  return data
}

export async function updateDailyGoal(dailyGoal: number) {
  const { data } = await api.put<{ daily_goal: number }>('/auth/daily-goal', {
    daily_goal: dailyGoal,
  })
  return data
}
