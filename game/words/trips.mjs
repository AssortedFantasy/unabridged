// A field trip borrows the current formation, not its wounds. One ticket names
// up to three stops. At most three deliveries per tick including a long rest.
// The real bank and field definitions remain the single source of rewards.
import {cast,nick} from './figures.mjs'
const skills=['heat','weight','voice']
const note={
  inn:'Beck opens the oven. A rush of feathers and a great smell of thyme. The piece comes back with a dab of dripping on its nose.',
  green:'Three grandmothers take the little figure carefully by the shoulders as if weighing its chances of getting married. Each ties a ribbon on it.',
  market:'The first thing the scales weigh is the new arrival. “More courage than fat,” the pans declare.',
  quay:'A fisherman slips the figure into the crook of his pipe. The fog comes off in one long strip, like the peel of an orange.',
  coast:'The figure comes back walking with a roll. In its hat you find a winkle conscientiously nursing a little pearl.',
  woods:'The acorn tries first to take root in the piece’s head. You can still make out the little dents on its forehead.',
  fen:'Back from the fen it points once at the place where its heart ought to be. A green flame is moving behind the wood.',
  mine:'At the bottom of the truck, in a quiet hour, the figure writes a name in chalk. The ponies refuse to pull until somebody has read it aloud.',
  pass:'On the way down the figure knows which strings to pull. Three times it dips low enough to put a flower into a sleeping soldier’s hand.',
  ruin:'The flag wants the name of the one asking the questions. For a long while it flies that name over Saint Orra’s Keep.'
}
const bits=['left','centre','right']
const make=()=>({stops:[],trip:null,success:[],total:0,mode:'',reports:[],active:false})
function ability(f,k,unit){
  const natural=Number(cast[unit][1][k])
  return Math.min(3,Math.floor(natural/2)+Number(f.end===['disperse','freehold','flight'][k]))
}
function plan(f,field,id,unit,row){
  const [q,need,spend,reward]=field[id]
  const help=ability(f,q,unit)
  const ready=need?Math.min(6,row+help):Math.max(0,row-help)
  const pass=need?ready>=need:ready===0
  const final=pass?(need?ready-spend:4):ready
  return {q,reward,pass,final,text:nick(unit)+' · '+skills[q]+' '+row+' → '+ready+(pass?' · work, leave '+final:' · leave it charged')+'.'}
}
function result(c,field,id,unit){
  const f=c.f,h=f.trips,bank=f.bank[id],r=plan(f,field,id,unit,bank[field[id][0]])
  bank[r.q]=r.final
  const place=c.place(id).name
  h.reports.push(place+' · '+r.text)
  if(!r.pass){
    c.log(place+'. '+r.text+' The next class can take it from here.')
    return
  }
  const take=Object.entries(r.reward)
  for(const [k,n] of take)c.give(k,n)
  const pay=take.map(([k,n])=>n+' '+c.item(k).name.toLowerCase()).join(', ')
  c.log(nick(unit)+' at '+place+'. '+note[id]+' Brought back '+pay+'.')
  if(!h.success.includes(id))h.success.push(id)
  h.total++
  if(h.success.length===3&&c.mark('post','Sent a summer class out on its own')){
    c.give('wordsStamp');c.log('The little figures pass a boot around the room and each writes its address inside. Open the field book to step to any successful stop.')
  }
  if(h.success.length===10&&c.mark('class','Put a teacher in every corner of Brackenford')){
    c.give('wordsHat');c.log('Ten little figures stand on ten public roofs and raise their hats to you. Sallow follows suit. She hands you hers.')
  }
}
export const tripItems={
  wordsStamp:{name:'Boot full of addresses',tags:'leather garment',slot:'feet',traits:{speed:2,luck:1},desc:'At school use the field book to go anywhere a successful summer class has been.'},
  wordsHat:{name:'Mistress Sallow’s hat',tags:'cloth garment',slot:'head',traits:{lore:2,heart:2,focus:2},desc:'Wear to send a class without a ticket. The brim tips forward in the presence of an interesting student.'}
}
export function dispatchTick(c,to,field){
  const h=c.f.trips,r=h?.trip
  if(!r)return
  while(r.index<r.tasks.length&&r.at<=to){
    const [id,unit]=r.tasks[r.index++]
    result(c,field,id,unit);r.at+=r.span
  }
  if(r.index===r.tasks.length){
    h.trip=null;c.log('The last of the figures finds the school door and puts itself away.')
  }
}
export function dispatchNote(c){
  const r=c.f.trips?.trip
  if(r)return 'Field trip · '+r.tasks.slice(r.index).map(([id])=>c.place(id).name).join(' → ')+'. Next stop in '+(r.at-c.hour)+'h.'
}
export function tripScene(c){
  const h=c.f.trips
  if(c.at!=='wdSchool'||!h?.mode)return
  return (dispatchNote(c)||'Choose up to three stops. Left figure first, then centre and right. Repeating a stop is fine. Figures lend half the needed quality rounded down, lightening instead for the maypole and truck. They work if they can.')+'\n\n'+
    (h.stops.length?'Plan · '+h.stops.map((at,i)=>c.place(at).name+' ('+nick(c.f.pit.party[i])+')').join(' → ')+'. ':'')+
    h.success.length+'/10 successful stations.'+(h.reports.length?' Last class · '+h.reports.join(' '):'')
}
export function tripMenu(c,add,field){
  if(c.at!=='wdSchool'||!c.f.pit?.wins.includes('gate'))return false
  const f=c.f,h=f.trips,group='Field book'
  function option(id,label,hint,run){add(id,label,{group,hours:0,hint},run)}
  if(!h?.mode){
    option('fieldbook','Open the field book',dispatchNote(c)||'Send your playing pieces to operate real field stations while you travel.',()=>{
      f.trips??=make();f.trips.mode='plan';c.log('Each little wooden head is turned in anticipation. The three on the table under Stint are first in line.')
    })
    return false
  }
  option('shutbook','Shut the field book','Keep any plans or running class.',()=>{
    h.mode='';c.log('A little wooden nose comes very close to being caught.')
  })
  if(h.mode==='roads'){
    for(const [i,id] of h.success.entries()){
      add('boot'+id,'Step to '+c.place(id).name,{group:'Addresses '+(1+Math.floor(i/5)),hours:1,hint:'Take the little boot’s road from school.'},()=>{
        h.mode='';c.move(id);c.log('A vast, dark, warm room with a smell of feet. The other end opens onto '+c.place(id).name+'.')
      })
    }
    return true
  }
  if(h.success.length>=3)option('addresses','Read the addresses','Step directly to any successful station.',()=>{h.mode='roads';c.log('The names are in all the different hands of the little figures.')})
  if(h.trip){
    option('recallClass','Recall the class','Stop before the next delivery. No refund.',()=>{
      h.trip=null;h.stops=[];c.log('Three very small figures hang up their coats.')
    })
    return true
  }
  const {stops}=h,j=stops.length
  const simulated={}
  for(let i=0;i<j;i++){
    const id=stops[i],start=simulated[id]??f.bank[id][field[id][0]]
    simulated[id]=plan(f,field,id,f.pit.party[i],start).final
  }
  if(j<3){
    for(const [n,id] of Object.keys(field).entries()){
      const row=simulated[id]??f.bank[id][field[id][0]],r=plan(f,field,id,f.pit.party[j],row)
      add('send'+id,c.place(id).name+' · '+(r.pass?'work':'prepare'),{group:'Send '+bits[j]+' figure · '+(1+Math.floor(n/5)),hours:0,hint:r.text+' '+field[id][4]+'.'},()=>{
        stops.push(id);c.log(c.place(id).name+'. '+r.text+' Arrival uses the actual numbers then.')
      })
    }
  }
  if(j){
    option('eraseStop','Erase last stop','Keep earlier stops.',()=>{
      const old=stops.pop();c.log('The class sighs at the loss of '+c.place(old).name+'.')
    })
    const cost=c.wears('wordsHat')?{}:c.has('wordsInk')?{wordsInk:1}:{ink:1}
    const span=c.done('djinn:academy')||f.letter?3:4
    add('fieldtrip','Send out the class',{group,cost,hours:0,hint:'One stop every '+span+'h. Later spells or field jobs can change the outcome.'},()=>{
      h.trip={tasks:stops.map((id,i)=>[id,f.pit.party[i]]),span,at:c.hour+span,index:0}
      h.stops=[];h.reports=[];h.mode=''
      c.log('A little crocodile of pupils marches through the letter slot. '+dispatchNote(c))
    })
  }
  return true
}
