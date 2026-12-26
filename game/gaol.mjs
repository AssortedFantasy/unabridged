// Public hub gaolSteps off court; gaolHouse is the support kitchen.
// gaol:escape, served, rescue, descent (all wards), reform (all three orders),
// gaol:lead (freed the served years), gaol:all (reunions) and gaol:way<route>.
// Friends and warrants, hidden crossings, credit and stock persist through visits.
// No other module needs to understand private state. See gaol/rules.mjs for it.
import {initial,inside,places,tick,catchUp,danger,shield,second,next,panel,eyes,members,list,people,names} from './gaol/rules.mjs'
import {society,roster,nearby} from './gaol/friends.mjs'
import {outside,fallback,atBridge,total} from './gaol/outside.mjs'
import {trades,duty,marketScene} from './gaol/trade.mjs'
import {paths,situation,ways,plans} from './gaol/escape.mjs'
import {balanceScene,belly,dial} from './gaol/balance.mjs'
import {fosterLead,fosterActions,fosterRoad} from './gaol/foster.mjs'
import {teaPlace,teaItems,teaScene,teaActions,teaLead} from './gaol/cups.mjs'
import tests from './gaol/tests.mjs'

const items={
  gaolCane:{name:'Cane valise',desc:'The baskets from the weighing yard are made to fold flat. This one opens twice.',tags:'tool reed',slot:'back',traits:{haul:2,stealth:1},value:12},
  gaolFile:{name:'Drawplate file',desc:'Foundry teeth held between turns of wire. In the Hundredweight, wear to work on the service doors.',tags:'tool metal',slot:'tool',traits:{focus:2,guile:1},value:14},
  gaolBoots:{name:'Turnkey boots',desc:'A wedge of cork under each heel, dead quiet on stone.',tags:'garment leather',slot:'feet',traits:{stealth:2,speed:1},value:15},
  gaolPaper:{name:'Visitor’s duplicate',desc:'One blank stamped for the prison van. Use before a crossing in The Hue and Cry to clear inspection.',tags:'paper pass',value:8},
  gaolPay:{name:'Year of good conduct',desc:'A lead voucher redeemable against a charge in The Hue and Cry. The soft nose on the portrait has rubbed flat.',tags:'lead proof',value:12},
  gaolEye:{tags:'bone badge',slot:'charm',traits:{speech:1},value:9,name:'Great bone eye',desc:'A ring cut from the knuckle of a giant. Cash out prison goods under the bridge at Broken Cups if you have kept faith with the club.'},
  gaolLink:{tags:'metal iron chain',slot:'offhand',traits:{guard:2,might:1},value:25,name:'Link of the Hundredweight',desc:'A whole prison has swung on this. The potters have signed the sides in red slip.'},
  gaolGap:{tags:'paper title proof',value:12,name:'Deed to a gap',desc:'Freehold of a crack in the king’s wall. Acts as a service key in the Hundredweight. Turn blanks into passes at the dog gate.'},
  gaolBird:{tags:'ceramic whistle',slot:'charm',traits:{heart:1,sight:1},value:9,name:'Clay sparrow',desc:'A potter’s receipt. Serve for a winding sheet in the swallows’ ward. Call a false alarm during the great descent.'},
  gaolOar:{tags:'wood tool',slot:'hand',traits:{sail:3,might:1},value:16,name:'Pilot’s oar',desc:'Take the punt from Broken Cups. Guide a whole crew down the spillway without floats.'},
  gaolBrake:{tags:'metal tool',slot:'tool',traits:{craft:1,focus:1},value:16,name:'Wheel brake',desc:'Bennet’s invention. Work the hatch and the iron teeth, descend the chain, guide a crew through the copper pipe or share a line in the pastures.'},
  gaolSeal:{tags:'badge pass',slot:'charm',traits:{lore:1,speech:1},value:20,name:'Visitor’s seal',desc:'Admit the bearer to the Hundredweight. Sign for a whole crew at the dog gate. Post reduced surety for friends.'}
}
function status(c){
  const f=c.f
  return [
    f.mode==='bond'?f.term+'h service due':f.mode==='spy'?'Visitor · '+total(c)+' findings':'Visiting party',
    eyes(f.cash),f.bellFree?'Free passage':'Notice '+f.heat+'/'+danger(c),
    shield(c)?(f.safe-c.hour)+'h blind':'',!second(c)?'Weigh in '+next(c)+'h at yard or cell':'',
    f.cover?f.cover+' doubles':'',f.crew.length?'Crew · '+members(f.crew):'',
    f.debt?'Owe '+eyes(f.debt):''
  ].filter(Boolean).join(' · ')
}
const supply=f=>list(Object.fromEntries(Object.entries(f.goods).filter(([k,n])=>n)))
function scene(c){
  if(c.at==='gaolMosaic')return teaScene(c)
  const f=c.f
  if(c.at==='gaolSteps')return atBridge(c)||'A debt of twelve hours on one side. A commission to inspect the gaols on the other. Against the rail a line of cooks handing out boiled eggs to both.'
  if(c.at==='gaolHouse'&&f.started){
    const home=people.filter(k=>f.out[k]&&!f.after[k])
    return [eyes(f.cash),home.length?'At table · '+members(home):'',f.camp.length&&!f.bellFree?f.camp.length+' landing parties prepared':'',f.years>c.hour?'The little years will arrive in '+(f.years-c.hour)+'h.':''].filter(Boolean).join(' · ')
  }
  if(!inside(c.at))return
  if(f.wave)return balanceScene(c)
  const near=nearby(c)
  const extra=f.menu==='notes'?plans(c):f.menu==='roster'?roster(c):f.menu?balanceScene(c)||marketScene(c):situation(c)
  return [status(c),supply(f),extra,!f.menu&&near.length?'Here · '+members(near):''].filter(Boolean).join('\n\n')
}
function actions(c,add){
  if(c.at==='gaolMosaic'||c.f.cups)teaActions(c,add)
  if(c.at==='gaolHouse'||c.at==='high'){
    fosterActions(c,add)
    fosterRoad(c,add)
  }
  if(c.at==='gaolMosaic')return
  if(!inside(c.at))return outside(c,add)
  const f=c.f
  if(f.wave)return dial(c,add)
  if(f.menu){
    if(f.menu==='dial')dial(c,add)
    else trades(c,add)
    if(!['inside','dial'].includes(f.menu))panel(c,add,'inside','Other plans and trades','Close')
    add('close','Back to the room',{hours:0,group:'Close'},()=>{
      f.menu='';c.log('You look up.')
    })
    return
  }
  duty(c,add)
  paths(c,add)
  belly(c,add)
  society(c,add)
  panel(c,add,'inside','Make, trade and plan','Under the table','Spend eyes, bribe guards, check shifts and escape routes')
  ways(c,add)
  fallback(c,add)
}
function journal(c){
  const tea=[teaLead(c),fosterLead(c)].filter(Boolean).join(' ')
  if(tea&&!inside(c.at))return [ordinary(c),tea].filter(Boolean).join(' ')
  return ordinary(c)
}
function ordinary(c){
  const f=c.f
  if(!f.started)return
  if(inside(c.at))return 'Make, trade and plan for recipes, bribes, routes and shifts. Six hours of service unlock night work. At the notice limit a search sends you to the gallery. Leave alone under Release.'
  const open=people.filter(k=>f.out[k]&&f.after[k]!=='finished')
  const towns={T:'Orr Ferry',B:'Copper Delve',S:'Stillwater',M:'Lorn'}
  const pending=[]
  if(open.length)pending.push(open.map(k=>names[k]+' at '+(f.after[k]?towns[k]:'Broken Cups')).join(', ')+'.')
  if(f.seen.lead&&!f.bellFree)pending.push(f.camp.length?'Landing party ready. Set the wheels to 1 / 1 / 4.':'Prepare a landing party at Broken Cups.')
  if(f.years&&!f.judgment)pending.push('Hear the served years under the bridge.')
  if(f.spy&&!c.has('gaolSeal'))pending.push(total(c)+' findings. File at the bridge, two per order.')
  if(pending.length)return 'Hundredweight, off the Last Court. '+pending.join(' ')
}
export default {
  id:'gaol',title:'The Hundredweight',guide:{at:'court',text:'Work off a debt or inspect a prison in disguise. The warders count you by weight.'},
  init:initial,places:{...places,gaolMosaic:teaPlace},items:{...items,...teaItems},actions,scene,journal,tick,tests,
  after(c,a,prev){
    if(!inside(prev.at)&&!inside(c.at))return
    if(!inside(c.at)){
      // Optional travel and defeat can take a player out by unrelated means.
      if(c.f.mode){c.f.mode='';c.f.menu='';c.f.wave=null;c.f.crew=[]}
    }else if(!a.hours&&c.f.heat>=danger(c))catchUp(c)
  }
}




