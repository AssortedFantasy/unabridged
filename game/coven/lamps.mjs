// Positive door numbers are fleers. A negative sign means walk towards
// the lamp. A street's "answers" are legal runs, offered one step at a time.
export function flash(st,p,lamp,spell=-1){
  return p.map((v,i)=>{
    const from=Math.abs(v)
    let to=from, polarity=Math.sign(v)
    const go=spell===6?(i===p.length-1?2:0):spell===1&&i===0||spell===4&&i!==0?0:spell===0?2:1
    for(let j=0;j<go;j++){
      const dir=Math.sign(to-lamp)*(spell===2?-1:polarity)
      let dest=to+dir
      if(spell===5)dest=(dest-1+st.n)%st.n+1
      if(dest===to||dest<1||dest>st.n)break
      if(st.mirror?.includes(dest))polarity*=-1
      if(st.passage?.includes(dest))dest=st.passage.find(d=>d!==dest)
      to=dest
    }
    return to*(spell===3?-polarity:polarity)
  })
}
export function follow(st,seq){
  return seq.reduce((p,n)=>flash(st,p,n),st.start)
}
export const boards=[
  {n:7,start:[4,-6],lamps:[1,4,7]},
  {n:8,start:[3,-7],lamps:[2,4,6,8],mirror:[4]},
  {n:9,start:[-2,5,-8],lamps:[1,3,6,9],mirror:[6]},
  {n:8,start:[3,-4,7],lamps:[1,4,6,8],passage:[2,6]},
  {n:10,start:[-7,2,9],lamps:[2,5,7,10],mirror:[3,8],passage:[1,6]},
  {n:9,start:[4,-6,-8],lamps:[1,3,6,9],mirror:[2,5],passage:[4,8]},
  {n:11,start:[1,6,-9],lamps:[1,4,6,8,11],mirror:[3,8,10],passage:[2,7]},
  {n:9,start:[2,3,-6,-7],lamps:[1,4,6,9],mirror:[2,8],passage:[3,7]},
  {n:11,start:[1,4,-7,9],lamps:[1,4,6,8,11],mirror:[3,5,9],passage:[2,10]}
]
// Targets are compiled from independently replayable walks. Reversing a
// personal street after its settlement is practice and never rewrites it.
export const walks=[
  [[4,1]],
  [[2,4,4,6],[2,6,2]],
  [[1,3,9,1,6],[1,6,9,3,9]],
  [[8,1,4,8,6,1],[8,1,8,6,4,8]],
  [[10,7,10,5,10,2,5],[10,7,10,2,10,5]],
  [[1,9,1,3,6,1,9],[6,1,9,1,6,3,6]],
  [[8,6,4,11,1,11,1,11],[8,6,11,1,8,4,8,1]],
  [[1,4,1,6,9,1,6,1],[1,4,1,9,1,6,4,1]],
  [[4,1,6,8,1,11,8,6,4],[4,1,6,8,1,11,8,11,8]]
]
export const targets=walks.map((xs,i)=>xs.map(x=>follow(boards[i],x)))
