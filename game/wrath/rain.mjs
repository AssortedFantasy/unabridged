import {kept} from './storm.mjs'

// Three rivers, imprisoned in their round springs. A whole spring rolls
// until it meets something. Resolving the leader first makes a column
// slide together. A breached outlet seals behind its escaping river.
const currents = [
  ['north',0,-1,'I take the southern wall across my shoulders and stand up.'],
  ['east',1,0,'With a kick I knock the east out from under the world.'],
  ['south',0,1,'A whole flight of steps comes up under my chin. I bite through the top step.'],
  ['west',-1,0,'I let go the west. The people run up the far wall like spiders.']
]
const springs=[
  ['Hunt','From my right hand rises the river where the great beasts drank. First the beasts themselves in a single living rope with their legs together. Then a whole forest of spears, then the men who threw them, then the women who brought the men to life and at last the rain comes up out of the ground!'],
  ['Cup','Out comes Cup, the water of thirst, the water of the washer and the wet nurse. In every kitchen of Amar at once a long clear stream comes up out of a dry tap and splits the ceiling. Women on their knees in the sculleries put their heads under.'],
  ['Grief','This is a young river. I remember when my own mother could have held it in a cup. Look at it now. White to the edges and without a single living thing in it, broad enough to carry a god to his end.']
]
const throats=[
  [2,0,0,'Lung','I see the thin skin of the lung fill to bursting. Under his huge gold ribs the god begins the first long cough of his life.','No counterblow on the opening beat at the crown.'],
  [4,3,1,'Garden','For a thousand years he kept a garden on his belt. The trees grew up through the heels of the men he had planted there. The water lifts them off the roots. The men go down the river feet first, bellowing for their mothers.','A garden crew joins the charge. More breath at the crown.'],
  [0,4,2,'Anvil','All down the black slope of the anvil the water goes green and then white. The crack of the metal breaking comes out of every pore in my skin. From this day on he shall have no smith.','Deny the last repair of his armor.']
]
const address=(x,y)=>'ABCDE'[x]+(y+1)
const outlet=([x,y,i,name])=>name+' '+address(x,y)+' '+currents[i][0]
const positions=p=>p.map(([x,y],i)=>springs[i][0]+' '+(x<0?'free':address(x,y))).join(' · ')
const bar=(s,x,y)=>s.rocks.some(([a,b])=>a===x&&b===y)
const calm=()=>({pearl:[[0,1],[3,0],[2,4]],rocks:[[1,1],[2,2],[3,3],[0,3]],exits:[],hold:-1,flight:false,trace:[]})
const exited=s=>s.exits.map(i=>throats[i][3]).join(', ')||'none'
function shift(s,direction){
  const [label,dx,dy]=currents[direction]
  const p=s.pearl.map(row=>[...row]),exits=[...s.exits],gone=[]
  const order=p.map(([x,y],i)=>[x*dx+y*dy,i]).sort((a,b)=>b[0]-a[0])
  for(const [,i] of order){
    let [x,y]=p[i]
    if(i===s.hold||x<0)continue
    for(let j=0;j<6;j++) {
      const a=x+dx,b=y+dy
      if(a<0||a>4||b<0||b>4){
        const n=throats.findIndex(([u,v,d])=>u===x&&v===y&&direction===d)
        if(n>=0&&!exits.includes(n)){
          exits.push(n)
          gone.push([i,n])
          p[i]=[-1,-1]
        }
        break
      }
      if(bar(s,a,b)||p.some(([u,v])=>u===a&&v===b))break
      x=a;y=b;p[i]=[x,y]
    }
  }
  return {p,exits,gone}
}
const moor=(c,s)=>c.f.fist||c.rank('craft')>=4||c.trait('sail')>=3||c.job==='ford'||c.done('fen:run')
const freeWall=(c,s)=>!s.flight&&(kept(c.f,'Z')||c.job==='waste'||c.trait('dig')>=3||c.done('deep:river'))
export function rainScene(c) {
  const f=c.f,s=f.tide
  if(f.rain)return 'The sky is a wet road. '+f.streams.map(i=>throats[i][3]+' broken. '+throats[i][5]).join(' ')
  if(!s)return 'There in the bloody midst of the furnace the king has a little level place tiled five across and five deep. On it lie three drops of water, with whole rivers turning over in their bellies. Three spouts go up from the edges to his flesh. If I could get my shoulder under the pan!'
  return positions(s.pearl)+' · broken '+exited(s)+'. '+(s.hold>=0?'Holding '+springs[s.hold][0]+'. ':'')+'Stone blocks at '+s.rocks.map(k=>address(...k)).join(', ')+'.\n\nTilt all the way to the edge or the next obstacle. A–E run west to east, 1–5 north to south. Escape through an unbroken spout by rolling off its edge. '+throats.filter((_,i)=>!s.exits.includes(i)).map(outlet).join(' · ')+'. Two breaks will turn the rain. Three free every river.'
}
function history(s){
  s.trace.push({pearl:s.pearl,exits:s.exits,rocks:s.rocks,flight:s.flight,hold:s.hold})
  if(s.trace.length>20)s.trace.shift()
}
function release(c) {
  const f=c.f,s=f.tide
  f.rain=true; f.streams=[...s.exits];f.tide=null
  c.mark('rain','Carried the rushing water into heaven');c.give('wrCup');c.xp('craft',3)
  c.log('I take the broken edge between my teeth. Once more! I turn the whole pan over. Every drop of water I have freed comes pouring up into the body of the king. A white root goes through him from bottom to top. The man in yellow comes dancing out on it with his shoes in his hands.\n\nI drink. For the first time in my life I drink enough. A little of the cold comes with me in the palm of my hand.')
  if(f.streams.length===3){
    c.mark('torrent','Loosed all three rivers of Amar')
    c.give('wrFish')
    c.log('AND THERE WERE FISH IN GRIEF. A black flash, a little streak of white under the eye. I take one for my standard. My arms are wet to the elbows with what I had thought was dead.')
  }
  for(const i of f.streams)c.log(throats[i][5])
}
export function rain(c,add){
  const f=c.f,s=f.tide,group='The king’s pan'
  if(f.rain)return
  if(!s) {
    add('pan','Get under the weight of the rivers',{group,hours:0},()=>{
      f.tide=calm()
      c.log('In one of the drops I can see buffalo at the ford. In another a woman has got up early to do a wash. The third is full of the water that stands in the eyes of a person about to die. I call them Hunt and Cup and Grief. I lay my shoulder against the edge of the sky.')
    })
    return
  }
  if(s.exits.length>=2)add('pour','Turn the pan over',{group,hours:1,hint:s.exits.map(i=>throats[i][5]).join(' ')+(s.exits.length===2?' The last river stays trapped forever.':' All rivers free.')},()=>release(c))
  if(s.exits.length<3)for(const [i,[label,,,line]] of currents.entries()){
    const {p,exits,gone}=shift(s,i)
    const changed=p.some(([x,y],j)=>x!==s.pearl[j][0]||y!==s.pearl[j][1])
    add('tilt'+i,'Tilt '+label,{group,hours:0,hint:positions(p)+'. '+gone.map(([,j])=>throats[j][3]+' · '+throats[j][5]).join(' '),disabled:changed?'':'No movement'},()=>{
      history(s)
      s.pearl=p;s.exits=exits;s.hold=-1
      c.log(line+' '+(gone.length?'The rim of the world goes under!':'The springs roll '+label+', the thunder of their passage like a city coming down.'))
      for(const [j,k] of gone)c.log(springs[j][1]+'\n\n'+throats[k][4])
    })
  }
  if(moor(c,s))for(const [i,[x]] of s.pearl.entries())if(x>=0) {
    const held=i===s.hold
    add('pin'+i,(held?'Release ':'Anchor ')+springs[i][0],{group:'Nerve hook',hours:0,hint:'Hold one river still through the next tilt. Uses the fallen Hand, Craft 4, Sail 3, a river guide or a run in the fen.'},()=>{
      s.hold=held?-1:i;c.log(held?'I let go the shore.':'I cast a great circle of iron round the wet world of '+springs[i][0]+'.')
    })
  }
  if(freeWall(c,s))for(const [i,r] of s.rocks.entries())add('rock'+i,'Lift out the stone at '+address(...r),{group:'Over the pan',hours:0,hint:'Once. Zet, a rag picker, Dig 3 or the restored Orr can remove one obstruction.'},()=>{
    history(s);s.rocks=s.rocks.filter((_,j)=>j!==i);s.flight=true
    c.log(kept(f,'Z')?'Zet drops like a hawk, giving a little shriek of delight as he strikes. He comes up through a cloud of white dust with the great stone in his claws.':'I feel the grain of the stone run up both arms. My shoulders jerk. It comes loose like a tooth and I throw it behind me into the sun.')
  })
  if(s.trace.length){
    add('reverse','Call the last wave back',{group:'Undertow',hours:0,hint:'Undo one tilt or stone, up to twenty.'},()=>{
      Object.assign(s,s.trace.pop());c.log('I shout into the echo and my own voice takes the water by the tail.')
    })
    add('level','Level the pan and begin again',{group:'Undertow',hours:0},()=>{
      f.tide=calm();c.log('I take the three springs on my shoulders and put them back in their little hollows. Again!')
    })
  }
}
