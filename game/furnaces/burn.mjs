/*
The Burn, from above. Coordinates always denote the shoe on the ground.
Letters other than terrain are taps. Pressure comes from the square you leave.
*/
const strata=[
  '..#n..~',
  '.+.#+i.',
  '~.#..#.',
  'a.+b#.+',
  '..#..~.',
  '.+..+#r',
  '~.ot..#'
]
export const taps={
  a:['Cistern','A4'],b:['Bread Street','D4'],i:['Ice House','F2'],
  o:['Stick Orchard','C7'],r:['Red Berth','G6'],n:['Upper bell','D1'],t:['Lower bell','D7']
}
export const sites='bior'
export const cols='ABCDEFG', dirs=['north','east','south','west'], arrows=['↑','→','↓','←']
export function locate(x,y){
  return (x<0||x>6||y<0||y>6)?'':cols[x]+(y+1)
}
export const xOf=p=>cols.indexOf(p[0]),yOf=p=>Number(p[1])-1
export const gap=(p,q)=>Math.abs(xOf(p)-xOf(q))+Math.abs(yOf(p)-yOf(q))
export function offset(p,d,n=1){
  return locate(xOf(p)+[0,1,0,-1][d]*n,yOf(p)+[-1,0,1,0][d]*n)
}
export function bed(p){return p?strata[yOf(p)][xOf(p)]:'#'}
export function tile(f,p){return f.land[p]||bed(p)}
export const well=t=>t==='~'||t==='a'
export function ground(f,p){
  if(!p)return 'edge of the Burn'
  const t=tile(f,p)
  return taps[t]?.[0]||({'+':'hot flue','#':'rift','.':'dust','~':'pool','=':'garden','%':'glass causeway'})[t]
}
export function income(f,p){
  const t=tile(f,p)
  return well(t)?1:t==='+'?4:t==='='?0:t==='%'?3:2
}
export function terrain(f,p){return !p||tile(f,p)==='#'?ground(f,p):ground(f,p)+' +'+income(f,p)}
export function grid(f){
  const map=strata.map((s,y)=>String(y+1)+'   '+[...s].map((_,x)=>{
    const p=locate(x,y),t=tile(f,p)
    return f.crew.find(v=>v.pos===p)?(f.crew[f.helm].pos===p?'@':'&'):
      ({'.':'·','#':'×'})[t]||t.toUpperCase()
  }).join('   ')).join('\n')
  return '      A   B   C   D   E   F   G\n'+map+'\n@ pilot · & consort · × rift · + flue · ~ pool · = garden · % glass\n'+
    Object.entries(taps).map(([k,[name,p]])=>k.toUpperCase()+' '+name+' '+p+(f.paid[k]?' ✓':'')).join(' · ')
}
export function horizon(f,v){
  const ahead=offset(v.pos,v.d)
  return 'Ahead '+(ahead?ahead+' ':'')+terrain(f,ahead)+' · left '+(offset(v.pos,(v.d+3)%4)||'edge')+' · right '+(offset(v.pos,(v.d+1)%4)||'edge')
}
