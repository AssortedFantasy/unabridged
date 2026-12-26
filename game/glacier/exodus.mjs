import {houses} from './houses.mjs'
import {routes,conflicts,string,docks,boat} from './timetable.mjs'
import {mouth} from './river.mjs'
import {preview,addressBook} from './district.mjs'

// Roster lives in f.book until a tide is actually run. Route IDs are stable.
export const houseCount=f=>Object.keys(f.houses).length
const planned=f=>Object.keys(f.book)
const needed=(f,i)=>f.festival||!(i in f.houses)
const pending=f=>houses.map((_,i)=>i).filter(i=>needed(f,i)&&!(i in f.book))
const free=f=>routes.filter(r=>planned(f).every(i=>!conflicts(r,routes[f.book[i]])))
const tag=r=>r.sun+' sky · '+r.night+' cave · '+r.flips+' turn'+(r.flips===1?'':'s')
const paper=f=>planned(f).sort((i,j)=>routes[f.book[i]].a-routes[f.book[j]].a).map(i=>houses[i].name+' — '+string(routes[f.book[i]])).join(' / ')
const leave=f=>{f.office='';f.selected=null}
export function planText(c){
  const f=c.f
  if(!f.office)return
  const h=houses[f.selected]
  return [
    (f.festival?'Procession practice':'The lift of Tongue · '+houseCount(f)+' ashore')+' · '+planned(f).length+' booked, '+pending(f).length+' waiting.',
    h?h.name+' · '+h.rule+'. '+h.want:'Each house needs a slab on Cloud, Horse and Birch, then a southern landing. The clerk has worked out every crossing that fits. You choose who gets which passage. The number after @ is the beat of boarding. Each slab and each landing time at a given dock can serve only one house per tide.',
    paper(f),
    !f.festival?addressBook(f):'',
    f.festival?'Fit all nine together for the procession. Practice leaves the actual neighbourhoods unchanged.':'Launch any number. Waiting families are safe on the roof. The houses you send will put down roots at their new docks. A fresh tide frees all the slabs again.'
  ].filter(Boolean).join('\n\n')
}
function setHouse(f,i){
  f.selected=i;f.office='dock';f.page=0
}
function launch(c){
  const f=c.f,n=planned(f).length
  f.t+=18+(18-f.t%18)%18
  if(f.festival){
    if(c.mark('procession','Danced all nine houses across the Pother')){c.give('glacierSwan');c.xp('lore',5)}
    c.log('The lanterns come across in the order you gave, full-size houses made of rice paper and each carrying a single child. In the deep dark of the cave you can see the stars through the gap between the lanes. For a whole beat everybody on shore forgets to breathe.')
  }else {
    f.tides++
    const order=planned(f).sort((i,j)=>routes[f.book[i]].e-routes[f.book[j]].e)
    for(const i of order){
      f.houses[i]=f.book[i]
      c.log(docks[routes[f.book[i]].dock]+' · '+houses[i].land)
    }
    c.give('coin',n*2);c.xp('craft',Math.min(4,n))
    if(houseCount(f)===houses.length){
      c.mark('lift','Moved a town across the ice')
      if(f.tides===1)c.mark('one','Emptied Tongue in a single tide')
      c.give('glacierDoor')
      c.log('The street fills for the last time. The woman in the gold mask locks her front door, takes it off its hinges and hands it to you. “Only fair. You were the last person to knock.”\n\nVisit your new districts on the south wall. The children are building lanterns of the houses for a procession. They want you back at Tongue to time it.')
    }else c.log('The dock hands plane the grooves flat again. '+pending(f).length+' houses left. The porter hands you '+n*2+' coin.')
  }
  f.book={};leave(f);f.festival=false
}
export function councillors(c,add){
  const f=c.f
  if(!f.town||f.p!==mouth)return false
  const group='The house boats', zero={group,hours:0}
  if(!f.office){
    const complete=houseCount(f)===houses.length
    add('desk',complete?'Time the lantern procession':'Draw up a sailing order',{...zero,hint:complete?'Try to carry all nine houses in one tide.':'Lift the houses out of the water. '+houseCount(f)+' of nine ashore.'},()=>{
      f.office='list';f.festival=complete;f.menu=''
      if(!f.speech){
        f.speech=true
        c.log('“How do you propose to carry a building over a bucket line?” The woman in the mask thumbs a drop of water off your chin. “On this river we have a much better way.”\n\nThe houses are built like boats. The moment a piece of ice comes past you can drive a prow into it, cutting a groove. At each crossing of the lanes, a crew with pikes can slide the whole house south onto fresh ice. She spreads her skirts on the table. On the silk lining she has drawn every possible journey.')
      }else c.log('The clerk spreads her skirts on the table.')
    })
    return false
  }
  const open=free(f),h=houses[f.selected]
  if(!h){
    for(let i of pending(f)){
      const house=houses[i],ways=open.filter(house.fit).length
      add('house'+i,house.name+' · '+ways+' routes',{group:i<5?'House boats':'House boats · upper street',hours:0,hint:house.rule+'.',disabled:ways?'':'Cancel a booking or sail with the current list.'},()=>{
        setHouse(f,i);c.log(house.want)
      })
    }
    for(const i of planned(f))add('undo'+i,'Cancel '+houses[i].name,{hours:0,group:i<5?'Bookings':'Bookings · upper street',hint:string(routes[f.book[i]])},()=>{
      delete f.book[i];c.log('The clerk rubs out a chalk mark.')
    })
    if(planned(f).length){
      const beats=18+(18-f.t%18)%18
      add('sail',f.festival?'Light the lanterns':'Launch the booked houses',{group,hours:beats,hint:'Wait for the river to line up, then run the full tide. '+beats+' beats in all.'+(f.festival?'':' Permanent addresses, 2 coin per house.'),disabled:f.festival&&pending(f).length?'All nine lanterns must sail together.':''},()=>launch(c))
      add('wipe','Clear all bookings',zero,()=>{f.book={};c.log('A fine dust of chalk settles on the table.')})
    }
  }else{
    const fits=open.filter(h.fit)
    if(f.office==='dock'){
      for(const d of [0,4,8]){
        const n=fits.filter(r=>r.dock===d).length
        add('port'+d,'Land at '+docks[d]+' · '+n,{...zero,hint:preview(f,f.selected,d)||['West district. Close to the dark.','Central district. The bucket lift.','East district. Long daylight.'][d/4],disabled:n?'':'No open route meets the request.'},()=>{
          f.dock=d;f.office='cloud';f.page=0;c.log('Land at '+docks[d]+'. Choose a launch slot on Cloud.')
        })
      }
    }else{
      const possible=fits.filter(r=>r.dock===f.dock)
      if(f.office==='cloud'){
        for(const a of new Set(possible.map(r=>r.a))){
          const by=possible.filter(r=>r.a===a)
          add('send'+a,'@'+a+' · '+boat(by[0].hulls[0])+' to '+docks[f.dock],{group:a<7?'Cloud · early':'Cloud · late',hours:0,hint:by.length+' passages. Arrival beats '+[...new Set(by.map(r=>r.e))].sort((a,b)=>a-b).join(', ')+'.'},()=>{
            f.depart=a;f.office='listings';f.page=0;c.log('The clerk lays a nail on the departure mark.')
          })
        }
      }else{
        const options=possible.filter(r=>r.a===f.depart)
        for(const r of options.slice(f.page*6,f.page*6+6)){
          const remaining=open.filter(o=>!conflicts(r,o))
          const blocked=pending(f).filter(i=>i!==f.selected&&open.some(houses[i].fit)&&!remaining.some(houses[i].fit))
          add('book'+r.id,string(r),{group:'Book a passage · '+(f.page+1)+'/'+Math.ceil(options.length/6),hours:0,hint:tag(r)+(blocked.length?'. Leaves no passage this tide for '+blocked.map(i=>houses[i].name).join(', '):'')},()=>{
            f.book[f.selected]=r.id;f.office='list';f.selected=null;c.log(h.name+' · '+string(r))
          })
        }
        if(f.page)add('prev','Previous six passages',zero,()=>{f.page--;c.log('The clerk turns back a fold.')})
        if(options.length>6*(f.page+1))add('next','Next six passages',zero,()=>{f.page++;c.log('The clerk spreads another fold.')})
      }
      add('earlier','Change '+(f.office==='cloud'?'landing':'departure'),zero,()=>{f.office=f.office==='cloud'?'dock':'cloud';c.log('You move the nail.')})
    }
    add('cancel','Choose another family',zero,()=>{f.office='list';f.selected=null;c.log('The nail goes back in the box.')})
  }
  add('break','Leave the table',{...zero,hint:'Keep all bookings.'},()=>{leave(f);c.log('The clerk pins her skirts up clear of the water.')})
  return true
}
