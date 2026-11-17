
export interface ListLesson {
  id: number
  title: string
  explanation: string
  example: string
  expectedOutput: string
  keyPoint: string
}

export interface ListExercise {
  id: number
  question: string
  options: string[]
  correctAnswer: string
  explanation: string
}

export const listsLessons: ListLesson[] = [
  {
    id: 1,
    title: 'What is a List?',
    explanation:
      'A list is a collection of items stored in a single variable. Lists are written using square brackets [].',
    example: `fruits = ["apple", "banana", "orange"]\nprint(fruits)`,
    expectedOutput: `['apple', 'banana', 'orange']`,
    keyPoint: 'Lists store multiple items in one variable.',
  },
  {
    id: 2,
    title: 'Accessing List Items',
    explanation:
      'You can access individual items using their index. Python list indexing starts at 0.',
    example: `fruits = ["apple", "banana", "orange"]\nprint(fruits[0])`,
    expectedOutput: `apple`,
    keyPoint: 'The first item in a list has index 0.',
  },
  {
    id: 3,
    title: 'Changing List Items',
    explanation:
      'You can change an item in a list by assigning a new value to its index.',
    example: `fruits = ["apple", "banana", "orange"]\nfruits[1] = "mango"\nprint(fruits)`,
    expectedOutput: `['apple', 'mango', 'orange']`,
    keyPoint: 'Lists are mutable, which means their items can be changed.',
  },
  {
    id: 4,
    title: 'Adding Items',
    explanation:
      'The append() method adds a new item to the end of a list.',
    example: `fruits = ["apple", "banana"]\nfruits.append("orange")\nprint(fruits)`,
    expectedOutput: `['apple', 'banana', 'orange']`,
    keyPoint: 'Use append() to add an item at the end of a list.',
  },
  {
    id: 5,
    title: 'Removing Items',
    explanation:
      'The remove() method removes a specific item from a list.',
    example: `fruits = ["apple", "banana", "orange"]\nfruits.remove("banana")\nprint(fruits)`,
    expectedOutput: `['apple', 'orange']`,
    keyPoint: 'Use remove() to remove an item by its value.',
  },
  {
    id: 6,
    title: 'List Length and Slicing',
    explanation:
      'The len() function counts the items in a list. Slicing extracts part of a list.',
    example: `numbers = [10, 20, 30, 40]\nprint(len(numbers))\nprint(numbers[0:2])`,
    expectedOutput: `4\n[10, 20]`,
    keyPoint: 'Use len() to count items and slicing to extract a part of a list.',
  },
]

export const listsExercises: ListExercise[] = [
  {
    id: 1,
    question: 'Which brackets are used to create a Python list?',
    options: ['()', '{}', '[]', '<>'],
    correctAnswer: '[]',
    explanation:
      'Square brackets [] are used to create a Python list.',
  },
  {
    id: 2,
    question: 'What is the output of fruits = ["apple", "banana"]; print(fruits[0])?',
    options: ['banana', 'apple', '0', 'fruits'],
    correctAnswer: 'apple',
    explanation:
      'List indexing starts at 0, so fruits[0] returns the first item, apple.',
  },
  {
    id: 3,
    question: 'Which method adds an item to the end of a list?',
    options: ['remove()', 'append()', 'insert()', 'delete()'],
    correctAnswer: 'append()',
    explanation:
      'The append() method adds a new item to the end of a list.',
  },
]
