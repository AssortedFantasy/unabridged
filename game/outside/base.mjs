// Common semiotics. Numbers in saves are small ternary digits, never glyphs.
// p is a physical position, hand is the direction of reading. The local strip
// is a window on the material, not a copied map. Unseen parts still exist.
export const N=81
export const mod=(n,m=3)=>((n%m)+m)%m
export const glyph=n=>'○△□'[mod(n)]
export const bright=n=>'●▲■'[mod(n)]
export const fill=(n,x=0)=>Array(n).fill(x)
export const signs=v=>[...v].map(glyph).join('')
export const circ=(a,i)=>a[mod(i,a.length)]
export const slide=(v,d=1)=>v.map((_,i)=>circ(v,i-d))
export const range=n=>Array.from({length:n},(_,i)=>i)
export const sums=v=>v.reduce((a,b)=>a+b,0)
export const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i])
export const frame=(v,i)=>[...v].map((n,k)=>k===i?bright(n):glyph(n)).join(' ')
export const centre=v=>frame(v,Math.floor(v.length/2))
export const bits=(n,k=3)=>range(k).map(i=>Math.floor(n/Math.pow(3,k-i-1))%3)
export const read=(f,i=0)=>f.axis[mod(f.p+i*f.hand,N)]
export const view=(f,n)=>range(n).map(i=>read(f,i-Math.floor(n/2)))
export const turn=(f,n=1)=>{f.axis[f.p]=mod(f.axis[f.p]+n)}
export const cross=(f,d)=>{f.p=mod(f.p+d*f.hand,N)}
export const compass=(f)=>bits(f.p,4).map(bright).join('')+(f.hand===1?' ▷':' ◁')
export const fragment=(f,n=9)=>centre(view(f,n))
export const join=parts=>parts.filter(Boolean).join('\n\n')
export const copy=x=>JSON.parse(JSON.stringify(x))
export function chart(a,mark=-1){
  return range(9).map(j=>range(9).map(i=>{
    const k=j*9+i
    return (mark===k?bright:glyph)(a[k])
  }).join(' ')).join('\n')
}
export const progress=(n,total=3)=>range(total).map(i=>n>i?'◆':'◇').join('')
export const rim=c=>Object.hasOwn(faces,c.at)
export const sealed=f=>Object.values(f.depth).filter(Boolean).length
export const tier=(f,k)=>f.depth[k]||0
export const allDepth=f=>sums(Object.values(f.depth))
export const anchors={
 tooth:{code:'010',sign:'⊕',where:'otTooth',prize:'otPin'},
 pair:{code:'020',sign:'◈',where:'otPair',prize:'otFin'},
 knee:{code:'101',sign:'⊿',where:'otKnee',prize:'otSocket'},
 hiss:{code:'202',sign:'≈',where:'otHiss',prize:'otVein'},
 cut:{code:'121',sign:'⊞',where:'otCut',prize:'otShell'},
 lash:{code:'212',sign:'∴',where:'otLash',prize:'otPore'}
}
export const ids=Object.keys(anchors)
export const faces={
  otZero:'· ∶ ·',otRim:'◁　●　▷',otTooth:'⊕',otPair:'◈',otKnee:'⊿',otHiss:'≈',otCut:'⊞',otLash:'∴',
  otVane:'∥',otBody:'⬡',otCavity:'⊙',otBelow:'⊗',otSpace:'≀',otNadir:'·',outsideUmbra:'◐'
}
export const edgeOf=where=>ids.find(k=>anchors[k].where===where)
export const born=()=>({
  roll:[0,0,0],axis:fill(N),p:0,hand:1,layer:0,depth:{},boards:{},undo:[],arrival:{},traces:[],cache:[],
  samples:[],orbits:[],vaults:{},knots:{},mouths:{},surface:false,face:'',band:0
})
export const scribe=(add,group)=>(key,label,fn,hint='',input)=>add(key,label,{hours:0,hint,group,...(input?{input}:{})},fn)
export const etch=(c,text)=>{
  const traces=c.f.traces
  traces.push(text)
  if(traces.length>8)traces.shift()
  c.log(text)
}
export const ternary=(k,d)=>bits(mod(k,3**d),d).map(glyph).join('')
export const tally=n=>'Ⅰ'.repeat(Math.min(9,n))||'·'
export const marker=(f,k)=>anchors[k].sign+' '+progress(tier(f,k))
export const cold=f=>ids.filter(k=>!tier(f,k))
export const hot=f=>ids.filter(k=>tier(f,k))
export const zoneMarks=f=>ids.map(k=>marker(f,k)).join('   ')
// Material senses are independent of the campaign's prose. They change actual
// operators below the ribbon and which portions can be heard at a distance.
export const instincts={
  tooth:['clock','waste','join'],pair:['palm','barter','salt'],knee:['ward','wolf','edge'],
  hiss:['field','bear','ford'],cut:['folio','oracle','glass'],lash:['hand','house','oath']
}
export const senses={
  tooth:['craft','focus'],pair:['guile','stealth'],knee:['blade','might'],
  hiss:['wild','sight'],cut:['lore','spirit'],lash:['heart','speech']
}
export const pastSign={mill:'tooth',cell:'pair',siege:'knee',field:'hiss',chart:'cut',court:'lash'}
export const pressure=(c,k)=>{
  const [skill,trait]=senses[k]
  if(instincts[k].includes(c.job)||c.wears(anchors[k].prize)&&tier(c.f,k)>=2)return 2
  if(c.trait(trait)>=2||c.rank(skill)>=5||pastSign[c.past]===k)return 1
  return 0
}
export const imprints={
  tooth:['logic:citizen','study:assay','engineer:master','logic:designer'],
  pair:['mirror:seventh','mirror:whole','mirror:free','dream:awake','moth:room'],
  knee:['vault:golden','pack:hart','marrow:whole','void:moor','logic:champion'],
  hiss:['reef:memory','deep:choir','moth:master','words:flight','fen:choir'],
  cut:['loop:returned','study:star','void:roads','words:graduate','library:founder'],
  lash:['kin:kin','marrow:concord','after:raised','loop:reunion','study:circulation']
}
export const prior=(c,k)=>imprints[k].some(id=>c.done(id))
export const can=(c,k)=>tier(c.f,k)>0||pressure(c,k)===2||prior(c,k)
export const opened=(c,k)=>tier(c.f,k)>=2||prior(c,k)&&pressure(c,k)>0
export function signHere(c){
  if(!c.f.entered)return ''
  return ids.filter(k=>pressure(c,k)||prior(c,k)).map(k=>{
    const q=pressure(c,k)
    return anchors[k].sign+(q===2?'◆':q?'◇':'')+(prior(c,k)?'∶':'')
  }).join('  ')
}
// Ring moves have separate history from each pocket. Restoring a piece of
// geometry never restores a prize or invalidates a discovery.
export function saveRim(f){
  f.undo.push([f.p,f.hand,f.axis.join(''),f.school?copy(f.school):null,f.hidden||0])
  if(f.undo.length>36)f.undo.shift()
}
export function rollBack(f){
  const [x,h,raw,school,hidden]=f.undo.pop()
  f.p=x;f.hand=h;f.axis=Array.from(raw,Number)
  if(school)f.school=school
  f.hidden=hidden||0
}
export function keep(s){
  const history=s.past||[]
  const point={...s}
  delete point.past
  history.push(copy(point))
  if(history.length>24)history.shift()
  s.past=history
}
export function undo(s){
  const h=s.past,last=h.pop()
  for(const k of Object.keys(s)) delete s[k]
  Object.assign(s,last,{past:h})
}
export function enter(c,place){
  c.f.face='';c.move(place);etch(c,faces[place])
}
export const items={
  outsideFilm:{name:'◐',desc:'Two sides of the same skin. Wear it on a sheet to pin the other walker once.',slot:'offhand',tags:'film glass',traits:{stealth:2,focus:2},value:27},
  outsideTwin:{name:'● │ ■',desc:'Two feet following an instant behind your own. Wear to choose one reply on a sheet.',slot:'feet',tags:'skin garment',traits:{speed:3,guile:2},value:58},
  otPin:{name:'⊕',desc:'Three holes, one straight passage. At the limit the line can move by threes.',slot:'tool',tags:'tool metal',traits:{focus:2,craft:1},value:29},
  otFin:{name:'◈',desc:'Two wet surfaces on one side. A second way of reading.',slot:'feet',tags:'skin water',traits:{stealth:2,speed:2},value:28},
  otSocket:{name:'⊿',desc:'A socket for a joint with no fixed angle. There are ridges at intervals of nine.',slot:'offhand',tags:'bone shield',traits:{might:2,guard:2},value:31},
  otVein:{name:'≈',desc:'Between two layers of hard air, a ripple. Everything on the lower layer is late.',slot:'head',tags:'glass water',traits:{sight:2,wild:1},value:28},
  otShell:{name:'⊞',desc:'Folds into a plane. There is an arrangement of holes that admits the whole circumference.',slot:'back',tags:'shell glass',traits:{spirit:2,lore:1},value:33},
  otPore:{name:'∴',desc:'Three short passages that can be opened from either end. The matter put through them stays whole.',slot:'charm',tags:'stone charm',traits:{speech:2,heart:1},value:30},
  otGrain:{name:'∶',desc:'A pair of particles. They always fall in the same direction even on opposite faces of the world.',tags:'mineral crystal reagent',value:9},
  otEmpty:{name:'⊙',desc:'A thickness of absence. Equipment worn through it leaves an impression on its interior.',slot:'body',traits:{vigor:8,rain:2},tags:'glass body',value:54},
  otCone:{name:'∥',desc:'A long narrow intersection. Dropped through a circle, it comes out in three places.',slot:'tool',traits:{dig:3,sail:2,speed:2},tags:'tool crystal',value:63},
  otArc:{name:'≀',desc:'A cold pressure round the wrist. At very long intervals the closed end turns inward.',slot:'hand',traits:{blade:2,guile:1,fire:3},tags:'blade crystal',value:69},
  otRoot:{name:'·',desc:'The surface keeps going down. The surface keeps going up.',slot:'charm',traits:{vigor:12,luck:2,focus:2,spirit:2},tags:'charm stone',value:97}
}
