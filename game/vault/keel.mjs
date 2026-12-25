import { route,pos,buy,page,plus,addAll,records,list } from './rules.mjs'

// The timber rooms are anchored in rules.mjs. Reopening a sealed wreck restores
// its system automatically. Only the first launch needs a connected hull.
const sites={
  10:['A great eye','A milky shape the size of a hayrick. The pupil is a staircase spiralling up to the light. At the top lies a lookout’s book. The last entry reads “Tow still behind us. Four children gone over to the other eye.”',
    'Fit an ivory pupil',{glass:2},'When you grind the last facet the eye turns. Everyone on the steps falls down. Beyond the wall you see, quite clearly, a strip of grassy land under the sea.',
    'The eye reveals shoals. Catch fish at the gate.'],
  14:['A blind eye','The hollow is furnished. Two blankets. A porridge pan. Four little people cut into the wall. On their backs each carries an engraved boat with another four little people on it.',
    'Stretch a screen',{silk:2},'On the white cloth four shadows are busy turning a capstan together. A whole day passes for them between one blink and the next.',
    'The children show you how to weave a screen from loose roots.'],
  21:['A nest of oars','They lie like knitting needles in a basket, each thick enough to cut into mine props. The lower bank has splintered against something. There is still a roof tile wedged in a blade.',
    'Splice the oars',{wood:5},'A slow sculling sound. An enormous length of timber passes through the rock without friction and leaves behind the smell of apples.',
    'Recover wood from the broken lower bank.'],
  23:['A row of cots','The canvas sags under several tons of water, the exact shape of a sleeping body. Each cot still has a candle lit beside it.',
    'Give the sleepers salt',{blocks:2},'Salt licks cut from the limestone go under the pillows. When they turn over you see the word FALLOW tattooed in identical blue letters on their chests.',
    'The sleepers exchange their tears for caps.'],
  27:['The hind rudder','A pair of greased palms open and close round an absent tiller. Hanging a foot above the boards, you can see the white cuffs of an officer’s uniform.',
    'Build a working tiller',{gears:2},'The hands take it from you like a newborn baby. The mountain heels over. For a moment everything loose in Smallbeer is in the left corner of the room.',
    'Borrow the officer’s hands to machine gears.'],
  32:['The address','A window at the very bottom of the hill. Grey fields, a broken church, a single road. A woman in a yellow dress stands out on the road holding up a slip of paper. SMALLBEER. CAN YOU HEAR US YET?',
    'Answer the woman',{glass:1,pitch:1},'You burn a lamp behind a piece of blue glass. The woman falls to her knees. Then she holds up another slip. GO ROUND. WE ARE STILL HERE.',
    'Read the dispatches from the village beneath the keel.']
}
const letters=[
  '“To whom it may concern. You have been attempting to moor in the meadow for seven years. We have been trying to finish the hay for the same period.”',
  '“At first nothing happened but the shadows of the oars moved across our land. Then each time the ship bore down a little more of the meadow went to stone. You will have found the old church roof.”',
  '“You have the missing village. We have the missing daylight. My granny says they used to marry people from your side of the gap. My granny says all sorts of things.”',
  '“The name is ours as well as yours. We checked. I am called Prudence. The others have gone home because of the rain.”'
]
export function wreck(c,i,first,add) {
  const f=c.f,[name,text,title,bill,result,hint]=sites[i]
  if(first) {
    c.log(name+'. '+text)
    if(Object.keys(sites).filter(j=>f.rooms[j].cut).length===1) {
      c.mark('timber','Cut into a buried ship at Smallbeer')
      c.log('Sutt comes down with a thumbful of varnish. “That’s a boat we’re living in.” The timber rooms are A3, E3, B5, D5, C6 and C7. See The Fallow.')
    }
    return
  }
  if(i===23&&(f.harbour==='road'||f.pilots)){
    const room=f.pilots?'The cots have been rolled up and tied under the windows. With the water gone you can see where the children marked their heights on the wall. The pilots are down at the quay.':
      f.rollCall?'Every empty bed has a name now. A cup with its handle pointing out, so it can be picked up in the dark.':'Under each fold of canvas a crust of salt has taken the shape of an ear, or a cheek, or two hands folded one over the other. The candles have burnt out.'
    add('read','Inspect the empty cots',{hours:0,group:'The Fallow'},()=>c.log(room))
    if(!f.pilots&&!f.rollCall)buy(c,add,'names','Set a place for each sleeper','The Fallow',{ale:1,meals:4},
      'Hold a wake. Shorten mourning by one watch if it is still running.',()=>{
        f.rollCall=true;f.grief=Math.max(0,f.grief-1)
        c.mark('names','Read the names of the sleepers at Smallbeer')
        c.log('Prudence brings the passenger list. The little mark after a name, she says, means there was a baby in the same bed. Bela goes back for more cups. By the time you reach the last name the gate watch have come down to sit with you.')
      },{hours:3})
    return
  }
  add('read','Inspect · '+name,{hours:0,group:'The Fallow'},()=>c.log(text))
  if(!f.fixed.includes(i)) {
    buy(c,add,'mend',title,'The Fallow',bill,hint,()=>{
      f.fixed.push(i);c.log(result);records(f,name+'. '+result);c.xp('lore',2)
      if(f.fixed.length===6)c.log('Somewhere a little metal bell gives a single note. The Fallow is ready. Go to the ship’s table.')
    },{hours:2})
    return
  }
  if(i===32) {
    add('post','Read '+(f.harbour?'old ':'')+'dispatch '+(f.post%4+1),{group:'The Fallow',hours:0},()=>c.log(letters[f.post++%4]))
    return
  }
  if(i===23&&f.harbour==='sail')buy(c,add,'wake','Wake the river pilots','The Fallow',{ale:2,meals:6},
    'End the harvest of tears permanently. Future Fallow cargoes take one watch. A shipment already at sea keeps its date.',()=>{
      f.pilots=true
      c.mark('pilots','Woke the river pilots of the Fallow')
      c.log('You lay out supper. One woman sits up with a wave running down her back. “Did we miss the turn?”\n\nAll through supper they draw little maps in spilled ale. By the time the lamps go out they have taken a whole watch off the journey. The youngest wants to know what year it is.')
    },{hours:3})
  const [label,cost,goods,line]=({
    10:['Watch for shoals',{},null,'A silver queue passing through a narrow pipe. You put a hand out at the gate and come away with supper.'],
    14:['Weave on the screen',{wood:2},{silk:2},'The children won’t show you their faces. But their fingers move slowly enough for you to follow.'],
    21:['Saw up a spare oar',{}, {wood:4},'The teeth of the saw come out white with salt.'],
    23:['Catch the tears',{caps:2},{glass:2},'A crystal falls off a cheekbone with a sharp click.'],
    27:['Guide the hands',{iron:1},{gears:2},'You touch the iron to the bare palm. It turns up like a watch spring.']
  })[i]
  buy(c,add,'use',label,'The Fallow',cost,goods?list(goods):'Two fish.',()=>{
    if(goods)addAll(f.stock,goods);else c.give('fish',2)
    c.log(line);f.used[i]=f.watch
  },{disabled:f.used[i]===f.watch?'Once per watch':''})
}
export function hull(f) {
  const d=route(f.rooms)
  return Object.keys(sites).filter(i=>i in d&&f.fixed.includes(+i)).length
}
export function table(f) {
  const activeHull=hull(f),d=route(f.rooms)
  if(f.harbour)return (f.harbour==='road'?
    'The Fallow has put down roots. Prudence keeps a blue lamp burning in the low streets. Travellers can walk under the hill at last.'+(f.rollCall?'':' There is a list of passengers to read at D5.')+(f.grief?' Mourning · '+f.grief+' watches left.':''):
    'The Fallow goes on a short circuit under the mountain, calling at three different shores.'+(f.pilots?' The pilots take the narrow channel in a single watch.':' The sleepers in D5 used to pilot this passage.'))+
    '\n\nCargoes delivered · '+f.run+'. '+(f.shipment?manifest(f):f.charter?'Charter in force.':f.run<3?'Deliver three cargoes to write a charter.':'The two Smallbeers can vote now.')
  const log=f.course
  if(log)return [
    'On passage · '+stages[log.at][0]+'. Hull '+log.shell+'/6 · breath '+log.air+' · drift '+log.off+'/5. Every manoeuvre costs one breath. At zero take damage. At five drift the ship grounds. Keep the hull above zero.',
    stages[log.at][1],log.cargo?'A passenger in yellow is on board.':'The road below has dwindled to a yellow thread.'
  ].join('\n\n')
  return 'The Fallow · '+activeHull+'/6 timbers restored and connected. '+Object.entries(sites).map(([i,[name]])=>
    pos(+i)+' '+(f.rooms[i].cut?name:'?')+(f.fixed.includes(+i)?(i in d?' ready':' cut off'):'')).join(' · ')+
    '.\n\nA ship attempting to land on occupied ground. Each high water presses the meadow a little deeper into the rock. Restore the six rooms, then take the boat round beneath the valley or make her fast and cut a road through her.'
}
const stages=[
  ['Past the church','You see a blue weathercock through the keel window. The point of its beak travels up and up the glass. All around it hands are pulling tiles off the roof, trying to save what they can.',
    ['Turn west around the spire',{},0,2,'The weathercock recedes on the wrong side. A peal of cracked bells.'],
    ['Lift on leather bags',{pitch:1},0,0,'The whole congregation run down the aisle looking up.']],
  ['The bridge','The woman in yellow has run out on the bridge. She has left her slips of paper behind. You think she may be shouting.',
    ['Stop to take her aboard',{wood:2},1,0,'The boarding ladder gives way with a groan, taking a little of the rail. Prudence drops her bundle at your feet. “You’re heading for the orchard.”'],
    ['Keep the bridge clear',{},0,1,'The woman ventures out on the wet stones again. She throws a stone after you.']],
  ['Twenty acres','A field of orchard trees rising like green smoke. The top branches brush against the hull and set the timbers humming.',
    ['Dig in the oars',{},2,-1,'Apples strike the glass like grapeshot. The whole crew are eating apples silently.'],
    ['Fold the banks',{gears:1},0,1,'A long sigh. All the blades go flat.']],
  ['The family step','A line of empty houses. Over and over again you see the same six stone steps up to the same open door. Inside, on the same kitchen chair, a small dwarf girl waits for the day her mother will come back.',
    ['Call through each door',{},1,-2,'You call and call until you have no voice left. A single child waves from the farthest doorstep.'],
    ['Steer by the chimney pots',{},0,1,'Smoke blowing very steadily east. The turn is easy.']],
  ['Open cut','You are coming out through a waterfall. On a shelf above you a long line of people in their Sunday best. Those at the front are holding out empty cups.',
    ['Take the fall head on',{},2,0,'A rush and a blow. The passengers have to climb back into their own clothes.'],
    ['Send up a cask',{ale:1},0,-1,'They empty it and drop the cask on the upwind side to mark the channel.']]
]
function settle(c,kind,friend) {
  const f=c.f
  f.harbour=kind;f.course=null;f.friend=friend
  c.mark(kind,'Smallbeer · '+(kind==='road'?'Drove the long road':'Brought the Fallow round'))
  c.give('vaultTicket')
  if(kind==='road') {
    f.grief=3
    c.log('The iron spikes go in while the sleepers are still asleep. By morning the water in the cots has dried to salt. For three watches there will be mourning. Then Prudence walks up the old rudder with a pot of honey in each hand. Behind her come all the rest, lifting their feet too high at each step in the unfamiliar light.')
  } else {
    c.log('Behind the last veil of spray there is sky again. You can see the whole of Copper Delve as you come up from below. A muleteer drops his pipe and sits down in the road. Under him, far under him, the meadow goes on growing.')
    if(friend)c.log('Prudence opens her bundle and passes round little cakes with a six-petalled flower on each. Exactly like the flowers on the table at the gate. Bela begins the old grace and Prudence finishes it.')
  }
  c.log('Your ticket is good at Copper Delve, the Lantern Sea and Shingle Bay. A new freight office opens in Smallbeer.')
  c.xp('wild',3)
}
export function sailing(c,add) {
  const f=c.f,l=f.course
  if(f.harbour) {
    const order=jobs[f.run%jobs.length]
    const duration=f.harbour==='road'||f.pilots?1:2
    if(!f.shipment)buy(c,add,'load','Dispatch · '+order[0],'Freight',order[1],list(payment(f))+' in '+duration+(duration===1?' watch.':' watches.')+(f.friend?' Includes Prudence’s double pay.':''),()=>{
      f.shipment={arrival:f.watch+duration};c.log('You take a rubbing of the mark on the last barrel. '+manifest(f))
    })
    else add('dispatch','Check manifest',{hours:0,group:'Freight'},()=>c.log(manifest(f)))
    if(f.run>=3&&!f.charter) {
      for(const [id,title,hint] of [
        ['common','Vote by supper bowl','Two meals and an ale arrive every watch.'],
        ['share','Vote by craft','One ware every watch.'],
        ['mixed','Invite the meadow','A new household watches the gates. Permanent extra guards.']
      ])add(id,title,{group:'The two Smallbeers',hours:2,hint:hint+' A permanent charter.'},()=>{
        f.charter=id;c.mark('union','Wrote a charter for two Smallbeers')
        c.log('Three cargoes have come through safely. Who is to have a say in the fourth? '+(id==='common'?
          'You leave the bowls out on the table at night. A stranger who has eaten here has as much right to speak as any of the old families.':
          id==='share'?'One vote to each bench. The children set up in business at once, sharpening pencils on the stair.':
          'On the meadow they elect a night watch by drawing lots. On the mountain you draw a second lot to see who will make up the beds.'))
      })
    }
    return
  }
  if(!l) {
    for(const i of Object.keys(sites))add('wreck'+pos(+i),pos(+i)+' · '+(f.rooms[i].cut?sites[i][0]:'Sounding'),
      {group:'Timbers',hours:0,hint:f.fixed.includes(+i)?'Restored.':list(sites[i][3])},()=>{f.focus=+i;f.page='room'})
    const why=hull(f)<6?'Restore and connect all six timber rooms':f.invader?'Resolve the siege first':''
    buy(c,add,'launch','Set out beneath the valley','Fate of the Fallow',{meals:4,wood:2},
      'Five hazards. Take spare pitch, wood, gears and ale. Failure costs only supplies.',()=>{
        f.course={at:0,shell:6,off:0,air:5,cargo:false}
        c.log('The mountain stays where it is. The model at the gate rises an inch off the table. Then the model is the mountain and the table is the world.')
      },{disabled:why})
    buy(c,add,'anchor','Anchor and dig through','Fate of the Fallow',{iron:5,blocks:6,gears:2},
      'Permanent road. The sleepers in D5 die. Three watches of grief. Freight takes one watch.',()=>settle(c,'road',true),{hours:5,disabled:why})
    return
  }
  for(const [idx,[title,cost,loss,drift,text]] of stages[l.at].slice(2).entries()) {
    const damage=(l.cargo&&l.at===2?0:loss)+Number(l.air===0)
    buy(c,add,'turn'+idx,title,'Passage',cost,'Hull −'+damage+' · drift '+(drift>0?'+':'')+drift+'.',()=>{
      if(l.at===1&&!idx)l.cargo=true
      c.log((l.cargo&&l.at===2?'Prudence shows you a gap between the trees.':text)+(l.air?'':' Out of breath, the crew lose a plank.'))
      l.shell-=damage;l.off=Math.max(0,l.off+drift);l.air=Math.max(0,l.air-1)
      if(!l.shell||l.shell<0||l.off>=5) {
        f.course=null;plus(f.stock,'blocks',2)
        c.log('A horrible scraping sound and a smell of hot iron. The model drops. You come to at the common table with two chips of stone in your mouth. You can try again.')
      } else if(++l.at===5)settle(c,'sail',l.cargo)
    })
  }
  if(l.shell<6)buy(c,add,'patch','Patch a seam','Passage',{pitch:1},'Restore two hull. Uses one breath.',()=>{
    l.shell=Math.min(6,l.shell+2);l.air--;c.log('The planks swell tight.')
  },{disabled:l.air?'':'No breath'})
  if(l.off)buy(c,add,'right','Brace the wheel','Passage',{iron:1},'Lose two drift. Uses one breath.',()=>{
    l.off=Math.max(0,l.off-2);l.air--;c.log('Cold iron in the palms. The boat comes round a point.')
  },{disabled:l.air?'':'No breath'})
  add('quit','Abandon passage',{group:'Passage',hours:0},()=>{f.course=null;c.log('The model settles back on its four little feet.')})
}
const jobs=[
  ['Salt for the meadow',{glass:2,pitch:1},{salt:3,coin:8}],
  ['Timber for the quay',{wood:5},{rope:2,coin:6}],
  ['A cot for the Lantern Sea',{silk:2,blocks:2},{gem:1,coin:10}]
]
// Old saves wrote due as the two-watch sailing date, even on the road.
const arrival=f=>f.shipment.arrival??(f.shipment.due-Number(f.harbour==='road'))
const payment=f=>{
  const goods={...jobs[f.run%jobs.length][2]}
  if(f.friend)goods.coin*=2
  return goods
}
const manifest=f=>jobs[f.run%jobs.length][0]+' due watch '+arrival(f)+' · '+list(payment(f))+'.'
export function ship(c) {
  const f=c.f
  if(f.charter==='common')addAll(f.stock,{meals:2,ale:1})
  if(f.charter==='share')plus(f.stock,'wares')
  if(f.shipment&&f.watch>=arrival(f)) {
    const line=jobs[f.run%jobs.length][0]+' delivered · '+list(payment(f))+'.'
    for(const [k,n] of Object.entries(payment(f)))c.give(k,n)
    f.shipment=null;f.run++
    return [line]
  }
  return []
}
export function passage(c,add) {
  const f=c.f
  if(c.has('vaultTicket')&&['mine','under','coast'].includes(c.at))
    for(const place of ['mine','under','coast'])if(c.at!==place)add('ride'+place,'Ride to '+c.place(place).name,
      {group:'Smallbeer',hours:1},()=>{c.move(place);c.log('The punch in your ticket closes as you step off at the other end.')})
  if(c.at==='under'&&f.truce&&!f.chainGift)add('link','Ask after the chain',{group:'Smallbeer'},()=>{
    f.chainGift=true;c.give('iron',2);c.give('rope')
    c.log(f.truce==='buy'?'Your first dividend arrives by rowing boat. A little iron and the rope it came in.':'The sailors keep a few links by the fire for old times’ sake. One goes home with you.')
  })
}
