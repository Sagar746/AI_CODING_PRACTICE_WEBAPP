
export type TupleLesson = {
  id: number
  title: string
  explanation: string
  example: string
  expectedOutput: string
  keyPoint: string
}

export type TupleExercise = {
  id: number
  question: string
  options: string[]
  correctAnswer: string
  explanation: string
}

export const tupleLessons: TupleLesson[] = [
  {
    id: 1,
    title: 'What is a Tuple?',
    explanation:
      'A tuple is a collection used to store multiple items in one variable. Tuples are ordered and immutable, which means their items cannot be changed after creation.',
    example: `student = ("Bishnu", 25, "Finland")
print(student)`,
    expectedOutput: `('Bishnu', 25, 'Finland')`,
    keyPoint:
      'Tuples are ordered and immutable. They are written using round brackets ().',
  },
  {
    id: 2,
    title: 'Creating Tuples',
    explanation:
      'You can create a tuple by placing items inside round brackets and separating them with commas. A tuple can contain different data types.',
    example: `numbers = (10, 20, 30)
mixed = ("Python", 10, True)

print(numbers)
print(mixed)`,
    expectedOutput: `(10, 20, 30)
('Python', 10, True)`,
    keyPoint:
      'Use commas to separate tuple items. Tuples can contain different data types.',
  },
  {
    id: 3,
    title: 'Accessing Tuple Items',
    explanation:
      'You can access tuple items using their index. Indexing starts from 0. Negative indexing allows you to access items from the end.',
    example: `fruits = ("apple", "banana", "orange")

print(fruits[0])
print(fruits[2])
print(fruits[-1])`,
    expectedOutput: `apple
orange
orange`,
    keyPoint:
      'Positive indexing starts at 0. Negative indexing starts at -1 from the last item.',
  },
  {
    id: 4,
    title: 'Tuple Slicing',
    explanation:
      'Slicing allows you to get a specific part of a tuple. The start index is included, but the end index is excluded.',
    example: `numbers = (10, 20, 30, 40, 50)

print(numbers[1:4])
print(numbers[:3])
print(numbers[2:])`,
    expectedOutput: `(20, 30, 40)
(10, 20, 30)
(30, 40, 50)`,
    keyPoint:
      'Tuple slicing uses the syntax tuple[start:end]. The end index is not included.',
  },
  {
    id: 5,
    title: 'Tuple Immutability',
    explanation:
      'Tuples are immutable. This means you cannot change, add, or remove individual items after creating a tuple. Trying to assign a new value to an item causes a TypeError.',
    example: `colors = ("red", "green", "blue")

print(colors)

# This would cause a TypeError:
# colors[0] = "yellow"`,
    expectedOutput: `('red', 'green', 'blue')`,
    keyPoint:
      'Tuple items cannot be changed after creation. You can create a new tuple if you need different values.',
  },
  {
    id: 6,
    title: 'Tuple Methods and Length',
    explanation:
      'Tuples have two main built-in methods: count() tells you how many times a value appears, and index() tells you the position of the first occurrence. The len() function returns the number of items.',
    example: `numbers = (10, 20, 10, 30, 10)

print(len(numbers))
print(numbers.count(10))
print(numbers.index(20))`,
    expectedOutput: `5
3
1`,
    keyPoint:
      'Use len() to find the number of items, count() to count occurrences, and index() to find the first position of a value.',
  },
]

export const tupleExercises: TupleExercise[] = [
  {
    id: 1,
    question: 'Which brackets are normally used to create a tuple in Python?',
    options: ['[ ]', '{ }', '( )', '< >'],
    correctAnswer: '( )',
    explanation:
      'Tuples are normally written using round brackets ( ), with items separated by commas.',
  },
  {
    id: 2,
    question: 'What does it mean that a tuple is immutable?',
    options: [
      'Its items can be changed anytime',
      'Its items cannot be changed after creation',
      'It can only store numbers',
      'It cannot contain strings',
    ],
    correctAnswer: 'Its items cannot be changed after creation',
    explanation:
      'Immutable means that the contents of a tuple cannot be changed after it has been created.',
  },
  {
    id: 3,
    question: 'What is the output of this code: numbers = (10, 20, 30); print(numbers[1])?',
    options: ['10', '20', '30', '1'],
    correctAnswer: '20',
    explanation:
      'Tuple indexing starts at 0. Index 1 refers to the second item, which is 20.',
  },
]
