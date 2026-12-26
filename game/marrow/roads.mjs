import {stats,has,learn,phase,fever,menu,station,warm,rhythm} from './common.mjs'

const place=(name,desc,...links)=>({name,desc,links})
export const places={
  marrowHall:place('Hall of the Unworn','The sewing machines are built into a wall of bone. A gallery of people in borrowed parts watches over the workers. The widows sit at one end. The unborn sit at the other.','mrNursery'),
  marrowWard:place('The spinning frames','You stand in a cast. Each steel finger fires along its arrow. The striped gate frees anyone pushed through it.'),
  mrRib:place('Stitcher’s Landing','A road inside a rib. The white substance of the walls is freckled with tiny closed doors. In the porch of an inn a man undoes the seams of an old pair of arms with his teeth.','bone'),
  mrTongue:place('The Town on the Tongue','The people here built in brick. Each time their god speaks they lay every brick again. The public library is kept in the bottom of a well on a very short chain.','mrRib'),
  mrScar:place('The Red Hunt','Under a crust the colour of a new saddle white riders curry their horses. The fence of spears keeps something out of the city, or in.','mrRib'),
  mrNursery:place('The White Nursery','The gardeners turn pale cauliflowers gently in their beds. On each head the suggestion of a face, settling into its future expression.','mrScar'),
  mrPearl:place('Pearl Beach','Polished eggs of every size roll up a beach that slopes into the red. At the tideline the sand squeaks under your feet like silk.','mrScar'),
  mrWhite:place('The White Stair','A staircase of teeth, each broader than a public square, climbs up the back of the throat. On the highest step a woman is selling small brass gods for use in emergencies.','mrTongue'),
  mrStove:place('The City of the First Stomach','Ard has swallowed whole villages in time of war. Here are the steeples tied to the backs of swimming pigs. Here are the fields and the tidy lines of resistance where the farmers have refused to dissolve.'),
  mrPot:place('The Pot District','Hundreds of pots as big as cottages boil day and night on the tide. The cooks follow their steam going home from work, dragging long spoons along the cobbles.','mrStove'),
  mrSea:place('The Sour Sea','A bay of moving gold. A flock of gulls rises all at once from the steam, picks up the same wind and comes apart in a hail of white grit.','mrStove'),
  mrCellar:place('The Cistern','In a mile of clear water a milking stool floats by. A lead plumb line passes so close you could put out your hand and feel it sing.'),
  mrTable:place('Nine Chimneys','The last houses of the swallowed village stand on a raft built out of the first. Big chimneys and small go up in pairs to hold each other steady in a swell.','mrPot'),
  mrNook:place('Threadneedle','A fishing village sewn to the wall by a great running stitch. The net women join their fingers to yours when they greet you. Try to remember which to take home.','mrSea'),
  mrSail:place('South Lung','A honeycomb of chambers. At one end a child’s glove rises gently in the air. At the other a man clutches at the ground with both hands and screams like a gull.'),
  mrKite:place('Kite Market','Every few minutes the whole market leans sharply to one side. The business of the port continues with one hand on the guy ropes.','mrSail'),
  mrMeadow:place('Sneeze Meadow','The grass lies down in waves. Little striped farmers comb the low hills with damp flannels looking for the seeds that grow in the cold.','mrSail'),
  mrChimney:place('Blue Chimney','Everything loose eventually comes here. The broken boats turn slowly in the blue. A fishmonger’s cart flies by with a very patient pony.','mrKite'),
  mrNest:place('The Tall Nest','A lattice of oars and bones half a mile high twists like a dancer with its hands in the air. The fledglings are asleep with their heads in one another’s laps.'),
  mrEar:place('The Chapel of Lost Parts','A long chapel lined on either side with ears. People come here to listen for their stolen hands. Former soldiers sit up late playing cards with absent friends.'),
  mrDream:place('The Night Orchard','Each night an acre of new trees comes up through the grass. Each dawn a hundred old trees give up their fruit and fall over gently on their sides.','mrEar'),
  mrRoom:place('The Quiet Room','Deep blue felt nailed to the walls. Somewhere in the middle of a conversation you can hear footsteps on the floor of the world.','mrDream'),
  mrEyes:place('The Court of Light','A crowd in best clothes sits watching Brackenford wash its smalls in the Orr. A woman with a lorgnette moves a fraction of an inch and it is snowing in the Last Court.','mrDream'),
  mrCataract:place('Clockmaker’s Cataract','Behind a curtain of silver the blind clockmaker files the teeth of a wheel. His bird beats time on the cage with the spoon he uses to feed it.','mrEyes'),
  mrRight:place('Palace of Admission','A hall of black and yellow marble, the colours of a bruise. A row of tall men without backs stands at the windows to let the light in.'),
  mrLeft:place('Palace of Departure','Each time the doors swing out the water level drops six feet in the fountains. Wet faces on the coins at the bottom blink up at the sky.'),
  mrPump:place('The House of Pulse','Two huge flywheels on one axle. Every turn the smaller catches up with the larger, overtakes it and falls behind. On the floor, scuffed arrows show the control positions.','mrRight','mrLeft'),
  mrTower:place('The Two Thrones','One throne for a girl of twelve. One for an old woman of ninety. They are carved back to back in a single piece of bone the size of a cathedral.'),
  mrDoor:place('The Door Outside','A square of sunlight on the floor. As you move it moves with you. It smells of the earth the first morning after you leave home.')
}
// Stable walking paths use links. One-way routes here always have an artery
// or thread back. Central ferries have a fixed downstream order.
export const docks=['mrRib','mrStove','mrRight','mrSail','mrLeft','mrDream']
const samples={
  mrPearl:['pearl','Roll in the white surf','The grains lodge in your pores and grow there, each around one of your old scars.'],
  mrWhite:['choir','Answer the tooth seller','She calls “Where?” in seven voices. It takes you a while to find the seven different answers.'],
  mrPot:['furnace','Swallow a taper','The cook holds up two fingers to mark the moment when you should blow out. For a second the whole street smells of toffee.'],
  mrSea:['fins','Learn the strokes on shore','Two rows of pupils wave their hands in the slow descending spirals of the gulls.'],
  mrCellar:['gill','Drink the last air','At the very bottom there is a bubble left over from the first rain.'],
  mrTable:['kiln','Sleep against a chimney','Nine old houses. One shared fire. You carry away a little coal in your mouth.'],
  mrNook:['spool','Turn the net wheel','The spindle describes a figure of eight. After a while your legs do it without your help.'],
  mrKite:['sail','Try on a living tarp','It clings to you with the fierce joy of a thing that has spent its life tied down.'],
  mrMeadow:['rose','Catch a seed on your brow','The seed opens before you can close your eyes. There is a sound like boots in an attic.'],
  mrChimney:['wings','Study a falling leaf','You hurtle a long way before your mind makes the change from falling to flying.'],
  mrNest:['beak','Imitate the old bird','The oldest fledgling stands up in the nest and reaches out with one claw to correct your posture.'],
  mrDream:['lamps','Pick a cold light','Where the stem broke a cold spark hangs in the air, growing two new stems.'],
  mrEar:['gauze','Follow a missing hand','It crawls under the door first and draws you through by the cuff.'],
  mrRoom:['hush','Sit through a silence','For a long time nobody speaks, including the little person behind your eyes.'],
  mrCataract:['mirror','Hold the glass for Ib','The clockmaker puts your hands in position. A little cloud enters your reflection and passes behind your ribs.'],
  mrEyes:['compass','Borrow the lorgnette','A full circle with the lens. For the length of a breath you see the world from the back of your head.']
}
export function roadText(c) {
  const f=c.f
  const tide=phase(c)
  const pulse=rhythm[tide]+' · Fever '+f.fever+'/6'+(fever(f)?' · Patrols out':'')+' · Shapes '+f.known.length+'/30'
  const teaching={
    mrRib:'Ard, the god of shelter, has swallowed whole towns to save them. Now something hurts. Ask the stitcher about borrowed bodies. Boats follow the blood to the gut, two palaces, the lung and the Night Orchard.',
    mrTongue:'Down to the gut on a swallow. Up to the lung on a breath. Every hour advances the pulse through Filling, Rising, Strike and Lull.',
    mrWhite:'The old clergy built this stair to speak directly to the Palace of Admission. Sing across at full voice or climb to the chapel in the ear.'
  }
  return pulse+(teaching[c.at]?'\n'+teaching[c.at]:'')
}
export function roads(c,add) {
  const f=c.f,s=stats(f),i=docks.indexOf(c.at),p=phase(c)
  const a=menu(c,add,'Ard')
  if(c.at==='mrRib' && !f.study) a('lesson','Ask Rusk to lend you his arms','Learn to change shape. Your original body is always available.',()=>{
    f.study=true
    c.log('“No, keep them,” says Rusk. “My wife says I hug like a door.” He winds a red thread around your thumb. Pull once and an opening appears in your palm, full of small bright bones.\n\nPick one part for each region. They all add to the same five ratings. With a thick hide even your ordinary human hands can catch a blade. Study a creature or a trade to learn new shapes. The thread leads here from anywhere in Ard.')
  })
  const part=samples[c.at]
  if(part && !f.known.includes(part[0])) a('learn',part[1],'Learn a new shape.',()=>{
    c.log(part[2])
    learn(c,part[0])
    c.xp('wild')
  })
  if(c.at!=='mrRib') a('thread','Follow the thread home','Return to Stitcher’s Landing. Keep all shapes and cargo.',()=>{
    c.move('mrRib')
    c.log('You let the thread slip through your fingers. Rusk is still sitting on the porch, chewing.')
  },{hours:2})
  if(f.fever) a('cool','Cool the thread','Reduce fever by three.',()=>{
    warm(c,-3)
    c.log('You let a little of the heat pass into a cool place behind your eyes.')
  })
  if(i!==-1) {
    const j=(i+1)%docks.length
    station(c,add,'pulse',docks[j],'Downstream. Wait for Rising or Strike, grow gills, or calm a fever.',(!fever(f) || f.concord) && (p===1 || p===2 || has(f,'gill') || f.concord || f.cycles.includes(1)))
    station(c,add,'against',docks[(i+docks.length-1)%docks.length],'Upstream. Spring 3 or the Lull. Adds 1 fever.',p===3 || s.spring>=3 || f.concord,()=>warm(c))
    if(f.stops.length>=2 && !f.panel) {
      for(const dest of f.stops) if(dest!==c.at) add('signal'+dest,'Signal '+c.place(dest).name,{group:'Nerve lines',hint:'Spend one spool. Free with threaded legs.',cost:has(f,'spool')?{}:{mrSilk:1}},()=>{
        c.log('The nerve twangs. Your ears catch up last.')
        c.move(dest)
      })
    }
    if(!f.stops.includes(c.at)) a('stop','Tie a nerve line','Connect visited ferry docks. Requires sight 2 or threaded legs.',()=>{
      f.stops.push(c.at)
      c.give('mrSilk',2)
      c.log('Rusk’s thread divides into two even lengths. The ends point toward the next station.')
      if(f.stops.length===docks.length) c.mark('network','Linked the six ports of Ard')
    },{disabled:s.sight<2 && !has(f,'spool')?'Need sight 2 or threaded legs':''})
  }
  if(c.at==='mrTongue') {
    station(c,add,'swallow','mrStove','Ride a mouthful of water.')
    station(c,add,'breathe','mrSail','Ride an intake of air. Spring 2 or Filling.',p===0 || s.spring>=2 || f.cycles.includes(1))
  }
  if(c.at==='mrWhite') {
    station(c,add,'climb','mrEar','Use the handholds. Spring 2, hook feet or rope.',has(f,'hooks') || s.spring>=2 || c.has('rope'))
    station(c,add,'petition','mrRight','Sing at the gate. Song 3.',s.song>=3)
  }
  if(c.at==='mrSea') station(c,add,'sink','mrCellar','Dive in a gourd at Lull, or use armor 2, gills or fan hands.',s.armor>=2 || has(f,'gill') || has(f,'fins') || p===3)
  if(c.at==='mrCellar') {
    station(c,add,'float','mrSea','Let go of the line.')
    station(c,add,'jet','mrLeft','Slip up the return tube with gills or a honey bladder.',has(f,'gill') || has(f,'bladder'))
  }
  if(c.at==='mrNook') a('spin','Spin nerve silk','Two spools. Use for repairs and routes between marked ports.',()=>{
    c.give('mrSilk',2)
    c.log('The net women show you how to loop it around your thumb so that a loud noise won’t undo your work.')
  })
  if(c.at==='mrChimney') station(c,add,'whistle','mrEar','Whistle for a tow. Song 2 or spring 4.',s.song>=2 || s.spring>=4)
  if(c.at==='mrEar') station(c,add,'down','mrWhite','Slide down the enamel.')
  if(c.at==='mrPearl') station(c,add,'hole','mrCellar','Find the hollow egg. Sight 3 or a pressure pearl.',s.sight>=3 || c.has('deepPearl'))
  if(c.at==='mrRoom') station(c,add,'secret','mrLeft','Walk through the closed valve. Mourning veil or sight 5.',has(f,'gauze') || s.sight>=5)
}
