/*
 * The six chapters of the Division. A rule returns a signed number. The
 * preview sees only facts available before payment. Observances marked late
 * use the net change over a whole turn, including any background events.
 * None of these touch other flags. Only common market buys can cost less.
 */
export const gods = {
  night: {
    name:'Ula Underwater', site:'shTide', part:'eye', skill:'wild', offering:'oil',
    sect:'The Night Fishers', sign:'a black egg in a cup of rain',
    vow:'Begin an outside task lasting at least an hour from 19 to 04 (+1). Avoid 10 to 14 (heresy). Roads count. Rest and Wait never count.',
    gift:'Raise a night catch by daylight or set a light that pays oil and salt at dawn.',
    hymn:'I put my eye upon the water. / It was still looking when I left.',
    myth:'When they carried out the City Boy on a bier of doors, a little of the sky was caught in each of his eyes. A diver stole the left one to sell as a jewel in the kingdom below. Down among the lamps in the king’s orchard it opened. That was the first night on earth. The right one had closed forever.\n\nThe diver is still alive. Every evening when his shadow grows long he tries to drag that eye back up by the nerve.',
    quest:'A wreck burns upside down over the quay. Steer its light from the shore.',
    salutation:'Something swims across the inside of your eyelids.',
    relic:'shLens', relicName:'The diver’s eye', desc:'An air bubble you can hold in a hand. Ula’s dawn lamp also produces a gem.',
  },
  wing: {
    name:'The Kite in the Door', site:'shMews', part:'sinews', skill:'guile', offering:'rope',
    sect:'The Good Errand', sign:'a foot with the toes spread',
    vow:'Take three ordinary roads in a row to places outside your last five footprints (+2 per trio). Other turns can intervene. Step back to your preceding print and incur heresy. Each revisit breaks the trio.',
    gift:'Send a runner for supplies or make a string of ordinary roads cost no time.',
    hymn:'What is the measure of a tendon? / From the latch to the road / from the road to the sea / from the sea to the latch.',
    myth:'The undertakers cut his heel cords so his knees would lie flat. A kite took one. Its mate took the other. When the master called up to them, the cords came taut and the whole procession rose, sweating and swearing, right over the roofs. The poor clutched at the feet of the rich and the rich, who could see further from there, began desperately to issue invitations.\n\nOur priests hold that this was the only moment of universal hospitality. They practice for another.',
    quest:'Plot a migration for the birds who live below the roads.',
    salutation:'A warm little gust catches you in the small of the back.',
    relic:'shKnot', relicName:'A red reef knot', desc:'The kites work this with their feet. Each flight prayer covers two more roads.',
  },
  coal: {
    name:'Aunt of Sparks', site:'shKiln', part:'teeth', skill:'craft', offering:'ore',
    sect:'The Jaw Guild', sign:'a red palm with seven fingers',
    vow:'Pay materials in a posted cost outside the shrine (+1 per kind spent after sparks, up to 3). Paying coin in that same cost or any other incurs heresy instead.',
    gift:'Fire raw goods into wares anywhere or bank sparks to reclaim the next common materials spent.',
    hymn:'Little bricks of hungry bone / hold the fire we fed you.',
    myth:'There were thirty-one teeth in the mouth of the City Boy. His aunt took them home in the hem of her skirt. Her hands were busy, for she was carrying the murderer too, a little creature that lived under her thumbnail. It had caused him to die by telling him he would.\n\nShe set the teeth out like camp stools round her fire. When they were hot she bit the nail off at the quick, and pressed the thing against them. The aunt and the teeth are one god now. We cremated our dead for centuries before it occurred to someone to ask about the murderer.',
    quest:'Deliver a danger to the guild or prove it can be held in common.',
    salutation:'Your back teeth come together neatly for the first time.',
    relic:'shMolar', relicName:'A tooth with a vent', desc:'A steady yellow flame the length of a fingernail. Each prayer at the portable kiln yields twice as much.',
  },
  ox: {
    name:'Old Carry', site:'shYoke', part:'back', skill:'blade', offering:'wood',
    sect:'The Step Brothers', sign:'a white ox kneeling on the moon',
    late:true,
    vow:'Lose health in an outside action (+1 per point up to 3) or shoulder weight here. Lowering your health limit does not count. Rest at full health and incur heresy.',
    gift:'Bind wounds instantly, brace for danger or bear a neighbour’s pain.',
    hymn:'Four men took the bier / four hundred took the pall / the thing under them / took them all.',
    myth:'He was called the City Boy because a city, by long habit and a series of very small encroachments, had been built on his back. He had been forbidden to roll over in sleep. At his death there arose a question of property. The people at the edges, who had the longest drop, advocated caution. At the spine they had already begun to dig.\n\nAn ox came up quite privately and took the weight while they were voting. Most people up there still think they live upon a boy.',
    quest:'Take the ox’s place under the crowded districts of Riding.',
    salutation:'You feel an elbow slip under yours, as on a bad stair.',
    relic:'shBell', relicName:'The ox’s bell', desc:'Cast hollow, with room for a seedling inside. Strengthens Old Carry’s brace by four health.',
  },
  ear: {
    name:'Nimm, the Tenant', site:'shShell', part:'ear', skill:'lore', offering:'ink',
    sect:'The Lodgers', sign:'a spiral of beds made up for guests',
    late:true,
    vow:'Gain experience in an outside turn. A new leading skill in the current verse gives 1 devotion, a third completes the verse for 3 instead. Repeat before the third and incur heresy, starting over with that skill. Most points leads, ties go to the first skill on the sheet.',
    gift:'Tutor yourself in the skills of your latest verse or call in a specialist for your next lesson.',
    hymn:'Do not knock. The door is of skin. / Speak a little and come right in.',
    myth:'In the whorls of his ear lived a lodger named Nimm, rent paid in advance. At the inquest she said she had heard the murderer quite plainly but could no longer remember what it said. The coroner opened her mouth and there it was, word for word, written on the roof. It was in her own hand.\n\nThe left ear was buried separately in a field of flax. When you put on a linen shirt all the sounds of the room are briefly shut out. That stillness is Nimm looking you over.',
    quest:'Hear three witnesses to a murder in the crowded ear.',
    salutation:'You hear the sleeves of your shirt rubbing against your ribs.',
    relic:'shReed', relicName:'An ear trumpet of flax', desc:'The Tenant can teach any subject through this tube, even outside the last verse.',
  },
  coin: {
    name:'Dowry', site:'shScale', part:'blood', skill:'heart', offering:'cloth',
    sect:'The Poor Relations', sign:'a man in a coat of wet pennies',
    late:true,
    vow:'Finish an outside turn with less coin (+1 per two lost, rounded up, limit 3). A market purchase at resale price earns nothing. Gain 4 or more net coin in one turn and incur heresy.',
    gift:'Bargain at Cloth Market or put silver out to work until the third sunrise.',
    hymn:'The pennies went round in a bucket / each got back the one from her eye.',
    myth:'On the day of the funeral, everyone who had ever meant to marry the Boy turned up with a wagon. The wagons stretched from the river to the roots of the moon. To each of the intended a priest gave one red drop from a basin. Every drop grew up into the very same mild and rather absent man. On market days he goes through all the stalls picking up fruit and putting it down again, seeing out of a thousand eyes.\n\nHis wives and husbands are paid by the city to call him home one by one before dusk. He never knows which way to turn.',
    quest:'Bid for promises at a wedding where every spouse is the same man.',
    salutation:'Far away, a little money is counted into a palm that feels like yours.',
    relic:'shRing', relicName:'A ring chipped from a penny', desc:'Dowry pays the third sunrise dividend a day early.',
  }
}

