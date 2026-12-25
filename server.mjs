import { createServer } from 'node:http'
import { readFileSync, readdirSync, realpathSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { articles } from './wiki.mjs'

const root = realpathSync(import.meta.dirname) + sep
function localPath(name) {
  if (/[\\:\0]/.test(name) || name.split('/').some(k => !k || k.startsWith('.'))) throw Error(name)
  const path = realpathSync(resolve(root, name))
  if (!path.startsWith(root)) throw Error(name)
  return path
}

// Mirror world.mjs's discovery and order without shipping its Node imports.
function browserWorld() {
  const files = readdirSync(localPath('game')).filter(k => /^[\w-]+\.mjs$/.test(k)).sort()
  return files.map((file, i) => `import m${i} from './game/${file}'\n`).join('') +
    `export const files = ${JSON.stringify(files)}\nexport default [${files.map((_, i) => 'm' + i)}]\n`
}

export function source(name) {
  if (name === 'world.mjs') return browserWorld()
  if (name === 'articles.mjs') return 'export default '+JSON.stringify(articles())
  if (name !== 'index.html' && name !== 'style.css' && !name.endsWith('.mjs')) throw Error(name)
  return readFileSync(localPath(name), 'utf8')
}

if (import.meta.main) {
  const server = createServer((req, res) => {
    try {
      const [host] = (req.headers.host ?? '').split(':')
      if (!['localhost', '127.0.0.1'].includes(host) || !req.url.startsWith('/')) throw Error()
      const name = decodeURIComponent(req.url.split('?')[0].slice(1)) || 'index.html'
      const body = source(name)
      const type = name === 'index.html' ? 'html' : name === 'style.css' ? 'css' : 'javascript'
      res.writeHead(200, { 'Content-Type': 'text/' + type + '; charset=utf-8', 'Cache-Control': 'no-store' })
      res.end(body)
    } catch {
      res.writeHead(404).end('Not found')
    }
  })
  server.listen(Number(process.argv[2] ?? 8080), '127.0.0.1', () => {
    console.log('Unabridged at http://127.0.0.1:' + server.address().port)
  })
}
