// frost → winterJetty. Camp time pauses outside winter locations.
// winter:day (24 watches), :unbroken (no sleepers), :night / :ferry (packet),
// :station (permanent crew), :beam, :woman, :letter, :landing, :family,
// :ashore (Leven physically home, possibly after a first meeting by lamplight),
// :wood, :team, :breath, :spring, :three, :mill, :pupils and :first.
// Exported goods below. Only winterFlame is a quest key. Crag's returned
// mountaineers spend less warmth on the Tooth, surveyors solve star angles.
// Sidra’s bell (winter:wire, :tern, :wings, :countries, :deed) runs at
// winterBell, outside the watch clock. :tern and :wings grant extra calls
// at Horn and winterTongs open blocked slabs in Glacier.
// :belfry opens the Open Gulf parish after :breath. nextBreath is a watch.
import {activePlace,start,settled,watch,addHeat,win} from './winter/base.mjs'
import {menu,campText,callMeeting} from './winter/hearth.mjs'
import {places,field,fieldText,cacheText} from './winter/field.mjs'
import {observe,sky,skyText,relay} from './winter/sky.mjs'
import {tests} from './winter/tests.mjs'
import {bellItems,bellPlace,depthText,lower,helm,mooring} from './winter/bell.mjs'
import {hands} from './winter/brood.mjs'
import {printHearing} from './winter/negative.mjs'

