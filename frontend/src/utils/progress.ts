import type { LevelItem, ProgressData } from '../data/mockProgress'
import { EXERCISES_PER_TOPIC } from '../api/exercises'

export type Status = 'done' | 'progress' | 'new'

export function percent(part: number, total: number) {
  return total === 0 ? 0 : Math.round((part / total) * 100)
}

export function countDone(level: LevelItem) {
  return level.concepts.filter((c) => c.done).length
}

export function levelStatus(level: LevelItem): Status {
  if (level.completedExercises >= EXERCISES_PER_TOPIC) return 'done'
  return level.completedExercises > 0 ? 'progress' : 'new'
}

export function levelPercent(level: LevelItem) {
  return percent(level.completedExercises, EXERCISES_PER_TOPIC)
}

export function masteryCaption(mastery: number) {
  if (mastery === 0) return 'Not started yet'
  if (mastery < 25) return 'Building foundations'
  if (mastery < 50) return 'Getting comfortable'
  if (mastery < 80) return 'Growing strong'
  return 'Mastering Python'
}

// All dashboard numbers are calculated here from the raw progress data.
export function summarize(data: ProgressData) {
  const topicsTotal = data.levels.length
  const topicsCompleted = data.levels.filter((l) => levelStatus(l) === 'done').length
  const exerciseTarget = topicsTotal * EXERCISES_PER_TOPIC
  const exercisesCompleted = data.levels.reduce(
    (total, level) => total + Math.min(level.completedExercises, EXERCISES_PER_TOPIC),
    0,
  )
  const mastery = percent(exercisesCompleted, exerciseTarget)
  const levelsTotal = data.levels.length
  const levelsDone = data.levels.filter((l) => levelStatus(l) === 'done').length
  const nextLevel = data.levels.find((l) => levelStatus(l) !== 'done') ?? null
  const nextConcept = nextLevel?.concepts.find((c) => !c.done) ?? null

  const areas = data.areas.map((area) => {
    const inArea = data.levels.filter(
      (level) => level.number >= area.fromLevel && level.number <= area.toLevel,
    )
    const completed = inArea.reduce(
      (total, level) => total + Math.min(level.completedExercises, EXERCISES_PER_TOPIC),
      0,
    )
    return {
      name: area.name,
      percent: percent(completed, inArea.length * EXERCISES_PER_TOPIC),
    }
  })

  return {
    topicsTotal,
    topicsCompleted,
    exercisesCompleted,
    mastery,
    levelsTotal,
    levelsDone,
    nextLevel,
    nextConcept,
    areas,
    started: exercisesCompleted > 0,
    weeklyTotal: data.weekly.reduce((sum, d) => sum + d.count, 0),
  }
}
