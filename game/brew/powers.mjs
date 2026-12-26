// Exactly two circulating doses: a clockwise cordial and a counterclockwise vice.
// No global change until the player drinks. Circulation is paid by definite
// triggers, never by passing time or opening a menu. Rest and wait are exempt.
import {next, signs} from './signs.mjs'

const road=a=>a.id.startsWith('go:')
const work=a=>!a.scheduled&&a.hours>0&&!road(a)&&!['wait','rest'].includes(a.id)
const injured=(c,a,p)=>c.injury(p)>0
const trained=(c,a,p)=>Object.keys(p.xp).filter(k=>c.state.xp[k]>p.xp[k])
const spent=a=>(a.cost.coin||0)>0
// The White Apron takes ingredients out of the bag while they are on
// the board. They remain refundable until the cook finishes the plate.
const offered=a=>a.id.startsWith('feast:cook')||
  a.id!=='feast:prepare'&&!a.id.startsWith('feast:add')&&Object.keys(a.cost).some(k=>k!=='coin'&&a.cost[k]>0)
function heal(c,n){const was=c.hp;c.heal(n);return (c.hp-was)+' health.'}
function bleed(c,n) {const loss=Math.min(Math.max(c.hp-1,0),n);const hp=c.hp;c.hurt(loss);return (hp-c.hp)+' health lost.'}
function pay(c,id,n=1){c.give(id,n);return n+' '+c.item(id).name.toLowerCase()+'.'}
function advance(c,k,n=1){c.xp(k,n);return '+'+n+' '+k+'.'}
const tonic=[
  ['Red clover','brewClover',5,'After taking damage, recover 5 health. Can avert defeat.',
    'Old wounds line your palm like field boundaries. You put a finger in each and sow.',
    injured,c=>heal(c,5)],
  ['Livery of wolves','brewWolf',4,'Spend goods other than coin to get 3 coin and train Guile.',
    'A butcher’s apron for a tongue. You understand at once the price of everything on the hooks.',
    (c,a)=>offered(a),c=>pay(c,'coin',3)+' '+advance(c,'guile')],
  ['High summer','brewSummer',5,'Work lasting 2h or more takes one hour less. Earn an ember (spent earth) per shortened task.',
    'The pane melts and runs down the wall in hot yellow stripes. The wasps have got into summer.',
    // A later modifier (Swift) can take the last hour off a shortened job.
    (c,a,p,t)=>t,c=>pay(c,'brewDross')],
  ['Half a league','brewLeague',6,'Walk a linked road in one hour less. Walking mends 2 health.',
    'A winged seed spins in the draught. The belly of the bottle is full of distant hedgerows.',
    (c,a)=>road(a),c=>heal(c,2)],
  ['Cat’s cradle','brewCat',5,'Double the first skill gain of an action, up to 3 extra XP.',
    'Strings of light run from each thing to its mother. Trail them all back far enough and the whole room is joined at the floor.',
    (c,a,p)=>trained(c,a,p).length,(c,a,p)=>{
      const k=trained(c,a,p)[0];return advance(c,k,Math.min(3,c.state.xp[k]-p.xp[k]))
    }],
  ['Stone in a shoe','brewStone',1,'Once, on reaching zero health regain full strength before defeat.',
    'Bubbles come up the colour of graves after rain. The quick ones leap out of the flask.',
    c=>!c.hp,c=>heal(c,c.maxHp)]
]
const vices=[
  ['Bramble vice','brewBramble',4,'On using a non-coin ingredient, grow 2 herbs through the skin. Lose up to 3 health.',
    'Something knots itself around the handle. Left unattended it might pull this house down.',
    (c,a)=>offered(a),c=>pay(c,'herb',2)+' '+bleed(c,3)],
  ['Leech vice','brewLeech',5,'After taking damage, earn twice the wound in coin (max 10). Bleed up to 2 more health.',
    'The drop thumps. It can tell from across the room where you keep the best blood.',
    injured,(c,a,p)=>pay(c,'coin',Math.min(10,c.injury(p)*2))+' '+bleed(c,2)],
  ['Smith’s vice','brewSmith',4,'Sell your sweat. Work lasting at least an hour takes 1h longer. Each such task makes a bar of iron.',
    'It smells like a cramped room full of people with their hats on. At the bottom is a fine black sand.',
    (c,a,p,t)=>t,c=>pay(c,'iron')],
  ['Albatross vice','brewAlbatross',5,'Every linked road takes an extra hour. The bird brings 2 fish and a twist of salt.',
    'Greasy white plumage hangs in layers through the spirit. A shadow passes over the fen.',
    (c,a)=>road(a),c=>pay(c,'fish',2)+' '+pay(c,'salt')],
  ['Scribe’s vice','brewScribe',5,'Whenever you train, write an involuntary memoir. Gain ink and 1 Lore. Lose up to 2 health.',
    'The hand on the outside of the bottle is your exact size. It offers you the pen.',
    (c,a,p)=>trained(c,a,p).length,c=>pay(c,'ink')+' '+advance(c,'lore')+' '+bleed(c,2)],
  ['Hoarder’s vice','brewHoard',3,'Recover up to 6 coin from payments. Each coin crusts the heart for up to 1 health.',
    'Pieces of silver swim in a tissue of pink threads. On every one, your face as it will be when you are old.',
    (c,a)=>spent(a),(c,a)=>pay(c,'coin',Math.min(6,a.cost.coin))+' '+bleed(c,Math.min(6,a.cost.coin))]
]
const draughts=[tonic,vices]
export const powers=draughts.map((row,s)=>row.map(([name,id,charges,desc,text,when,apply],i)=>({
  id,name,charges,desc:charges+' use'+(charges===1?'':'s')+'. '+desc,text,when,apply,i,s
})))
export const ongoing=f=>f.heart.map((x,i)=>x&&powers[i][x.i].name+' ×'+x.n).filter(Boolean).join(' · ')
const tokens=['High summer −1h','Smith’s vice +1h','Half a league −1h','Albatross vice +1h']
function change(a,id){
  a.hours+=id%2?1:-1
  a.hint+=(a.hint?' · ':'')+tokens[id]
}
export function modify(c) {
  const [s,v]=c.f.heart
  if (![2,3].includes(s?.i)&&![2,3].includes(v?.i)) return
  return a=>{
    if (road(a)) {
      if(s?.i===3&&a.hours) change(a,2)
      if(v?.i===3) change(a,3)
    } else if (work(a)) {
      if(s?.i===2&&a.hours>1) change(a,0)
      if(v?.i===2) change(a,1)
    }
  }
}
export function circulate(c,a,p) {
  const f=c.f
  if(!f.heart.some(Boolean)||a.id.startsWith('brew:drink')||a.id.startsWith('brew:purge'))return
  // Freeze both causes before resolving either, so a skill awarded here
  // never recursively triggers the other dose. Vice always settles first.
  const triggers=f.heart.map((x,i)=>{
    if (!x)return
    const d=powers[i][x.i]
    return d.when(c,a,p,a.hint.includes(tokens[i]))?d:null
  })
  for (const i of [1,0]) if (triggers[i]) {
    const d=triggers[i], x=f.heart[i], msg=d.apply(c,a,p)
    if (!--x.n) f.heart[i]=null
    c.log(d.name+' · '+msg+(x.n?' '+x.n+' use'+(x.n===1?'':'s')+' left.':' The last taste leaves your mouth.'))
  }
  if(triggers.every(Boolean)){
    const d=next(triggers[1].i,-triggers[0].i)
    if(!d) {
      c.give('brewOil')
      c.log('Two of one skin. A tear of oil of lynx runs out of the corner of your eye.')
      c.mark('lynx','Wept oil of lynx')
    } else if(d===3){
      c.give('brewStar')
      c.log('Opposite skins draw apart. In the hollow between them, salt of absence.')
      c.mark('star','Held an absence')
    } else if(!f.two){
      f.two=true
      c.log('The two tastes rise together. Matching skin signs weep oil of lynx. Opposite skins shed salt of absence.')
    }
  }
}

