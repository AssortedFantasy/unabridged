import {prose,name,change} from './common.mjs'
import {back,menu} from './growing.mjs'
// One Sunday from the other end of parenthood. Eight local fair bells,
// no outside clocks or purchases. Leaving the Row pauses at the current bell.
export const fairState=()=>({fair:null,memory:'',badges:[]})
const games=[
  ['sweet','Buy a stick of barley sugar',1,'The first inch tastes of the pan. The rest tastes of summer. There’s plenty for two.'],
  ['rill','Meet the girl under the cake stall',0,'“I’m Rill,” says a voice from behind the trestle. “I’m running away with the fair. I mean to be a lady who walks on a wire.”'],
  ['goat','Brush the little white goat',0,'A boy lets you hold the brush. There are a dozen blue ribbons on her collar and a great quantity of chewing left to do in your hair.'],
  ['tail','Try the lucky dip',1,'A parcel at the very bottom. It contains the painted silk tail of an enormous fish.'],
  ['toss','Throw rings at the pegs',1,'One over the peg, one over the man’s wrist. You choose the little red whistle as your prize.'],
  ['act','Go behind the puppet booth',0,'A row of painted heads watching you very attentively. The man in the chair is trying to work two puppets and play a thunder sheet at the same time.'],
  ['coin','Help roll up a canvas',0,'You are paid a whole button for your work. You knot it into your sleeve on the way back so as not to lose it.'],
  ['ladder','Climb the rickety steps to the wire',0,'The boards sway. You see the whole country in a single glance. There’s chalk for your hands and a spare balancing pole with a split at one end.'],
  ['rain','Shake the thunder sheet',0,'When the little king puts his sword in the air you make the kind of noise you wish a sword would make. The audience jumps a clear foot off the ground.'],
  ['meet','Share your sugar with Rill',0,'Rill eats carefully around the end you’ve put in your mouth. “You can come away with me,” she says, “if you can walk the wire.”'],
  ['harness','Make wings for the goat',0,'The silk fans out on both sides. The goat regards her reflection in the tin bath with great satisfaction.'],
  ['call','Call the goat out of the ring',0,'She comes to your whistle at a run. You put a hand on her neck. She knows what you’re going to ask her to do.'],
  ['sky','Lead the parade on a flying goat',0,'The wings shake out. For one delicious moment you can’t feel the ground under you. The goat carries you past the grandstand and three feet up the side of the brewery.'],
  ['storm','Play the part of the storm',0,'You whistle the wind and do the thunder with your whole body. The man with the puppets puts your name up on the bill.'],
  ['fly','Walk the wire hand in hand with Rill',0,'It’s a very short piece of wire and there’s a great big bed underneath. Once you’re up there it might as well be the distance from here to the moon.'],
  ['letter','Give Rill your address',0,'She spells it back to you. Nobody has ever asked her to write before. “Do I have to know how?” You tell her to send a picture.'],
  ['home','Sit with your grown-up',0,'You lean all your weight against a warm side. There is a clean handkerchief, with a knot in the corner. Your grown-up gives you what was in the knot.']
]
const by=Object.fromEntries(games.map(g=>[g[0],g]))
const goals={
  sky:['A flying goat','Brush the goat and try the lucky dip for wings. Win a whistle to call her. Lead the parade by bell 6.'],
  storm:['A thunderous part','Go backstage, make thunder and win a whistle. Give a performance from bell 5.'],
  fly:['Across the sky','Meet Rill and share a sweet. See the wire before dark. Walk together from bell 4.'],
  letter:['A letter from the road','Share a sweet with Rill. Exchange addresses before the fair leaves.']
}
const has=(s,k)=>s.done.includes(k)
const conditions={
  ladder:['','',6],rain:['act'],meet:['sweet rill'],harness:['goat tail'],call:['goat toss'],
  sky:['harness call',4,6],storm:['rain toss',5],fly:['meet ladder',4],letter:['meet',4]
}
const cost=(s,k)=>k==='toss'&&(s.both||s.k==='n')||k==='tail'&&(s.both||s.k==='p')?0:by[k][2]
const gain=k=>k==='coin'||k==='home'?1:0
const getTurns=s=>s.done.length+s.wait
const available=(s,k)=>{
  const [req,,end]=conditions[k]||['']
  return !has(s,k)&&(!req||req.split(' ').every(x=>has(s,x)))&&(!end||end>getTurns(s))
}
export function fairScene(c){
  const f=c.f,s=f.fair
  if(!s)return prose(f,'A note in your own handwriting, on the back of an old laundry ticket. “Tomorrow I’ll be six. Please take me to the fair. Have me home by supper.”\n\nBena catches you staring at it. “You know the rings run the other way too? One Sunday, ¤. Let the children do the worrying.”\n\nPick a grown-up. Trust 4 adds a button to spend. Kinship 4 means both children come and you get both free turns. The fair lasts eight bells. You can leave the Row at any time and pick up the day where you left off.')
  if(s.rules)return Object.entries(goals).map(([k,[title,text]])=>title+(has(s,k)?' ✓':'')+' · '+text).join('\n\n')+'\n\nStalls can be visited once each. Your prizes stay with you. You can keep more than one memory.'
  const t=getTurns(s)
  const log=s.done.map(k=>goals[k]?.[0]).filter(Boolean).join(' · ')
  if(t>=8)return prose(f,'The sun is level with the edge of the trestle tables. The shoes you put on this morning are pinching your toes. Somebody’s got to carry you back.\n\n'+(log||'A quiet day out')+'\n\n“¤,” says '+name(f,s.k)+', “do you remember the old way home?”')
  return 'Six years old · Bell '+(t+1)+'/8 · '+s.coins+' buttons · With '+name(f,s.k)+(s.both?' and '+name(f,s.k==='n'?'p':'n'):'')+
    '\n\n'+[ 'You can see people’s knees and not very much else. The air smells of hot butter and horses.',
    'Somewhere above your head a voice is shouting the names of the runners in the three-legged race.',
    'A little gust of wind lifts the skirts of all the tents at once.',
    'The parade starts. Those are real silver bells on the feet of the big grey horse.',
    'Somebody is banging a pot lid in front of the puppet booth to call people in.',
    'Last call for the parade. Last chance to climb the wire steps.',
    'The afternoon light is doing strange things to the polished surfaces of the drums.',
    'Last bell. You can see right over the heads of the smaller children now.'
  ][t]+(log?'\n\n'+log:'')
}
function finish(c,s,ride){
  const f=c.f,awards=Object.keys(goals).filter(k=>has(s,k))
  for(const k of awards)if(!f.badges.includes(k)){
    f.badges.push(k);c.mark('fair'+k,goals[k][0]);c.xp({sky:'wild',storm:'guile',fly:'blade',letter:'heart'}[k],2)
  }
  if(!f.memory){
    c.give('cradleTicket')
    c.mark('six','Six years old at the fair')
  }
  f.memory=ride?'carried':'walked'
  change(f,ride?{[s.k]:1}:{pair:1})
  const callback=s.k==='n'?'You remember the size of her arms in that old baby bonnet.':'He used to fit in the crook of one arm.'
  c.log(prose(f,(ride?name(f,s.k)+' swings you up on broad shoulders. '+callback:'You go hand in hand between the two of them. Every few paces they have to lengthen their stride to keep up with you.')+
    '\n\nAt the gate you are exactly your own size again. You stand there a long while, the three of you, unable to let go.'+
    (has(s,'letter')?'\n\nThere is a drawing under the front door. Two little people strung on a wire.':'')+
    (f.badges.length===4?'\n\nThe ticket in your pocket has turned bright gold.':'')))
  if(f.badges.length===4&&!c.done('cradle:gold')){
    c.give('cradleGold');c.mark('gold','Four memories of the fair')
  }
  f.fair=null;f.page=''
}
export function fairActions(c,add){
  const f=c.f,s=f.fair
  if(!f.page&&f.closed)menu(c,add,'fair',s?'Go back to the fair':f.memory?'Be six again':'Read tomorrow’s laundry ticket','Let your children look after you for a day.')
  if(f.page!=='fair')return
  if(s?.rules)return add('programme','Put the programme away',{hours:0},()=>{s.rules=false;c.log('You fold it into a paper hat.')})
  back(c,add)
  if(!s){
    for(const k of ['n','p'])add('grown'+k,'Ask '+name(f,k)+' to take you',{hint:(2+Number(f[k]>=4))+' buttons. '+(k==='n'?'A free ring toss.':'A free lucky dip.')},()=>{
      f.fair={k,both:f.pair>=4,coins:2+Number(f[k]>=4),wait:0,rules:false,done:[]}
      c.log('The house gets very big all at once. You hold your arms up. Somebody puts a jersey over your head.')
    })
    return
  }
  const t=getTurns(s)
  if(t===8){
    add('carry','Ask to be carried',{hint:'One trust.'},()=>finish(c,s,true))
    add('walk','Walk home with both of them',{hint:'One kinship.'},()=>finish(c,s,false))
    return
  }
  for(const [k,label,,story] of games)if(available(s,k)){
    const pay=cost(s,k)
    const start=conditions[k]?.[1]
    add('stall'+k,label,{group:conditions[k]?'Fairground':'Afternoon',hours:0,hint:(pay?'One button.':gain(k)?'Earn a button.':'Free.')+' One bell.'+(goals[k]?' Keep a memory.':''),disabled:start&&t+1<start?'From bell '+start+'.':s.coins<pay?'Need a button.':''},()=>{
      s.done.push(k);s.coins+=gain(k)-pay;c.log(story)
    })
  }
  add('programme','Read the programme',{hours:0,hint:'See how to make all four memories.'},()=>{s.rules=true;c.log('A little paper programme, printed in two colours.')})
  add('dusk','Wait for supper',{hours:0,hint:'Spend all the remaining bells.'},()=>{s.wait+=8-t;c.log('You find a place to sit and watch the people go past.')})
}