export const ids = Object.keys(gods)
// An optional written chapter from gospel, never a seventh temple or a
// seventh relic. Keep the six mystery checks bound to ids.
export const authors={...gods,supper:{
  name:'Sweeting',skill:'heart',gift:'Turn fish to bread, lay three tables anywhere and feed each from the other two.'
}}
export const bySite = Object.fromEntries(ids.map(k=>[gods[k].site,k]))
// Votive objects are unique keepsakes. Their prayer uses still work in the
// bag, their ordinary uses (magnifier, ligature, lamp...) need a free slot.
const objects={
  night:['tool',{sight:2,sail:1}],
  wing:['feet',{speed:1,haul:1}],
  coal:['offhand',{fire:2,focus:1}],
  ox:['charm',{might:1,vigor:3}],
  ear:['tool',{lore:1,sight:1}],
  coin:['charm',{guile:1,speech:1}]
}
export const items = Object.fromEntries(ids.map(k=>{
  const g=gods[k],[slot,traits]=objects[k]
  return [g.relic,{name:g.relicName,desc:g.desc,slot,traits,tags:'relic sacred'}]
}))
export const dignities={
  supper:['Bread cutter','heart','spirit'],
  night:['Watcher','wild','sight'],
  wing:['Courier','guile','speed'],
  coal:['Charcoal porter','craft','fire'],
  ox:['Squire','blade','might'],
  ear:['Lector','lore','focus'],
  coin:['Matchmaker','heart','speech']
}
export function bonuses(c) {
  const f=c.f
  if(!f.order || !f.invested || !orthodox(f) || page(f).dev<4)return
  const [,skill,trait]=dignities[chapter(f,'gift')]
  return {[skill]:1,[trait]:1}
}
export const account = () => ({dev:3, fault:0, works:0, falls:0, zeal:0, end:'', gloss:false, offered:0})
export const page = f => f.accounts[f.order]
export const orthodox = f => page(f).fault < 3
export const chapter = (f,part='love') => f.order==='own' ? f.rule[part] : f.order
export const title = f => f.order==='own' ? f.rule.name : gods[f.order].name
export const maxDev = (f,k=f.order) => (f.accounts[k].end ? 16 : 12) + (f.body==='stir' ? 2 : 0)
export function bless(c,n,k=c.f.order) {
  const p=c.f.accounts[k]
  p.dev=Math.min(maxDev(c.f,k),p.dev+n)
}
export const barred = (f,n) => page(f).dev<n ? 'Need '+n+' devotion' : ''
export const supplies = ['bread','fish','herb','wood','ore','salt','rope','cloth','oil','ink','iron']
// Use the same refund for preview, judgment and settlement. A returned
// single item cannot purchase its own replacement spark.
const recovered = (f,a) => f.sparks ? supplies.find(k=>a.cost[k]>0) : undefined
const lostHealth = (c,prev) => Math.max(0,Math.min(prev.hp,c.maxHp)-c.hp)
export const road = a => a.id.startsWith('go:')
const skilled = (c,prev) => {
  let hi=0, best=''
  for(const [skill,xp] of Object.entries(c.state.xp)) {
    const n=xp-prev.xp[skill]
    if(n>hi){hi=n; best=skill}
  }
  return best
}
// Own houses can pair the virtue of one chapter with the taboo of another.
// Marks of movement and of study are shared memories, updated only once.
const evenTrade=(c,a)=>a.id.startsWith('buy:')&&a.cost.coin<=Math.floor(c.item(a.id.slice(4)).value/2)
function weigh(c,a,prev) {
  const f=c.f, love=chapter(f), fear=chapter(f,'fear')
  const hour=prev ? prev.hour%24 : c.time
  const delta=prev ? c.count('coin')-(prev.bag.coin||0)-(prev.flags.shrine.loan && !f.loan ? 12 : 0) : 0
  const xp=prev && (love==='ear'||fear==='ear') ? skilled(c,prev) : ''
  const to=road(a) ? a.id.slice(3) : ''
  const prints=f.prints, seen=prints.includes(to)
  const back=recovered(f,a)
  const demerit={
    night: a.hours && !['rest','wait'].includes(a.id) && hour>=10 && hour<=14,
    wing: to && to===prints.at(-2),
    coal: a.cost.coin>0,
    ox: a.id==='rest' && (prev ? prev.hp===prev.maxHp : c.hp===c.maxHp),
    ear: xp && f.verse.includes(xp),
    coin: delta>=4,
    supper: prev&&['bread','fish'].some(k=>(prev.bag[k]||0)>0&&!c.has(k)),
  }[fear]
  const merit={
    night: a.hours && !['rest','wait'].includes(a.id) && (hour>=19 || hour<=4) ? 1 : 0,
    wing: to && !seen && f.steps===2 ? 2 : 0,
    coal: a.cost.coin>0 ? 0 : Math.min(3,Object.keys(a.cost).filter(k=>a.cost[k]>Number(k===back)).length),
    ox: prev ? Math.min(3,lostHealth(c,prev)) : 0,
    ear: xp && !f.verse.includes(xp) ? f.verse.length===2 ? 3 : 1 : 0,
    coin: delta<0&&!evenTrade(c,a) ? Math.min(3,Math.ceil(-delta/2)) : 0,
    supper: prev&&(c.count(f.course||'bread')>(prev.bag[f.course||'bread']||0))?(f.course==='fish'?2:1):0,
  }[love]
  return {score:demerit ? -1 : merit,xp,to,seen,back}
}
const rebate = a => a.id.startsWith('buy:') && a.cost.coin>=2
export function modify(c) {
  const f=c.f
  if(!f.order)return
  const p=page(f), off=p.fault===3
  return a=>{
    if(a.id.startsWith('shrine:'))return
    const notes=[]
    if(f.wind && road(a) && a.hours) {
      a.hours=0
      notes.push('Kite flight')
    }
    if(f.sale && rebate(a)) {
      a.cost.coin--
      notes.push('Dowry −1 coin')
    }
    if(f.warn) {
      const {score,back}=weigh(c,a,null)
      if(chapter(f)==='coin'&&evenTrade(c,a))notes.push('Resale price · no devotion')
      if(back)notes.push('Spark returns 1 '+c.item(back).name)
      const room=maxDev(f)-p.dev
      if(score<0)notes.push(off ? (room?'Dissent +1':'Dissent +1 · devotion full') : 'Heresy +1')
      else if(score>0)notes.push(off ? 'Silent' : room?'Devotion +'+Math.min(score,room):'Devotion full')
    }
    if(notes.length) a.hint=(a.hint ? a.hint+' · ' : '')+notes.join(' · ')
  }
}

