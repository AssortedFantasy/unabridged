// The Pelican. Six reversible fins, two lights, simultaneous departure.
// Private puzzle references (bit 0 Root): Ermine requires 0,3,11,55,20
// as example masks. Free rotation by salt investment is part of the solution.
// :dam restores the maker. :pulse catches a heartbeat for the nursery.
import {next,signs,wheel,saltId} from './signs.mjs'
import {lore,hand} from './matter.mjs'

export const pelicanState=()=>({
  raised:0,sun:0,skies:[true,false,false,false,false,false],
  medium:0,depth:0,run:null,patron:0,reel:null,visits:0,mother:''
})
const examples=[
  [['herb',3],['bread',2],['brewKnot',2]],
  [['fish',3],['knife',1],['brewMolar',2]],
  [['oil',2],['iron',1],['brewFly',2]],
  [['rope',1],['cloth',2],['brewDown',2]],
  [['ink',2],['coin',3],['brewLens',2]],
  [['ore',2],['salt',3],['brewShuck',2]],
  [['gem',1]]
]
const prizes=[['brewRoot','brewFang','brewFlame','brewWing','brewEye','brewShell','brewMoth'],['brewOil','brewDross','brewStar','coin','gem','brewDross','brewMoth']]
const filters=['Matter','Salts','Fine work']
const high=(m,i)=>m>>i&1
const letters=m=>signs.filter((s,i)=>high(m,i)).join(', ')||'none'
const description=r=>'Sun at '+signs[r.sun]+' · raised '+letters(r.raised)
const beats=['one','two','three','four','five','six','seven','eight']
const legends=[
  'Root · three herbs, two bread and two fever knots',
  'Fang · three fish, a knife and two drowned teeth',
  'Flame · two oil, one iron and two hotflies',
  'Wing · rope, two cloth and two gander down',
  'Eye · two ink, three coin and two ant glass',
  'Shell · two ore, three salt and two little widows',
  'Exchange · one gem'
]
export function flight({raised,sun}){
  let a=sun,b=next(a,3),m=raised
  const steps=[]
  for(let i=0;i<8;i++){
    const x=next(a,1+high(m,a)),y=next(b,-1-high(m,b))
    const hit=x===y?x:x===b&&y===a?6:null
    m=m^1<<a^1<<b
    steps.push({a,b,x,y,m,hit})
    a=x;b=y
  }
  return steps
}
function events(r){return flight(r).map(s=>s.hit)}
const bead=h=>h===null?'·':h===6?'swap':signs[h]
function trace(r,n){return events(r).slice(0,n).map(bead).join(' ')}
function verse(s,i){
  return 'Beat '+beats[i]+' · sun '+signs[s.a]+'→'+signs[s.x]+', moon '+signs[s.b]+'→'+signs[s.y]+'. '+
    (s.hit===null?'':s.hit===6?'An exchange! ':signs[s.hit]+' flowers. ')+'Raised now · '+letters(s.m)+'.'
}
function output(r){
  const out={}
  for(const h of events(r))if(h!==null){
    const arr=!r.medium?examples[h]:[[prizes[r.medium-1][h],r.medium===2?[1,5,1,8,1,5,1][h]:1]]
    for(const [k,n] of arr)out[k]=(out[k]||0)+n
  }
  return out
}
const goods=(c,out)=>Object.entries(out).map(([k,n])=>n+' '+c.item(k).name).join(', ')||'nothing'
const sinks=[
  'Catch on wool for common goods. Raise no fins and you can watch four exchanges. The light jumps through itself and condenses in hard clear stones.',
  'Catch in water for pure salts of each meeting sign. Exchanges attract muslin moths. Bind one new bearing and the bird will let you try this.',
  'Catch on a mirror for the fine work. Root gives lynx oil. Fang and Shell give five spent earth each. Flame gives salt of absence. Wing gives eight coin. Eye gives a gem. An exchange calls a muslin moth.'
]
const orders=[
  ['A pot of stones','Make four exchanges in eight beats. Start with no fins raised.',
    h=>h.filter(x=>x===6).length===4,
    'A woman is looking out of the nearest gem. She turns from side to side, opens her mouth very wide and pronounces a single vowel.\n\n“Lady Ermine,” says a boy at your elbow. He is carrying a bucket of hot water for the bearings. “She wanted to know what went on inside a stone. My mother has been trying to get her out since she was my age.”',
    'No fins raised. You need spent earth from one marriage.'],
  ['Four windows','Make Flame, Shell, Flame, Shell in that order with no exchanges. Any spacing.',
    h=>h.filter(x=>x!==null).join('')==='2525',
    'Two red windows, two black. Between them you catch a glimpse of a bare room and a pallet with a white coverlet. The woman has a slate. She has drawn a pelican with its beak in its own breast, feeding the young its blood.\n\n“My name is Senn,” says the boy. “She thinks your head is in the way. She’s pointing to the next mark on the wall.”',
    'With sun at Root, both lights need to land on Flame first. Raise Root. Raising Flame too will give a quick repeat.'],
  ['A finger on the sill','Meet at Eye on beat three and Fang on five. Also make exactly one exchange.',
    h=>h[2]===4&&h[4]===1&&h.filter(x=>x===6).length===1,
    'One of the windows opens a crack. A long black finger curls round the sill. Now you can hear the voice of an educated woman, very hoarse. “The scribe’s vice. Write down every blessed thing. You haven’t been changing my figures, have you? How many years?”\n\nSenn takes your arm. “The year the river froze from the bottom. That’s how long.”',
    'Sun at Root. Lift both starting fins, and the one between Root and Flame.'],
  ['The width of a hand','Make just two meetings. Flame on beat one, Shell on six. No exchanges.',
    h=>h[0]===2&&h[5]===5&&h.filter(x=>x!==null).length===2,
    'The hand comes through. It is so large it fills the room. Resisting an impulse to run, Senn pours his bucket of hot water over the shrivelled fingers. She sits with you a while in this fashion. By the time she can speak again the nails have turned pink.\n\n“I need to come out through a living heart,” she says. “That’s how I came in.”',
    'Sun at Root again. Lift every fin except Wing.'],
  ['The opening of the chest','First meeting at Root on beat five, then Wing on seven. No exchanges. A heartbeat.',
    h=>h[4]===0&&h[6]===3&&h.filter(x=>x!==null).length===2,
    'A lid clicks. What comes out through it is a brown bird about the size of a thrush, dragging a train of black silk and a pair of gold-rimmed spectacles. She scrabbles upright, shakes herself, and hops over to the bucket to look at her reflection.\n\n“Oh good. I still have my own eyes.”\n\nA glass bulb in the side of the machine beats on after the lights go out. You can use this rhythm for any egg in the nursery.',
    'Sun at Root. Only Flame and Eye raised.']
]

