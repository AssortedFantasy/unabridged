// glacier:fold (first crossing), :town (wall buckets), :fair/:hide/:milk
// settle the cattle. :lift moves the houses, :procession gives glacierSwan,
// :choir gives glacierHorn. f.projects[1] unlocks ice oranges in Winter.
// :copies publishes both accounts and gives Tongue the dairy, like :admit.
// The river runs only on explicit local moves.
import {home,herd,mouth,loc} from './glacier/river.mjs'
import {trade,controls,placeText,survey} from './glacier/voyage.mjs'
import {councillors,houseCount,planText} from './glacier/exodus.mjs'
import {routes} from './glacier/timetable.mjs'
import {ward,district,products} from './glacier/district.mjs'
import {hornText,hornActions} from './glacier/horn.mjs'
import {herd as cattle,herdText,herdItems} from './glacier/herd.mjs'

const start=['green','market','pass','high','frost','glacierWorks'].map(k=>'go:'+k)
const g=s=>s.split(' ').map(k=>'glacier:'+k)
const wake=[start,g('launch n n ride n wake')]
const claim=[wake,g('ride s w n hide claim shift0 shift0 shift0 shift1 shift3')]
const dairy=[wake,g('ride s w n n ww milk town')]
const whole=g('desk '+[381,271,262,0,81,357,321,156,315].map((r,i)=>'house'+i+' port'+routes[r].dock+' send'+routes[r].a+' book'+r).join(' ')+' sail')
const scores=['nnn','nssnwssnnn','nneswsnn','ewsnsneeses','nswrwnnsss','enwwwsnnn','erwwswss','senwneswsnen']
const calls=m=>[...m].map(k=>'glacier:say'+(k==='r'?'ride':k))
const flock=[dairy,g('out launch bird pipe'),scores.map((s,i)=>[g('model song'+i),calls(s),g('play')])]
export default {
  id:'glacier',title:'Ice at Both Ends',
  guide:{at:'frost',text:'At the Whistling Works, go looking for a stolen herd on a river that turns inside out.'},
  places:{
    glacierWorks:{name:'Whistling Works',links:['frost'],desc:'Three broad belts of ice run side by side down a long valley. At the lip of the great precipice the whole river rolls over like a tongue into a mouth. On your side an enormous pair of bellows opens and shuts. A boy with bad teeth holds out the harness of a catapult.'},
    glacierRiver:{name:'The Pother',links:[],desc:placeText}
  },
  items:{
    ...products,
    ...herdItems,
    glacierHorn:{name:'Half a bronze lung',tags:'instrument brass',slot:'offhand',traits:{speech:2,sail:1},desc:'Carry to the Oatcake watch bill to call the birds and clear the weather for two watches.'},
    glacierWing:{name:'Underwing',tags:'feather wing',slot:'back',traits:{speed:3,rain:3},desc:'The country in the bird’s shadow has no word for rain.'},
    glacierDoor:{name:'Gold house door',desc:'The lock clicks shut behind you each time you take a step. A broad shield from drowned Tongue.',tags:'shield wood',slot:'offhand',traits:{guard:2,rain:2}},
    glacierSwan:{name:'Paper swan',desc:'An enormous rice-paper bird, lit from within by a small child with a taper. Skates over the Pother.',slot:'mount',traits:{speed:2,sail:2,haul:1},tags:'bird mount'}
  },
  init:()=>({p:home,t:0,menu:'',target:null,face:'',book:{},houses:{},tides:0,projects:{},used:{},cleared:[],records:{}}),
  scene(c){
    const f=c.f
    if(c.at==='glacierRiver')return planText(c)||hornText(c)||[f.ward==null&&!f.auction&&!f.claim?survey(c):'',herdText(c),ward(c)].filter(Boolean).join('\n\n')
    if(c.at==='glacierWorks'&&!f.outcome)return 'Missing since the last thaw — one girl in a sweater, thirteen head of cattle, whereabouts '+loc(herd,f.t)+'. The pilot has their bearing.'
  },
  actions(c,add){
    const f=c.f
    if(c.at==='glacierWorks'){
      district(c,add)
      add('launch','Ride the sling to Whistle',{hint:'Board the river at South wall 5. Return by catapult at any time.'},()=>{
        f.p=home;f.menu='';c.move('glacierRiver')
        c.log('“Where do you want your legs?” asks the boy, having fastened them to something. The bellows fills. A sound like a hundred girls screaming. Then the almost uncomfortable softness of snow.')
      })
      return
    }
    if(c.at!=='glacierRiver')return
    if(f.office&&councillors(c,add))return
    if(cattle(c,add))return
    if(!f.wheel&&!f.driving&&councillors(c,add))return
    if(district(c,add))return
    if(!f.wheel&&hornActions(c,add))return
    trade(c,add)
    controls(c,add)
    add('out','Call the catapult',{group:'Shore',hint:'Return to Whistling Works. The belts stop.'+(f.driving?' The herd returns to its slab.':f.wheel?' Return the curd.':'')},()=>{
      c.move('glacierWorks')
      c.log('A net drops. The Pother roars away below you. The boy has already got the kettle on.')
    })
  },
  after(c,a,prev){
    if(prev.at==='glacierRiver'&&c.at!==prev.at){c.f.driving=false;c.f.menu='';c.f.office='';c.f.selected=null;c.f.ward=null;c.f.wheel=null;c.f.auction=null;c.f.claim=null}
  },
  defeat(c){c.f.driving=false;c.f.office='';c.f.selected=null;c.f.ward=null},
  journal(c){
    const f=c.f
    if(!c.state.seen.glacierRiver)return
    if(f.driving)return 'Drive the cattle to the fair, to Tongue under the ice, or to Mere the butcher on Cloud. Set the pilot to choose.'
    if(!f.outcome)return 'Find Coe at Lost herd on Cloud, now at '+loc(herd,f.t)+'. Enter the Pother at Whistling Works in the Pale Reach.'
    if(f.appeal)return 'Print both counts at the Press on Cloud. Ride until the Lamp on Horse passes alongside, once in the sky and once in the cave.'
    if(!f.town)return 'Meet Coe under the ice at Tongue, '+loc(mouth,f.t)+'.'
    if(houseCount(f)<9)return houseCount(f)+' houses ashore. Draw up a sailing order at Tongue in the cave. The buckets cross faces at column 5 on either wall.'
    return c.done('glacier:procession')?'The houses of Tongue line the south wall.':'Back at Tongue, fit nine lantern houses into a single tide.'
  },
  tests:[
    {name:'Dairy',steps:dairy,check:c=>c.done('glacier:milk')&&c.f.lift},
    {name:'Three cattle',steps:[wake,g('w w n fair bid offer0 offer7 offer7 offer8 offer0 sign')],check:c=>c.has('glacierTeam')&&c.has('glacierHeifer')},
    {name:'Wet signatures',steps:[claim,g('file')],check:c=>c.has('glacierTicket')},
    {name:'Two accounts',steps:[claim,g('copy shift0 shift1 shift3 shift3 compare coast ride ride ride ride print curl ride ride ride print coast town age0')],check:c=>c.done('glacier:copies')&&!!c.f.wheel&&!c.has('glacierTicket')},
    {name:'Under and back',steps:[start,g('launch n n n n e s wake w n fair chart aim22 coast')],check:c=>c.done('glacier:fold')&&c.f.p===22},
    {name:'Rider',steps:[dairy,g('age3 s s w e n s n ride cut')],check:c=>c.has('glacierTruck')},
    {name:'Cheese board',steps:[wake,g('ride s w n hide claim return coast town age0 s e e ride ride cut chart aim85 coast age1 s s w e n cut coast age2 s s w e n s cut coast age3 s s w e n s n ride cut')],check:c=>c.has('glacierTruck',4)&&c.has('glacierKnife')},
    {name:'Supper on the ice',needs:['winter'],steps:[dairy,g('age0 s e e ride ride cut out'),'go:frost','go:winterJetty','winter:light','winter:cheese'],check:c=>c.state.flags.winter.grub===14&&!c.has('glacierTruck')},
    {name:'Blue weather',needs:['winter'],steps:[flock,g('out'),'go:frost','go:winterJetty','winter:light','winter:pagecrew','winter:sing'],check:c=>c.state.flags.winter.skyUntil===2},
    {name:'Continents',steps:flock,check:c=>c.has('glacierWing')&&c.has('glacierHorn')},
    {name:'Song for one',steps:[dairy,g('out launch bird pipe model song1 solo1 sayn unsay solo0 chorus saye fromtop abandon')],check:c=>c.f.atHorn&&!c.f.score},
    {name:'Window tongs',needs:['winter'],steps:[start.slice(0,-1),'go:winterJetty','winter:light','winter:leave','winter:pier','winter:lower','winter:coastE','winter:coastE','winter:floodE','winter:coastE','winter:floodM','winter:load34','winter:brake','winter:climbW','winter:climbW','winter:floodW','winter:land','winter:stairs','go:frost','go:glacierWorks',g('launch ee ee break24 n')],check:c=>c.f.p===24&&c.f.cleared.includes(24)},
    {name:'Sale',steps:[wake,g('w w n fair coast town out')],check:c=>c.done('glacier:fair')&&c.at==='glacierWorks'},
    {name:'Insurance',steps:[wake,g('ride s w n hide coast town')],check:c=>c.done('glacier:hide')&&c.done('glacier:town')},
    {name:'Runners',steps:[start,g('launch n shift chart aim43 wantcave map back out')],check:c=>c.f.skates&&c.f.target===43},
    {name:'One tide',steps:[dairy,whole,whole],check:c=>c.has('glacierSwan')&&c.done('glacier:one')&&c.f.tides===1},
    {name:'New neighbours',steps:[dairy,whole,g('chart aim0 coast ward0 project supply street ward2 project street ward3 project street ward4 project street ward5 hire street ward6 project street ward7 project street ward8 project street hearse8 ward1 hire supply street out caravan')],check:c=>c.done('glacier:mayor')&&c.has('glacierBoots')&&c.has('glacierLens')&&c.has('glacierOrange',2)&&c.f.p===0},
    {name:'Two tides',steps:[dairy,g('desk house3 port0 send0 book0 break desk undo3 house3 port0 send0 book0 sail desk house4 port0 send1 book81 sail')],check:c=>houseCount(c.f)===2&&c.f.tides===2}
  ]
}
