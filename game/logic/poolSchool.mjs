import {wake,beat,watch} from './divers.mjs'
import {imitate} from './wheel.mjs'
const command={B:'left',R:'right',Y:'jump',P:'back',G:'fit',O:'ring',W:'wait'}
export function school(g,ids,tape){
  const memory={},s=wake(g,ids)
  let conflict=0
  for(const k of tape){
    const bits=watch(s,g,[]).tests
    const key=Object.keys(bits).filter(b=>bits[b]&&b!=='yes').join(' ')
    if(memory[key]&&memory[key]!==command[k])conflict++
    memory[key]=command[k]
    beat(s,g,k)
  }
  return {strip:imitate(memory),conflict}
}
