import {
    Project,
    SyntaxKind,
  } from 'ts-morph'
  import { writeFileSync, mkdirSync, readFileSync } from 'fs'
  import { resolve } from 'path'
  
  const PACKAGES = [
    '@ethereumjs/util',
    '@ethereumjs/rlp',
    '@ethereumjs/common',
    '@ethereumjs/tx',
    '@ethereumjs/block',
    '@ethereumjs/blockchain',
    '@ethereumjs/evm',
    '@ethereumjs/vm',
    '@ethereumjs/mpt',
  ]
  
  export type RawParam = {
    name: string
    type: string
    optional: boolean
  }
  
  export type RawFnEntry = {
    name: string
    module: string
    params: RawParam[]
    returnType: string
    description: string
  }
  
  function extractPackage(pkgName: string): RawFnEntry[] {
    const pkgJsonPath = resolve(`node_modules/${pkgName}/package.json`)
    const pkgJson     = JSON.parse(readFileSync(pkgJsonPath, 'utf8'))
    const typesEntry  = pkgJson.types ?? pkgJson.typings ?? 'dist/esm/index.d.ts'
    const typesPath   = resolve(`node_modules/${pkgName}`, typesEntry)
  
    // Add the project with resolution enabled so ts-morph follows
    // export * from './foo.ts' chains automatically
    const project = new Project({
      skipAddingFilesFromTsConfig: true,
      compilerOptions: {
        // Needs to understand .d.ts re-exports across the package
        allowJs: false,
        declaration: true,
      },
    })
  
    // Adding the entry file and then resolving dependencies makes ts-morph
    // walk the entire export graph of the package
    const entryFile = project.addSourceFileAtPath(typesPath)
    project.resolveSourceFileDependencies()
  
    const entries: RawFnEntry[] = []
    const seen = new Set<string>()
  
    // Walk every export symbol visible from the entry point.
    // getExportedDeclarations() follows `export * from` recursively —
    // this is the key method that was missing before.
    const exportedDecls = entryFile.getExportedDeclarations()
  
    for (const [name, declarations] of exportedDecls) {
      if (seen.has(name)) continue
      seen.add(name)
  
      for (const decl of declarations) {
        const kind = decl.getKind()
  
        // ── Exported function declaration ──────────────────────────
        if (kind === SyntaxKind.FunctionDeclaration) {
          const fn = decl.asKindOrThrow(SyntaxKind.FunctionDeclaration)
          entries.push({
            name,
            module:      pkgName,
            description: getJsDoc(fn),
            params:      fn.getParameters().map(p => ({
              name:     p.getName(),
              type:     p.getType().getText(),
              optional: p.isOptional(),
            })),
            returnType:  fn.getReturnType().getText(),
          })
          break
        }
  
        // ── Exported variable (arrow fn / fn expression) ───────────
        if (kind === SyntaxKind.VariableDeclaration) {
          const varDecl = decl.asKindOrThrow(SyntaxKind.VariableDeclaration)
          const type    = varDecl.getType()
          const sigs    = type.getCallSignatures()
          if (!sigs.length) break  // not callable, skip
  
          const sig = sigs[0]
          entries.push({
            name,
            module:      pkgName,
            description: getJsDoc(varDecl),
            params:      sig.getParameters().map(p => ({
              name:     p.getName(),
              type:     p.getTypeAtLocation(varDecl).getText(),
              optional: p.isOptional(),
            })),
            returnType:  sig.getReturnType().getText(),
          })
          break
        }
  
        // ── Exported class (constructor signature) ─────────────────
        if (kind === SyntaxKind.ClassDeclaration) {
          const cls  = decl.asKindOrThrow(SyntaxKind.ClassDeclaration)
          const ctor = cls.getConstructors()[0]
          entries.push({
            name,
            module:      pkgName,
            description: getJsDoc(cls),
            params:      ctor
              ? ctor.getParameters().map(p => ({
                  name:     p.getName(),
                  type:     p.getType().getText(),
                  optional: p.isOptional(),
                }))
              : [],
            returnType: name,   // constructor returns the class type
          })
          break
        }
  
        // Types, interfaces, enums — not callable, skip silently
      }
    }
  
    return entries
  }
  
  function getJsDoc(node: any): string {
    try {
      return (node.getJsDocs?.() ?? [])
        .map((d: any) => d.getDescription())
        .join('\n')
        .trim()
    } catch {
      return ''
    }
  }
  
  // ── Run ────────────────────────────────────────────────────────────
  const all: Record<string, RawFnEntry[]> = {}
  
  for (const pkg of PACKAGES) {
    try {
      process.stdout.write(`Extracting ${pkg}... `)
      all[pkg] = extractPackage(pkg)
      console.log(`${all[pkg].length} entries`)
    } catch (err) {
      console.warn(`FAILED\n  ${err}`)
      all[pkg] = []
    }
  }
  
  mkdirSync('src/generated', { recursive: true })
  writeFileSync('src/generated/functions.raw.json', JSON.stringify(all, null, 2))
  console.log('\nWrote src/generated/functions.raw.json')