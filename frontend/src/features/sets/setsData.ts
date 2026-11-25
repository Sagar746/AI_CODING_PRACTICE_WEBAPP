
export type SetLesson = {
  id: number
  title: string
  explanation: string
  example: string
  expectedOutput: string
  keyPoint: string
}

export type SetExercise = {
  id: number
  question: string
  options: string[]
  correctAnswer: string
  explanation: string
}

export const setLessons: SetLesson[] = [
  {
    id: 1,
    title: 'What is a Set?',
    explanation:
      'A set is a collection used to store multiple unique items in one variable. Sets are unordered, which means their items do not have a fixed position. Sets do not allow duplicate values, and they are mutable, meaning you can add or remove items.',
    example: `fruits = {"apple", "banana", "orange"}

print(fruits)
print(len(fruits))`,
    expectedOutput: `{'apple', 'banana', 'orange'}
3`,
    keyPoint:
      'Sets contain unique items, are unordered, and are mutable. They are normally written using curly brackets {}.',
  },
  {
    id: 2,
    title: 'Creating Sets',
    explanation:
      'You can create a set by placing items inside curly brackets {} and separating them with commas. Python automatically removes duplicate values. To create an empty set, use set() instead of {} because {} creates an empty dictionary.',
    example: `numbers = {10, 20, 30, 20, 10}
empty_set = set()

print(numbers)
print(len(numbers))
print(empty_set)`,
    expectedOutput: `{10, 20, 30}
3
set()`,
    keyPoint:
      'Use curly brackets {} to create a set with items. Use set() to create an empty set. Duplicate values are automatically removed.',
  },
  {
    id: 3,
    title: 'Adding Items to Sets',
    explanation:
      'You can add a single item to a set using add(). To add multiple items at once, use update(). If an item already exists, adding it again does not create a duplicate.',
    example: `fruits = {"apple", "banana"}

fruits.add("orange")
fruits.update(["mango", "grape"])

print(len(fruits))
print("orange" in fruits)`,
    expectedOutput: `5
True`,
    keyPoint:
      'Use add() to insert one item and update() to insert multiple items into a set.',
  },
  {
    id: 4,
    title: 'Removing Items from Sets',
    explanation:
      'You can remove items from a set using remove() or discard(). The remove() method raises a KeyError if the item does not exist, while discard() does not raise an error. You can also use clear() to remove all items.',
    example: `fruits = {"apple", "banana", "orange"}

fruits.remove("banana")
fruits.discard("mango")

print(fruits)
print(len(fruits))

fruits.clear()
print(len(fruits))`,
    expectedOutput: `{'apple', 'orange'}
2
0`,
    keyPoint:
      'Use remove() or discard() to delete an item. Use clear() to remove all items. Set display order may vary.',
  },
  {
    id: 5,
    title: 'Set Operations',
    explanation:
      'Python sets support useful mathematical operations. Union (|) combines items from both sets. Intersection (&) returns common items. Difference (-) returns items that exist in the first set but not the second.',
    example: `a = {1, 2, 3, 4}
b = {3, 4, 5, 6}

print(a | b)
print(a & b)
print(a - b)`,
    expectedOutput: `{1, 2, 3, 4, 5, 6}
{3, 4}
{1, 2}`,
    keyPoint:
      'Union combines sets, intersection finds common items, and difference finds items in one set but not the other.',
  },
  {
    id: 6,
    title: 'Set Methods and Membership',
    explanation:
      'Python provides useful set methods such as issubset() and issuperset(). You can also use the in operator to check whether an item exists in a set and len() to count the number of items.',
    example: `numbers = {1, 2, 3, 4}
small_set = {1, 2}

print(len(numbers))
print(2 in numbers)
print(small_set.issubset(numbers))
print(numbers.issuperset(small_set))`,
    expectedOutput: `4
True
True
True`,
    keyPoint:
      'Use len() to count items, in to check membership, issubset() to check a subset, and issuperset() to check a superset.',
  },
]

export const setExercises: SetExercise[] = [
  {
    id: 1,
    question: 'Which brackets are normally used to create a set in Python?',
    options: ['[ ]', '( )', '{ }', '< >'],
    correctAnswer: '{ }',
    explanation:
      'Sets with items are normally created using curly brackets { }, with items separated by commas.',
  },
  {
    id: 2,
    question: 'What happens when you add a duplicate value to a set?',
    options: [
      'The value is added again',
      'Python removes the entire set',
      'The duplicate value is ignored',
      'Python raises a TypeError',
    ],
    correctAnswer: 'The duplicate value is ignored',
    explanation:
      'Sets only store unique values. Adding a value that already exists does not create another copy.',
  },
  {
    id: 3,
    question: 'Which method adds a single item to a set?',
    options: ['append()', 'add()', 'insert()', 'push()'],
    correctAnswer: 'add()',
    explanation:
      'The add() method inserts one item into a set. The update() method can add multiple items.',
  },
]
