// Sample data for a brand-new learner. Replace with data from the backend API later.
export type Submission = {
  id: number
  type: 'passed' | 'mastered'
  title: string
}

export const activity = {
  dailyGoal: 3,
  exercisesToday: 0,
  recentSubmissions: [] as Submission[],
  // To preview, try:
  // exercisesToday: 1,
  // recentSubmissions: [
  //   { id: 2, type: 'passed', title: 'Count to five' },
  //   { id: 1, type: 'mastered', title: 'Conditions' },
  // ] as Submission[],
}
