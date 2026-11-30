import { loadPyodide, type PyodideInterface } from 'pyodide'

type Example = { input: string; output: string }
type RunRequest = { code: string; examples: Example[] }
type TestResult = Example & { actual: string; passed: boolean; error: string | null }

let runtime: PyodideInterface | null = null

loadPyodide({
  indexURL: new URL(`${import.meta.env.BASE_URL}pyodide/`, self.location.href).href,
})
  .then((pyodide) => {
    runtime = pyodide
    self.postMessage({ type: 'ready' })
  })
  .catch((error: unknown) => {
    const message = error instanceof Error ? error.message : 'Could not load Python.'
    self.postMessage({ type: 'error', message })
  })

self.onmessage = (event: MessageEvent<RunRequest>) => {
  const pyodide = runtime
  if (!pyodide) {
    self.postMessage({ type: 'error', message: 'Python runtime is not ready.' })
    return
  }

  const results: TestResult[] = event.data.examples.map((example) => {
    try {
      pyodide.globals.set('_exercise_code', event.data.code)
      pyodide.globals.set('_exercise_input', example.input)
      const rawResult = pyodide.runPython(`
import contextlib
import io
import json
import sys

_exercise_stdout = io.StringIO()
_exercise_previous_stdin = sys.stdin
_exercise_error = None
sys.stdin = io.StringIO(_exercise_input)
try:
    with contextlib.redirect_stdout(_exercise_stdout):
        exec(compile(_exercise_code, "<exercise>", "exec"), {"__name__": "__main__"})
except BaseException as error:
    _exercise_error = f"{type(error).__name__}: {error}"
finally:
    sys.stdin = _exercise_previous_stdin

json.dumps({"output": _exercise_stdout.getvalue(), "error": _exercise_error})
`)
      if (typeof rawResult !== 'string') {
        throw new Error('Python returned an invalid test result.')
      }
      const execution = JSON.parse(rawResult) as { output: string; error: string | null }
      const actual = execution.output.replace(/\r\n/g, '\n').trimEnd()
      const expected = example.output.replace(/\r\n/g, '\n').trimEnd()
      return {
        ...example,
        actual,
        passed: execution.error === null && actual === expected,
        error: execution.error,
      }
    } catch (error) {
      return {
        ...example,
        actual: '',
        passed: false,
        error: error instanceof Error ? error.message : 'Python execution failed.',
      }
    }
  })

  self.postMessage({ type: 'results', results })
}
