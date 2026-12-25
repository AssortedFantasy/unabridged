// Opt-in equipment. A piece is durable property of the rack. It is never
// implicitly sold, recycled or pledged as collateral.
import {active,summary,tag,patterns,selected,release,total} from './forge.mjs'

export function pickPiece(c,add,group='Rack'){
  for(const p of c.f.rack) if(selected(c.f)!==p){
    add('select'+p.id,tag(p),{hours:0,group,hint:summary(p)+'. '+p.wear+'/'+p.max+' uses.'},()=>{
      c.f.sel=p.id
      c.log('You hang '+tag(p)+' at the front of the rack.')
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
  plate:'Absorb up to '+soak(p)+' damage per nonlethal hit.',
  hammer:'Yield '+gain(p)+' extra units when gathering ore or wood, one extra when smelting iron or forging knives.',
  light:'Gain 3 extra air when entering the cut. Save an oil outside Stoke.',
  chain:'Save a rope outside Stoke.',
  bell:'Hear the iron at old sites. Each toll costs one use.',
})[p.kind]
export function rackScene(f){
  const p=selected(f),w=active(f)
  return 'Rack '+f.rack.length+'/8. '+(w?'Equipped · '+tag(w)+' · '+w.wear+'/'+w.max+'.':'No gear equipped.')+
    (p?'\n\nSelected · '+summary(p)+'. '+p.wear+'/'+p.max+' uses. '+(p.cracks?p.cracks+' cracks. ':'')+power(p):' Choose a pattern in Su’s smithy. Two measures of iron sand are enough to begin.')
}
export function rack(c,add){
  const f=c.f,p=selected(f),w=active(f)
  pickPiece(c,add)
  if(!p) return
  if(w) add('unequip','Put away '+tag(w),{hours:0,group:'Tools'},()=>{
    f.worn=0
    c.log('You wrap the piece in felt and stow it on Nail Row.')
  })
  if(p!==w) add('equip','Equip '+tag(p),{group:'Tools',hours:0,hint:patterns[p.kind][2]+' '+power(p)+' Replaces the equipped piece. Repair with one ore.',disabled:p.wear?'':'Repair the piece first.'},()=>{
    f.worn=p.id
    c.log('You fit '+tag(p)+'. '+power(p)+(p.kind==='bell'?' Try the green, the keep of Saint Orra, Copper Delve, the Lantern Sea and the Last Court.':''))
  })
  if(p.wear<p.max) add('repair','Service '+tag(p),{group:'Tools',cost:{ore:1},hint:'Restore all uses. Leaves the original qualities unchanged.'},()=>{
    p.wear=p.max
    c.log('You draw out the worn pin and replace it with a fresh one.')
  })
  if(p===w) return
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
  if(!p.wear){
    c.f.worn=0
    c.log(tag(p)+' needs repair. You put it away until you can visit Nail Row.')
  }
}
export function modify(c){
  if(!c.f.worn) return
  const p=active(c.f)
  const item=p?.kind==='chain'?'rope':p?.kind==='light'?'oil':''
  if(!item) return
  return a=>{
    if(!a.id.startsWith('fire:')&&a.cost[item]>0){
      a.cost[item]--
      a.hint+=(a.hint?' ':'')+'Save one '+item+' with '+tag(p)+' ['+p.wear+' uses].'
    }
  }
}
const products={wood:'wood',ore:'ore',forge:'knife',smelt:'iron'}
export function after(c,a,prev){
  if(!c.f.worn||a.id.startsWith('fire:')) return
  const p=active(c.f)
  if(!p) return
  if(['chain','light'].includes(p.kind)&&a.hint.includes('with '+tag(p)+' [')){use(c,p);return}
  if(p.kind==='plate'&&c.hp>0&&c.hp<prev.hp){
    const n=Math.min(soak(p),prev.hp-c.hp)
    c.heal(n)
    c.log('The cuirass takes '+n+' of the harm.')
    use(c,p)
  }
  if(p.kind==='hammer'&&Object.hasOwn(products,a.id)){
    const item=products[a.id], n=item==='ore'||item==='wood'?gain(p):1
    c.give(item,n)
    c.log('A stroke of the sledge yields '+n+' extra '+c.item(item).name.toLowerCase()+'.')
    use(c,p)
  }
  if(p.kind==='sword'&&(a.id.startsWith('host:strike')||a.id.startsWith('lists:')&&a.hours>0&&prev.at==='listsRing')){
    c.give('coin',gain(p))
    c.xp('blade',1)
    c.log('Someone saw the sabre drawn. A runner brings you '+gain(p)+' coin for the right to trace the shape.')
    use(c,p)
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
  const p=active(c.f)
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
