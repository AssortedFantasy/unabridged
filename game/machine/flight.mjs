import {flat,fold,choices,contacts,letter} from './paper.mjs'

// Roof then floor. Crews can replace one whole panel each before departure.
export const bare=['SE','MC','ES','SS','CM','SE']
export const parts={
  wing:['Flight cap','TS'],foil:['Dividing window','MM'],lung:['Pressure lung','CC'],
  snare:['Snare','LC'],motor:['Heart muscle','TT'],scope:['Night class','AE'],
  keel:['Orbit','RM'],prism:['Two oceans','AA'],hoof:['Running plate','RT'],class:['Flying school','TR'],
  ward:['Two halves of a pear','LL'],ferry:['A year on the promenade','TA']
}
export const sails=f=>bare.map((p,i)=>parts[f.slots[i]]?.[1]||p)
export const glyphs={S:'sail',E:'eye',M:'mirror',C:'cup',T:'twin sail',A:'twin eye',L:'twin cup',R:'roundhouse',X:'torn'}
const kind=g=>({T:'S',A:'E',L:'C'})[g]||g
const value=g=>'TAL'.includes(g)?2:1
const face=(board,dark,n)=>dark.includes(Math.abs(n))?'X':board[Math.abs(n)-1][n>0?0:1]
export const unfold=path=>path.reduce(fold,flat(bare.length))
export const launch=()=>({path:[],dark:[],score:[0,0,0],damage:0,spent:false})
export const finished=(state,run)=>state.damage<run.hull&&run.need.every((n,i)=>state.score[i]>=n)
export const wind=w=>w[0]==='+'?'Above':'Below'
export const weather=w=>wind(w)+' '+(w.slice(1).split('').join(', ')||'clear')
export const tally=a=>a.map((n,i)=>n+' '+['mile','photo','drop'][i]+(n===1?'':'s')).join(' · ')

export function options(state){
  const sheet=unfold(state.path)
  const simple=[{id:'hold',label:'Hold shape',next:sheet,path:state.path}]
  if(state.path.length)simple.push({id:'ease',label:'Open last crease',path:state.path.slice(0,-1),next:unfold(state.path.slice(0,-1))})
  if(state.path.length>1)simple.push({id:'spread',label:'Spread all six',path:[],next:flat(bare.length)})
  return [...simple,...choices(sheet).map(q=>({...q,path:state.path.concat(q.seam)}))]
}

// Wind reads a single side. Strike first. A torn panel loses both faces,
// even inside a stack. Matching internal sails and eyes work on either wind.
export function advance(board,state,w,q,peg=false){
  const dark=state.dark.slice(), score=state.score.slice()
  const side=w[0]==='+'?1:-1
  const trace=[],links=[]
  let damage=state.damage
  q.next.forEach((col,i)=>{
    const n=side>0?col.at(-1):-col[0], glyph=face(board,dark,n), g=kind(glyph)
    let report=letter(n)+glyph
    const hit=w.includes(String(i+1))
    if(hit&&(g==='M'||g==='R')){score[0]++;report+='↗'}
    if(hit&&(g==='C'||g==='R')){score[2]+=value(glyph);report+='*'}
    if(hit&&!'MCR'.includes(g)&&!peg){
      damage++;report+='!'
      if(!dark.includes(Math.abs(n)))dark.push(Math.abs(n))
    }else if(g==='S')score[0]+=value(glyph)
    else if(g==='E')score[1]+=value(glyph)
    trace.push(report)
  })
  for(const [a,b] of contacts(q.next)){
    const g=kind(face(board,dark,a))
    if((g==='S'||g==='E')&&g===kind(face(board,dark,b))){
      score[g==='S'?0:1]++
      links.push(letter(a)+letter(b)+' '+g)
    }
  }
  const gain=score.map((v,i)=>v-state.score[i])
  return {state:{dark,score,damage,path:q.path,spent:state.spent||peg},
    report:trace.join(' ')+(links.length?' · buried '+links.join(', '):''),gain,loss:damage-state.damage}
}

export function loadout(board,state){
  return board.map((s,i)=>letter(i+1)+' '+(state.dark.includes(i+1)?'XX':s)).join(' · ')
}
export const manual='Read the face on the wind side of each column. In SE, S is on the roof and E on the floor. S sail adds a mile, E eye a photo. T and A are doubles. A pair of sails or eyes touching inside a stack also scores once per turn, even between doubles.\n\nThe numbered columns get hit before reading. A mirror M turns a hit into a mile, a cup C catches a drop, twin cup L catches two. Roundhouse R does both jobs. Other hits tear a hull point and ruin both faces until landing. A torn panel can take further hits. Fold short to dodge the high numbers.\n\nThe trace gives room then face. ! is damage, ↗ a mirror, * a catch. Opening a crease uses a turn. Undo rewinds the whole turn. Only the launch costs time.'
