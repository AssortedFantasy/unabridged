// Public entry off red. The two baths, roll heads, local terraforming and
// service record live in f.crew/land/paid. f.street.off maps relocated
// households to permanent homes. f.ran records the express sequence.
// The cart in steel reads the boiler pearl, sling and wedding carriage.
// furnaces:water[bior] addresses,
// :circuit, :roots, :letter, :burst, :twin and :bells persist after leaving.
import {grid,tile,terrain,well,horizon,taps} from './furnaces/burn.mjs'
import {actions,plate,describe,course,wagon,active} from './furnaces/boiler.mjs'
import {rolls,tapeScene,run,beat} from './furnaces/rolls.mjs'
import {goal,bread,homes,district} from './furnaces/people.mjs'
import {bench,benchScene,salvage} from './furnaces/bench.mjs'
import {board,street,duties,roadItems} from './furnaces/street.mjs'
import {relayScene,relayActions} from './furnaces/relay.mjs'
import {expressScene,expressActions,note} from './furnaces/express.mjs'
import {shelf,shelfText,planner} from './furnaces/chart.mjs'
import tests from './furnaces/tests.mjs'

const items={
  ...roadItems,
  furnacesCab:{name:'Wedding carriage',desc:'Seats two. The first passenger has tied the door open with a ribbon. Room for a second stretcher in field rescues.',slot:'mount',traits:{speed:3,heart:2,haul:2},tags:'mount wood',value:40},
  furnacesCake:{name:'Lavender soap cake',desc:'The little flower in the middle is a brass pattern for a long ankle. Fit one at Little Rain.',tags:'flower scent luxury',value:8},
  furnacesPlug:{name:'Boiler pearl',desc:'A clot of gypsum with the gauge needle running through it. It turns warm before a fire.',slot:'charm',traits:{fire:2,focus:1},tags:'stone gypsum',value:12},
  furnacesScale:{name:'Shaving of summer',desc:'Afternoon light caught in an inch of ice.',slot:'charm',traits:{warmth:3,sight:1},tags:'crystal',value:12},
  furnacesCricket:{name:'Husband cricket',desc:'Two flat notes and a tremendous effort to get up to a third.',slot:'charm',traits:{heart:1,spirit:2},tags:'insect',value:12},
  furnacesSap:{name:'Root cordial',desc:'A whole river in a bottle with a little twig for a stopper. The water comes back by the roots.',slot:'offhand',traits:{wild:1,vigor:5},tags:'sap herb',value:12},
  furnacesShoes:{name:'Fall catcher’s slippers',desc:'Thin gold leaf wrapped around a pair of feet that have to be in two places at once.',slot:'feet',traits:{speed:2,guard:1},tags:'cloth gold',value:12},
  furnacesStarter:{name:'Bread Street mother',desc:'A sour old travelling companion. Bake with her at Little Rain.',tags:'food grain',value:5},
  furnacesBell:{name:'Twin bell',desc:'A small iron shell with two notes, one so low that the grass lies flat.',tags:'instrument metal',slot:'tool',traits:{might:2,spirit:2},value:25}
}
const pages={drive:'Steering levers',map:'Chart of the Burn',rolls:'Punch rolls',bench:'Fitting bench'}
const home='furnacesRain'
function init(){
  return {started:false,page:'drive',crew:[],helm:0,step:0,trace:[],wind:0,paid:{},round:'',circuits:0,land:{},parts:[],visit:'',mother:'',letter:'',sleep:false,roots:false,salvage:false,chorus:false,street:null,shelf:[null,null,null,null],express:null,ran:[]}
}
function scene(c){
  if(c.at!==home)return
  const f=c.f,v=f.crew[f.helm]
  if(!v)return 'The washing tubs are on the roof. Far below them, seven enormous feet. “Our springs went out walking seven years ago,” says Sim, who has a towel over one shoulder and a great deal of blue tattooing up the other. “We put legs under the public baths and went after them.”'
  const status=f.crew.map((w,i)=>(i===f.helm?'Pilot · ':'')+plate(w)+(active(w)?' · roll '+w.pc+'/'+w.tape.length:'')+(w.parcel?' · '+w.parcel:'')+(f.mother===w.name?' · dough':'')).join('\n')
  if(f.wind)return status+'\nClockwork engaged for up to '+f.wind+' more hours. Stop it before taking the levers.'
  if(v.broken)return status+'\nThe bath sits open like a mussel. Inside the split, a white pearl. The molten edge is still running. You can guide it before the shell sets.'
  if(f.page==='shelf')return shelfText(f,v)
  if(f.page==='relay')return relayScene(f,v)
  if(f.page==='express')return expressScene(f,v)
  if(f.page==='street')return board(f)
  if(f.page==='rolls')return tapeScene(f,v)
  if(f.page==='bench')return benchScene(f,v)
  if(f.page==='map')return status+'\n'+grid(f)+'\nTake heat before spending pressure. Dust and addresses +2, flue +4, pool or cistern +1, garden +0, glass +3. Pump on dust or glass to plant, on a flue to open a pool. A vault skips one square.\n'+(goal(f)||'The two bells have answered.')
  const t=tile(f,v.pos)
  const notes=[status,terrain(f,v.pos)+' · '+horizon(f,v)]
  if(f.express)notes.push(note(f))
  if(f.step<4)notes.push('Each stroke takes heat here, then pays the lever cost. Bleed before going over the limit. A burst can reshape the ground.')
  if(homes[t]&&f.paid[t])notes.push(homes[t].return)
  const task=goal(f)||duties(f)
  if(task)notes.push(task)
  return notes.join('\n')
}
function controls(c,add,v){
  const f=c.f
  for(const [ch,[name,cost]] of Object.entries(actions)){
    if(ch==='S'&&!f.chorus||ch==='X'&&!v.jack||ch==='Y'&&!v.harness)continue
    if(ch==='I'&&f.crew.length===1)continue
    const {plans,stop}=course(f,ch),a=plans[f.helm]
    const b=plans[1-f.helm],other=b&&b.ch!=='I'?' · '+f.crew[1-f.helm].name+' '+b.ch+(b.burst?' BURST':''):''
    const total=cost-Number(v.shoe==='slow'&&'FBJ'.includes(ch))
    add(ch,ch+' · '+name+(total>0?' −'+total:total<0?' +'+(-total):''),{
      group:'FLRBP'.includes(ch)?'Drive '+v.name:'Boiler',
      hint:describe(v,a)+other,disabled:stop},()=>beat(c,ch))
  }
  district(c,add,v);bread(c,add,v)
  if(c.has('furnacesStarter')&&well(tile(f,v.pos)))add('bake','Bake three travelling loaves',{hours:2,cost:{wood:1},group:'Bread Street',hint:'Keep the starter.'},()=>{
    c.give('bread',3);c.log('Mal’s starter works its way up the side of the basin while you are fetching the wood. Three loaves for the road.')
  })
}
function choices(c,add){
  if(c.at!==home)return
  const f=c.f,v=f.crew[f.helm],group='Little Rain'
  if(!f.started){
    add('board','Take the left-hand towel',{hours:0,hint:'Steer the walking baths. No fare. You can leave them standing at any time.'},()=>{
      f.started=true;f.crew.push(wagon('Little Rain','A4',1));c.log('You put the towel round your neck. Sim takes her hands off the levers one at a time. “Three steps straight ahead to Bread Street. Pump when they come out with the buckets. Or put F3P on a roll and come up to the roof with me.”')
    });return
  }
  if(f.wind){
    add('halt','Stop the clockwork',{hours:0,group},()=>{f.wind=0;c.log('You let the weight down by hand. The read heads stay in place.')})
    return
  }
  if(v.broken)salvage(c,add,v)
  else if(f.page==='drive')controls(c,add,v)
  else if(f.page==='shelf')shelf(c,add,v)
  else if(f.page==='map')planner(c,add,v)
  else if(f.page==='relay')relayActions(c,add,v)
  else if(f.page==='express')expressActions(c,add,v)
  else if(f.page==='street')street(c,add,v)
  else if(f.page==='rolls')rolls(c,add,v)
  else if(f.page==='bench')bench(c,add,v)
  if(f.crew.length===2)add('switch','Pilot '+f.crew[1-f.helm].name,{hours:0,group,hint:'A running roll advances whenever the other bath takes a stroke.'},()=>{
    f.helm=1-f.helm;c.log('A wet towel travels hand to hand along the line. '+plate(f.crew[f.helm]))
  })
  if(!v.broken&&f.paid.b&&f.ran.length<4&&f.page!=='express')add('express','Express office',{hours:0,group},()=>{
    f.page='express';c.log('The runners are in silk stockings and have very long legs.')
  })
  if(!v.broken&&f.street&&f.page!=='street')add('street','Street board',{hours:0,group},()=>{
    f.page='street';c.log('The pavement bends under your feet. Three doors behind the head, each leading into a different part of town.')
  })
  if(!v.broken)for(const [k,name] of Object.entries(pages))if(k!==f.page)add(k,name,{group,hours:0},()=>{
    f.page=k;c.log(name+' · '+v.name+'.')
  })
}
export default {
  id:'furnaces',needs:['steel'],title:'The baths of Little Rain',
  guide:{at:'red',text:'Steer a seven-legged bathhouse over the Burn. Punch rolls to deliver water while you sleep.'},
  places:{[home]:{name:'The baths of Little Rain',links:['red'],desc:'Above the bathers’ heads a blue and white tiled ceiling moves back and forth. Through the open window the red plain rolls away to a ring of cliffs.'}},
  items,init,scene,actions:choices,tests,
  tick(c,from,to){
    const f=c.f
    if(!f.wind)return
    const {n,stop}=run(c,Math.min(to-from,f.wind),false)
    f.wind-=n
    if(stop||!f.wind||!f.crew.some(active)){
      f.wind=0;c.log('Little Rain · the weight has stopped. '+(stop||'')+' '+f.crew.map(plate).join(' / '))
    }
  },
  journal(c){
    const f=c.f
    if(!f.started)return
    return 'Little Rain off Kettle Country. '+f.crew.map(plate).join(' / ')+(f.wind?' · '+f.wind+' h wound':'')+'. '+(f.express?note(f):goal(f)||duties(f))+(f.round?' Calls this round · '+[...f.round].map(t=>taps[t][0]).join(', ')+'.':'')
  }
}
