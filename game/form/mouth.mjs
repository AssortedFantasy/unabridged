// 5 movements of the animal. Feet consume written words, including
// punctuation but counting only letters. The sense changes with the path.
// + food, * heart (a mandatory landing), ! tooth, ~ a memory to take home.
// A colon in this file is just punctuation. Names and calls enter only as
// values. No player input is interpreted as a marker or parsed for commands.
const departure='I had a dream in !which somebody was *waiting for me in the +hot kitchen. I found a ~coat on a nail. The !sleeves were moving in it. I put my *hands in.'
const returns={
  '':'This was the bench. Here was the !hound, her first *litter in the +dark. All the little mouths were busy except the ~last. I gave it my *name.',
  court:'The !groom exhales. I breathe in the *last of him. There is still one +high note in the ~chapel and I am standing in its *way.',
  field:'We used to bury *bread under the hearth when the +rain came. Come !early to the ~field. Come out in the *open with your mouth full.',
  cell:'Inside the *coat between head and +hand the world is much the same as ever. We can still !hear the ~cry. This is where *justice ends.',
  siege:'In the *gut of the !drum I find a +warm little boy with his ~knees to his chest. I give him the *order. Fall out. Fall out.',
  chart:'Here the *street curves back on itself like a +small child at the !breast. On the ~door in a strange hand a drawing of the *street.',
  mill:'In the *dark he gives me his other +hand. Put this to !work too. I have a ~dream that one day there will be *nothing of me left.'
}
const reunions={
  fawn:'Brood smell. +Salt at the *nipple. !Heat of a father in the fur. Mouth against ~mouth pushing *air against air. No such thing here as !alone.',
  fed:'Teeth in the !roof of the *mouth. Teeth in the jaws of the +young. Tooth by ~tooth the !house is broken down and *taken into the flesh.',
  skin:'The *skin is too !small for a world. Tear it. +Water through the hole in the ~world. Little *hooves through the hole in the water. Run.',
  feral:'Wet *green. A skin comes off in the !briars. A throat catches the +mist. In a ~hide as thin as an ear the whole *forest is thundering.'
}
const sea='A *lip. The light is in the +water and the !water is inside the skin. A *line of ~milk moving. All round it the !arms go out to *feed.'
const end='Here. *Here here. !Here. Warm here. +More *here. Warm wet. ~After. Before. *Here. !Here. Here. Here. +More here. *More.'
const titles=['The room remembers','Backwards through the house','Young of the animal','Outside is in','']
const centers=['the coat','the last ordinary day','the litter','the edge','here']
const translate=markup=>markup.split(' ').map(s=>{
  const flag='!+*~'.includes(s[0])?s[0]:'',word=flag?s.slice(1):s
  const n=word.replace(/[^a-z]/gi,'').length
  return {word,flag,n,leg:(n-1)%4+1}
})
export function textFor(past,mode){
  return [departure,returns[past]||returns[''],reunions[mode]||reunions.fawn,sea,end].map((line,i)=>({line:translate(line),title:titles[i],name:centers[i]}))
}
export function cost(d,x){
  return 1-(x.flag==='+'?2:0)+(x.flag==='~'&&!d.soft?1:0)
}
export function move(legs,n,x){
  const a=legs.slice()
  a[a.indexOf(n)]=x.leg
  return a.sort((a,b)=>a-b)
}

