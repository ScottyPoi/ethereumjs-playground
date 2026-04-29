import { useEffect, useRef } from 'react'
import type { OutputLine } from '../lib/runner'

interface Props {
  lines: OutputLine[]
}

const KIND_STYLES: Record<OutputLine['kind'], string> = {
  log:    'out-log',
  error:  'out-error',
  warn:   'out-warn',
  info:   'out-info',
  result: 'out-result',
  system: 'out-system',
}

const KIND_PREFIX: Record<OutputLine['kind'], string> = {
  log:    '',
  error:  '✖ ',
  warn:   '⚠ ',
  info:   'ℹ ',
  result: '← ',
  system: '// ',
}

export function Output({ lines }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom as new lines stream in
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [lines])

  return (
    <div className="output-panel">
      <div className="output-header">
        <span>output</span>
        <span className="output-count">
          {lines.length > 0 ? `${lines.length} line${lines.length === 1 ? '' : 's'}` : ''}
        </span>
      </div>
      <div className="output-body">
        {lines.length === 0 ? (
          <div className="out-empty">Press run or Shift+Enter to execute</div>
        ) : (
          lines.map((line, i) => (
            <div key={i} className={`out-line ${KIND_STYLES[line.kind]}`}>
              <span className="out-prefix">{KIND_PREFIX[line.kind]}</span>
              <span className="out-text">{line.text}</span>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}