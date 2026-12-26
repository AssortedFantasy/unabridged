// Retain one snapshot of the wolf, so an heir can go hunting with a parent's
// old gifts. Replacing the snapshot moves the sleeper back to the mill.
import {home,traits} from './litter.mjs'
const gifts={ear:['sight',2],jaw:['might',3],soft:['stealth',2],throat:['speech',2],shoe:['speed',2],lungs:['haul',3]}
export function inviteWolf(c,add){
  const f=c.f,w=c.state.flags.pack
  if(!w||!c.done('pack:country')||!c.done('familiars:mouse')||f.rider==='wolf')return
  const abilities={wild:2}
  for(const k of w.gifts)if(gifts[k]){
    const [t,n]=gifts[k];abilities[t]=n
  }
  const old=f.pack.wolf
  if(old&&old.generation===w.generation&&JSON.stringify(old.abilities)===JSON.stringify(abilities))return
  add('wolf','Bring '+w.name+' through the wall',{group:'A wolf in the daylight',hint:traits(abilities)+'. Keep this generation’s gifts in a fifth body. '+(old?'Replace '+old.name+' and return the wolf to the mill.':'Hunt in daylight at the old landmarks and the Survey stations.')},()=>{
    f.pack.wolf={name:w.name,at:home,abilities,gifts:[...w.gifts],generation:w.generation,stock:2,mem:{},asleep:c.hour}
    c.mark('wolf','Gave a wolf a life on both sides of the wall')
    c.log('You stand on one side of the wall and whistle. It is a curious business, waiting for yourself to come. Then the grey coat is over and the whole untidy weight of it goes against your knees.')
  })
}
export function wolfMagic(c,add){
  const w=c.state.flags.pack,b=w?.calf,p=c.f.pack.wolf
  if(!b)return
  const at=b.port
  if(at!==c.at)add('scent','Follow '+b.name+' to '+c.place(at).name,{group:'The country’s scent',hint:'Travel to your calf’s landing place for one breath.',disabled:p.stock?'':'Share a loaf or sleep.'},()=>{
    p.stock--;c.move(at);c.log('One slow deep intake of breath. Every other smell in the world falls away.')
  })
  if(c.has('packMeat'))add('bury','Dig for the old pack',{hours:1,group:'The country’s scent',hint:'Share one cached meat. Heal 5 and refill breath.',cost:{packMeat:1}},()=>{
    p.stock=2;c.heal(5);c.log('Cold, marbled with fat, just the way you left it. You lick the last of the earth out of your whiskers.')
  })
}
