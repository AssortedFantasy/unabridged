// Daylight prey reuse the real chase. No hunt consumes a hill trail. No
// unsignalled death at a public stop. The pouch remembers a single way out.
export const outsideID='packOutside'
const paths={
  woods:[0,'deer','The bark comes away in shining strips where the antlers have rubbed against it.'],
  fen:[1,'fish','All those lights and not one of them moving. Under the peat a long green shape turns over.'],
  quay:[1,'fish','Just under the steps a pike is following the ferryman’s boots.'],
  coast:[0,'grouse','In the wrack at the tide line, two small red feathers.'],
  mine:[4,'sow','The tunnel has been dug out to twice its original width by a metal-plated nose.'],
  pass:[0,'hare','A parting of grass. A thin line of broken stems straight up the hill.'],
  ruin:[3,'ghost','Thirteen suits of armour, fourteen plumes of breath.'],
  free:[3,'ghost','A driverless coach is negotiating the stairs to the upper city.'],
  vine:[0,'hare','In the shadow of every wall, a very long ear.'],
  high:[5,'deer','Bright blue chips of glacial ice are falling around you. Something big is scraping at the sky.'],
  sun:[2,'grouse','One of the red birds under the arch has got in with the wrong flock.'],
  fell:[4,'sow','There is a bristling in the long heather which goes against the wind.'],
  under:[1,'fish','A fresh wake at the foot of the lantern boats.'],
  court:[3,'ghost','A marquis is having his portrait painted. On the canvas, just a chair.'],
  sky:[5,'grouse','A grey covey bustles into the line of swifts and scatters them.'],
  still:[3,'ghost','The smell of a carriage going through water. A soft whinny as the wheels touch land.'],
  clock:[5,'deer','The shadow of the buck runs a long way ahead.']
}
export function abroad(c,add,begin,chasing,prey){
  const f=c.f
  if(c.at===outsideID){
    if(f.track)chasing(c,add)
    add('dayback','Come up at '+c.place(f.daypost).name,{hours:0,group:'Travel',hint:'End any chase and go back through the wall.'},()=>{
      f.track=null;c.move(f.daypost);f.daypost='';c.log('You step out of the long grass. A dog tied to a gate looks you in the eye and says nothing.')
    })
    return
  }
  const l=c.state.flags.familiars
  if(l?.rider!=='wolf'||l.page!=='lead'||!c.wears('familiarsLead')||!paths[c.at])return
  const [hill,id,line]=paths[c.at]
  add('dayhunt','Hunt '+prey[id][0]+' in daylight',{group:'Through the wall',hint:line+' One outing per day. Sign a hill without spending a trail. Adopt or kill.',disabled:f.daystamp===c.day?'Hunt again tomorrow.':''},()=>{
    f.daypost=c.at;f.i=hill;f.daystamp=c.day;c.move(outsideID);begin(c,id)
    f.track.stray=true;c.log(line);c.mark('daylight','Hunted from the other side of the wall')
  })
}
