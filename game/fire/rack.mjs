// One tracked, tradable piece per shape. Packing uses a normal shared
// inventory item. Its variable bonuses come from the numbered rack entry.
// Spending the item also spends its original. Unpacking leaves it on the rack.
import {active,summary,tag,patterns,selected,release,total} from './forge.mjs'

const slots={
  sword:['fireSabre','hand','sword blade weapon'],
  hammer:['fireSledge','tool','hammer tool'],
  plate:['fireCuirass','body','armor plate'],
  light:['fireLight','offhand','light lamp'],
  chain:['fireChain','back','chain rope'],
  bell:['fireBell','charm','bell instrument'],
}
const fitted=k=>slots[k][0]
export const travelItems=Object.fromEntries(Object.entries(slots).map(([k,[id,slot,tags]])=>[id,{
  name:'Stoke '+patterns[k][0].toLowerCase(),tags:'metal '+tags,slot,
  desc:'Your own work. Equip to use its forged qualities. Inspect on Nail Row. Spending it also spends the original.',
}]))
const tier=(x,b=4)=>Math.min(3,Math.floor(x/b))
function traits(p){
  const [e,g,v]=p.v
  switch(p.kind){
    case 'sword':return {blade:tier(e),might:tier(g,5),focus:tier(v,5)}
    case 'plate':return {guard:tier(g),vigor:2*tier(e),fire:tier(v)}
    case 'light':return {sight:tier(v),warmth:tier(e),lore:tier(g,6)}
    case 'chain':return {haul:tier(g),sail:tier(v),might:tier(e,6)}
    case 'bell':return {spirit:tier(v),speech:tier(g),heart:tier(e,6)}
    case 'hammer':return {craft:tier(g),dig:tier(e),focus:tier(v,6)}
  }
}
const describe=p=>Object.entries(traits(p)).filter(([,n])=>n).map(([k,n])=>'+'+n+' '+k).join(', ')||'No extra traits'
export function bonuses(c){
  if(!c.f?.packed) return
  let out
  for(const [k,id] of Object.entries(c.f.packed)){
    if(!c.wears(fitted(k))) continue
    const p=c.f.rack.find(a=>a.id===id)
    if(!p) continue
    out??={}
    for(const [trait,n] of Object.entries(traits(p))) out[trait]=(out[trait]||0)+n
  }
  return out
}
export const packed=(f,p)=>p&&(f.packed[p.kind]===p.id||p.id===f.worn)
export function tool(c,k){
  const f=c.f
  const p=f.worn?active(f):f.packed[k]&&c.wears(fitted(k))?f.rack.find(p=>p.id===f.packed[k]):null
  return p?.kind===k&&p.wear>0?p:null
}
export function carried(f){
  return f.rack.filter(p=>packed(f,p)).map(p=>tag(p)+' '+p.wear+'/'+p.max).join(', ')
}
export function pickPiece(c,add,group='Rack'){
  for(const p of c.f.rack) if(selected(c.f)!==p){
    add('select'+p.id,tag(p),{hours:0,group,hint:summary(p)+'. '+p.wear+'/'+p.max+' uses. '+describe(p)+'.'},()=>{
      c.f.sel=p.id
      c.log('You run your thumb over the mark on '+tag(p)+'.')
    })
  }
}
export function value(p){
  return Math.max(1,Math.floor(total(p.v)/3)+Number(p.pair.includes('fireSun'))*3+p.pair.filter(k=>k==='fireTide').length-2*p.cracks)
}
const gain=p=>1+Math.floor(p.v[0]/7)
const soak=p=>1+Math.floor(p.v[1]/4)
const power=p=>({
  sword:gain(p)+' coin and blade practice per bout or battle.',
  plate:'Absorb up to '+soak(p)+' more damage per nonlethal hit.',
  hammer:'Yield '+gain(p)+' extra units when gathering ore or wood, one extra when smelting iron or forging knives.',
  light:'Gain 3 extra air when entering the cut. Save an oil outside Stoke.',
  chain:'Save a rope outside Stoke.',
  bell:'Hear the iron at old sites. Each toll costs one use.',
})[p.kind]
export function rackScene(f){
  const p=selected(f)
  return 'Rack '+f.rack.length+'/8. '+(carried(f)?'Packed · '+carried(f)+'. Equip in Character.':'Pack a piece here and equip it in Character.')+
    (p?'\n\nSelected · '+summary(p)+'. '+(p.cracks?p.cracks+' cracks. ':'')+describe(p)+'. '+p.wear+'/'+p.max+' special uses. '+power(p):' Choose a pattern in Su’s smithy. Two measures of iron sand are enough to begin.')
}
export function rack(c,add){
  const f=c.f,p=selected(f)
  pickPiece(c,add)
  if(!p) return
  if(packed(f,p)) add('unpack','Unpack '+tag(p),{hours:0,group:'Tools',hint:'Unequip and return this piece to the rack.'},()=>{
    if(f.worn===p.id) f.worn=0
    else {
      c.take(fitted(p.kind))
      delete f.packed[p.kind]
    }
    c.log('You wrap the piece in felt and stow it on Nail Row.')
  })
  else add('pack','Pack '+tag(p),{group:'Tools',hours:0,hint:describe(p)+'. '+power(p)+' Equip in Character. Spending this item spends the original.',disabled:f.packed[p.kind]||f.worn?'Unpack the previous piece of this type first.':''},()=>{
    f.packed[p.kind]=p.id
    c.give(fitted(p.kind))
    c.log('Equip the piece in Character. '+describe(p)+'. '+power(p)+(p.kind==='bell'?' Try the green, the keep of Saint Orra, Copper Delve, the Lantern Sea and the Last Court.':''))
  })
  if(p.wear<p.max) add('repair','Service '+tag(p),{group:'Tools',cost:{ore:1},hint:'Restore all uses. Leaves the original qualities unchanged.'},()=>{
    p.wear=p.max
    c.log('You draw out the worn pin and replace it with a fresh one.')
  })
  if(packed(f,p)) return
  add('sell','Sell for '+value(p)+' coin',{group:'Dispose of '+tag(p),hint:'Sell immediately. The guilds pay more for commissions.'},()=>{
    release(f,p.id)
    c.give('coin',value(p))
    c.log('The rag man pays in small silver. He has a customer a week up the Orr who can make any iron fit an old plough.')
  })
  add('break','Recover the first ore',{group:'Dispose of '+tag(p),hint:'Destroy the piece. Recover one '+c.item(p.pair[0]).name+'.'},()=>{
    release(f,p.id)
    c.give(p.pair[0])
    c.log('You work the metal back and forth over a screen. Half goes into the catch pan, half into the public fire.')
  })
}

