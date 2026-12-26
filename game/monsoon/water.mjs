// Read each reach from the riders' left to right. Marks can share a lane.
// t thorn, g grass, x limestone, p plank, f bait fish. Everything else is
// taken BETWEEN door and dolphin. See lineEffect in riding.mjs.
function reach(name, water, text) {
  return {name, lanes:water.split(' '), text}
}
export const rivers = [
  {name:'The White Run', intro:'The first rain has been falling in the mountains for a week. You have time to hear Tima’s crockery jump once on its shelf. Then a brown cliff leaps the red hills. Pigeon takes you straight down its face.',
    reaches:[
      reach('Spilt Grain','t . m f .','The grain in the village granaries has sown itself along last year’s high water. Small, hard heads of barley beat the door like hail.'),
      reach('The Bone Boats','fp s g q t','A whole fleet of horse ribs sails past, some with the dried hide for a sail. Pigeon tries to get a good look inside each one.'),
      reach('Lily Prairie','g o tf n .','There are white flowers here the size of bath sheets. The same wave that opens the petals tears them off the stems.'),
      reach('The Toll','p q x h g','The toll keeper’s black cupboard ploughs the wave, fixed to the earth by a great iron chain. The little drawer with the small change comes out.'),
      reach('Fire Mill','f n g m t','The water runs the millstones so fast that sparks fly out from under the eaves. It will take two days to stop the wheel.'),
      reach('Upstairs','t f s o p','People sit high in the forks of peach trees, lifting trays out of your way. On the trays lie thin curls of pink fish.'),
      reach('Last Leap','p g q t f','Over the sill! Pigeon does a complete turn in the air. For an instant she is looking right back down the river at the place where she was born.')
    ]},
  {name:'The Quarry Race',intro:'A quarryman puts his finger to the rock and nods. There is only a thin crust between two great lakes. The upper one is coming through sideways. Pigeon aims for the brightest crack.',
    reaches:[
      reach('Blue Porphyry','g q t s g','Through the spray you see them all at once, the half-cut feet of a thousand stone horses.'),
      reach('The Shallows','t m x h f','So many land crabs running on the surface you could throw down an egg and watch it roll.'),
      reach('Under the Cranes','p g n x t','A hook swings down, drags a furrow through the river and comes up with a blue flame playing on the point.'),
      reach('Court of Dust','g x j f p','The judge is still on her dais. Her hands are cupped to let rain drop into the precious flower at her elbow.'),
      reach('The White Ladder','p o tg q x','You ride down a flight of steps built by a man who intended to bring his mother here in a chair. The steps took twenty years. His mother walked down them.'),
      reach('Mother’s Beach','f t m o g','A strip of warm grey sand, dry for seven years, struggles for a moment to keep the sea down.'),
      reach('The Bath','x q g n p','The hot springs come out a mile from where anyone remembers them. The bather in a cloven boulder throws you her towel.'),
      reach('Tunnel Mouth','g x q t f','A hair of light at the end of the tunnel widens to show you the whole basin, blue now where the river has licked off the salt.')
    ]},
  {name:'The Standing Fall',intro:'The roof heaves. On the far side of the basin, a line of old blowholes points uphill. Behind you is the weight of the whole monsoon under the plateau. As the basin empties you are fired out of it like a cherry stone.',
    reaches:[
      reach('Old Strand','x s g m t','Pigeon bucks over the heads of her family. Every member of it gets wet again.'),
      reach('White Spume','f o x q p','The water has enough air in it to hide a house. A long-winged bird opens up beside you. She was looking for fish.'),
      reach('Chariot Road','g x n t f','Both wheels of a long passing cart are whirring furiously. The team, still in harness, are keeping the pace with steady strokes of their broad feet.'),
      reach('Shutter Stone','t q g x p','In each crevice a brown fist of moss has opened to a hand. All along the cliff, hands and hands.'),
      reach('The Sunken Well','p h xt q g','A great wheel turns very slowly overhead. The water throws you through the spokes.'),
      reach('Blue Distance','f t m x g','Three successive horizons. Over the last one the peaks of the mountains hang in space.'),
      reach('Ghost Orchard','g n x o p','The roots are exposed, and the thick white worms between them. One goes on reeling past until you are sure you will see the end of the world first.'),
      reach('West Balcony','t q g x f','An old man is standing ankle deep in a little stream. He sees you and puts both hands over his mouth. For a long time after he will boast that he had the presence of mind to close his lips.'),
      reach('Rain Head','f x j t p','The last spout tosses you clear of the canyon. The river turns over and falls back upon itself. You and Pigeon go on into the soft green tops of the tamarinds.')
    ]}
]

export const person = ['Ber on a plank','a crab catcher','the bell mare']
export const relic = ['', 'a copper box', 'a white egg']
export const names = {t:'thorn',g:'grass',x:'pillar',p:'plank',f:'fish',m:'borer',s:'fig',o:'salt lid',n:'sand',q:'pearl',v:'spring',b:'fig tree',r:'green fish'}
export const site = (river,step) => river+'-'+step
export function lanes(f,river,step) {
  let row=rivers[river].reaches[step].lanes
  const k=site(river,step)
  return row.map((l,i)=>{
    if(f.helped[river])l=l.replace('h','.')
    if(f.relics[river])l=l.replace('j','.')
    if(f.bores.includes(k))l=l.replace('o','v')
    if(f.figs.includes(k))l=l.replace('n','b')
    // The new springs and fig roots make nursery pools on the reach below.
    if(step){
      const last=site(river,step-1)
      const upstream=rivers[river].reaches[step-1].lanes[i]
      if(f.figs.includes(last)&&upstream.includes('n'))l=l.replace(/[tgx]/g,'')+'r'
      if(f.bores.includes(last)&&upstream.includes('o'))l=l.replace(/[tgx]/g,'')+'pf'
    }
    return l.replaceAll('.','')
  })
}
export function laneName(l,r) {
  return [...l].map(v=>v==='h'?person[r]:v==='j'?relic[r]:names[v]).join('/')||'open'
}
export function rowText(f,r,s) {
  return lanes(f,r,s).map((l,i)=>(i+1)+' '+laneName(l,r)).join(' · ')
}
