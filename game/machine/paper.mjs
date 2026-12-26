// A strip is columns of signed room numbers, bottom layer first.
// Positive n means its roof still faces up. Fold the short flap, left on a tie.
export const flat = n => Array.from({length:n},(_,i)=>[i+1])
export const letter = n => String.fromCharCode(64+Math.abs(n))
export const layers = col => col.map(n=>letter(n)+(n>0?'↑':'↓')).join('/')
export const diagram = strip => strip.map((col,i)=>(i+1)+' '+layers(col)).join('   ·   ')
export function fold(strip, seam) {
  const up=seam>0, k=Math.abs(seam), left=k<=strip.length-k
  const base=left?strip.slice(k):strip.slice(0,k)
  const flap=left?strip.slice(0,k):strip.slice(k)
  flap.forEach((col,i)=>{
    const j=k-1-i
    const flip=col.slice().reverse().map(n=>-n)
    base[j]=up?[...base[j],...flip]:[...flip,...base[j]]
  })
  return base
}
export function choices(strip) {
  const list=[]
  for(const up of [1,-1]) for(let k=1;k<strip.length;k++) {
    const left=k<=strip.length-k
    list.push({id:(up>0?'over':'under')+k,seam:k*up,
      label:(up>0?'Fold over ':'Tuck under ')+k+' · '+(left?'left flap':'right flap'),
      group:up>0?'Fold over':'Tuck under',next:fold(strip,k*up)})
  }
  return list
}

// A contact is a pair of facing surfaces. A positive surface is a roof.
export function contacts(strip) {
  const edges=[]
  for(const col of strip) for(let i=1;i<col.length;i++) edges.push([col[i-1],-col[i]])
  return edges
}

// Hatch codes + roof, - floor, = both, . neither. Each open component is
// a continuous run in a single stack. The order matters on some tickets.
export function corridors(strip,ports) {
  function open(n){
    const p=ports[Math.abs(n)-1]
    return p==='='||p===(n>0?'+':'-')
  }
  const lines=[]
  for(const col of strip){
    let line=''
    for(let j=0;j<col.length;j++){
      if(j&&!(open(col[j-1])&&open(-col[j]))){lines.push(line);line=''}
      line+=letter(col[j])
    }
    lines.push(line)
  }
  return lines
}