export function use(c,p){
  p.wear--
  if(!p.wear) c.log(tag(p)+' needs repair on Nail Row. Its traits still work.')
}
export function modify(c){
  const chain=tool(c,'chain'),light=tool(c,'light')
  if(!chain&&!light) return
  return a=>{
    if(a.id.startsWith('fire:')) return
    for(const [item,p] of [['rope',chain],['oil',light]]) if(p&&a.cost[item]>0){
      a.cost[item]--
      a.hint+=(a.hint?' ':'')+'Save one '+item+' with '+tag(p)+' ['+p.wear+' uses].'
    }
  }
}
const products={wood:'wood',ore:'ore',forge:'knife',smelt:'iron'}
export function after(c,a,prev){
  const f=c.f
  if(!f.worn&&!Object.keys(f.packed).length) return
  for(const [k,id] of Object.entries(f.packed)) if(!c.has(fitted(k))){
    delete f.packed[k]
    release(f,id)
    c.log('Your piece №'+id+' has left the rack.')
  }
  if(a.id.startsWith('fire:')) return
  for(const k of ['chain','light']){
    const p=tool(c,k)
    if(p&&a.hint.includes('with '+tag(p)+' [')) use(c,p)
  }
  // Putting away a vigor item can lower the health ceiling without a hit.
  const loss=Math.min(prev.hp,c.maxHp)-c.hp
  if(c.hp>0&&loss>0){
    const p=tool(c,'plate')
    if(p){
      const n=Math.min(soak(p),loss)
      c.heal(n)
      c.log('The cuirass takes '+n+' of the harm.')
      use(c,p)
    }
  }
  if(Object.hasOwn(products,a.id)){
    const p=tool(c,'hammer')
    if(p){
      const item=products[a.id], n=item==='ore'||item==='wood'?gain(p):1
      c.give(item,n)
      c.log('A stroke of the sledge yields '+n+' extra '+c.item(item).name.toLowerCase()+'.')
      use(c,p)
    }
  }
  if(a.id.startsWith('host:strike')||a.id.startsWith('lists:')&&a.hours>0&&prev.at==='listsRing'){
    const p=tool(c,'sword')
    if(p){
      c.give('coin',gain(p))
      c.xp('blade',1)
      c.log('Someone saw the sabre drawn. A runner brings you '+gain(p)+' coin for the right to trace the shape.')
      use(c,p)
    }
  }
}
const songs={
  green:[1,'Something in the drainage ditch answers. You pull out the half of a black horseshoe and hear, for a moment, every hammerstroke that went into it. At the very last stroke Su’s voice says “Mind his heels.”','ore'],
  ruin:[3,'The keep is full of nails. They all turn to face you. Down a long aisle of shining points you hear two lovers trying not to laugh. They are hiding from the levy man.','fireRose'],
  mine:[5,'The windlass spools out a long black thread. At the end, standing in the bucket with one hand on the rope, a small boy holds out a piece of blue iron. He is humming the tune of a song you only know the words of.','fireTide'],
  under:[7,'A fleet appears on the Lantern Sea. A hundred boats with iron keels, drawn backwards to the sound. A woman on the stern of the first one throws you a lump of ore and a kiss. She has your mother’s eyes.','fireSun'],
  court:[9,'The crowns begin to vibrate. In the long quiet after the note dies away, you hear the first king fingering a little brass counter. He is counting the people in Stoke. “One too many,” he says. “Somebody has got to stay down there.”','gem'],
}
export function rings(c,add){
  if(!Object.hasOwn(songs,c.at)||c.f.heard.includes(c.at)) return
  const p=tool(c,'bell')
  if(p?.kind!=='bell') return
  const [v,text,item]=songs[c.at]
  add('echo','Ring for the old iron',{group:'Stoke',hint:'Requires voice '+v+'. Spend one use. Heard '+c.f.heard.length+'/5.',disabled:p.v[2]<v?'This bell has voice '+p.v[2]+'.':''},()=>{
    c.log(text)
    c.f.heard.push(c.at)
    c.give(item,2)
    c.xp('lore',2)
    use(c,p)
    if(c.f.heard.length===5){
      c.mark('chorus','Heard the five voices of the old iron')
      c.give('fireClapper')
      c.f.unlocked.song=true
      c.log('Inside the bell you find a second clapper, egg-warm and beating. If you hold it in your mouth you can sing a note and its octave together. You can now quench metal in song.')
    }
  })
}
