import {id,word,weaves,fibres,row,pager,picks,study,hand} from './book.mjs'
// One uncut order has an eight-ended warp repeat. The four lift words are
// eight-bit masks. A custom treadling repeats until the chosen length is full.
const settings={
  plain:['Plain tabby',[85,170,85,170],'1234'],
  twill:['2/2 twill',[51,102,204,153],'1234'],
  basket:['Basket',[51,51,204,204],'1234'],
  satin:['Four-end satin face',[238,221,187,119],'1234'],
  point:['Herringbone',[51,150,204,105],'1234'],
  rib:['Cross rib',[85,85,170,170],'1234']
}
const houseRows=Object.entries(settings).map(([key,[,lifts,order]])=>[key,[...order].map(n=>lifts[n-1])])
function sameRepeat(rows,pattern) {
  return pattern.some((_,start)=>{
    for(let i=0;i<rows.length*pattern.length;i++)
      if(rows[i%rows.length]!==pattern[(start+i)%pattern.length])return false
    return true
  })
}
export function setup() {
  return {
    loom:'',draft:'plain',lifts:[85,170,85,170],order:'1234',tie:0,warp:'',weft:'',
    spoolPage:0,storePage:0,draftBook:[],rolls:[],roll:-1,next:0,rollMenu:'',
    lengths:0,woven:[],contrastPage:0
  }
}
function longest(bits) {
  if(bits.every(b=>b===bits[0]))return Infinity
  let n=1,best=1
  for(let i=1;i<2*bits.length;i++) {
    n=bits[i%bits.length]===bits[(i-1)%bits.length]?n+1:1
    best=Math.max(best,n)
  }
  return best
}
function draft(f) {
  if(!f.order)return {block:'Choose at least two treadles.',picture:'Empty chain.',kind:'fancy'}
  const rows=[...f.order].map(n=>f.lifts[n-1])
  // Read the actual cloth. Recalling a house draft, renumbering bars or
  // doubling the repeat changes neither its weave nor its authorship.
  const house=houseRows.find(([,pattern])=>sameRepeat(rows,pattern))?.[0]
  const mat=rows.map(mask=>Array.from({length:8},(_,x)=>(mask>>x)&1))
  const columns=Array.from({length:8},(_,j)=>mat.map(r=>r[j]))
  const a=Math.max(...mat.map(longest)),b=Math.max(...columns.map(longest))
  const block=!isFinite(a)?'A whole pick floats free. Change a lift.':!isFinite(b)?'A warp end never binds. Change the treadling or tie.':''
  const peak=Math.max(a,b)
  const face=mat.flat().filter(Boolean).length/mat.flat().length
  let kind='fancy'
  if(peak===1)kind='plain'
  else if(peak===2&&a===2&&[0,1].some(start=>rows.every((m,i)=>i%2!==start||m===rows[(i+1)%rows.length])))kind='basket'
  else if(peak===2&&rows.every((m,i)=>m!==rows[(i+1)%rows.length])&&house!=='point')kind='twill'
  else if(peak>=3&&(face>=0.70||face<=0.30))kind='satin'
  return {block,peak,kind,face,house,picture:mat.map(r=>r.map(i=>i?'■':'·').join('')).join(' / ')}
}
function fibresFor(c,key) {
  const tags=c.item(key).tags
  return Object.keys(fibres).find(k=>tags.includes(k))||'linen'
}
const ribbon=(c,k)=>k&&c.items[k]?c.item(k).name:'—'
function bill(c) {
  const f=c.f,cost={}
  if(f.warp)cost[f.warp]=2
  if(f.weft)cost[f.weft]=(cost[f.weft]||0)+2
  if(f.warp&&c.item(f.warp).tags.includes('weft'))cost.clothSize=1
  return cost
}
export const current=f=>f.rolls.find(x=>x.serial===f.roll)
export const clothLabel=r=>'No. '+r.serial+' · '+r.warp+(r.warp!==r.weft?'/'+r.weft:'')+' '+r.weave+' · '+r.ground+(r.stripe!=='natural'&&r.stripe!==r.ground?'/'+r.stripe:'')+' '+r.motif
export const free=r=>r.grid.split('.').length-1
export const details=r=>clothLabel(r)+' · '+free(r)+'/'+r.grid.length+' squares'+(r.fast?' · fast dye':'')+(r.grain?' · sized':'')
export function takeRoll(f,r){
  f.rolls=f.rolls.filter(x=>x.serial!==r.serial)
  if(f.roll===r.serial)f.roll=f.rolls.at(-1)?.serial??-1
}
export function makeRoll(f,config={}) {
  const r={warp:'linen',weft:'linen',width:6,height:6,ground:'natural',stripe:'natural',motif:'solid',weave:'plain',quality:0,
    fast:false,grain:false,serial:++f.next,...config}
  r.grid='.'.repeat(r.width*r.height)
  f.roll=r.serial
  f.rolls.push(r)
  return r
}
function ready(c,d) {
  if(!c.f.warp||!c.f.weft)return 'Choose two yarns on the frame.'
  if(d.block)return d.block
  if(d.peak>4&&hand(c)<5&&study(c)<4)return 'Over four floats needs Craft and focus 5 or Lore and sight 4.'
  return ''
}
function rank(c,d) {
  const f=c.f
  if(!f.warp||!f.weft||d.block)return 0
  let q=0
  if(c.item(f.warp).tags.includes('warp')||c.item(f.warp).tags.includes('ply'))q++
  if((c.item(f.weft).tags.includes('weft')||c.item(f.weft).tags.includes('ply'))&&d.peak<=3)q++
  if(!d.house&&study(c)>=3&&d.peak<=4)q++
  return Math.min(2,q)
}
function cutOff(c,bulk) {
  const f=c.f,d=draft(f),warp=fibresFor(c,f.warp),weft=fibresFor(c,f.weft)
  const quality=rank(c,d)
  f.lengths++
  if(!f.woven.includes(d.kind))f.woven.push(d.kind)
  if(bulk) {
    const key=id(word(warp)+word(d.kind))
    c.give(key)
    c.log('The cloth goes straight round a board while still under tension. You write '+c.item(key).name+' on the end. A merchant’s length carries no private finish.')
  } else {
    const r=makeRoll(f,{warp,weft,weave:d.kind,quality,draw:f.lifts.join('.')+'/'+f.order,face:Math.round(100*d.face)})
    c.log('The last three picks go in close together. You cut a little way beyond them and knot the loose ends. '+details(r)+'. Weaving quality +'+quality+'. It is on the table at the dyehouse and the cutting room.')
  }
  if(!d.house&&quality===2)c.mark('design','Bound every end in a hand-set draft')
  if(f.woven.length>=5)c.mark('weaver','Wove the five cloth structures')
  c.xp('craft',2);if(!d.house)c.xp('lore',2)
}
function threads(c,add) {
  const f=c.f,side=f.loom,act=row(add,side==='warp'?'Along the length':'Across the width')
  const held=c.tagged('yarn').filter(k=>!c.item(k).slot)
  const p=picks(held,f.spoolPage)
  p.entries.forEach(k=>{
    const it=c.item(k)
    const hint=side==='warp'&&it.tags.includes('weft')?'Requires a pot of starch.':it.tags.includes('ply')||it.tags.includes(side)?'Well suited to this direction.':'Firm handle, less cover.'
    act(side+k,'Set '+it.name.toLowerCase(),'Have '+c.count(k)+'. '+hint,()=>{
      f[side]=k;f.loom=''
      c.log('A small sample of '+it.name.toLowerCase()+' goes on the '+side+' peg. The yarn stays in your pack until you weave.')
    },c.count(k)<2?'Need two skeins.':'',0)
  })
  pager(c,act,'spoolPage',p)
}
function editor(c,add) {
  const f=c.f,act=row(add,'Drawdown')
  if(f.loom==='patterns') {
    for(const [k,[label,lifts,order]] of Object.entries(settings))act('draft'+k,label,'Set lifts and treadles together.',()=>{
      f.lifts=[...lifts];f.order=order;f.draft=k;f.loom=''
      c.log('Every peg comes out. You work down from the first row of the '+label.toLowerCase()+' drawing.')
    },'',0)
    return
  }
  if(f.loom==='chain') {
    for(let i=1;i<=4;i++)act('press'+i,'Append treadle '+i,'A pick of '+f.lifts[i-1].toString(2).padStart(8,'0').split('').reverse().join('')+'.',()=>{
      f.order+=i;f.draft='custom'
      c.log('Pick '+f.order.length+' raises the threads tied to bar '+i+'.')
    },f.order.length===8?'Eight picks full.':'',0)
    if(f.order) {
      act('shorten','Remove the last pick','',()=>{f.order=f.order.slice(0,-1);f.draft='custom';c.log('The last peg slips free.')},'',0)
      act('empty','Clear the chain','Keep the lifts in place.',()=>{f.order='';f.draft='custom';c.log('You draw out the length of bare chain.')},'',0)
    }
    return
  }
  if(f.tie) {
    for(let n=0;n<8;n++) {
      const on=f.lifts[f.tie-1]&(1<<n)
      act('end'+n,(on?'Lower':'Lift')+' end '+(n+1),'On treadle '+f.tie+'.',()=>{
        f.lifts[f.tie-1]^=1<<n;f.draft='custom'
        c.log('You move one loop of string across the bar.')
      },'',0)
    }
    row(add,'Draft')('tieback','Choose another bar','',()=>{f.tie=0;c.log('You test the bar with your foot.')},'',0)
    return
  }
  f.lifts.forEach((n,i)=>act('tie'+i,'Tie treadle '+(i+1),n.toString(2).padStart(8,'0').split('').reverse().join('')+' · 1 raises an end.',()=>{
    f.tie=i+1
    c.log('The eight ends are numbered left to right. Every pick on this treadle will change together.')
  },'',0))
  act('chain','Change the treadling','Build a repeat up to eight rows deep.',()=>{
    f.loom='chain';c.log('Each step on the chain is one pass of the shuttle.')
  },'',0)
  const library=row(add,'Draft book')
  library('record','Copy this draft','Keep three drafts. A fourth replaces the oldest.',()=>{
    f.draftBook.push({lifts:[...f.lifts],order:f.order,kind:draft(f).kind})
    if(f.draftBook.length>3)f.draftBook.shift()
    c.log('You put a small pencil cross for every lifted end.')
  },draft(f).block,0)
  f.draftBook.forEach(({order,lifts,kind},i)=>library('recall'+i,'Recall draft '+(i+1),kind+' · '+order,()=>{
    f.order=order;f.lifts=[...lifts];f.draft='custom'
    c.log('The old pencil marks are still legible.')
  },'',0))
}
function frame(c,add) {
  const f=c.f,d=draft(f)
  const main=row(add,'Loom frame')
  if(f.loom) {
    main('frame','Return to the frame','Keep the current set-up.',()=>{f.loom='';f.tie=0;c.log('You pull a length of scrap through to check the tie.')},'',0)
    if(['warp','weft'].includes(f.loom))threads(c,add)
    else editor(c,add)
    return
  }
  for(const [k,name,hint] of [
    ['warp','Choose warp','Two hard skeins, two-ply or sized soft yarns.'],
    ['weft','Choose weft','Two skeins, ideally soft or two-ply.'],
    ['patterns','Use a house draft','Plain, basket, satin, twill, herringbone or rib.'],
    ['ties','Draw your own draft','Edit lifts, treadling and the draft book.']
  ])main(k,name,hint,()=>{
    f.loom=k;f.spoolPage=0
    c.log(k==='ties'?'Each of four bars lifts a set of threads. Every thread must go both up and down in the repeat. The longest stretch without a change is the float. Shorter floats resist snags.':hint)
  },['warp','weft'].includes(k)&&!c.tagged('yarn').length?'Spin some yarn at the Wool Room first.':'',0)
  const works=row(add,'Weaving')
  for(const bulk of [false,true])works(bulk?'bolt':'weave',bulk?'Bind a trade bolt':'Weave for the cutting room',bulk?'Use the warp fibre for the grade. A tagged trade length.':'A 6 by 6 length. Weaving quality +'+rank(c,d)+'. Selects this roll for cutting and dyeing.',()=>cutOff(c,bulk),ready(c,d),hand(c)>=5?2:3,bill(c))
  if(c.has('clothHempBasket')||c.has('clothCanvas'))works('canvas','Oil a length of hemp canvas','Create proofed sailcloth.',()=>{
    c.give('clothCanvas');c.xp('craft',2)
    c.log('The cloth drinks the first coat. On the third, the brush begins to slide. You leave the canvas hanging clear of the stove.')
  },'',2,{clothHempBasket:1,oil:1})
}
const importable=c=>[...new Set(['cloth',...c.tagged('bolt'),...c.tagged('cloth')])].filter(k=>c.has(k)&&!c.item(k).slot&&!c.item(k).tags.some(tag=>['furnishing','tailored'].includes(tag)))
export function rolls(c,add) {
  const f=c.f,a=row(add,'Cloth rack'),r=current(f)
  if(!f.rollMenu) {
    if(f.rolls.length)a('rack','Select a roll','Bring a stored length to the bench.',()=>{
      f.rollMenu='rack';f.storePage=0;c.log('You put a clean board across the trestles.')
    },'',0)
    if(importable(c).length)a('unroll','Open cloth from your pack','Trade cloth gives a 4 by 4 square. Whole bolts give 6 by 6.',()=>{
      f.rollMenu='unroll';f.storePage=0;c.log('The cutter takes the pins out of her mouth.')
    },'',0)
    if(r&&c.at==='clothCut'&&!f.cut) {
      a('scraps','Clear this roll for cuttings','Discard the remainder. Every four squares yield one bundle, minimum one.',()=>{
        const n=Math.max(1,Math.floor(free(r)/4))
        takeRoll(f,r);c.give('clothRag',n)
        c.log('The cutting mat is clear. You bundle the patches by size and recover '+n+' lots of cuttings.')
      })
    }
    return false
  }
  a('closerack','Close the rack','',()=>{f.rollMenu='';c.log('You fold back the dust cover.')},'',0)
  const known=f.rollMenu==='rack'
  const p=picks(known?f.rolls:importable(c),f.storePage,5)
  if(known)for(const x of p.entries) {
    a('roll'+x.serial,'Take roll '+x.serial,details(x),()=>{
      f.roll=x.serial;f.rollMenu=''
      c.log('You ease the cloth out on the board. '+details(x)+'.')
    },'',0)
  } else for(const k of p.entries) {
    const it=c.item(k),width=it.tags.includes('bolt')&&k!=='cloth'?6:4
    const material=fibresFor(c,k),weave=Object.keys(weaves).find(w=>it.tags.includes(w))||'plain'
    a('open'+k,'Open '+it.name.toLowerCase(),width+' × '+width+' · '+material+' '+weave,()=>{
      const x=makeRoll(f,{width,height:width,warp:material,weft:material,weave,grain:k==='clothCanvas',quality:Number(width===6)})
      f.rollMenu=''
      c.log('The ruler comes up square against the selvedge. '+details(x)+'. This is now the active length.')
    },'',0,{[k]:1})
  }
  pager(c,a,'storePage',p)
  return true
}
export function loom(c,add){if(c.at==='clothLoom')frame(c,add)}
export function loomScene(c) {
  const f=c.f
  if(c.at!=='clothLoom')return
  const d=draft(f)
  return 'Warp — '+ribbon(c,f.warp)+' · weft — '+ribbon(c,f.weft)+'. Two skeins each.\n\n'+
    'Treadles '+(f.order||'empty')+' · '+d.kind+(d.block?' · '+d.block:' · '+(d.house?'house draft':'hand-set draft')+' · longest float '+d.peak+' · warp covers '+Math.round(d.face*100)+'%')+'.\n\n'+
    d.picture+'\n\n■ warp up · · weft up. '+(f.tie?'Editing bar '+f.tie+'.':'Each group shows one pick, left to right.')
}

