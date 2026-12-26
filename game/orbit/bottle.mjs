// Each chamber is a little world. A turn rotates gravity. Water runs
// with it, vapour against. Switches sampled before a turn, fire & cold
// after it. Contending drops both stay put, including head-on meetings.
export const directions={N:'Up',E:'Right',S:'Down',W:'Left'}
export function chamber(pattern,need=0){
  const rows=pattern.split('/'),w=rows[0].length,h=rows.length
  const initial=rows.join(''),map=initial.replace(/[OV]/g,'.')
  const at=ch=>[...initial].flatMap((v,i)=>v===ch?[i]:[])
  const water=at('O'),steam=at('V'),mail=at('*')
  const target=need||water.length+steam.length
  return {w,h,map,target,water,steam,mail,keys:at('+'),vents:at('H'),furnaces:at('F'),cold:at('C'),pits:at('!'),gates:at('|')}
}
export const first=b=>({w:b.water,v:b.steam,m:b.mail,n:0,lost:0})
const isOpen=(b,s)=>b.keys.every(i=>s.w.includes(i)||s.v.includes(i))
export const address=(b,i)=>'ABCDEFGH'[i%b.w]+(1+Math.floor(i/b.w))
export function tilt(b,s,dir){
  // Lowercase tilts only the liquid. Digits move vapour on its own.
  const phase='1234'.indexOf(dir)
  const lockWater=phase>=0,lockGas=!lockWater&&dir===dir.toLowerCase()
  dir=lockWater?'NESW'[phase]:dir.toUpperCase()
  const delta={N:-b.w,E:1,S:b.w,W:-1}[dir]
  const open=isOpen(b,s)
  let pos=[...s.w,...s.v],lost=s.lost,n=s.n
  const vapour=new Set(s.v.map((_,j)=>s.w.length+j))
  // Each step enters only an empty square. A train passing through
  // a vent may take two steps per drop. Opposite phases never cross.
  for(let t=0;t<2*Math.max(b.w,b.h);t++){
    const next=pos.map((i,j)=>{
      if(i<0||((vapour.has(j))?lockGas:lockWater))return i
      const a=i+(vapour.has(j)?-delta:delta),cell=b.map[a]
      if(!cell||cell==='#'||(cell==='|'&&!open)||(Math.abs(delta)===1&&Math.floor(a/b.w)!==Math.floor(i/b.w)))return i
      return a
    })
    let moved=false
    const advance=pos.map((i,j)=>{
      const a=next[j]
      if(a===i||pos.includes(a)||next.indexOf(a)!==next.lastIndexOf(a))return i
      moved=true
      if(b.map[a]==='!'){lost++;return -1}
      if(b.map[a]==='H'){n++;return -1}
      return a
    })
    pos=advance
    if(!moved)break
  }
  const w=[],v=[]
  for(const [j,i] of pos.entries())if(i>=0){
    const gas=b.map[i]==='F'||(vapour.has(j)&&b.map[i]!=='C')
    ;(gas?v:w).push(i)
  }
  return {w:w.sort((a,b)=>a-b),v:v.sort((a,b)=>a-b),n,lost,m:s.m.filter(x=>!pos.includes(x))}
}
export function replay(b,moves){
  let s=first(b)
  for(const dir of moves)s=tilt(b,s,dir)
  return s
}
export const reached=(b,s)=>s.n>=b.target
export const complete=(b,s)=>reached(b,s)&&!s.m.length&&!s.lost
export const same=(a,b)=>a.w.join()===b.w.join()&&a.v.join()===b.v.join()&&a.m.join()===b.m.join()&&a.n===b.n
const full=s=>[...s].map(ch=>String.fromCharCode(ch.charCodeAt(0)+65248)).join('')
const list=(b,a)=>a.map(i=>address(b,i)).join(' ')
export function chart(b,s){
  let text=full('_'+'ABCDEFGH'.slice(0,b.w))
  for(let y=0;y<b.h;y++){
    let row=''+(y+1)
    for(let x=0;x<b.w;x++){
      const i=y*b.w+x
      row+=s.w.includes(i)?'O':s.v.includes(i)?'V':b.map[i]==='*'&&!s.m.includes(i)?'.':b.map[i]
    }
    text+='\n'+full(row)
  }
  const special=[['H home',b.vents],['* memory',s.m],['F boil',b.furnaces],['C cool',b.cold],['+ switch',b.keys],['| gate '+(isOpen(b,s)?'open':'shut'),b.gates],['! drain',b.pits]]
  return text+'\n'+special.filter(([,a])=>a.length).map(([key,a])=>key+' '+list(b,a)).join(' · ')
}
export function report(b,s){
  return ['Home '+s.n+'/'+b.target,s.w.length?'Water '+list(b,s.w):'',s.v.length?'Vapour '+list(b,s.v):'',s.lost?'Lost '+s.lost:'',!s.m.length?'All memories':'Memories left '+s.m.length].filter(Boolean).join(' · ')
}
