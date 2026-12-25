import { writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import vm from 'node:vm'
import { source } from './server.mjs'

// Ask Node's module parser which imports are real, without running the game.
if (!vm.SourceTextModule) {
  execFileSync(process.execPath, ['--experimental-vm-modules', '--disable-warning=ExperimentalWarning',
    import.meta.filename], { stdio: 'inherit' })
  process.exit(0)
}

const imports = {}
const graph = new Map()
function visit(name) {
  if (graph.has(name)) return graph.get(name)
  const code = source(name)
  const mod = new vm.SourceTextModule(code, { identifier: name })
  graph.set(name, mod)
  const paths = new Set(mod.dependencySpecifiers)

  // Data URLs have no relative base. Give each module a stable import-map key
  // so shared dependencies and cycles keep their identities. Probe candidate
  // strings to leave lookalikes in dialogue, tests and comments untouched.
  const rewritten = paths.size ? code.replace(/(['"])(\.\.?\/[^'"\r\n]*?\.mjs)\1/g,
    (literal, quote, path, at) => {
      if (!paths.has(path)) return literal
      const key = '@game/' + resolveModule(path, name)
      const replacement = JSON.stringify(key)
      const trial = code.slice(0, at) + replacement + code.slice(at + literal.length)
      try {
        if (new vm.SourceTextModule(trial).dependencySpecifiers.includes(key)) return replacement
      } catch { /* A string in a comment, regex or another string. */ }
      return literal
    }) : code
  const unresolved = new vm.SourceTextModule(rewritten).dependencySpecifiers.filter(k => !k.startsWith('@game/'))
  if (unresolved.length) throw Error(`${name}: use relative .mjs imports for ${unresolved}`)
  const body = rewritten + '\n//# sourceURL=' + encodeURI(name) + '\n'
  imports['@game/' + name] = 'data:text/javascript;base64,' + Buffer.from(body).toString('base64')
  return mod
}

function resolveModule(path, from) {
  if (!/^\.\.?\//.test(path) || !path.endsWith('.mjs')) throw Error(`${from}: unsupported import ${path}`)
  const url = new URL(path, new URL(encodeURI(from), 'file:///'))
  return decodeURIComponent(url.pathname.slice(1))
}

await visit('app.mjs').link((path, parent) => visit(resolveModule(path, parent.identifier)))

const css = /<link\b[^>]*\bhref=["'](?:\.\/)?style\.css["'][^>]*>/i
const js = /<script\b[^>]*\bsrc=["'](?:\.\/)?app\.mjs["'][^>]*>\s*<\/script>/i
const template = source('index.html')
if (!css.test(template) || !js.test(template)) throw Error('Expected style.css and app.mjs in index.html')
const map = JSON.stringify({ imports }).replaceAll('<', '\\u003c')
const html = template
  .replace(css, () => `<style>${source('style.css')}</style>`)
  .replace(js, () => `<script type="importmap">${map}</script>\n<script type="module">import '@game/app.mjs'</script>`)
writeFileSync(new URL('Unabridged.html', import.meta.url), html)
console.log(`Unabridged.html (${graph.size} modules, ${Math.ceil(Buffer.byteLength(html) / 1024)} KiB)`)
