// The first six never leave their own universe. Wind works on a copy thereafter.
// :thread saves them, :map opens the plane, :breath finds O, :monday locates
// Big Monday, :country sets her homes. :trade and :every are optional feats.
// continuumFloss is silk fibre for Ninth Daughter. continuumParcel goes to loop.
import {oldStreet} from './continuum/faces.mjs'
import {start,wind,windInit,windScene} from './continuum/wind.mjs'
import {ready,street,streetScene,nextStreet} from './continuum/neighbours.mjs'
import {bottleInit,bottles,bottleScene} from './continuum/bottles.mjs'
import {field,fieldInit,fieldScene,homesText} from './continuum/field.mjs'
import tests from './continuum/tests.mjs'

function arrive(c,add){
  const f=c.f
  if(f.wind)add('resume','Return to the crossing',{hours:0},()=>{c.move('continuumWind');c.log('The light waits where you left it.')})
  else if(!f.saved)add('begin','Open the eye of the needle',{hint:'Turn six people end for end to fend off seven flashes. Free retries.'},()=>start(c))
  if(f.saved){
    add('home','Look down the street',{hours:0,hint:'Turn the six to introduce new neighbours.'},()=>{c.move('continuumStreet');c.log('You see them at once. They have been sitting round in a ring waiting for somebody to get up first.')})
    if(!f.wind){
      add('again','Lead another street through',{group:'Stray reflections',hint:'Seven new lights. Keep sky silk and 3 or 5 coin. Your own street is safe.'},()=>start(c))
      add('hard','Try high noon',{group:'Stray reflections',hint:'Ten triple lights. No patches'+(f.extras.rail?'': ' or undo')+'. Keep 3 sky silk and 9 coin.'},()=>start(c,true))
    }
  }
  if(!f.eye&&!c.state.bag.silkRule&&c.rank('lore')+c.trait('sight')<5)add('eye','Polish a second lens',{cost:{coin:2},hint:'See one light ahead. Rill’s notched gauge or Lore plus sight 5 also works.'},()=>{
    f.eye=true;c.log('You balance the second lens against the first. Where an extra turn would lead to safety you see a star.')
  })
  if(!f.brace&&c.state.bag.silkLace)add('brace','Line the frame with surgeon’s lace',{cost:{silkLace:1},hint:'A third patch in every ordinary crossing, including one in progress.'},()=>{
    f.brace=true;c.log('The lace knits a third little window into the net.')
  })
}
function travel(c,add){
  const f=c.f
  if(c.at!=='continuumEye')add('backEye','Step away from the lens',{group:'Travel',hours:0,hint:'Return to the Weftless Room and keep your place.'},()=>{
    c.move('continuumEye');c.log('You leave the needle in the glass.')
  })
  if(ready(f)&&['continuumEye','continuumStreet'].includes(c.at))add('field',f.map?'Resume the drawing':f.found?'Enter the flat country':'Trace the seventh voice',{group:'Travel',hours:0},()=>{
    c.move('continuumField');c.log('The line takes a turn into the unknown and your eye follows.')
  })
  if(c.at==='continuumField'&&!f.map)add('home','Back to the six',{hours:0,group:'Travel'},()=>{
    c.move('continuumStreet');c.log('Back along the only street, where every distance is measured in people.')
  })
}
function homes(c,add){
  const f=c.f
  if(f.future.includes('street')&&c.hour>=f.lastRest+16)add('tea','Take tea with Bit and O',{hours:1,hint:'A full recovery once every 16 hours.'},()=>{
    f.lastRest=c.hour;c.heal(c.maxHp);c.log('“Pass the cake.” Bit and O spend a happy hour taking it in turns to go round one another. You eat all the cake.')
  })
  if(f.future.includes('flat')){
    if(f.crop)add('pick','Pick the cloud hedge',{disabled:c.hour<f.crop?'Ripe in '+(f.crop-c.hour)+' hours.':'',hint:'Two tufts of sky silk, and a third in Pip’s rain.'},()=>{
      f.crop=0;c.give('continuumFloss',f.won.rain?3:2);c.log('Each little cloud is the exact shape of a human lung. You draw them into skeins.')
    })
    else add('sow','Plant a cloud hedge',{cost:{herb:1},hint:'Grow sky silk here in 18 hours.'},()=>{
      f.crop=c.hour+18;c.log('You drag the sprig across a field and feel the soil resisting. Each tooth of the leaf has put down roots.')
    })
  }
}
export default {
  id:'continuum',title:'The only street',needs:['loop'],
  guide:{at:'spire',text:'Find the Weftless Room at Twelve Towers. A universe a single thread wide is coming undone.'},
  places:{
    continuumEye:{name:'The Weftless Room',links:['spire'],desc:'In the optician’s attic a stout darning needle stands on its point. Through its eye runs a length of thread. Every few inches a little patch of colour flares up and calls for help.'},
    continuumWind:{name:'The needle in daylight',links:[],desc:'No one here has room to step around anyone else. You have a whole extra direction to work with.'},
    continuumStreet:{name:'The only street',links:[],desc:'Six citizens, each the entire width of the world. Everyone knows two people. The traditional way to introduce your neighbours is to die.'},
    continuumField:{name:'The flat country',links:[],desc:'Beyond the rim of the glass the thread moves sideways.'}
  },
  items:{
    continuumFloss:{name:'Sky silk',tags:'silk fiber red',value:4,desc:'Unreeled fibre from the edge of a narrow sky. The Ninth Daughter takes it in Lorn.'},
    continuumVisor:{name:'Lenses for high noon',slot:'head',traits:{sight:2,fire:1},tags:'glass red',desc:'Two very thin slices of harmless light.'},
    continuumSleeve:{name:'Sleeve of six hands',slot:'offhand',traits:{heart:2,haul:2},tags:'cloth garment',desc:'A perfect circle. Cut in the middle to admit a seventh hand.'},
    continuumPearl:{name:'Night pearl',slot:'charm',traits:{stealth:2,sight:1},tags:'pearl black',value:14,desc:'It blinks when you close your eyes.'},
    continuumCloud:{name:'Pip’s cloud',slot:'back',traits:{rain:3,warmth:1},tags:'waterproof cloth',desc:'Rain that only falls up.'},
    continuumCradle:{name:'Lectures on the cradle',slot:'tool',traits:{speech:2,heart:1},tags:'book paper',desc:'Start by making a noise like a heartbeat.'},
    continuumTicket:{name:'Ticket to Monday',tags:'paper ticket',desc:'A corner of a timetable from the wrong side of Little Sunday. Take it to the Meridian.'},
    continuumParcel:{name:'The guard’s parcel',tags:'parcel',desc:'Deliver to the guard of Big Monday. Inside, something is ticking backwards.'},
    continuumDoor:{name:'Front door on a string',slot:'charm',traits:{heart:1,spirit:2},tags:'thread',desc:'The knot you tied for O. Go back to the Weftless Room for tea.'},
    continuumOrbit:{name:'O in the upper air',slot:'head',traits:{speed:2,guile:1},desc:'A narrow band, barely more than a hair. Whispers directions in your ear.'},
    continuumBottle:{name:'A century of your own',slot:'charm',traits:{lore:2,luck:2},tags:'glass bottle',desc:'Sometimes as you fall asleep you hear someone striking the glass.'}
  },
  init:()=>({line:oldStreet.slice(),saved:false,side:1,met:[],page:'',crop:0,lastRest:-16,...windInit(),...fieldInit(),...bottleInit()}),
  scene(c){
    const f=c.f
    if(c.at==='continuumEye')return !f.saved?'The optician’s apprentice holds the glass up to the light. Six little voices scream.':f.wins+' other crossings · '+f.perfect+' perfect · best streak '+f.best+'. '+(f.future?'O lives in '+homesText(f)+'.':f.found?'O is in the flat country.':nextStreet(f))
    if(c.at==='continuumWind')return windScene(c)
    if(c.at==='continuumStreet')return [streetScene(c),f.found&&bottleScene(c)].filter(Boolean).join('\n\n')
    if(c.at==='continuumField')return fieldScene(c)
  },
  actions(c,add){
    if(!c.at.startsWith('continuum'))return
    const f=c.f
    travel(c,add)
    if(c.at==='continuumEye'){arrive(c,add);homes(c,add)}
    if(c.at==='continuumWind')wind(c,add)
    if(c.at==='continuumStreet'){
      if(!f.plans)street(c,add)
      if(f.found&&!f.page)bottles(c,add)
    }
    if(c.at==='continuumField')field(c,add)
  },
  journal(c){
    const f=c.f
    if(f.wind)return 'The Weftless Room at Twelve Towers · light '+(f.wind.history.length+1)+' of '+f.wind.strip.length+' waits.'
    if(!f.saved)return
    if(!f.found)return 'The only street · '+nextStreet(f)
    if(!f.future)return 'Flat country at Twelve Towers · '+(f.won.night?'Draw O a place to live.':'Pull the teeth of the day.')
    if(Object.keys(f.bottles).length)return 'The only street · '+Object.values(f.bottles).filter(t=>c.hour>=t).length+' ripe of '+Object.keys(f.bottles).length+' bottled histories.'
    if(f.crop)return 'Weftless Room · Cloud hedge '+(c.hour>=f.crop?'ripe.':'ready in '+(f.crop-c.hour)+' hours.')
  },
  tests
}
