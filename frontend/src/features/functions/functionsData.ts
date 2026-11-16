
export type Lesson = {
  id: number
  title: string
  explanation: string
  example: string
  expectedOutput: string
  keyPoint: string
}

export type Exercise = {
  id: number
  question: string
  options: string[]
  correctAnswer: string
  explanation: string
}

export const functionsLessons: Lesson[] = [
  {
    id: 1,
    title: 'Defining Functions',
    explanation:
      'A function is a reusable block of code that performs a particular task. In Python, we define a function using the def keyword.',
    example: `def greet():
    print("Hello, welcome to PyPath!")

greet()`,
    expectedOutput: 'Hello, welcome to PyPath!',
    keyPoint:
      'Use def to define a function. Call the function using its name followed by parentheses.',
  },
  {
    id: 2,
    title: 'Arguments',
    explanation:
      'Arguments are the actual values passed to a function when we call it. Parameters are the variable names written in the function definition.',
    example: `def greet(name):
    print("Hello", name)

greet("Alex")`,
    expectedOutput: 'Hello Alex',
    keyPoint:
      'Here, name is a parameter and "Alex" is an argument. Functions can also accept multiple arguments and default parameter values.',
  },
  {
    id: 3,
    title: 'Return Values',
    explanation:
      'The return keyword sends a result back from a function. We can store that result in a variable and use it later.',
    example: `def add(a, b):
    return a + b

result = add(5, 3)
print(result)`,
    expectedOutput: '8',
    keyPoint:
      'print() displays a value, while return sends a value back to the code that called the function.',
  },
]

export const functionsExercises: Exercise[] = [
  {
    id: 1,
    question: 'Which keyword is used to define a function in Python?',
    options: ['function', 'def', 'return', 'class'],
    correctAnswer: 'def',
    explanation:
      'Python uses the def keyword to define a function.',
  },
  {
    id: 2,
    question: 'In greet("Alex"), what is "Alex"?',
    options: ['A parameter', 'A function', 'An argument', 'A keyword'],
    correctAnswer: 'An argument',
    explanation:
      'An argument is the actual value passed to a function when it is called.',
  },
  {
    id: 3,
    question: 'Which keyword sends a value back from a function?',
    options: ['print', 'input', 'def', 'return'],
    correctAnswer: 'return',
    explanation:
      'The return keyword sends a result back to the code that called the function.',
  },
]
