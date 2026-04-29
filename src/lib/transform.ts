import * as acorn from 'acorn'
import type { ImportDeclaration, Program } from 'acorn'

// Map bare specifiers to versioned esm.sh URLs.
// This is your "import map" — update versions here as ethereumjs releases.
export const IMPORT_MAP: Record<string, string> = {
  '@ethereumjs/util':   'https://esm.sh/@ethereumjs/util@10',
  '@ethereumjs/rlp':    'https://esm.sh/@ethereumjs/rlp@5',
  '@ethereumjs/common': 'https://esm.sh/@ethereumjs/common@4',
  '@ethereumjs/tx':     'https://esm.sh/@ethereumjs/tx@5',
  '@ethereumjs/block':  'https://esm.sh/@ethereumjs/block@5',
  '@ethereumjs/evm':    'https://esm.sh/@ethereumjs/evm@3',
}

export type TransformError = {
  type: 'unsupported-import' | 'unknown-package' | 'parse-error'
  message: string
  specifier?: string
}

export type TransformResult =
  | { ok: true;  code: string; packages: string[] }
  | { ok: false; error: TransformError }

export function transform(src: string): TransformResult {
  // Parse the source into an AST. We need module mode to allow import syntax.
  let ast: Program
  try {
    ast = acorn.parse(src, {
      ecmaVersion: 2022,
      sourceType: 'module',
    })
  } catch (err) {
    return {
      ok: false,
      error: {
        type: 'parse-error',
        message: err instanceof Error ? err.message : String(err),
      },
    }
  }

  // Collect all import declarations from the top of the AST
  const imports = ast.body.filter(
    (node): node is ImportDeclaration => node.type === 'ImportDeclaration'
  )

  // Validate before rewriting — fail fast with a clear message
  for (const node of imports) {
    const specifier = node.source.value as string

    // Only rewrite @ethereumjs/* — leave any other imports alone (future: could support ethers, viem, etc.)
    if (!specifier.startsWith('@ethereumjs/')) continue

    if (!IMPORT_MAP[specifier]) {
      return {
        ok: false,
        error: {
          type: 'unknown-package',
          message: `Unknown package "${specifier}". Available: ${Object.keys(IMPORT_MAP).join(', ')}`,
          specifier,
        },
      }
    }

    // Namespace imports (import * as Util from '...') work fine with dynamic import
    // Default imports (import Util from '...') — ethereumjs packages don't have defaults, warn
    const hasUnsupportedDefault = node.specifiers.some(
      s => s.type === 'ImportDefaultSpecifier'
    )
    if (hasUnsupportedDefault) {
      return {
        ok: false,
        error: {
          type: 'unsupported-import',
          message: `Default imports from "${specifier}" are not supported. Use named imports: import { ... } from '${specifier}'`,
          specifier,
        },
      }
    }
  }

  // Rewrite imports to dynamic awaited imports.
  // We work backwards through the source string (high offset → low) so that
  // earlier offsets remain valid as we splice in replacement text.
  let out = src
  const packages: string[] = []

  const rewritable = imports.filter(
    node => IMPORT_MAP[node.source.value as string]
  )

  for (const node of [...rewritable].reverse()) {
    const specifier = node.source.value as string
    const url = IMPORT_MAP[specifier]
    packages.push(specifier)

    const replacement = buildDynamicImport(node, url)
    out = out.slice(0, node.start) + replacement + out.slice(node.end)
  }

  return { ok: true, code: out, packages: [...new Set(packages)] }
}

function buildDynamicImport(node: ImportDeclaration, url: string): string {
  // import { keccak256, bytesToHex } from '@ethereumjs/util'
  // → const { keccak256, bytesToHex } = await import('https://esm.sh/...')

  // import * as EthUtil from '@ethereumjs/util'
  // → const EthUtil = await import('https://esm.sh/...')

  // import { Common as EJSCommon } from '@ethereumjs/common'
  // → const { Common: EJSCommon } = await import('https://esm.sh/...')

  const namespaceSpec = node.specifiers.find(s => s.type === 'ImportNamespaceSpecifier')
  if (namespaceSpec) {
    return `const ${namespaceSpec.local.name} = await import(${JSON.stringify(url)})`
  }

  const parts = node.specifiers.map(s => {
    if (s.type === 'ImportSpecifier') {
      // Acorn's types: imported is the export name, local is the local binding
      const imported = ((s as acorn.ImportSpecifier).imported as acorn.Identifier).name
      const local    = s.local.name
      // import { Foo as Bar } → { Foo: Bar } in destructuring
      return imported === local ? imported : `${imported}: ${local}`
    }
    return s.local.name
  })

  return `const { ${parts.join(', ')} } = await import(${JSON.stringify(url)})`
}