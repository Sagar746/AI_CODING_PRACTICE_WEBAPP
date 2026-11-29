
export interface BasicsLesson {
  id: number
  title: string
  explanation: string
  example: string
  expectedOutput: string
  keyPoint: string
}

export interface BasicsExercise {
  id: number
  question: string
  options: string[]
  correctAnswer: string
  explanation: string
}

export const basicsLessons: BasicsLesson[] = [
  {
    id: 1,
    title: 'Variables',
    explanation:
      'Variables are used to store information in Python. You can give a variable a name and assign a value using the equals sign (=).',
    example: `name = "David"
age = 30
print(name)
print(age)`,
    expectedOutput: `David
30`,
    keyPoint:
      'Variable names should be meaningful. Python does not require you to declare a variable type before using it.',
  },
  {
    id: 2,
    title: 'Input and Output',
    explanation:
      'The input() function allows users to enter information. The print() function displays information on the screen.',
    example: `name = input("Enter your name: ")
print("Hello", name)`,
    expectedOutput: `Enter your name: David
Hello David`,
    keyPoint:
      'Use input() to receive information and print() to display information. The input() function returns text (a string).',
  },
  {
    id: 3,
    title: 'Operators',
    explanation:
      'Operators perform calculations and comparisons. Python supports arithmetic operators such as addition, subtraction, multiplication and division.',
    example: `a = 10
b = 5

print(a + b)
print(a - b)
print(a * b)
print(a / b)`,
    expectedOutput: `15
5
50
2.0`,
    keyPoint:
      'Remember: + adds, - subtracts, * multiplies, / divides, and == compares two values.',
  },
]

export const basicsExercises: BasicsExercise[] = [
  {
    id: 1,
    question: 'Which symbol is used to assign a value to a variable in Python?',
    options: ['==', '=', ':', '!='],
    correctAnswer: '=',
    explanation:
      'The single equals sign (=) assigns a value to a variable. The double equals sign (==) compares two values.',
  },
  {
    id: 2,
    question: 'Which Python function displays output on the screen?',
    options: ['input()', 'print()', 'display()', 'show()'],
    correctAnswer: 'print()',
    explanation:
      'The print() function displays text, variables and other values on the screen.',
  },
  {
    id: 3,
    question: 'What is the result of 10 + 5 in Python?',
    options: ['105', '15', '5', '10'],
    correctAnswer: '15',
    explanation:
      'The + operator performs addition, so 10 + 5 gives 15.',
  },
  {
    id: 4,
    question: 'Which function allows a user to enter information?',
    options: ['print()', 'input()', 'int()', 'type()'],
    correctAnswer: 'input()',
    explanation:
      'The input() function pauses the program and waits for the user to enter information.',
  },
  {
    id: 5,
    question: 'Which operator is used to compare whether two values are equal?',
    options: ['=', '==', '+', '*'],
    correctAnswer: '==',
    explanation:
      'The == operator checks whether two values are equal and returns True or False.',
  },
]
