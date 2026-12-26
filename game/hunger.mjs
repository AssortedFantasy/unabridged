// Hare Month. A second history attached to ordinary places, not a new road.
// Rill's food cannot pay for things in the present or the other way round.
// Marks: hunger:four, gone, free, take / master / black / river / walk,
// collect / instead, word. Calling changes never orphan a started story.
import {home,action,calling,weeks,hearthText,memory,survivors} from './hunger/hearth.mjs'
import {local,trace,reread} from './hunger/marks.mjs'
import {leads,ready,timetable,camp,contact,voice,plan,meet,start,raid,picture,bank,leave} from './hunger/train.mjs'
import {ordinary,kin,lastText,last,order} from './hunger/remains.mjs'
import {tests} from './hunger/proofs.mjs'
import {station,places,goods,cableScene,cableActions,invitation} from './hunger/carrier.mjs'
// :mill grants hungerPulley; :chair opens an optional route from the
// Shears. The state of the carrier is independent of the memory panels.

const gear={
  Grain:['Rill seed','A few ounces wrapped in the lining of the mattress. You can bite one and taste the good year before the rain.','seed food grain','charm',{wild:1,heart:1}],
  Seal:['Rusk’s signet','It leaves a shallow mark in wax and a deep one on skin.','gold jewel','charm',{guile:2,speech:2}],
  Bowl:['Brass measure','One ounce heavy at the foot, light by rather more at the rim.','metal brass tool','tool',{craft:1,guile:1,focus:2}],
  Hook:['Black iron pot hook','What you pulled out of the fire. A little leather is still attached to the socket.','iron metal tool','hand',{might:2,blade:2}],
  Ring:['The captain’s ring','The plain band he wore in the field, stamped with his name so a stranger could return him.','silver metal','charm',{spirit:2,guard:1}],
  Comb:['Bet’s comb','One white hair wound round three teeth.','bone','charm',{heart:2}],
  Brace:['The fork of Nell’s crutch','The plates have a wedge of living wood between them.','iron wood','offhand',{guard:2}],
  Key:['Will’s key','A tooth missing. Not a door left for it in the world.','key brass','tool',{sight:2,luck:2}],
}
const items=Object.fromEntries(Object.entries(gear).map(([id,[name,desc,tags,slot,traits]])=>['hunger'+id,{name,desc,tags,slot,traits,value:15}]))
const first=c=>{
  const j=calling(c)
  if (j==='field') return 'A few ears left under the hedge. The hand that left them there had a black nail on the thumb. Your own hand, before the rain.'
  if (j==='bear') return 'There’s a little trick of the knees that lets you get four people into a single bed. Someone once taught you to sleep in that position with an empty belly.'
  if (j==='ford') return 'A shut door floating on dark water. A number painted on the boards. You’re holding one end of the rope. You know exactly what’s tied to the other.'
  return 'A smell of burnt oats and a voice you haven’t heard in seven years. “Get it off the floor. You can still eat that.”'
}
const rules=[
  'Rill was a village of forty houses. The rain took the new crop. The army came for the old. Rusk, who took it, still runs a kitchen on the Orr.',
  'In the present, look for traces in towns, fields and the places you work. Two different lines reveal the kitchen. You can turn its four crew one by one. Ordinary actions like baking or buying bread can bring back another way to survive a week in Rill.',
  'In the past, choose what happened and work up to two shifts. A fire burns one fuel, cooks all raw food and cancels two cold. Raw goes first. Leftovers spoil. Dry food keeps. A search can take up to four dry before you serve. The displayed counts already include it.',
  'Turn each bowl through 0, 1 and 2. One holds strength steady, two restore two strength, zero costs two. Cold affects everyone. At zero your family die. You survive but lose a shift next week. The food in your pack today can’t change this.',
  'All seven weeks can be played at the same place. Return to the present anytime. You can pause the story without losing anything. The raid on the wagons ends if you take an outside action.',
].join('\n\n')
function available(c) {
  return c.past==='field'||!!calling(c)||c.done('hungerpit:wind')
}
function intro(c) {
  const f=c.f
  if (f.end) return kin(c)?'Something of Rill here.':f.word?'Hare month · '+f.word:'What became of the others'
  if (f.bank) return 'Rusk is on the bank'
  if (ready(f)&&camp(c)===c.at) return 'The copper kitchen is here'
  if (contact(c)>=0) return 'One of Rusk’s people is here'
  const found=local(c)
  if (found) return found[3]
  return 'Hare month · '+(f.house.week<7?'week '+(f.house.week+1):'look for Rusk')
}
function present(c) {
  const f=c.f,h=f.house
  return [
    h.week<7?'Rill · '+(h.week+1)+'/7 · '+weeks[h.week][0]+'. '+h.shifts+' shifts. '+f.instinct.length+' remembered ways through.':survivors(h),
    leads(f)+'/4 lines traced. You need two and the last night to approach the captain. Look at the trail for names.',
    ready(f)&&timetable(c),
    h.week===7&&'The flooded lane to Rill begins in Hartwood.',
    contact(c)>=0&&voice(c),
    h.week<7&&calling(c)==='ford'&&'River guide · net the overflow every week. Cross on the door for free.',
    h.week<7&&calling(c)==='bear'&&'Winter sleeper · bank the fire for a free meal and warmth.',
    h.week<7&&calling(c)==='field'&&'Gleaner · recover two extra raw meals in the potato ground.',
  ].filter(Boolean).join('\n')
}
function scene(c) {
  if(c.at===station)return cableScene(c)
  const f=c.f
  switch(f.panel) {
    case 'closed':return
    case 'rules':return rules
    case 'now':return present(c)
    case 'then':case 'mind':return hearthText(c)
    case 'plan':return plan(c)
    case 'crew':return voice(c)
    case 'raid':return picture(c)
    case 'bank':return 'The man sits in a wet shirt on the bank. His hands are bound. You have come all this way and you are suddenly so hungry you can hardly see.'
    case 'last':return lastText(c)
    case 'read': {
      const lines=reread(f)
      return lines.length?'On the road · '+(f.line+1)+'/'+lines.length+'\n'+lines[f.line]:'No traces yet.'
    }
    case 'table':return f.house.nights.map((n,i)=>[weeks[i][0]+' · bowls for you, Bet, Nell, Will · '+n.food.join(' / ')+(n.outside?' · one outside':'')+' · '+n.left+' dry left',n.text].join('\n')).join('\n\n')
  }
}
function actions(c,add) {
  if(c.at===station)return cableActions(c,add)
  invitation(c,add)
  const f=c.f,h=f.house,p=f.panel
  const say=action(add,'Hare Month')
  if (!f.started) {
    if (!available(c)||(!local(c)&&c.at!=='hungerpitLip')) return
    const label=({field:'The ears under the hedge',bear:'Four bodies in one bed',ford:'The door in the river'})[calling(c)]||'Remember the hunger at Rill'
    say('start',label,'Begin a story of famine, violent loss and the army that took the grain. Your choices decide who lived.',()=>{
      f.started=true
      f.panel='now'
      const family=c.past==='field'?'You grew up there.':
        'It was the house that took you in, back when you had no bed of your own. When Bet called her children in you went with them. She never drew a distinction. Neither did you.'
      c.log(first(c)+'\n\nRill. Forty houses and a single long field running downhill to the mill. '+family+'\n\nAfter the army came for the grain there were seven weeks before the last of you got up and walked out. You have never gone back. Now Rusk’s kitchen is on the road again.')
    })
    return
  }
  if (p==='closed') {
    if (f.word&&f.end!=='master'&&!['inn','green'].includes(c.at)) return
    if (f.muted && c.at!=='inn') return
    say('open',f.muted?'Take up Hare Month again':intro(c),'Open Hare Month. No time passes until you choose to act.',()=>{
      f.muted=false
      f.panel=f.bank?'bank':f.end?'last':'now'
      c.log(f.end?'It’s the small things that come back.':first(c))
    })
    return
  }
  if (p==='raid') return raid(c,add)
  if (p==='bank') return bank(c,add)
  const back=f.end?'last':'now'
  const go=(key,label,to,hint='',text='You look up and the room is different.')=>say(key,label,hint,()=>{f.panel=to;c.log(text)})
  go('close','Put it out of your head','closed','Return to ordinary play. Your choices are kept.','One breath, then another. The present comes back.')
  if (p!==back) go('now','Back to the present',back)
  if (p==='rules') return
  if (p==='read') {
    for (const [n,label] of [[-1,'Previous trace'],[1,'Next trace']]) {
      if (f.line+n>=0&&f.line+n<f.seen.length) say('read'+(n+1),label,'',()=>{f.line+=n;c.log('Another piece fits against it.')})
    }
    return
  }
  if (p==='table') return
  if (p==='plan') {
    if (contact(c)>=0) go('man','Speak to the crew','crew')
    return
  }
  if (p==='crew') return meet(c,add)
  if (p==='mind') go('back','Back to the kitchen','then')
  if (p==='then'||p==='mind') return memory(c,add)
  if (p==='last') {
    last(c,add)
    order(c,add)
  } else {
    if (h.week<7) go('then','Rill · '+weeks[h.week][0],'then','Return to week '+(1+h.week)+' of the famine. No time passes here.','The smell of the stone floor hits you as you come in.')
    if (ready(f)&&camp(c)===c.at) say('camp','Slip between the wagons','Approach Rusk. Risk 5 health. A failed attempt can be repeated.',()=>start(c))
    trace(c,add)
    if (contact(c)>=0) meet(c,add)
    go('plan','Follow Rusk’s kitchen','plan','Four trails, contacts and the next three stops.')
    go('rules','How the hunger works','rules','Surviving the past and following the wagon today.')
  }
  const extras=action(add,'Remember')
  if (h.nights.length) extras('table','The seven suppers','What you put in each bowl.',()=>{f.panel='table';c.log('You can name every mouthful.')})
  if (f.seen.length) extras('read','Review the traces','Read what you learned on the road.',()=>{f.line=f.seen.length-1;f.panel='read';c.log('You work back from the most recent sighting.')})
  extras('mute','Leave this at the inn','Hide Hare Month everywhere else. No further memories until you resume at the Fox and Firkin.',()=>{
    f.muted=true;f.panel='closed';c.log('You leave the things you have collected upstairs at the Fox.')
  })
}

