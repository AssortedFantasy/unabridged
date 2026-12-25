import {thresholds} from './places.mjs'
export const home='inn'
export const privateGroup='In a low voice'
export const door='Behind the door'
export const accepted=c=>c.past==='court'||['hand','house','oath'].includes(c.job)
export const singer=c=>c.past==='court'
export const skill=c=>['hand','house','oath'].includes(c.job)?c.job:'sing'
export const ears=['sing','hand','house','oath']
export const occupation=['Wedding singer','Surgeon’s mate','Keeper of open doors','Witness']
export const description={
  sing:'I have an old habit of hearing a promise before anybody has made it.',
  hand:'What I have done to the sick in the name of necessity! How eagerly I have gone back to sit at a bed!',
  house:'There’s a time in almost any love affair when the keeper of a key knows most about it.',
  oath:'I have always wanted to be asked to give evidence in some matter of the heart.'
}
export const lineAt=c=>thresholds[c.at]
export const country=c=>Object.hasOwn(thresholds,c.at)
export const activeRoles=c=>ears.filter(i=>i===c.job||(i==='sing'&&singer(c)))
const evensong=['At the edge of sleep','At the washing of hands','At another door','When I put my name to it']
const errand=[
  'Rest away from this place, or give a public performance.',
  'Gather bog mint, bind a wound, recover health or tend Luc.',
  'Work the oven, visit a household, or eat bread or fish.',
  'Record another deed, deliver a letter or buy ink.'
]
const wages=[
  ['vowLace','A little worn lace came with the message. It was the colour of my skin before I went into the sun.'],
  ['vowLint','A roll of soft lint for my bag. I could smell the rosemary in the folds.'],
  ['vowLatch','A little latch key wrapped in a leaf. I understood that there would always be a room for me.'],
  ['vowSeal','A wafer of wax impressed by a thumb. I knew it for a promise to tell the truth if ever I should need it.']
]
export function awaiting(f){
  if(!f.tie)return ''
  return thresholds[f.tie.from][0]+'. '+errand[f.tie.which]
}
const echo=(c,from,n)=>{
  const [id,end]=wages[n]
  c.give(id)
  c.log(evensong[n]+' · '+thresholds[from][0]+'\n\n'+thresholds[from][6]+'\n\n'+end)
}
const label=['Speak the old responses','Attend to the body','Find a little privacy','Stay to bear witness']
function ticket(c,n) {
  const f=c.f,p=c.at
  f.tie={from:p,which:n}
  f.visits[p]=[...(f.visits[p]||[]),n]
  f.menu=''
  c.log(thresholds[p][n+2]+'\n\n'+errand[n]+' You can let this memory go at any time.')
  c.xp(['heart','wild','guile','lore'][n])
}
export function beside(c,add) {
  const f=c.f,p=c.at,row=thresholds[p]
  if(!row)return
  if(f.menu==='visitor'){
    for(const k of activeRoles(c)){
      const n=ears.indexOf(k),used=f.visits[p]?.includes(n)
      add('see'+n,(used?'Remember · ':'')+label[n],{group:door,hours:used?0:1,hint:used?'Recall this encounter.':occupation[n]+'. '+errand[n],disabled:!used&&f.tie?'Finish or release the last memory.':''},()=>{
        if(!used)ticket(c,n)
        else c.log(row[1]+'\n\n'+row[2+n]+'\n\n'+(f.kept[p]?.includes(n)?row[6]:''))
      })
    }
    if(f.tie)release(c,add)
    return
  }
  const newVisit=activeRoles(c).some(k=>!f.visits[p]?.includes(ears.indexOf(k)))
  add('scene',newVisit?row[0]:'Think of this place again',{group:door,hours:0,hint:newVisit?'Lend a moment to somebody here.':row[0]},()=>{
    f.menu='visitor'
    c.log(row[1])
  })
  if(f.tie)release(c,add)
  if(f.kept[p]?.length&&(!f.returned[p]||f.returned[p]<=c.hour)){
    const n=ears.indexOf(skill(c))
    add('again','Call on an old acquaintance',{group:door,hours:2,hint:'An old kindness repaid. '+['Two coin and a twist of lace.','A dressing and a fresh herb.','Bread and a room key.','Wax and a horn of ink.'][n]+' Return here after three days.'},()=>{
      f.returned[p]=c.hour+72
      c.give(wages[n][0])
      c.give(['coin','herb','bread','ink'][n],n===0?2:1)
      c.log(row[6]+'\n\n'+[
        'Someone asked for the old words again. I had to remind myself that I make my living this way. I took the money.',
        'We talked on for an hour about the little illnesses of people I shall never see. I went off with my bag full.',
        'There was a place still warm from the person who left it, a loaf upon the plate and a key on a saucer by the door.',
        'A packet to take with me for the convenience of the next poor creature who must put a name to a thing.'
      ][n])
    })
  }
}
function release(c,add) {
  add('let','Let the memory go',{group:door,hours:0,hint:awaiting(c.f)+' You won’t hear how this turned out in this calling.'},()=>{
    c.f.tie=null
    c.log('Of that meeting I can say no more. It is possible to be of some service to a person and never know it.')
  })
}
export function remember(c,a,prev){
  const f=c.f,t=f.tie
  if(!t||a.id.startsWith('vow:see'))return
  const id=a.id
  const moved=Object.keys(c.state.marks).length>Object.keys(prev.marks).length
  const hit=[
    (id==='rest'&&c.at!==t.from)||id==='song:perform'||id==='stage:open',
    c.hp>prev.hp||id==='herb'||(c.job==='hand'&&id==='path:use')||id==='vow:attend',
    ['bake','eat:bread','eat:fish','vow:feed'].includes(id)||(c.job==='house'&&id==='path:use'),
    moved||id==='deliver'||id==='buy:ink'
  ][t.which]
  if(!hit)return
  f.tie=null
  echo(c,t.from,t.which)
  f.kept[t.from]=[...(f.kept[t.from]||[]),t.which]
  if(!f.first[t.which]) {
    f.first[t.which]=true
    c.mark(['lace','linen','doors','word'][t.which],['Wore a little of somebody else’s wedding','Heard from a patient in the country','Received a key wrapped in a leaf','Kept faith with a stranger'][t.which])
  }
}
export function tokens(c,add){
  const f=c.f
  if(c.has('vowLace'))add('veil','Sew lace into a collar',{group:'What I carried',cost:{vowLace:1},hint:'Voice and Speech +1 for a day. Another piece adds another day.'},()=>{
    f.voice=Math.max(f.voice||0,c.hour)+24
    c.log('A borrowed scrap at the base of my throat. My voice, to my astonishment, has taken on something of the authority it had on the morning I lost everything.')
  })
  if(c.has('vowLatch'))add('latch','Let myself into a spare room',{group:'What I carried',cost:{vowLatch:1},hours:2,hint:'Recover all health. Receive bread and oil.'},()=>{
    c.heal(c.maxHp)
    c.give('bread')
    c.give('oil')
    c.log('The key fits. It always will. In two hours I have eaten, slept and lain awake in a room whose owner I have never known. There’s a little oil left over in the lamp.')
  })
  if(c.has('vowLint'))add('bandage','Dress a wound in soft linen',{group:'What I carried',cost:{vowLint:1},hours:0,hint:'Restore 10 health. Guard +2 for eight hours.'},()=>{
    f.bound=Math.max(f.bound||0,c.hour)+8
    c.heal(10)
    c.log('I close the ends over each other. They receive me like a second skin. How swiftly I can forgive the world when I am a little easier!')
  })
  if(c.has('vowSeal'))add('break','Break a seal over a promise',{group:'What I carried',cost:{vowSeal:1},hours:0,hint:'Receive 5 '+['heart','wild','guile','lore'][ears.indexOf(skill(c))]+' XP on your next deed. No deadline.',disabled:f.swore?'One seal already broken.':''},()=>{
    f.swore=['heart','wild','guile','lore'][ears.indexOf(skill(c))]
    c.log('The next thing for which anybody chooses to remember me I do in the presence of the hand that left this print. Five '+f.swore+' experience on the next deed.')
  })
}
export function helped(c){
  if(!accepted(c))return
  const f=c.f,laced=f.voice>c.hour
  const loan=f.care==='lend'&&['summer','watch'].includes(f.chapter)
  if(laced||f.bound>c.hour||loan)return {speech:Number(laced),voice:Number(laced),guard:(f.bound>c.hour?2:0)-Number(loan)}
}
