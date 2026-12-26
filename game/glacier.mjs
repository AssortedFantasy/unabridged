// glacier:fold (first crossing), :town (wall buckets), :fair/:hide/:milk
// settle the cattle. The river runs only on explicit local moves.
import {home,herd,mouth,loc} from './glacier/river.mjs'
import {trade,controls,placeText,survey} from './glacier/voyage.mjs'

const start=['green','market','pass','high','frost','glacierWorks'].map(k=>'go:'+k)
const g=s=>s.split(' ').map(k=>'glacier:'+k)
const wake=[start,g('launch n n ride n wake')]
const dairy=[wake,g('ride s w n n ww milk town')]
export default {
  id:'glacier',title:'Ice at Both Ends',
  guide:{at:'frost',text:'At the Whistling Works, go looking for a stolen herd on a river that turns inside out.'},
  places:{
    glacierWorks:{name:'Whistling Works',links:['frost'],desc:'Three broad belts of ice run side by side down a long valley. At the lip of the great precipice the whole river rolls over like a tongue into a mouth. On your side an enormous pair of bellows opens and shuts. A boy with bad teeth holds out the harness of a catapult.'},
    glacierRiver:{name:'The Pother',links:[],desc:placeText}
  },
  init:()=>({p:home,t:0,menu:'',target:null,face:''}),
  scene(c){
    const f=c.f
    if(c.at==='glacierRiver')return survey(c)
    if(c.at==='glacierWorks'&&!f.outcome)return 'Missing since the last thaw — one girl in a sweater, thirteen head of cattle, whereabouts '+loc(herd,f.t)+'. The pilot has their bearing.'
  },
  actions(c,add){
    const f=c.f
    if(c.at==='glacierWorks'){
      add('launch','Ride the sling to Whistle',{hint:'Board the river at South wall 5. Return by catapult at any time.'},()=>{
        f.p=home;f.menu='';c.move('glacierRiver')
        c.log('“Where do you want your legs?” asks the boy, having fastened them to something. The bellows fills. A sound like a hundred girls screaming. Then the almost uncomfortable softness of snow.')
      })
      return
    }
    if(c.at!=='glacierRiver')return
    trade(c,add)
    controls(c,add)
    add('out','Call the catapult',{group:'Shore',hint:'Return to Whistling Works. The belts stop.'+(f.driving?' The herd returns to its slab.':'')},()=>{
      c.move('glacierWorks')
      c.log('A net drops. The Pother roars away below you. The boy has already got the kettle on.')
    })
  },
  after(c,a,prev){
    if(prev.at==='glacierRiver'&&c.at!==prev.at){c.f.driving=false;c.f.menu=''}
  },
  defeat(c){c.f.driving=false},
  journal(c){
    const f=c.f
    if(!c.state.seen.glacierRiver)return
    if(f.driving)return 'Drive the cattle to the fair, to Tongue under the ice, or to Mere the butcher on Cloud. Set the pilot to choose.'
    if(!f.outcome)return 'Find Coe at Lost herd on Cloud, now at '+loc(herd,f.t)+'. Enter the Pother at Whistling Works in the Pale Reach.'
    if(!f.town)return 'Meet Coe under the ice at Tongue, '+loc(mouth,f.t)+'.'
    return 'The buckets cross between sky and cave at column 5 on both walls.'
  },
  tests:[
    {name:'Dairy',steps:dairy,check:c=>c.done('glacier:milk')&&c.f.lift},
    {name:'Sale',steps:[wake,g('w w n fair coast town out')],check:c=>c.done('glacier:fair')&&c.at==='glacierWorks'},
    {name:'Insurance',steps:[wake,g('ride s w n hide coast town')],check:c=>c.done('glacier:hide')&&c.done('glacier:town')},
    {name:'Runners',steps:[start,g('launch n shift chart aim43 wantcave map back out')],check:c=>c.f.skates&&c.f.target===43}
  ]
}