const jetty='winterJetty',camp='winterCamp'
function approach(c,add){
  const f=c.f
  if(!f.started) {
    for(const [id,label,text] of [
      ['coal','Sign on in the engine room','Save four blocks and four scrap.'],
      ['pantry','Ship as a cook’s mate','Save twelve servings and two sailcloth.'],
      ['light','Carry the horizon glass','Start with a working observatory and a star dial.'],
    ])add(id,label,{hours:3,hint:text+' Begins a six-day polar night. You can follow the beam out at any time.'},()=>{
      f.started=true;f.parcel=id
      if(id==='light'){f.scope=true;f.dial=true}
      if(id==='coal'){f.blocks+=4;f.scrap+=4}
      if(id==='pantry'){f.grub+=12;f.canvas+=2}
      c.move(camp)
      c.log('At noon they serve a little cake cut in the shape of a sun. Nobody eats the middle. You take it up on deck to see if it will fit over the real one.\n\nThe sun is gone. There is a wall of ice ahead. The first sound you hear is all the breakfast plates coming off the rack at once.\n\nMuch later, lying with your face in the snow, you see a green shoot lift its head in the light from the tower. You crawl towards it. A hand comes down and gets a good hold on the back of your coat.')
      c.log('Four others on the ice. The stove works. In six days the sun comes up, if Noll has the dates right. Keep the stove fed, check the watch bill and look for a way south. The clock runs here and on the ice. Follow the beam back to the Herring Stairs for supplies if you need to.')
    })
    return
  }
  add('back','Return to the Oatcake',{hours:0,hint:'Resume the polar clock.'},()=>{
    c.move(camp)
    c.log('A quick step over the bright line and all the noise comes back at once. Someone’s had a mouth organ hidden away.')
  })
  if(f.station&&f.delivery!==c.day)add('supply','Requisition a station parcel',{hours:2,hint:'Once a day. Take oil and a loaf.'},()=>{
    f.delivery=c.day;c.give('oil');c.give('bread')
    c.log('You sign twice. The first signature is for the greatcoats. “Those come on another ship. Keep the receipt.”')
  })
  if(f.launch)add('packet','Ride the southbound packet',{hours:2,hint:'Direct to Shingle Bay.'},()=>{
    c.move('coast')
    c.log('They serve a little cake at noon. This time you eat the middle first.')
  })
}
function exportsAt(c,add){
  const f=c.f
  if(c.at==='coast'&&f.launch)add('north','Board the Oatcake packet',{hours:2,hint:'Direct to the Herring Stairs.'},()=>{
    c.move(jetty);c.log('The children on the dock race the ship all the way to the end of the harbour.')
  })
  if(c.at==='free'&&c.has('winterReceipt'))add('pay','Present Walter’s receipt',{cost:{winterReceipt:1},hint:'Collect 17 coin in back pay.'},()=>{
    c.give('coin',17);c.mark('backpay','Paid for seventeen suppers')
    c.log('One coin per head. The clerk licks the paper before filing it. “I’d know that gravy anywhere.”')
  })
  if(c.at==='frost'&&c.has('winterWing'))add('flight','Follow the night moths',{hours:1,hint:'Go to the Blue Stair.'},()=>{
    c.move('sky');c.log('For a moment your coat is covered with translucent wings. By the time they let go there is the moon under your feet.')
  })
  if(c.at==='market'&&c.has('winterHoney'))add('honey','Sell the black honey',{cost:{winterHoney:1},hint:'Seven coin per plug.'},()=>{
    c.give('coin',7);c.log('The honey dealer bites off a small piece and stands with her eyes closed for a time. “Good year for cabbage.”')
  })
  if(c.at==='frost'&&c.has('winterSun')&&f.bottled!==c.day)add('bottle','Bottle the noon light',{hint:'Once a day. Get two oil and heal six health.'},()=>{
    c.give('oil',2);c.heal(6);f.bottled=c.day
    c.log('Two drops of liquid summer roll down the side of the little sun. By the time they hit the bottle they have grown to the size of apples.')
  })
}
export default {
  id:'winter',title:'The Last Fire of the Oatcake',
  guide:{at:'frost',text:'At the Herring Stairs, sign onto a packet bound into polar night. Keep four hands alive and find out what the other stars burn.'},
  places:{...places,
    winterBell:{name:'Sidra’s sounding bell',links:[],desc:c=>c.f.deep?.off?'A set of tin pedals, three leather loops and a knotted cord leading up to the surface.':'A wooden wharf underneath the last stair. The current is strong enough to turn the mountains over.'},
    winterJetty:{name:'The Herring Stairs',links:['frost'],desc:c=>c.f.started?'A strip of warm light runs right up to the last step. On the far side of it snow hangs perfectly still.':'The Oatcake lies alongside, brass rails wrapped in flannel for the cold. The captain needs a fifth hand for the tower run. On the wall of the pay office there is a picture of last year’s ship going out under full sail.'}},
  items:{
    ...bellItems,
    winterPin:{name:'Farthing sun',slot:'charm',traits:{warmth:2},tags:'coin charm',desc:'Add two warmth on each sledge trip from the Oatcake.'},
    winterStone:{name:'Stone of Summer',slot:'charm',traits:{warmth:3},tags:'charm seed',desc:'A name older than fruit. Hold it at the Oatcake stove to recall a hot afternoon.'},
    winterReceipt:{name:'Red kitchen receipt',tags:'paper document',value:17,desc:'Walter’s account for seventeen suppers. Present in the Free City of Lorn.'},
    winterSeal:{name:'Polar station seal',desc:'Draw daily stores at the Herring Stairs.'},
    winterWing:{name:'Moth scale',slot:'back',traits:{speed:2,stealth:1},tags:'wing',desc:'Catch a flight from the Pale Reach to the Blue Stair.'},
    winterHoney:{name:'Black honey',tags:'food honey',value:7,desc:'Warm with the breath of a whale. Worth seven coin at Cloth Market.'},
    winterFlame:{name:'Travelling flame',desc:'A minute of the Wick House keeper’s life. Carry to the restored tower.'},
    winterSun:{name:'Small hard sun',slot:'offhand',traits:{fire:2,warmth:3},tags:'light',desc:'At the Pale Reach, bottle oil and heal by its light once a day.'},
  },
  init:()=>({...start(),started:false,packing:6,escort:'',cairns:['Camp']}),
  scene(c){
    const f=c.f
    if(c.at===bellPlace)return depthText(c)
    if(!activePlace(c.at))return
    if(c.at!==camp)return fieldText(c)
    return campText(c)+(f.page==='ice'?'\n'+fieldText(c):f.page==='stars'?'\n'+skyText(c):'')
  },
  journal(c){
    const f=c.f
    if(!f.started)return
    const leads=[]
    if(f.deep?.wire&&!f.deep.record)leads.push(f.deep.print?'Take the print to the mess meeting.':'In the bell find the reflected man at A2.')
    if(f.deep&&!f.deep.charter)leads.push(!f.deep.wire?'In Sidra’s bell seek the wire at B4.':!f.deep.core?'Take a core at C6 under the Stairs.':!f.deep.nest?'Read the feathers at E6 under the Stairs.':c.done('winter:wings')?'At the sounding bell, plant the islands on Sidra’s map and choose a charter.':'A voice at G6 calls to the sleeping coast.')
    if(!settled(f))leads.push('The Oatcake · '+(win(f)?'Dawn. Thaw all hands for the ferry.':(24-f.watch)+' watches to sunrise. Hold out or repair the lifeboat and find a channel.')+(activePlace(c.at)?'':' Return from the Herring Stairs at the Pale Reach. The clock is stopped.'))
    else if(!f.first){
      if(!f.scope)leads.push('Build the horizon glass at the Oatcake workshop.')
      else if(f.tuned.length<3){
        const missing=['tooth','gulf'].map((site,i)=>[3-Object.values(f.sightings).filter(x=>x[site]).length,['Split Tooth','the Open Gulf'][i]])
        const stops=missing.filter(([n])=>n).map(([n,at])=>n+' at '+at)
        leads.push(stops.length?'Sights still needed · '+stops.join(', ')+'.':'Aim at the remaining stars in the Oatcake observatory.')
      }else leads.push(f.fourth?'Light the beam over the wreck.':f.shone<12?'Send heat for the fourth line · '+f.shone+'/12.':'Open the fourth line in the observatory.')
    }
    if(f.letter){
      if(!f.people)leads.push(f.nurse?'Take the baby to the Open Gulf.':f.beam?'Take two food to the Wick House for the baby.':'Restore the lamp at the Wick House to bring the baby home.')
      if(!f.reunion||f.people&&f.shadowOnly)leads.push(f.launch?'Meet the family at the mess table.':'Open the packet route to meet the family.')
    }
    return [...leads,cacheText(c)].filter(Boolean).join(' ')
  },
  actions(c,add){
    const f=c.f
    if(c.at===jetty){lower(c,add);return approach(c,add)}
    if(c.at===bellPlace)return f.deep.off?helm(c,add):mooring(c,add)
    if(!activePlace(c.at))return exportsAt(c,add)
    hands(c,add)
    if(c.at===camp){
      menu(c,add)
      printHearing(c,add)
      if(f.page==='stars')sky(c,add)
      if(f.page==='ice')field(c,add)
      if(f.page==='hearth'&&c.has('winterStone')&&f.warmed!==f.watch)add('summer','Remember summer',{hours:0,hint:'Add three heat once a watch.'},()=>{
        f.warmed=f.watch;addHeat(f,3);c.log('For a moment the wind smells of hot stubble and the dust of a long road.')
      })
      add('leave','Follow the beam out',{group:'Return',hours:0,hint:'Pause the polar clock. Return at the Herring Stairs.'},()=>{
        c.move(jetty);c.log('You put your foot on the edge of the light. It carries you neatly out of winter, still holding your cup.')
      })
    }else{
      observe(c,add);field(c,add)
    }
  },
  tick(c,from,to){
    if(!activePlace(c.at))return
    const f=c.f
    f.hour+=to-from
    while(f.hour>=6){
      f.hour-=6
      relay(c)
      watch(c)
      callMeeting(c)
    }
  },
  defeat(c,where){
    if(!activePlace(where))return
    const f=c.f
    if(where!==camp){
      const s=f.stashes[where]??={}
      for(const [k,n] of Object.entries(f.bag))s[k]=(s[k]||0)+n
      f.bag={};f.warmth=0;f.mate='';f.escort='';f.walks=0
    }
    f.page='hearth'
    c.log('The beam picks you out of the dark. By the time the others have your boots off it has taken you all the way to the inn. Return at the Herring Stairs.')
  },
  tests,
}