// Mercury (+2) travels. Sulphur (−2) has to be rubbed into a place.
// All six public anchors remain accessible once consecrated.
export const quick=[
  ['Witch rye','brewRye','Heal 10, fill your pack with 4 bread.','A little black loaf rises under the stopper. The crust cracks when you breathe near it.',c=>{
    c.log('You split it lengthwise and out tumble the white loaves like peas. '+pay(c,'bread',4)+' '+heal(c,10))
  }],
  ['Gilt jaw','brewJaw','Bite through one ore for a gem and 5 coin.','Bells ring in every seam of ore for a mile around.',c=>{
    c.log('The ore parts sweetly on the tongue. Two little roots in the cavity tickle the roof of your mouth. '+pay(c,'gem')+' '+pay(c,'coin',5))
  },{ore:1}],
  ['Sun beetles','brewSun','Scorch one wood into 3 oil and 2 ink. Gain Craft.','Little suns crawl up the wall of the flask, each dragging a long black tail.',c=>{
    c.log('You give them a piece of wood and catch the hot drips in your pots. '+pay(c,'oil',3)+' '+pay(c,'ink',2)+' '+advance(c,'craft',2))
  },{wood:1}],
  ['Wall of rain','brewRain','Step straight back to Blue Pottle.','All round the house it is raining upward. The chimney gives a long wet sigh.',c=>{
    c.move('brewHouse')
    c.log('Head down against a squall, you walk straight through the door of the kitchen. The floor here is quite dry.')
  }],
  ['Borrowed tutor','brewTutor','Teach your weakest skill (+4 XP). Ties go to Blade, Lore, Craft, Guile, Wild, then Heart.','A little voice corrects your handwriting as you put on the label.',c=>{
    const xp=c.state.xp, k=Object.keys(xp).sort((a,b)=>xp[a]-xp[b])[0]
    c.log('At the end of the lecture the old woman takes a little bow, steps into your pupil and shuts the lid smartly behind her. '+advance(c,k,4))
  }],
  ['Great turtle','brewTurtle','Full health, cloth and rope.','You hold a summer pavilion by a single thread. Inside people are putting away the chairs.',c=>{
    c.log('A spacious room on the back of an animal. By the time you have rested the waters have gone down. You pack the tent. '+heal(c,c.maxHp)+' '+pay(c,'cloth')+' '+pay(c,'rope'))
  }]
].map(([name,id,desc,text,apply,cost])=>({id,name,desc,text,apply,cost}))
export const fixed=[
  ['Wife of orchards','brewOrchard','woods','Hartwood','A girl with one green eye and a mouthful of white stones lies curled in the bottom of the jar.',
    'You split a fallen apple, pack one half with the green powder, lash it shut and tie it back on the tree. By morning there is a little orchard under the branch. The girl is up to her elbows in a barrel of windfalls.',
    'Pick winter apples','A bough bends down at the name of its keeper. The apples are soft inside, each the size of a hot loaf.',{bread:3,herb:2}],
  ['Salt robber','brewRobber','coast','Shingle Bay','You must hold down your purse with one hand as you cork it.',
    'The salt leaves your boots in a hurry. A walk down the beach makes the sea retreat a dozen yards and reveals the frames of lost ships. A very thin man with a bone knife is cutting the rigging free.',
    'Strip the stranded ships','The robber sits on a bollard and whistles the tide out for you.',{rope:2,wood:2,salt:1}],
  ['Have a light','brewLight','mine','Copper Delve','The wick burns without getting any shorter.',
    'Into the empty socket of a miner’s lamp. There are answering lights deep inside the mountain, turning green in welcome, and all the veins redden under the skin of the rock.',
    'Cut a seam by green light','A little flame trots ahead, all the time looking back to make sure you can keep up.',{iron:1,ore:3}],
  ['High wind','brewWind','green','Brackenford Green','The fumes tug at the sleeve. A button comes off and whistles past your ear.',
    'A pennant on the well rope stands straight out towards the fen. You take hold and your feet leave the ground. The children queue up in order of size.',
    'Fly to Blue Pottle','The paddocks go past very peacefully below you. People harvesting pears raise their hats.',{}],
  ['Printer’s devil','brewDevil','market','Cloth Market','It keeps arranging itself in very small letters, just too fine to read.',
    'You rub the powder into a piece of broken type. A nine-inch man shakes himself free of the letter B and jumps onto Nan’s account book. He will print pamphlets for anybody able to supply their own ink.',
    'Publish an experiment','“Excellent, excellent. Have you thought about writing a sequel on the law of smells?”',{coin:12,brewMoth:1},{ink:1}],
  ['Egg of winter','brewWinter','pass','High Drovers’ Road','White lace grows from a single grain, obliterating all your notes.',
    'You bury it in the first drift. When you touch the grain with your foot you can feel every snowflake on the mountain, each making a fraction of a mile’s journey through the veins of a glacier.',
    'Gather glacier pearls','Before a flake becomes part of a river it has a moment of perfect clarity.',{gem:1,brewStar:1},{salt:2}]
].map(([name,id,place,where,text,pour,label,log,out,cost])=>({name,id,place,where,text,pour,label,log,out,cost,desc:'Set at '+where+' to unlock “'+label+'” once a day.'}))

