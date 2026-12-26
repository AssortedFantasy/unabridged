import {authors as gods,page,title,chapter,orthodox,barred,bless,maxDev,status,reset,dignities} from './vows.mjs'
import {tables} from './tables.mjs'

export function leave(c) {
  const f=c.f
  reset(f)
  if(f.loan)c.give('coin',6)
  f.lamp=f.loan=0
  f.invested=false
  f.order=''
}
export function enlist(c,k) {
  const f=c.f
  leave(c)
  f.order=k
  f.prints=[c.at]
  c.mark('vow','A petitioner at the Division')
  c.log((k==='own'?'Somebody somewhere sets an extra place.':gods[k].salutation)+' You serve '+title(f)+'. Pray anywhere to review your rule, ask a favor or leave. The shrines keep their own accounts.')
}
export function guide(c,k) {
  const p=c.f.accounts[k], g=gods[k]
  return [g.sect+' · '+g.sign+'. “'+g.hymn+'”',g.myth,g.vow+' '+g.gift,p.end?'Here they tell of your part in the Division. '+p.end:g.quest].join('\n\n')
}
export const dismissal='Changing patrons or leaving ends active prayers, clears verses and footprints, extinguishes the lamp and returns any loan principal. Keep devotion, heresy, church and temple work.'
export function join(c,add,k,group) {
  const f=c.f, p=f.accounts[k]
  if(f.order===k)return
  const name=k==='own'?f.rule.name:gods[k].name
  add('join'+k,(f.order?'Switch allegiance to ':'Serve ')+name+' ('+p.dev+' devotion)',{
    group,hours:0,hint:(k==='own'?'Observe the written rule.':gods[k].vow)+' Three heresies change your prayers. '+(f.order?dismissal:'Leave freely through Prayer.')
  },()=>enlist(c,k))
}
function say(c,add,id,label,n,opts,effect) {
  const f=c.f, p=page(f)
  add(id,label+' · '+n+' devotion',{group:'Prayer',hours:0,...opts,disabled:opts.disabled||barred(f,n)},()=>{
    p.dev-=n
    f.open=''
    effect()
  })
}
const dawn = c => c.hour+((29-c.time)%24 || 24)
const schools=['blade','lore','craft','guile','wild','heart']
function miracle(c,add,k) {
  const f=c.f
  const ask=(id,label,n,opts,doit)=>say(c,add,id,label,n,opts,doit)
  if(k==='supper')return tables(c,ask)
  if(k==='night') {
    ask('net','Dip a net in shade',2,{hint:'Two fish at once. Double in sunlight from 05 to 18.'},()=>{
      const n=c.time>=5 && c.time<19 ? 4:2
      c.give('fish',n)
      c.log('Scales climb the dark side of the mesh. You bring up '+n+' fish. You have to wait for their shadows to catch up.')
    })
    if(!f.lamp)ask('lamp','Devote a lamp to Ula',3,{hint:'At the next 05, gain two oil and two salt'+(c.has('shLens')?' and a gem.':'.')},()=>{
      f.lamp=dawn(c)
      c.log('You light a twist of your hair. A little blue flame floats out over the land.')
    })
  } else if(k==='wing') {
    if(!f.wind)ask('wind','Fly the kite',3,{hint:'Next '+(c.has('shKnot')?5:3)+' ordinary roads take no time. Cancel through Prayer.'},()=>{
      f.wind=c.has('shKnot')?5:3
      c.log('A kite catches your cuff in its beak. Below your feet, the roads begin to turn like the spokes of a wheel.')
    })
    for(const s of ['rope','cloth','ink'])ask('run'+s,'Send a runner for '+s,2,{},()=>{
      c.give(s)
      c.log('A barefoot courier arrives with the '+s+'. “Tell them on the far side the latch is off,” she says, and vaults the nearest wall.')
    })
  } else if(k==='coal') {
    if(!f.sparks)ask('sparks','Bank three sparks',3,{hint:'Return one common material (bread through iron) per outside posted cost, in stock order. Only materials still spent earn devotion. Lasts three eligible purchases or uses.'},()=>{
      f.sparks=3
      c.log('The Aunt takes a pinch of fire from her grate and stitches it into your cuff.')
    })
    for(const [raw,bar] of [['ore','iron'],['wood','ink'],['cloth','rope']]) {
      const n=c.has('shMolar')?2:1
      ask('fire'+bar,'Fire '+raw+' into '+n+' '+bar,1,{hours:1,cost:{[raw]:1}},()=>{
        c.give(bar,n)
        c.log('You make a little furnace of your hands and blow into it. '+n+' '+bar+' in the white ash.')
      })
    }
  } else if(k==='ox') {
    ask('bind','Bind wounds (+8 health)',2,{disabled:c.hp>=c.maxHp?'Unhurt':''},()=>{
      c.heal(8)
      c.log('Two great nostrils flank the sun. The warmth sinks in a little deeper with every breath.')
    })
    if(!f.guard)ask('guard','Brace for danger',3,{hint:'Restore up to '+(c.has('shBell')?10:6)+' lost health over future outside turns. Cannot prevent a defeat.'},()=>{
      f.guard=c.has('shBell')?10:6
      c.log('You rest a moment against a warm flank. When you step away you can still feel it there.')
    })
    add('burden','Shoulder a neighbour’s pain',{group:'Prayer',hours:2,disabled:c.hp<=4?'Need more than 4 health':'',hint:'Lose 4 health. Gain 2 devotion.'},()=>{
      c.hurt(4); bless(c,2)
      c.log('A dislocated shoulder. You cradle the arm for an hour and walk with it for another. Somewhere a carpenter takes up his hammer again.')
    })
  } else if(k==='ear') {
    const lesson=c.has('shReed') ? schools : f.song
    if(f.open==='tutor') {
      for(const skill of schools)ask('hire'+skill,'Call a tutor in '+skill,2,{hint:'Gain 3 extra experience next time you earn any in this skill outside the shrines.'},()=>{
        f.tutor=skill
        c.log('“I shall sit here,” says Nimm. You scratch behind your ear.')
      })
    } else {
      for(const skill of lesson)ask('learn'+skill,'Recall '+skill+' (+2)',2,{hours:1},()=>{
        c.xp(skill,2)
        c.log('Nimm reads from her rough notes on your life. Halfway through you find you can say the rest along with her.')
      })
      if(!f.tutor)add('tutor','Choose a tutor…',{group:'Prayer',hours:0,hint:'2 devotion for 3 extra experience on a future lesson. Complete verses to study directly.'},()=>{
        f.open='tutor'; c.log('Six graduates lean in through the windows. Which voice?')
      })
    }
  } else {
    if(!f.sale)ask('discount','Bring Dowry shopping',2,{hint:'The next four standard purchases at Cloth Market cost a penny less each. Purchases at resale price earn no devotion.'},()=>{
      f.sale=4
      c.log('Dowry tries the fruit with a thumb. His other nine hundred and ninety-nine hands begin to bargain.')
    })
    if(!f.loan)ask('loan','Lend silver to Dowry',3,{cost:{coin:6},hint:'Receive 12 coin on the '+(c.has('shRing')?'second':'third')+' dawn (05). The dividend is exempt from your rule.'},()=>{
      f.loan=dawn(c)+(c.has('shRing')?24:48)
      c.log('He is going into pigs. He tells you with great satisfaction how many of his husbands are butchers.')
    })
  }
}

