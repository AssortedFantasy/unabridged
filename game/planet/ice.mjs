import {peoples,sites,restore} from './world.mjs'

// Relic bitsets persist through recolonisation. Only places subsequently
// settled by someone else can testify to succession.
export const ice=()=>({drill:null,witness:'',archive:[],fossilAge:-1})
export function traces(f){
  const rows=[]
  f.bone.forEach((bones,i)=>peoples.forEach((_,k)=>{
    if(!(bones&(1<<k)))return
    const above=f.life[i].findIndex((v,j)=>v===3&&j!==k)
    rows.push({i,k,above})
  }))
  return rows
}
const things=['fingerprints in soot','a stone oven','a knot made from a tendon','the lower half of a sentence']
const readings=[
  'They sent a traveller to walk to the other side of the world, and all the little fires along the way threw her flowers made of fire. In this account she does not arrive.',
  'The postman has laid down his bag. The whole village is helping him read a letter from a town the other side of the hill. They finish it only just in time.',
  'The sea has made itself a tiny boat. It wants to know what it looks like from above. The boat goes up beautifully. At full height it sends back a picture of a desert.',
  'The first word of the sentence is IF. The last word would have been ANOTHER. Nothing exists in between except the still quite legible intention to continue.'
]
const replies=[
  ['Make one last hearth','The Flames build a hearth in a hollow in the rock and feed it all the old letters they can find. On the hottest days a voice inside the stone asks them for another.'],
  ['Issue a late address','The Loam give the people below a number in the street. Every summer a runner goes down the well with a bag of damp mail.'],
  ['Let the sea remember','The Nets grow a little extension of themselves for remembering this specific loss. It hurts like anything at low tide.'],
  ['Give it a thousand years of silence','The Long Ice leave a space between words just as long as it took these people to die. No sentence of theirs will ever be quite the same.']
]
export function iceScene(f){
  const t=f.drill
  if(t)return 'Beneath '+sites[t.i]+', beside '+things[t.k]+', you find a picture scored into the rock.\n\n'+readings[t.k]+'\n\nAbove you, the '+peoples[t.above]+' wait to hear what you found.'
  const rows=traces(f)
  return [
    'You walk between two massive walls of ice. The walls begin to close very gently around you. Someone the size of a sea is trying to show you an album.',
    f.witness?'The ice makes a new page for every burial. Your last excavation is safe here.':'“Who lived here BEFORE?” The Ice want the testimony of people living on top of someone else’s ruins. Change a habitat, then hold it until the old people fall to 0 and the new reach 3. Try moving a river from one mild strip to another.',
    rows.map(t=>sites[t.i]+' · '+peoples[t.k]+' under '+(t.above<0?'open ground':peoples[t.above])+(f.archive.includes(t.i+'-'+t.k)?' · read':'')).join('\n')||'No ruins yet.'
  ].join('\n\n')
}
export function dig(c,add,bond){
  const f=c.f,t=f.drill
  if(!t){
    for(const {i,k,above} of traces(f)){
      if(above<0||f.archive.includes(i+'-'+k))continue
      add('bore'+i+k,'Find '+things[k]+' at '+sites[i],{group:'Strata of '+sites[i],hint:'Read the history below the '+peoples[above]+'.'},()=>{
        f.drill={i,k,above};c.log('Down through old ash and lake bed, past the last roots of the present age.')
      })
    }
    if(f.witness==='keep'&&f.fossilAge!==f.age)add('specimen','Break off a piece of the record',{hint:'One painted fossil an age.'},()=>{
      f.fossilAge=f.age;c.give('planetFossil');c.log('The flake of stone comes away with a whole afternoon still playing on it.')
    })
    return
  }
  for(const [id,label,hint,line] of [
    ['keep',replies[t.above][0],'Keep the old world in stone. First decision opens a fossil quarry.',replies[t.above][1]],
    ['return','Give the dead a second habitat','Restore the old people at strength 3 alongside the present ones for a time. First decision gives a tool for sheltering life.','A few of them step into the sun. Some ask the way home. One, considerably older than the rest, turns round and goes straight back down again.']
  ])add(id,label,{hint},()=>{
    f.archive.push(t.i+'-'+t.k)
    if(id==='return')restore(c,t.i,t.k)
    f.drill=null
    c.log(line)
    if(!f.witness){
      f.witness=id
      if(id==='return')c.give('planetShard')
      bond(3)
    }
    if(f.archive.length===6){c.mark('record','Excavated six lost histories');c.give('planetShard')}
  })
  add('withdraw','Climb back up',{hours:0},()=>{f.drill=null})
}
