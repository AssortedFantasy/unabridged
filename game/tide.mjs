// rim → tideSlip. Deeds tide:smoke, tide:govern, tide:mirror, tide:admiral.
import {place,walk,start,t,slip,fleet,fleetInit,ready,repair,pay,cheer,wanted,seaWarning,maxHull} from './tide/sea.mjs'
import fight from './tide/fight.mjs'
import company from './tide/company.mjs'
import ports from './tide/ports.mjs'
import loft from './tide/loft.mjs'
import ashore from './tide/ashore.mjs'
import yesterday from './tide/yesterday.mjs'
import muster from './tide/muster.mjs'
import gauge from './tide/gauge.mjs'
import claims from './tide/claims.mjs'
import lift from './tide/lift.mjs'
import walkout from './tide/walkout.mjs'
const campaigns=[fight,company,ports,loft,ashore,yesterday,muster,gauge,claims,lift,walkout]
const places={
  tideSlip:place('The greasy slip','The fleet is out of the sea on wheels. Even the boats too small to rate a name have a wheel at each end. On a ramp made slippery with tallow a long black sloop quivers at the end of a fraying rope. Somebody has chalked CAPTAIN WANTED on the sole of the rudder.','rim'),
  tideDeck:place('Little Knife • Quarterdeck','A lean ship, nearly all sail. From her stern Rimhaven is a pile of white chips. The sea ahead is blue except for one straight line of red water stretching from the east to the west. Birds crossing the line hang motionless for a moment.'),
  tideCruise:place('The Knife Tide','Four regular passages across the line. On a clear day you can tell the trade by the shape of the wake. The men who transport prisoners to Scald make a white scar right across the sea.')
}
const items={}
for(const p of campaigns){
  Object.assign(places,p.places)
  Object.assign(items,p.items)
}
function base(c,add){
  const f=c.f
  if(c.at==='tideSlip'){
    if(!f.signed){
      add('sign','Take command of the Little Knife',{hint:'Sign on for a share of the prizes. Includes six marks for expenses.'},()=>{
        f.signed=true
        c.log('A brown hand takes yours and guides it to the line marked OCCASIONAL OFFICER.\n\n“I’m Petty Gray. Elected quartermaster. We tell you where we want to go. When the guns start, you tell us how to get there. It works well enough.” She tucks the articles into the pocket behind her ear. “Our last one lasted eight years.”\n\nYou ask what happened. “Tried to read us a sermon. Slip that knot, will you?”')
      })
      return
    }
    walk(c,add,'embark','Put to sea','tideDeck','The wheels fall away. The mast draws a long arc against the hills.',1,ready(f))
    if(c.state.bag.orbitPass)add('yan','Present Yan’s letter',{cost:{orbitPass:1},hint:'Gain a favour for the Admiralty ports.'},()=>{
      f.favors.push('Yan')
      c.log('Three captains take their hats off. A fourth steps forward with a hand on his heart. “She always said she’d get word through.”')
    })
    if(f.hull<maxHull(f)){
      add('caulk','Caulk the hull in dry dock',{hours:6,hint:'Full repair. Work for the yard instead of paying.'},()=>{
        repair(f,99);c.log('You spend the morning on your back with a heavy mallet, driving old rope into the cracks. The yard children draw chalk faces on your boots.')
      })
      add('wood','Patch with timber',{cost:{wood:1},hint:'Recover 6 hull.'},()=>{
        repair(f,6);c.log('Petty taps the plank all along its length, listening for a hollow note.')
      })
    }
    if(f.spirit<6){
      add('shore','Grant shore leave',{hours:8,hint:'Restore all spirit.'},()=>{
        cheer(f,6);c.log('Five minutes before sailing time not a soul is in sight. Then, coming down the road at a run, every one of them, with a fiddle in front.')
      })
      add('meal','Lay on a supper',{cost:{bread:1},hint:'Recover 2 spirit.'},()=>{
        cheer(f,2);c.log('For a wonder the bread has no legs. The hands stand in line and take turns feeling how it bends.')
      })
    }
    if(f.chest>=2)add('draw','Exchange 2 marks for 3 coin',{hours:1},()=>{pay(f,-2);c.give('coin',3);c.log('Petty takes a rubbing of both coins and marks. You sign for the difference.')})
    add('invest','Put 6 coin into the fleet',{cost:{coin:6},hint:'Receive 3 marks.'},()=>{pay(f,3);c.log('Petty bites the money. “Sorry,” she says. “It’s in the articles.”')})
    if(!f.letter)add('letter','Take a letter of marque',{hint:'Earn 3 extra marks per victory over hunters or prison ships. Mail and market raids void it.',disabled:f.heat>=4?'Reduce pursuit below four':''},()=>{
      f.letter=true
      c.log('The admiral’s seal bears the imprint of a thumb with two nails. Your instructions are to suppress the hunters and the unlicensed export of persons. The Crown’s post and the spice factors are under protection.')
    })
  }
  if(c.at==='tideDeck'){
    walk(c,add,'dock','Return to Rimhaven','tideSlip','The harbour wheels bob up to meet you.',1)
    walk(c,add,'cruise','Look for a prize','tideCruise','You slip over the line. For a moment everyone on board is very young.')
  }
  if(c.at==='tideCruise')walk(c,add,'back','Return to the quarterdeck','tideDeck','You drop back out of the lane.')
}
export default {
  id:'tide',title:'The Knife Tide',places,items,needs:['path'],
  enrich:{
    tideWatch:{tags:'brass metal tool',slot:'charm',traits:{speed:2,focus:2,lore:1}},
    tideBook:{tags:'paper book',slot:'offhand',traits:{lore:1,sail:2}},
    tideHorn:{tags:'shell',slot:'tool',traits:{speech:1,spirit:2}},
    tideRing:{tags:'gold precious jewel',slot:'charm',traits:{heart:1}}
  },
  guide:{at:'rim',text:'At the greasy slip take command of a pirate fleet, court the Crown or overthrow it, and find the cities on the far side of yesterday.'},
  init:()=>Object.assign(fleetInit(),{papers:0,freed:0,services:0,rescued:0,gates:[false,false,false,false]},...campaigns.map(p=>p.init?.())),
  scene(c){
    if(!c.at.startsWith('tide'))return
    const f=c.f
    const lines=campaigns.map(p=>p.scene?.(c))
    if(f.signed&&['tideDeck','tideSlip','tideCruise'].includes(c.at))lines.unshift(fleet(f)+' '+(f.letter?'Privateer.':'Freebooter.')+' Sea turn '+f.watch+'. '+seaWarning(f))
    return lines.filter(Boolean).join('\n\n')
  },
  actions(c,add){
    if(c.f.retired&&['jade','rim'].includes(c.at)&&c.f.lastPacket!==c.day){
      const dest=c.at==='jade'?'rim':'jade'
      add('packet','Take the mail to '+c.place(dest).name,{hint:'Earn 4 coins once a day.'},()=>{
        c.f.lastPacket=c.day;c.give('coin',4);c.move(dest)
        c.log('The packet goes over with a cargo of declarations of love. The purser signs the bill of lading with a sigh.')
      })
    }
    if(!c.at.startsWith('tide'))return claims.actions(c,add)
    base(c,add)
    for(const p of campaigns)p.actions?.(c,add)
  },
  journal(c){
    const f=c.f
    if(!f.signed)return
    const lead=f.clear?'Wind the admiral’s watch to visit the fifteenth.':f.seenRoll||f.postWon||f.govSeen||f.gov.some(Boolean)||f.spy.some(s=>s.read)?'Look for the fourteenth of May from the quarterdeck. Cities rescued '+f.cities.filter(Boolean).length+'/3.':'Board the Green Ribbon, take a port or copy a muster at a signal loft.'
    return 'Rimhaven · The greasy slip. '+fleet(f)+' '+seaWarning(f)+' '+lead
  },
  tests:[
    {name:'bag of letters',steps:[start,t('cruise dispatch chain in in board commission back dock caulk meal draw invest')],check:c=>c.f.line[0]==='fox'&&c.f.papers===1},
    {name:'privateer',steps:[slip,t('sign letter shore embark cruise slaver chain brace in chain board auction back dock caulk')],check:c=>c.f.services===1&&c.f.freed===1},
    {name:'the press gang',steps:[start,t('cruise slaver gun load gun rescue')],check:c=>c.f.rescued===2},
    {name:'merchant raider',steps:[start,t('cruise merchant chain in in chain board parole')],check:c=>c.f.favors.length===1},
    ...campaigns.flatMap(p=>p.tests||[])
  ]
}
