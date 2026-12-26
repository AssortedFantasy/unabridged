// reliquary:bell, :awake, :night, :home are durable milestones. The clinic
// exports reliquarySlip (renewable clay) and equipment in reliquary/clinic.mjs.
// Existing fenWax and fenPearl open alternative kiln recipes. No dependencies.
import {name,fingers} from './reliquary/hand.mjs'
import {battle,battleText,desk,edit,setGrip,grip,slots} from './reliquary/bench.mjs'
import {bank,graduate,hub,items,learn,status,clinic,vault,enter} from './reliquary/clinic.mjs'
import {court,trialItems,trialDesk,draft,draftText,returnBox,roll} from './reliquary/inquest.mjs'
import {board,doors,room,routes} from './reliquary/wards.mjs'
import tests from './reliquary/replays.mjs'

function finish(c){
  const f=c.f,b=f.b,r=f.run
  if(b.fail){
    c.log('The copper lid springs open. Nell has one finger on your pulse. “There you are.” You can still feel the lift rope running through your fingers. Everything in the lift stays below, including any coin and signed statements. You keep the patterns you learned.')
    returnBox(f,r)
    f.run=null;f.b=null;c.move(clinic);return
  }
  r.hp=b.a[0].h
  const cart=b.a.find(a=>a.k==='cart')
  if(cart)r.cart=cart.h
  if(cart&&b.a.some(a=>a.k==='ally')&&f.testimony.includes(2)){
    r.safe??=[];r.safe.push(b.key)
  }
  r.beds+=b.a.filter(a=>a.k==='bed').length+(b.saved||0)
  if(b.saved)r.fetched=true
  r.haul+=2+b.loot
  if(b.purse||b.dogs?.some(d=>d.cargo?.k==='pot')){
    r.purse=(r.purse||0)+6
    c.log((b.purse?'You spit six pennies into the lift.':'A tin dog drops an unopened till into the lift. Six coins rattle inside.'))
  }
  f.first=true
  if(r.box){
    if(b.taken)r.signed.push(r.stage)
  }else learn(c,room(b.key)[5])
  c.log('Lane clear. '+(2+b.loot)+' slip from the cooling racks.'+(b.saved||b.a.some(a=>a.k==='bed')?' A bed rolls into the lift.':''))
  r.stage++
  f.b=null;r.patch=false
  if(r.stage===(r.box?4:routes[r.mode].length))graduate(c)
  else if(r.box)roll(c)
  else doors(c)
}
function floor(c,add){
  const f=c.f,r=f.run
  if(r.box)draft(c,add,slots(f))
  for(const k of r.doors){
    const [title,desc,,v,m,g]=room(k)
    add('door'+k,title,{group:'Next lane',hint:(f.known.includes(g)?'Known':'Learn')+' · '+name(g)+' · '+fingers[g][1]+(v?' Vents '+v+'.':'')+(m?' Mines '+m+'.':'')},()=>{
      f.b=board(k,r);c.log(desc)
    })
  }
  if(r.hp<r.max&&!r.patch&&r.haul){
    const n=f.testimony.includes(1)?8:5
    add('patch','Patch the shell',{hint:'Spend 1 carried slip to repair '+n+' shell once between lanes.',group:'In the lift'},()=>{
      r.patch=true;r.haul--;r.hp=Math.min(r.max,r.hp+n)
      c.log('You soften the slip against the roof of your mouth and press it into the cracks.')
    })
  }
  setGrip(c,add)
}
export default {
  id:'reliquary',title:'The Left Hand of Saint Isbel',needs:['vault'],
  guide:{at:'red',text:'Fit a hand from the firing relics at the Spare Arms. Send a clay body down into the old hospital.'},
  places:{
    [clinic]:{name:'The Spare Arms',links:['red'],desc:'A joint fitter’s shop on the lip of a crater. The racks of white arms point down at a small brass hatch in the floor.'},
    [vault]:{name:'The firing lanes',links:[],desc:'You see by the cracks in your glaze.'},
  },
  items:{...items,...trialItems},
  init:()=>({
    hand:['needle','knuckle'],known:['needle','knuckle','skip'],molds:[null,null,null],
    testimony:[],welcomed:[],lastRival:[],
    escort:['needle','needle'],run:null,b:null,menu:'',paws:false,beds:0,hard:0,first:false,pin:false,glove:false,glaze:false,linen:false,spoke:false,home:false,
  }),
  scene(c){
    const f=c.f,r=f.run
    if(c.at===clinic&&r)return 'Your clay body is waiting below. Go back to it or bank the last cleared lane.'
    if(c.at===clinic)return f.menu==='edit'?desk(f):f.menu==='court'?trialDesk(f):status(f)
    if(c.at!==vault||!r)return
    if(f.b)return battleText(f)
    if(f.menu==='edit')return desk(f)
    return ['Lane '+(r.stage+1)+' of '+(r.box?4:routes[r.mode].length)+' · Shell '+r.hp+'/'+r.max+(r.mode==='convoy'?' · Stretcher '+r.cart:'')+' · In the lift · '+r.haul+' slip, '+r.beds+(r.beds===1?' bed':' beds')+(r.purse?', '+r.purse+' coin':'')+'.',grip(f),
      r.box?draftText(f):
      !f.first?'Take the practice stair to learn the ropes. Needle flies to the nearest body. Knuckle drives it three spaces. Collision hurts both bodies, even you.':'Pick a lane to learn its finger on clearing it. Breaking leaves everything in the lift behind.'].join('\n\n')
  },
  actions(c,add){
    if(c.at!==clinic&&c.at!==vault)return
    const f=c.f
    // An outside recall can bypass the lift. Never replace an active run
    // or lose a player's permanent patterns to the jury's loan box.
    if(c.at===clinic&&f.run){
      add('resume','Return to the waiting shell',{hours:0},()=>{
        c.move(vault);c.log('Nell closes the lid. You pick up where you left off.')
      })
    }else if(f.menu==='edit')return edit(c,add)
    else if(c.at===clinic){
      court(c,add,enter)
      if(f.menu!=='court')hub(c,add,doors)
      return
    }
    else if(!f.run){add('surface','Go up in the lift',{},()=>{c.move(clinic);c.log('The hatch opens.')});return}
    else if(f.b)battle(c,add,finish)
    else floor(c,add)
    add('leave',c.at===clinic?'Recall the lift':'Ride the lift back',{hours:0,group:'In the lift',hint:'End descent. Bank '+f.run.haul+' slip and '+f.run.beds+(f.run.beds===1?' bed':' beds')+(f.run.purse?' and '+f.run.purse+' coin':'')+(f.run.box?' and '+f.run.signed.length+' statements':'')+' from cleared lanes.'},()=>{
      bank(c);c.log('Nell lifts out a handful of clay and squashes it flat with her thumb. You flex your own fingers.')
    })
  },
  journal(c){
    const f=c.f
    if(f.run&&c.at===vault)return 'Only lane actions move the sentries. Ride the lift to bank everything from cleared lanes. If the shell breaks first, you lose the whole load.'
    if(f.run)return 'Your clay body is waiting at the Spare Arms in Kettle Country.'
    if(!f.first)return
    return 'The Spare Arms in Kettle Country · '+(f.home?'Bet is home. '+f.known.length+' finger patterns.':f.spoke?'Escort Bet’s ambulance train.':f.pin?'Look for Bet in the root hospital.':'Reach the bell after three lanes.')
  },
  tests,
}
