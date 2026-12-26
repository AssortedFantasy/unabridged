// Paired echo location. Work only with public readings in candidates()
// so the player and the replay get precisely the same information.
const letters='ABCDEFG'
const labels={A1:'Goat shed',G1:'Red tent',A7:'Weather vane',G7:'Empty cradle',D4:'Summit',B3:'Split rock',E6:'Crevasse'}
const xy=id=>[letters.indexOf(id[0])+1,+id[1]]
function distance(id,from){
  const [x,y]=xy(id),[a,b]=xy(from)
  return Math.abs(x-a)+Math.abs(y-b)
}
const cells=[...letters].flatMap(l=>[...letters].map((_,i)=>l+(i+1)))
const pairs=cells.flatMap((a,i)=>cells.slice(i+1).map(b=>[a,b]))
const sound=(pair,from)=>pair.map(id=>distance(id,from)).sort((x,y)=>x-y).join(', ')
export function candidates(f){
  const found=f.dug||[]
  return pairs.filter(pair=>Object.entries(f.echoes).every(([at,value])=>sound(pair,at)===value)&&
    found.every(id=>pair.includes(id))&&f.misses.every(id=>!pair.includes(id)))
}
function remaining(f){
  return [...new Set(candidates(f).flat())].filter(id=>!f.dug.includes(id)).sort()
}
function hint(f){
  const open=remaining(f)
  if(open.length>12)return open.length+' possible squares. Listen from another post.'
  return 'Possible digs · '+open.join(' ')
}
const pair=f=>f.ears.includes('pool')&&f.ears.includes('crater')
function start(c){
  const f=c.f
  f.targets=c.pick(pairs).slice()
  f.echoes={};f.dug=[];f.misses=[]
  c.log(f.ends.ice?'A new pair of beats under the pass.':'Two knocks under the ice, so perfectly alike it might be a single hand. One of them knows the other is there. Every so often it waits.')
}
export function iceScene(c){
  const f=c.f
  if(!f.targets)return f.ends.ice?(f.ends.ice==='free'?'A deep trough runs off the mountain and out into the air.':'Fat snow-whales rise underneath the ice bridge to take your weight.'):'In the clear ice just here you can see straight down to a town with a blue double door. Something big and white moves across it.'
  if(f.dug.length===2)return 'Two snow-whales breathing. Out of each nostril comes the sound of a boy counting down from ten. The ridge is shaking.'
  return ['Sound the ice from two or three posts. A1 is northwest, G7 southeast. Each post hears both whales, nearer first. Count steps along rows and columns, never diagonally. A1 to C2 is three.',
    Object.entries(f.echoes).map(([k,x])=>k+' heard '+x).join(' · '),
    f.dug.length?'Open hole at '+f.dug[0]+'.':'Two breathing holes needed.',
    hint(f)].filter(Boolean).join('\n\n')
}
export function ice(c,add){
  const f=c.f,group='Under the pass'
  if(f.ends.ice||f.dug?.length===2){
    if(pair(f)&&!f.family)add('kin','Let Gannet finish the count',{group,hours:0,hint:'Listen to the voices together.'},()=>{
      f.family=true;c.mark('family','Found a family in the clear ice')
      c.log('“Three, two, one, everybody out of the water.” Both whales give back his voice.\n\n“Dad,” says Gannet. “You were meant to be coming to get me.”\n\n“I went to the school.” Moss says it very quietly. “I never thought of the baths.” After a while Gannet tells him the time on the big clock when he jumped. They work out which of them went first.')
    })
  }
  if(!f.targets){
    add('sound',f.ends.ice?'Take a whale patrol':'Listen for the boy',{group,hours:1,hint:f.ends.ice?'Locate a fresh pair for 6 coin.':'Snow-whales repeat everything they hear.'},()=>start(c))
    return
  }
  if(f.dug.length===2){
    for(const [id,label,reward,hint] of [
      ['free','Cut a channel to the clouds','Let the snow-whales go','Take a whale tooth. Free passage from here to the Blue Stair.'],
      ['bridge','Teach the pair to carry a bridge','Taught whales to bear a road','Take a whale tooth. Free passage from here to Sleet Four.']
    ])add(id,label,{group,hint:'Permanent. '+hint},()=>{
      f.ends.ice=id;f.targets=null;c.xp('wild',3);c.give('signalTooth');c.mark(id,reward)
      c.log(id==='free'?'They pour off the edge. Their long pale shadows join under the stair where the swifts are nesting. One is already turning back for you.':'You lay a plank across two vast backs. The whales roll in step, and a foot of clean white road slides from under your hands. You find you can keep doing it.')
    })
    return
  }
  const open=remaining(f)
  for(const [p,n] of Object.entries(labels))if(!f.echoes[p])add('ear'+p,n+' · '+p,{group:'Sounding posts',hours:pair(f)||c.trait('sight')>=2?0:1},()=>{
    f.echoes[p]=sound(f.targets,p)
    c.log('From '+p+' · '+f.echoes[p]+' steps. '+hint(f))
  })
  function dig(id){
    if(!cells.includes(id))return c.log('Mark one of the ice squares, A1 to G7.')
    if(f.dug.includes(id))return c.log('There’s already a whale breathing here.')
    if(!f.targets.includes(id)){
      if(!f.misses.includes(id))f.misses.push(id)
      c.log('You strike blue ice at '+id+'. No lung below. '+hint(f));return
    }
    f.dug.push(id)
    if(f.dug.length<2)return c.log('A whistle of escaping air. The flukes beat once, slowly. '+hint(f))
    if(f.ends.ice){
      f.targets=null;c.give('coin',6);c.log('Two snouts push through at once, trailing long silky beards of snow. The drovers pay you for the patrol.')
    }else c.log('One whale rolls over. Down below, in the deep ice, the whole street rolls with her. It’s a reflection. The mouths of both animals are full of stars.')
  }
  if(open.length<=6)for(const id of open)add('hole'+id,'Dig at '+id,{group},()=>dig(id))
  else add('auger','Mark a square to drill',{group,input:{label:'Square A1–G7',initial:'D4',limit:3},hint:'Listen again to narrow the list. A miss costs an hour.'},x=>dig(x.toUpperCase()))
}
