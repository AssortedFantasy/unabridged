// Pilgrims start in pgHouse off pass. The road register activates eight
// local districts, elective politics and routes, never an oath or a clock.
// Public marks pilgrim:hearth, steps, flour, coal, ridge, salt (+all) count
// even solitary and unobservant journeys. Prefix with with or living for
// companion arrivals or two researched stops (including a local return
// after walking all four kinds of stop). A living mark
// grants standing in that itinerary's ward (board.mjs). pilgrim:answered,
// bed, rope, deathbed, parliament, guardian/lodgers/rotate are permanent.
// Effects of a currently enacted law belong in f.enacted, not c.done.
// Shared equipment, trade goods and their uses are in pilgrim/economy.
import {districtSetup} from './pilgrim/board.mjs'
import {items,workshop,kitchenScene} from './pilgrim/economy.mjs'
import {ward,wardScene} from './pilgrim/wards.mjs'
import {debate,parliament,docket} from './pilgrim/debate.mjs'
import {infirmary,hearing,deposition,convictions,creed,pending} from './pilgrim/hearing.mjs'
import {roadScene,gateScene,wayStatus,routeStatus,observe,bonuses,roadBook,itineraries,station,returns} from './pilgrim/walk.mjs'
import {tests} from './pilgrim/replays.mjs'
import {following,company,bring,invite,travel} from './pilgrim/company.mjs'

const house='pgHouse'
const wing=(name,desc)=>({name,desc,links:[house]})
const rooms={
  pgHouse:{name:'Hospice of the Lower Bar',links:['pass'],desc:'An old toll gate with the doors taken off. Above the arch a man has been at work all morning on a sign, painting and repainting the word Free. At your feet is a little pile of walnut shells, each bitten neatly in half.'},
  pgBench:wing('The back kitchen','The ovens are set into the wall under the infirmary for warmth. Two women in wet clogs stand in the doorway debating who was the first in their family to be born here.'),
  pgBeds:wing('Long ward','A wash basin, a prayer desk, a row of rough hurdles hung with thin blankets. The rattle of the oven doors comes up through the flags.'),
  pgRoad:wing('Walkers’ porch','There are six bags hanging behind the glass. On the face of each, a map worked in the brightest thread the house could afford. Between them a stack of little books sewn down the spine with black cotton.'),
  pgTable:wing('The Road Meeting','A well-scrubbed table. Eight seats and a stool for the clerk. Nobody has thought to leave a space behind the table so that a delegate who arrives late has to excuse herself past every other member.'),
}
const start='Enter your name at the hospice to work here. No faith required. Eight districts will open local meetings. They change only when you close a term at the Road Meeting. You can come and go freely.'
function init() {
  return {
    joined:false,paused:false,visitor:null,friends:{},chat:false,term:0,shifts:4,admit:false,floor:-1,leaflet:false,seat:'',motion:-1,
    towns:districtSetup(),riders:[],enacted:[],bills:[],harm:0,nav:'',focus:'pass',door:'',lessons:[],glean:-1,
    mix:'',offset:0,sold:0,works:'',case:'',bed:0,word:0,rope:0,extra:false,quiet:false,
    faults:[],answered:0,evidence:[],bedEnd:'',electEnd:'',wordEnd:'',ropeEnd:'',voice:false,belief:'',
    chosen:'',route:null,bagged:false,walks:{},way:'',count:0,pack:'',station:false
  }
}
function scene(c) {
  const f=c.f
  if(!f.joined||f.paused)return rooms[c.at]?(f.joined?'Your place is held. Resume work here to restore local meetings and your chosen practice.':start):undefined
  if(c.at===house)return 'Kitchen for work, gear and supplies. Long ward for patients, old violence and questions of belief. Walkers’ porch for pilgrimages. Road Meeting for district rolls and votes. You can take up any of these first.\n\n'+(f.term+1)+' · '+docket(f).issue+' · '+f.shifts+' commissions. Relief needs none. Only a vote will bring on the next term.'
  if(c.at==='pgBench')return kitchenScene(c)
  if(c.at==='pgBeds')return infirmary(c)
  if(c.at==='pgTable')return parliament(c)
  if(c.at==='pgRoad')return gateScene(c)
  return [wardScene(c),roadScene(c)].filter(Boolean).join('\n\n')||undefined
}
function journal(c) {
  const f=c.f
  if(!f.joined)return
  if(f.paused)return 'Resume work at the Hospice of the Lower Bar off High Drovers’ Road.'
  return [
    'Hospice of the Lower Bar off High Drovers’ Road. Term '+(f.term+1)+' · '+docket(f).issue+' · '+f.shifts+' commissions. Inspect the rolls at the Road Meeting.',
    routeStatus(c),wayStatus(f),creed(f),company(c),...pending(c),...returns(c),
    f.faults.length>f.answered?'Unanswered complaints in the long ward.':'',
    f.term>=6&&!f.seat?'Lodgers ask for a ninth seat in the long ward.':''
  ].filter(Boolean).join('\n\n')
}
function actions(c,add) {
  const f=c.f,group='Hospice'
  if(!f.joined||f.paused) {
    if(rooms[c.at])add('enter',f.joined?'Take up work again':'Enter the road register',{group,hours:0,hint:f.joined?'Restore practice, beliefs and local meetings.':start},()=>{
      if(!f.joined){
        c.give('pgLoaf',2);c.give('pgTaper')
        c.mark('register','Put a name in the road register')
        c.log('“Put it down any way you like to hear it,” says Ada. She has a burn on one hand in the shape of a pot handle. “We give the same share to a stranger. We ask you to call in again, that’s all.” She gives you two wrapped rations and a little light.\n\nYou can take work at the kitchen, hear a patient in the long ward, follow a pilgrimage or serve at the Road Meeting. Give food or keep watch in the districts while you’re away.')
      } else c.log('Ada has kept your place. There are the same old names above it, in a row, all the way up to the top of the page.')
      f.joined=true;f.paused=false
    })
    return
  }
  if(c.at===house)add('pause','Step away from hospice work',{group,hours:0,hint:'Hide district actions. Suspend bonuses and practice. Keep journeys and political progress. Return at any time.'},()=>{
    f.paused=true;f.pack='';c.log('The writing has worn away in the fold of your road book. The clerk copies it over for when you return.')
  })
  if(c.at==='pgBench')workshop(c,add)
  if(c.at==='pgTable')debate(c,add)
  if(c.at==='pgBeds')hearing(c,add)
  if(c.at==='pgRoad')itineraries(c,add)
  roadBook(c,add)
  bring(c,add)
  if(c.at===house)invite(c,add)
  if(!rooms[c.at]){
    ward(c,add)
    deposition(c,add)
    station(c,add)
  }
}
export default {
  id:'pilgrim',title:'The Forty-four Steps',items,places:rooms,needs:['shrine','path'],
  guide:{at:'pass',text:'Sleep at a roadside hospice, walk the routes of the poor and see whose beliefs take hold at the toll bars.'},
  init,scene,journal,actions,tests,
  after(c,a,prev){
    if(!c.f.joined||c.f.paused)return
    if(c.at!==prev.at)c.f.chat=false
    observe(c,a,prev)
    travel(c,a,prev)
  },
  bonuses(c){
    if(!c.f.joined||c.f.paused)return
    const b=bonuses(c),other=convictions(c),help=following(c)
    if(!other&&!help)return b
    const result={...b}
    for(const stats of [other,help])if(stats)for(const [k,n] of Object.entries(stats))result[k]=(result[k]||0)+n
    return result
  }
}
