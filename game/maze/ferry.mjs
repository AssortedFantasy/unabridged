import {legs} from './legs.mjs'
import {launch,mapFor} from './board.mjs'

export const got=(f,id,what='a')=>!!f.voyages[id]?.cargo.includes(what)
export const onboard=f=>got(f,'cellar')
const ports={X:'above',D:'in the depths',swallowed:'by mouth'}
export const waiting=f=>Object.keys(legs).filter(id=>id!=='cellar'&&!got(f,id)&&unlocked(f,id))
const unlocks={lift:'cellar',lock:'lift',heat:'lift',fist:'heat',well:'lock',cradle:'well'}
const unlocked=(f,id)=>got(f,unlocks[id])&&(id!=='cradle'||got(f,'fist'))
const docks={
  lift:'Nack crawls out on his knees. Someone in the crowd spits. He lifts his head to see who it was.\n\nFolt points at the rising edge of the glass on a chart of the pits. “It’ll set overhead soon. Get me the strikers at the lock and the school in the hot end. Then we can turn to what’s keeping Madder awake.”',
  lock:'After seven weeks holding the line, Tul the striker and Nack the pit boss meet at last, in the narrow passage to the privies. Each waits three minutes for the other man to give way. A child with six buttons to undo barges between them.',
  heat:'One by one the school tell you their names. Near the end a girl with a hole in each sleeve answers twice. “My brother says thank you, too. He’s been a mouth in the wall since last Sunday.”',
  fist:'You bring the gardener through a service hatch in Madder’s jaw. For the first time the whole street hears his voice without the glass in front of it. “I was up there when they sank the well. I saw what they hauled out.”',
  well:'The smith brings up a little bell, round as a pomegranate. “You can hear this through nine yards of stone. Any deeper and you need to train an animal to carry the sound in its bones.”\n\nMadder shudders from teeth to tail. A second note. Then a third.',
  cradle:'Two calves, still blind, calling through each other in the dark. One by one, the windows on either side of the street go out. Only the heat of Madder’s great artery lights the long road home.'
}
export const equipment={
 plain:['Bare reins','No changes to the board.',{}],
 turn:['Second bridle','One more reversal.',{flip:1}],
 hide:['Cork lining','Enter hot steam twice.',{skin:2}],
 loose:['Moulting oil','Shed a tail as a cask once.',{shed:1}],
 short:['Reef the last room','Start one segment shorter.',{short:true}],
 slip:['Ladder sling','Go ashore even on the early routes.',{split:true}]
}
export function outfit(f){return equipment[f.rig]??equipment.plain}
export function start(c,m){
  const f=c.f
  const kit=m.hunt?{still:c.state.bag.miBell||c.rank('heart')>=3||f.warbler||f.meal==='truth'?1:0}:
    optionsFor(c).includes(f.rig)?{...outfit(f)[2]}:{}
  if(!m.hunt&&f.meal==='truth')kit.flip=(kit.flip||0)+1
  if(!m.hunt&&c.state.bag.cryptChalk)kit.chalk=true
  if(m.id==='drift'){
    if(f.bill[0]===1)kit.split=true
    if(f.bill[1]===0)kit.flip=(kit.flip||0)+1
    if(f.bill[2]===0)kit.skin=(kit.skin||0)+2
    if(f.bill[2]===2)kit.shed=(kit.shed||0)+1
  }
  c.f.menu=''
  launch(c,m,kit)
}
export function finish(c,m,s,port){
  const f=c.f,id=m.id,prior=f.voyages[id]
  const record=prior||{cargo:'',ports:[],best:999}
  const fresh=[...s.cargo].filter(ch=>!record.cargo.includes(ch))
  const newPort=!record.ports.includes(port)
  if(newPort)record.ports.push(port)
  record.cargo+=fresh.join('')
  record.best=Math.min(record.best,s.t)
  f.voyages[id]=record
  f.run=null
  f.menu=''
  c.move(m.hunt?'mazeHouse':'mazeTrain')
  if(!prior){
    c.xp(m.hunt?'heart':'wild',2)
    c.give('coin',m.hunt?3:4)
    if(m.hunt){
      c.log((port==='X'?'Even before the ladder stops shaking Edda has climbed back down. She raps three times on a tooth.':'You sleep in the mouth and wake up at the ladder.')+' A woman in a pilot’s cap steps out between the jaws. Endle takes off his hat and Edda takes off hers. They all have the same big ears.\n\n“Wife,” he says. “Former,” says Folt. Edda looks from father to mother. “Were either of you going to tell me?”\n\nThe woman turns to you. “I need hands. The glass is coming up fast, and there are still people down there.” She pays you three coins in advance.')
      c.mark('mouth','Came back from the red cellar with Edda')
    }else{
      c.log(docks[id]+' Four coins from the ferry purse.')
      if(id==='heat')c.mark('class','Took the school out of the ovens')
      if(id==='well'){
        c.give('mazeBell')
        c.mark('well','Heard an answer in the well')
      }
      if(id==='cradle'){
        f.home=port
        c.mark(port==='D'?'wild':'pens',port==='D'?'Opened the nursery to the deep':'Landed the calves in the upland pens')
        if(port==='D'){
          c.log('The calves slip into the flood one after the other. Folt gives you the deepest thing she owns, a pair of swimming shoes. “If you want to see them again you’ll have to follow.”')
          c.give('mazeShoes')
        }else{
          c.log('Hillside pens, wet straw and the slow business of learning to eat from a hand. Folt hands over her own calving gloves. “You’ll want these come teething time.”')
          c.give('mazeMitts')
        }
      }
    }
  }else c.log('Back across the sounding in '+s.t+' beats. Best crossing here, '+record.best+'.')
  const finds=fresh.filter(ch=>ch!=='a'&&(id!=='cradle'||ch!=='b')).map(ch=>m[ch])
  if(finds.length)c.log('Also brought home · '+finds.join(', ')+'.')
  if(fresh.includes('*'))c.xp('lore',1)
  if(newPort&&port==='D'&&id!=='cradle'){
    c.log('A lantern goes up at the deep landing. A family can come and go now without passing through company gates.')
    c.give('salt',1)
  }
  if(newPort&&['lock','heat','well'].includes(id)){
    const open=['lock','heat','well'].every(k=>f.voyages[k]?.ports.includes(port))
    if(open&&port==='D'){
      c.mark('depths','Opened a free passage from the glassworks to the Lantern Sea')
      c.log('Three lanterns are burning in a straight line. On the far side of the well a man on a black beach has raised a fourth. You can now ride with Madder to the Lantern Sea and back.')
    }
    if(open&&port==='X'){
      c.mark('upper','Reached all three high quays in the glassworks')
      c.give('mazePin')
      c.log('A messenger has come down from the ridge with the old quarry badge. Three holes in a disc of tin. The sick can go up the hill the same way the ore used to go.')
    }
  }
  if(got(f,'fist')&&got(f,'well')&&!got(f,'cradle')&&!prior)c.log('“My girl,” Folt whispers. Madder keeps answering those notes, one for each of the calves still trapped in the glass. The pilot turns the nursery chart over and offers you the reins.')
}
function optionsFor(c){
  const f=c.f
  return ['plain',
    (f.warbler||c.state.bag.miBell||c.rank('heart')>=3)&&'turn',
    (got(f,'lift','b')||c.trait('fire')>0||f.padded)&&'hide',
    (got(f,'lock','c')||f.oiled||c.rank('craft')>=4)&&'loose',
    got(f,'lift')&&'short',
    (c.has('rope')||c.state.bag.atPass||got(f,'fist'))&&'slip'
  ].filter(Boolean)
}
function shop(c,add){
  const f=c.f
  for(const k of optionsFor(c)){
    const [name,hint]=equipment[k]
    add('rig'+k,name,{group:'Fittings',hours:0,hint,disabled:k===f.rig?'Fitted':''},()=>{
      f.rig=k
      c.log(name+'. '+hint)
    })
  }
  const lacks=k=>!optionsFor(c).includes(k)
  if(lacks('turn'))add('song','Learn Edda’s reversing call',{hours:2,hint:'Unlock the second bridle. Heart 3 or Friday’s bell works too.'},()=>{
    f.warbler=true
    c.log('A low purr, delivered with your whole throat against the roof of the mouth. Edda has had the trick since she was a baby. “I thought everybody could do it.”')
  })
  if(lacks('hide'))add('pad','Make a cork lining',{cost:{cloth:1},hint:'Two passes through hot steam. Hod or Fire gear can supply this.'},()=>{
    f.padded=true
    c.log('You feed the cork sheets through the flue. The first spit of steam makes them fit tight.')
  })
  if(lacks('loose'))add('oil','Mix moulting oil',{cost:{oil:1},hint:'Shed a tail for a cask. A tray of eggs or Craft 4 works too.'},()=>{
    f.oiled=true
    c.log('The oil works down between the scales. You clean a loose one and turn it over. A perfect watertight tub.')
  })
}
export function course(c,add,m){
  const f=c.f,v=f.voyages[m.id]
  const missing=v?Object.keys(m.calls).filter(ch=>!v.cargo.includes(ch)).map(ch=>m[ch]):[]
  const hint=v?'Best '+v.best+' · '+v.ports.map(p=>ports[p]).join(', ')+'. '+(missing.length?'Missing '+missing.join(', ')+'.':'All finds home.'):m.goal
  add('sail'+m.id,m.name,{group:v?'Soundings':'Rescue',hint},()=>start(c,m))
}
export function paused(c,add){
  if(!c.f.run)return false
  const m=mapFor(c.f)
  add('resume','Resume '+m.name,{hours:0},()=>{
    c.move('mazeRun');c.log('Your thread runs back to the last nail.')
  })
  add('discard','Abandon this crossing',{hours:0,hint:'Only this attempt is lost. Start again with fresh fittings.'},()=>{
    c.f.run=null;c.log('You wind the thread back onto the reel.')
  })
  return true
}
export function ferryScene(c){
  const f=c.f
  if(f.menu==='shop')return 'One fitting per voyage. Current · '+outfit(f)[0]+'. Bring rope or a surveyor’s chain for a ladder sling. Madder can land a walker without it from the greenhouse onward.'
  if(f.menu==='past')return 'Madder can swim through the impression left by an earlier journey. People already safe appear as echoes. You can recover anything or anyone left behind. The calves’ first landing stands.'
  const names=waiting(f).map(k=>legs[k].name)
  return [f.run?'Paused · '+mapFor(f).name:names.length?'Waiting · '+names.join(', '):'The evacuation is over.',
    'Fitting · '+outfit(f)[0]+'.',
    got(f,'lock')&&(!c.done('maze:depths')||!c.done('maze:upper'))?'Lock, hall and well landings · '+['lock','heat','well'].map(id=>f.voyages[id]?.ports.join('/')||'—').join(' · ')+'. Light all three D lanterns for the Lantern Sea. Three X landings earn a quarry badge.':'',
    f.home==='D'?'Two calls from deep water.':f.home?'A calf rubs its jaw against a fence post.':''].filter(Boolean).join(' ')
}
export function navigation(c,add){
  const f=c.f
  if(f.menu){
    add('return','Back to the common',{hours:0},()=>{f.menu='';c.log('A green lamp swings over Folt’s door.')})
    if(f.menu==='shop')shop(c,add)
    if(f.menu==='past')for(const id of Object.keys(f.voyages))course(c,add,legs[id])
    return true
  }
  if(!paused(c,add)){
    if(!optionsFor(c).includes(f.rig))add('unrig','Stow the borrowed fitting',{hours:0},()=>{f.rig='plain';c.log('You coil the reins on the peg.')})
    else for(const id of waiting(f))course(c,add,legs[id])
    add('past','Repeat a sounding',{hours:0,hint:'Recover missed finds or try another landing.'},()=>{
      f.menu='past';c.log('Folt opens the old charts.')
    })
    add('shop','Change fittings',{hours:0,hint:'Learn a second reversal or rig Madder for a different route.'},()=>{
      f.menu='shop';c.log('The bit is the size of a garden gate.')
    })
  }
  return false
}