function judged(c,score) {
  const f=c.f, p=page(f)
  if(score<0) {
    if(!orthodox(f)) {
      const before=p.dev
      bless(c,1)
      p.zeal++
      c.log(p.dev>before?'A forbidden observance. +1 devotion among the dissenters.':'Devotion is full. The dissenters count your forbidden observance towards a tract.')
      return
    }
    p.fault++
    c.log(p.fault===3 ?
      'The congregation turns its back. You see the words embroidered on the backs of their coats for just this occasion. “FOLLOW US OUT.” The dissenters now honor your taboos. Pray for their rites or for reconciliation.' :
      'Heresy against '+title(f)+' ('+p.fault+'/3). At three, forbidden acts earn devotion and dissenting prayers replace the usual ones.')
    if(p.fault===3) {p.falls++; c.mark('parted','Walked out with the dissenters')}
  } else if(score && orthodox(f)) {
    const was=p.dev
    bless(c,score)
    p.works+=score
    if(p.dev!==was)c.log(title(f)+' · +'+(p.dev-was)+' devotion ('+p.dev+').')
  }
}
export function after(c,a,prev) {
  const f=c.f
  if(!f.order || a.id.startsWith('shrine:'))return
  const applies = k => chapter(f)===k || chapter(f,'fear')===k
  const {score,xp,to,seen,back}=weigh(c,a,prev)
  if(chapter(f)==='supper'&&score>0)f.course=f.course==='fish'?'bread':'fish'
  if(to && applies('wing')) {
    f.steps=seen ? 0 : (f.steps+1)%3
    f.prints=[...f.prints,to].slice(-5)
  }
  if(xp) {
    if(f.verse.includes(xp))f.verse=[]
    f.verse.push(xp)
    if(f.verse.length===3) {
      f.song=f.verse
      f.verse=[]
      c.log('Nimm hums back a whole verse of '+f.song.join(', ')+'.')
    }
  }
  judged(c,score)
  if(to && f.wind)f.wind--
  if(f.sale && a.id.startsWith('buy:'))f.sale--
  if(f.guard && c.hp>0 && lostHealth(c,prev)) {
    const n=Math.min(f.guard,lostHealth(c,prev))
    c.heal(n); f.guard-=n
    c.log('Old Carry takes '+n+' of the hurt. '+f.guard+' left in the brace.')
  }
  if(back) {
    f.sparks--
    c.give(back)
    c.log('A spark falls through your sleeve. You find one '+back+' in the lining.')
  }
  if(f.tutor && c.state.xp[f.tutor]>prev.xp[f.tutor]) {
    c.xp(f.tutor,3)
    c.log('Nimm repeats your '+f.tutor+' lesson very slowly. +3 experience.')
    f.tutor=''
  }
  // The portable office folds itself on every outside action.
  f.open=''
}

