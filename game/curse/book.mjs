import {species,order} from './cases.mjs'
import {gloss} from './kin.mjs'
import {unstake} from './loose.mjs'
const book='curseBook'
const samples=['bread','wood','salt','ore','fish','oil','herb','cloth','iron','ink','rope']
const delta=(c,prev,id)=>c.count(id)-(prev.bag[id]||0)
const skills=['heart','wild','guile','craft','lore','blade']
const conditions={
  road:['take a road','An ordinary Travel road.',(c,a)=>a.id.startsWith('go:')],
  gain:['earn a coin','Finish with more coin.',(c,a,p)=>delta(c,p,'coin')>0],
  pay:['pay a coin','Finish with less coin.',(c,a,p)=>delta(c,p,'coin')<0],
  rest:['rest','Use Rest.',(c,a)=>a.id==='rest'],
  blood:['bleed','Take damage, including in battle.',(c,a,p)=>c.injury(p)>0],
  learn:['learn','Earn experience in any skill.',(c,a,p)=>skills.some(k=>c.state.xp[k]>p.xp[k])],
  stock:['lay in supplies','Gain bread, wood, salt, ore, fish, oil, herb, cloth, iron, ink or rope.',(c,a,p)=>samples.some(k=>delta(c,p,k)>0)],
  dark:['cross midnight','Step into a new day.',(c,a,p)=>Math.floor(p.hour/24)<Math.floor(c.hour/24)],
  fire:['answer Amar','Any action of Every Fire Is Amar. Includes strokes in battle.',(c,a)=>a.module==='wrath']
}
const names=Object.keys(conditions)
export const gifts={
  dog:{traits:{wild:1,sight:2},prize:'At two or more teeth the Dog can die in your place. Let go for a cake of black wax.',win(c){
    c.give('curseWax');c.log('At the bottom of your boot, a warm black cake of wax. Use it at the rookery.')
  }},
  hare:{traits:{guile:1,speed:2},prize:'Copy the last supply acquired under the spell, one per tooth. Bread if none.',win(c,n){
    const id=c.f.copy||'bread'
    c.give(id,n);c.log('You reach into a warm burrow in your pocket and pull out '+c.item(id).name+' ×'+n+'.')
  }},
  eel:{traits:{heart:1,sail:2},prize:'Heal 6 per tooth and land two fish.',win(c,n){
    c.give('fish',2);c.heal(n*6);c.log('The Eel lies cold against the sore places. In its mouth are two fish.')
  }},
  goat:{traits:{craft:1,haul:2},prize:'The Goat squares the number of teeth and pays that many coin.',win(c,n){
    c.give('coin',n*n);c.log('The Goat stamps. '+n*n+' coin ring on the stones.')
  }},
  bell:{traits:{lore:1,guard:1},prize:'Keep +2 Spirit and +2 Focus for 8 hours per tooth, even with the book off.',win(c,n){
    c.f.ring=c.hour+8*n;c.log('A second sound inside the sound of the Bell. +2 Spirit and +2 Focus for '+8*n+' hours.')
  }},
  rook:{traits:{blade:1,stealth:2},prize:'Teach your least practised skill, 1 experience per tooth.',win(c,n){
    const id=skills.reduce((a,b)=>c.state.xp[a]<=c.state.xp[b]?a:b)
    c.xp(id,n);c.log('A sideways step. A wink. You learn '+n+' '+id+' from a bird.')
  }}
}
const strength=t=>Object.entries(t).map(([k,n])=>'+'+n+' '+k).join(', ')
export function phrase(q){
  return 'When I '+conditions[q.when][0]+', let the '+species[q.kind].name+' bite me until I '+conditions[q.until][0]+'.'
}
const active=c=>c.f.twins==='veil'&&c.f.vow&&c.wears('curseFace')?{kind:c.f.vow.kind,when:c.f.vow.until,until:c.f.vow.when}:c.f.vow
export function line(c){
  const f=c.f,q=active(c)
  if(!q)return ''
  const power=f.broken?'Torn.':f.power===4?'Four teeth. Release returns the relic. A bite loses it.':f.power+'/3 teeth.'
  return phrase(q)+' '+power+(c.wears(book)?'':' Asleep until you wear the red book.')+(f.paid===c.day?c.wears('curseShoe')&&f.extra!==c.day?' Second gift available.':' Gift spent today.':'')+gloss(f)
}
export function library(c){
  const f=c.f,q=f.draft
  if(q){
    if(!q.kind)return 'Which curse do you want under your skin? Bonus per tooth. Each curse gives its parting gift once per day, shared across the book.'
    if(!q.when)return 'Each time you do this the '+species[q.kind].name+' bites deeper. Even the first tooth gives '+strength(gifts[q.kind].traits)+'. At the fourth it breaks loose.'
    return 'When I '+conditions[q.when][0]+', let the '+species[q.kind].name+' bite me until I …\n\nThis event ends the spell’s power, gives its gift if due and resets it for the next bite. It wins ties with the opening word. Writing a line erases any stored teeth.'
  }
  if(f.vow)return line(c)+'\n\nPer tooth · '+strength(gifts[f.vow.kind].traits)+'. '+gifts[f.vow.kind].prize+(f.power===4?' Erasing or replacing the line returns your relic without a gift.':f.twins==='fell'&&!f.loosen?' Your sister catches the fourth tooth.':' The fourth tooth snaps the spell. Mend it here or follow the fugitive.')
  return 'The book opens on its own. A figure with your mouth and a dog’s body is chasing its tail among the capitals. Write a sentence and wear the book on your back to wake it. Remove it at any time to pause the curse.'
}
export function write(c,add){
  const f=c.f,q=f.draft
  const zero={hours:0,group:'The red book'}
  if(f.broken){
    add('patch','Repair the torn leaf',{hint:'Recover the line at zero teeth.'},()=>{
      f.broken='';c.log('Mother Dight lets you use the good glue. A faint snore comes up from the red pages.')
    })
    return
  }
  if(!q){
    if(f.twins==='fell')add('window',f.loosen?'Close the window':'Leave a window open',{...zero,hint:f.loosen?'Your sister catches the fourth tooth again.':'Allow a fourth tooth to break the line for a field hunt.'},()=>{
      f.loosen=!f.loosen
      c.log(f.loosen?'The next runaway will have a way out.':'She plants herself between the book and the window.')
    })
    add('write',f.vow?'Rewrite the curse':'Put a curse on yourself',{...zero,hint:'Choose the creature, the bite and the release.'},()=>{
      f.draft={};c.log('You prick your finger with the pen.')
    })
    if(f.vow)add('erase','Wash out the line',{...zero,hint:'Cancel all stored teeth and effects of the line.'},()=>{
      unstake(c)
      f.vow=null;f.power=0;f.copy='';f.mate='';c.log('In a bath of cold milk the words dissolve.')
    })
    if(!c.has(book))add('bind','Rebind the red book',{cost:{cloth:1}},()=>{c.give(book);c.log('The old words come crawling back on their knees.')})
    return
  }
  if(!q.kind){
    for(const k of order)if(f.results[k]){
      const g=gifts[k]
      add('form'+k,species[k].name,{...zero,hint:strength(g.traits)+'. '+g.prize},()=>{
        q.kind=k;c.log('The '+species[k].name+' settles into the binding.')
      })
    }
  }else{
    const start=!q.when
    for(const k of names)if(k!==q.when&&(k!=='fire'||c.done('wrath:gate'))){
      const [name,hint]=conditions[k]
      add((start?'when':'until')+k,(start?'When I ':'Until I ')+name,{hours:0,group:start?'Take a tooth':'Write and seal',hint},()=>{
        if(start){q.when=k;c.log('“When I '+name+' …” The page puckers.')}
        else {
          unstake(c)
          f.vow={...q,until:k};f.draft=null;f.power=0;f.copy='';f.mate=''
          c.log(phrase(f.vow)+' Wear the red book to make it true. One gift per day across all lines. Take the book off to freeze the line.')
          c.mark('word','Set a curse on your own head')
        }
      })
    }
  }
  add('cancel','Discard the draft',zero,()=>{f.draft=null;c.log('You lick the cut clean.')})
}
export function bonuses(c){
  const f=c.f
  if(!f.power&&f.ring<=c.hour)return
  const out=f.ring>c.hour?{spirit:2,focus:2}:{}
  if(f.power&&f.vow&&c.wears(book))for(const [k,n] of Object.entries(gifts[f.vow.kind].traits))out[k]=n*f.power
  if(f.power&&f.mate&&c.wears(book))for(const [k,n] of Object.entries(gifts[f.mate].traits))out[k]=Math.ceil(n*f.power/2)
  return out
}
// An actual action must begin and end with the red book worn. A change of
// outfit cannot by itself be a trigger. No automatic payment or travel.
export function after(c,a,p){
  const f=c.f,q=active(c)
  if(!q||f.broken||p.gear.back!==book||!c.wears(book)||a.module==='curse')return
  const g=gifts[q.kind],who=species[q.kind].name
  const rescue=q.kind==='dog'&&c.hp===0&&f.power>=2
  if(rescue){
    unstake(c)
    c.heal(f.power*4);f.power=0;f.copy=''
    c.mark('nine','The Dog took your place')
    c.log('A long whine. Out at the edge of the light a dog rolls over in the snow. You come to on your feet. The Dog has spent all its teeth.')
    return
  }
  if(c.hp<=0)return
  const tick=conditions[q.when][2](c,a,p)
  if((q.kind==='hare'||f.mate==='hare')&&(tick||f.power))f.copy=samples.find(k=>delta(c,p,k)>0)||f.copy
  if(conditions[q.until][2](c,a,p)){
    if(f.power){
      const extra=f.paid===c.day&&c.wears('curseShoe')&&f.extra!==c.day
      const paying=f.paid!==c.day||extra
      c.log('The '+who+' lets go.'+(paying?'':' No more gifts today.'))
      if(paying){
        if(extra)f.extra=c.day
        f.paid=c.day;g.win(c,c.wears('curseHem')?Math.max(3,f.power):f.power)
        if(f.mate&&f.twins==='under'&&f.power>=3)gifts[f.mate].win(c,f.power)
      }
      unstake(c)
      if(f.power>=3&&!f.proved[q.kind]){
        f.proved[q.kind]=true;c.give('curseIvory')
        c.log('You have brought the '+who+' to the very edge and back. A hard tooth falls into your hand.')
      }
      f.power=0
    }
    f.copy=''
  }else if(tick){
    if(f.power===4){
      f.power=0;f.broken=q.kind;f.copy=''
      c.log('You feel the fifth tooth strike the relic. The page tears and the '+who+' runs off with it. Follow the trail in your journal to win it back.')
      return
    }
    if(f.power===3){
      if(f.twins==='fell'&&!f.loosen){
        f.power=0;f.copy='';c.log('The fourth tooth rolls away. A hand comes out of the paper and picks it up. Your sister has saved the line.');return
      }
      f.power=0;f.broken=q.kind;f.copy=''
      c.log('The '+who+' leaps clean out of the book. Your journal shows where to follow. Or mend the tear at the Red Lectern near Stillwater.')
    }else{
      f.power++
      c.log('The '+who+' bites. '+f.power+'/3. Let go when you '+conditions[q.until][0]+'.')
    }
  }
}
