import { api } from './client'

export type ExerciseDifficulty = 'easy' | 'medium' | 'hard'

export type GeneratedExercise = {
  title: string
  description: string
  instructions: string
  starter_code: string
  examples: { input: string; output: string }[]
  solution: string
  explanation: string
}

export async function generateExercise(input: {
  title: string
  topic: string
  difficulty: ExerciseDifficulty
  concepts: string[]
}) {
  const { data } = await api.post<GeneratedExercise>('/exercises/generate', input)
  return data
}
