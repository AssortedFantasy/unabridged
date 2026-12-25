// A slot contains engine save strings. The newest is the current position.
// Replace a slot in one rename so a crash can't split history from the game.
import { readFileSync, mkdirSync, readdirSync, renameSync, writeFileSync } from 'node:fs'
import { gzipSync, gunzipSync } from 'node:zlib'
import { randomUUID } from 'node:crypto'

const root = new URL('../.unabridged/', import.meta.url)
export function slotName(name) {
  if (!/^[a-z0-9][a-z0-9_-]{0,47}$/i.test(name || '')) throw Error('Use a slot name of 1–48 letters, digits, underscores or hyphens.')
  return name.toLowerCase()
}
function file(name) { return new URL('play-' + slotName(name) + '.sav', root) }
export function slots() {
  try {
    return readdirSync(root).flatMap(n => n.match(/^play-([a-z0-9_-]+)\.sav$/)?.[1] || []).sort()
  } catch (error) {
    if (error.code === 'ENOENT') return []
    throw Error('Cannot list the CLI save folder.')
  }
}
function bytes(name) {
  try { return readFileSync(file(name)) }
  catch (e) {
    if (e.code === 'ENOENT') return null
    throw Error('Cannot read slot ' + name + '.')
  }
}
function replace(name, buffer, expected) {
  const current = bytes(name)
  if (current ? !expected?.equals(current) : !!expected) {
    throw Error('Slot changed in another session. Reopen it before playing.')
  }
  const temp = new URL('pending-' + randomUUID(), root)
  try {
    mkdirSync(root, { recursive: true })
    writeFileSync(temp, buffer, { flag: 'wx', mode: 0o600 })
    renameSync(temp, file(name))
  } catch {
    throw Error('Could not write slot ' + name + '. Check that .unabridged is writable.')
  }
}
function decode(buffer, name) {
  try {
    const history = JSON.parse(gunzipSync(buffer))
    if (!Array.isArray(history) || !history.length || !history.every(v => typeof v === 'string')) throw Error()
    return history
  } catch {
    throw Error('Cannot open slot ' + name + '. It was left untouched. Choose another with --slot.')
  }
}
export function openSlot(game, name) {
  name = slotName(name)
  let source = bytes(name)
  let history = source ? decode(source, name) : []
  function restored(raw) {
    try {
      const state = game.load(raw)
      game.view(state)
      return state
    } catch {
      throw Error('This save could not be opened with the current game. No changes made.')
    }
  }
  function persist(next) {
    const buffer = gzipSync(JSON.stringify(next), {level:1})
    replace(name, buffer, source)
    source = buffer
    history = next
  }
  let state = history.length ? restored(history.at(-1)) : game.fresh(crypto.getRandomValues(new Uint32Array(1))[0])
  if (!source) {
    game.view(state)
    persist([game.save(state)])
  }
  return {
    name,
    get state() { return state },
    get depth() { return history.length - 1 },
    // Save after each command, including a completed prefix of a stopped batch.
    commit(next, steps) {
      if (steps.length) {
        persist(history.concat(steps).slice(-41))
        state = next
      }
    },
    undo(n) {
      if (!Number.isSafeInteger(n) || n < 1 || n >= history.length)
        throw Error('Undo available for ' + (history.length-1) + ' previous moves.')
      const next = history.slice(0,-n)
      const old = restored(next.at(-1))
      persist(next)
      state = old
    },
    copy(target, overwrite) {
      target = slotName(target)
      if (target === name) return
      const current = bytes(target)
      if (current && !overwrite) throw Error('Slot ' + target + ' already exists. Use another name or --replace.')
      replace(target, gzipSync(JSON.stringify([game.save(state)])), current)
    },
    load(target) {
      target = slotName(target)
      if (target === name) return
      const data = bytes(target)
      if (!data) throw Error('No saved slot named ' + target + '.')
      const old = restored(decode(data,target).at(-1))
      this.commit(old,[game.save(old)])
    }
  }
}
