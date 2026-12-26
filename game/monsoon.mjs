// The Door Market at sun. monsoon:white opens the dry road and the quarry.
// :ber, :crabber, :mare persist through wrecks. :water and :wood are complete
// watershed changes. monsoonScale is a renewable green dye from fig roots.
import {places,items,shore,shoreScene,crossing} from './monsoon/land.mjs'
import {ride,rideScene} from './monsoon/riding.mjs'
import {lakeInit,lake,underwaterItems,wetScene,lakeActions,diveIn,sinkStatus} from './monsoon/hollows.mjs'
import {hearing,hearingItems,hearingInit,listen} from './monsoon/hearing.mjs'
import tests from './monsoon/tests.mjs'
const none=()=>[false,false,false]
export default {
  id:'monsoon',title:'A Door Against the Monsoon',
  guide:{at:'sun',text:'Find the Door Market beyond Ibis Gate and ride the first wave of rain with a pink river dolphin.'},
  places:{...places,monsoonLake:lake},items:{...items,...underwaterItems,...hearingItems},
  init:()=>({intro:false,seen:none(),clean:none(),trips:[0,0,0],helped:none(),relics:none(),run:null,
    mussels:0,seeds:0,figs:[],bores:[],splice:false,shod:false,pod:false,...lakeInit(),...hearingInit()}),
  scene(c){
    if(c.at==='monsoonSpill'&&c.f.run)return rideScene(c)
    if(c.at==='monsoonLake'&&c.f.dive)return wetScene(c)
    if(c.at==='monsoonSlip'||c.at==='monsoonSink')return shoreScene(c)
  },
  actions(c,add){
    if(c.at==='monsoonSpill'&&c.f.run)ride(c,add)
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
    return 'Door Market beyond Ibis Gate · '+f.bores.length+'/6 springs, '+f.figs.length+'/6 fig woods, '+f.clean.filter(Boolean).length+'/3 clean runs. '+
      (!f.tame?'Dive at the Blue Sink. '+sinkStatus(f):!f.trips[2]?'Ride the Standing Fall from the Blue Sink.':'Pigeon rides with her family.')
  },
  tests
}
