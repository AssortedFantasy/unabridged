import {stats,has,menu,learn,station,warm,phase,rhythm,list} from './common.mjs'

// The working heart never stops. The model can be rewound without cost.
// Two outlets must each feed a palace in the same tick. Each pin moves as
// much as will fit. The trained hand can interrupt that motion after a drop.
const pipes=['ventricle','atrium','crown']
const sizes=[8,5,3]
const targets=[[4,4,0],[2,5,1],[5,1,2]]
const switches=[
  ['Equal measure','The two thrones draw breath together.','Reach the audience chamber.'],
  ['Long summer','A day’s worth of warm wind fills the lung.','Open the downstream ferries and lung passage at any pulse.'],
  ['Long winter','Tiny green snowflakes drift through the orchard.','Stop patrols in fever. Interrupt with Ib’s eyepiece, Ring, equipped jointed hand or craft plus focus 8.']
]
const tally=f=>pipes.map((x,i)=>x+' '+f.water[i]+'/'+sizes[i]).join(' · ')
const equal=(x,y)=>x.every((v,i)=>v===y[i])
export const startHeart=()=>({water:[8,0,0],moved:[],mode:0,cycles:[],keepers:[false,false],concord:false,raised:0,terms:[],sentence:'',homeland:'',vow:'',days:0,sick:false})
export function heartText(c) {
  const f=c.f
  if(c.at==='mrPump') {
    const plan=switches[f.mode],target=targets[f.mode]
    return plan[0]+' · '+plan[2]+'\n\n'+tally(f)+'\nTarget · '+target.join(' / ')+'. Each transfer stops when the source empties or the receiver fills. The middle cup can hold five, the little one three. Undo or reset at any time.'+
      (f.cycles.length?'\nMechanisms running · '+list(f.cycles.map(i=>switches[i][0]))+'.':'')
  }
  if(c.at==='mrRight' || c.at==='mrLeft') {
    const i=Number(c.at==='mrLeft')
    return (i?'“The old lady is awake only while blood goes out,” says porter Wit. “She wants a word with the girl who keeps letting people in.”':'“Our girl wakes only while blood comes in,” says porter Lack. “Just once she wants to know where all these people go.”')+
      '\n\nPasses · '+(f.keepers[0]?'Admission':'—')+' / '+(f.keepers[1]?'Departure':'—')+'. Set the model heart to equal measure in the House of Pulse. During the Lull both gates can hear you.'
  }
  if(c.at==='mrTower') return f.concord?'The two faces of the sovereign are awake. They are sharing a pear.':'Two voices. Only one can be heard at a time. Carry the opening words back and forth until a sentence holds between them.\n\n'+(f.sentence||'The younger girl waits to begin.')+'\nNext · '+(f.terms.length%2?'elder':'girl')+'.'
  if(c.at==='mrDoor') return f.homeland?'The door leads to '+(f.homeland==='field'?'an orchard on the hill.':'a garden on the edge of the dead city.'):'Ard is a very old animal. He has carried the people who ran through the burning door for so long that he has forgotten which side is home. He is waiting for you to show him. The door will stay where you put it.'
}
function pump(c,add) {
  const f=c.f
  const lever=menu(c,add,'The model heart')
  const spare=f.pet===5 || c.has('mrLens') || c.wears('mrJoint') || c.rank('craft')+c.trait('focus')>=8
  for(let i=0;i<3;i++) for(let j=0;j<3;j++) {
    if(i===j) continue
    const left=Math.min(f.water[i],sizes[j]-f.water[j])
    if(!left) continue
    const pour=n=>{
      f.moved.push([...f.water])
      if(f.moved.length>32) f.moved.shift()
      f.water[i]-=n;f.water[j]+=n
      c.log(tally(f)+(equal(f.water,targets[f.mode])?' · The pins are aligned.':''))
    }
    lever('pour'+i+j,pipes[i]+' → '+pipes[j]+' · '+left,'',()=>pour(left),{hours:0})
    if(spare && left>1) add('drop'+i+j,'One drop · '+pipes[i]+' → '+pipes[j],{group:'Interrupt the flow',hours:0},()=>pour(1))
  }
  if(f.moved.length) {
    lever('undo','Reverse the last transfer','',()=>{
      f.water=f.moved.pop()
      c.log('The wheel turns a fraction in the opposite direction.')
    },{hours:0})
    lever('drain','Empty into the ventricle','Reset all three cups.',()=>{
      f.water=[8,0,0]; f.moved=[]
      c.log('The great vessel fills to its brim.')
    },{hours:0})
  }
  if(!f.cycles.includes(f.mode)) lever('start','Engage '+switches[f.mode][0],switches[f.mode][2],()=>{
    f.cycles.push(f.mode)
    c.log(switches[f.mode][1])
    c.xp('craft',3)
    if(!f.mode) {
      learn(c,'twin')
      c.mark('measure','Gave both thrones the same measure of blood')
    }
    if(f.cycles.length===3) c.mark('engine','Ran all three movements of the model heart')
  },{disabled:equal(f.water,targets[f.mode])?'':'Reach the target first'})
  if(f.cycles.includes(0)) for(const i of [1,2]) if(f.mode!==i && !f.cycles.includes(i)) {
    add('mode'+i,switches[i][0],{group:'Additional movements',hours:0,hint:switches[i][2]},()=>{
      f.mode=i
      c.log('The control rods turn under your hand. The cups keep their contents.')
    })
  }
}
function lobby(c,add,i) {
  const f=c.f,s=stats(f)
  const gate=menu(c,add,i?'Wit':'Lack')
  if(!f.keepers[i]) {
    const claim=text=>{
      f.keepers[i]=true
      c.log(text+' The porter signs your wrist in a hand that will fade in another hundred years.')
      c.xp('guile',2)
    }
    if(f.dreams[i?2:0]) gate('dreamPass','Claim the witness’s pass','The orchard remembers you.',()=>claim('“So it was you standing there in the picture.”'))
    if(f.dreams[1]) gate('dogPass','Whistle for the doorman','You remember the boarding house.',()=>claim('The doors open from the wrong side. The porter shrugs.'))
    const enough=i?s.fang>=4 || s.sight>=4:s.song>=3 || s.armor>=3
    gate('prove',i?'Read or break the seal':'Answer the guard',i?'Fang or sight 4.':'Song or armor 3.',()=>claim(i?'The ribbon comes away in your hand.':'The answer carries all the way to the throne.'),{disabled:enough?'':i?'Need fang or sight 4':'Need song or armor 3'})
    gate('feedPorter','Invite the porter to dinner','A meal for two.',()=>claim('You eat in the gatehouse with your knees against your chin.'),{cost:{bread:2}})
  }
  const ready=f.keepers.every(Boolean) && f.cycles.includes(0)
  station(c,add,'throne','mrTower',ready?'Walk the narrow red carpet.':'Collect both palace passes and set Equal measure.',ready)
  if(f.concord) {
    for(let j=0;j<4;j++) if(phase(c)!==j) gate('phase'+j,'Call for '+rhythm[j],'Change the local pulse without advancing the hour.',()=>{
      f.offset=(j+4-c.hour%4)%4
      c.log('A little brass finger moves around the dial.')
    },{hours:0})
  }
}
const lines=[
  ['I would like','I demand','I am ready for'],
  ['another summer','a chance to live','one whole day'],
  ['without this crown.','listening to the people.','as one woman.']
]
function audience(c,add) {
  const f=c.f
  const talk=menu(c,add,'The two ages')
  if(!f.concord) {
    const n=f.terms.length, young=n%2===0
    const open=phase(c)===3 || (phase(c)<=1)===young
    for(const [i,line] of lines[n].entries()) talk('say'+i,line,'Add to the declaration. Each belongs to both women.',()=>{
      f.sentence=[f.sentence,line].filter(Boolean).join(' ')
      f.terms.push(i)
      c.log(young?'The young voice carries over the edge of the silence.':'The old voice takes up the words. You can hear teeth in it now.')
      if(f.terms.length===3) {
        f.concord=true
        f.vow=['holiday','listen','one'][i]
        c.mark('concord','Introduced the monarch of Ard to herself')
        c.log('They say it together. “'+f.sentence+'”\n\nThe girl’s hand goes up to her face to find the wrinkles. The old woman opens her mouth very wide to make up for the teeth. The two of them laugh an identical laugh. The ferries run in both directions. Body capacity +1.')
        learn(c,'crown')
        c.xp('heart',3)
      }
    },{disabled:open?'':'Wait for '+(young?'Filling, Rising or Lull':'Strike or Lull')})
    if(f.terms.length) talk('erase','Begin again','',()=>{
      f.terms=[];f.sentence=''
      c.log('An attendant brushes the slate clean with a sleeve.')
    },{hours:0})
  } else {
    const effects={
      holiday:['Take the queen fishing','Bring in three fish and cool Ard.',()=>{c.give('fish',3);warm(c,-3)}],
      listen:['Hold a public audience','Earn four coin and two silk.',()=>{c.give('coin',4);c.give('mrSilk',2)}],
      one:['Share a second heartbeat','Recover full health and three sap.',()=>{c.heal(c.maxHp);c.give('mrSap',3)}]
    }
    const [label,hint,reward]=effects[f.vow]
    if(c.day>f.days) talk('daily',label,hint+' Once a day.',()=>{
      f.days=c.day
      reward()
      c.log('You spend an afternoon in the company of a person learning how to be her own oldest friend.')
    },{hours:3})
    station(c,add,'door','mrDoor','Bring a brass tag from the Quiet Room. Restore all three memories in the Night Orchard.',c.has('mrTag'))
  }
  station(c,add,'east','mrRight','Follow the guards in.')
  station(c,add,'west','mrLeft','Follow the guards out.')
}
function home(c,add) {
  const f=c.f
  const set=menu(c,add,'A place for Ard')
  if(!f.homeland) {
    for(const [key,label,hint,line] of [
      ['field','Open on Hartwood','A permanent passage to the woods.','He is off after a rabbit before you have time to take the collar off. The trees bend low over his back. Far away on the old river somebody sees the roof of the world turn green.'],
      ['yard','Open on Stillwater','A permanent passage to the dead.','On the opposite bank a young man stands still in a crowd with his hand out. The dog runs across the top of the water. You hear a man and a beast trying to say each other’s names.']
    ]) set(key,label,hint,()=>{
      f.homeland=key
      c.log(line+'\n\nYou come out into daylight at the head of a little procession. Each person who stayed behind has sent one thing ahead. A shoe. A box of letters. A live coal, carried tenderly in the bowl of a spoon.')
      c.mark(key,'Found Ard a home '+(key==='field'?'in Hartwood':'among the dead'))
      c.give('mrHome')
      c.move(key==='field'?'woods':'still')
    })
  } else station(c,add,'porch',f.homeland==='field'?'woods':'still','Step out through the collar.')
  station(c,add,'inside','mrTower','Return to the two ages.')
}
export function heart(c,add) {
  const f=c.f
  if(c.at==='mrRight' || c.at==='mrLeft') lobby(c,add,Number(c.at==='mrLeft'))
  if(c.at==='mrPump') pump(c,add)
  if(c.at==='mrTower') audience(c,add)
  if(c.at==='mrDoor') home(c,add)
  if(f.homeland && c.at===(f.homeland==='field'?'woods':'still')) station(c,add,'collarDoor','mrDoor','Step into the shadow of Ard.')
}
