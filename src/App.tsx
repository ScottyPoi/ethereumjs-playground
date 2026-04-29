import { useState, useCallback } from 'react'
import { Editor } from './components/Editor'
import { Output } from './components/Output'
import { Sidebar } from './components/Sidebar'
import { Toolbar } from './components/Toolbar'
import { runCode, type OutputLine } from './lib/runner'
import { snippets } from './lib/snippets'

export default function App() {
  const [code,    setCode]    = useState(snippets[0].code)
  const [output,  setOutput]  = useState<OutputLine[]>([])
  const [running, setRunning] = useState(false)

  const run = useCallback(async () => {
    setOutput([])       // clear previous output
    setRunning(true)
    await runCode(code, line => {
      setOutput(prev => [...prev, line])  // stream lines as they arrive
    })
    setRunning(false)
  }, [code])

  return (
    <div className="app">
      <Sidebar
        snippets={snippets}
        onSelect={s => { setCode(s.code); setOutput([]) }}
      />
      <div className="main">
        <Toolbar onRun={run} running={running} />
        <div className="editor-wrap">
          <Editor value={code} onChange={setCode} onRun={run} />
        </div>
        <Output lines={output} />
      </div>
    </div>
  )
}