// The rows are requests, in door order. Minus means entering from the right.
// A hit changes that face immediately, even if the rest of the request fails.
import {zone,centre,name,neighbours} from './land.mjs'
import {draw,itinerary,tourNote} from './tour.mjs'
import {wallet} from './clock.mjs'
import {menu} from './ui.mjs'

export const fair=()=>({at:'',hook:-1,row:'',pin:-1,posters:{},rail:0,night:false,cast:{},printed:false,last:'',reverse:false})
const signs='AWBKDM',opposite='WAKBMD'
const faces=['Apple tree','Wolf','Boxers','Kiss','Drums','Moon']
const keys='A apple ↔ W wolf · B boxers ↔ K kiss · D drums ↔ M moon'
const bills={
  quay:['AB -WD KM','Puntmen / ferrygirls / widowers','The widowers stand very straight in their good black hats. At the kiss they lower them together.'],
  market:['KD -AWM MB','Lace hands / butchers / beadles','A butcher applauds so hard a gold ring comes off one thumb and has to be fished out of the workings.'],
  free:['-BK WMA -WD','Sparring partners / apprentices / bank guard','The two boxers have an audience of two boxers. All four duck at exactly the same moment.'],
  woods:['DDW -KAW AW -AB','Keepers / coppicers / poachers / scouts','The hounds sleep through the drums and go mad for the scent of varnish on the apples.'],
  fen:['-BKA ABM -DDW WMK','Net menders / peat cutters / washerwomen / wick girls','There is a real moon in the water just below the tin one. The girls are betting on which will rise first.'],
  ruin:['WKA -MWM BAD -MK','Masons / novices / veterans / cooks','Six old soldiers in a line, all tapping the feet they still have to the march.'],
  coast:['-WBD MKA -WKA BBA','Oyster wives / pilots / wreckers / pilots’ sons','A pilot asks leave to carve his name and hers in the first wagon. His sons ask leave to cross it out.'],
  spire:['KMD -WDB BWA -MM','Scaffolders / lamp boys / masons / watch','A whole crowd has been watching for free from the roof. They lower a hat full of money on a rope.'],
  pass:['-WDA MAM -DBM DK','Goatherds / farriers / drovers / carters','The goat in the front row stays to help clear up. Three painted leaves are missing.'],
  high:['BDW -KAW AMW -AD','Ice cutters / tent crew / weather readers / skaters','Outside the tent the frost has fallen hard. The boxers have to thaw before they can be separated.'],
  under:['AMW -DBK DKA -WMW','Lamp fishers / caulkers / ferrymen / pilgrims','The last pilgrims give the wolf the smallest lamp of all to keep the dark away.'],
  court:['-WBD MKA -WKA BBA','Footmen / petitioners / ushers / judges','Half the jury have taken to wearing little tin moons in their lapels.'],
  still:['DWD -WMB MKA -MA','Bellmen / bearers / newly dead / mourners','An old man asks what it cost to get in again. A younger man, walking through the side of the van, tells him it is still free.']
}
const roads=[
  ['AB -WD KM','Boys / girls / neighbours','The children have learned how to whistle the wolf down from the hill.'],
  ['BDW -KAW AMW -AD','Smiths / vintners / crews / stewards','A kettle of cider is always on here. When the last child has gone they put something stronger in.'],
  ['KMD -WDB BWA -MM','Cleaners / coachmen / porters / watch','The watch turn a blind eye to the closing bell. You keep the light on for the sweepers.'],
  ['DWD -WMB MKA -MA','Tailors / drovers / lenders / debtors','The tailors sell scraps the colour of the painted sky. By morning they have traded hands three times.'],
  ['AMW -DBK DKA -WMW','Sailors / hawkers / sailors’ wives / cooks','The little boxer gets a red shirt from a man in a very similar red shirt.']
]
// Bea keeps a standard plan. Give one hint at a time, without a search
// through six-to-the-six alternative bills on each rehearsal.
const prompt={quay:'ABDMKW',market:'KMDWBA',free:'WDMKAB',woods:'DWDAKW',fen:'AADKMB',ruin:'WMKADM',coast:'ADKBAW',spire:'KWBMWD',pass:'MADWBM',high:'BWDAKW',under:'AKMBDW',court:'ADKBAW',still:'DBMWWD'}
const standard=r=>r.night?'KDWMAB':prompt[r.at]||['ABDMKW','BWDAKW','KWBMWD','DBMWWD','AKMBDW'][zone.findIndex(z=>z.ids.includes(r.at))]
const finale=['KMB -AWD BMW -KD KDA','Bea / Els / Kip / Till / Edna','Bea stands outside, taking tickets from five people who can all open the cash box themselves.']
const kids={
  free:['Els','K','The kiss was a bet with the stable boy. “He was very sweet. I would rather not be doing it on the high road for the rest of my life.”','I want to pick my own partner. Give me the tools.','A second girl takes the stable boy’s place. They have a little table to themselves on a station platform. A train goes past. Nothing else moves.'],
  fen:['Kip','W','“She painted me with teeth and a tail because I was the one who bit. You should have seen how they made me do it.” Kip has a long thin scar under his lip.','Give me the teeth. The rest can stay.','He makes the wolf open its mouth to show a perfectly ordinary pink tongue. A small boy climbs inside and looks round.'],
  ruin:['Till','D','Till is a great husk of a man with two little sticks through his belt. “I remember the sound through the pillow. I don’t remember ever being in a parade.”','I would like to hear the end of the tune.','The drummer breaks ranks. A door opens at the end of the row. He goes inside and the sticks fall quiet.']
}
const asText=(row)=>row.split('').join(' ')||'empty'
const full=f=>Object.keys(f.posters).length
const reunion=f=>Object.keys(f.cast).length===3
const home=f=>f.at==='quay'||f.at==='spire'
const report=f=>f.night?finale:bills[f.at]||roads[zone.findIndex(z=>z.ids.includes(f.at))]
export function fairNote(c){
  const r=c.f.fair
  if(c.f.through.live)return tourNote(c)
  return r.at?'Six Wagons · '+centre(c,r.at)+(r.hook>=0?' · booked on '+name(c.f.fleet[r.hook]):'')+' · '+full(r)+(full(r)===1?' poster.':' posters.'):''
}
const friends=r=>Object.entries(kids).map(([k,[n]])=>n+' · '+(r.cast[k]||({free:'Lorn',fen:'Candle Fen',ruin:'Saint Orra’s Keep'}[k]))).join(' / ')
export function fairScene(c){
  const f=c.f,r=f.fair
  if(!r.at)return 'Bea Parr owns six small vans and one exhausted horse. In each van a mechanical scene plays for a penny, then turns over to show a different scene on the back. “Put us on the road,” she says. “I’ll give you the gate if you let me choose the bill.”\n\nTake on the show here for free. Tow it on your actual departures or pull it over a road by hand.'
  if(f.through.live)return fairNote(c)+' See the through show for further bookings.'
  if(f.page==='fairRoad')return fairNote(c)+' · '+r.rail+' trailer legs.'+'\n\nHitch to a vehicle here for its next complete leg, even on a river. The six little vans fold up on a single trailer. No bulk charge. You stay behind. Keep the vehicle at this station until loading. Or take the shaft and walk with the show.'
  if(f.page==='fairCast')return fairNote(c)+'\n\n'+(r.printed?r.last:'“The first things she made were copies of her children,” says Edna. “Kept them small. Watch them in the frames. Then go see the real ones.”\n\nWin a poster where each of Bea’s children lives. Ask them what to do with the old scenes. Bring all three answers back to Orr Ferry or Twelve Towers for a family showing.')+'\n'+friends(r)+(kids[r.at]&&!r.cast[r.at]?'\n\n'+kids[r.at][2]+' “'+kids[r.at][3]+'”':'')
  if(f.site!==r.at||r.hook>=0)return fairNote(c)+'\n\n'+(r.hook>=0?'Booked for one leg.':'Go to the show’s carrier office to set up.')+(full(r)?'\n'+friends(r):'')
  const [orders,names]=report(r),q=draw(r.row,r.pin,orders,r.reverse,f.magic.plates)
  return fairNote(c)+'\n'+keys+(Object.keys(f.magic.plates).length?' · Changes '+Object.entries(f.magic.plates).map(([k,v])=>k+'→'+v).join(' '):'')+'\n\n'+(r.night?'Family night · ':'')+names+'\nOpening row · '+asText(r.row)+(r.pin>=0?' · brake on '+(r.pin+1):'')+'\n'+q.trace.join('\n')+
    '\n\nGroups enter one at a time from the arrow’s tail. Each takes the first matching scene, flips it and walks on looking for the next letter. Changes carry over to the next group. Finish everyone’s list for a poster.'+
    (!r.night&&r.posters[r.at]?' Already posted here.':!full(r)&&r.at==='quay'?' Try A, B, D, M, K, W.':'')
}
export function fairActions(c,add){
  const f=c.f,r=f.fair
  const nav=(k,label,hint)=>menu(c,add,k,label,k,hint,'Six Wagons')
  if(!r.at){
    add('fairJoin','Take on Bea’s Six Wagons',{hours:0},()=>{
      r.at=f.site;c.log('The vans will go end to end in a lane. Bea sets out the faces on a blanket to choose from. You can use the same pattern as often as you like.')
    })
    return
  }
  if(f.through.live){
    nav('fairTour','Check the through show','Inspect or cancel remaining legs.')
    return
  }
  if(f.page!=='fair')nav('fair','Back to the bill')
  if(f.page==='fairCast'){
    const k=r.at,child=kids[k]
    if(f.site!==k||r.hook>=0)return
    if(child&&!r.cast[k]){
      const [who,sign]=child
      const note=r.posters[k]?'':'Earn this town’s poster first.'
      add('fairRewrite','Let '+who+' rework the scene',{disabled:note||(c.rank('craft')<3&&f.cash<2?'Need two company coin.':''),hint:'Permanent. Keep their new scene at the family night. Costs two company coin or Craft 3.'},()=>{
        if(c.rank('craft')<3)wallet(f,-2)
        r.cast[k]='author';c.log(child[4]);c.xp('craft',2)
      })
      add('fairRetire','Give '+who+' the original',{hours:0,disabled:note,hint:'Permanent. The public show uses a stock copy for '+sign+'. The old image stays out of family night. Receive a signed release.'},()=>{
        r.cast[k]='retired';c.give('fleetRelease');c.log(who+' puts it gently into a box lined with wool. The painted face is turned in.');c.xp('heart',2)
      })
    }
    if(!r.printed&&reunion(r)&&home(r))add('fairNight','Call the family to the vans',{hours:0},()=>{
      r.night=true;f.page='fair';c.log('They all come. Edna brings an enormous cake tied to the back of a cab.')
    })
    return
  }
  if(r.hook>=0){
    add('fairDrop','Cancel the trailer booking',{hours:0,disabled:f.fleet[r.hook].load?'Already travelling.':''},()=>{r.hook=-1;c.log('The vans stay at the roadside.')})
    return
  }
  if(f.site!==r.at){
    if(full(r))nav('fairCast','Family addresses')
    return
  }
  if(f.page==='fairRoad'){
    for(const to of neighbours(c,r.at)){
      const fast=c.trait('haul')>=2||c.has('fleetHorse')
      add('fairGo'+to,'Walk the vans to '+centre(c,to),{hours:fast?2:4,group:'Tow by hand',hint:'Leave the office with the show. Haul 2 or an Alder mare halves the time.'},()=>{
        f.through=itinerary();r.at=to;r.night=false;c.move(to)
        c.log('At '+centre(c,to)+' Bea counts the six vans under her breath. Find the show in the local carrier office.')
      })
    }
    for(const v of f.fleet)if(v.at===r.at&&!v.load){
      add('fairTow'+v.id,'Hitch to '+name(v),{hours:0,hint:'Use the next leg. Authorise a run yourself in Vehicles.',group:'One leg'},()=>{
        r.hook=v.id;r.night=false;f.page='home';c.log('Six pairs of wheels come off. The vans slip one inside another like a conjuror’s cups. Unload at the next scheduled stop.')
      })
    }
    return
  }
  if(Object.keys(r.cast).length)nav('fairLamp','Reverse plates and coach lantern','Change the picture that follows a family scene.')
  if(full(r))nav('fairTour','Arrange a through show','Play one row on several scheduled services.')
  nav('fairRoad','Take the show on the road','Go with the vans or hitch to an actual service.')
  if(full(r))nav('fairCast','The faces in the wagons','Find Bea’s grown children and hear their requests.')
  if(r.night)add('fairDay','Go back to the public show',{hours:0},()=>{r.night=false;c.log('Bea puts the special bill away.')})
  if(r.row.length<6)for(let i=0;i<6;i++){
    const sign=signs[i]
    add('fairAdd'+sign,sign+' · '+faces[i],{group:'Append a scene',hours:0,hint:'Turns into '+opposite[i]+'.'},()=>{r.row+=sign;c.log(asText(r.row))})
  }
  add('fairWrite','Set the whole row',{hours:0,group:'Set the row',input:{label:'Up to six letters · A W B K D M',initial:r.row,limit:18},hint:'Keep the brake on its numbered position if possible.'},value=>{
    const letters=(value||'').toUpperCase().replace(/[ ,.-]/g,'')
    if(!/^[AWBKDM]{1,6}$/.test(letters)){c.log('Use one to six letters from A W B K D M. The old row stays.');return}
    r.row=letters;if(r.pin>=r.row.length)r.pin=-1
    c.log('Bea marks the ground in chalk · '+asText(r.row)+'.')
  })
  if(!r.night&&r.posters[r.at]&&r.posters[r.at]!==r.row){
    add('fairRecall','Read back the local poster',{hours:0,group:'Set the row',hint:'Recover the original row. Keeps current plates and entrances.'},()=>{
      r.row=r.posters[r.at];if(r.pin>=r.row.length)r.pin=-1
      c.log('The original opening pictures · '+asText(r.row)+'.')
    })
  }
  add('fairPrompt','Ask Bea for one letter',{hours:0,group:'Set the row',hint:'One working pattern with ordinary pairs, doors and no brake.'},()=>{
    const row=standard(r),i=[...row].findIndex((ch,n)=>ch!==r.row[n])
    const extra=r.pin>=0||r.reverse||Object.keys(f.magic.plates).length?' Take off the brake, restore ordinary pairs and use the original entrances.':''
    c.log((i<0?'“That’s the row I had in mind.”':'Bea touches the ground at wagon '+(i+1)+'. “I’d put '+row[i]+' here.”')+extra)
  })
  if(r.row){
    add('fairUndo','Remove the last scene',{hours:0,group:'Set the row'},()=>{
      r.row=r.row.slice(0,-1);if(r.pin>=r.row.length)r.pin=-1;c.log('Bea wheels a van out of line.')
    })
    add('fairReset','Clear the row',{hours:0,group:'Set the row'},()=>{r.row='';r.pin=-1;c.log('The lane is clear.')})
    if(c.done('canal:organ')||r.rail>=2||c.has('fleetRelease')){
      add('fairPin','Move brake · '+(r.pin+1===r.row.length?'off':'wagon '+(r.pin+2)),{hours:0,group:'Set the row',hint:'Prevent a single wagon turning over.'},()=>{
        r.pin=r.pin+1===r.row.length?-1:r.pin+1;c.log(r.pin<0?'Free running.':'A brake shoe under van '+(r.pin+1)+'.')
      })
    }
    if(c.done('canal:cross')||r.rail>=3)add('fairFlip','Swap the entrances',{hours:0,group:'Set the row',hint:'Every group starts at the opposite end.'},()=>{r.reverse=!r.reverse;c.log('Bea exchanges the two boards.')})
  }
  const [orders,,text]=report(r),q=draw(r.row,r.pin,orders,r.reverse,f.magic.plates)
  if(r.night){
    add('fairFinal','Open for the family',{hours:3,disabled:q.all?'':'Complete all five requests.'},()=>{
      r.printed=true;r.night=false
      const writers=Object.values(r.cast).filter(x=>x==='author').length
      r.last=writers===3?'All three new scenes play. Bea winds the handles late into the night. By morning she has cut a fourth scene on a fresh board. It shows an old woman in a lane winding a handle.':
        !writers?'Bea opens three empty frames and all five watch quietly. The length of a song. Then Till puts down his plate and steps into one. “Life size,” he says.':
        'Bea lays a white cloth over the missing scenes. Halfway through, someone behind it starts making shadows with their fingers. The smallest is a rabbit, the biggest an entire house.'
      c.log(text+' '+r.last);c.mark('fair','Brought Bea Parr and her grown children to the show')
      c.give('fleetMoon');wallet(f,12);f.friends+=writers+1
    });return
  }
  const first=!r.posters[r.at],fee=first&&q.all?6+q.paid:Math.min(3,q.paid)
  add('fairShow','Open the lane · '+fee+' company coin',{hours:3,disabled:q.paid?'':'Complete one group’s list.',hint:first?'A full bill permanently adds one coin to occupied post arrivals here.':'Repeat performances pay up to three.'},()=>{
    wallet(f,fee)
    if(first&&q.all){
      r.posters[r.at]=r.row
      f.friends++
      c.log(text+' Bea hangs the poster in the carrier office. Occupied post arrivals here now earn an extra coin.')
      c.xp('heart',2)
      if(full(r)===1){c.mark('carousel','Filled a bill for the Six Wagons');c.log('One of the tiny painted faces has Edna’s crooked smile. She tells you about her sister Bea. See The faces in the wagons.')}
      if(full(r)===3){c.give('fleetBrake');c.mark('tour','Toured three towns with the Six Wagons');c.log('A driver fits a little winding key into your palm. “Try it in the Sixpenny Rise.”')}
    }else c.log('Bea counts '+fee+' into the company purse. They will be back for another show.')
  })
}
