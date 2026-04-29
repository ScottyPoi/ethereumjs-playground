interface Props {
    onRun: () => void
    running: boolean
    onClear?: () => void
  }
  
  export function Toolbar({ onRun, running, onClear }: Props) {
    return (
      <div className="toolbar">
        <div className="toolbar-left">
          <span className="toolbar-badge">esm.sh</span>
        </div>
  
        <div className="toolbar-right">
          {onClear && (
            <button className="toolbar-btn toolbar-btn--ghost" onClick={onClear}>
              clear
            </button>
          )}
          <button
            className="toolbar-btn toolbar-btn--run"
            onClick={onRun}
            disabled={running}
            title="Shift+Enter"
          >
            {running ? (
              <>
                <span className="toolbar-spinner" />
                running…
              </>
            ) : (
              <>▶ run</>
            )}
          </button>
        </div>
      </div>
    )
  }