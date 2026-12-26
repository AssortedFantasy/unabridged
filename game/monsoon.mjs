// The Door Market at sun. monsoon:white opens the dry road and the quarry.
// :ber, :crabber, :mare persist through wrecks. :water and :wood are complete
// watershed changes. monsoonScale is a renewable green dye from fig roots.
import {places,items,shore,shoreScene,crossing} from './monsoon/land.mjs'
import {ride,rideScene} from './monsoon/riding.mjs'
import {lakeInit,lake,underwaterItems,wetScene,lakeActions,diveIn,sinkStatus} from './monsoon/hollows.mjs'
import {hearing,hearingItems,hearingInit,listen} from './monsoon/hearing.mjs'
import {pairPlace,twinItem,pairScene,pairActions,pairedDoor,ferry} from './monsoon/echo.mjs'
import tests from './monsoon/tests.mjs'
const none=()=>[false,false,false]
export default {
  id:'monsoon',title:'A Door Against the Monsoon',needs:['tide'],
  guide:{at:'sun',text:'Find the Door Market beyond Ibis Gate and ride the first wave of rain with a pink river dolphin.'},
  places:{...places,monsoonLake:lake,monsoonPair:pairPlace},items:{...items,...underwaterItems,...hearingItems,monsoonButton:twinItem},
  init:()=>({intro:false,seen:none(),clean:none(),trips:[0,0,0],helped:none(),relics:none(),run:null,
    mussels:0,seeds:0,figs:[],bores:[],splice:false,shod:false,pod:false,...lakeInit(),...hearingInit(),
    pair:null,twinPass:false,twinWins:[],twinButtons:[],twins:false,herd:false,hatches:none()}),
  scene(c){
    if(c.at==='monsoonSpill'&&c.f.run)return rideScene(c)
    if(c.at==='monsoonPair'&&c.f.pair)return pairScene(c)
    if(c.at==='monsoonLake'&&c.f.dive)return wetScene(c)
    if(c.at==='monsoonSlip'||c.at==='monsoonSink')return shoreScene(c)
  },
  actions(c,add){
    if(c.at==='monsoonSpill'&&c.f.run)ride(c,add)
    if(c.at==='monsoonPair'&&c.f.pair)pairActions(c,add)
    if(c.at==='monsoonSink'||c.at==='monsoonLake'&&c.f.dive)pairedDoor(c,add)
    if(c.at==='monsoonSink'||c.at==='tideDredge')ferry(c,add)
    if(c.at==='monsoonLake'&&c.f.dive){listen(c,add);lakeActions(c,add)}
    if(c.at==='monsoonSink')diveIn(c,add)
    if(c.at==='monsoonSlip'||c.at==='monsoonSink'){hearing(c,add);shore(c,add)}
    if(c.at==='rim'&&c.f.ruling==='keep')add('inland','Take the salvage boat to the Blue Sink',{},()=>{
      c.move('monsoonSink');c.log('At the inland end of the pen a great clump of fine white salt flowers out of the spray as you come up.')
    })
    if(c.at==='reefWheel')crossing(c,add)
  },
  journal(c){
    const f=c.f
    if(!f.intro&&!f.seen[0])return
    if(!f.trips[0])return 'Ride the White Run from the Door Market beyond Ibis Gate. Aim Pigeon, then steer the door. Sweep finds between you.'
    if(c.done('tide:pen')&&!f.twins)return f.twinPass?'Swim with Salt at the Blue Sink. Passages cleared '+f.twinWins.length+'/4.':'Bring the flipper cast to C2 in the Blue Sink. Use the ship’s sounding pipe to open the net.'
    return 'Door Market beyond Ibis Gate · '+f.bores.length+'/6 springs, '+f.figs.length+'/6 fig woods, '+f.clean.filter(Boolean).length+'/3 clean runs. '+
      (f.herd?'Marching tortoises · '+f.hatches.filter(Boolean).length+'/3. ':'')+
      (!f.tame?'Dive at the Blue Sink. '+sinkStatus(f):!f.trips[2]?'Ride the Standing Fall from the Blue Sink.':'Pigeon rides with her family.')
  },
  tests
}
