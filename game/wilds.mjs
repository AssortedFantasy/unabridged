// Start at woods. Signing the Hartwood rolls opens one wildlife action at
// each of 16 atlas places. game/wilds/life.mjs documents read-only land data.
// Deeds wilds:guide (curator), :park, :road, :return, :naturalist,
// :atlas, :portrait, :web, :nursery, :keeper, :tour,
// :yard, :stamp, :mother, :light, :colony, :fund or :union.
// Ecology reacts to plot, ranch, hunt, angle, flora, weather, wyrm, kite.
// No flags in any of those games are modified.
// Wire Loft opt-in. wilds:litter unlocks wildsDisc at Drum Head.
// taiga:north opens a seventh rescue. wilds:shag grants wildsYoke.
import {animals,all,habitats,lands,local,start,turn,size,level,healthy} from './wilds/life.mjs'
import {field,fieldScene,number} from './wilds/field.mjs'
import {park,parkScene,gate} from './wilds/park.mjs'
import {museum,museumScene} from './wilds/museum.mjs'
import {inquiries,inquiryScene,locals,morning,brief} from './wilds/cases.mjs'
import {works,worksScene} from './wilds/ground.mjs'
import {tests} from './wilds/routes.mjs'
import {earInit} from './wilds/ear.mjs'
import {loft,loftScene} from './wilds/loft.mjs'
import {onGround} from './wilds/ward.mjs'

