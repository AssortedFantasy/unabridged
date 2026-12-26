// Rimhaven → wheelYard. Deeds reed, kiln, queen (titles), shops, family,
// trials, common, echo, contrary, judge and wind (the flag scandal), road,
// gold, clean, dozen, post, lamp and house. wheelPass opens the public mail
// service at rally stops. All race mechanics live in wheel/drive.mjs.
// wheel:locate and wheel:outbound are the two Short Rope runs.
// wheel:pumps improves all dives. wheel:lamps helps navigate reefs.
import {dispatch,dispatchText,departures,methodName,prizes} from './wheel/relief.mjs'
import {race,raceMenu,raceScene,standings,jobs} from './wheel/race.mjs'
import {standard,terrain} from './wheel/drive.mjs'
import {cups,courses,drivers} from './wheel/courses.mjs'
import {design,shed,tent,tentScene} from './wheel/dock.mjs'
import {road,startRoad,camp,campScene,mile,mileScene,household} from './wheel/road.mjs'
// Net Loft: float+ground marks qualifying runs, school = every tag,
// milk = Milk Cup, market = all four orders. The running net snapshots
// both ships. Flying fish sales use bins, never the player inventory.
import {fishPrizes} from './wheel/flying.mjs'
// The ridge of a tagged house sturgeon. fishDoor opens the front door
// (threshold belongs to the Pins’ shared step on the road),
// cottage is the birth, household restores all rooms. shore = return stop.
import {house,returnFish,houseText,householdGoods} from './wheel/ridge.mjs'
import {fishing,fishingView} from './wheel/net.mjs'
import {loft,loftView} from './wheel/loft.mjs'
import {tests} from './wheel/tests.mjs'

