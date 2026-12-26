// The macroscopic strip. All 3^81 configurations and both directions of
// reading are live. p is separate; changing the reading head is travel too.
// A supplied gesture may abbreviate a physical route. Parse a tiny literal
// alphabet only. No source evaluation or expansion of unbounded repetitions.
import {mod,fill,N,read,view,turn,cross,signs,centre,bits,chart,compass,fragment,join,scribe,etch,anchors,ids,
  pressure,can,opened,tier,zoneMarks,signHere,faces,sealed,allDepth,saveRim,rollBack,enter,range,prior} from './base.mjs'
import {advance,tideView,tides,proximity,hear,resonances} from './drift.mjs'
export const seams=[
  {where:'otVane',pair:['tooth','pair'],key:'12021'},
  {where:'otBody',pair:['knee','hiss'],key:'20202'},
  {where:'otCavity',pair:['cut','lash'],key:'21212'}
]
export const joinCode='0212010'
export const wideCode='201120102'
export const underCode='1102201'
export const frond=(k,stage)=>{
  const {where,key,pair}=seams.find(x=>x.pair.includes(k))
  const first=k===pair[0]
  return faces[where]+'   '+(stage>=2?centre(key):first?signs(key.slice(0,3))+' · ·':'· · '+signs(key.slice(2)))+
    (stage>=3?'    '+faces.otBelow+' '+signs(joinCode.slice(first?0:3,first?4:7)):'')
}
export const gates={
  veil:c=>c.wears('knife')&&c.wears('key')&&c.has('salt')&&c.has('ink')&&c.time%12===3||
    c.done('moth:master')||c.done('moth:room')||c.done('dream:awake'),
  glass:c=>c.done('mirror:seventh')||c.done('mirror:whole')||c.done('mirror:citizen')||
    c.job==='glass'&&c.trait('sight')>=2&&c.tagged('glass').length>=2,
  sky:c=>c.done('singular:shift')||c.done('void:contact')||c.done('void:roads')||c.done('void:free')||
    c.done('words:flight')&&c.wears('wdQuill'),
  under:c=>c.done('after:raised')||c.done('deep:choir')||c.done('after:crew')||
    c.done('logic:citizen')&&c.wears('lgHeart')||c.trait('dig')>=3&&c.trait('sail')>=3&&c.time===0,
  clock:c=>c.done('loop:returned')&&c.done('loop:reunion')||c.done('study:changed')&&c.done('words:graduate')||
    c.wears('lpPunch')&&c.wears('stLens')&&c.time%6===0,
  bone:c=>c.done('marrow:whole')||c.done('marrow:concord')||c.done('reef:memory')&&c.tagged('bone').length>0,
  frost:c=>c.done('study:circulation')||c.done('path:master')&&c.trait('warmth')>=3&&c.time===6,
  red:c=>c.done('logic:designer')&&c.done('logic:champion')||c.done('study:double')&&c.trait('fire')>=4,
  still:c=>c.done('after:house')&&c.done('library:founder')||c.done('kin:kin')&&c.done('pack:ford')
}
const portals=Object.keys(gates)
const cicatrix=k=>centre(bits(portals.indexOf(k),3))
export function findDoor(c,add){
  const f=c.f,k=c.at
  if(!Object.hasOwn(gates,k)||!f.arrival[k]&&!gates[k](c))return
  const put=scribe(add,'· ∶ ·')
  put('enter',f.arrival[k]?'↦ '+faces[f.paused||'otRim']:'○  ◇  ○',()=>{
    const fresh=!f.arrival[k]
    f.arrival[k]=true
    f.back=k
    if(fresh&&f.entered)f.mouths[k]=f.p
    const place=f.entered?f.paused||'otRim':'otZero'
    enter(c,place)
    if(fresh)etch(c,cicatrix(k)+'  ⁝  '+faces[place])
  },cicatrix(k))
}
export function home(c,add){
  const f=c.f
  const put=scribe(add,'↩')
  put('exit','↩　│',()=>{
    f.paused=c.at;f.face=''
    c.move(f.back)
    c.log('│  '+cicatrix(f.back))
  },'↩ '+c.place(f.back).name)
  if(c.at==='otRim'&&(f.vaults.otVane||f.vaults.otCavity)){
    for(const [i,k] of Object.keys(f.arrival).filter(x=>x!==f.back).entries()){
      put('mouth'+k,'↩　'+cicatrix(k),()=>{
        f.paused=c.at;f.face='';f.back=k
        c.move(k);c.log(cicatrix(k))
      },'↩ '+c.place(k).name)
    }
  }
}
const inc=(q,a,b)=>q.map((n,i)=>mod(n+Number(i===a||i===b)))
export function zero(c,add){
  const f=c.f
  const put=scribe(add,'○ · △ · □')
  const rotate=(id,label,a,b)=>put(id,label,()=>{
    const pre=signs(f.roll)
    f.roll=inc(f.roll,a,b)
    etch(c,pre+'　'+label+'　'+signs(f.roll))
  },range(3).map(i=>i===a||i===b?'↻':'·').join(' '))
  rotate('first','↻ ↻ ·',0,1)
  rotate('last','· ↻ ↻',1,2)
  rotate('ends','↻ · ↻',0,2)
  put('clear','○○○',()=>{f.roll=[0,0,0];etch(c,'○○○')})
  const q=f.roll.join('')
  if(q==='121'||q==='212'||q==='222'&&c.trait('spirit')>=2){
    put('through','▷　'+signs(q)+'　◁',()=>{
      f.entered=true
      f.hand=q==='212'?-1:1
      f.band=q==='222'?2:0
      f.origin=q;f.p=q==='222'?40:0
      f.mouths[f.back]=f.p
      enter(c,'otRim')
      c.mark('margin','○ ∶ '+signs(q))
    })
  }
}
export const threshold=c=>join([
  '○ → △ → □ → ○',
  '◁  '+signs('121')+'  ▷',
  '▷  '+signs(c.f.roll)+'  ◁',
  c.trait('spirit')>=2?'·  □□□  ·':'',
  c.f.roll.join('')==='121'?'● ● ●':''
])
const symbols={'>':'▷','<':'◁','+':'↻','-':'↺','~':'⇄','^':'┇',v:'┋','*':'⊕','/':'▵','\\':'▿'}
const inverse={'>':'<','<':'>','+':'-','-':'+','~':'⇄','^':'v',v:'^','*':'*','/':'\\','\\':'/'}
const expansion=(c,k)=>['>','<','+','-'].includes(k)||k==='~'&&can(c,'pair')||
    (k==='^'||k==='v')&&can(c,'tooth')||k==='*'&&can(c,'cut')||['/','\\'].includes(k)&&can(c,'knee')
