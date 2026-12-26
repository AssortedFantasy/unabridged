// Guardians can be skirted. They control the close finds and a handful of
// roads; the expedition is not a combat lock. Only committed rounds advance
// threats. Equipment and food remain available; rest dismisses the challenge.
import {here,tier,title} from './atlas.mjs'
import {stateText,harm} from './stone.mjs'
import {on,wake,grant} from './goods.mjs'
import {section,put,pressure,hit,mood,page,join} from './base.mjs'

// name · vigor · initial guard · resolve · attack deck · peace offering
// · special property · portrait · when spared
export const guards={
  2:['Rain Dog',9,2,6,'clpf','bread','beast','The dog stands up on the two legs it has left. Two more come down through the crack in the coffin and find the floor for it.','A little kick, almost apologetic. The long white legs withdraw into the coffin. The old dog gets his teeth on my cuff and hangs on until I put a hand between his ears.'],
  7:['Widow Major',14,5,11,'scfr','cloth','captain','The woman has put the coat aside. The bow in her hands has been under tension for longer than I have been alive.','She has to get me to help her unstring the bow. “There used to be three of us to do that,” she says.'],
  11:['The jailer',16,4,10,'pncl','ink','jailer','One foot in the prisoner’s lap, one hand on the door. His face has the comfortable look of a man who expects to keep his job.','The jailer asks if he might keep his boots. It is a long hard walk out of here in socks.'],
  16:['A Pike in Air',19,6,12,'elsc','fish','beast','The largest fish on the plate is coming out head first. Its silver jaw stretches all the way round the coin.','The fish goes to the surface of the air to lie on its back in the gilding.'],
  21:['The Gate Grinder',24,8,14,'pclnr','ctIvory','forge','One edge of the bridge stands up like the lid of a chest. On it a round man in a black coat sharpens both his elbows.','He points to the notch where the bridge used to close on the hands of the king’s enemies. He will spend the next month filing it flat.'],
  26:['Master of Locks',26,10,13,'rnpsc','ctTin','captain','An old widower, all in brocade. He carries a great iron ring with the keys still on it and a few pieces of fingers stuck in the works.','He hands over one key at a time and for each he tells me the thing he fears would happen if somebody opened that door.'],
  30:['The Gilded Child',22,4,18,'esrfc','ctLeaf','sun','The little shape of a person made by all the hands on the wall where their fingers come together. It opens its mouth to speak and the teeth come out as coins.','When the hands come apart the child is gone. A little hand is left among the others.'],
  38:['The Two Husbands',27,6,14,'cnlfp','salt','tide','They are tied back to back. One wears a white cotton shirt, the other the remains of what looks like the same shirt.','I cut the knot and for a moment they look at one another. With exactly the same motion they put a hand up to check a tooth.'],
  43:['Sister of Eels',20,5,12,'esfn','ctFlax','tide','A long dress made of what comes over the lip of the pit. She runs the tip of a finger down the silver ruching.','She reaches into the folds of the skirt for a child, makes certain of the fingers and the toes, and lets it go to the water.'],
  47:['Bellows Man',32,8,16,'gsnrc','ctMoss','wind','When he takes a breath there is no air left in the room. When he lets it go the little hairs in my nose begin to burn.','He stops blowing. We both listen to the last note come down through the pipes.'],
  51:['Last Watch of Summer',38,12,18,'plfcgn','ctAmber','forge','The giant lets his head roll slowly between his knees. One eye comes to rest on my boots. He has picked up an old ship to use as a club.','Far up the leg, the enormous eye closes. The ship goes down onto its keel as delicately as a cup going into a saucer.'],
  54:['Wolf Mother',33,5,21,'sclsfp','ctRoot','beast','The wolf on the far side opens her mouth. A drowned deer falls out. Then another. Then she shakes herself all over and puts her head through the frame.','The head rests on my knee. Slowly, like a great load of water leaving a sinking boat, the rest of her comes through.'],
  59:['The White Beetle',28,8,19,'nercg','ctCoal','sun','The little beetle has found an opening in my shadow and is running up inside it, growing larger with every inch.','I cover a spot on the floor with both hands until it goes dark. The creature curls up in the little patch of night.'],
  63:['The Long Hunt',42,14,20,'lcspen','ctFlint','beast','The painted figures turn from the beast in the door and look at me. One by one the points of their spears come out of the stone.','Every painted hunter takes his place in a great ring around the beast. For the first time in a very long while they can look at it alive.'],
  68:['The High Rigger',46,12,20,'gslfnc','rope','wind','The scaffold turns around an old man on a stool. The ends of all the long cables pass through his hands. Those pink, tender palms.','He lets me take the weight for a moment. I feel the tilt of a whole continent.'],
  70:['Arrow of Winter',39,9,24,'sensgl','ctGlass','sun','It was loosed from a bow so long ago that it has grown a beard in flight. Now the head is a yard from my face and closing.','The arrowhead stops at the hinge of my jaw, brushes my cheek once with the back of the blade and turns slowly through half a circle.'],
  72:['The Nine',55,16,25,'pcnrls','iron','forge','Nine blindfolded men rise out of the grass. A single heavy step as the slack goes out of their chains.','The chains fall into the grass one at a time. Eight men run. The ninth helps me roll up the iron.'],
  75:['The Left Hand',52,15,23,'nsclge','ctIvory','tide','A stone forefinger rises. Across the width of the palm the corpses of birds start to slide toward the thumb.','The hand lies flat again. I notice a few of the birds among the dead ones stand up.'],
  77:['The Only Witness',60,14,29,'epcgrls','ctVow','captain','He stands up out of the chair with his clothes alight, still looking down at the little burned hands in his lap.','He sits down again and makes space in the chair for one more person.'],
  79:['The First Mourner',84,18,40,'gpcnerls','ctName','elder','I can see his face. His expression is the one I know from all the faces of the people in the streets after a death in the family. His lips move once. It begins.','He wipes the iron from his mouth. “It was a long way,” he says, and again, “Such a long way.”']
}
// Telegraph, base damage, warning. Per-depth bias and Dread are applied at
// the start of a round, before the player acts. 'p' is a setup, 'l' drains.
const blows={
  p:['Bend back',0,'Raise guard by 4. Recover breath now.'],
  c:['Cleaver',7,'Heavy blow. Parry to return the force.'],
  s:['Needle',4,'Pierces a brace. Sidestep to evade.'],
  g:['Gale',5,'Affects both of you on burning ground.'],
  n:['Noose',3,'Drain two breath if it lands.'],
  f:['Feint',2,'Undo your momentum. Ignore it to press the attack.'],
  l:['Lap blood',4,'Recover up to four vigor if it lands.'],
  e:['White spark',4,'Doubles on live ground. A grounding cap cancels it.'],
  r:['Rally',0,'Repair six guard and recover two resolve.']
}
export const warStart=()=>({encounter:null,wins:{},paroles:[],kills:[],bane:0,ordeal:0,records:[],trophies:[],ran:0,extra:[],night:false})
export const occupied=(f,n)=>!!guards[n]&&!f.wins[n]
export const posture=c=>Math.min(10,5+Math.floor((c.trait('vigor')+c.trait('might')+c.rank('wild'))/5))
function deck(c) {
  const e=c.f.encounter
  let seq=guards[e.at][4]
  if(e.at===79 && (e.hp<=40||e.will<=18))seq='cesgnlc'
  return seq
}
function threat(c,x) {
  const f=c.f,e=f.encounter,r=guards[e.at],seq=deck(c)
  const key=seq[e.turn%seq.length],next=seq[(e.turn+1)%seq.length]
  const [name,base,line]=blows[key]
  const bonus=tier(e.at)+Number(e.at===79)*3+Number(f.pressure>=8)*3+2*e.plus
  let damage=base>0?base+bonus:0
  if(key==='e')damage=on(c,'Lid')?0:damage*(x.volt?2:1)
  if(key==='g'&&x.fire)damage+=3
  return {key,next,name,line,damage:Math.max(0,damage-(e.dazed?6:0))}
}
export function battleText(c,x) {
  const f=c.f,e=f.encounter
  if(!e)return ''
  const [name]=guards[e.at],t=threat(c,x)
  return name+' · Vigor '+e.hp+' · Guard '+e.guard+' · Resolve '+e.will+'\nYour breath '+e.air+'/'+posture(c)+' · Momentum '+e.edge+'/4 · Round '+(e.turn+1)+
    '\n\n'+t.name+' · '+t.damage+' incoming ('+harm(c,t.damage)+' after armor). '+t.line+
    (c.trait('sight')+mood(c,'lore')>=4?' Then '+blows[t.next][0]+'.':'')+
    '\n\nBreak vigor or resolve. Guard absorbs cuts point for point. Heavy strokes break it. A sidestep avoids all but the gale. Resting or walking out ends the bout.'
}
export function begin(c,n,plus=0) {
  const g=guards[n]
  c.f.encounter={at:n,turn:0,hp:g[1]+plus*10,guard:g[2]+plus*2,will:g[3]+plus*6,air:posture(c),edge:0,plus,
    dazed:false,horn:false,gown:false,gift:false,feint:false,torch:false,read:false}
  c.f.panel=''
  c.log(g[7])
}
function finish(c,by) {
  const f=c.f,e=f.encounter,n=e.at,r=guards[n]
  f.encounter=null
  const kill=by==='blood'
  if(!e.plus) {
    f.wins[n]=by
    if(kill)put(f.kills,n)
    else put(f.paroles,n)
  }
  c.log(kill?(n===79?'For a little while I can hear his breath and mine, then only mine.':'When I stop moving it takes a moment to recognize the thing on the ground. I find a place to wipe my hands.'):r[8])
  if(kill&&on(c,'Claw'))c.heal(6)
  if(!kill)wake(c,'mercy')
  wake(c,'duel')
  if(r[6]==='beast')wake(c,'beast')
  c.xp(kill?'blade':'heart',3)
  c.give('coin',4+2*tier(n)+e.plus*5)
  c.give(kill?'ctIvory':'ctLime',1+e.plus)
  pressure(c,kill?2:-2)
  if(n===63)grant(c,'Claw')
  if(n===77)grant(c,'Ring')
  if(n===79) {
    c.mark('oldest','Met the First Mourner in the open country')
    if(!e.plus)grant(c,kill?'Law':'Sun')
    else {
      f.ordeal=Math.max(f.ordeal,e.plus)
      grant(c,kill?'Law':'Sun')
      c.mark('return','Faced the First Mourner a second time')
      if(e.plus>=3)c.mark('hard','Stood at the end of the third winter')
    }
    wake(c,'dawn')
  }
  if(f.paroles.length===5)c.mark('clemency','Walked away from five fights with both lives')
}
function round(c,x,opt={}) {
  const f=c.f,e=f.encounter,t=threat(c,x),r=guards[e.at]
  const {hitEnemy=0,pierce=0,shout=0,brace=0,dodge=false,counter=false,gain=0,drain=0,still=false}=opt
  const broken=Math.min(e.guard,pierce)
  e.guard-=broken
  const stop=Math.min(e.guard,hitEnemy)
  e.guard-=stop
  e.hp-=hitEnemy-stop
  e.will-=shout
  if(hitEnemy||pierce||shout)c.log(join([broken+stop&&'Broken guard '+(broken+stop),hitEnemy>stop&&'Wound '+(hitEnemy-stop),shout&&'Resolve lost '+shout],'The blow slides off.'))
  if(e.hp<=0||e.will<=0)return finish(c,e.hp<=0?'blood':'peace')
  let taken=t.damage
  if(t.key!=='s')taken=Math.max(0,taken-brace)
  if(dodge && t.key!=='g' || still)taken=0
  e.dazed=!!opt.study
  if(!still) {
    if(t.key==='p'||t.key==='r')e.guard=Math.min(r[2]+e.plus*2+4,e.guard+(t.key==='p'?4:6))
    if(t.key==='r')e.will=Math.min(r[3]+6*e.plus,e.will+2)
    if(t.key==='f')e.edge=0
    if(t.key==='g'&&x.fire)e.hp-=4
    if(t.key==='c'&&counter) {
      const rebate=Math.ceil(t.damage*.7)
      e.hp-=rebate
      c.log('I catch the weight of the cleaver and turn it. '+rebate+' straight through the guard.')
    }
  }
  if(e.hp<=0)return finish(c,'blood')
  const lost=harm(c,taken)
  if(lost&&t.key==='l')e.hp=Math.min(r[1]+10*e.plus,e.hp+4)
  e.air=Math.min(posture(c),Math.max(0,e.air+gain-drain-(lost&&t.key==='n'?2:0)))
  e.edge=Math.min(4,e.edge+Number(!lost))
  if(taken&&hit(c,taken,t.name))return
  if(!taken)c.log(still?'The sound holds the world quite still.':t.name+' passes.')
  if(++e.turn%6===0)pressure(c,1)
}
export function sentinel(c,add,n) {
  if(!occupied(c.f,n)||n===79)return
  const r=guards[n]
  const a=section(add,'Guardian')
  a('face','Face '+r[0],r[1]+' vigor, '+r[2]+' guard or '+r[3]+' resolve. You can keep walking.',()=>begin(c,n))
  if(!['captain','elder'].includes(r[6]) && mood(c,'guile')+c.trait('stealth')>=4+tier(n)) {
    a('divert','Send it after a false trail','Leave the guardian alive. No trophy. This chamber remains free.',()=>{
      c.f.wins[n]='trick'
      c.log('I pull the line slowly from the bottom of the coat. Before it gets to the bend I am past the worst of it.')
      c.xp('guile',2)
    },{cost:{cloth:1}})
  }
}
export function battle(c,add,x) {
  const f=c.f,e=f.encounter,t=threat(c,x),r=guards[e.at]
  const a=section(add,'Stand and fight')
  const act=(key,label,hint,cost,run,opts={})=>a(key,label,hint,()=>{
    const opt=run()
    round(c,x,{...opt,drain:cost})
  },{...opts,disabled:cost>e.air?'Need '+cost+' breath':opts.disabled||''})
  const quick=3+Math.floor((c.rank('blade')+c.trait('speed'))/3)+(x.water&&on(c,'Whisk')?3:0)
  const heavy=6+c.trait('might')+Math.floor(c.rank('blade')/2)+e.edge
  const note=(2+Math.floor((mood(c,'heart')+c.trait('spirit'))/2)+Number(e.edge>1))*(e.at===79&&on(c,'Sun')?2:1)
  act('cut','Cut for '+quick,'Gain one breath. Momentum stays.',0,()=>({hitEnemy:quick,gain:1}))
  act('rend','Heavy stroke · '+heavy,'Spend two breath and momentum. Break four extra guard.',2,()=>{
    e.edge=0
    return {hitEnemy:heavy,pierce:(x.volt&&x.water&&on(c,'Pike')?e.guard:4)+Number(on(c,'Hook'))*2}
  })
  const block=5+Math.floor(c.rank('blade')/2)+Number(c.wears('ctGuard'))*3
  act('brace','Brace · '+block,'Recover three breath. Does not stop Needle. Turns Cleaver against them.',0,()=>({counter:true,brace:block,gain:3}))
  if(t.key==='c')act('catch','Catch the flat · '+block,'Brace without striking back. Recover three breath.',0,()=>({brace:block,gain:3}))
  act('side','Sidestep','Avoid all but Gale. Costs two breath or one at speed 3.',c.trait('speed')>=3?1:2,()=>({dodge:true}))
  act('name','Speak · '+note+' resolve','Restores one breath. Heart and spirit carry the words.',0,()=>{
    wake(c,'voice')
    return {shout:note,gain:1}
  })
  if(!e.read)act('study','Look for a weakness','Take the blow. Weaken the next by six. Gain three momentum and two breath.',0,()=>{
    e.read=true;e.edge=3
    return {gain:2,brace:Math.floor(mood(c,'lore')/2),study:true}
  })
  if(!e.gift) {
    const weight=4+tier(e.at)+Math.floor(mood(c,'heart')/2)
    act('give','Offer '+c.item(r[5]).name,'Lose '+weight+' resolve. Skip this blow.',0,()=>{
      e.gift=true
      return {shout:weight,still:true}
    },{cost:e.at===79?{}:{[r[5]]:1},disabled:e.at===79&&!c.has('ctName')?'Recover the name':''})
  }
  const trick=section(add,'Change the fight')
  if(!e.feint && c.rank('guile')>=2)trick('trick','Hide the blade','Ignore a blow. Wound through guard for guile plus stealth.',()=>{
    e.feint=true
    const n=c.rank('guile')+c.trait('stealth')
    e.hp-=n
    c.log('The hilt goes past my other wrist. A wound of '+n+'.')
    round(c,x,{still:true})
  })
  if(!e.horn&&on(c,'Bone'))trick('flute','Blow the bone flute','Cancel the next blow and scatter six resolve.',()=>{
    e.horn=true;round(c,x,{shout:6,still:true})
  })
  if(!e.gown&&on(c,'Gown'))trick('snarl','Speak with the wolf’s mouth','Break all guard and recover two breath.',()=>{
    e.gown=true;round(c,x,{pierce:e.guard,gain:2})
  })
  if(!e.torch&&(x.water||x.fire||x.ice||x.gas||x.volt))trick('ground','Use the ground','Once per bout. Deal '+(4+mood(c,'craft')+Math.min(5,c.trait('fire')+c.trait('sail')))+' damage through guard. Take this blow.',()=>{
    e.torch=true
    e.hp-=4+mood(c,'craft')+Math.min(5,c.trait('fire')+c.trait('sail'))
    c.log(x.volt?'I tie the copper to the edge of the blade.':x.water?'A wave against the knees at just the wrong moment.':'I brush a little of it into the air and duck.')
    round(c,x)
  })
  const loss=on(c,'Skein')?0:Math.min(Math.ceil(t.damage/2),Math.max(0,c.hp-1))
  trick('flee','Break away','Resets opponent. Lose '+harm(c,loss)+' health. Always survivable.',()=>{
    f.encounter=null
    c.log('The cord tugs at my belt as I fall back. There is room to breathe again.')
    if(loss)hit(c,loss,'Last blow')
  })
}
