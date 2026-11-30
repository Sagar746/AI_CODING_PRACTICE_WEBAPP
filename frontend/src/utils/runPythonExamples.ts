export type PythonExample = { input: string; output: string }
export type PythonTestResult = PythonExample & {
  actual: string
  passed: boolean
  error: string | null
}

type WorkerMessage =
  | { type: 'ready' }
  | { type: 'error'; message: string }
  | { type: 'results'; results: PythonTestResult[] }

export function runPythonExamples(
  code: string,
  examples: PythonExample[],
): Promise<PythonTestResult[]> {
  const worker = new Worker(new URL('./pythonRunner.worker.ts', import.meta.url), {
    type: 'module',
  })

  return new Promise((resolve, reject) => {
    let settled = false
    let executionTimeout: number | undefined
    const startupTimeout = window.setTimeout(() => {
      finishWithError('Loading Python took too long. Please try running the tests again.')
    }, 60_000)

    function cleanup() {
      window.clearTimeout(startupTimeout)
      if (executionTimeout !== undefined) window.clearTimeout(executionTimeout)
      worker.terminate()
    }

    function finishWithError(message: string) {
      if (settled) return
      settled = true
      cleanup()
      reject(new Error(message))
    }

    worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
      if (event.data.type === 'ready') {
        window.clearTimeout(startupTimeout)
        executionTimeout = window.setTimeout(() => {
          finishWithError('Your code ran for too long. Check for an infinite loop and try again.')
        }, 5_000)
        worker.postMessage({ code, examples })
        return
      }

      if (event.data.type === 'error') {
        finishWithError(event.data.message)
        return
      }

      if (settled) return
      settled = true
      cleanup()
      resolve(event.data.results)
    }

    worker.onerror = (event) => {
      finishWithError(event.message || 'Python execution failed.')
    }
  })
}