const goods={
  wildsPurse:['Doy’s instrument roll','In the keeper’s ground put a single yard on Doy’s rounds for extra care and protection from gallery stress.','tool cloth medicine',14],
  wildsTide:['Key to a travelling cabinet','From the local list on any field visit, go straight to the Wire Loft. Return to your last cabinet from Ro’s bench.','key brass',15],
  wildsWire:['Wire recorder','A horn and two fine needles for taking impressions on a copper wire. Ro has the rest of the kit in the Wire Loft.','tool instrument',12,'offhand',{focus:1}],
  wildsReceiver:['Broad listening disc','Two hand spans across. Wear to improve field recordings.','tool instrument',12,'offhand',{focus:2,sight:1}],
  wildsDisc:['Brass stopping disc','A sound dies dead against it. Hold one sleeper still in the Walking Ice at Drum Head.','tool brass',9,'hand',{stealth:1}],
  wildsSounder:['Portable warning post','Load a clear recording in the Wire Loft to protect one species beyond the six rescue grounds.','tool wood',15],
  wildsYoke:['Headset for four ears','Take the blue shag scouts to the Birch Hospice. They can open new passages across the mammoth road.','tool horn',18,'head',{warmth:2,sight:2}],
  wildsGlass:['Field glass','The little wheel at the back turns both lenses together. Wear it to start one length closer.','glass lens tool',7,'tool',{sight:1}],
  wildsPaper:['Tracing paper','A thin sheet with the impression of a real leaf in the corner. Used to prepare dry plates.','paper fiber',2],
  wildsPlate:['Dry plate','One photograph in waiting. The corner with the white mark goes in first.','glass art',3],
  wildsCamera:['Bellows camera','Makes a negative on a dry plate. You can use it from the bag. Equip it to steady a shot.','glass lens instrument',15,'tool',{focus:2}],
  wildsFine:['Survey telescope','Made to resolve the two colours of an owl’s eyelid.','glass lens instrument',24,'offhand',{sight:3,focus:1}],
  wildsAtlas:['The animal atlas','A line of fine print on the spine for every kind of animal in the sixteen volumes.','book paper',75,'tool',{lore:2,wild:2}],
  wildsHat:['Reed sun hat','Green above and brown below. A living shoot has come through under the band.','reed cloth',10,'head',{stealth:1,rain:1}],
  wildsDecoy:['Jointed decoy','A little articulated creature. Wear it to draw animals close without bait.','wood tool',15,'offhand',{stealth:1}],
  wildsSeal:['Museum seal','For the curator of a public collection. A crow looking curiously into a human ear.','seal metal',20,'charm',{lore:1,speech:1}],
  wildsCase:['Itinerant case','A full teaching collection in a box the size of a lunch pail.','art wood book',34,'back',{heart:2,haul:1}],
  wildsCape:['Maia’s keeper cape','The pockets all have different sorts of closings. Strong teeth are no match for a smooth little hook under the flap.','cloth coat',25,'back',{warmth:2,guard:1,heart:1}],
  wildsTrace:['Keeper’s line','A flat silk cord that slips through the grass without a sound.','rope silk',12,'offhand',{stealth:1,haul:1}],
  wildsWader:['Arlet’s high boots','Waterproof to the knee, with no laces to interest an otter.','waterproof leather boot',16,'feet',{rain:2,speed:1}],
  wildsRoad:['Crossing pole','Stamped with the prints of the passage flocks.','wood stick tool',14,'hand',{speed:1,sight:1}],
  wildsComb:['Toothed rule','For the space between the tracks of one thing and the next.','bone tool',18,'tool',{wild:1,sight:1}],
  wildsScreen:['Lampman’s screen','Dark felt on one side and pale silk on the other.','felt silk cloth',22,'back',{stealth:2,warmth:1}],
  wildsDust:['Pollen crumbs','Golden dust shaken from the edge of a flower.','pollen flower',3],
  wildsCast:['Animal cast','A papery fragment bearing the ridges of a living surface.','shell fiber natural',3],
  wildsPelt:['Winter underfur','Loose soft hair pressed into a little pad.','fur wool fiber',5],
  wildsHorn:['Horn shaving','A clean translucent flake scraped off on the branches of a tree.','horn bone',4],
  wildsTooth:['Discarded tooth','A tooth left on the trail when the larger one came in behind it.','bone tooth',6],
  wildsQuill:['Flight quill','Intact down to the last few barbs.','feather quill',4],
  wildsNut:['Split nut','Kernels salvaged from the edge of a feeding patch.','nut seed bait food',2]
}
const rooms={
  wildsLoft:['The Wire Loft','Six speaking tubes swing from overhead. Each ends in a bell of very thin green copper. A great many bright round tins on the wall, each the size of a biscuit.'],
  wildsHall:['The Hartwood Collection','A low brick building at the edge of the forest. One wall has been opened up to let the light in. Here an old man is fitting a tiny paper tongue into the bill of a dead bird. A pencil line on the workbench shows how far it should stick out.',['woods']],
  wildsBlind:['Out with the field book','You find a place where a little movement will not spoil the view.'],
  wildsPark:['The keeper’s ground','Nine yards, one within the other’s hearing. The gates are faced with wood so that when the latch goes down nothing in the yard is startled.'],
  wildsCases:['The natural history museum','Four tall cases with broad steps at the foot for small visitors. On the inside of the glass the reflection of your face is about the size of a mouse’s.'],
  wildsOffice:['The inquiry desk','A kettle on a little iron stove. Room on one side for a case of eggs or a carrier. On the other, two wooden chairs for the people who brought it in.'],
  wildsShop:['The dark shed','A red lamp. A sink. A row of trays hung up on the wall with their mouths down. The glass negative of a tiny forgotten face is doing service as a patch on the window.']
}
const init=()=>({
  signed:false,quiet:false,land:{},book:{},relations:{},tags:{},spooked:{},sales:0,lost:0,range:'woods',target:'',leaf:0,
  medium:'',museum:'',volume:'woods',skip:0,slot:0,cases:[null,null,null,null],applause:{},audience:'school',
  camera:{speed:1,lens:1,lamp:0},frame:false,story:{},endings:{},file:'',sample:[],
  parkOpen:false,pens:[],pen:4,loans:0,breeds:{},guests:0,releases:0,ear:earInit()
})
function transport(c,add,id,target,label,hint,fn){
  add(id,label,{hours:0,group:'Collection',hint},()=>{
    fn?.();c.move(target)
    c.log('You go to '+c.place(target).name+'.')
  })
}
function tools(c,add){
  const f=c.f
  if(!c.has('wildsCamera')){
    const maker=c.job==='glass'||c.past==='mill'||c.rank('craft')>=3
    const spare=c.state.bag.kiteGlass?'kiteGlass':c.state.bag.weatherWool?'weatherWool':'cloth'
    add('camera','Assemble a camera',{cost:maker?{wood:1}:{wood:1,[spare]:1},group:'Workshop',hint:'Comes with four dry plates. A millwright, optician or craft 3 can work with wood alone.'},()=>{
      c.give('wildsCamera');c.give('wildsPlate',4);c.xp('craft',2)
      c.log(maker?'You make the corners up with two folds of wood shaving and a little hot glue. The finished box holds the light on the right side of the lens.':'The first attempt lets in a bright seam at the corner. You fold it twice and stitch it through. Now when the shutter opens you can see your hands upside down on the wall.')
    })
    add('rent','Buy the second-hand camera',{group:'Workshop',cost:{coin:5},hint:'Comes with three dry plates.'},()=>{
      c.give('wildsCamera');c.give('wildsPlate',3);c.log('The previous owner was a left-handed locksmith. There is a tiny keyhole on the handle with nothing visible on the far side.')
    })
  }
  if(!c.has('wildsGlass'))add('glass','Fit another field glass',{group:'Workshop',cost:{coin:3}},()=>{
    c.give('wildsGlass');c.log('You turn the little wheel until the two edges of the door meet.')
  })
  const count=2+Number(c.job==='glass'||c.rank('craft')>=3)
  add('plates','Cut '+count+' plates',{group:'Workshop',cost:{coin:2},hint:'Use from the bag when framing a photograph.'},()=>{
    c.give('wildsPlate',count);c.log('A row of little mirrors winks out one at a time under its coat of black paper.')
  })
  add('wash','Coat plates with leaf gum',{group:'Workshop',cost:{wildsPaper:1,herb:1},hint:'Prepare four dry plates.'},()=>{
    c.give('wildsPlate',4);c.log('A long stroke with the soft end of a feather to even out the little ridges in the gum.')
  })
  add('rub','Take a leaf print for the school',{hours:2,group:'Workshop',hint:'Two spare sheets of paper and 2 coin.'},()=>{
    c.give('wildsPaper',2);c.give('coin',2);c.xp('craft')
    c.log('A child holds the page down at one end. When you lift it away the veins seem to stand right up out of the paper.')
  })
  if(c.has('wildsQuill'))add('pen','Cut a writing quill',{group:'Workshop',cost:{wildsQuill:1},hint:'Fill the shaft with two measures of ink.'},()=>{
    c.give('ink',2);c.log('You dry the cut end in the heel of your hand and lower it into the ink well.')
  })
}
function hall(c,add){
  const f=c.f
  if(!f.signed){
    add('sign','Take a survey book',{hours:0,hint:'Open field visits at sixteen landscapes. Daily ecological censuses continue while away. No upkeep. Includes a field glass.'},()=>{
      start(c);c.give('wildsGlass')
      c.log('“I’m Ned. Not so much to learn in here. It’s out there I could do with another pair of eyes.” He puts a little book in your hands. The last line on the first page is blank. You put down '+c.name+'. Go outside to Hartwood for a field visit.'+(c.past==='chart'?' He recognises your hand. The explorer’s ink loops back on itself where the footpaths meet.':''))
    })
    return
  }
  transport(c,add,'museum','wildsCases','Arrange the museum','Mount records, guide tours, study all sixteen volumes.')
  transport(c,add,'shop','wildsShop','Visit the dark shed','Make a camera and dry plates.')
  transport(c,add,'park','wildsPark','Visit the keeper’s ground','Open a park. Arrange habitats, breed animals and return them.',()=>gate(c))
  transport(c,add,'office','wildsOffice','Read the inquiry files','Take cases brought in by neighbours, field workers and gamekeepers.')
  transport(c,add,'loft','wildsLoft','Climb to the Wire Loft','Record animal voices. Get a litter home through the dark.')
  add('quiet',f.quiet?'Show field visits':'Hide field visits',{hours:0,hint:'Surveys still progress. Show or hide prompts at the sixteen public landscapes.'},()=>{
    f.quiet=!f.quiet;c.log(f.quiet?'You leave the field book on a high shelf.':'You recover the book. Someone has pressed a leaf inside.')
  })
  add('map',f.extent?'Close the country list':'Locate the sixteen landscapes',{hours:0},()=>{
    f.extent=!f.extent;c.log(f.extent?'Ned takes a great roll of paper down from above the door.':'The little squares fold into one another.')
  })
}
function landscape(c,add){
  const f=c.f,k=f.range
  onGround(c,add)
  if(!f.track){
    transport(c,add,'out',k,'Return to '+c.place(k).name,'Leave the field.',()=>{f.target='';f.landPage='';f.works=false})
    if(!f.target)add('ground',f.works?'Return to tracking':'Manage the habitat',{hours:0,group:'Field book',hint:'Census, food web, shelters, restoration and extraction.'},()=>{
      f.works=!f.works;f.landPage='';c.log(f.works?'You open the ledger at '+habitats[k][0]+'.':'There are animals out here you have yet to see.')
    })
  }
  if(f.works)works(c,add)
  else{
    if(!f.target)locals(c,add)
    field(c,add)
  }
}
export default {
  id:'wilds',title:'The Hartwood Collection',needs:['angle'],
  guide:{at:'woods',text:'Take a field glass to sixteen landscapes, follow wild animals and build a living collection.'},
  places:Object.fromEntries(Object.entries(rooms).map(([k,[name,desc,links]])=>[k,{name,desc,links:links||[]}])),
  items:Object.fromEntries(Object.entries(goods).map(([id,[name,desc,tags,value,slot,traits]])=>[id,{name,desc,tags,value,...(slot?{slot,traits}:{})}])),
  init,
  scene(c){
    const f=c.f
    if(c.at==='wildsHall'&&f.signed){
      const a=size(f.book)+' files · '+number(f,'study')+'/256 studies · '+size(f.relations)+' relationships · '+lands.filter(k=>healthy(f.land[k])).length+'/16 healthy habitats.'
      return a+(f.extent?'\n\n'+lands.map(k=>c.place(k).name+' · '+habitats[k][0]+' · '+level(f.land[k])+' present, '+local[k].filter(q=>f.book[q.id]?.study).length+' studied.').join('\n'):'')
    }
    if(c.at==='wildsBlind')return f.works?worksScene(c):fieldScene(c)
    if(c.at==='wildsPark')return parkScene(c)
    if(c.at==='wildsCases')return museumScene(c)
    if(c.at==='wildsOffice')return inquiryScene(c)
    if(c.at==='wildsLoft')return loftScene(c)
    if(c.at==='wildsShop')return c.count('wildsPlate')+' dry plates · '+c.count('wildsPaper')+' sheets of tracing paper. No camera or supplies needed to draw by hand.'
  },
  actions(c,add){
    const f=c.f,at=c.at
    if(at==='wildsHall')return hall(c,add)
    if(!f.signed)return
    if(habitats[at]&&!f.quiet){
      const k=at
      transport(c,add,'field','wildsBlind','Field visit · '+habitats[k][0],'Track animals, work on the habitat and examine local cases.',()=>{
        f.range=k;f.target='';f.track=null;f.works=false;f.leaf=0;f.landPage=''
      })
      return
    }
    if(at==='wildsBlind')return landscape(c,add)
    if(!rooms[at])return
    transport(c,add,'hall','wildsHall','Return to the collection','Return to the hall.')
    if(at==='wildsPark')park(c,add)
    if(at==='wildsCases')museum(c,add)
    if(at==='wildsOffice')inquiries(c,add)
    if(at==='wildsLoft')loft(c,add)
    if(at==='wildsShop')tools(c,add)
  },
  tick(c,from,to){
    const f=c.f
    if(!f.signed)return
    for(let d=Math.floor(from/24)+1;d<=Math.floor(to/24);d++){
      turn(c,d);morning(c,d)
    }
  },
  journal(c){
    const f=c.f
    if(!f.signed||f.quiet)return
    const a=brief(f)
    if(a||f.carrier)return [f.carrier?'Carrier for the Hartwood park · '+animals[f.carrier.id].name+'.':'',a].filter(Boolean).join(' ')
  },
  defeat(c,at){if(at==='wildsBlind'){c.f.track=null;c.f.target='';c.f.frame=false}},
  tests
}
