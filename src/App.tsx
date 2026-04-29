import { useState, useCallback } from 'react'
import { Editor } from './components/Editor'
import { Output } from './components/Output'
import { Sidebar } from './components/Sidebar'
import { Toolbar } from './components/Toolbar'
import { runCode, type OutputLine } from './lib/runner'
import { snippets } from './lib/snippets'
import { FunctionBrowser } from './components/FunctionBrowser';

type PanelMode = 'examples' | 'functions'

export default function App() {
  const [mode,    setMode]    = useState<PanelMode>('examples')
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
      <div className="left-panel">
        <div className="left-tabs">
          <button
            className={`left-tab ${mode === 'examples'  ? 'left-tab--active' : ''}`}
            onClick={() => setMode('examples')}
          >
            Examples
          </button>
          <button
            className={`left-tab ${mode === 'functions' ? 'left-tab--active' : ''}`}
            onClick={() => setMode('functions')}
          >
            Functions
          </button>
        </div>

        {mode === 'examples' ? (
          <Sidebar
            snippets={snippets}
            onSelect={s => { setCode(s.code); setOutput([]) }}
          />
        ) : (
          <FunctionBrowser
            onInsert={code => { setCode(code); setOutput([]) }}
          />
        )}
      </div>

      <div className="main">
        <Toolbar onRun={run} running={running} onClear={() => setOutput([])} />
        <div className="editor-wrap">
          <Editor value={code} onChange={setCode} onRun={run} />
        </div>
        <Output lines={output} />
      </div>
    </div>
  )
}