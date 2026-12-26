// One pocket kit. The first frame in pack is the active one. Box entries
// are paid, interchangeable individual parts. Plans never own the stock.
import {sample,supplies,numbers,finishes,sizes,fitted,basket,rawBill,allowance,goods,keyOf,stow,draw,quote} from './stock.mjs'
import {design,plans,prove,details,slots,families,forms,heads,title,titlePart,formName,strokes,names,wheel,table,badge,target} from './model.mjs'
export const benchInit=()=>({page:'desk',rig:null,pack:[],box:{},saved:[],part:0,pick:null,index:0,undo:null,display:0,method:0,cut:0})
export function open(c,page,text){
  c.f.page=page;c.f.index=0;c.log(text||"You open the next drawing.")
}
export const pages=(list,f,n=6)=>{
  const total=Math.max(1,Math.ceil(list.length/n)),i=(f.index||0)%total
  return {list:list.slice(i*n,i*n+n),total,i}
}
export function turns(c,add,p,group='More'){
  if(p.total>1)add('cycle','Next page · '+(p.i+1)+'/'+p.total,{hours:0,group},()=>{
    c.f.index=(p.i+1)%p.total;c.log('Page '+(c.f.index+1)+' of '+p.total+'.')
  })
}
export function active(f){return f.pack[0]}
// The three pin holes belong to the finished drive. Re-pin only the
// machine in hand. Its drawing and any earlier delivery stay as they were.
export function adjust(c,add,accept){
  const rig=active(c.f)
  strokes.forEach((name,stroke)=>{
    if(stroke===rig.stroke)return
    const next={...rig,stroke},m=prove(next)
    if(!m.beats||accept&&!accept(m))return
    const hint=wheel(m)+' · pull '+m.pull+' · sound '+m.sound+(accept?' · Fits this order.':'')
    add('adjust'+stroke,'Pin the machine to '+name+' stroke',{group:'Machine in hand',hours:0,hint},()=>{
      c.f.pack[0]=next
      c.log('You turn the handle to dead centre and slip the pin into the '+name+' hole. '+title(next)+' · '+table(m)+'.')
    })
  })
}
export function dismantle(f,rig){
  for(const p of rig.parts)if(p)stow(f,p)
}
export function inventory(f,rig){
  const {bin,left,bill}=quote(f,rig.parts)
  return {bin,bill,pieces:rig.parts.filter(Boolean).length-left.length}
}
function commit(c,rig){
  c.f.undo=c.f.rig;c.f.rig=rig
}
const copy=p=>structuredClone(p)
const partAt=(f,p)=>({...f.rig,parts:f.rig.parts.map((x,i)=>i===f.part?p:x)})
const namesOf=r=>r.parts.map((p,i)=>p?slots[i]+': '+titlePart(p):null).filter(Boolean).join('\n')
const magical=new Set(['pulse','echo'])
const canSee=c=>c.rank('lore')>=3||c.done('engineer:contact')||c.f.afterlight||c.trait('spirit')>=2
function magicBlock(c,rig){
  return !canSee(c)&&rig.parts.some(p=>p&&magical.has(p.form))?'An afterwheel or pendulum needs Lore 3, spirit 2, Bow’s cable or the night class.':''
}
function missing(c,bill){
  const lack=allowance(c,bill)
  return lack.length?'Short '+basket(c,Object.fromEntries(lack))+'.':'Stock on hand.'
}
const section=f=>f.rig.parts.filter(Boolean).map(titlePart).join(' · ')
export function billText(c,r){
  const {pieces,bill}=inventory(c.f,r)
  return pieces+' parts in box. New cuts: '+basket(c,bill)+'. '+missing(c,bill)
}
export function standard(c,n){
  const [,str,name]=plans[n]
  return design(c,str,name)
}
function markPiece(c,p){
  if(!c.f.cutNames)c.f.cutNames=[]
  if(!c.f.cutNames.includes(p.form)){
    c.f.cutNames.push(p.form)
    c.f.cut++
    if(c.f.cut===8||c.f.cut===20||c.f.cut===36){
      c.mark('forms'+c.f.cut,'Cut '+c.f.cut+' distinct forms')
      c.give('wrCoupon');c.log('The sawyers punch a new hole in your tally. You have a chit for a tray of offcuts.')
    }
  }
}
function hours(c,n){
  const hand=Math.min(4,Math.floor((c.rank('craft')+c.trait('focus'))/3))
  return Math.max(1,n-hand)
}
const sub=['cut','forms','supply','finish','measure','rank']
// Compare the complete plan. A stronger end can hit a frame limit, and
// one remaining blank may already be needed for another part or dressing.
const gauges={
  score:'Service score',pull:'Pull',pace:'Travel',clarity:'Clarity',skin:'Skin',
  sound:'Least sound',mass:'Least mass',shake:'Least shake',forward:'Forward travel',turns:'Reversals'
}
function ranked(c,p){
  const f=c.f,key=f.gauge,order=['mass','sound','shake'].includes(key)?1:-1
  const materials=new Map(supplies(c).map(mat=>[mat.id,mat]))
  for(const {p:part} of Object.values(f.box))materials.set(part.mat.id,part.mat)
  return [...materials.values()].map(mat=>{
    const alt={...p,mat},rig=partAt(f,alt),m=prove(rig),{bill,pieces}=inventory(f,rig)
    const short=allowance(c,bill)
    return {alt,m,bill,pieces,ready:!short.length&&!!m.beats}
  }).sort((a,b)=>Number(b.ready)-Number(a.ready)||order*(a.m[key]-b.m[key])||b.m.score-a.m.score||a.m.mass-b.m.mass)
}
export const benchPages=['board','plate','parts','patterns','folio','rack','bin','method',...sub]
export function benchScene(c){
  const f=c.f,r=f.rig,p=f.pick
  if(f.page==='rack'){
    return f.pack.length?f.pack.map((rig,i)=>(i?'Spare':'In hand')+' · '+title(rig)+' · '+strokes[rig.stroke]+' stroke · '+wheel(prove(rig))).join('\n')+'\n\n'+namesOf(active(f)):'The travelling rack holds four machines. Assemble one on the drawing board.'
  }
  if(f.page==='bin')return 'Each listed piece has been cut and paid for. Copy it into a plan to use it on assembly, or strip it for the original stock. Dressings are lost on stripping.'
  if(f.page==='method')return 'On eight turns of the proving wheel the teeth run forward (+), backward (−) or stand still (·). Read from driver through both stages. A small number of hard blows can do work a fast, light motion cannot.'
  if(f.page==='patterns')return 'Choose a starting pattern. You can change every part. Selecting a pattern replaces only the drawing. For your first machine try Wharf tackle.'
  if(f.page==='folio')return 'Six pages for your own patterns. Each page records the exact stock, dressing, stroke and arrangement. Writing over a drawing cannot harm a finished machine.'
  if(f.page==='plate')return title(r)+' · '+strokes[r.stroke]+' stroke\n'+details(prove(r))+'\n'+target(prove(r))
  if(f.page==='parts')return namesOf(r)+'\n\n'+billText(c,r)
  if(sub.includes(f.page)){
    if(!p)return 'The '+slots[f.part].toLowerCase()+' position is empty. Choose a form to start with ordinary wood.'
    const m=prove(partAt(f,p))
    if(f.page==='measure')return 'Sort materials by the result at the working end. The other parts and dressings stay as drawn.\n\nCurrent plan · '+badge(m)+'\n'+table(m)+'.'
    if(f.page==='rank')return slots[f.part]+' · '+gauges[f.gauge]+' · current '+m[f.gauge]+'. Moving designs with enough stock for the whole plan come first. Costs include matching parts in the box.'
    return slots[f.part]+' · '+titlePart(p)+'. '+forms[p.form][1]+'\n'+numbers(fitted(p))+'. Cost '+basket(c,goods(p))+'.\n\nIf fitted: '+wheel(m)+'\n'+table(m)+'.'
  }
  const m=prove(r)
  return title(r)+' · '+strokes[r.stroke]+' stroke · '+wheel(m)+'\n'+table(m)+'.\n\n'+section(f)+'.\n'+billText(c,r)
}
export function benchActions(c,add){
  const f=c.f,r=f.rig,mode=f.page
  const button=(id,label,hint,cb,group='Drawing board',opt={})=>add(id,label,{hours:0,group,hint,...opt},cb)
  const go=(page,label,hint,txt='You turn the board.',g)=>button(page,label,hint,()=>open(c,page,txt),g)
  if(mode!=='board')go('board','Return to the drawing board',sub.includes(mode)?'Discard only the loose sketch.':'')
  if(mode==='rack'){
    f.pack.forEach((rig,i)=>{
      if(i)button('rack'+i,'Take up '+title(rig)+' · '+(i+1),badge(prove(rig)),()=>{
        f.pack.unshift(f.pack.splice(i,1)[0]);c.log(title(rig)+' is now in hand.')
      },'Reserve machines')
    })
    const p=active(f)
    if(!p)return
    button('inspect','Prove '+title(p),'Check all eight beats.',()=>c.log(details(prove(p))),'Machine in hand')
    adjust(c,add)
    button('trace','Copy the machine to the board','Makes a new drawing. Leaves the machine intact.',()=>{
      commit(c,copy(p));open(c,'board','You slip an old sheet of paper behind the frame and black the edges with your thumb.')
    },'Machine in hand')
    button('strip','Take apart and copy','Returns all paid parts to your box and puts this plan on the board.',()=>{
      dismantle(f,f.pack.shift());commit(c,copy(p));open(c,'board','Each labelled piece is wrapped in greased paper. Make your changes and assemble again.')
    },'Machine in hand',{hours:1})
    return
  }
  if(mode==='method'){
    const notes=[
      ['How to make a machine','Start with a pattern or open any of the six positions. Every form works with any listed stock. Pick a material, size and dressing and fit the sketch. The proving wheel is free. Cut parts separately under Parts and costs, or do everything with Assemble. A second identical machine needs a second lot of materials.'],
      ['How the wheel works','Travel is the sum of distances across eight beats. Forward counts positive travel only. Reversals count changes of direction around the entire cycle, skipping rests. Shake is the difference between the shortest and longest travel on any beat. Stages act from first to second. Short stroke removes one tooth of motion per moving beat down to one and adds two pull. Long does the opposite.'],
      ['Why the pull slips','Each intermediate shaft can pass twice its strength plus hardness. Pull is capped again by the frame and finally by the end’s strength plus hardness plus 3. The proving plate names every loss. Broad parts cost two of the material and give twice its mass and two extra strength. Small parts save half mass rounded down at the cost of two strength.'],
      ['How to keep it quiet','Sound rises with pull, tip hardness and shake. Lagging any part cuts 2. Oil cuts 1. A felt collar and a flywheel help. Skin is average weather resistance, improved by an apron or floating shoe. Clarity uses the average plus half that of the head, less half the shake. The tracing cord, mirror and escapement help.'],
      ['Where to use one','The working end sets the family of installation. Its service score is measured on the proving plate. Grades 1, 2 and 3 start at 10, 18 and 25. Carry a finished machine to its site or fit it as personal gear. A person with a particular need may want a motion no public works inspector would approve.'],
      ['Working with others','Craft and focus shorten cutting. Lore or spirit opens two unusual movements. The Compact asks for Heart in negotiations, and people at the tables will remember how you treated the first owner. Raw wood, stone, fibres, metals, leather, bone, resins and finished bolts all take different cuts. Equipped kit is never selected as stock except ordinary rope.']
    ]
    notes.forEach(([label,text],i)=>button('note'+i,label,'',()=>c.log(text||"You open the next drawing."),'Sawyer’s notes'))
    return
  }
  if(mode==='patterns'){
    plans.forEach(([name,,key,hint],i)=>{
      const p=standard(c,i)
      button('plan'+i,name+' · '+badge(prove(p)),hint+' '+basket(c,rawBill(p.parts))+'.',()=>{
        commit(c,p);open(c,'board',hint)
      },i<5?'Pattern book · I':'Pattern book · II')
    })
    return
  }
  if(mode==='folio'){
    for(let i=0;i<6;i++){
      const p=f.saved[i]
      button('record'+i,'Write on page '+(i+1),p?'Replace '+title(p)+'.':'Empty.',()=>{
        f.saved[i]=copy(r);for(let j=0;j<i;j++)f.saved[j]??=null
        c.log('Page '+(i+1)+' now holds '+title(r)+'.')
      },'Copy current plan')
      if(p)button('recall'+i,'Read '+(i+1)+' · '+title(p),badge(prove(p))+' · '+basket(c,rawBill(p.parts)),()=>{
        commit(c,copy(p));open(c,'board','You smooth the old creases out of page '+(i+1)+'.')
      },'Recall')
    }
    return
  }
  if(mode==='bin'){
    const shown=pages(Object.values(f.box),f)
    if(!shown.list.length)go('parts','See the cutting list','Cut ahead or let the sawyers do it all at once.')
    shown.list.forEach(({n,p},i)=>{
      const k=keyOf(p)
      const pos=families.flatMap((o,i)=>o[p.form]?[i]:[])
      for(const j of pos)button('copy'+i+'p'+j,'Fit '+titlePart(p)+' to '+slots[j],n+' available. Does not spend stock.',()=>{
        commit(c,{...r,parts:r.parts.map((x,k)=>k===j?copy(p):x)});open(c,'board','The outline fits the page.')
      },j===3?'Fit to second stage':'Use boxed parts')
      button('scrap'+i,'Strip '+titlePart(p)+' ('+n+')','Recover '+(p.size===2?2:1)+' '+p.mat.name+'. Loses the dressing.',()=>{
        draw(f,k);c.give(p.mat.id,p.size===2?2:1);c.log('You knock the nails into a saucer and take back the stock.')
      },'Take back stock',{hours:1})
    })
    turns(c,add,shown)
    return
  }
  if(mode==='parts'){
    const totals={}
    for(const p of r.parts)if(p)totals[keyOf(p)]=(totals[keyOf(p)]||0)+1
    for(const [j,p] of r.parts.entries())if(p){
      const n=f.box[keyOf(p)]?.n||0
      button('cut'+j,'Cut '+slots[j].toLowerCase()+' · '+formName(p),n+'/'+totals[keyOf(p)]+' in the box. Extras are kept.',()=>{
        stow(f,p);markPiece(c,p);c.log('You shape the '+p.mat.name+' until it fits the chalk line. One '+formName(p).toLowerCase()+' for the box.')
      },'Cut one piece',{hours:1,cost:goods(p)})
    }
    go('bin','Look through the parts box','Copy or strip a shaped part.')
    return
  }
  if(mode==='plate'){
    button('prove','Run a witness trial','Test under one of four conditions. No materials used.',()=>{
      const m=prove(r)
      const lines=[
        m.pull>=10?'The chain lifts a full barrel clear.':'The barrel swings against its chocks. Aim for pull 10.',
        m.skin>=6?'At the end of the shower the chalk under the end plate is still dry.':'A milky drip of wet chalk runs down the bearing. Aim for skin 6.',
        m.sound<=3?'The wren returns to her nest while the wheel is turning.':'The wren flies hard into the rafters. Aim for sound 3 or less.',
        m.clarity>=10&&m.shake<=1?'The line comes out finer than a hair.':'The point scores the foil. Aim for clarity 10 and shake 1 or less.'
      ]
      const k=f.method%4;f.method++
      c.log(m.beats?lines[k]:'The proving wheel sticks. Check the two stages.')
      if(m.beats&&[m.pull>=10,m.skin>=6,m.sound<=3,m.clarity>=10&&m.shake<=1][k]){
        f.witness=(f.witness||0)|(1<<k)
        if(f.witness===15&&c.mark('witness','Passed all four witness trials')){c.give('wrLens');c.xp('lore',2);c.log('A square of clear glass arrives with no letter. One corner has been ground to a powerful lens.')}
      }
    },'Proving plate',{hours:1})
    button('compare','Select next trial · '+['barrel','rain','wren','foil'][(f.method+1)%4],'Cycles without testing. Current trial: '+['barrel','rain','wren','foil'][f.method%4]+'.',()=>{
      f.method=(f.method+1)%4;c.log('The witness sets out the '+['barrel','rain','wren','foil'][f.method]+'.')
    },'Proving plate')
    go('method','Read the sawyer’s notes','Properties, loads and grades.')
    return
  }
  if(sub.includes(mode)){
    const p=f.pick,s=f.part
    if(mode!=='cut'&&p)go('cut','Back to '+slots[s].toLowerCase(),'Keep this sketch.')
    if(mode==='forms'||!p){
      const view=pages(Object.entries(families[s]),f,7)
      for(const [form,[label,hint]] of view.list)button('form'+form,label,hint+(magical.has(form)?' Requires special knowledge to assemble.':''),()=>{
        f.pick=p?{...p,form}:{mat:sample(c,'wood'),form,size:1,finish:'plain'};open(c,'cut',hint)
      },slots[s])
      turns(c,add,view)
      return
    }
    if(mode==='supply'){
      go('measure','Compare materials under load','Rank by service score, weight, quietness or another reading. Check stock for the whole plan.')
      const view=pages(supplies(c),f,7)
      for(const mat of view.list){
        const alt={...p,mat}
        button('stock'+mat.id,mat.name+' · '+c.count(mat.id),numbers(fitted(alt))+'. '+wheel(prove(partAt(f,alt))),()=>{
          f.pick=alt;open(c,'cut','You lay the '+mat.name+' sample on the drawing.')
        },'Stock · including market samples')
      }
      turns(c,add,view)
      return
    }
    if(mode==='measure'){
      for(const [key,label] of Object.entries(gauges))button('sort'+key,label,'Compare the full mechanism.',()=>{
        f.gauge=key;open(c,'rank','You line up the samples against the same scale.')
      },'Gauge')
      go('supply','Browse all materials','Return to the stock list.')
      return
    }
    if(mode==='rank'){
      go('measure','Change the gauge','Compare by another reading.')
      const view=pages(ranked(c,p),f,7)
      for(const {alt,m,bill,pieces,ready} of view.list){
        const mat=alt.mat
        button('stock'+mat.id,mat.name+' · '+gauges[f.gauge]+' '+m[f.gauge],
          wheel(m)+'. '+pieces+' boxed. '+missing(c,bill)+' '+numbers(fitted(alt))+'.',()=>{
            f.pick=alt;open(c,'cut','You lay the '+mat.name+' sample on the drawing.')
          },ready?'Stock on hand':m.beats?'Short of stock':'Stalled')
      }
      turns(c,add,view)
      return
    }
    if(mode==='finish'){
      Object.entries(finishes).forEach(([k,[name,cost,,text]],i)=>{
        const alt={...p,finish:k}
        button('dress'+k,name+(k==='plain'||k==='light'?'':' · '+basket(c,cost)),text+' '+wheel(prove(partAt(f,alt))),()=>{
          f.pick=alt;open(c,'cut',text)
        },i<5?'Cut and bind':'Fine work')
      })
      return
    }
    button('fit','Fit sketch to plan',titlePart(p)+'. No stock spent.',()=>{
      commit(c,partAt(f,p));open(c,'board','You pin the sketch to the drawing.')
    })
    go('forms','Choose form',forms[p.form][1])
    go('supply','Choose material','Bag stock and six ordinary samples.')
    go('finish','Choose dressing','Oil, reinforcement, a different cut or a bearing.')
    sizes.forEach((x,i)=>{
      if(i===p.size)return
      const alt={...p,size:i}
      button('size'+i,'Make '+x,wheel(prove(partAt(f,alt)))+' · '+basket(c,goods(alt)),()=>{
        f.pick=alt;c.log('You move the dividers to the '+x+' mark.')
      },'Section')
    })
    if([2,3,5].includes(s))button('bypass','Leave position empty',wheel(prove(partAt(f,null))),()=>{
      commit(c,partAt(f,null));open(c,'board','You rule a straight line through the position.')
    })
    return
  }
  const {bin,bill,left}=quote(f,r.parts),m=prove(r)
  button('build','Assemble '+title(r),Object.keys(bin).length?'Uses matching boxed parts first, then cuts the rest.':'Shape and fit all parts in one job.',()=>{
    for(const [k,n] of Object.entries(bin))draw(f,k,n)
    for(const p of left)markPiece(c,p)
    f.pack.unshift(copy(r))
    if(!f.built)f.built=0
    f.built++
    if(left.length)c.xp('craft',Math.min(2,left.length))
    if(c.mark('first','Built a machine at the Open Bench'))c.log('Somebody has hammered a little loop of wire into the post beside your chalk mark. The keys to the travelling chest are hanging from it.')
    open(c,'desk','You draw the taper pins home. '+title(r)+' is in hand. '+target(m))
  },'Drawing board',{hours:hours(c,left.length),cost:bill,disabled:f.pack.length>=4?'Rack full. Install, fit or strip a machine.':magicBlock(c,r)||(!m.beats?'The train is stalled. Try a different stage.':'')})
  r.parts.forEach((p,i)=>button('part'+i,slots[i]+' · '+(p?formName(p):'empty'),p?titlePart(p)+'. '+forms[p.form][1]:'An optional position.',()=>{
    f.part=i;f.pick=copy(p);open(c,'cut','The '+slots[i].toLowerCase()+' is under the lamp.')
  },'Alter a part'))
  go('plate','Read the proving plate','See slippage, motion, four witness trials and working limits.')
  const next={...r,stroke:(r.stroke+1)%3}
  button('stroke','Set '+strokes[next.stroke]+' stroke',wheel(prove(next))+' · pull '+prove(next).pull,()=>{
    commit(c,next);c.log('You shift the pin by one hole.')
  })
  if(f.undo)button('undo','Swap with previous sketch','Keeps both drawings until the next edit.',()=>{commit(c,f.undo);c.log('You turn the page over.')})
  button('rename','Name this invention','Finish with an empty line to use the stock name. Existing machines keep their names.',name=>{
    commit(c,{...r,inscription:name||''})
    c.log('The plate now reads '+title(f.rig)+'.')
  },'Drawing board',{input:{label:'Inscription',initial:r.inscription||names[r.name],limit:32}})
  go('parts','Parts and costs','Cut a single part or open the box.','','Drawings')
  go('patterns','Pattern book','Ten working examples.','','Drawings')
  go('folio','My six pages','Copy, replace or recall your own designs.','','Drawings')
}
