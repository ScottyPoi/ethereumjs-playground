import { useState, useMemo, useRef, useEffect, useCallback } from 'react'
import { getGrouped, buildInsertion } from '../lib/functions'
import type { FnEntry, FnGroup } from '../lib/functions'

interface Props {
  onInsert: (code: string) => void
}

// ── Accordion item ────────────────────────────────────────────────────

interface FnItemProps {
  entry: FnEntry
  isOpen: boolean
  onToggle: () => void
  onInsert: (entry: FnEntry) => void
}

function FnItem({ entry, isOpen, onToggle, onInsert }: FnItemProps) {
  const bodyRef    = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState<number>(0)

  // Measure the natural height so we can animate max-height smoothly
  useEffect(() => {
    if (bodyRef.current) setHeight(bodyRef.current.scrollHeight)
  }, [entry, isOpen])

  return (
    <div className={`fna-item ${isOpen ? 'fna-item--open' : ''}`}>

      {/* ── Header row — always visible ── */}
      <div
        className="fna-header"
        onClick={onToggle}
        role="button"
        tabIndex={0}
        onKeyDown={e => e.key === 'Enter' && onToggle()}
        aria-expanded={isOpen}
      >
        <span className="fna-chevron">{isOpen ? '▾' : '▸'}</span>
        <span className="fna-name">{entry.name}</span>
        <button
          className="fna-use-btn"
          onClick={e => { e.stopPropagation(); onInsert(entry) }}
          title="Insert into editor"
          aria-label={`Insert ${entry.name}`}
        >
          use
        </button>
      </div>

      {/* ── Collapsible body ── */}
      <div
        className="fna-body"
        style={{ maxHeight: isOpen ? height : 0 }}
        aria-hidden={!isOpen}
      >
        <div ref={bodyRef} className="fna-body-inner">

          {entry.description && (
            <p className="fna-desc">{entry.description}</p>
          )}

          {entry.params.length > 0 && (
            <div className="fna-section">
              <div className="fna-section-label">Parameters</div>
              {entry.params.map(p => (
                <div key={p.name} className="fna-param">
                  <div className="fna-param-header">
                    <span className="fna-param-name">{p.name}</span>
                    {p.optional && (
                      <span className="fna-param-badge">optional</span>
                    )}
                    <span className="fna-param-kind">{p.kind}</span>
                  </div>
                  <div className="fna-param-example">{p.exampleValue}</div>
                  {p.description && (
                    <div className="fna-param-desc">{p.description}</div>
                  )}
                </div>
              ))}
            </div>
          )}

          {entry.returns && (
            <div className="fna-section">
              <div className="fna-section-label">Returns</div>
              <div className="fna-returns">{entry.returns}</div>
            </div>
          )}

          <div className="fna-section">
            <div className="fna-section-label">Inserts</div>
            <pre className="fna-preview">{buildInsertion(entry)}</pre>
          </div>

          <button
            className="fna-insert-btn"
            onClick={() => onInsert(entry)}
          >
            ▶ use in editor
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Group section ─────────────────────────────────────────────────────

interface GroupSectionProps {
  group: FnGroup
  openKey: string | null
  onToggle: (key: string) => void
  onInsert: (entry: FnEntry) => void
}

function GroupSection({ group, openKey, onToggle, onInsert }: GroupSectionProps) {
  return (
    <div className="fna-group">
      <div className="fna-group-header">
        <span className="fna-group-label">{group.label}</span>
        <span className="fna-group-module">{group.module}</span>
      </div>
      {group.entries.map(entry => {
        const key = `${entry.module}::${entry.name}`
        return (
          <FnItem
            key={key}
            entry={entry}
            isOpen={openKey === key}
            onToggle={() => onToggle(key)}
            onInsert={onInsert}
          />
        )
      })}
    </div>
  )
}

function filterGroups(groups: FnGroup[], query: string): FnGroup[] {
  const q = query.trim().toLowerCase()
  if (!q) return groups

  return groups
    .map(g => ({
      ...g,
      entries: g.entries.filter(
        e =>
          e.name.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          e.module.toLowerCase().includes(q)
      ),
    }))
    .filter(g => g.entries.length > 0)
}

function isEntryKeyVisible(groups: FnGroup[], key: string): boolean {
  return groups.some(g =>
    g.entries.some(e => `${e.module}::${e.name}` === key)
  )
}

// ── Root ──────────────────────────────────────────────────────────────

export function FunctionBrowser({ onInsert }: Props) {
  const [query,   setQuery]   = useState('')
  const [openKey, setOpenKey] = useState<string | null>(null)
  const searchRef             = useRef<HTMLInputElement>(null)

  const groups = useMemo(() => getGrouped(), [])

  const filtered = useMemo<FnGroup[]>(
    () => filterGroups(groups, query),
    [query, groups]
  )

  const totalVisible = filtered.reduce((n, g) => n + g.entries.length, 0)

  // Cmd/Ctrl+K focuses search
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const handleToggle = useCallback((key: string) => {
    setOpenKey(prev => prev === key ? null : key)
  }, [])

  const handleInsert = useCallback((entry: FnEntry) => {
    onInsert(buildInsertion(entry))
  }, [onInsert])

  const handleSearchChange = useCallback((value: string) => {
    const nextFiltered = filterGroups(groups, value)

    setQuery(value)
    if (openKey && !isEntryKeyVisible(nextFiltered, openKey)) {
      setOpenKey(null)
    }
  }, [groups, openKey])

  return (
    <div className="fnb-root">
      <div className="fnb-search">
        <span className="fnb-search-icon">⌕</span>
        <input
          ref={searchRef}
          className="fnb-search-input"
          type="text"
          placeholder="Search…"
          value={query}
          onChange={e => handleSearchChange(e.target.value)}
          spellCheck={false}
          aria-label="Search functions"
        />
        {query && (
          <button
            className="fnb-search-clear"
            onClick={() => { setQuery(''); searchRef.current?.focus() }}
            aria-label="Clear search"
          >✕</button>
        )}
      </div>

      <div className="fnb-meta">
        {query
          ? `${totalVisible} result${totalVisible === 1 ? '' : 's'}`
          : `${totalVisible} functions`}
      </div>

      <div className="fnb-list" role="list">
        {filtered.length > 0
          ? filtered.map(group => (
              <GroupSection
                key={`${group.module}::${group.label}`}
                group={group}
                openKey={openKey}
                onToggle={handleToggle}
                onInsert={handleInsert}
              />
            ))
          : (
            <div className="fnb-empty">
              <span>No functions match</span>
              <code>"{query}"</code>
            </div>
          )
        }
      </div>
    </div>
  )
}