import {home,ids,choose,back,name,shape,gift,addTin} from './house.mjs'
import {guests,guestInit,settled,waiting,gifts,welcome} from './guests.mjs'
import {boatInit,boats,rescueView,pilotText,chapters} from './boat.mjs'
export const airInit=()=>({...boatInit(),...guestInit()})
export const airItems={
  tenementHelm:{name:'A window pilot’s hat',desc:'A rope brim thick enough to float a child.',tags:'hat rope garment waterproof',slot:'head',traits:{sail:2,rain:2,sight:1},value:24},
  tenementBell:{name:'Little bell of Basket End',desc:'Calling the people of two cities in to supper.',tags:'bell metal instrument',slot:'charm',traits:{lore:1,heart:1,speech:1},value:24}
}
const stage=f=>Object.keys(f.stays).length+f.sent.length
const done=f=>Array.from({length:9},(_,i)=>i).every(i=>settled(f,i))
const cost=c=>c.done('port:west')||c.done('port:citizen')?0:2
export function airMenu(c,add){
  const f=c.f
  if(f.week<3)return
  if(!f.charted)add('rain','Catch the rain falling up',{hours:0,hint:'There is a chair floating past the upper windows.'},()=>{
    f.charted=true;f.page='air'
    c.log('You put out a hand and come away with a palmful of seawater. Across the yard six women are leaning over the sills, all staring in the same direction. Someone in the water is calling for a boat.\n\n“We’ve lost the table before,” says Una. “Take off the bowls.”')
  })
  else choose(c,add,'air','The upper windows · '+stage(f)+' settled','air','Sail into the square mile of sky. Receive guests and find them homes.')
}
export const airNote=c=>{
  const f=c.f
  if(f.week<3)return ''
  if(!f.charted)return 'Catch the rain falling up at Basket End.'
  return (f.craft.length?'Your boat is still out in the sky. ':'')+
    (waiting(f).length?waiting(f).length+' need homes at the upper windows. ':'')+
    (done(f)&&!f.annex?'Hear the city under the boat.':'')
}
const trial=(f,j)=>f.beds.indexOf(j)
const status=(f,j)=>f.sent.includes(j)?'water road':settled(f,j)?'home with '+name(f.stays[j]):trial(f,j)<0?'waiting':'at supper with '+name(trial(f,j))
export function airView(c){
  const f=c.f,lim=3*chapters(c)
  return 'The upper windows · '+f.haul.length+'/'+lim+' ashore · '+stage(f)+' settled · '+f.tin+' tin.\n'+
    (f.haul.length?'Try a place for one supper or give them passage. Guests can wait safely in the old pantry.':'Launch the table with two people from one landing. Pick up passengers, then return to X. You may try again as often as you like.')+
    (done(f)&&!f.annex?'\nUnder the table the builder’s name is appearing in salt.':'')+
    (f.annex==='inn'?'\nAll six doors carry the mark of a house of refuge.':f.annex==='ship'?'\nEvery table in Basket End has its keel laid.':'')
}
function leave(f,j){
  if(trial(f,j)>=0)f.beds[trial(f,j)]=-1
}
export function passengerView(c){
  const f=c.f,j=f.passenger,[n,k,g,first,history,stay,gone]=guests[j]
  return n+' · '+status(f,j)+'\n'+first+' '+history+'\n\n'+(settled(f,j)?(f.sent.includes(j)?gone:stay+' '+name(f.stays[j])+' now shares '+g+'.'):
    'Needs '+k+' for one supper. If the host has everything, '+n+' will stay with them and share '+g+' permanently. Trying another door moves the guest. A bed already in use can be freed from its guest’s page.')
}
export function passenger(c,add){
  const f=c.f,j=f.passenger,[n,k,g]=guests[j]
  if(!settled(f,j)){
    for(const i of ids){
      if(f.beds[i]===j)continue
      const trial={...f,beds:f.beds.slice()}
      leave(trial,j);trial.beds[i]=j
      const need=shape(Object.create(c,{f:{value:trial}}),i).miss
      add('bed'+i,'Try a place with '+name(i),{hours:0,group:'One supper',hint:need.length?'Still need '+need.join(', ')+'.':'Ready for supper.',disabled:f.beds[i]!==-1?'Already hosting '+guests[f.beds[i]][0]+'.':''},()=>{
        leave(f,j);f.beds[i]=j;f.page='air'
        c.log('You fetch a spare bowl. '+name(i)+' shifts over a bit. Serve when the host has everything.')
      })
    }
    if(trial(f,j)>=0)add('unbed','Return to the pantry',{hours:0},()=>{
      leave(f,j);c.log('The bed is free again.')
    })
    const fare=cost(c)
    add('packet','Book a permanent place in Weighwater',{hint:fare+' tin. A second home on the water road, instead of a gift here. Cannot be undone.',disabled:f.tin<fare?'Scour the baths in the kitchen to earn tin.':''},()=>{
      f.tin-=fare;leave(f,j);f.sent.push(j);c.xp('heart',1)
      c.log(guests[j][6]);f.page='air'
    })
  }else if(!f.thank.includes(j)){
    const id=({water:'rope',lift:'wood',company:'ink',meals:'bread',quiet:'cloth',trade:'coin',sun:'oil'})[g]
    const qty=f.sent.includes(j)?3:1
    add('parcel','Open the parcel from '+n,{hours:0,hint:'Receive '+qty+' × '+c.item(id).name+'. Once per guest.'},()=>{
      c.give(id,qty);f.thank.push(j);c.log('The wrapping is salt-stiff and covered in thumbprints. Inside, neatly tied, your present.')
    })
  }
  if(c.state.flags.port?.sponsors?.[j])add('mail','Read the letter from '+n,{hours:0,hint:'One treat for all doors · '+g+'. Repeat after each supper.',disabled:f.guest?'Already serving a treat.':''},()=>{
    f.guest=g;c.log(guests[j][6]+' The new sponsor sends '+g+' up the water road.')
  })
  choose(c,add,'air','Back to the upper windows','air');back(c,add)
}
function air(c,add){
  const f=c.f
  choose(c,add,'boat',f.craft.length?'Return to the table at sea':'Take the table out','boat','Look at the flooded windows and choose your crew.')
  if(done(f)&&!f.annex)choose(c,add,'builder','Read the builder’s name','builder','Decide what becomes of the house.')
  if(f.annex&&f.giftWeek!==f.week){
    if(f.annex==='inn'){
      if(!f.guest)for(const k of new Set(ids.flatMap(i=>gifts(f,i))))add('lend'+k,'Borrow '+k+' from a guest',{hours:0,group:'The house of refuge',hint:'Treat every flat this supper.'},()=>{
        f.guest=k;f.giftWeek=f.week;c.log('Six chalk marks appear on the door. No one will lack '+k+' tonight.')
      })
    }else add('haul','Work the water road',{hours:3,hint:'Once per supper. Earn 1 coin per guest sent away, plus 4 tin.'},()=>{
      f.giftWeek=f.week;addTin(f,4);c.give('coin',f.sent.length);c.log('You take an evening boat through the lights over the upper town. In the windows the faces you know come out to see you home.')
    })
  }
  for(const j of f.haul){
    choose(c,add,'guest'+j,guests[j][0]+' · '+status(f,j),'passenger',
      c.state.flags.port?.sponsors?.[j]?'A letter brings '+guests[j][2]+' for supper.':settled(f,j)?f.thank.includes(j)?'See how they got on.':'A parcel for you.':'Needs '+guests[j][1]+', gives '+guests[j][2]+'.',()=>{f.passenger=j},settled(f,j)?(f.sent.includes(j)?'Beyond the river':'In the house'):'A place to stay')
  }
  back(c,add)
}
const builderView=c=>'“Made at the Eight Doors in the year of the long water.” When you lay your ear against the underside of the table, you hear a whole city asking to be let in.\n\nThe house was once a lifeboat built from the wood of a street at the mouth of the Orr. Every year somebody cut another plank off to make a bed. What do you want the next crew to find?'
function builder(c,add){
  const f=c.f
  for(const [k,label,limit,act,hint,text] of [
    ['inn','Give the house a permanent quay',Object.keys(f.stays).length,1,'Borrow one resident guest gift as a house treat every supper. Needs a resident guest.','In every room a tin cup is hung up on a nail by the window. When a stranger arrives, each family will give a little of whatever it has.'],
    ['ship','Send the house out under sail',f.sent.length,1,'Work the road once a supper for 4 tin and a coin per traveller. Needs a guest in Weighwater.','One evening the whole house leaves its neighbours and stands out to sea. At dawn you wake in the old pantry. The smell of bilge hangs about the beans.']
  ])add('end'+k,label,{hint:'Permanent. '+hint,disabled:limit<act?'No matching guests.':''},()=>{
    f.annex=k;c.mark('windows','Gave the upper windows a harbour');c.give('tenementBell');f.page='air';c.log(text+' Una takes down the little bell that used to call people in to eat and hands it over.')
  })
  choose(c,add,'air','Back to the upper windows','air')
}
export const airPages={air,passenger,builder,boat(c,add){boats(c,add,guests)},pilot(c,add){choose(c,add,'boat','Return to the boat','boat')}}
export const airViews={air:airView,passenger:passengerView,builder:builderView,boat:c=>rescueView(c,guests),pilot:()=>pilotText}
export const airEnd=welcome
