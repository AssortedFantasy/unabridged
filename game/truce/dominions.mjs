import {invited} from './supper.mjs'
// The clockwise order of towns and the order of delegations are save contracts.
export const town = ['Bit','Comb','Seat','Banner','Shoe','Bell']
export const flag = ['Bow','Kite','Well','Free']
export const seats = [0,1,2]
export const ring = [0,1,2,3,4,5]
export const home = [0,1,1,2,2,0]
export const claim = [2,4,0]
export const gate = ['truceBit','truceComb','truceSeat','truceBanner','truceShoe','truceBell']
export const camp = 'truceCamp'
export const name = i => town[i]+' · '+flag[home[i]]
export const road = i => gate[(i+6)%6]
export const near = (i,j) => [1,5].includes(Math.abs(i-j))
export const list = a => a.length?a.join(', '):'none'
export const dot = a => a.filter(Boolean).join(' · ')
export const paragraphs = a => a.filter(Boolean).join('\n\n')
export const choose = (add,group) => (id,label,hint,fn,disabled='',hours=0,cost={}) =>
  add(id,label,{group,hint,hours,disabled,cost},fn)

const districts = [
  'A scar of bright foam a mile wide. In the shelter of a bronze ring, farriers go armed to bring back the small sharp crystals that form in the mare’s mouth. The queen of the Bow keeps her court in a fly tent among them.',
  'The old road climbs the animal’s neck by a flight of eleven thousand shallow steps. Every ninth step opens into a crowded flat. Out in the air to your left, the blue paper balloons of the Kite go up to work.',
  'Carved in the polished cantle of the saddle, tier upon tier of windows catch the evening sun. A paved military road ends in a wall of black leather. Above, on chains, the shipyards of the Kite.',
  'A cataract of wet black hair goes over into nothing. Rain runs down it grain by grain. Here the people of the Well raise their rope bridges every spring with the first run of eels.',
  'One of the mare’s hind feet lies on its side under a lake of clear rain. Divers boil tea in their copper hats. Below, thick as trees in an orchard, bronze nails throw long shadows over the houses of the Well.',
  'You have to cross a bridge over the engraved rim to reach the clapper. In all the camps of the Bow the children wear little knitted caps to keep out the sound of the occasional drop of rain.'
]
export const places = {
  [camp]:{
    name:'The White Picket',
    desc:'A white fence in the grass of the Sorrel Sea. Three armies face it. Above their pennons rises a hill with a single vast brown eye. Under the hill, in the shelter of one curled foreleg, the treaty tent has been put up again.',
    links:['steppe',gate[0],gate[3]]
  },
  ...Object.fromEntries(gate.map((id,i)=>[id,{
    name:town[i]+' of the Mare',links:[road(i+1)],desc:c=>c.f.landed?[
      'The huge ring swings free. No one has thought to take down the little fly tent.',
      'On the lowest step someone has put a silver needle through a loop of hair.',
      'The sky through a thousand empty windows. A loose chain goes on beating time.',
      'White water under black hair. A scrap of silk caught on a peg is the last banner.',
      'On the surface of the lake a copper hat fills slowly with rain.',
      'The clapper hangs motionless. On the far side, far below, a lit street moves over the grass.'
    ][i]:districts[i]
  }]))
}
export const envoy = ['Queen Siv','Admiral Petrel','The widower Dal']
export const port = [0,1,3]
export const dispatch = [
  '“The highest thing I have ever owned is a pole with a horsehair tassel on it. Put me in that saddle and my grandchildren can look the admirals in the eye.” Siv signs her name with the nock of an arrow.',
  '“I want a harbour at both ends of the sky. Especially the flooded dock at Shoe. Ice under every roof up here, and we pay the Well by the cup for drinking water.” Petrel sets out a glass for you. It has a false bottom.',
  '“The spring at Bit. My late wife promised it to her mothers. If I return unmarried and with no water, the funeral games will go into a ninth year.” Dal lifts the hem of his coat to show you his dancing shoes. The soles are stained with blood.'
]
export const aims = [
  'Keep both Bit and Bell.',
  'Hold two towns with at least one town between them on either side.',
  'Hold any two neighbouring towns, including Bell and Bit.'
]
export const interests = [
  'the saddle road at Seat','the rain dock at Shoe','the headwater at Bit'
]
export const first = () => ({map:[...home],pass:[false,false,false],marshal:-1})
export const townsOf = (d,k) => ring.filter(i=>d.map[i]===k)
export const voters = (f,k) => ring.filter(i=>f.charter[i]&&home[i]===k)
export const phrase = f => ring.map(i=>town[i]+' '+flag[f.d.map[i]]).join(' → ')+' → Bit'
export const writ = d => dot([
  'Marshal '+(flag[d.marshal]||'vacant'),
  'Passage '+list(seats.filter(k=>d.pass[k]&&d.map[claim[k]]!==k).map(k=>flag[k]+' in '+town[claim[k]]))
])

// A town under its founder's charter still contributes one point to the
// founder, but doesn't satisfy spatial clauses. Rights follow a reassigned town.
export function vote(f,k,d=f.d){
  const posts=townsOf(d,k)
  const gift=d.map[claim[k]]===k||d.pass[k]
  const treaty=seats.filter(j=>d.pass[j]&&d.map[claim[j]]===k&&k!==j)
  const shape=k===0?posts.includes(0)&&posts.includes(5):
    posts.some(a=>posts.some(b=>a!==b&&near(a,b)===(k===2)))
  const free=ring.filter(i=>home[i]===k&&d.map[i]===3).length
  const points={
    towns:2*posts.length,commons:free,interest:gift?2:0,
    geography:shape?2:0,marshal:d.marshal===k?2:0,
    embassy:f.favour[k],guarantee:f.surety===k?1:0,tolls:-treaty.length,
    federation:townsOf(d,3).length>=4?1:0,supper:invited(f,k,d)
  }
  const value=Object.values(points).reduce((a,b)=>a+b,0)
  const veto=!posts.length&&!f.favour[k]
  const ok=value>=7&&!veto
  return {ok,value,veto,posts,shape,gift,points}
}
export const supports = (f,d=f.d) => seats.filter(k=>vote(f,k,d).ok)
export const scores = (f,d=f.d) => dot(seats.map(k=>{
  const v=vote(f,k,d)
  return flag[k]+' '+v.value+'/7'+(v.veto?' veto':v.ok?' yes':' no')
}))
export const detail = (f,k) => {
  const v=vote(f,k)
  return paragraphs([
    envoy[k]+' · '+flag[k]+'\n'+dispatch[k],
    '2 each · '+list(v.posts.map(i=>town[i]))+'. 1 per free home town. '+(v.gift?'✓':'○')+' 2 for control or use of '+interests[k]+'. '+(v.shape?'✓':'○')+' 2 · '+aims[k]+' 2 for the marshal’s staff. Deduct 1 per foreign passage through our towns.',
    dot(Object.entries(v.points).filter(([,n])=>n).map(([s,n])=>s+' '+(n>0?'+':'')+n))+
    (v.veto?'\nVeto · need one town or the envoy’s personal favour.':''),
    f.favour[k]?'The embassy will accept a landless settlement.':'Find '+envoy[k]+' at '+town[port[k]]+' for a personal concession.'
  ])
}
