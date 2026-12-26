// Both runners move together. Rerun a short street from its saved successive
// frames to rewind, never the world clock. Row numbers are one-based in play.
export const streets={
  window:{
    name:'The kitchen window',mark:'Kept the kitchen window clear',
    start:'It’s the back of the Fox and Firkin. Avice has her foot through the window to hold it open. “I’m passing them out. You get them to the doors.” A very small hand reaches up through four feet of black ice.',
    rows:[
      {take:[2,'Doll']},
      {take:[6,'Tim']},
      {out:3},
      {take:[1,'the cat']},
      {out:4},
      {out:3}
    ],
    end:'Doll and Tim get up from the snow, white to the eyebrows with flour. Until this moment you thought Doll was the one with the pigtails. The cat is the one with the pigtails.\n\nThe children push their little coats through the ice for you to dry. They are still running down there when you fold them together into one.'
  },
  vat:{
    name:'The brewery yard',mark:'Ran two pails through a burning brewery',
    start:'Avice has put her arm in a tub right up to the elbow. With her other hand she points to two pails of yeast. Each has been in the family longer than the house. You’ll have to cut the line that holds the horses to their rings.',
    rows:[
      {take:[3,'summer yeast']},
      {take:[5,'winter yeast']},
      {pass:true},
      {pins:[3,5],hot:[3,4,5]},
      {out:2,hot:[2,3]},
      {out:7,hot:[6,7]}
    ],
    end:'The first horse goes through the door with a great noise of furniture breaking. The others follow in perfect silence. One hoof in a pail and the whole yard fills with froth. Down there in the night somebody will have to make a very big loaf.'
  },
  bell:{
    name:'The bell stairs',mark:'Passed the sleepers from hand to hand',
    start:'The broken stair swings to and fro in the bell tower. The bellringer is looking for her glasses. Her apprentice is on the wrong side of a wall. You wear a brass key on a cord. Your partner takes the forked pole for pushing the bell clear.',
    rows:[
      {take:[2,'the bellringer']},
      {together:3},
      {key:5,pole:2,hot:[2]},
      {out:1},
      {pass:true,take:[3,'the apprentice']},
      {together:2},
      {key:1,pole:4},
      {out:2}
    ],
    end:'The first stroke of midnight. All the people under the ice look up together. On the landing the apprentice gives the old lady her spectacles and she reads the long list of names sewn to her cuff. In the doorway behind you a girl with a fencing sword begins to cry.'
  },
  door:{
    name:'The last watch',mark:'Relieved the girl in the burning door',
    start:'The girl is flat as a piece of cut paper. She says she belongs to a fencer named Fia. Seven years ago she stepped away from Fia’s feet to hold up this door. “I want the use of my arms again. I’d like to take up rowing.”\n\nYou’ll have to bring in two props and take the weight between you before the last bells go.',
    rows:[
      {take:[2,'an ash prop'],hot:[2]},
      {take:[6,'an oak prop'],hot:[6]},
      {mirror:true,hot:[3,5]},
      {together:4},
      {key:4,pole:5,hot:[3]},
      {pass:true,hot:[4]},
      {out:4,hot:[3,5]},
      {together:4}
    ],
    end:'The silver glass bends. Both your shoulders take the strain and then the props find the sill. The door is standing. The shadow comes free with a noise like the laundry in a fresh wind.\n\nOutside on the frozen millpond she tries out each arm separately. People have been playing cards over her head for seven years. She knows all their hands.'
  }
}
export function sheet(c,id){
  const f=c.f
  const cord=c.has('rope')||c.state.bag.cragLace||f.path.tal&&f.key==='tal'
  const spare=c.trait('warmth')>=2||c.done('guild:reda')
  const kin=f.key==='jory'&&f.path.jory
  return {id,key:f.key,range:cord?5:4,first:0,swap:false,help:false,
    turns:[{x:3,y:5,a:'',b:'',ice:1+Number(!!spare)+Number(!!kin),tow:Number(!!(f.key==='sedge'&&f.path.sedge||c.trait('haul')>=2))}]}
}
function pair(s){
  const v=s.turns.at(-1)
  return s.swap?{...v,a:v.b,b:v.a}:v
}
export function current(s){return streets[s.id].rows[s.turns.length-1]}
export function canSwap(s){
  const p=s.turns.at(-2),v=s.turns.at(-1)
  return !!(v.a||v.b)&&(v.x===v.y||!!p&&(p.x-p.y)*(v.x-v.y)<0)
}
export function skate(s,x,y){
  const row=current(s),v=pair(s)
  const dx=Math.abs(x-v.x),dy=Math.abs(y-v.y)
  if(x<1||x>7||y<1||y>7||dx>2||dy>2)return 'At most two lanes'
  if(Math.abs(x-y)>s.range)return 'Beyond the rope'
  const want=Number(!!v.a&&dx>1)+Number(!!v.b&&dy>1)
  if(want>v.tow)return 'Only one lane with a load'
  const mirror=x!==y&&x+y===8
  if(row.pass&&(v.x-v.y)*(x-y)>=0)return 'Cross without meeting'
  if(row.together&&(x!==row.together||x!==y))return 'Both at '+row.together
  if(row.mirror&&!mirror)return 'Mirror across 4, apart'
  if(row.pins&&!row.pins.every(p=>p===x||p===y))return 'Stand on both pins'
  if(row.key&&x!==row.key)return 'Your key goes to '+row.key
  if(row.pole&&y!==row.pole)return 'Partner’s pole goes to '+row.pole
  const fire=row.hot&&!mirror?Number(row.hot.includes(x))+Number(row.hot.includes(y)):0
  if(v.ice<fire)return 'Too hot. Mirror to quench'
  const z={x,y,a:v.a,b:v.b,ice:v.ice-fire,tow:v.tow-want}
  if(row.take){
    const [lane,who]=row.take
    if(lane===x&&!z.a)z.a=who
    else if(lane===y&&!z.b)z.b=who
    else return 'Free hand needed on '+lane
  }
  if(row.out){
    if(!(x===row.out&&z.a||y===row.out&&z.b))return 'Bring a load to '+row.out
    if(x===row.out)z.a=''
    if(y===row.out)z.b=''
  }
  if(s.turns.length===streets[s.id].rows.length&&(z.a||z.b))return 'Someone is still on the street'
  return z
}
export function signs(row){
  return [
    row.take&&'take '+row.take[1]+' at '+row.take[0],
    row.out&&'deliver to '+row.out,
    row.pass&&'pass each other',
    row.together&&'both at '+row.together,
    row.mirror&&'mirror',
    row.key&&'you '+row.key+' / partner '+row.pole,
    row.pins&&'cover '+row.pins.join(' and '),
    row.hot&&'fire '+row.hot.join(', ')
  ].filter(Boolean).join(' · ')
}
export function status(s){
  const {x,y,a,b,ice,tow}=pair(s)
  return 'You '+x+(a?' with '+a:'')+' · Partner '+y+(b?' with '+b:'')+
    ' · Ice '+ice+' · Rope '+s.range+(tow?' · One tow':'')
}
