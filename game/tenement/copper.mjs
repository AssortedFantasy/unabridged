import {addTin,home,mate,choose} from './house.mjs'
import {works} from '../wright/local.mjs'
// Two closed pans share a jacket of steam. A work ticket claims its own
// pan's beats only. Search is bounded to eight beats and six orders per pan.
const tickets=[
  [
    ['Tea eggs','21',2,'Breadcloths bulge as Una ties them two at a time.'],
    ['Onion broth','123',3,'Even the children who pick the onions out ask for seconds.'],
    ['High dumplings','332',4,'Poke a hole in the top and it gives a little crow.'],
    ['Shoulder of goat','2342',6,'The red gravy seeps into the end grain of the board.'],
    ['Quince jelly','421',4,'You can read the small ads through a slice of it.'],
    ['Painted wedding cake','122341',9,'A dove with a dense little heart of sugar balances on the point.']
  ],
  [
    ['Cambric gloves','12',2,'The little fingers dry in the time it takes to pin them up.'],
    ['Blue aprons','321',3,'Water runs clear from six loops of blue.'],
    ['Bed ticks','342',4,'The ticking folds itself around Tess’s knees.'],
    ['Foundry smocks','4332',6,'The cuffs are a shade of white the men haven’t seen in years.'],
    ['Bunting','1232',5,'Flags enough to dress a frigate, folded to the size of a loaf.'],
    ['The marriage veil','223412',9,'Tess draws it through the eye of her wedding ring.']
  ]
]
const shop=['Una','Tess']
const open=(f,v)=>f.acts[2+v]>0
const limit=(f,v)=>f.acts[2+v]===9?6:5
export const copperInit=()=>({heat:'',orders:[[],[]],panWeek:-1,learn:[[],[]],copper:'',linen:false,parcel:false,firstBoth:false,paying:false})
export const copperItems={
  tenementApron:{name:'Two-pocket apron',desc:'White for the kitchen, blue for the laundry. Each pocket closes when the other opens.',slot:'body',traits:{craft:1,fire:2,rain:1},tags:'garment cloth linen',value:20}
}
function fuel(s){
  let cost=0,last=1
  for(const h of s){cost+=Math.max(0,Number(h)+1-last);last=Number(h)}
  return cost
}
const shifts=f=>f.copper==='twin'?8:6
const fire=c=>8+Number(c.f.friends['23']>0)+Number(c.rank('craft')>=4||c.past==='mill')+works(c,'forge',home)
const payout=(f,v)=>f.orders[v].reduce((n,[i])=>n+tickets[v][i][2],0)
function potential(f,v){
  if(!open(f,v))return []
  const list=[]
  for(const [i,[label,pattern,coin]] of tickets[v].slice(0,limit(f,v)).entries()){
    if(f.orders[v].some(([j])=>i===j))continue
    for(let p=f.heat.indexOf(pattern);p!==-1;p=f.heat.indexOf(pattern,p+1)){
      if(f.orders[v].every(([j,q])=>p>=q+tickets[v][j][1].length||q>=p+pattern.length))list.push([i,p,label,pattern,coin])
    }
  }
  return list
}
const booked=(f,v)=>f.orders[v].map(([i,p])=>tickets[v][i][0]+' at '+(p+1)).join(', ')||'nothing yet'
const labelList=(f,v)=>shop[v]+' · '+tickets[v].slice(0,limit(f,v)).map(([title,pat],i)=>title+' '+pat+(f.learn[v].includes(i)?' ✓':'')).join(' · ')
const joined=f=>f.orders.every(v=>v.length>0)
const coin=f=>payout(f,0)+payout(f,1)+(joined(f)&&mate(f,2)===3?2:0)
const flags=f=>[0,1].filter(v=>open(f,v))
const done=f=>f.panWeek===f.week
const best=f=>f.learn[0].length>=2&&f.learn[1].length>=2
export function copperView(c){
  const f=c.f
  return 'Two pans, one fire · '+(done(f)?'next shift after supper':f.heat.length+'/'+shifts(f)+' beats · fuel '+(fire(c)-fuel(f.heat)))+'.'+
    (f.copper==='own'?' Each side earns its own tin.':f.copper==='twin'?' Working the long shift.':'')+
    '\n'+flags(f).map(v=>labelList(f,v)).join('\n')+'\n\n'+
    (done(f)?'Paid out.':('Heat · '+(f.heat.split('').join(' ')||'starts at 1')+'\n'+flags(f).map(v=>shop[v]+' · '+booked(f,v)).join('\n')+'\nTake · '+coin(f)+' coin.'))+
    (flags(f).length<2?' Meet '+(open(f,0)?'Tess':'Una')+' to use the other pan.':
    f.copper?'':best(f)?' Agree the future of the shop here.':' Deliver two different orders per pan to settle the partnership.')
}
const clear=f=>{f.orders=[[],[]]}
export function copper(c,add){
  const f=c.f
  if(!done(f)){
    const last=Number(f.heat.at(-1)||1)
    if(f.heat.length<shifts(f))for(let h=1;h<=4;h++){
      const s=f.heat+h,amount=fuel(s)-fuel(f.heat)
      const preview=flags(f).flatMap(v=>potential({...f,heat:s},v).filter(([,p,,pat])=>p+pat.length===s.length))
      add('heat'+h,'Set heat '+h+' · '+amount+' fuel',{hours:0,group:'Fire',hint:preview.length?'Finishes '+preview.map(t=>t[2]).join(' and ')+'.':'+1 fuel per beat, plus any rise or minus any fall. Never below zero.',disabled:h>last+2?'Can only rise two at a time.':fuel(s)>fire(c)?'Too little fuel.':''},()=>{
        f.heat=s;c.log('Heat · '+s.split('').join(' ')+'. '+(fire(c)-fuel(s))+' fuel left.')
      })
    }
    if(f.heat)add('backheat','Lift last beat',{hours:0,hint:'Clears both order lists. Restores spent fuel.'},()=>{
      f.heat=f.heat.slice(0,-1);clear(f);c.log('You put the counters back in the box.')
    })
    for(const v of flags(f)){
      for(const [i,p,label,pat,n] of potential(f,v))add('pan'+v+i+p,label+' · beats '+(p+1)+'–'+(p+pat.length),{hours:0,hint:n+' coin · heat '+pat,group:shop[v]+'’s pan'},()=>{
        f.orders[v].push([i,p]);c.log(label+' for '+n+' coin.')
      })
      for(const [i] of f.orders[v])add('pull'+v+i,'Lift '+tickets[v][i][0],{hours:0,group:shop[v]+'’s pan'},()=>{
        f.orders[v]=f.orders[v].filter(([j])=>j!==i);c.log('Beats released.')
      })
    }
    if(coin(f))add('fire','Fire the copper · '+coin(f)+' coin',{hours:3,group:'At the counter',hint:'Settle the listed orders. One shift per supper. Both pans earn 2 extra coin if Una and Tess are landing mates.',disabled:fuel(f.heat)>fire(c)?'Restore your Craft or forge, or lift the last beat.':''},()=>{
      const n=coin(f),which=flags(f).filter(v=>f.orders[v].length)
      for(const v of which){
        for(const [i] of f.orders[v])if(!f.learn[v].includes(i))f.learn[v].push(i)
        c.log(tickets[v][f.orders[v][0][0]][3])
      }
      if(joined(f)){
        f.firstBoth=true
        if(c.items.clothKilim&&!f.linen){
          f.parcel=true;c.log('Take a sample of the work to the Show Flat in the Draper’s Yard. The sisters might put in a good word.')
        }
      }
      c.give('coin',n);c.xp('craft',2)
      addTin(f,which.length*(f.copper==='own'?3:1))
      c.log('You take '+n+' coin. The women split the rest. The next shift can start after supper.')
      clear(f);f.heat='';f.panWeek=f.week
    })
  }
  if(!f.copper&&best(f)){
    for(const [k,l,h,t] of [
      ['own','Divide the old business','Each pan earns 3 tin. Una shares trade, Tess shares lift.','Tess will take the name, Una will take the narrow strip of street nearest the gate. They count the serving spoons out into two neat heaps and spend a long time deciding who gets the little blue one.'],
      ['twin','Sign on the two night crews','Eight beats a shift. Una shares quiet, Tess shares meals.','“I won’t sleep under the same roof again,” says Tess. “You do already,” says Una. Tess allows this. When the night shift comes in they are bent over the same small paper, signing in the order in which they came to the house.']
    ])add('copper'+k,l,{group:'Two new names',hint:'Permanent. '+h,disabled:k==='twin'&&!f.friends['23']?'Get Una and Tess together at the washing up.':''},()=>{
      f.copper=k;f.boon[2]=k==='twin'?'quiet':'trade';f.boon[3]=k==='twin'?'meals':'lift';f.acts[2]=9;f.acts[3]=9
      c.give('tenementApron');c.mark('steam','Put two women back in business');c.log(t+' You get the first apron.')
    })
  }
  choose(c,add,'steam','How the pans work','steam','Read the orders and plan heat.',()=>{},'At the counter')
}
export const steamView='Make a row of heat settings. Each beat costs one fuel plus the rise in heat from the last beat, starting at heat 1. A drop is free. You can rise at most two per beat. Eight fuel, plus one for Craft 4 or a millwright background and one for Una and Tess’s friendship. A local Open Bench forge adds its grade.\n\nFit a ticket to a matching run of digits. Both pans get the same heat, so they can work at once. For example, 1 2 3 2 1 lets you book onion broth in the kitchen and blue aprons in the wash. Each ticket once a shift. Lift tickets or beats freely. Fire to get paid. The ticks show different orders already delivered.'
export function copperAway(c,add){
  const f=c.f
  if(c.at==='clothFlat'&&f.parcel&&!f.linen)add('cloth','Show the work from Basket End',{hint:'Take a package home to Tess for a permanent house benefit.'},()=>{
    f.linen=true;f.parcel=false
    c.log('You lay the two samples on the windowsill. One keeps its shape in the direct light, the other begins to smell strongly of onions. The sisters pack you off with a roll of unbleached linen and a letter of introduction.')
  })
}
export function parcel(c,add){
  const f=c.f
  if(f.linen&&!f.commons.includes('sun'))add('hang','Hang the linen from the Show Flat',{hours:2,hint:'Thin the awnings to give every flat sun permanently.'},()=>{
    f.commons.push('sun');c.log('Light falls into the lower rooms. One man who has lived here twenty years spends all morning looking at his feet.');c.mark('linen','Brought sunlight to the lower rooms')
  })
}