const forbidden={
  supper:['Eat the last mouthful','fish','They open the doors to show you the enormous dark pantry and its last three scales of silver.'],
  night:['Eat the noon sun','oil','He tumbles back down the sky, trailing flax and little orange beads.'],
  wing:['Damn the good road','rope','They plant a little orchard of gibbets. By evening the fruit begins to swing.'],
  coal:['Mint the teeth','iron','With the money you could buy a fire of your own and enough kindling for a year.'],
  ox:['Retire on the job','bread','The roofs overhead are level for the first time in recorded history.'],
  ear:['Repeat the fatal word','ink','A cricket nearby falls silent. A little later a much larger one starts up.'],
  coin:['Take another husband','cloth','He likes his eggs hard boiled. You know it without asking.'],
}
function rebel(c,add) {
  const f=c.f, p=page(f), k=chapter(f,'fear')
  const [label,item,line]=forbidden[k]
  say(c,add,'ban',label,2,{hours:3,hint:'Receive 2 '+item+' and a lesson in '+gods[k].skill+'. Remain a dissenter.'},()=>{
    c.give(item,2); c.xp(gods[k].skill,2)
    c.log(line+' You get two '+item+'.')
  })
  say(c,add,'anathema','Read the expulsion backwards',4,{hours:4,hint:'Three more transgressions since the last reading required. Receive a gem, learn guile and write a tract to found a new church.',disabled:p.zeal<3?'Need 3 acts of dissent ('+p.zeal+')':''},()=>{
    p.zeal-=3
    c.give('gem'); c.give('shTract'); c.xp('guile',2)
    c.mark('heretic','Wrote in defense of heresy')
    c.log('The congregation sits on upturned pews, listening in mounting delight as you read out a charter of privileges. A ruby falls out of the seal. Your defense of the right to differ is copied on the spot.')
  })
}
export function rules(f) {
  const k=chapter(f), t=chapter(f,'fear')
  return (f.order==='own'?f.rule.text:gods[k].vow)+' Shrines are exempt. '+(orthodox(f)?
    'At three heresies your taboo replaces the normal way of earning devotion and changes the prayers available.':
    'Honor the taboo of '+gods[t].name+' to earn devotion instead. Reconcile to restore ordinary prayers.')
}

