// East and west use the same six-hour watches. Sites have short keys only
// inside this module. At the boundary portGate, portHouse, etc are place IDs.
export const streets={
  Gate:['The Long Quay',['coast','rim','Market','Bank','Court'],
    'The city of Weighwater fronts on the Orr for nearly two miles. A row of painted numbers runs along the coping. To find a person on the quay you must know at what stone they were put down.'],
  Market:['Vetch Market',['Lane','Works','Stairs'],
    'A roof of jointed spars over the public scales. A hundred people at once explain what a pound is worth where they come from.'],
  Bank:['The Far Berths',['Kitchen','Stairs'],
    'The sea is deep here right up against the mud. In the yards between the counting houses, sailors burn their old bed straw before coming home.'],
  Court:['Court of the Four Benches',['Hill','Press'],
    'The north wall is a picture of the Orr from its mouth to its first puddle in the high country. Four benches made out of the same log, each a little nearer the fire.'],
  Lane:['Narrow Hill',['Kitchen','House','Works'],
    'An arched alley, then another built on top of it. The man on the ground floor sells coal through a little open trap in his ceiling.'],
  House:['The Eight Doors',['Stairs'],
    'A brick courtyard with a well in the centre. Each door has a little iron foot set beside it for knocking mud off clogs.'],
  Stairs:['The Writing Steps',['Press'],
    'From a long flight of white steps you can see every person waiting for the post. Even the letter writers who cannot read do a brisk trade, drawing pictures of simple objects.'],
  Works:['Tanners’ Reach',['Mill'],
    'Behind the tan pits a succession of small dye houses stain the outer stream in separate bands of colour. Women with their sleeves rolled high stir the cloth from a catwalk.'],
  Mill:['The Rope Walk',['Hill','Kitchen'],
    'The longest straight road in the city is under one roof. The women working here walk backwards all day. The men following them with the bobbins are blind in one eye from dust.'],
  Hill:['Kingside',['Chapel'],
    'The windows of these houses are all of clear glass. When you look up you see neither the faces of the occupants nor your own face, only the tall white plastered ceilings.'],
  Chapel:['Saint Even’s Hospital',['Kitchen','Press'],
    'A long low church with beds down the north side and tables down the south. All morning the people on the beds watch what is coming out for dinner.'],
  Kitchen:['The Old Rope Kitchen',[],
    'What was once a warehouse for short ends of rope has a brick oven in it now. The loft is divided by sheets. A row of little wet boots on the top step.'],
  Press:['The Song House',[],
    'The stationers set up in a disused music school. When the press comes down you can hear a note quite clearly through the boards under your feet.'],
  Light:['Dar Light',['Jetty','Cliff'],
    'On the western continent of Tarsa, the harbour of Dar Light opens under cliffs the colour of a broken brick. Small boys lean out over the wall with looking glasses to dazzle the men at the oars.'],
  Jetty:['Lower Dar',['Palm','Hearth'],
    'An immense landing of flat stones. You walk along the roofs of the winter sheds when the tide is high. At low water the streets below are white with salt.'],
  Palm:['The Courtyard of Palms',['Banker','Hearth'],
    'The tops of three date palms stand a little above the level of the ground. Their roots are deep in the old city. Around the trunks people have built seats and a bench for judging cases.'],
  Banker:['The Salt Exchange',['Field','Cliff'],
    'Rows of wooden drawers, each the width of a hand. Where an eastern trader would keep his coin these people keep samples of earth.'],
  Field:['The White Quarter',['Hearth'],
    'A dozen villages under one name. In the fields the salt lies in a thin skin over the dark earth. A goat goes delicately round the edges of a square mile of it.'],
  Hearth:['The Mothers’ House',['Cliff'],
    'The outer room has a low bench down each wall. The next is so small and full of light you can make out nothing but the backs of the people going in.'],
  Cliff:['Forty Stairs',[],
    'Four of the stairs have been cut away to make a platform for a gun. There is no gun here now. In the broad angle of the platform a fig tree has come up.']
}
export const here=c=>c.at.slice(4)
export const loc=k=>'port'+k
export const site=k=>streets[k][0]
export const west=k=>['Light','Jetty','Palm','Banker','Field','Hearth','Cliff'].includes(k)
export const homeAt=c=>west(here(c))?'Light':'Gate'
export const eastExit=c=>west(here(c))?'Gate':'Light'
export const places=Object.fromEntries(Object.entries(streets).map(([k,[name,links,desc]])=>[loc(k),{name,links:links.map(p=>streets[p]?loc(p):p),desc}]))
export const ward={
  keel:'Owners',hand:'Trades',table:'Lodgers',lamp:'Hospital'
}
export const names=Object.keys(ward)
export const law=f=>f.laws
export const influence=(f,k)=>f.fame[k]||0
export const move=(f,k,n=1)=>{f.fame[k]=Math.min(12,Math.max(-5,influence(f,k)+n))}
export const reputation=f=>names.map(k=>ward[k]+' '+influence(f,k)).join(' · ')
export const friend=(f,k)=>f.bonds[k]||0
export const bond=(f,k,n=1)=>{f.bonds[k]=Math.min(7,Math.max(-2,friend(f,k)+n))}
export const addOnce=(xs,k)=>{if(!xs.includes(k)){xs.push(k);return true}return false}
export const tongue={orr:'Orr',osi:'Osi',mar:'Mard'}
export const price=(c,n)=>Math.max(1,n-Math.floor((c.rank('guile')+c.trait('speech'))/3))
export const work=(c,k,trait='focus')=>c.rank(k)+c.trait(trait)
export const social=c=>work(c,'heart','speech')+Number(c.f.company==='ava')
export const learned=(f,l)=>l==='orr'?12:f.words[l].length
export const understands=(f,l)=>l==='orr'||learned(f,l)>=5||f.company===(l==='osi'?'ia':'vez')||!!f.gloss[l]
export const merit=(f,tag)=>f.medals.includes(tag)
export const stable=(c)=>!!c.f.deed||c.f.rent>c.hour
export const days=c=>Math.ceil(Math.max(0,c.f.rent-c.hour)/24)
export function food(c,tags,ids=[]){
  const bag=new Set([...ids,...tags.flatMap(k=>c.tagged(k))])
  return [...bag].filter(k=>c.state.bag[k]&&!c.item(k).slot&&!c.wears(k))
    .sort((a,b)=>(c.item(a).value||5)-(c.item(b).value||5))
}
export function money(c,n,why){
  if(n>0)c.give('coin',n)
  c.log(why+' You earn '+n+' coin.')
}
export function route(c,k){
  // Player-facing directions to a meeting. Show the embarkation point
  // to travellers crossing the Strait. Streets are short, bidirectional.
  const start=here(c),across=west(start)!==west(k)
  const end=across?homeAt(c):k
  // The tracker already names the person's current address. At the quay,
  // give the actual destination of the packet, even for an inland address.
  if(start===end)return across?'Take ship for '+site(eastExit(c))+'.':'You are here.'
  const routes=[[start]],seen=new Set([start])
  for(const path of routes){
    for(const n of c.place(loc(path.at(-1))).links){
      const next=n.slice(4)
      if(!streets[next]||seen.has(next))continue
      if(next===end)return [...path.slice(1),end].map(site).join(' → ')+(across?' → passage to '+site(eastExit(c)):'')+'.'
      seen.add(next)
      routes.push([...path,next])
    }
  }
  return site(k)
}
export function menu(c,add,id,label,hint,group='District'){
  add(id,label,{group,hours:0,hint},()=>{
    c.f.panel=id
    c.f.panelAt=c.at
    c.log(hint||label+'.')
  })
}
export const panel=c=>c.f.panelAt===c.at&&c.f.panel||''
export const close=f=>{f.panel='';f.panelAt=''}

