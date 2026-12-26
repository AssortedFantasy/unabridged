import {ends,lifts,goods,trial} from './works.mjs'
import {menu} from './helm.mjs'
const personal=[
  ['tank','Add a summit cistern',7,'Seven head instead of four. Fill at the pumps.','The keeper can tell you to an inch where the high mark runs on each drowned tree.','dust'],
  ['stretch','Splice in two bays',10,'Five lots of freight.','They saw your boat in two and lend you a surprised pony to pull the halves apart.','rope'],
  ['piston','Fit steam to the pumps',12,'Refill in one hour.','A brass bird whistles from its perch when the pressure gets high.','wire'],
  ['capstan','Lay winding cables',6,'Turn the boat instantly.','You find your wake coming round at you from the other direction.','tow']
]
const projects=[
  ['wheels','Tail wheel',6,'Every descent restores one head after paying any cost.','The tailrace starts lifting water in great slow spoonfuls.','iron'],
  ['twins','Twin chamber',6,'Saves an hour turning. Still draws water.','The inner wall has niches just deep enough to stand in when the gates come by.','lime'],
  ['bed','Long mill bed',5,'Work up to two lots at the bow with one pull.','A second bench runs out alongside the first. Mind your sleeves.','foil']
]
const out={flour:['bread',2],bread:['bread',5],tow:['cloth',1],rope:['rope',2],iron:['iron',1],paper:['ink',1],nails:['canalSpikes',2],wire:['canalWire',2],soap:['canalSoap',2]}
export function worksScene(f){
  return 'Pay in slips, or put the specified bow lot directly into the work.\n'+lifts.map((l,i)=>l+' · '+(projects.filter(([k])=>f[k][i]).map(x=>x[1]).join(', ')||'original works')).join('\n')+'\nBoat · '+(personal.filter(([k])=>f[k]).map(x=>x[1]).join(', ')||'as built')
}
export function yard(c,add){
  const f=c.f,g=f.deck[0]
  if(f.page==='works'){
    function design([k,title,price,effect,flavour,lot],i){
      const boat=i==null
      if(boat?f[k]:f[k][i])return
      // Retain the old cargo action ID when a suitable lot is available.
      function offer(used){
      const amount=used?0:price
      add(k+(i??'')+(!used&&g===lot?'Cash':''),title+' · '+(used?goods[lot]:price+' slips'),{
        group:boat?'Boat and supply':lifts[i],disabled:f.purse<amount?'Short of slips.':'',
        hours:c.rank('craft')>=3?1:2,hint:effect+' '+(used?'Uses your bow lot.':g===lot?'Keep the bow lot.':'Or bring '+goods[lot]+' at the bow.')
      },()=>{
        if(used)f.deck.shift()
        f.purse-=amount
        if(boat)f[k]=true;else f[k][i]=true
        c.log(flavour);c.xp('craft',2)
        if(f.wheels.every(Boolean))c.mark('wheel','Set a wheel on every tailrace')
      })
      }
      if(g===lot)offer(true)
      offer(false)
    }
    personal.forEach(a=>design(a))
    for(const i of ends(f))projects.forEach(a=>design(a,i))
    return
  }
  menu(f,add,'works','Engineer the locks and hull','Build here with slips or a bow lot.')
  const quick=c.trait('haul')>=2||c.rank('heart')>=3
  add('shift','Work a bank shift · 3 slips',{group:'Accounts',hours:quick?2:4,hint:'Haul 2 or Heart 3 gets you a short shift.'},()=>{
    f.purse+=3;c.log(quick?'The crew make light work of the pile. Three slips.':'You turn the cracked bricks to the inside of the wall. Three slips.')
  })
  const score=f.scores[f.which]
  const run=score.length&&!f.record?trial(f,score):null
  const surplus=run?.hours&&run.float?f.purse-run.float:0
  for(const n of new Set([1,5,20,surplus,f.purse]))if(n>0&&f.purse>=n){
    const hint=n===surplus?'Keep '+run.float+' to play cylinder '+(f.which+1)+' once from here.':n===f.purse?'Empty the purse.':''
    add('cash'+n,'Cash '+n+' slip'+(n===1?'':'s')+' for '+n+' coin',{group:'Accounts',hours:0,hint},()=>{f.purse-=n;c.give('coin',n);c.log('You count out '+n+' coin against the rail.')})
  }
  add('lodge','Buy 5 slips',{group:'Accounts',cost:{coin:5},hours:0},()=>{f.purse+=5;c.log('Five brass slips, on a loop of tarred string.')})
  add('name','Paint a name on the boat',{hours:0,input:{label:'Boat name',initial:f.name,limit:28}},name=>{f.name=name||'Bantam';c.log('A fine red line under '+f.name+'.')})
  if(out[g]){
    const [id,n]=out[g]
    add('carry','Unpack '+goods[g],{hint:'Take '+n+' × '+c.item(id).name+' into your bag.',group:'Landing'},()=>{
      f.deck.shift();c.give(id,n);c.log('The chandlery exchanges one bulk lot for '+n+' × '+c.item(id).name+'.')
    })
  }
  if(!f.cradle&&(c.state.bag.fleetBrake||c.done('fleet:river')||f.stretch)){
    const free=c.state.bag.fleetBrake||c.done('fleet:river')
    add('cradle','Install a rotary cradle'+(free?'':' · 12 slips'),{group:'Landing',disabled:!free&&f.purse<12?'Short of slips.':'',hint:'Roll the bow lot to the stern instantly. Free with a showman’s key or a completed inland boat leg.'},()=>{
      if(!free)f.purse-=12
      f.cradle=true;c.log('Sedge turns the handle twice. Each time an old mattress rolls from one end of the hold to the other. The drum can do it too.')
    })
  }
  if(!f.piston&&c.state.bag.fenWax)add('wax','Seal the steam pumps with rush wax',{cost:{fenWax:1},group:'Landing',hint:'Candle Fen wax replaces the full pump upgrade.'},()=>{
    f.piston=true;c.log('Sedge works the green wax into the piston packing. The old pumps take pressure again. One hour per fill.')
  })
  if(!f.capstan&&(c.state.bag.silkTram||c.state.bag.fenTow>=2)){
    const silk=c.state.bag.silkTram
    add('braid','Rig the capstan with '+(silk?'tram silk':'reed tow'),{cost:silk?{silkTram:1}:{fenTow:2},group:'Landing',hint:'Turn instantly.'},()=>{
      f.capstan=true;c.log('The line takes the strain. The winding boat moves as fast as a dropped stitch.')
    })
  }
  if(c.state.bag.silkFlag&&!f.flag)add('flag','Set a wind flag on the lock beam',{group:'Landing',hint:'Spend one flag to twin all four chambers.',cost:{silkFlag:1}},()=>{
    f.twins.fill(true);f.flag=true;c.log('The gust runs through the short pipes all the way round the hill. Each attendant now has time to turn a spare lock for you.')
  })
}
