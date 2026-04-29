import { serialize } from './serialize';
import { transform } from './transform'

export type OutputLine = {
  kind: 'log' | 'error' | 'warn' | 'info' | 'result' | 'system'
  text: string
}

export async function runCode(
  src: string,
  onLine: (line: OutputLine) => void
): Promise<void> {
  const system = (text: string) => onLine({ kind: 'system', text })
  const error  = (text: string) => onLine({ kind: 'error',  text })

  // Transform static imports → dynamic imports
  const result = transform(src)
  if (!result.ok) {
    error(result.error.message)
    return
  }

  if (result.packages.length > 0) {
    system(`Loading: ${result.packages.join(', ')}`)
  }
  const serializeArg = (v: unknown) => typeof v === 'string' ? v : serialize(v)

  const fakeConsole = {
    log:   (...args: unknown[]) => onLine({ kind: 'log',    text: args.map(serializeArg).join(' ') }),
    error: (...args: unknown[]) => onLine({ kind: 'error',  text: args.map(String).join(' ') }),
    warn:  (...args: unknown[]) => onLine({ kind: 'warn',   text: args.map(String).join(' ') }),
    info:  (...args: unknown[]) => onLine({ kind: 'info',   text: args.map(String).join(' ') }),
  }

  try {
    const fn = new Function('console',
      `"use strict"; return (async () => {\n${result.code}\n})()`
    )
    const out = await fn(fakeConsole)
    if (out !== undefined) onLine({ kind: 'result', text: serialize(out) })
  } catch (err) {
    error(String(err))
  }
}