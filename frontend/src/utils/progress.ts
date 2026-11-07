import type { LevelItem, ProgressData } from '../data/mockProgress'

export type Status = 'done' | 'progress' | 'new'

export function percent(part: number, total: number) {
  return total === 0 ? 0 : Math.round((part / total) * 100)
}

export function countDone(level: LevelItem) {
  return level.concepts.filter((c) => c.done).length
}

export function levelStatus(level: LevelItem): Status {
  const done = countDone(level)
  if (done === level.concepts.length) return 'done'
  return done > 0 ? 'progress' : 'new'
}

export function levelPercent(level: LevelItem) {
  return percent(countDone(level), level.concepts.length)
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
  const concepts = data.levels.flatMap((l) => l.concepts)
  const conceptsTotal = concepts.length
  const conceptsMastered = concepts.filter((c) => c.done).length
  const mastery = percent(conceptsMastered, conceptsTotal)

  const levelsTotal = data.levels.length
  const levelsDone = data.levels.filter((l) => levelStatus(l) === 'done').length
  const nextLevel = data.levels.find((l) => levelStatus(l) !== 'done') ?? null
  const nextConcept = nextLevel?.concepts.find((c) => !c.done) ?? null

  const areas = data.areas.map((area) => {
    const inArea = data.levels
      .filter((l) => l.number >= area.fromLevel && l.number <= area.toLevel)
      .flatMap((l) => l.concepts)
    return { name: area.name, percent: percent(inArea.filter((c) => c.done).length, inArea.length) }
  })

  return {
    conceptsTotal,
    conceptsMastered,
    mastery,
    levelsTotal,
    levelsDone,
    nextLevel,
    nextConcept,
    areas,
    started: conceptsMastered > 0 || data.exercisesPassed > 0,
    weeklyTotal: data.weekly.reduce((sum, d) => sum + d.count, 0),
  }
}
