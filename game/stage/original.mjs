import {places} from './plates.mjs'
import {bias} from './rescue.mjs'
const moods=['wit','grief','fire']
const defaults=[
 'Is there anyone else in there?',
 'Put your hand through the glass.',
 'Who do you suppose will be pulling from the other side?',
 'Whoever put the ladder up.',
 'I can feel a little hand. Is it yours?',
 'It used to be.'
]
const cast=['The rescuer','The other one']
export function handwritten(p){
  return {name:p.name,curtain:p.setting,roles:p.roles}
}
export function inkKey(p,i){
  return JSON.stringify(p.text.slice(2*i,2*i+2))
}
export function customLines(p,i){
  return {notes:p.text.slice(2*i,2*i+2).map(x=>x[0]),parts:['Original',...p.text.slice(2*i,2*i+2).map(x=>x[1])]}
}
export function writeDesk(c){
  const f=c.f,d=f.document
  if(!d)return 'Write an original play for two voices. Keep a copy at the company desk if you want to reuse it. The first draft is local to the stage where you start it.'
  return d.name+' · for '+c.place(d.town).name+'\n\n'+d.setting+'\n\n'+d.text.map(([note,str],i)=>d.roles[i%2]+' ('+moods[note]+') · '+str).join('\n')+(d.text.length<6?'\n\nNext · '+d.roles[d.text.length%2]+'. Pick a delivery and supply the words.':'\n\nReady to put on the bill.')
}
export function writeActions(c,add,book,copyLines){
  const f=c.f,d=f.document
  const text=(id,label,initial,limit,fn,hint='')=>add(id,label,{hours:0,hint,group:'Seven leaves',input:{label,initial,limit}},answer=>{
    fn(answer||initial)
    c.log('Dobbin reads it back. “'+(answer||initial)+'”')
  })
  if(!d){
    if(places.includes(c.at))text('title','Title of the play','The man on the ladder',48,name=>{
      f.document={source:'original',roles:[...cast],name,text:[],setting:'A window at head height.',town:c.at,cuts:[ 0,0,0 ]}
    },'Home stage · '+c.place(c.at).name)
    if(f.play?.source==='original')add('copy','Revise the working copy',{hours:0},()=>{f.document=structuredClone(f.play);c.log('You turn to the last speech.')})
    return
  }
  const i=d.text.length
  if(i<6)moods.forEach((name,k)=>{
    const label='Line '+(i+1)+' · '+name
    text('word'+k,label,defaults[i],120,line=>{d.text.push([k,line])},d.roles[i%2]+'. '+defaults[i])
  })
  if(i)add('tear','Strike last speech',{hours:0},()=>{d.text.pop();c.log('The pen hovers over the gap.')})
  else {
    add('borrow','Copy the working play’s lines',{hours:0,disabled:!f.play?'Put a play on the bill first.':'',hint:'Keep the title and cast. Revise speeches backwards.'},()=>{
      // Copied in the owner to preserve exact cues for reports and the pictured play.
      f.document.text=copyLines(f.play)
      c.log('Six speeches in a different hand.')
    })
  }
  if(i===6)add('puton','Put the original on the bill',{hours:1,hint:'Replaces the working play. Use the shelf first to keep it.'},()=>{
    f.document=null;book(c,d);c.mark('original','Wrote six lines of your own')
  })
  text('rename','Change title',d.name,48,x=>{d.name=x})
  text('setting','Set the scene',d.setting,100,x=>{d.setting=x})
  d.roles.forEach((label,k)=>text('role'+k,'Name voice '+(k+1),label,32,x=>{d.roles[k]=x}))
  add('scrap','Discard the handwritten draft',{hours:0,hint:'Keep the play on the bill.'},()=>{f.document=null;c.log('A small white fire flares in the grate.')})
}
export function signature(c,add,g){
  if(g.play.source!=='original'||g.signed||!(c.f.lastFire>=0))return
  const k=bias(c.f.lastFire)
  add('signature','Sign the line with '+moods[k],{hours:0,hint:'Add '+moods[k]+' to this delivery for free, once per original show.'},()=>{
    g.signed=true;g.hand=[k]
    c.log('A little movement at the back of the stage. There is someone at the cellar door.')
  })
}
