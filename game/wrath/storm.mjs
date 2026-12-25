// A true crossing is a path through the whole breaker. A leap only
// touches the landing square. Drift is printed before steering. Missing
// a hand leaves the swimmer in the water, available on another pass.
const lanes=['Port','Wake','Starboard']
const objects={
  '.':'air','/':'spar','#':'tooth','+':'lift','!':'blast',
  M:'Miri',Z:'Zet',O:'Ossa',B:'ox bell',F:'flag'
}
const course=[
  ['The first burning comb','+./',0,'The ship goes up on end. Out from underneath it swarms a school of little ships no longer than a man’s thumbnail. The color of the water is the color right inside my eyelid.'],
  ['Wind out of his sleeve','M#.',-1,'A wrist of bronze, as long as the journey to a foreign sea, slides in under the flotilla. All the little ships go spinning away down the hairs on his arm.'],
  ['The tenement roofs','/!+',1,'I see copper pans and elbows, a kite with grass for a tail. I see comets in the shape of men as they jump from roof to roof.'],
  ['Belfry on the move','.#B',1,'We pass so near the bell house that I see a little dried watchman tied to the clapper. The bell is gone.'],
  ['House of feathers','#+Z',0,'A room the size of a hayrick tumbles about in the blast. They were stuffing pillows there when it came. I laugh and spit them out. My mouth is full of down.'],
  ['The sharp lip','##!',-1,'The lower lip of Doru. Down in the creases silverfish run for cover. I am going over it like a sled down a good hill.'],
  ['The upper teeth','!#+',1,'The teeth are the color of butter. One is bound about with iron. Through the gap beside it a great sobbing wind blows in.'],
  ['The chain of kisses','O/#',-1,'I see the punishment of the women who refused him. He has hung their mouths on a chain with a little of the voice left in each one. They spit as I go through.'],
  ['Staff of the standard','+F!',0,'The city flag trails in the air as long as a funeral train. The fringe is made of the hair of the first of the women he took up into the night.'],
  ['Ash out of the east','!/+',1,'The light goes down to the width of an eyelash and I go through what is left shining.'],
  ['Palace of the gunner','/#.',-1,'A single man asleep with his head on the butt of the gun. The wind takes the gun and the man and the marble house all together.'],
  ['The leap into Amar','#+#',0,'I hear my name rolling along the tops of a thousand walls. I hear my name in the rattle of beans in a dried pod on the very last of the ships.']
]
export const companions={
  M:['Miri','A fist with a burn on it like a pair of lips breaks the surface. I catch hold of it. Up on board comes a woman with a great iron pin between her teeth. “I have one of his nails,” she says. “Let me at the rest!”','She can pin the Bronze Hand and help at the crown.'],
  Z:['Zet','A boy in a cloak of goose feathers. He straps a second spar to the mast with the braces off his trousers. “Float west of the god,” he shouts, “for he’s blind on that side!”','He can fly a river wall out of its bed.'],
  O:['Ossa','I rip a mouth from the chain and thrust it into the air like a lamp. A great woman all in blue comes rising out of the light of it. She screws her mouth back on. The mast bends at her first breath.','She can silence the echo in his throat.'],
  B:['Bell of the Ox','I get my arm through the ring of the bell and the next nine waves come pouring out of its mouth.','Wear it for vigor and spirit.'],
  F:['Flag of Amar','I wrap it once about my chest. The great train goes snapping out behind me till it covers the sky from shoulder to shoulder.','Wear it for speed and might.']
}
export const kept=(f,id)=>!f.ash&&f.rescued.includes(id)
const steering=[
  ['port','Haul to port',-1,1,0,'I haul till the rope cuts my hand.'],
  ['wake','Hold before the wind',0,1,0,'Through the middle. Right through him.'],
  ['star','Haul to starboard',1,1,0,'My knee in the wet wood, my foot against the mast!'],
  ['hammer','Break with the hammer',0,1,1,'I strike my oar against the prow and the note cuts everything in front of us clean in half.'],
  ['salt','Leap a crest',0,2,1,'A mouthful of salt! I blow into the water. It comes up under the ship in a pillar.'],
  ['breath','Kill the wind',0,1,1,'I take a whole wind into my lungs. For a space I hear only the humming in the end of the ropes.']
]
export const ship=()=>({i:-1,lane:1,lift:2,holes:0,old:'',clean:true})
const hull=c=>3+Number(c.trait('sail')>=2||c.job==='join')+Number(c.past==='mill')
const air=c=>3+Number(c.trait('speed')>=2||c.past==='chart')
function plan(c,s,op){
  const [key,,turn,stride,spent]=op
  const i=s.i+stride
  if(i>=course.length)return null
  const lane=s.lane+(key==='breath'?0:course[i][2])+turn
  if(lane<0||lane>2)return null
  const block=course[i][1][lane]
  let holes=block==='#'?2:block==='/'?1:0
  if(key==='hammer'||c.job==='ward'&&holes===1)holes=0
  const free=key==='salt'&&c.job==='ford'&&s.old!=='salt'||key==='hammer'&&c.job==='edge'&&s.old!=='hammer'||key==='breath'&&c.job==='bear'&&s.old!=='breath'
  const cost=free?0:spent
  const charge=block==='+'?2:key==='wake'?1:0
  const plus=block==='!'&&key!=='hammer'&&key!=='breath'
  const burn=plus?Math.max(0,4-Math.floor(c.trait('fire'))):0
  return {i,lane,block,holes,cost,lift:Math.min(air(c),s.lift-cost+charge),burn}
}
function preview(c,s,p) {
  const hit=p.holes?' · '+p.holes+' hull damage'+(s.holes+p.holes>=hull(c)?', wreck':''):''
  const burn=p.burn?' · '+p.burn+' heat damage before Guard':''
  const found=companions[p.block]&&!c.f.rescued.includes(p.block)?' · '+companions[p.block][2]:''
  return lanes[p.lane]+' · '+objects[p.block]+' · end with '+p.lift+' lift'+hit+burn+found
}
function advance(c,p,op) {
  const f=c.f,s=f.ship,{block,holes,lift,i,lane,burn}=p
  const [key,,,,,text]=op
  s.old=key;s.i=i;s.lane=lane;s.lift=lift;s.holes+=holes
  c.log(text+' '+course[i][3])
  if(burn||holes)s.clean=false
  if(burn)c.hurt(burn)
  if(holes)c.log(holes===1?'A spar comes up between the two boards.':'Two holes in my ship! I see him grin through the holes.')
  if(s.holes>=hull(c)){
    f.ship=ship()
    c.log('The two halves of the door go their separate ways in the sea of fire. My yellow friend whistles between his teeth, and up from the wet red deep they come again. All whom I raised have reached the city. I go back to the breaking wave.')
    return
  }
  if(companions[block]&&!f.rescued.includes(block)){
    f.rescued.push(block)
    if(block==='B'||block==='F')c.give(block==='B'?'wrBell':'wrFlag')
    c.log(companions[block][1])
    c.mark('wind'+block,'Raised '+companions[block][0]+' from the burning sea')
  }
  if(i===course.length-1){
    f.ship=ship()
    if(!f.gate) {
      f.gate=true;c.mark('gate','Drove a door through the teeth of Doru');c.xp('wild',3)
      c.log('The door flies up the long white stair, splitting every step in half. On either side of us the houses pour out their people. A boy runs the whole length of the avenue with a cured ham in his arms to feed me. The man in yellow slaps the mast with his bare hand. I say, “What’s your name?”\n\n“Red Tam,” he says, “son of Tam. That’s my wife there at the foot of the tower. That’s my little girl with the hammer. Give them your word.”')
    }
    if(s.clean&&c.mark('untouched','Crossed the furnace unburned')){
      c.give('wrFoam')
      c.log('I open my hands and where there ought to be blood I find two little feathers of snow.')
    }
    c.move('wrCity')
  }
}
const next=(f,offset)=>{
  const row=course[f.ship.i+offset]
  if(!row)return ''
  return row[0]+' · drift '+['port','none','starboard'][row[2]+1]+' · '+[...row[1]].map((k,i)=>lanes[i]+' '+objects[k]).join(', ')+'.'
}
export function blastScene(c) {
  const f=c.f,s=f.ship
  return lanes[s.lane]+' · hull '+(hull(c)-s.holes)+'/'+hull(c)+' · lift '+s.lift+'/'+air(c)+' · '+(course.length-s.i-1)+' crests to Amar.\n\nNext · '+next(f,1)+(next(f,2)?'\nLeap · '+next(f,2):'')+'\n\nSteer after drift. Hold for one lift, land on a lift for two. Hammer shatters teeth, spars and blasts. Salt skips a crest. Breath cancels drift and blast. A wreck resets the crossing. Rescues hold.'
}
export function blast(c,add) {
  const f=c.f,s=f.ship,group='Through his teeth'
  for(const op of steering) {
    const p=plan(c,s,op)
    if(!p)continue
    add('ship'+op[0],op[1]+(p.cost?' · 1 lift':''),{group,hours:0,hint:preview(c,s,p),disabled:p.cost>s.lift?'Need lift':''},()=>advance(c,p,op))
  }
  if(s.i>=0)add('about','Ride the wind back to the start',{group,hours:0,hint:'Keep rescues. Repair hull.'},()=>{
    f.ship=ship();c.log('I put my heel against the end of the mast and kick. The ship makes a great circle and lands running at the foot of the first wave.')
  })
  if(f.gate)add('home','Climb the broken steps',{group,hours:1,hint:'Back to Amar. Keep your position in this crossing.'},()=>{
    c.move('wrCity');c.log('Up by the cuts in the white steps. The children hold out their arms to me at the top.')
  })
}
