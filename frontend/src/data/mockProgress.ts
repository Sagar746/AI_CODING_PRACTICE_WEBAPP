// Sample data for a brand-new learner. Replace with data from the backend API later.
export type Difficulty = 'Easy' | 'Medium' | 'Hard'
export type Concept = { name: string; done: boolean }
export type LevelItem = {
  number: number
  title: string
  difficulty: Difficulty
  concepts: Concept[]
  completedExercises: number
}
export type AreaRange = { name: string; fromLevel: number; toLevel: number }
export type ProgressData = {
  userName: string
  exercisesPassed: number
  streakDays: number
  weekly: { day: string; count: number }[]
  areas: AreaRange[]
  levels: LevelItem[]
}

// To preview progress, add concept names here, for example 'Variables'.
const completedConcepts = new Set<string>([])

const curriculum: [string, Difficulty, string[]][] = [
  ['Basics', 'Easy', ['Variables', 'Input and output', 'Operators']],
  ['Conditions', 'Easy', ['If statements', 'Else and elif', 'Comparisons']],
  ['Loops', 'Easy', ['for loops', 'while loops', 'break and continue']],
  ['Functions', 'Medium', ['Defining functions', 'Arguments', 'Return values']],
  ['Strings', 'Medium', ['String basics', 'String methods', 'Formatting']],
  ['Lists', 'Medium', ['List basics', 'List methods', 'Slicing']],
  ['Tuples and sets', 'Medium', ['Tuples', 'Sets', 'Set operations']],
  ['Dictionaries', 'Medium', ['Dictionary basics', 'Dictionary methods', 'Nested data']],
  ['Comprehensions', 'Medium', ['List comprehensions', 'Dict comprehensions', 'Set comprehensions']],
  ['Errors and files', 'Hard', ['Exceptions', 'Reading files', 'Writing files']],
  ['Modules', 'Hard', ['Imports', 'Packages', 'Virtual environments']],
  ['Classes', 'Hard', ['Classes and objects', 'Inheritance', 'Special methods']],
  ['Advanced topics', 'Hard', ['Decorators', 'Generators', 'Type hints']],
]

export const mockProgress: ProgressData = {
  userName: 'Student',
  exercisesPassed: 0,
  streakDays: 0,
  weekly: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => ({ day, count: 0 })),
  areas: [
    { name: 'Python foundations', fromLevel: 1, toLevel: 6 },
    { name: 'Data structures', fromLevel: 7, toLevel: 9 },
    { name: 'Advanced Python', fromLevel: 10, toLevel: 13 },
  ],
  levels: curriculum.map(([title, difficulty, names], i) => ({
    number: i + 1,
    title,
    difficulty,
    completedExercises: 0,
    concepts: names.map((name) => ({ name, done: completedConcepts.has(name) })),
  })),
}
