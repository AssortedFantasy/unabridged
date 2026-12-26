// Head first, one digit per dancer. Only the ends can lift off the path.
// Keep the move generator shared by the caller, the actual dance and replays.
export const places=['Bell','Loft','Mill','Bed','Pyre','Oven','Well','Gate','Byre']
export const tastes=['sound','feathers','flour','sleep','fire','bread','water','iron','milk']
export const near=['13','024','15','046','1357','248','37','468','57']
export const across=p=>p[0]+p.at(-1)
export const hot=p=>p.slice(1,-1).includes('4')
export const line=p=>[...p].map(i=>places[i]).join(' — ')
const cries=[
  ['IN THE BELL','I hit the bronze with my forehead.','The whole tower comes down my spine.'],
  ['UP IN THE LOFT','I have wrists sprouting little pink feet.','I feel the beat of a hundred small hearts.'],
  ['ROUND AT THE MILL','I see the white wheel turning in the blood.','I have the taste of our labour in my teeth.'],
  ['SOFT AT THE BED','I lie with the blanket tucked under my chin.','I dream with my eyes wide open.'],
  ['INTO THE FIRE','I trample high sparks into stars.','I am red in places no sun has seen.'],
  ['HOT AT THE OVEN','I eat the first heel of the world.','I have a belly full of round warm stones.'],
  ['DOWN THE WELL','I bite the long green beard of the water.','I have a little drowned moon in each lung.'],
  ['OUT AT THE GATE','I scent the beasts on the other side.','I feel the road shake off its winter coat.'],
  ['LOW IN THE BYRE','I blow my sweet breath in a broad wet face.','I have the weight of a calf on my knee.']
]
export function figures(p,limit=5){
  const a=[]
  for(const k of near[p[0]]) {
    if(!p.slice(0,-1).includes(k))a.push(['step'+k,k+p.slice(0,-1),'Step to '+places[k]])
    if(p.length<limit&&!p.includes(k))a.push(['grow'+k,k+p,'Stretch to '+places[k]])
  }
  if(p.length>2)a.push(['gather',p.slice(0,-1),'Gather the tail'])
  a.push(['wheel',[...p].reverse().join(''),'Exchange head and tail'])
  return a
}
// Search only on request. Accept extra requirements for a wedding, a burial, etc.
export function lead(p,pair,test=()=>true,limit=5){
  const queue=[[p,[]]], seen=new Set([p])
  for(let i=0;i<queue.length;i++){
    const [q,path]=queue[i]
    if(across(q)===pair&&test(q))return path
    for(const [id,r] of figures(q,limit))if(!seen.has(r)){
      seen.add(r); queue.push([r,path.concat(id)])
    }
  }
  return null
}
export function board(p){
  const peg=i=>p[0]==i?'(teeth)':p.at(-1)==i?'(tail)':p.includes(''+i)?'(•)':''
  return [0,3,6].map(n=>[n,n+1,n+2].map(i=>places[i]+peg(i)).join('  /  ')).join('\n')
}
export function body(f){
  const p=f.path
  return board(p)+'\n\nTeeth first · '+line(p)+'\n'+places[p.at(-1)]+' sends '+tastes[p.at(-1)]+' to '+places[p[0]]+'.'+(hot(p)?' Fire in the belly.':'')
}
export function cancel(f){
  f.menu=''; f.steps=[]; f.pair=''
}
export function move(c,add,advance,preview=()=>''){
  const f=c.f,p=f.path
  for(const [id,q,label] of figures(p)){
    const called=f.steps[0]===id
    const step=id.startsWith('step')
    add(id,(called?'Called · ':'')+label,{group:step?'Follow':'Hold or turn',hours:0,
      hint:(id.startsWith('grow')?'Hold tail. ':'')+line(q)+' · '+tastes[q.at(-1)]+(hot(q)?', hot':'')+preview(q)},()=>{
      f.path=q
      if(called)f.steps.shift()
      else cancel(f)
      if(id==='wheel')c.log('Through the dark the skull comes swimming, hand to hand. The world looks back at us.')
      else if(id==='gather')c.log('One of us rolls out into the arms of the crowd. The rest of us hitch up a great fold of skirt.')
      else {
        const h=cries[q[0]],t=cries[q.at(-1)]
        c.log(h[0]+'\n'+h[1]+'\n'+t[2]+(!step?'\nSomebody else slips in.':''))
      }
      advance(c,id,p)
    })
  }
}

// The clothesline carrier turns the entire square. It preserves adjacency,
// length and the Pyre at the centre. Each turn costs one race figure.
export function turnVillage(c,add,after){
  if(!c.done('grief:canopy'))return
  const f=c.f
  for(const [id,label,map] of [['sun','Turn the village clockwise','258147036'],['shade','Turn the village back','630741852']]){
    const p=f.path,q=[...p].map(i=>map[i]).join('')
    add(id,label,{hours:0,group:'Mara’s wheel',hint:line(q)+' · '+tastes[q.at(-1)]},()=>{
      f.path=q
      cancel(f)
      c.log('A wheel creaks somewhere infinitely far away. Sedge turns on its heel. For a second all our feet are off the earth.')
      after(c,id,p)
    })
  }
}
