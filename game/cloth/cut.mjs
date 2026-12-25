import {book,groups,edges,word,extra,describe,brief,row,hand,own} from './book.mjs'
import {current,details,free,rolls,takeRoll} from './loom.mjs'
import {subcontract} from './stairs.mjs'

const fits={
  easy:'Generous seams. Fits almost anyone.',
  close:'Take in each side. Speed +1 from grade 2.',
  loose:'Deep gussets. Haul +1 from grade 2.',
  stage:'Reset the shoulder line. Speech +1 from grade 2.',
  lined:'Turn the lining by hand. Warmth +1 from grade 2.'
}
const special={
  Blanket:'wool',Coverlet:'cotton',Bolster:'cotton',Sheet:'linen',Curtain:'linen',
  Kilim:'wool',Rush:'linen',Drape:'silk',Panel:'wool',Cloth:'linen'
}
const names='ABCDEF'
const at=(i,w)=>names[i%w]+(Math.floor(i/w)+1)
const slots=(w,h)=>w+'×'+h
const list=cuts=>cuts.map(s=>slots(...s)).join(' + ')
const area=cuts=>cuts.reduce((n,[a,b])=>n+a*b,0)

function fit(r,s,w,h,i) {
  if(i%r.width+w>r.width||Math.floor(i/r.width)+h>r.height)return false
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(s[i+y*r.width+x]!=='.')return false
  return true
}
function options(r,s,[a,b],turn) {
  const items=[]
  const w=turn?b:a,h=turn?a:b
  for(let i=0;i<s.length;i++)if(fit(r,s,w,h,i))items.push({w,h,i,turn})
  return items
}
function put(r,s,p,char) {
  const grid=[...s]
  for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++)grid[p.i+y*r.width+x]=char
  return grid.join('')
}
function preview(r,stack) {
  return stack.reduce((s,p,i)=>put(r,s,p,String(i+1)),r.grid)
}
// Search only when the player actually asks the cutter to place the chalk.
// Prefer grain, fewer rotated pieces, then the upper-left corner. A failed
// search never consumes a square. The work is capped even on torn remnants.
function lay(r,cut) {
  const needed=book[cut.k].cuts.slice(cut.stack.length)
  let remaining=2800
  const seen=new Set()
  function solve(grid,depth,budget) {
    if(depth===needed.length)return []
    if(--remaining<0)return null
    const key=depth+' '+budget+' '+grid
    if(seen.has(key))return null
    seen.add(key)
    const size=needed[depth]
    for(const turn of (budget>0&&size[0]!==size[1]?[false,true]:[false])) {
      for(const p of options(r,grid,size,turn)) {
        const rest=solve(put(r,grid,p,'#'),depth+1,budget-Number(turn))
        if(rest)return [p,...rest]
        if(remaining<0)return null
      }
    }
    return null
  }
  const start=preview(r,cut.stack)
  for(let i=0;i<=needed.length;i++) {
    remaining=2800
    const out=solve(start,0,i)
    if(out)return out
  }
  return null
}
function diagram(r,s) {
  return s.match(new RegExp('.{1,'+r.width+'}','g')).map((line,i)=>(i+1)+' '+line.replaceAll('.','·')).join(' / ')
}
const currentCut=f=>f.rolls.find(r=>r.serial===f.cut?.serial)
function wrongRoll(r,k) {
  if(!r)return 'Open a length first.'
  const n=area(book[k].cuts)
  if(free(r)<n)return 'Need '+n+' free squares.'
  if(special[k]&&![r.warp,r.weft].includes(special[k]))return 'Use a '+special[k]+' warp or weft.'
  if(book[k].cuts.some(([w,h])=>w>r.width||h>r.height))return 'Needs a wider or longer roll.'
  return ''
}
// Reuse the chalk, never the old grade or finishes on the source roll. Try
// translating the whole old diagram before searching for room piece by piece.
function translate(r,recipe) {
  if(!recipe.pins||recipe.pins.length!==book[recipe.k].cuts.length)return null
  const left=Math.min(...recipe.pins.map(p=>p.x)),top=Math.min(...recipe.pins.map(p=>p.y))
  for(let i=0;i<r.grid.length;i++) {
    const stack=[]
    let grid=r.grid
    for(const pin of recipe.pins) {
      const x=i%r.width+pin.x-left,y=Math.floor(i/r.width)+pin.y-top
      if(x+pin.w>r.width||y+pin.h>r.height)break
      const p={w:pin.w,h:pin.h,i:r.width*y+x,turn:pin.turn}
      if(!fit(r,grid,p.w,p.h,p.i))break
      stack.push(p)
      grid=put(r,grid,p,'#')
    }
    if(stack.length===recipe.pins.length)return stack
  }
  return null
}
function copyCut(c,add,r) {
  const f=c.f
  if(!f.recipes.length||!r||f.group)return false
  const act=row(add,'Cutting ledger')
  const old=f.recipes
  if(f.repeats) {
    act('leaveledger','Close the ledger','Choose a different pattern.',()=>{
      f.repeats=0
      c.log('You fold the cover back over the diagrams.')
    },'',0)
    if(old.length>6)act('morecuts','Turn the page','Six designs on a page.',()=>{
      f.repeats=f.repeats===1?2:1
      c.log('You smooth the fold with the edge of a ruler.')
    },'',0)
  } else if(old.length>1)act('choosecopy','Choose a previous cut','Reuse any of the last twelve cuts on this roll.',()=>{
    f.repeats=1
    c.log('The old measurements and trim notes are still here. The current fabric determines colour and grade.')
  },'',0)
  for(const rec of (f.repeats?old.slice((f.repeats-1)*6,f.repeats*6):old.slice(0,1))) {
    act('repeat'+rec.k,'Mark another '+book[rec.k].name.toLowerCase(),rec.fit+' fit · '+edges[rec.edge][0]+'. Reuse the layout or refit to this length. Review before sewing.',()=>{
      const x={k:rec.k,serial:r.serial,stack:[],turn:false,fit:rec.fit,edge:rec.edge,step:'',places:0}
      const same=translate(r,rec),stack=same||lay(r,x)
      if(!stack) {c.log('The cutter cannot fit the old paper to this piece. Try another length or place the panels by hand. Nothing has been cut.');return}
      x.stack=stack;f.cut=x;f.repeats=0
      c.log((same?'The original chalk plan fits.':'The cutter has rearranged the pieces to suit the new cloth.')+' Check the grade and cost before putting the shears in.')
    },wrongRoll(r,rec.k),0)
  }
  return !!f.repeats
}
function openCategory(c,add,r) {
  const f=c.f
  if(!f.group) {
    for(const [k,label] of Object.entries(groups))row(add,'Patterns')('group'+k,label,'Inspect cuts and select a pattern.',()=>{
      f.group=k;c.log('The stiff paper includes a narrow allowance for turning in each edge.')
    },'',0)
    return
  }
  const choose=row(add,groups[f.group])
  for(const [k,p] of Object.entries(book))if(p.group===f.group) {
    const reason=wrongRoll(r,k)
    choose('cut'+k,p.name,list(p.cuts)+' · '+p.style+(p.slot?' · '+describe(p.traits):' · furnishing'),()=>{
      f.cut={k,serial:r.serial,stack:[],turn:false,fit:'easy',edge:'plain',step:'',places:0}
      f.group=''
      c.log('The '+p.name.toLowerCase()+' requires '+list(p.cuts)+'. Lay chalk by hand or ask the cutter to fit the pieces. You can change every choice before the final cut.')
    },reason,0)
  }
  choose('patterns','Browse another category','Keep the active cloth.',()=>{f.group='';c.log('You hang the patterns back on their nails.')},'',0)
}
function marking(c,add,x,r) {
  const act=row(add,'Layout'),p=book[x.k],index=x.stack.length,part=p.cuts[index]
  if(part) {
    act('lay','Lay the remaining pieces','Search for a fit, preferring the lengthwise grain.',()=>{
      const out=lay(r,x)
      if(out) {
        x.stack.push(...out)
        x.step='';x.turn=false;x.places=0
        c.log('Chalk marks — '+out.map(({i,w,h})=>at(i,r.width)+' '+slots(w,h)).join(', ')+'. Check the cut before putting the shears in.')
      } else c.log('The cutter cannot find room. Try placing the first piece by hand, undo an earlier mark or take another length. No squares were cut.')
    },'',0)
    const spots=options(r,preview(r,x.stack),part,x.turn)
    if(part[0]!==part[1])act('rotate',x.turn?'Use the straight grain':'Turn the next piece','Crosswise cuts cost one grade unless sized or felt.',()=>{
      x.turn=!x.turn;x.places=0
      c.log(x.turn?'You turn the paper across the width.':'You set the long arrow parallel to the selvedge.')
    },'',0)
    const page=Math.min(x.places,Math.max(0,Math.ceil(spots.length/6)-1)),putAt=row(add,'Mark piece '+(index+1))
    for(const spot of spots.slice(6*page,6*page+6))putAt('pin'+spot.i,'Pin at '+at(spot.i,r.width),slots(spot.w,spot.h)+' · upper left corner.',()=>{
      x.stack.push(spot);x.turn=false;x.places=0
      c.log('You run a blade of chalk round the edge of piece '+(index+1)+'.')
    },'',0)
    if(spots.length>6)putAt('morepins','Next positions','Cycle through '+spots.length+' possibilities.',()=>{
      x.places=(page+1)%Math.ceil(spots.length/6)
      c.log('You shift the pattern down the board.')
    },'',0)
  }
  if(index)act('unpin','Unpin the last piece','Move it to another part of the length.',()=>{
    x.stack.pop();x.turn=false;x.places=0
    c.log('You rub out a line with your thumb.')
  },'',0)
}
function quality(c,r,x) {
  let score=1+Number(c.f.tradeEnd==='drawer')+r.quality+Number(r.fast)+Number(hand(c)>=4)+Number(c.f.shop?.trained!=null)
  if(x.stack.some(p=>p.turn)&&r.weave!=='felt'&&!r.grain)score--
  return Math.min(4,Math.max(1,score))
}
function makeRecord(c,r,x) {
  const {warp,weft,weave,ground,stripe,motif,fast,serial}=r
  return {k:x.k,number:c.f.number+1,hand:true,warp,weft,weave,ground,stripe,motif,fast,
    edge:x.edge,fit:x.fit,grade:quality(c,r,x),origin:serial,grain:!x.stack.some(p=>p.turn)}
}
function finish(c,x,r,send=false) {
  const f=c.f,p=book[x.k],record=makeRecord(c,r,x)
  if(f.housing==='guild')c.give('clothTape')
  f.number++
  if(f.shop)f.shop.trained=null
  r.grid=preview(r,x.stack).replace(/[0-9]/g,'#')
  if(!free(r))takeRoll(f,r)
  const previous=f.recipes.findIndex(n=>n.k===x.k)
  if(previous>=0)f.recipes.splice(previous,1)
  const pins=x.stack.map(({w,h,i,turn})=>({w,h,turn,x:i%r.width,y:Math.floor(i/r.width)}))
  f.recipes.unshift({...record,pins})
  if(f.recipes.length>12)f.recipes.pop()
  if(send) {
    f.cut=null;f.group='';f.rollMenu=''
    return record
  }
  if(f.shop)record.mark=f.shop.mark
  own(c,record)
  if(!f.sewn.includes(x.k))f.sewn.push(x.k)
  if(!f.collections.includes(p.style))f.collections.push(p.style)
  if(f.collections.length===7)c.mark('cuts','Cut all seven regional styles')
  if(f.number===1)c.mark('needle','Finished a first piece in Brackenford')
  if(record.grade===4)c.mark('master','Made a fourth-grade piece')
  f.cut=null;f.group='';f.rollMenu=''
  c.xp('craft',2)
  c.log('The first cut is the longest. You work the curves in short bites, close the last seam and press it open under a hot iron. '+brief(record)+'. '+
    (free(r)?free(r)+' squares remain on roll '+r.serial+'.':'You have used the entire length.')+
    (p.slot?' Equip in Character. The newest of the same cut is worn first.':' Hang it in the show flat or take it on the road.'))
}
function join(c,add,x,r) {
  const act=row(add,'Finishing'),p=book[x.k],f=c.f
  if(x.step==='edge') {
    for(const [k,[title,cost,bonus]] of Object.entries(edges)) {
      const need=Object.entries(cost).map(([i,n])=>n+' '+c.item(i).name.toLowerCase()).join(', ')
      row(add,'Edges')('edge'+k,title,(p.slot?describe(bonus):'')+(need?' · '+need+' at cutting.':'No extra material.'),()=>{
        x.edge=k;x.step=''
        c.log('You pin a sample along one edge. '+title+'.')
      },'',0)
    }
    return
  }
  if(x.step==='fit') {
    for(const k in fits)act('fit'+k,word(k)+' fit',fits[k]+({lined:' Spend one batting.',loose:' Spend one cutting.',stage:' Spend one tape.'}[k]||''),()=>{
      x.fit=k;x.step=''
      c.log('You mark the '+k+' fit in the margin.')
    },'',0)
    return
  }
  if(p.slot)act('fit','Change the fit','Fitting bonuses apply from grade two.',()=>{
    x.step='fit';c.log('The cutter holds the tape up to your shoulder. You tell her how much room to leave.')
  },'',0)
  act('edge','Choose the edges','Choose trim, padding or weatherproofing.',()=>{
    x.step='edge';c.log('The trimmings are laid out on a black board.')
  },'',0)
  const cost={...edges[x.edge][1]},lining={lined:'clothWadding',loose:'clothRag',stage:'clothTape'}[x.fit]
  if(lining)cost[lining]=(cost[lining]||0)+1
  if(x.k==='Bolster'||x.k==='Quilt')cost.clothWadding=(cost.clothWadding||0)+1
  const q=quality(c,r,x)
  const confirm=makeRecord(c,r,x)
  const wear=p.slot?describe(extra(confirm)):''
  act('sew','Cut and sew '+p.name.toLowerCase(),'Grade '+q+'. '+(wear?'Additional benefits — '+wear+'. ':'')+'Use '+area(p.cuts)+' squares.',()=>finish(c,x,r),'',Math.max(1,Math.ceil(area(p.cuts)/9)-Number(c.wears('clothShears'))-Number(!!f.cushion)),cost)
  subcontract(c,add,x,q,cost,()=>finish(c,x,r,true))
}
export function cut(c,add) {
  if(c.at!=='clothCut')return
  const f=c.f,x=f.cut,r=x?currentCut(f):current(f)
  if(!x) {
    if(rolls(c,add))return
    if(copyCut(c,add,r))return
    if(!f.rollMenu)openCategory(c,add,r)
    return
  }
  row(add,'Cutting table')('cancel','Lift the whole pattern','Cancel without cutting or losing materials.',()=>{
    f.cut=null
    c.log('You brush out the chalk. The cloth is untouched.')
  },'',0)
  if(!r)return
  if(!x.step)marking(c,add,x,r)
  if(x.stack.length===book[x.k].cuts.length)join(c,add,x,r)
}
export function cutScene(c) {
  if(c.at!=='clothCut')return
  const f=c.f,x=f.cut,r=x?currentCut(f):current(f)
  if(!r)return 'Open cloth from your pack or weave your own length. Market cloth measures 4 × 4. Bolts and handwoven rolls measure 6 × 6.'
  const grid=x?preview(r,x.stack):r.grid
  return details(r)+'. '+f.rolls.length+' rolls on the rack.\n\nColumns '+names.slice(0,r.width)+' · rows from top · # already cut.\n\n'+diagram(r,grid)+
    (x?'\n\n'+book[x.k].name+' · '+x.stack.length+'/'+book[x.k].cuts.length+' marked · '+x.fit+' · '+edges[x.edge][0]+'. '+(x.stack.some(p=>p.turn)&&!r.grain&&r.weave!=='felt'?'Cross grain costs one grade.':''):'')
}