const foldText=text=>[...text].map(ch=>symbols[ch]||ch).join('')
function parse(c,text){
  let raw=''
  for(const ch of text){
    const alt=Object.keys(symbols).find(k=>symbols[k]===ch)
    raw+=ch==='‹'?'<':ch==='›'?'>':alt||ch
  }
  let n=0
  function group(depth){
    if(depth>3)throw new Error('(')
    let res=''
    while(n<raw.length&&raw[n]!==')'){
      const ch=raw[n++]
      if(ch===' '||ch===','||ch==='.') continue
      let next
      if(ch==='('){
        next=group(depth+1)
        if(raw[n++]!==')'||!next)throw new Error(')')
      }else{
        if(!expansion(c,ch))throw new Error(ch)
        next=ch
      }
      const begin=n
      while(n<raw.length&&raw[n]>='0'&&raw[n]<='9')n++
      const count=n===begin?1:Number(raw.slice(begin,n))
      if(count<1||count>81||res.length+next.length*count>243)throw new Error('243')
      res+=next.repeat(count)
    }
    return res
  }
  const route=group(0)
  if(!route||n!==raw.length)throw new Error('?')
  return route
}
export function enact(f,ch){
  if(ch==='+'||ch==='-')turn(f,ch==='+'?1:2)
  if(ch==='>'||ch==='<')cross(f,ch==='>'?1:-1)
  if(ch==='^'||ch==='v')cross(f,ch==='^'?3:-3)
  if(ch==='/'||ch==='\\')cross(f,ch==='/'?9:-9)
  if(ch==='~')f.hand*=-1
  if(ch==='*'){
    const a=mod(f.p+9*f.hand,N)
    ;[f.axis[f.p],f.axis[a]]=[f.axis[a],f.axis[f.p]]
  }
}
function perform(c,seq){
  const f=c.f
  saveRim(f)
  for(const ch of seq){enact(f,ch);advance(f)}
  const name=seq.length>22?foldText(seq.slice(0,10))+'…'+seq.length:foldText(seq)
  etch(c,name+'　'+compass(f)+'　'+fragment(f,5))
}
function routeOptions(c,add){
  const f=c.f
  const put=scribe(add,'⌁')
  const keys=Object.keys(symbols).filter(k=>expansion(c,k))
  put('draw','⌁　…',t=>{
    let seq
    if(!t){etch(c,'⌁ ○');return}
    try{seq=parse(c,t)}catch{etch(c,'×  '+keys.join(' ')+'   ( > + )3   ≤243');return}
    f.path=seq
    perform(c,seq)
  },keys.map(k=>k+' '+symbols[k]).join('　')+'　(>+)3 = >+>+>+',
  {label:'⌁　'+keys.join(' ')+'　(>+)3',initial:'',limit:160})
  if(f.path&&[...f.path].every(k=>expansion(c,k))){
    put('repeat','⌁　↻',()=>perform(c,f.path),foldText(f.path))
    put('opposite','⌁　↺',()=>perform(c,[...f.path].reverse().map(ch=>ch==='~'?'~':inverse[ch]).join('')),foldText(f.path)+' ↺')
  }
  if(f.undo.length)put('reverse','⟲　1',()=>{
    rollBack(f);etch(c,'⟲　'+compass(f)+'　'+fragment(f,5))
  })
}
function register(c,add){
  const f=c.f, put=scribe(add,'∷')
  if(f.cache.length<3)put('save','⊙　＋',()=>{
    f.cache.push([f.p,f.hand,f.axis.join('')])
    c.log('⊙　'+compass(f)+'　'+fragment(f,5))
  },'⊙　'+fragment(f))
  f.cache.forEach(([p,d,raw],i)=>{
    const saved={p,hand:d,axis:Array.from(raw,Number)}
    put('echo'+i,'⊙'+(i+1)+'　'+compass(saved),()=>{
      saveRim(f)
      Object.assign(f,saved)
      etch(c,'⊙ '+fragment(f))
    },fragment(saved))
    put('empty'+i,'×　⊙'+(i+1),()=>{
      f.cache.splice(i,1);c.log('⊙'+(i+1)+' → ·')
    },fragment(saved)+' → ·')
  })
}
const isCode=(f,code)=>view(f,code.length).join('')===code
export const seeDeep=(c,x)=>x.pair.some(k=>tier(c.f,k)||prior(c,k)||pressure(c,k)===2)
const lumen=(f)=>ids.filter(k=>tier(f,k)).map(k=>frond(k,tier(f,k)))
const opMap={'>':'›','<':'‹','+':'↻','-':'↺','~':'⇄','^':'▷▷▷',v:'◁◁◁','*':'⊕','/':'△ 9','\\':'▽ 9'}
export function rimView(c){
  const f=c.f
  const known=ids.filter(k=>f.boards[k])
  const tiny=ids.filter(k=>isCode(f,anchors[k].code))
  const details=signHere(c)
  const shade=sealed(f)
  if(f.face==='tide')return tideView(c)
  if(f.face==='full')return join(['⊞　'+compass(f),chart(f.axis,f.p),zoneMarks(f),...lumen(f)])
  if(f.face==='ledger'){
    const scars=Object.entries(f.knots).map(([k,p])=>faces[k]+'　│ '+bits(p,4).map(n=>'●▲■'[n]).join('')+(f.audio?' · '+p:''))
    return join([compass(f),...known.map(k=>centre(anchors[k].code)+'　'+anchors[k].sign+' '+(tier(f,k)?'◆'.repeat(tier(f,k)):'◇')+(tier(f,k)?'　'+frond(k,tier(f,k)):'')),scars.join('\n'),...f.traces])
  }
  const sites=ids.filter(k=>!tier(f,k)&&(!f.entered||can(c,'hiss')||k==='tooth'||k==='pair'||f.boards[k]||shade>=1))
  const leaks=seams.filter(s=>seeDeep(c,s)&&isCode(f,s.key)||f.knots[s.where]===f.p).map(s=>faces[s.where])
  for(const k of ['otBelow','otSpace','otNadir'])if(f.knots[k]===f.p)leaks.push(faces[k])
  return join([
    compass(f)+'　'+(f.mouths[f.back]===f.p?'│':''),
    fragment(f,can(c,'hiss')?17:9),proximity(f),
    sites.map(k=>centre(anchors[k].code)+'　'+anchors[k].sign).join('　·　'),
    [...tiny.map(k=>anchors[k].sign),...leaks].map(x=>'↓ '+x).join('   '),
    details,shade?zoneMarks(f):'',
    shade?['A low line throws a shadow into the distance. The far end passes under your feet.',
      'An opening in the surface has an opening on its own inner face.',
      'The space between two adjacent marks is very great. One of the marks is in motion.',
      'No single point is directly ahead. Everything you pass appears again, very small, behind the cut.',
      'A sheet of matter hanging from edge to edge. It has weight on both faces.',
      'The furthest filaments curve toward the surface of your eye.'][mod(f.p+shade-1,6)]:''
  ])
}
export function rimActions(c,add,descend){
  const f=c.f
  const put=scribe(add,'◁　▷')
  if(f.face){
    put('close','×　'+(f.face==='full'?'⊞':f.face==='tide'?'⋈':'∷'),()=>{f.face='';c.log(fragment(f))})
    if(f.face==='full'){register(c,add);routeOptions(c,add)}
    if(f.face==='tide')tides(c,add)
    return
  }
  for(const [id,k] of [['prev','<'],['turn','+'],['next','>'],['down','-']]){
    put(id,opMap[k],()=>perform(c,k),k)
  }
  const step=scribe(add,'∶')
  for(const [id,k] of [['reverseHand','~'],['skip','^'],['unskip','v'],['trade','*'],['long','/'],['short','\\']]){
    if(expansion(c,k))step(id,opMap[k],()=>perform(c,k),k)
  }
  const deep=scribe(add,'↓')
  for(const k of ids)if(isCode(f,anchors[k].code)){
    const a=anchors[k]
    deep('into'+k,'↓　'+a.sign,()=>descend(k),centre(a.code))
  }
  for(const s of seams)if((isCode(f,s.key)&&seeDeep(c,s)||f.knots[s.where]===f.p)){
    deep('into'+s.where,'↓　'+faces[s.where],()=>descend(s.where),centre(s.key))
  }
  if(isCode(f,joinCode)&&Object.keys(f.vaults).length||f.knots.otBelow===f.p||resonances(f)===3)deep('under','↓　⊗',()=>descend('otBelow'))
  if(isCode(f,wideCode)&&f.vaults.otBelow||f.knots.otSpace===f.p)deep('arc','↓　≀',()=>descend('otSpace'))
  if(isCode(f,underCode)&&f.hand<0&&f.vaults.otSpace||f.knots.otNadir===f.p)deep('null','↓　·',()=>descend('otNadir'))
  if(can(c,'cut')||sealed(f)>=2)step('full','⊞　9 × 9',()=>{f.face='full';c.log('⊞')})
  if(f.traces.length>1)step('ledger','∷　…',()=>{f.face='ledger';c.log('∷')})
  if(f.school||sealed(f)||signHere(c))scribe(add,'⋈')('drift','⋈　…',()=>{f.face='tide';c.log('⋈')})
  hear(c,add)
  if(sealed(f)||f.undo.length>=4||pressure(c,'tooth'))routeOptions(c,add)
  else if(f.undo.length)step('reverse','⟲　1',()=>{rollBack(f);etch(c,'⟲　'+fragment(f,5))})
}
