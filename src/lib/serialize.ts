export function serialize(v: unknown, depth = 0): string {
    if (depth > 4) return '...'
    if (v === null) return 'null'
    if (v === undefined) return 'undefined'
    if (typeof v === 'bigint') return `${v}n`
    if (typeof v === 'string') return JSON.stringify(v)
    if (typeof v === 'boolean' || typeof v === 'number') return String(v)
    if (v instanceof Uint8Array) {
      const hex = Array.from(v).map(b => b.toString(16).padStart(2, '0')).join('')
      return `Uint8Array(${v.length}) [0x${hex}]`
    }
    if (Array.isArray(v)) {
      const items = v.slice(0, 8).map(x => serialize(x, depth + 1))
      const rest  = v.length > 8 ? `, ...+${v.length - 8} more` : ''
      return `[${items.join(', ')}${rest}]`
    }
    if (typeof v === 'object') {
      try {
        const entries = Object.entries(v as object).slice(0, 8)
        const parts   = entries.map(([k, val]) => `${k}: ${serialize(val, depth + 1)}`)
        const rest    = Object.keys(v as object).length > 8 ? ', ...' : ''
        return `{ ${parts.join(', ')}${rest} }`
      } catch {
        return String(v)
      }
    }
    return String(v)
  }