export function tick(c,from,to) {
  const f=c.f
  if(!f.order)return
  if(f.lamp && to>=f.lamp) {
    f.lamp=0
    c.give('oil',2); c.give('salt',2)
    if(c.has('shLens'))c.give('gem')
    c.log('Dawn pours into Ula’s lamp. Oil and salt, two of each'+(c.has('shLens')?', and a small clear eye.':'.'))
  }
  if(f.loan && to>=f.loan) {
    f.loan=0
    c.give('coin',12)
    c.log('A thin young man in a wide straw hat returns your investment in a bowl. Twelve pennies in all.')
  }
}

export function reset(f) {
  f.course='bread'
  f.wind=f.guard=f.sale=f.sparks=f.steps=0
  f.tutor=f.open=''
  f.prints=[]
  f.song=[]
  f.verse=[]
}
export function status(c) {
  const f=c.f, p=page(f), bits=[]
  const observes=k=>chapter(f)===k || chapter(f,'fear')===k
  bits.push(title(f)+' · '+p.dev+'/'+maxDev(f)+' devotion',orthodox(f)?p.fault+'/3 heresy':'dissent · '+p.zeal+' transgressions')
  if(observes('ear'))bits.push('verse '+(f.verse.join(', ')||'empty')+(f.song.length ? ' · last '+f.song.join(', ') : ''))
  if(observes('wing'))bits.push('flight '+f.steps+'/3 · '+f.prints.map(k=>c.place(k).name).join(' → '))
  if(chapter(f)==='supper')bits.push('next gain '+(f.course||'bread'))
  if(chapter(f,'gift')==='supper'&&f.tables.length)bits.push(f.tables.map(t=>c.place(t.at).name+' ('+t.gifts.length+'/2)').join(' · '))
  if(f.wind)bits.push(f.wind+' free roads')
  if(f.guard)bits.push(f.guard+' brace')
  if(f.sale)bits.push(f.sale+' discounts')
  if(f.sparks)bits.push(f.sparks+' sparks')
  if(f.tutor)bits.push(f.tutor+' tutor')
  if(f.lamp)bits.push('lamp due in '+(f.lamp-c.hour)+'h')
  if(f.loan)bits.push('silver due in '+(f.loan-c.hour)+'h')
  return bits.join(' · ')
}
