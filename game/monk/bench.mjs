import {styles} from './common.mjs'
import {schools,found,stops,stopNames,recruits,chartered,keepers,wardens,local,localScene,usable} from './houses.mjs'
import {departures,trip,tripView,tripNote,varied} from './convoy.mjs'

import {oldScene,oldBench,status,choiceLeft} from './old.mjs'
import {shiftScene,offerShift,household,rotaNote} from './shift.mjs'
const staffCard=(l,i)=>{
  const a=schools[i],p=l.staff[i]
  return a.name+' • '+(p.lesson<0?'meet in '+stopNames[a.at]:styles[p.lesson]+' • '+p.skill.join('/')+' • '+p.served.length+' trips • '+p.care+' care')+(l.lead===i?' • leads':'')
}
const progress=l=>chartered(l)+' houses • '+l.stores+' stores • '+varied(l)+' different passengers'
const map=l=>stopNames.map((n,i)=>n+' • '+(l.found[i]===-1?'empty':keepers[l.found[i]][0])).join('\n')
export function benchView(c){
  const f=c.f,l=f.line
  if(!l.begun)return c.at==='mkLong'?f.scholar<0?'At the dry ferry, give the other oar to a student. Come back to this end of the bench when that pupil has a letter for you.':'A letter in '+wardens[f.scholar]+'’s hand has been left on the bench.':''
  if(c.at!=='mkLong'){
    const local=localScene(c)
    return [tripView(c),local].filter(Boolean).join('\n\n')
  }
  if(l.work)return tripNote(l)+' You can return to them by any route.'
  if(l.mode==='rota')return shiftScene(f)
  const older=oldScene(c);if(older)return older
  if(l.mode==='map')return progress(l)+'\n\n'+map(l)+'\n\nAt any empty stop choose Open a rest house. Each site takes one permanent building. At three houses your letter will let you ride a relay between neighbours. The crew can use food, dry cloth and metal from your pack.'
  if(l.mode==='crew')return 'Root / Rain / Hollow\n'+schools.map((_,i)=>staffCard(l,i)).join('\n')+'\n\nFind the next carrier in person at the named stop. Take the same carrier on two different journeys to hear their plans.'
  if(l.mode==='board')return staffCard(l,l.lead)+'\n\nLead the chair along the marked route. Time matters for pay. A late arrival still counts. The household will keep the chair safe if you travel away during a journey. Work at the new rest houses, equip gear or change the weather by waiting.'
  return progress(l)+'\n\n'+(l.lead<0?'Find a carrier in Kettle Country, on Brackenford Green, in the Pale Reach or on the High Drovers’ Road.':staffCard(l,l.lead))+'\n\nYour old pupil '+wardens[f.scholar]+' wants three permanent rest houses, three different passengers and a trained carrier ready to stay on the road.'
}
function supplies(c,add,l){
  const cloth=usable(c,['cloth','linen','wool','canvas'])[0],timber=usable(c,['wood','hardwood'])[0]
  if(cloth&&!c.has('mkWrap'))add('wrap','Stitch a carrier’s wrap',{group:'Fitters',hours:Math.max(1,6-c.rank('craft')),cost:{[cloth]:1},hint:'Use '+c.item(cloth).name+'. Wear it for rain and cold.'},()=>{
    c.give('mkWrap');c.xp('craft');c.log('A thick roll across the back of the neck. With the ties pulled tight you can still raise both arms.')
  })
  if(timber&&!c.has('mkStick'))add('stick','Shape a walking stick',{group:'Fitters',hours:Math.max(1,5-c.rank('wild')),cost:{[timber]:1},hint:'Use '+c.item(timber).name+'. Wear it for speed.'},()=>{
    c.give('mkStick');c.xp('wild');c.log('The grain runs up to the end of the grip and out to the tips of your fingers.')
  })
  add('duty','Take the night watch',{group:'Fitters',hours:6,hint:'Add three stores. Bring the chair crew food or save for construction.'},()=>{
    l.stores+=3;c.log('Two of the lamps go out in the night. You trim the wicks and listen to the water in the kettle. At first light the tailor signs out a parcel of oil and bread.')
  })
}
export function bench(c,add){
  const f=c.f,l=f.line
  if(!l.begun){
    if(c.at==='mkFerry'||c.at==='mkLong')found(c,add)
    return
  }
  if(c.at!=='mkLong'){
    trip(c,add);local(c,add);household(c,add)
    return
  }
  if(l.work)return
  if(['crew','map','board'].includes(l.mode)){
    add('register','Back to the long bench',{group:'Duty book',hours:0},()=>{l.mode='';l.opened=-1;c.log('You put the duty book back.')})
    if(l.mode==='map')supplies(c,add,l)
    if(l.mode==='crew'){
      recruits(l).forEach(i=>{
        if(i!==l.lead&&(l.chapter!==2||l.staff[i].life!==-1))add('runner'+i,'Choose '+schools[i].name,{group:'Take the lead',hours:0},()=>{
          l.lead=i;c.log(schools[i].name+' tries the length of the straps on the chair.')
        })
      })
    }
    if(l.mode==='board')departures(c,add)
    return
  }
  if(l.mode!=='future'&&offerShift(c,add))return
  if(oldBench(c,add))return
  for(const [k,label,hint] of [
    ['map','Houses and supplies','Check sites, cut gear or earn stores.'],['crew','The carriers','Find or choose a pupil.'],['board','Offer a passage','Choose a passenger and set out.']
  ])add('line'+k,label,{hours:0,group:'The long bench',hint,disabled:k!=='board'?'':l.lead<0?'Train a carrier on the road.':l.chapter===2&&choiceLeft(l)?'Hear the elders first.':l.chapter===3&&!l.end?'Sign the charter first.':''},()=>{
    l.mode=k;l.opened=-1;c.log(label+'.')
  })
}
export function benchNote(f){
  const l=f.line
  if(!l.begun)return f.scholar>=0?'Read a letter at the long bench.':''
  if(l.work)return tripNote(l)
  if(l.tryout)return 'Finish the lesson with '+schools[l.tryout.id].name+' in '+stopNames[schools[l.tryout.id].at]+'.'
  if(rotaNote(f))return rotaNote(f)
  if(l.end)return ''
  return status(l)||'Long bench • '+progress(l)+'.'
}
