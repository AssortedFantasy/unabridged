import {freshReed,run,ink,show,editor,read} from './reed.mjs'
import {rain,merge,roof,diagram,cascade} from './drop.mjs'

const streets=[
  ['The laundries','1234 4321 2112 3443 3412 4132 2211 3344 2413 1324 4223 3114'],
  ['The mills','3214 2231 3141 2134 1124 2231 1432 3214 2241 2123 4113 2341'],
  ['The roofers','4341 3312 4343 4122 3344 1243 3142 4123 3423 2114 3424 3234']
]
// Optional import. A saved eight-bit drawdown row from cloth/loom.mjs maps
// to four pairs of warp threads. Snapshot so a later edit can't change a run.
function drafts(c){
  return (c.state.flags.cloth?.draftBook||[]).map(({order,lifts,kind},i)=>{
    const draw=n=>Array.from({length:4},(_,j)=>1+((lifts[n-1]>>(2*j))&3)).join('')
    return ['Draper’s draft '+(i+1)+' · '+kind,Array.from({length:12},(_,i)=>draw(order[i%order.length])).join(' ')]
  })
}
const trips=[
  ['Always main',()=>false],
  ['Spare on even falls',i=>i%2===1],
  ['Spare above three',(_,h)=>h>3],
  ['Spare after a miss',(i,h,m)=>i>0&&!m],
  ['Spare after a match',(_,h,m)=>m>0]
]
const strip=i=>i?'Spare':'Main'
const initial=()=>[0,0,0,0]
export const stores=nums=>nums[0]+' flax · '+nums[1]+' salt · '+nums[2]+' wax · '+nums[3]+' copper'
export const stock=(f,nums)=>{f.stock=merge(f.stock,nums).map(n=>Math.min(60,n))}
export const plant=()=>({mill:{which:0,source:streets[0],reeds:[freshReed(),freshReed()],trip:0,inspect:0,menu:'',run:null,record:0},stock:initial(),plans:[null,null,null]})
function mill(m){
  let land=['','','',''],totals=initial(),high=0,depth=0,fail=0,mass=0,carry=0,worked=0
  const falls=[],feed=m.source[1].split(' ')
  for(let i=0;i<6;i++){
    const rows=feed.slice(i*2,i*2+2),which=+trips[m.trip][1](i,roof(land),carry)
    const out=run(rows,m.reeds[which].tape)
    const r=rain(land,out)
    if(!fail&&roof(r.land)>6)fail=i+1
    if(r.mass)worked++
    high=Math.max(high,roof(r.land));depth=Math.max(depth,r.depth)
    totals=merge(totals,r.loads)
    mass+=r.mass;carry=r.mass
    falls.push({rows,out,which,before:land,...r})
    land=r.land
  }
  return {falls,loads:totals,high,depth,mass,fail,worked}
}
export function notice(c) {
  const r=c.f.mill.run
  return r?(c.hour>=r.end?'Pay ready at the street engine.':'Street engine · '+(r.end-c.hour)+'h left.'):''
}
function summarize(r){
  return 'Haul '+r.mass+'/48 · highest pile '+r.high+' · longest chain '+r.depth+' · '+r.worked+' paying falls\n'+stores(r.loads)
}
export function engineScene(c){
  const {f}=c,m=f.mill
  if(m.run)return m.run.source+'\n'+notice(c)+'\n'+summarize(m.run)+'\nStore '+stores(f.stock)+'. Each bin holds 60.'
  const r=mill(m),step=r.falls[m.inspect]
  return [
    m.source[0]+' · '+trips[m.trip][0]+'\n'+m.reeds.map((rd,i)=>strip(i)+(m.which===i?' (editing)':'')+'   '+ink(rd.tape)).join('\n'),
    'Six falls, each of two rows. Weights left over stay for the next fall. A seventh place after settling stops the engine.\n'+r.falls.map((b,i)=>(i+1)+' '+strip(b.which)+' · '+show(b.rows)+' → '+b.mass+' cleared · height '+roof(b.land)).join('\n'),
    'Fall '+(m.inspect+1)+' · '+strip(step.which)+' outputs '+show(step.out)+'\n'+diagram(step.before,step.land)+'\n'+cascade(step.stages)+
      (m.reeds[m.which].trace?'\nTrial with '+strip(m.which)+' · '+read(m.reeds[m.which],step.rows,6):''),
    (r.fail?'Jam on fall '+r.fail+'. Later falls are projections only. No pay.'+(!m.record?' For a first shift try the roofers with no gates.':''):
      summarize(r)+'\n'+(r.mass?'Ready for work.':'No useful output.'))+' Best '+m.record+'.'
  ].join('\n\n')
}
export function engineer(c,add) {
  const {f}=c,m=f.mill,rd=m.reeds[m.which],zero={hours:0}
  if(m.run){
    const r=m.run
    if(c.hour<r.end)add('watch','Stay to watch the engine',{scheduled:true,hours:r.end-c.hour},()=>c.log('The sawtooth feed wheels turn slowly enough for birds to perch on them between strokes.'))
    else add('empty','Empty the catch baskets',{...zero,hint:'Add to the shop stores. The porters take any excess over 60 per bin.'},()=>{
      stock(f,r.loads);m.run=null;m.record=Math.max(m.record,r.mass)
      c.log('Florin brings down the last basket himself. In store now: '+stores(f.stock)+'.')
      if(c.mark('drive','Put the Gull Lane engine into service'))c.xp('craft',3)
      if(r.mass===48&&c.mark('perfect','Cleared every last weight in a shift')){
        c.give('loomBobbin');c.log('From the drain comes a sound like the cork coming out of a bottle. A small ivory bobbin surfaces. Its cargo of invisible yarn is still dry.')
      }
      if(r.depth>=5&&c.mark('chain','Set off a chain of five in the street engine')){
        c.give('loomLadle');c.log('Five strokes echo far up the pipes. From the porters, a deep copper ladle for measuring out the sky.')
      }
      if(r.worked===6&&r.high<=3&&c.mark('steady','Ran the street engine low and steady')){
        c.give('loomSheave');c.log('Not one idle hour. The forewoman leaves you the little double pulley off her belt.')
      }
      if(r.source.startsWith('Draper')&&r.mass>=30&&c.mark('draw','Fed the street engine from a weaver’s draft')){
        c.give('loomReel');c.log('By copying the order in which things land the porters have woven an entire picture of the sky on a spool.')
      }
    })
    return
  }
  if(m.menu){
    add('menu','Return to the engine',zero,()=>{m.menu='';c.log('You close the inspection hatch.')})
    if(m.menu==='plans'){
      f.plans.forEach((saved,i)=>{
        add('file'+i,'Save machine '+(i+1),{...zero,hint:saved?'Replace '+saved.name+'.':'Store both reeds, the changeover and the rain, including imported drafts.',
          input:{label:'Machine name',initial:saved?.name||m.source[0],limit:28}},name=>{
          f.plans[i]={name:name||m.source[0],source:[...m.source],trip:m.trip,tapes:m.reeds.map(r=>[...r.tape])}
          c.log('You trace both reeds and their settings onto one long strip and put it in pigeonhole '+(i+1)+'.')
        })
        if(saved)add('fetch'+i,'Fit '+(i+1)+' · '+saved.name,{...zero,
          hint:saved.source[0]+' · '+trips[saved.trip][0]+' · '+saved.tapes.map(ink).join(' / ')},()=>{
          m.source=[...saved.source];m.trip=saved.trip;m.which=0;m.inspect=0
          m.reeds=saved.tapes.map(t=>({...freshReed(),tape:[...t]}));m.menu=''
          c.log('You fit the machine from pigeonhole '+(i+1)+'.')
        })
      })
    }
    else if(m.menu==='trip')trips.forEach(([label],i)=>add('trip'+i,label,zero,()=>{
      m.trip=i;m.menu='';c.log('The dog on the second shaft now reads “'+label+'”.')
    }))
    else if(m.menu==='inspect')for(let i=0;i<6;i++)add('inspect'+i,'Inspect fall '+(i+1),zero,()=>{
      m.inspect=i;m.menu='';c.log('You draw out the section for fall '+(i+1)+'.')
    })
    else [...streets,...drafts(c)].forEach(([name,line],i)=>{
      add('feed'+i,name,{...zero,hint:line},()=>{
        m.source=[name,line];m.menu='';c.log('You set the engine to take the rain of '+name+'.')
      })
    })
    return
  }
  const r=mill(m)
  if(!rd.panel){
    add('run','Start an eight-hour shift',{...zero,disabled:r.fail?'Jam on fall '+r.fail:r.mass?'':'No match yet.',hint:'Lock both reeds while the engine works. You can leave.'},()=>{
      m.run={end:c.hour+8,mass:r.mass,source:m.source[0],loads:r.loads,high:r.high,depth:r.depth,worked:r.worked}
      c.log('You slide in the pin. The whole of Gull Lane shivers once and begins to draw breath.')
    })
    add('swap','Edit the '+strip(1-m.which).toLowerCase()+' reed',zero,()=>{
      m.which=1-m.which;c.log(strip(m.which)+' reed on the bench.')
    })
    for(const [id,label,hint] of [
      ['feed','Change the rain','Three districts or your saved drafts at the Four-Bar Weaving Shed.'],
      ['trip','Set the changeover','Pick which falls use the spare reed. Tests the last fall before taking the next load.'],
      ['inspect','Inspect another fall','Preview a different pair of rows.'],
      ['plans','Whole machines','Save or restore both reeds, the changeover and the incoming rain together.']
    ])add(id,label,{...zero,hint},()=>{m.menu=id;c.log(hint)})
    add('school','Read the engine book',zero,()=>c.log('After a clean start the six falls use the same rules as the underframe. The main reed handles all loads unless you set a changeover. Each number cleared goes into a separate store for local trade.\n\nTry the roofers with no gates. For a steady mill use the public scales on the mills.\n\nPrizes for a shift with a chain of five, a haul of 48, all six falls paying with piles no higher than three, or 30 from a weaver’s draft.'))
    if(f.best.all)add('fit','Fit the porters’ scales',{...zero,hint:'Replace the selected reed with the cut you proved at the Drop House.'},()=>{
      rd.tape=[...f.best.all];c.log(ink(rd.tape))
    })
  }
  editor(c,add,rd,r.falls[m.inspect].rows,6)
}
