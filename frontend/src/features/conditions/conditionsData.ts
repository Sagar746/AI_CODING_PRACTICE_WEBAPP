
export interface ConditionsLesson {
  id: number
  title: string
  explanation: string
  example: string
  expectedOutput: string
  keyPoint: string
}

export interface ConditionsExercise {
  id: number
  question: string
  options: string[]
  correctAnswer: string
  explanation: string
}

export const conditionsLessons: ConditionsLesson[] = [
  {
    id: 1,
    title: 'If Statements',
    explanation:
      'An if statement executes a block of code only when a condition is True.',
    example: `age = 20

if age >= 18:
    print("You are an adult")`,
    expectedOutput: 'You are an adult',
    keyPoint:
      'Use if when you want Python to perform an action only when a condition is true. Remember the colon (:) and indentation.',
  },
  {
    id: 2,
    title: 'If and Else Statements',
    explanation:
      'An if-else statement allows your program to choose between two possible actions.',
    example: `age = 16

if age >= 18:
    print("You can vote")
else:
    print("You cannot vote yet")`,
    expectedOutput: 'You cannot vote yet',
    keyPoint:
      'The if block runs when the condition is True. The else block runs when it is False.',
  },
  {
    id: 3,
    title: 'If, Elif and Else Statements',
    explanation:
      'Use elif (short for else if) when you need to check multiple conditions. Python checks them in order.',
    example: `score = 75

if score >= 90:
    print("Grade A")
elif score >= 70:
    print("Grade B")
else:
    print("Grade C")`,
    expectedOutput: 'Grade B',
    keyPoint:
      'You can use multiple elif statements. Python executes the first matching condition and skips the remaining branches.',
  },
  {
    id: 4,
    title: 'Comparison Operators',
    explanation:
      'Comparison operators compare two values. The result is always True or False.',
    example: `a = 10
b = 5

print(a == b)
print(a != b)
print(a > b)
print(a < b)
print(a >= b)
print(a <= b)`,
    expectedOutput: `False
True
True
False
True
False`,
    keyPoint:
      'Remember: == means equal, != means not equal, > means greater than, < means less than, >= means greater than or equal, and <= means less than or equal.',
  },
]

export const conditionsExercises: ConditionsExercise[] = [
  {
    id: 1,
    question: 'Which keyword is used to check a condition in Python?',
    options: ['when', 'if', 'check', 'for'],
    correctAnswer: 'if',
    explanation:
      'The if keyword checks a condition and executes its code block when the condition is True.',
  },
  {
    id: 2,
    question: 'What happens when an if condition is False and an else block exists?',
    options: [
      'The program stops',
      'Both blocks execute',
      'The else block executes',
      'The if block executes',
    ],
    correctAnswer: 'The else block executes',
    explanation:
      'The else block runs when the if condition is False.',
  },
  {
    id: 3,
    question: 'Which keyword checks another condition after an if?',
    options: ['otherwise', 'elif', 'repeat', 'next'],
    correctAnswer: 'elif',
    explanation:
      'The elif keyword allows you to check another condition if the previous condition was False.',
  },
  {
    id: 4,
    question: 'What is the result of 10 > 5?',
    options: ['False', '10', 'True', '5'],
    correctAnswer: 'True',
    explanation:
      'The greater-than operator (>) checks whether the left value is greater than the right value. Here, 10 is greater than 5.',
  },
  {
    id: 5,
    question: 'Which operator checks whether two values are equal?',
    options: ['=', '!=', '==', '>='],
    correctAnswer: '==',
    explanation:
      'The double equals operator (==) compares two values. A single equals sign (=) assigns a value.',
  },
]
