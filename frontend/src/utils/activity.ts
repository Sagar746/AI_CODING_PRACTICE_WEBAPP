import type { Submission } from '../data/mockActivity'

export function goalProgress(done: number, goal: number) {
  const target = Math.max(goal, 1)
  const counted = Math.min(Math.max(done, 0), target)
  const remaining = target - counted
  return {
    counted,
    target,
    percent: Math.round((counted / target) * 100),
    message:
      remaining === 0
        ? 'Daily goal complete. Great work!'
        : `Complete ${remaining} more exercise${remaining === 1 ? '' : 's'} today`,
  }
}

export function submissionText(item: Submission) {
  return item.type === 'passed' ? `Passed: ${item.title}` : `Mastered concept in ${item.title}`
}
