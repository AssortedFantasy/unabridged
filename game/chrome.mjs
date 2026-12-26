// brass → chromeKnee. chrome:fare/rain/dentist/nerve correspond to live films.
// chrome:cut = all clean diversions. chrome:spoons/southpaw/tomorrow are
// complete evacuations across attempts. chrome:sweep = all single-pass runs.
// spy:crease opens chrome:shadow. :free resolves the film court. :giant0–2
// mark completed walks and :lift0–2 establish permanent foot lifts.
import {booth,tapeScene} from './chrome/tapes.mjs'
import {downhill,ridingScene} from './chrome/descent.mjs'
import {bonuses,court,verdictScene} from './chrome/verdict.mjs'
import {bridge,walkScene,lifts} from './chrome/walk.mjs'
import tests from './chrome/tests.mjs'

const items={
 chromeStill:{name:'Portable horizon',desc:'Two plumb lines. Hang them together to read the slope of the world.',slot:'tool',tags:'metal tool',traits:{focus:3,sail:2}},
 chromeTeeth:{name:'Button teeth',desc:'Buy an unscheduled stop on the knee train. In Twelve Towers or the Municipal Knee, take a free ride between them.',tags:'bone tool',slot:'charm',traits:{speed:1}},
 chromeSoles:{name:'Ramona’s stunt soles',desc:'The adhesive has a faint taste of pears. Only the very old remember why.',tags:'rubber garment',slot:'feet',traits:{speed:2,stealth:2}},
 chromeEye:{name:'Ceiling gun pearl',desc:'A spherical picture of four deserted rooms.',tags:'gem glass',slot:'charm',traits:{sight:3,focus:2}},
 chromeHands:{name:'The waiter’s extra hands',desc:'Make room for the salt and pepper. Make room for the moon.',tags:'metal tool',slot:'back',traits:{haul:3,craft:2}},
 chromeBike:{name:'Vertical motorcycle',desc:'Ramona had the kickstand extended down to sea level.',tags:'metal',slot:'mount',traits:{speed:4,fire:2}},
}
const places={
 chromeBridge:{name:'The Walking Bridge',links:[],desc:'In the little wheelhouse above the ticket hall a blind pilot is reading the roads with the tips of her fingers. Below, a city of six million souls is preparing to stand up.'},
 chromeKnee:{name:'The Municipal Knee',links:['brass'],desc:c=>'The lift takes you two miles up a chrome shin. Through the rain you can see the whole city bend. Taxis pour into the crease behind the joint like blood into a cut.'+(c.f.join?'':' On the station concourse a woman in a wet motorcycle suit is trying to buy the rights to a fist.')},
 chromeChute:{name:'The Downhill Freight',links:[],desc:'A single white line goes over the parapet. Beyond it the sound of the traffic changes key.'},
 chromeCourt:{name:'The Municipal Film Court',links:[],desc:'On the back of a sheet white faces appear and disappear as the film winds through. At the bench a judge in dark glasses whispers the names to his dog.'},
}
function scene(c){
 const f=c.f
 if(c.at==='chromeBridge')return walkScene(c)
 if(c.at==='chromeChute')return ridingScene(c)
 if(c.at==='chromeCourt')return verdictScene(c)
 if(c.at!=='chromeKnee')return
 if(!f.join)return 'BENEATH THIS LINE ALL MOVEMENT IS METERED. The woman stands quite still and lets a small man in theatre blacks turn the pages of her newspaper.'
 if(f.cut)return tapeScene(c)
 if(c.done('chrome:free'))return ['A wooden shadow passes over the concourse. Two legs now.','In the little copy of the station in the street outside, a tiny train pulls in.','A steady stream of molten iron passes overhead on its way to the feeding spoon.'][f.gifts[5]/2]+' The ticker over the turnstile has stopped for good.'
 if(c.done('chrome:spoons'))return 'The first freight has come home to a bankrupt city. A man in dark glasses is trying to serve a summons on a joint two miles across. The case will be heard at the Film Court.'
 if(f.films.nerve)return 'The sleepers are on the downhill freight. Sid parks the flatbed under the awning. You can splice any of your old films into a stunt reel for the ride.'
 if(f.films.fare)return '“Every time we shoot a film they have to give us a copy,” says Ramona. “The things I’d do with a copy of myself.” She points to a warm socket behind your ear. “The factory or the warehouse will get us into the exchange.”'
 return '“A rental body stays wherever you leave it,” says Sid. “We go in together. You can rehearse us over and over. When all the little lights come on, we’ll do it for real.”'
}
function actions(c,add){
 const f=c.f
 if(c.at==='chromeBridge')return bridge(c,add)
 lifts(c,add)
 if(c.at==='chromeCourt')return court(c,add)
 if((c.at==='spire'||c.at==='chromeKnee')&&c.has('chromeTeeth')){
   const out=c.at==='chromeKnee'
   add('train','Button train to '+(out?'Twelve Towers':'the Municipal Knee'),{hours:0},()=>{
     c.move(out?'spire':'chromeKnee');c.log('A conductor checks your teeth against the chart and waves you through. The train is still in full flight when it reaches the pavement.')
   })
 }
 if(c.at==='chromeChute'){
   downhill(c,add)
   add('back','Take the lift back',{hours:0,group:'Travel',hint:'Keep the run suspended.'},()=>{c.move('chromeKnee');c.log('You pull the lead out of your spine. The picture holds.')})
 }
 if(c.at!=='chromeKnee')return
 if(!f.join){
   add('meet','Stand in for the page turner',{hours:0},()=>{
     f.join=true
     c.log('“I’m Ramona. Used to be in pictures. This is Sid, sold the rights to his hands. Now he can’t touch anything that isn’t a prop.”\n\nSid folds the racing pages into a long knife and hands it to you.\n\n“People from downstairs,” she says, “can make moves the Knee doesn’t own. Lend us yours. We’ll let you keep the negatives.”')
   })
   return
 }
 booth(c,add)
 if(c.done('chrome:free')&&!f.cut)add('bridge',f.walk?'Resume the city’s walk':'Pilot the walking city',{hours:0,group:'Travel'},()=>{
   c.move('chromeBridge');c.log('A blind woman puts your fingers to the needles. Six faces look back at you from the polished brass.')
 })
 if(c.done('chrome:spoons')&&!f.cut)add('court','Visit the Municipal Film Court',{hours:0,group:'Travel'},()=>{c.move('chromeCourt');c.log('Lettice the mayor takes you in the back way, through a room of portraits hung up by their ears on washing lines.')})
 if(f.films.nerve&&!f.cut)add('chute',f.ride?'Resume the descent':'Visit the Downhill Freight',{group:'Travel',hours:0},()=>{c.move('chromeChute');c.log('Six thousand people asleep on a train with no brakes. Ramona starts the bikes one after another with the same kick.')})
}
function journal(c){
 const f=c.f
 if(!f.join)return
 if(f.cut)return 'Back to the Municipal Knee above the Ninth Borough. Finish the rehearsal or eject the tape.'
 if(f.ride)return 'The motorcycle is suspended over the Downhill Freight. Return to the Municipal Knee to resume the ride.'
 if(f.walk)return 'The city awaits your next stride on the Walking Bridge above the Municipal Knee.'
 if(!f.films.nerve)return 'At the Municipal Knee above the Ninth Borough, film '+(!f.films.fare?'the station theft.':!f.films.dentist&&!f.films.rain?'the factory or the kiss warehouse.':'the tendon exchange.')
 if(c.done('chrome:spoons')&&!c.done('chrome:free'))return 'The Municipal Film Court above the Ninth Borough awaits a verdict. Cut the six portraits into loops.'
 if(c.done('chrome:free')&&f.routes.length<3)return 'The Walking Bridge above the Municipal Knee. Pilot the city to a new landing. '+f.routes.length+' of three crossings made.'
 if(f.perfect.length===3)return 'Three freights cleared in single passes. Ramona’s bike is yours.'
 return 'Downhill Freight, Municipal Knee. Loads recovered — '+f.saved.map(a=>a.length).join(' / ')+' of 4 / 5 / 6. Clear each in one ride for a motorcycle.'
}
export default {
 id:'chrome',title:'The Municipal Knee',guide:{at:'brass',text:'Ride the lift up a chrome shin. Two stunt thieves need someone who can still move for free.'},
 places,items,scene,actions,journal,tests,bonuses,needs:['spy'],
 init:()=>({join:false,head:0,tapes:[],cut:'',films:{},links:[],soap:false,ride:null,route:null,saved:[[],[],[]],perfect:[],gifts:Array(6).fill(null),loops:[],loan:null,strip:[],walk:null,anchor:'',routes:[],passengers:[[],[],[]]})
}
