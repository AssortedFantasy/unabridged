import { readdirSync } from 'node:fs'
const base = new URL('./game/', import.meta.url)
export const files = readdirSync(base).filter(k=>/^[\w-]+\.mjs$/.test(k)).sort()
// A half-written sibling shouldn't stop an author replaying an independent route.
// The complete suite and shipping build always fail on missing or broken modules.
// Let the caller classify parsed positionals. A worker count or test name
// passed as a separate argument must never relax whole-world validation.
const focused = new URL(import.meta.url).searchParams.has('focused')
const modules = await Promise.all(files.map(async k=>{
  try {
    const m = (await import(new URL(k,base))).default
    if (!m?.id) throw Error('Missing default adventure export')
    return m
  } catch(e) {
    if (!focused || k==='core.mjs' || process.argv.includes(k.slice(0,-4))) throw new Error(k+' — '+e.message,{cause:e})
    if (process.argv.includes('--trace')) console.warn('Skipped unfinished '+k)
  }
}))
export default modules.filter(Boolean)
