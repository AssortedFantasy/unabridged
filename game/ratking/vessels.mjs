// All drifts are single moves along existing vessels. Berths protect both
// captains, even if built during the other boat's move. A port job moors.
export const ports=['Throat','Quarry','Lung','Fist','Heart','Ear','Beach','Orchard','Well']
export const map=[[1,2],[0,3,4],[0,4,5],[1,6],[1,2,6,7],[2,7],[3,4,8],[4,5,8],[6,7]]
export const down=[2,3,4,6,7,7,8,8,8],up=[0,0,0,1,1,2,4,5,6]
export const tides=['slack','red','red','acid','blue','blue']
export const crawl=[8,6,3,1,4,7,5,2,4,6]
export const captains=[
  'Chop cooks three extra rations.',
  'Slit can send the white cell three beats ahead once, for free.',
  'Grout builds safe quays for one timber each instead of two.',
  'Widow can deliver one word without reaching the Heart.',
  'Moth can silence one pulse for free, including acid and the white cell.',
  'Kite starts with two extra hull and can break the Fist’s lock.',
]
export const vista=[
  'A pale rope drops down from the ceiling. The King at the top has five heads, the King at the bottom only one. They are tied together by the tail.',
  'The quarrymen saw thin sheets off a white wall. A thousand years of old sentences flutter on a line, drying in a wind from some other giant.',
  'A lung inflates under a garden. Beanstalks stretch a hundred feet. On the outward breath the farmers scramble to prop them up.',
  'The iron thumb comes down from the ceiling and strikes a coin. On the coin, a thumb. On the thumb, a nick like a winking eye.',
  'Here in the big house the lamps go up and down. The atrium is full of school benches. Somebody has had to learn to speak all over again.',
  'Glass fish stare from the walls of a tube curving away into a roar of surf. All the noise of the world goes in here. Very little comes out.',
  'It is always the last day of summer. There are three dresses hanging from a driftwood tree, sleeves full of wind. In the distance someone is calling a child to come in.',
  'There are little doors in the fruit. Knocking is considered bad manners. You break the peel with your fingernail and present it to the people inside as a housewarming gift.',
  'At the very bottom where the current turns stands a rat walking backwards in a circle. She wears a lead apron. Every time she goes round she writes a new line across it.',
]
// Order is permanent. First three words are verbs, next three nouns. The last
// word goes to the private ending and never fills a normal place.
export const words=['CARRY','OPEN','FORGET','MYSELF','THE KING','THE SHORE','AGAIN']
export const wordAt=[-1,0,3,4,-1,2,5,1,6]
export const memories=[
  '“I carried those people in my mouth through a fire. You should have heard them singing at the top of their lungs. I thought it was because they were happy. Later I found out they were trying to keep me awake.”',
  '“When we reached the river I said, open the door, go home. They said, what home? Through my teeth I could still see the flames.”',
  '“At the beginning I was afraid that I would forget them one by one, the names of the people who lived on my tongue. It was my own name that went first.”',
  '“My sisters were both bigger than I was. We took three strides out into the sea. We knelt down very deep and held our breath. I am still the champion.”',
  '“There used to be one rat, just one. She made me laugh. She had a little song about a thumb and she hit me on the nose when it came to the good part.”',
  '“After a few hundred years I woke up to the sound of bones breaking. They were building a road. A woman in a white dress ran down it with her hands out. I thought for a moment she was my sister.”',
  'The rat turns. Her back is bare. Her tail, long enough to go through every room in the body, is threaded with the tails of the dead. “There were six of us in the beginning too,” she says. “One of us was a giant.”',
]
export const hasLine=(f,v,n)=>f.speech[v]===n
export const spoken=f=>f.speech.filter(n=>n>=0).length
export const wakes=f=>f.speech.some(n=>n>=0)
export const ready=f=>f.lex.slice(0,3).some((a,i)=>a&&f.speech[i]<0)&&f.lex.slice(3,6).some((a,i)=>a&&!f.speech.includes(i+3))
export const docked=(f,p)=>f.docks[p]||[0,4,8].includes(p)
export const canChop=c=>c.has('ratkingAxe')||c.trait('dig')>=3||c.f.deep.axe
export const tide=d=>d.hush?'silent':tides[d.round%6]
export const cell=d=>crawl[(d.round+d.offset)%crawl.length]
export function nextPort(f,p,moored){
  if(moored||docked(f,p))return p
  const t=tide(f.deep)
  return t==='red'?down[p]:t==='blue'?up[p]:p
}
export function dangers(f,p){
  const d=f.deep
  return Number(tide(d)==='acid'&&!docked(f,p)&&!f.laws[5])+
    Number(!d.hush&&cell(d)===p&&!f.immune&&!(p===4&&f.decisions[1]===1))
}
export function neighbours(f,p){
  const dest=map[p].slice()
  if(f.cut&&[3,5].includes(p))dest.push(8-p)
  if(f.rift&&[6,7].includes(p))dest.push(13-p)
  if(hasLine(f,1,3)&&[0,8].includes(p))dest.push(8-p)
  if(hasLine(f,0,5)&&[0,6].includes(p))dest.push(6-p)
  return dest
}
export function launch(c,count){
  const f=c.f,n=f.seat[0]
  const food=9+Number(f.winners[3]===1)+2*Number(f.winners[4]===2)+3*Number(n===0)+Number(c.rank('wild')>=4)+Number(f.pack)+2*Number(hasLine(f,0,3))
  const wood=2+2*Number(f.winners[3]===0)+Number(c.rank('craft')>=4)+Number(f.lumber)
  const hp=3+2*Number(n===5)+Number(c.trait('sail')>=2)+Number(hasLine(f,2,3))
  f.pack=f.lumber=false
  f.deep={food,wood,hp,cap:n,used:false,hush:false,offset:0,axe:false,round:Number(f.winners[4]===1),turn:0,quarry:false,garden:false,spy:false,
    boats:Array.from({length:count},()=>({p:0,w:-1,moored:false,done:false}))}
}
// Each boat spends one order, then tide, cell, meals. Only live hull and
// cargo are at risk. Words and construction are banked as soon as installed.
export function advance(c,moored=true){
  const f=c.f,d=f.deep,b=d.boats[d.turn]
  b.moored=moored; b.done=true
  const next=d.boats.findIndex(h=>!h.done)
  f.page=''
  if(next>=0){d.turn=next;return}
  const result=[]
  for(const [i,h] of d.boats.entries()){
    const p=nextPort(f,h.p,h.moored),loss=dangers(f,p)
    if(h.p!==p)result.push('Boat '+(i+1)+' drifts to '+ports[p]+'.')
    if(loss)result.push('At '+ports[p]+' you lose '+loss+' hull.')
    d.hp-=loss;h.p=p;h.done=h.moored=false
  }
  d.turn=0;d.round++;d.food--;d.hush=false
  if(d.food<=0||d.hp<=0){
    f.deep=null
    result.push((d.hp<=0?'The hull cracks.':'Out of food.')+' The line goes taut. Six little hands pull you home. Loose words go back where you found them. The Heart keeps every delivery.')
  }
  if(result.length)c.log(result.join(' '))
}
export const current=d=>d.boats[d.turn]
export function gate(c,w){
  const f=c.f,d=f.deep
  if(w===0&&d.wood<1)return 'Bind the word with 1 timber. Cut wood here.'
  if(w===1&&tide(d)!=='red'&&!d.hush&&!docked(f,7))return 'Fruit opens on red pulses. A quay here or Moth’s silence also works.'
  if(w===2&&d.boats.length>1&&!d.boats.every(b=>b.p===5)&&!docked(f,5))return 'Bring both boats together here or build a quay to catch the echoes.'
  if(w===3&&tide(d)==='red'&&!docked(f,2))return 'Wait for the lung to empty or build a quay.'
  if(w===4&&d.cap!==5&&f.cash<2&&!hasLine(f,1,4))return 'Pay 2 silver to lift the thumb, or bring Kite in the chair.'
  if(w===5&&!canChop(c)&&!f.rift)return 'Cut through with Dig 3 or Jun’s axe, build the deep cut or rent a saw at the Quarry.'
  if(w===6&&(!f.laws[5]||!f.cut||!f.rift))return 'Enact the old alphabet. Cut both passages, Fist–Ear and Beach–Orchard.'
  return ''
}
