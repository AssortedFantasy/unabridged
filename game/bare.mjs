// Opt in at pass. Work hooks for oil, spin, bake, fish, wood, herb,
// salt and ore. No passive log lines, changes to ordinary pay, or marks
// for seeing a death. The only timed scenes are the pipe and the quay.
// Other modules can read flags.bare?.saw?.fish (letters of survivors
// b/s/f, or 'none') and .spin ('hit' for a paid beating). Respect away.
// Character builds for the tests only. A blank history is a valid route.
// bare:rotation, bare:contract and bare:roof are alternative hiring books.
// bare:places secures all four workplaces. bare:second and bare:openrow
// reach the Marrow Press. Ignore every hook while flags.bare.away is set.
import {eligible,committee,entry,bench,summary,account,evidence} from './bare/rota.mjs'
import {jobs,pieces,contact,title,turn,options,silent} from './bare/common.mjs'
import {gate,shifted,wages,missing,empty,hand} from './bare/slip.mjs'
import {queue,bread,stool,wheels,witness} from './bare/green.mjs'
import {openPlanks,planks,customer,beam,millGate,pan} from './bare/pans.mjs'
import {pier,river,scene,missed,visit} from './bare/river.mjs'
import {mine,mineScene,answer,door} from './bare/mine.mjs'
import {line,wood,cart} from './bare/wood.mjs'
import {visitor,room,playing} from './bare/room.mjs'
import tests from './bare/tests.mjs'

const start={oil:beam,spin:stool,fish:pier,wood:line,herb:openPlanks,salt:pan,ore:mine,bake:queue}
const play={herb:planks,spin:wheels,wood,fish:river,bake:bread,ore:answer,curtain:room,pay:missing}
function openings(c) {
  const f=c.f,s=f.saw,at=c.at
  const list=[]
  for(const [id,place] of Object.entries(jobs)){
    if(at===place&&f.worked[id]&&!s[id]) list.push([id,...pieces[id],start[id]])
  }
  if(f.slip===at)list.push(['split','Wait with Mave at the pay window','Take two pennies for the latest shift. Further day work replaces the slip.',wages])
  const offer=(id,label,hint,fn,yes)=>{
    if(yes&&!s[id])list.push([id,label,hint,fn])
  }
  if(at==='free')offer('curtain','Try for a place behind the partition','Sell a memory for use on the stage. You can walk out.',visitor,f.pay>=2)
  if(at==='market')offer('letter','Go by the coat stall','See who buys the clothes from the fen. Reference to human remains.',customer,['lead','sold','known'].includes(s.herb))
  if(at==='inn'){
    offer('witness','Walk to the end of the bar','Someone from the beating at the wheels. One visit.',witness,s.spin)
    offer('someone','Take a seat for the evening piece','They’re playing the part you sold. Public humiliation. No intervention.',playing,['sale','sold','borrow'].includes(s.curtain))
    offer('meeting','See who’s in the west room','The people from the draw ferry. Aftermath of drowning.',visit,s.fish)
  }
  if(at==='pass'){
    offer('shape','Look in on the room above the press','Someone else saw what happened. One visit.',millGate,s.oil)
    offer('cart','Pass the wagon full of dogs','The paying guests on their way out of Hartwood.',cart,s.wood)
    offer('pay','Walk down by the quarry','A room to let. Possible traces of violence.',c=>turn(c,'room','Everything in the house has been turned out in front. The new man has got an old pair of bellows and is having a go at the cracks between the boards of the sill. A dog trots round behind him through the doorway. He bends to take his hand out of the way of its teeth.'),empty(c)&&c.day>f.latest+2)
  }
  if(at==='mine')offer('house','Try the last house on the hill','Somebody has a question about the voice in the pipe.',door,s.ore==='word')
  return list
}
function page(c,add){
  const f=c.f,show=options(add),list=openings(c)
  if(!f.open||f.open!==c.at) {
    if(list.length||c.at==='pass'||f.handHere===c.at||eligible(c))show('edge',list.length||f.handHere===c.at||eligible(c)?'Look round after work':'The hiring wall',list.length?'Optional scenes of violence and death. Read the individual warnings before you choose.':'See where work is offered, or turn these scenes off.',()=>{
      f.open=c.at
      c.log(list.length?'A little time after the end of the shift. You can go straight home.':'Press oil here. On the lower roads, try flax, bread, timber, mint, salt, fishing or the spoil heaps. Anyone who has stood in the line twice can ask for work at a certain house in Lorn.')
    })
    return
  }
  hand(c,add)
  entry(c,add)
  for(const [id,label,hint,fn] of list)show(id,label,hint,()=>{
    delete f.open
    if(id!=='split'){
      f.active=id;f.place=c.at
    }
    fn(c)
  })
  show('close','Go back to your own business','Leave these choices for later.',()=>{
    delete f.open;c.log('You walk on.')
  })
  show('off','Stop looking after work','Hide all these scenes. Resume at High Drovers’ Road.',()=>silent(c))
}
export default {
  id:'bare',title,needs:['path','lists'],tests,
  items:{bareSleeve:{name:'Double sleeve',slot:'body',tags:'cloth workwear',traits:{haul:2,craft:1,guard:2},desc:'Two people could work in it. Only one person shows from the outside.'}},
  guide:{at:'pass',text:'At the hiring wall you can take half a place beside Mave. Optional scenes of violence, hunger and death follow ordinary day work.'},
  init:()=>({pay:0,worked:{},saw:{},week:null}),
  scene(c){
    const f=c.f
    if(f.away)return
    if(committee(c))return account(c)
    if(!f.enabled&&c.at==='pass'&&f.notice)return 'The notice at the hiring wall opens optional incidents after day work. They include severe injury, hunger, public punishment and death. There are no prizes for witnessing them.'
    if(f.active&&c.at===f.place)return f.active==='ore'?mineScene(c):f.active==='fish'?scene(c):f.speech
  },
  actions(c,add) {
    const {f,at}=c
    if(!f.enabled||f.away) {
      if(at==='pass')gate(c,add)
      return
    }
    if(!f.active)return committee(c)?bench(c,add):page(c,add)
    if(f.place===at){
      play[f.active](c,add)
      if(f.active!=='fish'||f.part==='step')options(add)('off','Put these scenes aside','Hide everything, including this scene, until you resume at High Drovers’ Road. The mine watch will be suspended.',()=>{
        if(f.active==='ore'&&f.part==='watch')f.paused=c.hour
        silent(c)
      })
    }else if(at==='pass')options(add)('off','Put these scenes aside','Hide all scenes including the one waiting at '+c.place(f.place).name+'. Resume here.',()=>{
      if(f.active==='ore'&&f.part==='watch')f.paused=c.hour
      silent(c)
    })
  },
  journal(c){
    const f=c.f
    if(f.away)return
    if(!f.active)return summary(c)
    return (contact[f.active]||'A place at the wall')+' · '+c.place(f.place).name+'.'+
      (f.active==='ore'&&f.part==='watch'?' '+Math.max(0,6-(c.hour-f.since))+'h to the end of the watch.':
       f.active==='fish'&&f.part!=='step'?' Leaving or spending time ends the rescue.':' Return here to finish this encounter.')
  },
  after(c,action){
    const f=c.f
    if(!f.enabled||f.away)return
    if(f.paused!==undefined){f.since+=c.hour-f.paused;delete f.paused}
    if(f.open&&f.open!==c.at)delete f.open
    if(f.week)evidence(c,action)
    if(f.active)missed(c,action)
    else shifted(c,action)
  }
}
