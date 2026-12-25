import { readdirSync } from 'node:fs'
const base = new URL('./game/', import.meta.url)
export const files = readdirSync(base).filter(k=>/^[\w-]+\.mjs$/.test(k)).sort()
// A half-written sibling shouldn't stop an author replaying an independent route.
// The complete suite and shipping build always fail on missing or broken modules.
const focused = process.argv[1]?.endsWith('check.mjs') && process.argv.slice(2).some(k=>/^\w[\w-]*$/.test(k) || k==='--explore')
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