export function field(c,add){
  const f=c.f
  for(const d of fixed) if(d.place===c.at){
    if(f.shrines[d.id]===undefined){
      if(c.has(d.id))add('set'+d.id,'Set '+d.name.toLowerCase(),{cost:{[d.id]:1},hint:d.desc},()=>{
        f.shrines[d.id]=0;c.log(d.pour);c.xp('lore',2)
        if(Object.keys(f.shrines).length===6)c.mark('sites','Wrote a book in six landscapes')
      })
    }else {
      const flight=d.place==='green'
      add('reap'+d.id,d.label,{cost:d.cost,hours:flight?0:1,
        hint:(flight?'Instant way to the fen.':Object.entries(d.out).map(([k,n])=>n+' '+c.item(k).name).join(', '))+' Once a day.',
        disabled:f.shrines[d.id]===c.day?'Wait for tomorrow.':''},()=>{
          f.shrines[d.id]=c.day
          if(flight)c.move('brewHouse')
          for(const [k,n]of Object.entries(d.out))c.give(k,n)
          c.log(d.log)
        })
    }
  }
}

export function caseActions(c,add){
  const f=c.f
  const held=powers.flat().concat(quick).filter(d=>c.has(d.id))
  if(!f.case){
    if(held.length||f.heart.some(Boolean)||f.fitted.brewSwift)
      add('case','Open physic case',{hours:0,group:'Blue Pottle',hint:ongoing(f)||'Use a dose or a travelling reagent.'},()=>{
        f.case=true
        c.log('The rack unfolds like a fan. One cordial and one vice may circulate at once. The vice settles first. No vice can take your last point of health.')
      })
    return
  }
  add('shut','Close physic case',{group:'Blue Pottle',hours:0},()=>{f.case=false;f.portable=false;c.log('You wind up the leather strap.')})
  for(const [slot,x] of f.heart.entries())if(x){
    const d=powers[slot][x.i]
    add('purge'+slot,'Purge '+d.name+' ×'+x.n,{group:'Blue Pottle',hours:0,hint:'End early. '+d.desc},()=>{
      f.heart[slot]=null;c.log('A little clot the colour of '+signs[d.i].toLowerCase()+' salt falls from under your tongue. The taste goes with it.')
    })
  }
  for(const d of held){
    const cost={...d.cost,[d.id]:1}
    if(d.s===undefined) add('use'+d.id,'Use '+d.name,{group:'Mercury',hours:0,cost,hint:d.desc},()=>d.apply(c))
    else add('drink'+d.id,'Drink '+d.name,{group:d.s?'Vices':'Cordials',cost,hours:0,hint:signs[d.i]+' · '+d.desc,
      disabled:f.heart[d.s]?'Purge '+powers[d.s][f.heart[d.s].i].name+' first.':''},()=>{
        f.heart[d.s]={i:d.i,n:d.charges}
        c.log(d.text+' '+d.desc+(f.heart.every(Boolean)?' If both act together, matching skins give oil of lynx, opposites give salt of absence.':''))
      })
  }
}
