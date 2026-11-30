
export interface LoopsLesson {
  id: number
  title: string
  explanation: string
  example: string
  expectedOutput: string
  keyPoint: string
}

export interface LoopsExercise {
  id: number
  question: string
  options: string[]
  correctAnswer: string
  explanation: string
}

export const loopsLessons: LoopsLesson[] = [
  {
    id: 1,
    title: 'Introduction to Loops',
    explanation:
      'Loops allow us to repeat a block of code multiple times. Instead of writing the same instruction again and again, we can use a loop to make our programs shorter and more efficient.',
    example: `for i in range(3):
    print("Hello Python!")`,
    expectedOutput: `Hello Python!
Hello Python!
Hello Python!`,
    keyPoint:
      'A loop repeats instructions. It helps reduce repeated code and makes programs easier to maintain.',
  },
  {
    id: 2,
    title: 'For Loops',
    explanation:
      'A for loop is used to repeat code for each item in a sequence, such as a list, string or range of numbers.',
    example: `fruits = ["Apple", "Banana", "Orange"]

for fruit in fruits:
    print(fruit)`,
    expectedOutput: `Apple
Banana
Orange`,
    keyPoint:
      'A for loop visits each item in a sequence one at a time.',
  },
  {
    id: 3,
    title: 'While Loops',
    explanation:
      'A while loop repeats a block of code as long as a condition is True. The condition is checked before each repetition.',
    example: `count = 1

while count <= 3:
    print(count)
    count += 1`,
    expectedOutput: `1
2
3`,
    keyPoint:
      'Make sure the condition eventually becomes False. Otherwise, you may create an infinite loop.',
  },
  {
    id: 4,
    title: 'The range() Function',
    explanation:
      'The range() function generates a sequence of numbers. It is commonly used with for loops to repeat code a specific number of times.',
    example: `for number in range(1, 5):
    print(number)`,
    expectedOutput: `1
2
3
4`,
    keyPoint:
      'The ending number in range() is not included. range(1, 5) generates numbers from 1 to 4.',
  },
  {
    id: 5,
    title: 'break and continue',
    explanation:
      'The break statement immediately stops a loop. The continue statement skips the current repetition and moves to the next one.',
    example: `for number in range(1, 6):
    if number == 3:
        continue
    if number == 5:
        break
    print(number)`,
    expectedOutput: `1
2
4`,
    keyPoint:
      'Use break to exit a loop and continue to skip one iteration.',
  },
  {
    id: 6,
    title: 'Nested Loops',
    explanation:
      'A nested loop is a loop inside another loop. The inner loop completes all its repetitions for each repetition of the outer loop.',
    example: `for row in range(1, 3):
    for column in range(1, 3):
        print(row, column)`,
    expectedOutput: `1 1
1 2
2 1
2 2`,
    keyPoint:
      'Nested loops are useful for working with tables, grids and combinations of values.',
  },
]

export const loopsExercises: LoopsExercise[] = [
  {
    id: 1,
    question: 'Why do we use loops in Python?',
    options: [
      'To repeat a block of code',
      'To create variables only',
      'To stop a program',
      'To delete data',
    ],
    correctAnswer: 'To repeat a block of code',
    explanation:
      'Loops allow us to repeat instructions without writing the same code multiple times.',
  },
  {
    id: 2,
    question: 'Which loop is commonly used to go through items in a list?',
    options: ['if loop', 'for loop', 'while condition', 'input loop'],
    correctAnswer: 'for loop',
    explanation:
      'A for loop visits each item in a sequence, such as a list, one at a time.',
  },
  {
    id: 3,
    question: 'What does range(1, 5) generate?',
    options: [
      '1, 2, 3, 4, 5',
      '0, 1, 2, 3, 4',
      '1, 2, 3, 4',
      '2, 3, 4, 5',
    ],
    correctAnswer: '1, 2, 3, 4',
    explanation:
      'The range() function includes the starting number but excludes the ending number.',
  },
  {
    id: 4,
    question: 'Which statement immediately stops a loop?',
    options: ['continue', 'skip', 'break', 'pass'],
    correctAnswer: 'break',
    explanation:
      'The break statement immediately terminates the current loop.',
  },
  {
    id: 5,
    question: 'What is a nested loop?',
    options: [
      'A loop without a condition',
      'A loop inside another loop',
      'A loop that never ends',
      'A loop that only runs once',
    ],
    correctAnswer: 'A loop inside another loop',
    explanation:
      'A nested loop is simply a loop placed inside another loop.',
  },
]
