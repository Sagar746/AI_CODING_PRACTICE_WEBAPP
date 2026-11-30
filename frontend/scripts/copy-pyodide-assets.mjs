import { copyFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const frontendDirectory = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
)
const sourceDirectory = path.join(frontendDirectory, 'node_modules', 'pyodide')
const destinationDirectory = path.join(frontendDirectory, 'public', 'pyodide')
const runtimeFiles = [
  'pyodide.asm.mjs',
  'pyodide.asm.wasm',
  'pyodide-lock.json',
  'python_stdlib.zip',
]

await mkdir(destinationDirectory, { recursive: true })
await Promise.all(
  runtimeFiles.map((file) =>
    copyFile(
      path.join(sourceDirectory, file),
      path.join(destinationDirectory, file),
    ),
  ),
)