export default {
  id:'hunger',title:'Hare Month',needs:['path','march'],places,items:{...items,...goods},actions,scene,tests,
  guide:{at:'inn',text:'In Training, choose “Before the harvest” as your past or take a Wild calling. Remember the last seven weeks of Rill.'},
  init:()=>({
    house:home(),cable:null,started:false,panel:'closed',muted:false,instinct:[],heard:[],seen:[],line:0,
    trail:[0,0,0,0],crew:[0,0,0,0],paper:false,pass:false,boat:false,
    raid:null,soupStop:-1,fails:0,free:false,bank:false,end:'',parted:['','','',''],word:'',collection:'',
  }),
  after(c,a,previous) {
    const f=c.f
    if (!f.started||f.muted) return
    if (a.id.startsWith('hunger:')) {
      if (f.panel==='bank') f.bank=true
      if (f.end) f.bank=false
      return
    }
    if (f.raid) leave(c)
    f.panel='closed'
    ordinary(c,a,previous)
  },
  defeat(c) {
    if (c.f.started) {c.f.raid=null;c.f.panel='closed'}
  },
  journal(c) {
    const f=c.f
    if (!f.started||f.muted) return
    if(f.cable?.trip)return 'A basket is tied off at Rill. Return through Hartwood. Span '+(f.cable.trip.step+1)+'.'
    if(f.end==='master'&&!f.collection&&f.word)return 'Hare Month · Rusk’s first order is still waiting in the Red Cantons.'
    if(f.word)return
    if (f.end) return 'Hare Month · '+[1,2,3].filter(i=>!f.parted[i]).length+' left to find. Open Hare Month for their whereabouts. Return to Rill through Hartwood.'
    if (f.bank) return 'Rusk is waiting at the water.'
    return 'Rill · '+f.house.week+'/7 weeks. '+leads(f)+'/4 trails. Need two. '+(ready(f)?timetable(c):'Look for signs at the inn, Green, market and quay.')
  },
}