export function prayers(c,add) {
  const f=c.f, p=page(f)
  if(!f.order)return
  if(!f.open) {
    add('pray','Pray to '+title(f)+' ('+p.dev+')',{group:'Faith',hours:0,hint:status(c)+' · Review rules, use powers or leave.'},()=>{
      f.open='book'
      c.log(rules(f))
    })
    return
  }
  add('close','Put the book away',{group:'Faith',hours:0},()=>{
    f.open=''; c.log('The little book closes round your thumb.')
  })
  if(f.open==='rule') {
    const [post,skill,trait]=dignities[chapter(f,'gift')]
    if(p.end)add('invest',f.invested?'Lay down the office of '+post:'Accept the office of '+post,{group:'Faith',hours:0,hint:'+1 '+skill+' and +1 '+trait+' at 4 or more devotion outside dissent. Changing patrons ends the appointment.'},()=>{
      f.invested=!f.invested
      c.log(f.invested?'The appointment is made by a show of hands. Your first duty is a visit to the house of the person who has just retired. On the table you find a list of all the things that need doing, and under the list, a round of cheese.':'Your successor takes the weight of the little chain in both hands. You tell them where to find the list.')
    })
    if(p.fault)add('atone','Wash out all heresy',{group:'Faith',hours:4,hint:'Keep your devotion. Return to the ordinary rule.'},()=>{
      p.fault=0; f.open=''
      c.log('You wash the floor of a room about the size of a book. When the water runs clear you put the benches back.')
    })
    if(p.fault)say(c,add,'instant','Ask for an indulgence',2,{hint:'Wash away heresy at once.'},()=>{
      p.fault=0; c.log('In a crowded margin of the little book a thumb has left a clean space.')
    })
    add('warn',f.warn?'Stop adding hints to outside actions':'Show predictable observances on outside actions',{group:'Faith',hours:0,hint:'After-effects like damage, skills and net income can only be judged after the turn.'},()=>{
      f.warn=!f.warn; c.log(f.warn?'You fold a corner on each page with a warning.':'You smooth the corners down.')
    })
    if(f.wind||f.sale||f.guard||f.sparks||f.tutor)add('cancel','Dismiss active blessings',{group:'Faith',hours:0,hint:'Keep the lamp, loan and any progress on observances.'},()=>{
      f.guard=f.wind=f.sale=f.sparks=0; f.tutor=''
      c.log('You draw a line under the last request.')
    })
    add('leave','Leave the faith',{group:'Faith',hours:0,hint:dismissal},()=>{
      leave(c); c.log('You put your book in a hedge for a stranger. The little voices go quiet. Return to the Division by the Glass Marches to take a vow again.')
    })
    return
  }
  add('rules','Review rule, atone or leave…',{group:'Faith',hours:0,hint:rules(f)},()=>{
    f.open='rule'; c.log(status(c)+'\n\n'+rules(f))
  })
  if(f.open==='saints')return
  if(orthodox(f))miracle(c,add,chapter(f,'gift'))
  else rebel(c,add)
}
export function liturgy(c,add,k) {
  const g=gods[k], p=c.f.accounts[k]
  add('read'+k,'Read the chapter of the '+g.part,{hours:0,group:g.sect,hint:g.gift},()=>c.log(guide(c,k)))
  join(c,add,k,g.sect)
  if(c.f.order!==k)return
  const gain=Math.min(2,maxDev(c.f,k)-p.dev)
  add('offer'+k,'Make an offering of '+g.offering,{cost:{[g.offering]:1},group:g.sect,hint:(gain?'+'+gain+' devotion.':'Devotion is full. No gain.')+' The priests accept one gift per day.',disabled:p.offered===c.day?'Already offered today':''},()=>{
    p.offered=c.day
    bless(c,2)
    c.log('The sacristan places the '+g.offering+' on a sheet of paper. You watch it soak through. '+g.salutation)
  })
}
// Every sanctuary leaves its own result in accounts[k].end. Public marks
// shrine:night / wing / coal / ox / ear / coin plus the specified ending.
export function finish(c,k,branch,title,text) {
  const p=c.f.accounts[k], g=gods[k]
  p.end=title
  c.mark(k,'Entered the mystery of '+g.name)
  c.mark(branch,title)
  c.give(g.relic); c.xp(g.skill,3)
  const before=p.dev
  bless(c,5,k)
  c.log(text+'\n\nYou receive '+g.relicName[0].toLowerCase()+g.relicName.slice(1)+'. '+g.desc+' The priests extend your measure of devotion to sixteen before bonuses. You gain '+(p.dev-before)+' devotion.')
}