// form:before is the first successful migration. form:all records the
// optional feat of bringing back every memory in one body. Nothing spent on
// death but normal defeat costs and the run. An old verdict can still enter.
import {cash} from './body.mjs'
const feats=['pollen','society','boiler','drought','likeness','wall']
export const ancientState=()=>({run:null,tries:0,word:'',seen:false,scar:0,best:[],recovered:false,poem:'',dance:[1,2,3,4],steps:0,gestures:0})
export const relics={
  formBelly:{name:'The first belly',slot:'back',tags:'quest',traits:{vigor:7,spirit:2},desc:'Equip to read timed activity as a string of feeding motions. Match four leading words to grow another life. See Body.'},
  formUnder:{name:'The little animal before everything',slot:'mount',tags:'quest',traits:{sail:3,stealth:3,wild:2,speed:2},desc:'The water you carry in your blood remembers how to go out and bring things home. Doubles the yield of the first belly.'}
}
const active=f=>f.ancient.run
const career=c=>c.done('form:'+feats[c.f.kind])
const eligible=c=>c.f.det.house&&(career(c)||c.done('form:graft')||c.done('brew:born'))
const night=c=>c.time>=21||c.time<5
const word=c=>c.f.scent.word||'heel'
const ink=c=>c.f.ancient
const sizeOf=s=>((Math.max(1,s.replace(/[^\p{L}]/gu,'').length)-1)%4)+1
function label(x){
  return x.flag==='!'?'tooth':x.flag==='*'?'beat':x.flag==='+'?'milk':x.flag==='~'?'memory':''
}
// Breathing, wound protection and alterations to locomotion are sampled
// on entry. Field equipment, prepared draughts and healing still work.
function inheritance(c){
  const f=c.f,q=f.scent,g=q.gift||{},b=f.kind,j=c.job
  const clean=Object.keys(c.state.gear).length===0
  let air=41+Number(career(c))+Number(c.done('form:graft'))+Number(c.done('brew:born'))+Number(f.det.trust>=3)+(clean?2:0)
  if(c.done('brew:square'))air+=2
  if(g.head>=3)air++
  if(j==='bear'||j==='field'||j==='ford'||j==='wolf')air+=2
  const soft=f.det.mode==='fawn'||!!g.soft||c.done('brew:kin')||j==='house'||j==='oath'
  const coat=(f.det.mode==='feral'?1:0)+Number(!!g.brace)+Number(j==='ward'||j==='hand')+Number(f.organ===5)
  const twist=Number(c.done('brew:hunter'))+Number(f.det.mode==='fed')+Number(!!(g.tooth||g.bite))+Number(j==='edge'||j==='waste')+Number(f.organ===1)
  const spare=Number(f.det.mode==='skin'||!!g.shed)+Number(['palm','salt','clock','join'].includes(j))+Number(f.organ===3)
  const see=!!g.knowledge||['folio','oracle','glass','barter'].includes(j)||c.trait('sight')+c.trait('assay')>=5||f.organ===4
  return {soft,coat,twist,spare,see,air,clean,kind:b,hold:1+Number(!!(g.echo||g.still))+Number(f.organ===0),
    ash:1+Number(f.organ===2),legs:[1,2,3,4],used:false,trace:[],piece:0,at:0,meals:[],heard:[],book:'',rest:0,knotted:0}
}
const stations=[
  'The body you were given could speak. The one you have made speaks with borrowed bits of it. Here there is no such distinction. A stomach has fastened itself by one end to the beginning of a sentence. In a moment it will have eaten enough to move. The stomach is you.',
  'In the mouth now are several milk teeth, a small bell, a thumb wrapped in paper and a penny saved for a fair. Each is a perfectly good way to tell how old you are. There are so many more ways than years.',
  'Between the upper and lower jaws, on the floor of a warm cave: the young of the animal whose jaws these are. The jaws are yours. So are the young. One of them is quietly chewing up the string which keeps the lower jaw on.',
  'Mouth at both ends. Held in place by hooks of light. Under every hook a different flesh. If one could turn right round. Be the inwardness. Taste the light instead.',
  'old old. soft. under. no inside. here.'
]
const organDescriptions=[
  'An orchard can put down roots once, planting a duplicate of its shortest foot to replace its longest.',
  'Beetles split. Once, divide the largest foot into two smaller feet. Keep both.',
  'A furnace can burn a landing once. Take 3 air back. The next tooth hurts more.',
  'A cloud can invert the lengths of all its feet once. One becomes four, two becomes three and vice versa.',
  'A reflection can recover the exact feet it brought to this passage once, keeping its new position.',
  'Stone can refuse the next change of length once. Use only for a natural stride.'
]
function balance(d){
  const gifts=[]
  if(d.coat)gifts.push(d.coat+' tooth shields')
  if(d.twist)gifts.push(d.twist+' free breaks')
  if(d.spare)gifts.push(d.spare+' old feet')
  if(d.soft)gifts.push('gentle memories')
  if(d.see)gifts.push('far sight')
  return gifts.join(' · ')
}
const shape=s=>s.join(' ')
const story=(c,d)=>textFor(c.f.scent.past,c.f.det.mode)[d.piece]
function showEnd(c,d){
  return 'here.\n\n'+d.meals.map(k=>'here '+k.toLowerCase()).join(' ')+'\n\n'+
    'What went all that way? '+d.heard.join(' ')+'\n\n'+(d.meals.length===5?'All five things remember the way out.':'There are sounds missing in the head. You have '+d.meals.length+' of five memories. A life can go a long way with less than that.')
}
export function inSea(c){
  const d=active(c.f)
  if(!d)return 'Something vast turned over in its sleep. Follow the wet thread up.'
  if(d.piece===5)return showEnd(c,d)
  const s=story(c,d)
  const row=s.line.slice(d.at).map((x,i)=>x.flag+x.word+(d.see||i<4?'·'+x.leg:'')).join(' ')
  return (s.title?s.title+' · ':'')+'air '+d.air+' · feet '+shape(d.legs)+' · '+d.meals.length+' memories\n\n'+row+
    '\n\n* land here · + milk · ! tooth · ~ memory. Finish on the last word. '+(d.lock?'Stone foot fixed. ':'')+balance(d)+
    (d.last?'\n\nIn the gut · '+d.last:'')
}
function reveal(c){
  const q=c.f.scent
  const text=q.verse?'Det’s voice. “'+q.verse+'.”':q.word?'The name you taught Det. “'+q.word+'.”':c.name+' written in a hand which never grew fingers.'
  return text+' On the underside of the empty bed something has written the beginning of your life. The first sentence is being consumed even as you watch.'
}
function endRun(c,msg,damage){
  c.f.ancient.run=null
  if(c.at==='formBefore')c.move('formWard')
  if(damage)c.hurt(damage)
  c.log(msg)
}
function under(c,add){
  const a=ink(c)
  if(!eligible(c)){
    if(c.f.det.house&&!a.seen)add('underside','Put the bed on its side',{hours:0},()=>{
      c.log('A series of little illustrations underneath. A made animal. Someone who has finished the work of a lifetime in a strange body. Someone with an extra organ. Under each, the same picture of the moon between nine at night and five in the morning. You need only live one of these lives.')
    })
    return
  }
  if(!a.seen){
    if(night(c))add('underside','Read with your whole face',{hours:0,hint:'Discover what keeps biting the underside of the bed.'},()=>{
      a.seen=true;c.log(reveal(c))
    })
    else add('noon','Put an ear under the bed',{hours:0},()=>c.log('Chewing? Only a little movement of wood on wood. The nurse says it is worse at night, from nine till five.'))
    return
  }
  const d=inheritance(c)
  add('before','Get down into the writing',{group:'Under the bed',hours:0,hint:'Danger. '+d.air+' air. '+balance(d)+'. The teeth can kill. Time outside the crawl spends air. Withdraw freely.',
    disabled:c.wears('formVeil')?'Take off the day face.':!night(c)?'Only from 21:00 until 05:00.':''},()=>{
    a.run=d;a.tries++;c.f.open=false;c.move('formBefore')
    d.start=d.legs.slice()
    c.log(stations[0]+'\n\nSpend one air per landing. Your foot grows to the length of the word it eats. Count letters in fours. A fifth letter gives length one again. Land on every star and the last word. You never get new feet between passages. If you miss a necessary length, a break spends two extra air and may hurt you. Read “How to crawl” any time.')
  })
  add('know','Feel the inherited organs',{group:'Under the bed',hours:0},()=>{
    c.log('You will start with '+d.air+' air. '+balance(d)+'. '+organDescriptions[d.kind]+'\n\nMake a little life at Blue Pottle, grow a graft, finish the work of your kind, earn Det’s trust. Each gives an extra breath. The whole book of marriages gives two. Go with no gear at all for two more. Det’s parting and the way you found the burrow change your instincts. Work with your hands, on the roads, or in the sleep of winter and different things will come naturally to you. Take a good look at the gifts before entering.')
  })
  if(a.best.length)add('scratches','Look at your scratch marks',{group:'Under the bed',hours:0},()=>{
    c.log('Longest reach in landings · '+a.best.join(' ')+' (“!” means break). A change of shape can alter the path. '+(a.poem?'The belly sings · '+a.poem:''))
  })
}
function controls(c,add,d){
  const group='Old body'
  if(!d.used){
    const text=organDescriptions[d.kind]
    add('special',['Take root','Split the longest foot','Burn the last word','Turn with the air','Recover the reflection','Harden your foot'][d.kind],{hours:0,group,hint:text,
      disabled:d.kind===1&&d.legs.at(-1)<2?'Need a length of at least two.':d.kind===2&&!d.last?'Eat a word first.':''},()=>{
      d.used=true
      if(d.kind===0)d.legs[d.legs.length-1]=d.legs[0]
      if(d.kind===1){
        const x=d.legs.pop()
        d.legs.push(Math.ceil(x/2),Math.floor(x/2))
      }
      if(d.kind===2){d.air+=3;d.burn=true}
      if(d.kind===3)d.legs=d.legs.map(x=>5-x)
      if(d.kind===4)d.legs=d.start.slice()
      if(d.kind===5)d.lock=true
      d.legs.sort((a,b)=>a-b)
      c.log('The other life is still there in the dark, with you. '+text+' Feet · '+shape(d.legs)+'.')
    })
  }
  if(d.hold)add('remember','Say a sound from home',{group,hours:0,input:{label:'The sound you and Det shared',limit:32,initial:''},
    hint:'Exactly remembered · grow foot 1 and recover one air. A mistake draws blood. '+d.hold+' attempts.'},v=>{
    d.hold--
    if(v.toLowerCase()===word(c).toLowerCase()){
      d.legs.unshift(1);d.air++
      c.log('“'+v+'.” Not a mouth left on earth capable of that sound. Yet all round you small things are running towards it. You put out one more foot.')
    }else{
      c.hurt(3)
      c.log('Something turns right round and spits it back out with a bit of throat attached. Wrong animal. It wanted “'+word(c)+'”.')
    }
  })
  if(d.spare&&d.lastFeet)add('spare','Pull an old skin over the feet',{group,hours:0,hint:'Restore lengths from before the last landing · '+shape(d.lastFeet)+'. '+d.spare+' old skins.'},()=>{
    d.legs=d.lastFeet.slice();d.spare--;d.lastFeet=null;c.log('They hurt a little. You have outgrown them. Feet · '+shape(d.legs)+'.')
  })
  if(d.ash&&c.has('brewStar'))add('sipabsence','Swallow an absence',{cost:{brewStar:1},group,hours:0,hint:'Two more air. '+d.ash+' salt doses left.'},()=>{
    d.ash--;d.air+=2;c.log('A space opens where the grain falls. Two more air.')
  })
}
const outcomes=[
  'You wake with your hand closed round a handful of air. You had brought up a whole life and let it out between your fingers. Out near the stone bird somebody is learning to say your name as if it were a new kind of tree.',
  'When you sit up there is an extra layer under the sheet. A dress made of the words that came all the way down to the sea with you. You try it on. You are soon sick on the floor, and very happy.',
  'On the way up one of the young puts its head out. After so long with nothing but teeth you cannot bear that little head to be hurt. You let go of the line and give it both hands.\n\nIt has carried you. You can feel its solid, impossibly old weight under you. It remembers every way of walking that ever worked.'
]
function back(c,add,d){
  const all=d.meals.length===5
  add('outBefore',all?'Carry the little one up':'Take the things you remember',{hours:0,hint:'Keep the First Belly.'+(all?' The little animal will carry you.':' You can return to look for all five.')},()=>{
    const a=ink(c)
    if(!c.has('formBelly'))c.give('formBelly')
    c.mark('before','Came up from a time before the body')
    if(all){
      if(!c.has('formUnder'))c.give('formUnder')
      c.mark('all','Brought five memories out of the sea')
    }
    if(!a.poem||all)a.poem=d.heard.join(' ')
    a.recovered=true
    const msg=outcomes[all?2:d.meals.length?1:0]+'\n\n“'+a.poem+'.”\n\nYou can wear the First Belly on your back to feed on the first word of other tasks.'
    endRun(c,msg,0)
  })
}
function markTrail(c,d){
  const a=ink(c)
  if(d.trace.length>=a.best.length)a.best=d.trace.slice()
}
function costText(r){
  return (r.air<0?'Gain '+(-r.air):'Spend '+r.air)+' air.'+(r.damage?' Up to '+r.damage+' damage.':'')+
    (r.takeTwist?' Use a free break.':'')+(r.takeCoat?' Spend a tooth shield.':'')+
    (r.death?' This ends the run!':' Feet → '+shape(r.legs)+'.')
}
function landing(d,s,n){
  const x=s.line[d.at+n-1]
  if(!x)return
  const broken=!d.legs.includes(n),end=d.at+n===s.line.length
  const miss=s.line.slice(d.at,d.at+n-1).some(x=>x.flag==='*')
  const takeTwist=broken&&d.twist>0,takeCoat=x.flag==='!'&&d.coat>0
  const air=cost(d,x)+(broken&&!takeTwist?2:0)
  const damage=(broken&&!takeTwist?6:0)+(x.flag==='!'&&!takeCoat?(d.burn?12:8):0)
  const legs=d.lock&&!broken?d.legs.slice():move(d.legs,broken?d.legs.at(-1):n,x)
  return {air,damage,broken,x,legs,miss,end,takeTwist,takeCoat,death:d.air-air<0}
}
function step(c,d,n,r){
  const {air,damage,x,legs,broken,end,takeTwist,takeCoat}=r
  d.air-=air
  const start=c.hp
  if(damage)c.hurt(damage)
  if(takeTwist)d.twist--
  if(takeCoat)d.coat--
  if(x.flag==='!')d.burn=false
  if(d.lock&&!broken)d.lock=false
  d.trace.push((broken?'!':'')+n)
  d.at+=n
  d.lastFeet=d.legs;d.legs=legs
  d.last=x.word
  if(x.flag==='*'||x.flag==='~')d.heard.push(x.word)
  if(x.flag==='~')d.meals.push(x.word.replace(/[^a-z]/ig,''))
  d.book+=x.word+' '
  markTrail(c,d)
  if(r.death)return endRun(c,'No air. A long cold slide back through the rest of the sentence. Marta tries to force you to take a little water. The cup strikes your teeth.',10)
  const say=broken?'A foot comes off in your hand. '+n+' strides on the broken end. ':''
  const sound=x.flag==='!'?'Something is eating from the other side.':x.flag==='+'?'Fat. Sweet.':x.flag==='~'?'This will have to go back with you.':x.flag==='*'?'A beat in the roof of the mouth.':''
  c.log(say+x.word+' '+sound+(c.hp<start?' Lost '+(start-c.hp)+' health.':''))
  if(end){
    d.piece++;d.at=0;d.trace.push('/');d.last=''
    d.start=d.legs.slice()
    if(d.piece<5){
      c.log('What moved · '+d.book+'\n\n'+stations[d.piece]+(d.piece===2&&c.f.scent.verse?' The note in it broke here. “'+c.f.scent.verse+'.”':''))
    }else c.log('The young have finished eating their way out. A hole big enough for one more. To pass through it you must turn the whole world inside out like a glove.')
    d.book=''
  }
}
function swim(c,add){
  const d=active(c.f)
  if(!d){add('leaveBefore','Climb back into bed',{hours:0},()=>endRun(c,'Feet in the straw. A blanket up to your chin.',0));return}
  if(d.piece===5)return back(c,add,d)
  const s=story(c,d)
  add('leaveBefore','Let go and wake',{group:'The room above',hours:0,hint:'Abandon the migration. No further harm.'},()=>endRun(c,'On the wall the shape of a person is trying to crawl away. You pull it back and have a little sleep.',0))
  add('language','How to crawl',{group:'The room above',hours:0},()=>{
    c.log('Go the length of one of your feet, counting the first word as one. The landing replaces that foot with the number of letters in the word, wrapping to 1 after 4. Digits show the new length. Duplicate feet are separate. A leg you don’t have can be broken from your longest one at the price of 2 extra air and 6 damage. Free breaks waive both. Feet persist for all five passages.\n\nTouch every * beat and land on the last word. Each step costs one air. + milk restores two, ! teeth hit for eight. ~ memories cost an extra breath unless gentle, and carrying all five earns a rarer life. Zero air is safe if the next step gives some back. Going negative fails and hurts for ten. Every hour on other tasks such as resting also uses a breath. Don’t leave except to abandon the run.')
  })
  for(let n=1;n<=4;n++){
    const r=landing(d,s,n)
    if(!r)continue
    const key='foot'+n,name=(r.broken?'Break · ':'')+n+' → '+r.x.word+' '+label(r.x)
    add(key,name.trim(),{group:'Feet',hours:0,disabled:r.miss?'Cannot pass a beat.':'',hint:costText(r)},()=>step(c,d,n,r))
  }
  controls(c,add,d)
}
export function underActions(c,add){
  if(c.at==='formWard'&&c.f.det.house)under(c,add)
  else if(c.at==='formBefore')swim(c,add)
  if(c.f.open&&c.wears('formBelly')){
    const a=ink(c)
    add('belly','Feel the first belly',{hours:0,group:'Body',hint:'Four matching words feed it. Current feet · '+shape(a.dance)+' · meals '+a.steps+'/4.'},()=>{
      c.log('On a timed task, count the letters of the first word, wrapping to one after four. If you have that length, eat it, and the last word gives the new length. Four meals make lying blood and recover health. Rotate the feet if stuck.\n\n'+a.poem)
    })
    add('spinfeet','Turn all feet forward',{hours:0,group:'Body',hint:'Shift all lengths by one, four becomes one.'},()=>{
      const a=ink(c)
      a.dance=a.dance.map(x=>x%4+1);c.log('Under your shirt they turn. '+shape(a.dance)+'.')
    })
  }
}
export function underAfter(c,a,p){
  const u=ink(c),d=u.run
  if(d){
    if(c.at!=='formBefore'){endRun(c,'The migration breaks off. Another mouthful of the world comes back to you.',0);return}
    if(a.hours&&p.at==='formBefore'){
      d.air-=a.hours
      if(d.air<0)return endRun(c,'Your body out in the world has used up the last of your air. You wake in the ward with your lungs full of cold water.',10)
      c.log('While you were occupied the animal spent '+a.hours+' air.')
    }
  }
  if(!c.wears('formBelly')||!a.hours||a.id==='wait'||a.id==='rest')return
  const words=a.label.trim().split(/\s+/),first=sizeOf(words[0]),last=sizeOf(words.at(-1))
  if(!u.dance.includes(first))return
  u.dance=move(u.dance,first,{leg:last});u.steps++
  if(u.steps===4){
    u.steps=0
    const n=c.wears('formUnder')?2:1
    c.heal(n*4)
    c.log('The first belly has swallowed four beginnings. A fresh length of you is growing. '+cash(c,{formLife:n,brewDross:n*2})+'.')
  }
}
export function seaHint(c){
  const a=ink(c)
  if(a.run)return 'Follow the five passages under the ward. '+a.run.air+' air. Leave through the thread at any time.'
  if(a.recovered)return c.done('form:all')?'You brought back the little animal.':'Five memories lie under the bed.'
  if(a.seen)return 'The writing under the bed wakes from 21:00 to 05:00.'
  if(eligible(c))return 'Something is chewing the underside of the empty bed at night.'
  return ''
}
