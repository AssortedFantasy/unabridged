// A stride transfers length between the horse and her shadow. The two tracks
// always add to four times the beat. All prices are paid in local resources.
export const stable='mirrorStable'
export const raceInitial=()=>({ride:null,gown:false,petition:null,sentence:''})
const tracks=[
  {3:'pike',4:'writ',6:'apple',7:'thorn',9:'seal',10:'toll',11:'arrow',14:'pike',16:'apple',18:'thorn',19:'oath',20:'toll',22:'pike'},
  {2:'thorn',4:'toll',5:'bell',6:'apple',7:'pike',9:'thorn',10:'song',12:'apple',13:'toll',15:'hoof',16:'pike',17:'thorn',19:'wreath',21:'pike',22:'apple'}
]
const signs={
  writ:['the payroll','A soldier’s ink-black thumb presses down on the paper, much too hard. There’s a hole in the document. Hold it up and it fits the hole in the prince’s coat.'],
  seal:['the gate seal','The order to open the gate to the hunt turns out to be the order to open the gate for a funeral, with a little careful work at the bottom.'],
  arrow:['the fletching','A goose feather grows out of the neck of the gallows. You break it off. It is still attached to six inches of rosewood.'],
  oath:['the last oath','An old man steps backwards into the path of the mare. Her feet go straight over him, as they did on the day of the hunt. “I’ll swear to it!” he bellows after you.'],
  bell:['a little bell','The black mare stamps one foot on the water. A little brass bell comes off the underside of the moon.'],
  song:['a song','Something is humming under the water. She lowers her head to listen. For the first time in her working life she can hear the people in the windows singing.'],
  hoof:['a hoofprint','For a step or two the shadow leaves a square print full of summer flowers. There’s a country here that would have a horse for a citizen.'],
  wreath:['a wreath','A wreath of tiny paper crowns lands lightly on the black mare’s ears. She doesn’t toss it off.']
}
const risks={pike:'lancers',thorn:'briar',toll:'toll gate'}
const notes=['Rein in Gown','Ease Gown','Ride level','Ease the shadow','Rein in the shadow']
const nameOf=t=>signs[t]?.[0]||risks[t]||t||'clear'
const terrain=(r,lane,pos)=>{
  const t=tracks[lane][pos]
  if(t==='toll'&&r.tolls)return
  if(t==='pike'&&r.peace)return
  return t
}
const line=(r,lane,at)=>Array.from({length:Math.min(7,24-at)},(_,i)=>{
  const k=i+1+at,t=terrain(r,lane,k)
  return k+(k===24?' court':t?' '+nameOf(t):'')
}).join(' · ')
const companion=f=>f.twist==='whole'?'Friday':f.twist==='road'?'Otter':'Tuesday'
const warrant=f=>Object.keys(f.ledgers).length>=3
export function tack(c,who){
  const f=c.f,sea=c.state.flags.mirrorland
  const rein=6+(f.aliases.includes(1)||c.rank('wild')>=3?2:0)
  const armour=Number(f.ledgers.saddle||false)+Number(f.ledgers.wages||false)+Number(warrant(f))
  const kin=f.vows?.hand
  return {
    step:0,mare:0,shadow:0,clues:[],songs:[],apples:0,fruit:[],tracks:null,
    rider:who,rein:rein+(who==='Job'?2:0),
    shield:armour+Number(f.aliases.includes(3))+Number(kin==='Pike')+Number(who==='Linn'),
    spur:1+Number(f.aliases.includes(4))+Number(c.trait('speed')>0)+Number(who==='Job'),
    tolls:!!(f.draft[0]||f.aliases.includes(2)||kin==='Veil'),
    peace:!!(f.aliases.includes(5)||f.end&&f.draft[2]===2),
    swap:f.ledgers.funeral?1:0,
    unhorse:who==='Tuesday'||who==='Friday'||who==='Otter',
    escort:who==='Ot'?(sea?.seats||[]).map(i=>2*(i+1)):[],
    pear:kin==='Fig'||f.end==='free'
  }
}
function fit(c,who){
  const r=tack(c,who)
  return 'Rein '+r.rein+' · protections '+r.shield+' · spurs '+r.spur+
    (r.swap?' · trade places once':'')+(r.tolls?' · no tolls':'')+(r.peace?' · no lancers':'')+
    (r.escort.length?' · town boats at '+r.escort.join(', '):'')
}
function embark(c,who){
  const f=c.f
  f.ride=tack(c,who)
  c.log(({
    Job:'Job fastens a saddle the size of a thimble between your feet. “Kick if I go to sleep,” he tells you.',
    Linn:'“Just this once,” says the marshal. She puts the red coat on inside out.',
    Tuesday:'Tuesday kisses the black mare between the eyes. “Always wanted one of these,” they say. “Used to hold a bit of string in my hand and gallop about.”',
    Friday:'The doctor takes a long time measuring the mare’s heart. “Sound as a bell,” he says at last. “I wonder who she’s got on the other end.”',
    Otter:'“Your friend sent a sea chart back with a man on his way to die,” says Otter. “Finest bit of horse country I ever did see.”',
    Ot:'A tiny figure falls out of the handglass into the shadow’s ear. Ot unrolls the chart of your last year and pens in some mooring posts.'
  })[who]+'\n\nThe rope pulls tight. The doors fly open. The white mare bolts to the left and the black mare to the right.')
}
function next(r,d){
  const mare=r.mare+d,shadow=r.shadow+4-d
  const pair=[d===0?null:terrain(r,0,mare),d===4?null:terrain(r,1,shadow)]
  const price=Number(d===0||d===4)
  const need=pair.filter(t=>risks[t]).length
  const boat=r.escort.includes(shadow)&&d!==4
  const bad=mare>24||shadow>24||r.step<11&&(mare===24||shadow===24)?'The two must finish together.':
    Math.abs(mare-shadow)>r.rein?'The rein won’t stretch.':
    r.spur<price?'Need a spur for a halt.':
    need>r.shield&&!boat?'Not enough protection.':''
  return {mare,shadow,pair,price,need:boat?0:need,boat,bad}
}
function done(c,r){
  const f=c.f,p=f.petition||{clues:[],songs:[],apples:0,guests:[]}
  for(const key of ['clues','songs'])p[key]=[...new Set([...p[key],...r[key]])]
  p.apples=Math.max(p.apples,r.apples)
  if(!p.guests.includes(r.rider))p.guests.push(r.rider)
  f.petition=p;f.ride=null
  c.log('The two horses pass one another at the courthouse door. There is absolutely no sound. Then the black one puts her nose into your collar. Both have made it. Snap stands up and goes to get the book of appeals.')
  if(c.mark('ride','Rode a mare through her own shadow'))c.xp('wild',3)
  if(r.clues.length>=2&&r.songs.length>=2&&c.mark('stride','Heard both sides of the saddle on a single ride')){
    c.give('mirrorSpur')
    c.log('The little iron spur on your left boot is on the right one too. Looking at it makes the world turn a fraction on its axis.')
  }
}
function advance(c,r,d,s){
  // Only one hoofprint survives in water. Avoid recursively saving old rides.
  r.tracks={...r,tracks:null,clues:[...r.clues],songs:[...r.songs],fruit:[...r.fruit],escort:[...r.escort]}
  r.step++;r.mare=s.mare;r.shadow=s.shadow;r.shield-=s.need;r.spur-=s.price
  const lines=[]
  if(s.boat)lines.push('A ferry from the glass lifts you clear. Ot blows the whistle and you’re on dry ground again.')
  for(const [j,t] of s.pair.entries()){
    if((!j&&d===0)||(j&&d===4))continue
    if(signs[t]){
      const a=j?r.songs:r.clues
      if(!a.includes(t)){a.push(t);lines.push(signs[t][1])}
    }
    if(t==='apple'&&!r.fruit.includes(j?24+r.shadow:r.mare)){
      r.fruit.push(j?24+r.shadow:r.mare)
      r.apples++;r.spur++
      if(r.pear)r.shield++
      lines.push('The mare snatches an apple. You can ask her for one more halt.'+(r.pear?' Another protection.':''))
    }
  }
  if(s.need)lines.push('You come through the obstacle. Protection spent · '+s.need+'.')
  c.log(lines.join('\n')||['A stride like the long stroke of a pen.','White foam shivers on the water road.','A small hand catches the end of the rein.','The bells get louder.'][r.step%4])
  if(r.step===12)done(c,r)
}
function strip(r){
  return 'Stride '+(r.step+1)+'/12 · separation '+Math.abs(r.mare-r.shadow)+'/'+r.rein+' · protections '+r.shield+' · spurs '+r.spur+
    '\nGown '+r.mare+'   →   '+line(r,0,r.mare)+'\nShadow '+r.shadow+'   →   '+line(r,1,r.shadow)+
    '\nEvidence '+r.clues.length+' · wishes '+r.songs.length+' · apples '+r.apples+
    (r.escort.length?'\nOt’s boats on the shadow road   '+r.escort.join(', '):'')+
    '\n\nSplit four steps. Only landing counts. Lancers, tolls and briars cost one protection each. Apples give another spur. Finish both roads at 24 on the same stride.'
}
function steer(c,add,r){
  for(const d of [2,3,1,4,0]){
    const s=next(r,d)
    add('stride'+d,notes[d]+' · '+d+' / '+(4-d),{hours:0,group:'The water road',disabled:s.bad,
      hint:'Gown '+s.mare+' '+(d?nameOf(s.pair[0]):'hold')+' · Shadow '+s.shadow+' '+(d!==4?nameOf(s.pair[1]):'hold')+
        (s.price?' · one spur':'')+(s.boat?' · ferry shields both':s.need?' · '+s.need+' protection':'')},()=>advance(c,r,d,s))
  }
  if(r.tracks)add('hoofprint','Step back into the last hoofprint',{hours:0,hint:'Undo one stride and any help used after it. Go back to '+r.tracks.mare+' / '+r.tracks.shadow+'.'},()=>{
    c.f.ride=r.tracks
    c.log('For a moment the water holds the exact shape of the shoes. You step back into it.')
  })
  if(r.swap&&r.mare!==r.shadow)add('crossRoad','Trade roads under the water',{hours:0,hint:'Exchange distances at once. Once per ride. No landing effects.'},()=>{
    r.swap--
    const old=r.mare
    r.mare=r.shadow;r.shadow=old
    c.log('The bottom comes out of the coffin. Gown goes through first. For a moment you can see the little white star under the shadow’s chin.')
  })
  if(r.unhorse)add('cutRein','Let the other rider take a fall',{hours:0,hint:'Spend your companion’s help. Gain two protections. They miss the finish.'},()=>{
    r.unhorse=false;r.shield+=2;r.rider='alone'
    c.log('Your companion lets go. The water road closes softly over their head. Two of the guards get off their horses to fish them out.')
  })
  add('dismount','Bring them both back to the start',{hours:0,hint:'Try again. Keep all earlier finishes.'},()=>{
    c.f.ride=null
    c.log('You pull the rein taut. Both roads unspool beneath you, right back to the stable.')
  })
}
export function rideScene(c){
  const f=c.f
  if(f.ride)return strip(f.ride)
  return 'A long row of riders’ hats. Under each, a bridle with a ticket on the browband. The one at the end is built like a pair of scales, with a single rein between two bits.'+
    '\n\nGive the mare and her shadow four steps between them every stride. They can be apart by the length of the rein. A halt costs a spur. Land on evidence on Gown’s road and wishes on the shadow’s. Collect two of each to ask them to testify. You can repeat the ride to get more.'+
    (f.petition?'\n\nIn court · '+f.petition.clues.length+' pieces of evidence · '+f.petition.songs.length+' wishes · best apple haul '+f.petition.apples:'')
}
export function enterStable(c,add){
  const f=c.f
  if(c.at!=='miStair'||!c.done('mirror:freight')||f.ball||f.tue)return
  add('stable',f.gown?'Go down to the double stall':'Follow the hoofprints under the stair',{hours:0,group:'The mare’s wages'},()=>{
    c.move(stable)
    if(!f.gown){
      f.gown=true
      c.log('A white mare stands on a dry floor. A black mare stands directly underneath her, knee deep in the water. The white one has the prince’s bit in her mouth. The black one has her teeth in a piece of paper.')
      c.log('“A summons,” says Snap. “They’ll take an appeal if both prisoners can get there for the same striking of the clock. Draw your own conclusions about why the court is at opposite ends of the road.”')
    }else c.log('You smell the sweet dust of new hay.')
  })
}
export function riding(c,add){
  const f=c.f
  if(f.ride)steer(c,add,f.ride)
  else if(!f.hearing){
    const party=['Job',companion(f)]
    if(f.aliases.includes(5)||f.letters.Pike)party.push('Linn')
    if(c.state.flags.mirrorland?.council?.length)party.push('Ot')
    for(const who of party){
      const special=who==='Job'?'Longer rein and extra spur.':who==='Linn'?'An extra protection.':who==='Ot'?'Your towns shield both horses on arrival by water.':'Can take a fall for two protections.'
      add('ride'+who,'Ride with '+who,{group:'The water road',hint:special+' '+fit(c,who)},()=>embark(c,who))
    }
  }
  add('yard','Up to the Antler Stair',{hours:0,hint:f.ride?'Pause the ride.':''},()=>{
    c.move('miStair')
    c.log('A soft grey nose follows you up as far as it can go.')
  })
}