const basic='punt dart lug lugger fan tent ash basket spur drum pump foot'.split(' ')
const crews=()=>({ma:0,kid:0,wind:0,clerk:0})
const tab={
  pick:['Race a single heat','Try any of nine tracks. Purses for all finishers. Ties favour your ship.'],
  cup:['Enter a championship','Three races per title. You can refit between starts.'],
  trial:['Attempt a driving trial','Six individual challenges and a stock race.'],
  road:['Plan a continental rally','Twelve crossings, no entry fee. Use the ship in the yard.'],
  echo:['Chase a personal best','Race your old performance sector for sector.'],
  back:['Run a track backwards','Take on all four skippers on the reverse of a road you have won.'],
  post:['Ride the mail service','Visit a stop on the continental rally. Return from the same post.']
}
function yardScene(c){
  const f=c.f
  const lines=[design(f)+' '+methodName(f)+'.']
  if(!f.finishes&&!f.menu)lines.push('Start with a heat at the Corks. Recruit two free crew in the Crockery Tent. The drawing shed has the driver’s notes.')
  if(f.meet){
    const m=f.meet,city=cups[m.id]
    const course=courses[city.tracks[m.round]]
    lines.push(city.name+', round '+(m.round+1)+' · '+course.name+'. '+standings(f,m.table)+'.')
    if(f.menu==='cup')lines.push('Road book · '+course.legs.map(terrain).join(' → ')+'.')
  }
  if(f.maker)lines.push(drivers[f.maker].yard+' test · '+jobs[f.maker].label)
  if(f.menu==='road')lines.push('Choose between two roads at each camp. Carry speed, damage, heat and spring into the next crossing. Each missing water costs 4 lengths. One local errand per camp. Service as often as supplies last.'+(f.best!=null?' Best lead '+f.best+'.':''))
  return lines.join('\n\n')
}
function yard(c,add){
  const f=c.f
  departures(c,add)
  if(!f.menu){
    for(const [k,[label,hint]]of Object.entries(tab)){
      if(k==='echo'&&!Object.keys(f.records).some(t=>Object.values(cups).some(x=>x.tracks.includes(t))))continue
      if(k==='back'&&!f.won.some(t=>t!=='mule'))continue
      if(k==='post'&&!c.has('wheelPass'))continue
      add('menu'+k,k==='cup'&&f.meet?'Resume championship':label,{hours:0,hint},()=>{
        f.menu=k
        c.log(hint)
      })
    }
    return
  }
  add('yard','Return to the race board',{hours:0},()=>{
    f.menu=''
    c.log('The board keeper rubs out a name with his thumb and waits.')
  })
  if(f.menu==='post'){
    for(const [j,{to}]of road.entries())if(to!=='rim'&&c.has('wheelPass'))
      add('post'+to,'Ride to '+c.place(to).name,{hours:2,group:j<6?'Outward posts':'Return posts'},()=>{
        f.menu=''
        c.move(to)
        c.log('Two blue flags for a passenger. The post ship puts you off just clear of the road.')
      })
  }else if(f.menu==='road')add('begin','Start the twelve roads',{hint:'The Linnet sets the pace. Finish level or ahead to win. Withdrawing ends the run.'},()=>startRoad(c))
  else raceMenu(c,add)
}
export default {
  id:'wheel',title:'The Crown on Wheels',
  needs:['sail','below'],guide:{at:'rim',text:'Visit the wheel yard at Rimhaven. Build a landship, meet the pit crew and race the old postal road.'},
  places:{
    wheelRoof:{name:'Mr Loft’s House',links:[],desc:'An entire house full of ordinary furniture, on the back of a flying sturgeon.'},
    wheelNets:{name:'Net Loft',links:['wheelYard'],desc:'A staircase lashed to the running board. Beyond a row of dripping nets, low in the air, an entire school of fish is making the turn at the Corks.'},
    wheelFlying:{name:'The Flying Fishery',links:[],desc:'Two ships abreast. A curved net of white water rises between them.'},
    wheelFreight:{name:'The West Cutting',links:[],desc:'Deliver in five sectors. A skid, a heat spill or excess cargo speed each breaks a lashing. A breakdown breaks two.'},
    wheelYard:{name:'The Wheel Yard',links:['rim'],desc:'A bell swings from a spar between two oyster sheds. Below it, in rows on the beach, are the least seaworthy vessels in the world.'},
    wheelShed:{name:'Drawing Shed',links:['wheelYard'],desc:'Full-size patterns cover the floorboards. The shipwright’s boys walk on the narrow white spaces in between.'},
    wheelTent:{name:'Crockery Tent',links:['wheelYard'],desc:'The crews, the owners and the race officials eat together. An enormous dresser is tied down with a red rope.'},
    wheelLine:{name:'The Racing Line',links:[],desc:'Each sector adds lengths. Most lengths wins. Watch the next turn and keep timber above zero.'},
    wheelCamp:{name:'The Twelve Roads',links:[],desc:'One local errand before each crossing. A shortage costs four lengths per missing water.'},
    wheelMile:{name:'The Long Post',links:[],desc:'The old mail pennant streams away ahead of you.'}
  },
  items:{
    ...prizes,...fishPrizes,...householdGoods,
    wheelPass:{name:'Road list',desc:'Free passage on the post ships between the Wheel Yard and the stops on the twelve roads.',tags:'pass letter',value:18},
    wheelCrown:{name:'Crown on Wheels',desc:'The wheel from a wheelbarrow set with jewels. Still turns freely on the end of a finger.',slot:'head',traits:{speech:2,luck:1},tags:'crown jewel metal',value:55},
    wheelPlate:{name:'Pit crew plate',desc:'Four small wishes under the glaze. One of them asks for more potatoes.',slot:'offhand',traits:{heart:2,warmth:1},tags:'ceramic plate',value:18}
  },
  init:()=>({
    room:null,rooms:[],bestTilts:{},shore:'',
    sister:null,moniker:'',lastHeat:null,lastCatch:null,mate:'don',mesh:'plain',loft:'',net:null,tagged:[],bins:{},delivered:[],floats:[],hauls:0,highWater:0,ridge:false,
    build:standard(),crew:[],owned:basic.slice(),plans:{},boat:0,shop:'',menu:'',tent:'',
    race:null,meet:null,trip:null,finishes:0,starts:0,records:{},seasons:0,wins:0,won:[],back:[],trials:[],cups:[],
    turns:crews(),spoken:[],vets:[],maker:'',stamps:{red:0,mill:0,blue:0},favours:0,crossings:0,golds:0,
    method:'plain',sentDay:{},dispatch:null,reunited:false,door:'',supperDay:0
  }),
  scene(c){
    const f=c.f
    switch(c.at){
      case 'wheelRoof':return houseText(c)
      case 'wheelNets':return loftView(c)
      case 'wheelFlying':return fishingView(c)
      case 'wheelFreight':return dispatchText(c)
      case 'wheelYard':return yardScene(c)
      case 'wheelShed':return design(f)
      case 'wheelTent':return tentScene(f)
      case 'wheelLine':return raceScene(c)
      case 'wheelCamp':return campScene(c)
      case 'wheelMile':return mileScene(c)
    }
  },
  actions(c,add){
    switch(c.at){
      case 'wheelRoof':return house(c,add)
      case 'wheelNets':return loft(c,add)
      case 'wheelFlying':return fishing(c,add)
      case 'wheelFreight':return dispatch(c,add)
      case 'wheelYard':return yard(c,add)
      case 'wheelShed':return shed(c,add)
      case 'wheelTent':return tent(c,add)
      case 'wheelLine':return race(c,add)
      case 'wheelCamp':return camp(c,add)
      case 'wheelMile':return mile(c,add)
    }
    returnFish(c,add)
    if(c.at==='high'||c.at==='jade')household(c,add)
    if(c.has('wheelPass')&&c.at!=='rim'&&road.some(k=>k.to===c.at))
      add('mail','Post ship to Rimhaven',{hours:2},()=>{
        c.move('wheelYard')
        c.log('The mail crew leave you with the oyster sheds in sight.')
      })
  },
  defeat(c,at){
    if(at==='wheelFlying')c.f.net=null
    if(at==='wheelFreight')c.f.dispatch=null
    if(at==='wheelLine'){
      if(c.f.race?.mode==='cup')c.f.meet=null
      c.f.race=null
    }
    if(at==='wheelCamp'||at==='wheelMile')c.f.trip=null
  },
  journal(c){
    const f=c.f
    const hints=[]
    if(f.ridge&&!c.done('wheel:cottage'))hints.push('Climb to Mr Loft’s house from the Net Loft in the Wheel Yard.')
    if(f.tagged.length&&f.tagged.length<8&&c.at==='wheelNets')hints.push('Flying fish register '+f.tagged.length+'/8.')
    if(c.done('wheel:house')&&!f.door)hints.push('Visit the Pins for supper at the Windward Steps.')
    if(f.door==='asked')hints.push('On the rally, load the Pins’ door at the Jade Estuary and hang it at the Windward Steps. Looking glass changes where it opens.')
    if(f.meet)hints.push(cups[f.meet.id].name+' · '+standings(f,f.meet.table)+'.')
    if(f.trials.length&&f.trials.length<6)hints.push('Driving trials '+f.trials.length+'/6.')
    if(f.maker)hints.push(drivers[f.maker].yard+' stamps '+f.stamps[f.maker]+'. '+jobs[f.maker].label)
    if(f.justice&&!f.weather)hints.push('Weather works beneath the judges’ table.')
    else if((f.memo||f.tape||f.sworn)&&!f.justice)hints.push('Challenge the yellow flag in the Crockery Tent. Bring the factory invoice and a witness or a racing plate.')
    if(f.crossings&&c.at==='wheelYard')hints.push('Road crossings '+f.crossings+' · best lead '+f.best+'.')
    return hints.join(' ')||undefined
  },
  tests
}
