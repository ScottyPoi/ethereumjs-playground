import rawJson from '../generated/functions.raw.json'
import { overrides } from './functions.overrides'
import type { FnOverride } from './functions.overrides'

export type ParamKind =
  | 'address' | 'hex' | 'bytes' | 'bigint'
  | 'number'  | 'string' | 'boolean' | 'privateKey' | 'object'

export type FnParam = {
  name: string
  kind: ParamKind
  optional: boolean
  description?: string
  exampleValue: string
}

export type FnEntry = {
  name: string
  module: string
  group: string
  description: string
  params: FnParam[]
  returns: string
  insertOverride?: string
  hidden: boolean
}

type RawParam = {
  name: string
  type: string
  optional: boolean
}

type RawFnEntry = {
  name: string
  module: string
  description: string
  params: RawParam[]
  returnType: string
}

const rawFunctions = rawJson as Record<string, RawFnEntry[]>

// ── Type inference: raw TS type string → ParamKind ──────────────────
function inferKind(tsType: string, paramName: string): ParamKind {
  const t = tsType.toLowerCase()
  const n = paramName.toLowerCase()

  if (n.includes('privatekey'))        return 'privateKey'
  if (n.includes('address') || t.includes('address')) return 'address'
  if (t === 'uint8array' || t.includes('bytes'))       return 'bytes'
  if (t === 'bigint' || t.includes('bigint'))          return 'bigint'
  if (t === 'number')                  return 'number'
  if (t === 'boolean')                 return 'boolean'
  if (t === 'string')                  return 'string'
  if (t.startsWith('{') || t.includes('options')) return 'object'

  return 'object' // fallback
}

// ── Default placeholder values per kind ────────────────────────────
const PLACEHOLDER: Record<ParamKind, string> = {
  address:    `'0xd3CdA913deB6f4967b2Ef3aa68f5A843b8D0fb4'`,
  hex:        `'0xdeadbeef'`,
  bytes:      `hexToBytes('0xdeadbeef')`,
  bigint:     `1000000n`,
  number:     `21000`,
  string:     `'hello'`,
  boolean:    `true`,
  privateKey: `hexToBytes('0x4c0883a69102937d6231471b5dbb6e538eba2ef159d69fd9b8ff3f6e1b5e0b0e')`,
  object:     `{}`,
}

// ── Merge a single raw entry with its override ──────────────────────
function mergeEntry(raw: RawFnEntry, override: FnOverride | undefined): FnEntry {
  const defaultGroup = raw.module.split('/')[1] ?? raw.module  // e.g. "util"

  return {
    name:           raw.name,
    module:         raw.module,
    group:          override?.group ?? defaultGroup,
    description:    override?.description ?? raw.description ?? '',
    returns:        override?.returns ?? raw.returnType ?? '',
    hidden:         override?.hidden ?? false,
    insertOverride: override?.insertOverride,
    params:         raw.params.map((p) => {
      const paramOverride = override?.params?.[p.name]
      const kind          = paramOverride?.kind ?? inferKind(p.type, p.name)
      return {
        name:         p.name,
        kind,
        optional:     p.optional,
        description:  paramOverride?.description,
        exampleValue: paramOverride?.exampleValue ?? PLACEHOLDER[kind],
      }
    }),
  }
}

// ── Build the final merged list ─────────────────────────────────────
export const allFunctions: FnEntry[] = Object.entries(rawFunctions).flatMap(
  ([_pkg, entries]) =>
    entries.map(raw => {
      const key      = `${raw.module}::${raw.name}`
      const override = overrides[key]
      return mergeEntry(raw, override)
    })
).filter(e => !e.hidden)

// ── Grouped for the UI ──────────────────────────────────────────────
export type FnGroup = {
  label:  string
  module: string
  entries: FnEntry[]
}

export function getGrouped(): FnGroup[] {
  const map = new Map<string, FnGroup>()

  for (const entry of allFunctions) {
    const key = `${entry.module}::${entry.group}`
    if (!map.has(key)) {
      map.set(key, { label: entry.group, module: entry.module, entries: [] })
    }
    map.get(key)!.entries.push(entry)
  }

  return [...map.values()]
}

// ── Insertion code builder ──────────────────────────────────────────
export function buildInsertion(entry: FnEntry): string {
  if (entry.insertOverride) return entry.insertOverride

  const needsHexToBytes = entry.params.some(
    p => p.kind === 'bytes' || p.kind === 'privateKey'
  )

  const imports = new Set([entry.name])
  if (needsHexToBytes && entry.module !== '@ethereumjs/util') {
    // will be handled as a second import line below
  } else if (needsHexToBytes) {
    imports.add('hexToBytes')
  }

  const args = entry.params.map(p => p.exampleValue).join(', ')

  const ownImport = `import { ${[...imports].join(', ')} } from '${entry.module}'`
  const utilImport =
    needsHexToBytes && entry.module !== '@ethereumjs/util'
      ? `\nimport { hexToBytes } from '@ethereumjs/util'`
      : ''

  return `${ownImport}${utilImport}\n\nconsole.log(${entry.name}(${args}))`
}