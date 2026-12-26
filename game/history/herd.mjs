import { title, bit, legacy, room, complete, has, end } from './layers.mjs'

// From, to, breath, alarm, story. The mother takes only explicit moves.
const ways=[
  [3,0,2,1,'She walks uphill very slowly. You can see her heart beating in the great drum of her belly.'],
  [3,2,1,4,'She makes a terrifying run from the grass to the lip of the ravine. Every cat in the gorge raises its head.'],
  [0,2,2,3,'The dry grass she picked up on the slope falls from her feet in the heat of the gorge. The cats are coming down out of the tree.'],
  [0,1,5,2,'The water floats her briefly as she crosses the old quicksand. She hangs by four loose black threads above the bottom of the world.'],
  [2,1,3,2,'She puts the lame foot down in the wet salt and roars like the noise a fire makes when you cast water on it.']
]
const prep=[
  ['Shoe the weak foot','The stone knives fit her toes so neatly they must be the reason people have started making knives. Your other foot is on the way down when you realise you have taught a whole people to wear shoes.'],
  ['Lay a cord through the salt','You go out up to the chest, keeping the cord straight. The salt stings like a hundred opened cuts. There is a green shore beyond the bar.'],
  ['Call the cats into the gorge','They drop soundlessly into the cut. The largest has a calf’s bone caught in its teeth. You let the carcass swing just beyond reach.'],
  ['Raise the sleeping herd','The song has three long notes, then a fourth for the animals that cannot be roused. They stand up in their hundreds, leaving dry beds the size of palaces.']
]
const effects=['Saves 2 breath leaving the fan.','Saves 1 breath entering the sea.','Lose 3 less nerve entering the gorge.','Lose 1 less nerve on every move.']
const prepared=(f,q)=>!!(f.prep&bit(q))
const price=(f,[from,to,b,n])=>[
  Math.max(0,b-(from===0&&prepared(f,0)?2:0)-(to===1&&prepared(f,1)?1:0)),
  Math.max(0,n-(to===2&&prepared(f,2)?3:0)-(prepared(f,3)?1:0))
]

export function herdScene(c,q) {
  const f=c.f
  if(f.first)return 'The black mother is over the bar. '+(f.first==='home'?'On the pale horizon a seam of green stands open like a door.':'An empty swathe in the grass marks the way she went.')+(q===3&&!f.mother?' The midwife crouches under a skin pulled tight between poles.':'')
  if(f.herd==null)return 'Find the web-handed midwife at the Warm bed. The animals are going east to summer. People can travel freely to prepare a path.'
  return 'Mother · '+title(4,f.herd)+' · breath '+f.air+' · nerve '+f.calm+'. She can spend her last point crossing. Prepare the way on foot, then lead her from her current location. She waits when you leave.\n'+
    (f.herd===1?'Help deliver the calf at the sea.':ways.filter(r=>r[0]===f.herd).map(r=>{
      const [b,n]=price(f,r)
      return title(4,r[1])+' · '+b+' breath, '+n+' nerve.'
    }).join(' '))+
    '\n'+effects.map((s,i)=>prepared(f,i)?'':title(4,i)+': '+s).filter(Boolean).join(' ')
}

