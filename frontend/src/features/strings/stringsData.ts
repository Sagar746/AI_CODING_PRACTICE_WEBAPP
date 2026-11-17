
export interface StringLesson {
  id: number
  title: string
  explanation: string
  example: string
  expectedOutput: string
  keyPoint: string
}

export interface StringExercise {
  id: number
  question: string
  options: string[]
  correctAnswer: string
  explanation: string
}

export const stringsLessons: StringLesson[] = [
  {
    id: 1,
    title: 'What is a String?',
    explanation:
      'A string is a sequence of characters enclosed in single or double quotation marks.',
    example: 'name = "Python"\nprint(name)',
    expectedOutput: 'Python',
    keyPoint: 'Strings are used to store text in Python.',
  },
  {
    id: 2,
    title: 'String Length',
    explanation:
      'The len() function returns the total number of characters in a string.',
    example: 'word = "Python"\nprint(len(word))',
    expectedOutput: '6',
    keyPoint: 'Use len() to count characters in a string.',
  },
  {
    id: 3,
    title: 'Accessing Characters',
    explanation:
      'You can access individual characters using their index. Indexing starts at 0.',
    example: 'word = "Python"\nprint(word[0])',
    expectedOutput: 'P',
    keyPoint: 'The first character has index 0.',
  },
  {
    id: 4,
    title: 'String Slicing',
    explanation:
      'Slicing extracts a part of a string using start and end indexes. The ending index is excluded.',
    example: 'word = "Python"\nprint(word[0:3])',
    expectedOutput: 'Pyt',
    keyPoint: 'In slicing, the ending index is not included.',
  },
  {
    id: 5,
    title: 'Changing Case',
    explanation:
      'The upper() and lower() methods convert strings to uppercase and lowercase.',
    example: 'word = "Python"\nprint(word.upper())\nprint(word.lower())',
    expectedOutput: 'PYTHON\npython',
    keyPoint: 'Use upper() for uppercase and lower() for lowercase.',
  },
  {
    id: 6,
    title: 'Replacing Text',
    explanation:
      'The replace() method replaces a specific part of a string with another value.',
    example: 'text = "I like Java"\nprint(text.replace("Java", "Python"))',
    expectedOutput: 'I like Python',
    keyPoint: 'The replace() method returns a new string.',
  },
]

export const stringsExercises: StringExercise[] = [
  {
    id: 1,
    question: 'Which function returns the length of a string?',
    options: ['count()', 'len()', 'size()', 'length()'],
    correctAnswer: 'len()',
    explanation: 'The len() function returns the number of characters in a string.',
  },
  {
    id: 2,
    question: 'What is the output of word = "Python"; print(word[0])?',
    options: ['y'  , 'P'  , 'Python'  , '0'],
    correctAnswer: 'P',
    explanation: 'String indexing starts at 0, so word[0] returns the first character.',
  },
  {
    id: 3,
    question: 'Which method converts a string to uppercase?',
    options: ['lower()', 'capitalize()', 'upper()', 'title()'],
    correctAnswer: 'upper()',
    explanation: 'The upper() method converts all alphabetic characters to uppercase.',
  },
]
