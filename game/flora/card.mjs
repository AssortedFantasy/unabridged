// A collecting list names up to six different specimens. A single willow
// cannot count for both wood and fibre. Reassign earlier choices to find a
// maximum matching, whether planning a stop or actually offering a parcel.
import {weather} from '../weather/climate.mjs'
import {land,records,indexed,taxa,turn,pages,range,found} from './book.mjs'
import {read,assess,seasonal,gather,mode} from './land.mjs'
const fold=text=>text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/fibre/g,'fiber')
const names=Object.fromEntries(taxa.map(id=>[id,fold(records[id].name+' '+id)]))
function parse(line){
  const words=fold(line).trim().split(/\s+/)
  const parts=words.map(term=>{
    const no=term.startsWith('-'),word=no?term.slice(1):term
    return {no,word,tag:Object.hasOwn(indexed,word)}
  })
  return {line,finds:taxa.filter(id=>parts.every(({no,word,tag})=>
    no!==(tag?records[id].tags.includes(word):names[id].includes(word))))}
}
function matches(lines,can){
  const chosen=new Map(),out=lines.map(()=>null)
  function claim(i,seen){
    for(const id of lines[i].finds)if(can(id)&&!seen.has(id)){
      seen.add(id)
      if(!chosen.has(id)||claim(chosen.get(id),seen)){
        chosen.set(id,i)
        out[i]=id
        return true
      }
    }
    return false
  }
  for(const i of lines.keys())claim(i,new Set())
  return out
}
const has=(c,id)=>c.has(records[id].item)
const okay=(c,k)=>k!=='plotYard'||!!c.state.flags.plot
const wild=(c,k,id)=>found(c,k,records[id])&&!(k==='fell'&&id==='Wool'&&c.done('pack:empty'))
const local=(c,id)=>wild(c,c.at,id)
const sources=(c,d)=>range(c,d).filter(k=>okay(c,k)&&wild(c,k,d.id)).map(k=>c.place(k).name)
function route(c){
  const lines=c.f.list.map(parse)
  const out=matches(lines,id=>has(c,id))
  const have=out.filter(Boolean).length
  return {lines,out,have}
}
function stops(c,lines,have){
  if(have===lines.length)return 'Complete. Keep the finds or offer a mixed parcel.'
  const work=[]
  for(const k of Object.keys(land)){
    if(!okay(c,k))continue
    // A flexible find in the pack can change jobs at the next stop. Solve
    // again over the full list with those extra species available.
    const all=matches(lines,id=>has(c,id)||wild(c,k,id)).filter(Boolean).length-have
    if(!all)continue
    const peak=matches(lines,id=>has(c,id)||wild(c,k,id)&&seasonal(k,records[id],weather(c,k))).filter(Boolean).length-have
    work.push({k,all,peak})
  }
  work.sort((a,b)=>b.all-a.all||b.peak-a.peak||Number(b.k===c.at)-Number(a.k===c.at))
  return work.length?'Best stops by natural range · '+work.slice(0,3).map(({k,all,peak})=>(k===c.at?'here':c.place(k).name)+' +'+all+(peak<all?' ('+peak+' in season)':'')).join(', ')+'.':
    'No more distinct matches. Edit the list or separate the words with commas.'
}
const text=f=>f.list?.join(', ')||''
export function marginHint(c){
  if(!c.f.list)return ''
  const {lines,out,have}=route(c)
  const here=lines.filter((r,i)=>!out[i]&&r.finds.some(id=>local(c,id))).map(r=>r.line)
  return 'Collecting list · '+have+'/'+lines.length+(here.length?' · here for '+here.join(', '):'')
}
export function write(c,add){
  const f=c.f
  add('write',f.list?'Edit collecting list':'Write a collecting list',{group:'Collecting list',hours:0,
    input:{label:'One to six names or uses, separated by commas',initial:text(f),limit:90},
    hint:'Try “dye red, wood, mint” or “leaf -poison”. Forecast the best hour, compare stops and find samples in your basket.'},value=>{
    const lines=value.split(',').map(v=>v.trim()).filter(Boolean)
    if(lines.length>6){c.log('There are six lines on the card. Try a shorter list.');return}
    if(!lines.length){c.log('You leave the card as it was.');return}
    f.list=lines;f.offset=0;f.panel='card'
    c.log('You tear a card to size and slip it into the loop inside the basket. '+text(f)+'.')
  })
}
export function shortcut(c,add){
  if(c.f.list)turn(c,add,'Nearby')('card','Open collecting list','card',text(c.f),{hint:marginHint(c)+' · compare stops and weather.'})
}
export function listScene(c){
  const f=c.f
  if(f.panel==='sheet'){
    const d=records[f.sheet]
    return d.name+' ×'+c.count(d.item)+' · '+d.tags.join(' ')+'\n\n'+d.note+' '+(d.months.length===4?'All seasons.':'Best in '+d.months.join(', ')+'.')+' '+sources(c,d).join(', ')+'.'
  }
  const {out,lines,have}=route(c)
  if(f.panel==='choices')return lines[f.row].line+' · '+lines[f.row].finds.length+' matches. Local finds first, then held samples. Select for forecast and work.'
  return have+'/'+lines.length+' different specimens · '+text(f)+'\n\n'+stops(c,lines,have)
}
function parcel(c,add,out){
  const f=c.f
  if(out.length<3||out.some(id=>!id))return
  const cost=Object.fromEntries(out.map(id=>[records[id].item,1]))
  const sites=new Set(out.map(id=>f.book[id]?.where).filter(Boolean))
  const places=sites.size
  const value=out.reduce((n,id)=>n+records[id].value,0)+places*2+Number(c.job==='barter')*out.length
  const wait=(f.carrier||0)-c.hour
  add('parcel','Sell this set for '+value+' coin',{group:'Carrier',cost,hours:2,
    disabled:wait>0?'The next sack leaves in '+wait+'h.':undefined,
    hint:'One of each shown. Two extra coin for each distinct place of first record ('+places+'). One set per day.'},()=>{
    f.carrier=c.hour+24;c.give('coin',value)
    c.xp('heart',places>=3?3:1)
    if(places>=3)c.mark('round','Put three stretches of country into a single parcel')
    c.log(places>=3?'The carrier reads the address three times. “I used to live there.” He brings the parcel up to his face to take one long breath of the country before he seals the sack.':
      'You line the samples up along a fold in the paper. One hard twist at either end and they are ready for the morning run.')
  })
}
// A forecast is provisional. Use precisely the usual growth and harvest
// calculation, holding traits fixed and letting weather and the site advance.
const rate=a=>a.n/Math.max(1,a.hours)
const better=(a,b)=>!b||rate(a)>rate(b)||rate(a)===rate(b)&&a.n>b.n
function watch(c,add,d,s,w){
  const now=assess(c,s,d,w)
  if(now.study)return
  let first,best
  const horizon=c.past==='chart'||c.job==='oracle'?48:24
  for(let h=1;h<=horizon;h++){
    const t=c.hour+h,sky=weather(c,c.at,t)
    const a=assess(c,read(c,c.at,t),d,sky,t)
    if(a.reason)continue
    const point={...a,h,sky}
    first??=point
    if(better(point,best))best=point
  }
  const wait=(p,id,label)=>add(id,label+' · in '+p.h+'h',{group:'Field forecast',hours:p.h,
    hint:p.sky.kind+' · expect '+p.n+' in '+p.hours+'h of work. Wait only. Changes to your gear, skills or weather may alter the result.'},()=>{
    c.log('You sit down with your back to the wind and make marks on the card for each passing hour. Check the patch again before you start.')
  })
  if(now.reason&&first)wait(first,'first','Wait for first opening')
  if(best&&((now.reason&&best!==first)||(!now.reason&&better(best,now))))wait(best,'best','Wait for best hourly yield')
  else if(!now.reason)add('outlook','Read the next '+horizon+' hours',{group:'Field forecast',hours:0,hint:'No better yield per work hour expected.'},()=>{
    c.log('Nothing to gain in the next '+horizon+' hours at your present rate of work. A small mark in the margin for a good day to go out.')
  })
}
// Offer a one-action harvest for missing kinds. Trace all useful
// substitutions through the matching, including finding a different fibre
// to free up the willow already carried for a stick requirement.
function immediate(c,add,s,w,out,lines){
  const left=out.filter(id=>!id).length
  if(!left||c.f.mode==='study')return
  const seen=new Set(),pool=new Set()
  function search(i){
    if(seen.has(i))return
    seen.add(i)
    for(const id of lines[i].finds){
      const j=out.indexOf(id)
      if(j>=0)search(j)
      else if(local(c,id)&&!has(c,id))pool.add(id)
    }
  }
  for(const i of out.keys())if(!out[i])search(i)
  const prospects=[...pool].map(id=>({id,a:assess(c,s,records[id],w)})).filter(v=>!v.a.reason)
  prospects.sort((a,b)=>rate(b.a)-rate(a.a))
  // Each suggestion raises the number of packed specimens by one. Compute
  // again after taking one, as several choices may serve the same need.
  for(const {id} of prospects.slice(0,3))gather(c,add,s,w,records[id],'Complete the list')
}
function choices(c,add,s,w){
  const f=c.f,part=parse(f.list[f.row]),go=turn(c,add)
  const list=part.finds.map(id=>{
    const d=records[id],here=local(c,id),a=here?assess(c,s,d,w):null
    const weight=here?a.reason?3:4:has(c,id)?2:1
    return {id,weight,a,d}
  })
  list.sort((a,b)=>b.weight-a.weight||(a.a&&b.a?rate(b.a)-rate(a.a):0))
  pages(c,add,list,6,({id,d,a})=>{
    const leading=a?'Here · ':has(c,id)?'Held · ':''
    const info=a?a.reason||(a.study?'Study':a.n+' in '+a.hours+'h'):sources(c,d).join(', ')
    go('sheet'+id,leading+d.name,'sheet',d.note,{group:'Matches',hint:info+' · '+c.count(d.item)+' held'},()=>{
      f.sheet=id
    })
  })
}
export function listActions(c,add,s,w){
  const f=c.f,go=turn(c,add)
  if(f.panel!=='card')go('card','Back to collecting list','card',text(f))
  if(f.panel==='choices')return choices(c,add,s,w)
  if(f.panel==='sheet'){
    const d=records[f.sheet]
    go('choices','All matches','choices',f.list[f.row])
    if(has(c,d.id))go('use'+d.id,'Work or sell '+d.name,'recipe',d.note,{group:'The basket'},()=>f.pick=d.id)
    if(local(c,d.id)){
      mode(c,add)
      gather(c,add,s,w,d,'On the card')
      watch(c,add,d,s,w)
    }
    return
  }
  const {out,lines}=route(c)
  lines.forEach(({line,finds},i)=>{
    const localCount=finds.filter(id=>local(c,id)).length
    go('row'+i,(i+1)+'. '+line+(out[i]?' · '+records[out[i]].name:''),'choices','You take out the card and run a thumb along line '+(i+1)+'.',
      {group:'Collecting list',hint:finds.length+' kinds · '+localCount+' here.',disabled:finds.length?undefined:'No matches. Edit the list.'},()=>f.row=i)
  })
  immediate(c,add,s,w,out,lines)
  parcel(c,add,out)
  write(c,add)
  go('clear','Put the list away','home','You shake the straw out of the basket.',{group:'Collecting list'},()=>{delete f.list})
}