export function herd(c,q,a) {
  const f=c.f
  if(f.first){
    if(q===3&&!f.mother)a('skin','Go under the skin','Ask what will become of the midwife.',()=>{
      f.mother=true
      c.log('The midwife is dividing her hair into a number of locks equal to the number of her people. You watch her bury one lock in each of the great footprints in the grass. “The further they go, the longer the hair,” she says. In the hole nearest her heel you can see the first faint threads of a road.')
      legacy(c,4,3); c.give('rope')
    })
    if(q!==3&&!((f.works[4]||0)&bit(q)))a('impress'+q,'Preserve a track of the herd','Recover a foundation on a route you missed.',()=>{
      c.log(['You make a cast of the soil under the knives. When you peel it away tiny edible flakes of stone have begun to sprout.','','In a great heel pit you find an entire family sheltering from the heat. You help them roof it over.'][q])
      legacy(c,4,q)
    },2,'Track casts','',{salt:1})
    return
  }
  if(f.herd==null&&q===3)a('meet','Join the midwife','Take charge of a straggler with 5 breath and 4 nerve.',()=>{
    f.herd=3; f.air=5; f.calm=4
    c.log('She takes a pebble out of her mouth. “Every year we follow them out. Every year we come home on the road the old ones remember. This is the last of the old ones. If she doesn’t get her child over the salt we will live and die on this side of it.”\n\nShe offers you the stone. Like everything else here it is too large for your hand.')
  })
  if(f.herd==null)return
  if(!prepared(f,q)){
    const cost=[
      has(c,'knife')||c.rank('craft')>=2?{}:{iron:1},
      has(c,'atPass')?{}:{rope:1},
      c.rank('wild')>=3?{}:{fish:1},
      has(c,'hsFlute')||c.rank('heart')>=2?{}:{bread:1}
    ][q]
    a('prep'+q,prep[q][0],effects[q],()=>{
      f.prep|=bit(q);c.log(prep[q][1]);c.xp('wild')
    },1,'Trail work','',cost)
  }
  if(f.herd!==q)return
  if(f.wall.includes(8)&&!f.soleUse&&q!==1)a('sandal','Sleep in the sandal tracks','Once per migration, recover 2 breath and 2 nerve.',()=>{
    f.soleUse=true;f.air+=2;f.calm+=2
    c.log('One print fits a person and one an animal. In the cool of the morning she waits by yours for you to get up.')
  },4,'Mother')
  if(complete(f,4)&&!f.beat&&q!==1)a('beat','Answer the calf’s heartbeat','Recover 2 nerve once.',()=>{
    f.beat=true;f.calm+=2
    c.log('Your hands beat a little faster than her heart, in answer to the small one you can hear beneath. The great head droops against you.')
  },0,'Mother')
  if(q!==1){
    if(!(f.fed&bit(q)))a('feed'+q,'Feed the mother','Restore 2 breath here once.',()=>{
      f.fed|=bit(q);f.air+=2
      c.log('The lip closes delicately over the loaf. The dark eye is fixed on you the whole time.')
    },1,'Mother','',{bread:1})
    for(const way of ways)if(q===way[0]){
      const [,dest,,,text]=way,[air,calm]=price(f,way)
      a('lead'+dest,'Lead to '+title(4,dest),'Spend '+air+' breath and '+calm+' nerve. The herd walks only forward.',()=>{
        f.air-=air;f.calm-=calm
        f.herd=dest;c.move(room(4,dest))
        c.log(text)
        if(dest!==1)legacy(c,4,dest)
      },2,'Mother',air>f.air?'Short of breath':calm>f.calm?'Too frightened':'')
    }
    if(q!==3)a('reset','Wait for the next migration','Start again at the bed. Keep trail work and foundations.',()=>{
      f.air=5;f.calm=4;f.fed=0;f.beat=false;f.herd=3;f.soleUse=false
      c.log('For one whole turning of the sun the mother stands as still as a mountain. You find her asleep in the grass.')
    },8,'Mother')
    return
  }
  if(!f.born)a('deliver','Catch the first traveller','Help the midwife bring down the calf.',()=>{
    f.born=true
    c.log('The stone flashes once. What falls into your arms in a hot slippery mass is an animal exactly the size of a village. In the interval before it draws its first breath you have time to walk down all the streets between its ribs.\n\nOn every door there is a name and a short direction home. You know in your bones this is what a road looks like before it has been walked.')
  })
  else {
    function finish(which) {
      f.first=which
      legacy(c,4,1);end(c,4,'calf','Brought the first traveller to summer')
      c.give('hsStone')
    }
    a('home','Teach the calf the homeward song','Give the old migration a permanent way back. Opens a path to the grass.',()=>{
      c.log('It takes the calf a long while to get the first two notes, and then to your surprise it sings the third quite beautifully. Out in the sea its mother turns back to listen. All the hairs on your arms lie flat, pointing west.')
      finish('home')
    })
    a('roam','Let the calf choose a new way','Give the old migration an unknown destination. Opens a path to summer.',()=>{
      c.log('It looks back as if expecting to be told where to go. When the word never comes the calf walks straight into the sky. A flock of startled fish gets up from among the clouds.')
      finish('roam')
    })
  }
}
