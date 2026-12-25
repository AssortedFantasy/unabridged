// Permanent identities for crossovers: form:changed plus one of form:root,
// form:fang, form:flame, form:wing, form:eye, form:shell. c.wears('formVeil')
// means the human day face currently suspends physiology and bonuses.
// All external stock and equipment is in form/vat.mjs. Keep the body field
// private. Grafts leave the species unchanged. No changes without signatures.
import {signs} from './brew/signs.mjs'
import {chemicals,lab,vats,vesselScene,close,ess,elixirs} from './form/vat.mjs'
import {wounded,tone,changed,travel} from './form/body.mjs'
import {tact} from './brew/matter.mjs'
import root from './form/root.mjs'
import fang from './form/fang.mjs'
import flame from './form/flame.mjs'
import wing from './form/wing.mjs'
import eye from './form/eye.mjs'
import shell from './form/shell.mjs'
import {ward,wardScene,wardState,scentState,scentScene,burrow,papers,shift,lead} from './form/ward.mjs'
import {ancientState,inSea,underActions,underAfter,seaHint,relics} from './form/mouth.mjs'
import {tests} from './form/tests.mjs'

const vatChoice=f=>['part0','part1','part2','part3','add','forge','turn'].includes(f.where)
const bodies=[root,fang,flame,wing,eye,shell]
const organs=[
  ['Taproot',{wild:1,rain:2},'Recover three health whenever you train Wild.',
    'It grows in a circle under the sole of the left foot. You will always know roughly how far you are from water.'],
  ['Second tongue',{blade:1,might:1},'Produce two drowned teeth when you take damage.',
    'A sharp bud under the jaw. You can taste a trace of copper even in clean water.'],
  ['Pupil of fire',{warmth:2,fire:2},'Recover one sun coal after each payment of at least 4 coin.',
    'She fixes a black pane over the pupil so it doesn’t show through the day face. When you look at something hot it opens like a little window.'],
  ['Kite bone',{speed:2,sail:1},'Three free crossings on linked roads each day. Cancels one hour on each.',
    'A bone like a long flute goes in under the shoulder blade. It hums even in a light wind.'],
  ['Sieve',{lore:1,sight:1},'Gain one ink and one extra XP in the first skill you train each day.',
    'The filter goes between the ears. It only lets the interesting things through. For the first hour under your bandages you can hear rain falling on two roofs.'],
  ['Bell stone',{guard:1,vigor:3},'Wake from every rest with two spent earth.',
    'A little musical weight at the end of the spine. The first time you fall asleep you are woken by the sound of a door standing open in the wind.']
]
const consultation=[
  '“The first woman I saw go over was a woman the size of my mother. The next time I saw her it was picking time. Her son was in a harness slung from one of her arms. She had buried her feet so deep there was a row of daisies where her heels should be.”',
  '“A good occupation for people who like to balance the books. Four on the head for introductions, a few in the cuffs to do the work. I saw one of them once in the street carrying his own boot. The foot had decided to go to the music.”',
  '“The miners’ guild used to offer it on the morning you left the pit for good. It meant another twenty years underground. All the fire you could eat and an extra penny a day if your wife carried the coal herself.”',
  '“You might be tempted to go everywhere at once. The first time you start to dry out, think about what water means. Take a piece of fruit and sit somewhere quiet and let it fall into your mouth. You can do a whole field more good than a river.”',
  '“When I was a little girl I had a mirror against the wall, facing the table. On Sundays I put out a second place. When my mother died someone turned it round without asking. The next morning there was a spoon on the other side.”',
  '“A stone woman on a hill once reached down and handed me something. It was a yellow egg with the print of a leaf on one side, very old and terribly light. I’ve often wondered if it was hers.”'
]
const grafted=f=>f.organ>=0
const hasBody=f=>f.kind>=0
const awake=c=>hasBody(c.f)&&!c.wears('formVeil')
const shots=(c,f=c.f)=>f.day===c.day?f.uses:0
function altered(c){
  const f=c.f,t=bodies[f.kind].stats(c,f.body)
  if(grafted(f))for(const [k,n]of Object.entries(organs[f.organ][1]))t[k]=(t[k]||0)+n
  return t
}
function trigger(c,a,p){
  const f=c.f
  switch(f.organ){
    case 0:if(c.hp<c.maxHp&&c.state.xp.wild>p.xp.wild){c.heal(3);c.log('The little root tastes rain. You feel stronger.')}break
    case 1:if(wounded(c,p)){c.give('brewMolar',2);c.log('Two drowned teeth fall from the second tongue.')}break
    case 2:if((a.cost.coin||0)>=4){c.give('formCoal');c.log('A sun coal falls into your change.')}break
    case 3:if(a.hint.includes('Kite bone −1h')){f.uses=1+(f.day===1+Math.floor(p.hour/24)?f.uses:0);f.day=1+Math.floor(p.hour/24)}break
    case 4:{
      const k=changed(c,p)[0]
      if(k&&f.day!==c.day){
        f.day=c.day;c.xp(k);c.give('ink')
        c.log('A dark drop from the ear. One ink and one more '+k+'.')
      }
      break
    }
    case 5:if(a.id==='rest'){c.give('brewDross',2);c.log('Two pellets of spent earth are caught in the sheets.')}break
  }
}
function treatment(c,add){
  const f=c.f
  if(!f.signed)add('read','Read Marta’s book',{group:'Bath book',hours:0,hint:'How to change. No commitment.'},()=>{
    f.started=f.signed=true;c.log('Between the pages of the register people have left photographs, old trade cards, a shoe buckle, little falls of hair tied with bits of silk. Anything to remember them by. Many are signed in two hands.\n\n“I’ve never put anybody back,” says Marta. “People have asked. Some wanted a different life. Some wanted ten minutes to pick up their children. I make them a face for that. It lasts as long as you wear it.”\n\nBuild a firebox and gauze in the steam vault. A pure salt from Blue Pottle yields four grains of its sign. Distil three pure grains into an essence. Read about each body before committing. Afterwards, a second essence and lying blood can grow an extra organ.')
  })
  if(!hasBody(f)){
    if(f.try>=0){
      const i=f.try,s=bodies[i],k=ess(i)
      add('cancel','Put the papers away',{hours:0,group:'Signature'},()=>{f.try=-1;c.log('Marta wipes the end of the pen. “If you have to think, take the time.”')})
      add('sign','Sign for '+s.short+' · permanent',{group:'Signature',cost:{[k]:1},hours:4,hint:'No second change. A wearable day face suspends your traits and habits. '+s.offer},()=>{
        f.kind=i;f.try=-1;f.body=s.init();f.started=true;f.open=true
        c.give('formVeil');c.mark('changed','Took another body');c.mark(signs[i].toLowerCase(),'Became '+s.title.toLowerCase())
        c.log('You sign on the line for the deceased, then again at the foot of the page under trades and new arrivals. Marta folds the book shut. “If you want me to stop, now is the time.”\n\n'+s.birth+'\n\nYou receive the day face. Equip it on your head to suspend the new body’s traits and burdens. Remove it to resume them. There is a question still to settle in the long ward.')
      })
    }else for(const [i,s]of bodies.entries())add('try'+i,'Consider '+s.title.toLowerCase(),{hours:0,group:'Other bodies',hint:elixirs[i]+' · '+s.offer},()=>{
      f.started=true;f.try=i;c.log(consultation[i]+'\n\n'+s.offer+' Nothing happens until you sign. A pure '+signs[i]+' salt yields enough grains for '+elixirs[i]+' in the steam vault.')
    })
  }else{
    if(!c.has('formVeil'))add('veil','Ask for a new day face',{group:'Ward',hours:1,hint:'Marta always keeps spares.'},()=>{
      c.give('formVeil');c.log('“It’s a good thing I kept your measurements.” She slips you a round packet wrapped in old linen.')
    })
    if(!grafted(f)){
      if(f.try>=0){
        const i=f.try,d=organs[i],cost={[ess(i)]:1,formLife:1}
        if(tact(c)<5)cost.formWire=1
        add('graft','Permanently grow '+d[0].toLowerCase(),{group:'A second nature',cost,hours:3,hint:tone(d[1])+'. '+d[2]+' Heart + Speech 5 saves heel wire.'},()=>{
          f.organ=i;f.try=-1;c.mark('graft','Grew a second nature');c.log(d[3]+' '+d[2])
        })
        add('cancel','Wait before grafting',{hours:0,group:'A second nature'},()=>{f.try=-1;c.log('Marta puts away the little kite-shaped knife.')})
      }else if(f.grafts){
        for(const [i,d]of organs.entries())if(i!==f.kind)add('organ'+i,d[0]+' · '+elixirs[i],{group:'A second nature',hours:0,hint:tone(d[1])+'. '+d[2]},()=>{
          f.try=i;c.log('“One more sign. That’s all I can promise you.” You need '+elixirs[i]+', lying blood and, below Heart + Speech 5, heel wire.')
        })
        add('foldlist','Put away the drawings',{hours:0},()=>{f.grafts=false;c.log('A drawing of the liver slips out and floats down like a leaf.')})
      }else add('grafts','Consider an extra organ',{group:'Ward',hours:0},()=>{f.grafts=true;c.log('She unties the ribbon round the drawings. “Some people find this helpful. For the drawbacks.”')})
    }
  }
  if(c.has('formCharge')||c.has('formScale'))add('mourn','Paint a mourner’s face',{group:'Ward',cost:{formCharge:1,formScale:1},hint:'A headpiece with Heart, Speech and Stealth. Leaves the Changed body active.'},()=>{
    c.give('formMourner');c.xp('craft',2);c.log('You wet a sliver of cold glass with the varnish and look into it. A person you could almost name looks back. Marta puts a loop of string at each temple.')
  })
  if(c.hp<c.maxHp&&c.has('formMilk'))add('milk','Drink walking milk',{group:'Ward',cost:{formMilk:1},hours:0,hint:'Restore all health.'},()=>{c.heal(c.maxHp);c.log('You are very thirsty when you are done, but the pain has gone.')})
}
function face(c){
  const f=c.f
  if(!hasBody(f)){
    return f.try>=0?consultation[f.try]+' '+bodies[f.try].offer+' This change is permanent. Sign only after choosing your body.':'Marta keeps a book of the lives people have chosen. You can study it without signing. Each bath requires one essence from the steam vault, two doors down from Blue Pottle.'
  }
  return 'Two signatures in the book in your own hand. '+(grafted(f)?organs[f.organ][0]+' · '+organs[f.organ][2]:'Return with lying blood from the vault and a second essence if you want a graft.')
}
function summary(c){
  const f=c.f,s=bodies[f.kind]
  if(!awake(c))return 'The day face hides your '+s.short.toLowerCase()+' body. Physiology and traits paused. Remove it under Equipment.'
  return s.title+' · '+tone(altered(c))+'.'+(grafted(f)?' '+organs[f.organ][0]+(f.organ===3?' · '+(3-shots(c))+' crossings left':'')+'.':'')+'\n\n'+s.view(c,f.body)
}
export default {
  id:'form',title:'The Second Bath',needs:['brew','path'],
  guide:{at:'fen',text:'Through Blue Pottle, find the wash house. Distil strange materials and decide if you want to spend the rest of your life in another body.'},
  items:{...chemicals,...papers,...relics},
  places:{
    formBath:{name:'The wash house',links:['brewHouse'],desc:'A woman in a short dress is on her knees sponging out a bath. A little red stain keeps coming back at the plug. In a chair with its back to the wall sits a man in an empty suit of clothes.'},
    formBefore:{name:'An opening in the dark',desc:inSea,links:[]},
    formBurrow:{name:'Under the smell',links:[],desc:burrow},
    formWard:{name:'The long ward',links:['formBath'],desc:'White bed frames along two walls. A row of photographs showing the bowls of small children, the spoon marks still visible inside the wood. The boiler next door kicks twice and starts again.'},
    formVat:{name:'Steam vault',links:['formBath'],desc:'The last fitter left his traces here. A heel mark in a slab of lead, a piece of dry sponge, a careful list of every screw in the place and where it came from.'}
  },
  init:()=>({started:false,signed:false,kind:-1,organ:-1,body:null,det:wardState(),ancient:ancientState(),scent:scentState(),vat:vats(),open:false,where:'',sort:-1,page:0,try:-1,grafts:false,day:0,uses:0}),
  scene(c){
    const f=c.f,parts=[]
    const smell=scentScene(c);if(smell)parts.push(smell)
    if(c.at==='formBath')parts.push(face(c))
    if(c.at==='formWard')parts.push(wardScene(c))
    if(c.at==='formVat')parts.push(vesselScene(c))
    if(f.open&&hasBody(f)&&!vatChoice(f))parts.push(summary(c))
    return parts.join('\n\n')||undefined
  },
  actions(c,add){
    const f=c.f
    if(c.at==='formBath')treatment(c,add)
    if(c.at==='formWard'||f.det.talk)ward(c,add)
    if(c.at==='formVat'&&(!f.where||vatChoice(f)))lab(c,add)
    if(!hasBody(f))return
    underActions(c,add)
    const s=bodies[f.kind]
    add('body',f.open?'Close body controls':s.short+' · body',{group:'Body',hours:0,hint:awake(c)?s.offer:'Day face on. Remove it to use your abilities.'},()=>{
      close(f);f.open=!f.open;c.log(f.open?summary(c):'You turn your attention outwards.')
    })
    if(f.open&&awake(c)&&!vatChoice(f))s.act(c,f.body,add)
  },
  bonuses(c){
    if(awake(c))return altered(c)
  },
  modify(c){
    if(!awake(c))return
    const f=c.f,m=bodies[f.kind].change?.(c,f.body)
    if(f.organ!==3||shots(c)>=3)return m
    return a=>{
      m?.(a)
      if(travel(a)&&a.hours){a.hours--;a.hint+=(a.hint?' · ':'')+'Kite bone −1h'}
    }
  },
  tick(c,from,to){
    if(awake(c))bodies[c.f.kind].tick?.(c,c.f.body,from,to)
    else if(c.f.kind===1){
      for(const job of [c.f.body.brood,c.f.body.work])if(job&&job.due>from)job.due+=to-from
    }
  },
  after(c,a,p){
    const f=c.f
    if(f.where&&(c.at!==p.at||a.id==='wear:formVeil'))close(f)
    if(f.det.talk)shift(c,a,p)
    if(f.ancient.run||f.ancient.recovered)underAfter(c,a,p)
    if(!awake(c)||p.flags.form.kind<0||p.gear.head==='formVeil'||a.id.startsWith('wear:')||a.id.startsWith('remove:'))return
    bodies[f.kind].after?.(c,f.body,a,p)
    if(grafted(f))trigger(c,a,p)
  },
  defeat(c){c.f.ancient.run=null;if(c.f.where)close(c.f)},
  journal(c){
    const f=c.f
    if(hasBody(f))return (awake(c)?bodies[f.kind].title:'Wearing the day face')+'. '+(grafted(f)?organs[f.organ][0]+'.':'Grow another organ in the wash house with lying blood and a second essence.')+' '+lead(c)+' '+seaHint(c)
    if(f.started)return 'The Second Bath, through Blue Pottle. Fit a firebox and gauze in the steam vault. Dissolve one pure salt and draw a bodily essence.'
  },
  tests
}
