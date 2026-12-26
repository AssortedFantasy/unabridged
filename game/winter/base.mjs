// The local clock only runs under the keeper’s beam. One watch = six hours.
// All stores in here belong to the mess. A block or serving is much smaller
// than a world inventory item. Never mint the latter by unpacking the former.
export const hands = {
  noll: {
    name:'Noll', full:'Captain Noll Kirke', job:'axes',
    trade:'An extra block at the woodpile. Guides the sledge through gales.',
    intro:'Noll has got his captain’s hat back from a gull. It comes down over one ear where the gull stretched it. He is making everyone say their name and the last port they remember. One name on his list he keeps passing over.',
    down:'Noll is standing up when it happens. You have to bring him in like a long piece of furniture, minding the corners.',
    up:'“All hands,” says Noll as soon as he can speak, and has to be persuaded to count them sitting down.',
    talks:[
      '“Before I took to the sea I grew those little turnips with pink shoulders. Always thought I’d go back to it. I went back one year and all the good deep land was under houses. So I went round collecting rent. Lasted two days.”',
      '“Leven was a great big lump of a baby. Couldn’t get her under one arm. You’d see her mother on the road leaning over sideways like a pear tree. At fifteen she could pick her mother up and carry her home from a dance.”',
      '“When a ship goes missing they give you a little coloured print of her going out under full sail. I wonder who does them. Whether he gets to be at sea much.”',
    ]
  },
  bell: {
    name:'Bell', full:'Cherry Bell, cook', job:'net',
    trade:'One extra serving at the nets. Packs a hot stone for journeys.',
    intro:'Cherry Bell is saving all the spoons out of a puddle of gravy. “Don’t dry them. That’s a meal. Is anybody missing a finger? I found a finger.” It’s the ivory handle of the cheese knife. She sits down very suddenly.',
    down:'Bell goes on humming for several seconds after the clear shell forms round her. The tune ends on a high note.',
    up:'The first thing Bell does is to count the spoons. “And where,” she asks, “is the one with the thistle on it?”',
    talks:[
      'Bell has five children, the oldest a magistrate, the youngest still an indifferent walker. Every one has a different father. “You have to give them something to lord it over one another about.”',
      '“That long ship they lost last year had my brother aboard. I like to think the cook got to him before the water did. He was a very poor swimmer on an empty stomach.”',
      '“I have cooked for three sieges and a christening where they brought the wrong baby. When the soup’s through, nobody remembers whose fault it was. Get things settled before I serve.”',
    ]
  },
  oss: {
    name:'Oss', full:'Oss Tailor, artificer', job:'fire',
    trade:'Two extra heat per stoking. Cuts field construction costs.',
    intro:'Oss has lost his spectacles. He finds them for himself by putting his face very close to the ground and following the two little lines of fire they burn in the snow. He is the only person so far to say he is glad to be here.',
    down:'A layer of clear amber comes up round Oss. He gets his spectacles off and passes them to you just in time.',
    up:'Oss asks how long he was under and whether anyone would mind if he went back to finish something.',
    talks:[
      '“I make little silver hands for people who’ve lost fingers on the presses in Lorn. Look at mine.” They are extraordinarily neat. A faint join shows at each wrist. “I did the second one with the first.”',
      'He was apprenticed to the keeper out on the ice. “Two of us in the tower nine years. I’d wake up with a thing to tell her and there’d be nobody for a hundred miles who didn’t already know.”',
      '“There was a hook on the door she used to keep her shawl on. When we took the shawl down it went ping. Could have been a robin. Sometimes when people tell me she’s dead I get the most terrible urge to laugh.”',
    ]
  },
  rem: {
    name:'Rem', full:'Mother Rem of the Lower Air', job:'lens',
    trade:'Reads the star dial and catches stray light. Picks out tracks on the ice.',
    intro:'The little woman in the big coat turns out to be Mother Rem, last surviving member of a religious order of ten thousand. “The original ten thousand,” she corrects you. “Most of our recruits are very young.”',
    down:'Rem’s face goes smooth under the gold. All at once it is quite easy to believe what she tells you about her age.',
    up:'“You’ll want the date.” Mother Rem gives you a year so far in the past that for a moment you think you’ve misheard her.',
    talks:[
      '“We were charged with keeping the old names of the stars. We did it by giving them to children. In the worst of the plague I was carrying almost four hundred names. My knees used to go out from under me.”',
      '“The first time I was buried they put a stone over me with my accomplishments on it. Coming up through that list was very instructive.”',
      '“Yes, I would take a pupil. No, I could not make you young again. Can you play at knucklebones? You will need an occupation for the long intervals between wonders.”',
    ]
  }
}
export const keys=Object.keys(hands)
export const name=k=>hands[k].name
export const next=(k)=>keys[(keys.indexOf(k)+1)%4]
export const jobs={
  fire:['Stove','Blocks give +1 heat, or +2 with Oss.'],
  axes:['Woodpile','Cut 2 blocks from the wreck, 3 with Noll. Then one from driftwood.'],
  net:['Nets','Net 2 servings, 3 with Bell. Gales cost one serving without a trap.'],
  lens:['Lamp','Catch 1 heat on a clear watch, 2 with Rem. At the tower, catch light in any weather.'],
  sleep:['Bunk','Recover completely. No work.'],
}
export const fronts={
  blue:['Clear',3,true,'The big stars are very low. There are blue shadows under the spoons.'],
  tide:['Flood',4,true,'With every swell a little water wells up through the holes in the ice.'],
  fog:['Sea smoke',4,false,'You can hear a seal breathing a few feet off. There is nothing to see.'],
  storm:['Gale',7,false,'The flags go rigid. The doors on the wreck begin to beat like drums.'],
  cut:['Knife wind',6,true,'A little blood on a sleeve is the first you know of a cut.'],
  mild:['Soft snow',2,false,'Snow lies in white ribs along the back of every rope.'],
}
const outlook=['blue','tide','fog','storm','blue','cut','cut','mild','blue','storm','storm','tide','blue','fog','cut','mild','fog','tide','cut','storm','blue','mild','storm','cut']
export const activePlace=p=>p.startsWith('winter')&&p!=='winterJetty'&&p!=='winterBell'
export const weather=(f,n=0)=>f.skyUntil>f.watch+n?'blue':outlook[(f.watch+n)%outlook.length]
export const clear=f=>fronts[weather(f)][2]||f.prism
export const win=f=>f.watch>=24
export const settled=f=>Boolean(f.launch||f.station)
export const awake=f=>keys.filter(k=>!f.crew[k].still)
export const ready=(f,k)=>k&&!f.crew[k].still
export const hired=(f,k)=>f.mate===k&&ready(f,k)
export const friend=(f,k)=>f.crew[k].trust>0
export const trust=(f,k,n=1)=>{ f.crew[k].trust=Math.max(-2,Math.min(3,f.crew[k].trust+n)) }
export const count=(f,j)=>Object.values(f.crew).filter(h=>h.job===j&&!h.still).length
export const cap=f=>20+Number(f.tank)*12
export const addHeat=(f,n)=>{ f.heat=Math.min(cap(f),f.heat+n) }
export const load=f=>Object.values(f.bag).reduce((a,b)=>a+b,0)
export const cold=(f,n=0)=>Math.max(1,fronts[weather(f,n)][1]-Number(f.wall)-Number(f.quilt)-Number(f.watch+n>=24)-Number(f.station)-Number(f.calf)+Number(f.oven==='high'&&f.flue==='open'))
export const goal=f=>({off:0,low:3,high:10})[f.oven]
export const good=(f,k)=>ready(f,k)&&f.mate!==k&&f.crew[k].tired<3&&f.crew[k].trust>-2
export const works=(f,k,j)=>good(f,k)&&f.crew[k].job===j
export const cooks=f=>4+(f.flue==='tight'?1:0)+Number(f.brick)+keys.reduce((s,k)=>s+(works(f,k,'fire')?(k==='oss'?2:1):0),0)
export const fuel=(f,n)=>{f.blocks+=n}
export const meals=(f,n)=>{f.grub+=n}
export const over=f=>Math.max(0,f.watch-23)
export function start() {
  return {started:true,page:'hearth',person:'',watch:0,hour:0,heat:12,blocks:6,grub:8,scrap:3,ribs:17,canvas:2,
    crew:Object.fromEntries(keys.map(k=>[k,{tired:0,still:false,job:hands[k].job,trust:0,talk:0}])),
    oven:'low',flue:'normal',soot:0,blank:0,order:['rem','oss','bell','noll'],restored:0,loss:0,drama:[],logbook:[],
    wall:false,quilt:false,trap:false,brick:false,tank:false,scope:false,runner:false,insulated:false,prism:false,boat:0,
    warmth:0,bag:{},mate:'',cairns:[],stashes:{},known:[],way:'',dogs:false,calf:false,
    dispute:'',vote:'',wager:'',vow:0,parcel:'',gifts:[],counsel:false,beam:false,lane:false,keeper:false,launch:'',station:false,
    sightings:{},tuned:[],aim:'',mode:'quiet',signals:{},sky:'',sparks:0,patterns:[],turns:[],angles:[],posts:0,shone:0,
    people:0,rafts:0,replies:[],seedlings:0,brass:0,hauls:0,chip:0,cellar:[],walks:0,
  }
}
export function frost(c,key,cause) {
  const f=c.f, h=f.crew[key]
  if(h.still) return
  h.still=true; h.tired=0; f.loss++
  if(f.mate===key) f.mate=''
  c.log(cause+' '+hands[key].down+' The keeper’s light puts the dying into amber sleep. Warm the bunk to bring them back.')
}
export function thaw(c,k) {
  const f=c.f,h=f.crew[k]
  h.still=false; h.tired=0; h.trust=Math.max(0,h.trust); f.restored++
  c.log(hands[k].up)
}
export function notice(c,text) {
  c.f.logbook.push(text)
  if(c.f.logbook.length>8) c.f.logbook.shift()
  c.log(text)
}
const events={
  2:'A loose sail on the Oatcake has been snapping in the wind. All at once it goes quiet. There is somebody out by the wreck with a lantern. As you watch they pass through a wall.',
  6:'A team of six dogs comes within earshot. The lead dog gives two short yaps. Someone in the hut yaps back exactly right. Look for them at the jawbone yard.',
  9:'The sea goes flat. A pair of human feet, bare, follow the underside of the ice past the stove. They stop directly underneath the kettle and stand there until it boils.',
  13:'For the first time in hours it is possible to hear the ship. Nothing left of the old noises. She whistles through the rents in her sides, a few high notes over and over.',
  17:'Something like a small sunrise over the shoulder of the polar tower. A minute later it is repeated in perfect miniature on the bowl of a spoon.',
  21:'The gravecloths have been getting shorter. There is enough light in the south now to see the hems turning up of their own accord.',
}
export function tally(f) {
  const result={work:[],sleep:[],cut:0,fish:0,lamp:0}
  if(settled(f))return result
  let ribs=f.ribs
  for(const k of keys) {
    const h=f.crew[k]
    if(h.still||f.mate===k) continue
    if(!good(f,k)||h.job==='sleep') {result.sleep.push(k);continue}
    result.work.push(k)
    if(h.job==='axes'){
      const n=Math.min(ribs,k==='noll'?3:2)
      result.cut+=n||1; ribs-=n
    }
    if(h.job==='net') result.fish+=2+Number(k==='bell')-Number(weather(f)==='storm'&&!f.trap)
    if(h.job==='lens'&&(clear(f)||f.beam)) result.lamp+=k==='rem'?2:1
  }
  result.ribs=ribs
  return result
}
export const mouths=f=>f.watch%2?awake(f).length+1:0
// Use the same bill for planning a sledge trip and for the actual change
// of watch. In particular, a hand out on the ice is still fed but cannot
// fish, chop or stoke the fire.
function bill(f){
  const t=tally(f)
  const grub=f.grub+t.fish-mouths(f)
  let blocks=f.blocks+t.cut, heat=Math.min(cap(f),f.heat+t.lamp)-cold(f)
  const gain=cooks(f),target=goal(f)
  let used=0
  while(target&&heat<target&&blocks>0){heat+=gain;blocks--;used++}
  const soot=f.soot+(f.flue==='tight'?used:0)
  const cough=used&&f.flue==='tight'&&soot>=3
  if(cough)heat-=3
  const shortage=heat<0||grub<0
  const sleeper=shortage&&(f.order.find(k=>ready(f,k)&&f.mate!==k)||f.mate)
  return {t,grub,blocks,heat,soot,cough,shortage,sleeper}
}
export function awayBill(f,depart){
  if(settled(f)||depart&&f.heat<f.packing)return ''
  const plan=depart?{...f,mate:f.escort,heat:f.heat-f.packing}:f
  const {grub,blocks,heat,cough,shortage,sleeper}=bill(plan)
  return 'If still away at the next change · '+Math.max(0,Math.min(cap(f),heat))+' heat, '+blocks+' blocks, '+Math.max(0,grub)+' food.'+
    (cough?' The pipe blows.':'')+(shortage?' '+(heat<0?'No heat.':'Short rations.')+' '+(sleeper?name(sleeper)+' will fall into amber sleep.':'You risk 3 health.'):'')
}
export function budget(f) {
  const t=tally(f)
  return 'Heat '+f.heat+'/'+cap(f)+' · '+f.blocks+' blocks · '+f.grub+' food · '+f.scrap+' scrap · '+f.canvas+' sailcloth\n'+(settled(f)?
    'The winter fund covers food and heating. '+(f.station?'A staffed stove adds 3 heat per watch.':'The packet leaves a heated store. +1 heat per watch.'):
    'Next watch: +'+t.cut+' blocks, +'+t.fish+' food, +'+t.lamp+' light. Spend '+cold(f)+' heat and '+mouths(f)+' food. '+(goal(f)?'Burn blocks for '+cooks(f)+' each to hold '+goal(f)+' heat.':'Stove off.')+(f.flue==='tight'?' Soot '+f.soot+'/3.':''))
}
export function watch(c) {
  const f=c.f
  if(settled(f)) {
    addHeat(f,f.station?3:1)
  } else {
    const {t,grub,blocks,heat,soot,cough,shortage,sleeper}=bill(f)
    f.ribs=t.ribs
    f.blocks=blocks;f.grub=Math.max(0,grub);f.soot=soot
    for(const k of t.sleep) f.crew[k].tired=0
    for(const k of t.work) f.crew[k].tired++
    if(cough){
      f.soot=0;f.flue='normal'
      notice(c,'The stovepipe blows off with a soft cough. Three heat lost, damper reset. Everything tastes of soot.')
    }
    f.heat=Math.max(0,Math.min(cap(f),heat))
    if(shortage) {
      const why=heat<0?'The stove goes out.':'There is too little to go round.'
      if(sleeper) frost(c,sleeper,why)
      else {
        c.log(why+' Alone at the hearth, you wake with a start and beat a little life into your feet. Lose 3 health.')
        c.hurt(3)
      }
    }
    if(f.oven==='high'&&f.heat>=10&&f.quilt&&t.sleep.length&&grub>=0) {
      const grumpy=t.sleep.find(k=>f.crew[k].trust===-2)
      if(grumpy){trust(f,grumpy);c.log(name(grumpy)+' pulls back the curtain on the bunk. “I might be good for a shift.”')}
    }
  }
  f.watch++
  if(events[f.watch]&&!settled(f)) notice(c,events[f.watch])
  if(f.watch===24) {
    notice(c,'Watch twenty-four. All along the edge of the ice a thousand thin flames stand up. They lean together and turn into the top of the sun. It does not come much higher than that. For the first time since the wreck you see the colour of the other faces.\n\nThe day takes one off the cold. You can take the company south or apply for a station charter at camp.')
    if(!settled(f)) {
      c.mark('day','Lived to see the little sun')
      if(!f.loss){c.mark('unbroken','Kept everybody awake through the long night');c.give('winterPin');c.log('No amber beds. Bell puts a pin through your sleeve, a little sun hammered out of a farthing.')}
    }
  }
}
export const watchText=f=>'Watch '+(f.watch+1)+' · change in '+(6-f.hour)+'h · '+(win(f)?'pale day':(24-f.watch)+' to sunrise')+' · '+fronts[weather(f)][0]+' → '+fronts[weather(f,1)][0]+' → '+fronts[weather(f,2)][0]
export function describeCrew(f) {
  return keys.map(k=>{
    const h=f.crew[k]
    const job=h.still?'amber':h.trust===-2?'on strike':f.mate===k?'away':h.tired===3?'rest next':jobs[h.job][0]
    return name(k)+' · '+job+(h.still?'':' '+h.tired+'/3'+(h.trust===0?'':h.trust<0?' −'.repeat(-h.trust):' +'.repeat(h.trust)))
  }).join('   ')
}