export function chamber(c){
  const r=c.f.bird,o=orders[r.patron],reel=r.reel
  return wheel+'. Moon starts opposite sun. Sun goes forward, moon back. Leave a low fin by one step or a raised fin by two. Each departure flips that fin. Meet to make goods, trade places for an exchange.'+
    '\n\n'+description(r)+' · '+filters[r.medium]+'. '+(r.depth?'Forecast '+trace(r,r.depth)+' ('+r.depth+'/8).':'Try a dry stroke or run all eight for one earth.')+
    (r.run?'\n\nLast flight · '+description(r.run)+' · '+trace(r.run,8)+'.':'')+
    (o?'\n\n'+o[0]+' · '+o[1]:'\n\nLady Ermine has a proposal for your nursery.')+
    (reel?'\n\nFlywheel · '+description(reel)+' · '+filters[reel.medium]+' · '+reel.remaining+' runs to go · '+reel.ready+' waiting.':'')
}
export function drift(c,from,to){
  const t=c.f.bird.reel
  if(t?.remaining&&to>=t.due){
    const n=Math.min(t.remaining,Math.floor((to-t.due)/(t.period||8))+1)
    t.due+=n*(t.period||8);t.remaining-=n;t.ready+=n
    if(!t.remaining)c.log('A faint succession of knocks in the ground. Your Pelican has wound down. Collect the trays at Blue Pottle.')
  }
}
function pay(c,r,n=1){
  const out=output(r)
  for(const k in out)c.give(k,out[k]*n)
  return goods(c,out)
}
export function pelican(c,add){
  const f=c.f,r=f.bird,n=r.skies.filter(Boolean).length,o=orders[r.patron]
  const spec={sun:r.sun,raised:r.raised,medium:r.medium}
  for(const [i,name]of signs.entries()){
    const raised=high(r.raised,i)
    add('fin'+i,(raised?'Lower ':'Raise ')+name,{group:'Fins',hours:0,hint:(i===r.sun?'Sun here. ':i===next(r.sun,3)?'Moon here. ':'')+(raised?'2 → 1 step':'1 → 2 steps')},()=>{
      r.raised^=1<<i;r.depth=0
      c.log(name+' clicks into the '+(raised?'lower':'upper')+' groove. '+description(r)+'.')
    })
  }
  if(r.raised||r.sun)add('reset','Lower all · sun to Root',{group:'Two lights',hours:0},()=>{
    r.raised=0;r.sun=0;r.depth=0;c.log('The bird settles on its nest.')
  })
  add('dry','Turn a dry beat',{hours:0,group:'Two lights',hint:r.depth===8?'Restart the forecast.':'Step through the forecast. Fins reset for the real run.'},()=>{
    r.depth=r.depth%8+1
    c.log(verse(flight(r)[r.depth-1],r.depth-1)+(r.depth===8?' Yield · '+goods(c,output(r))+'.':''))
  })
  if(lore(c)>=5)add('all','Read all eight beats',{hours:0,group:'Two lights',hint:'Lore + Sight + Assay 5. Forecast yield.'},()=>{
    r.depth=8;c.log('You trace both paths in the soot. '+trace(r,8)+' · '+goods(c,output(r))+'.')
  })
  add('legend','Read the catch chart',{group:'Two lights',hours:0},()=>{
    c.log(legends.join('\n')+'\n\n'+sinks.join('\n\n'))
  })
  if(n>1)add('filter','Change catch · '+filters[r.medium]+' → '+filters[(r.medium+1)%(n===6?3:2)],{group:'Two lights',hours:0},()=>{
    r.medium=(r.medium+1)%(n===6?3:2);c.log(sinks[r.medium])
  })
  add('run','Wind eight beats',{group:'Two lights',cost:{brewDross:1},hours:2,hint:r.depth===8?goods(c,output(r)):'Try dry strokes for a free forecast. Results reset the fins.'},()=>{
    f.started=true;r.visits++;r.run=spec;r.depth=8
    const h=events(r),amt=pay(c,spec)
    c.log('The beak drums on the copper breast. Each of the eight strokes leaves a little mark in the soot. '+trace(r,8)+'. You collect '+amt+'.')
    if(h[4]===0&&h[6]===3&&h.filter(x=>x!==null).length===2&&c.mark('pulse','Caught a heartbeat in a glass bulb')){
      c.log('One, two. One, two. The Pelican will lend this pulse to an egg in the nursery.')
    }
    if(o&&o[2](h)){
      r.patron++;c.give('coin',5);c.xp('lore',3)
      c.log(o[3]+' Five pennies roll into the catch tray.')
      if(r.patron===orders.length){c.mark('dam','Recovered Lady Ermine, the Pelican’s maker');c.give('brewStar',2)}
    }else c.xp('craft')
  })
  if(o)add('clue','Ask about '+o[0],{group:'Two lights',hours:0,hint:'Show a solution.'},()=>{
    c.log('The boy takes out a little folded square of paper. “This is what my mother had last time. She didn’t press hard enough on the handle, that’s all.” '+o[4])
  })
  const period=hand(c)>=7?5:8
  if(!r.reel&&r.run&&Object.keys(output(r.run)).length)add('wind','Repeat last flight five times',{group:'Flywheel',cost:{brewDross:3},hint:description(r.run)+'. Every '+period+' hours · '+goods(c,output(r.run))+'. Craft + Focus + Assay 7 cuts the interval to 5h.'},()=>{
    r.reel={...r.run,remaining:5,ready:0,due:c.hour+period,period};c.log('The bucket sinks into the cold water. A shift at the handle puts enough spring into the Pelican for five long flights while you are away.')
  })
  if(r.reel?.ready)add('trays','Collect '+r.reel.ready+' trays',{group:'Flywheel',hours:0,hint:'Per tray · '+goods(c,output(r.reel))+'.'},()=>{
    const t=r.reel;c.log('In the drip room '+t.ready+' shallow trays have been left out to cool. Each holds '+pay(c,t,t.ready)+'.')
    t.ready=0;if(!t.remaining)r.reel=null
  })
  for(const [i,h] of r.skies.entries())if(i!==r.sun&&(h||c.has(saltId(i)))){
    add('sky'+i,(h?'Set':'Bind')+' sun at '+signs[i],{group:'Bearings',hours:h?0:1,cost:h?{}:{[saltId(i)]:1},hint:h?'Move both lights.':'Permanent starting point. One new bearing unlocks salt catch, all five unlock fine work.'},()=>{
      r.skies[i]=true;r.sun=i;r.depth=0
      if(n===5&&!h)c.mark('six','Set the sun wherever you please')
      c.log('The sun runs along the underside of the rim. The moon settles opposite it at '+signs[next(i,3)]+'.')
    })
  }
  if(n===1&&!r.skies.slice(1).some((_,i)=>c.has(saltId(i+1))))add('bearings','Examine the bearings',{group:'Bearings',hours:0,hint:'Bind pure salts to unlock starting positions and catch filters.'},()=>{
    c.log('Six round mouths, one plugged with seed green salt. Bring any pure salt other than Root from the Marriage Still. A second bearing lets you catch pure salts on the fly.')
  })
  if(!o&&!r.mother){
    add('pupil','Offer Ermine a chair in the nursery',{group:'A bird in spectacles',hint:'She lends the egg an extra instinct. Permanent.'},()=>{
      r.mother='pupil';c.mark('pupil','Made the creature Lady Ermine’s pupil')
      c.log('“I shall teach it to be suspicious of clever men bearing very small tools.” She takes up residence on a swing over the egg, and asks Senn to bring her a comb.')
    })
    add('writ','Send Ermine to the Lettered Coast',{group:'A bird in spectacles',hint:'She teaches you to draw the life out of glass. Melt spare fittings at the Pelican for pure salts instead.'},()=>{
      r.mother='writ';c.mark('writ','Sent Ermine to amend the books')
      c.log('She turns up a wingtip, gets ink on it and writes a hasty note of introduction to the bird in the mirror. “Someone’s got to correct the literature. Half the children in those schools are turning themselves into natural history specimens.” She gives you the law of glass and departs at a rapid hop.')
    })
  }
  if(r.mother==='writ')for(const [i,k] of ['Trellis','Rasp','Hearth','Swift','Prism','Stopper'].entries()){
    if(c.has('brew'+k))add('melt'+i,'Melt '+k+' glass',{cost:{['brew'+k]:1},group:'Law of glass',hint:'Gain '+signs[i]+' and '+signs[next(i,3)]+' salts.'},()=>{
      c.give(saltId(i));c.give(saltId(next(i,3)))
      c.log('Warm water, cold water, warm water again. Two cakes of salt slide away from one another in the pan.')
    })
  }
}
