export const fairInit=()=>({fair:0,bout:null,won:[],school:'',belt:'',record:0})
export const fairItems={
  hearthApron:{name:'Champion’s apron',desc:'Flour rubbed into the lining and a tin medal at the throat.',slot:'body',tags:'cloth garment',traits:{might:1,guard:2}},
  hearthBelt:{name:'Open belt',desc:'The ears of wheat are wrought in gold wire. Room for one more name on the back.',slot:'body',tags:'leather garment',traits:{might:2,vigor:5,blade:1}}
}
const rivals=[
  ['Sixpence','A young cooper. Goes at everything head on.','rrpgdrp','A couple of barrel hoops come flying into the ring. Sixpence catches one on each arm and takes his bow.'],
  ['Bet of the Gate','Takes a grip whenever you let go.','gpdgrdr','“Oh, very tidy.” Bet remains seated in the sawdust, taking a small stone out of her shoe.'],
  ['The Post','A ferryman who cannot be driven while planted.','pgrpdgp','The Post is smiling. His followers are shocked. None of them have seen the gap in his teeth before.'],
  ['Mother Monday','Your breathing room is smaller. A rest recovers one less wind.','ddrgrpd','She offers to knit you a pair of stockings. From the ground the holes in yours were plain to see.'],
  ['Sir Agnes','A rush takes two spaces if it connects.','grrdrpg','Sir Agnes has lost a spur. The ushers send everybody out and take up the boards one at a time.'],
  ['The Ear','You begin in his grasp. He wins a tie.','pdgrrgg','The Ear puts his head on Fair’s shoulder. There is a little line of white stitches in the cartilage, very neat. The two men shake for a while before you realise they are laughing.']
]
const tells={r:'Rush · takes ground',p:'Plant · stops a drive',g:'Grip · gains a hold',d:'Duck · slips a throw'}
const plays={
  brace:['Stand fast',0,'Stop a rush, gain 2 wind. Yield to a grip.'],
  hook:['Take the sleeve',1,'Gain a hold, even against a duck. Vulnerable to a rush.'],
  wheel:['Turn aside',1,'Turn a rush two spaces against them. Break a grip. Lose a hold against a plant.'],
  push:['Drive',2,'Take two spaces against a grip or duck, one against a rush. A plant costs you ground.'],
  toss:['Throw',2,'Spend two holds to pin. A duck slips it and takes a space.'],
  low:['Go low',0,'Recover 1 wind. Gain two holds against a plant, lose one against a grip.']
}
const clamp=(x,n)=>Math.min(n,Math.max(-n,x))
const call=b=>rivals[b.id][2][b.turn]
function move(b,key){
  const t=call(b),rush=b.id===4?2:1
  let dx=0,grip=0,wind=-plays[key][1],win=false
  switch(key){
    case 'brace':wind=b.id===3?1:2;if(t==='g')grip=-1;break
    case 'low':wind=b.id===3?0:1;grip=t==='p'?2:t==='g'?-1:0;if(t==='r')dx=-rush;break
    case 'hook':grip=1;if(t==='r')dx=-rush;break
    case 'wheel':
      if(t==='r')dx=2
      if(t==='g')grip=b.grip<0?-b.grip:0
      if(t==='p')grip=-1
      break
    case 'push':dx=t==='p'?(b.id===2?-2:-1):t==='r'?1:2;break
    case 'toss':grip=-2;if(t==='d')dx=-1;else win=true;break
  }
  if(b.id===1&&key==='brace'&&t!=='g')grip--
  const v={...b,last:key,turn:b.turn+1,x:clamp(b.x+dx,4),grip:clamp(b.grip+grip,3),wind:Math.min(5,b.wind+wind)}
  const loss=v.x===-4||v.grip===-3
  const verdict=v.turn===7&&!loss&&!win&&v.x<4
  const points=v.x+v.grip
  return {v,win:win||v.x===4||verdict&&(points>0||points===0&&v.id!==5),done:win||loss||Math.abs(v.x)===4||verdict,
    text:win?'A clean fall.':loss?'Flat on your back.':v.x===4?'Both feet over the rope.':verdict?'The judges count '+points+' for you.':
      dx>0?'The rope rises behind the other wrestler.':dx<0?'You feel the first trickle of sawdust in your shoes.':grip>0?'A handful of good cloth.':grip<0?'A hand closes round the back of your neck.':'You can hear the dough rising in the pan.'}
}
export function fairText(c){
  const f=c.f,b=f.bout
  if(!f.fair)return 'An invitation to a benefit match lies on the breadboard. A sketch of two men locked in each other’s arms, both with the same long chin.'
  if(b){
    const [name,desc]=rivals[b.id]
    return name+' · '+desc+'\nExchange '+(b.turn+1)+'/7 · '+tells[call(b)]+'\nGround '+b.x+' · grip '+b.grip+' · wind '+b.wind+'/5\n\nVary your moves. Reach +4 ground or throw at +3 grip. At −4 ground or −3 grip you lose. After seven, ground plus grip decides. Ties are yours except against the Ear.'
  }
  if(f.fair===2)return '“This time I should like the audience to be able to see what’s going on,” says Fair. “Last time everybody had to stand up on their seats. They missed the bit where he bit his own ear.”'
  return 'Fight with Fair in your corner. '+f.won.length+'/6 opponents beaten. Win two bouts to arrange a benefit. Defeat the first five to meet the Ear.\n\n'+(f.record?'Best win · '+f.record+' exchanges.':'The fight stays here if you go out.')
}
export function fair(c,add){
  const f=c.f,b=f.bout
  if(!f.fair)return add('bill','Take the invitation',{disabled:f.trust.f<1?'Trust 1':''},()=>{
    f.fair=1;c.log('Fair turns out an hour early to have his hands taped. “No,” he says, when you offer him your corner. “I’m going to mind the towels this year. Get your coat off.”')
  })
  if(f.fair===2){
    for(const [id,label,hint,text] of [
      ['purse','Pay for raised seats','Gain 4 more coins the first time you beat each remaining opponent.','The last row has a magnificent view of the whole ring and the top of the neighbouring church.'],
      ['lesson','Open the floor for a public lesson','Start with an extra hold.','Fair drives a nail into the wall and hangs a loaf from it by the heel. “Forget your fingers,” he says. “Use the whole hand.”']
    ])add(id,label,{hint},()=>{
      f.fair=3;f.school=id;c.give('hearthApron');c.log(text+' He gives you his apron.');c.mark('fair','Held the benefit in Fair’s kitchen')
    })
    return
  }
  if(!b){
    rivals.forEach(([name,desc],i)=>{
      if(i===5&&f.won.length<5)return
      add('fight'+i,(f.won.includes(i)?'Rematch · ':'Challenge ')+name,{hours:1,hint:desc+' No loss of health or coin.'},()=>{
        f.bout={id:i,wind:c.trait('might')?5:4,grip:(f.school==='lesson'?1:0)-(i===5?1:0),x:0,turn:0}
        c.log('Fair pats your shoulder and steps out of the ring. '+name+' salutes you.')
      })
    })
    return
  }
  for(const [key,[name,cost,hint]] of Object.entries(plays)){
    const {v,win,done,text}=move(b,key)
    add(key,name+' · '+cost+' wind',{hours:0,group:'On the mat',hint,disabled:b.last===key?'No immediate repeats':cost>b.wind?'Out of wind':key==='toss'&&b.grip<3?'Need +3 grip':''},()=>{
      if(!done){f.bout=v;c.log(text);return}
      f.bout=null
      if(!win){c.log(text+' Fair gets you a towel and saves you a seat beside him.');return}
      const fresh=!f.won.includes(b.id),pay=fresh?4+b.id+(f.school==='purse'?4:0):1
      f.record=f.record?Math.min(v.turn,f.record):v.turn
      if(fresh)f.won.push(b.id)
      c.give('coin',pay);c.xp('blade',fresh?2:1);c.log(text+' '+rivals[b.id][3]+' Your share is '+pay+' coin.')
      if(f.won.length===2&&f.fair===1)f.fair=2
      if(fresh&&b.id===5){
        f.fair=4;c.give('hearthBelt');c.mark('ear','Won the Open belt from the Ear')
        c.log('“Which of us was it?” says the Ear. “Who do you think? I’d have had to go round the back to get at it from that angle.” Fair reaches out and tucks the ear back under the band of his old friend’s cap.')
      }
    })
  }
  add('yield','Concede the bout',{hours:0},()=>{f.bout=null;c.log('The other wrestler puts out a hand. Fair folds the towels.')})
}
