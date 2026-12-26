// From green → deedsDesk. Inspect property at addresses in deeds/base.mjs.
// deedsYard is the interior of the active house. Ordinary time counts between
// weekly settlements, but cash only changes on explicit orders. Optional checks:
// deeds:keys, :home, :clear, :let, :row, :steward, :mutual, :box, :board (county seat),
// :lodgers (six overnight guests), :ward (ten patients), :school, :channel,
// :shelter, :strike, :trusted, :all, :aid0…11, :built, :wardworks, :trade.
// Equipment and household goods in deeds/domestic.mjs. No required dependencies.
import {init,sites,prices,start,yard,free,nav,link,loc,current,households,residents,vacant,active,waitingWeeks,owned} from './deeds/base.mjs'
import {plan,planScene,salvage} from './deeds/design.mjs'
import {tenants,tenantScene,hiring,staffScene,move} from './deeds/leases.mjs'
import {weekly,weekScene,money} from './deeds/weeks.mjs'
import {items,bonuses,restText,routines,useScene,use,craftScene,craft,study,orderScene,orders,handover,orderNote} from './deeds/domestic.mjs'
import {ward,wardScene,record,recordScene,investigation} from './deeds/ward.mjs'
import {listing,purchase,titleScene,titleActions,listScene,lists,cannotBuild} from './deeds/market.mjs'
import {tests} from './deeds/tests.mjs'
import {aftermath} from './deeds/aftermath.mjs'
import {routes,routeScene} from './deeds/routes.mjs'
import {lift,liftScene,liftNote,liftInit,liftItems,liftWing,vanRoad} from './deeds/lift.mjs'
import {afloat,riverInit,riverScene,river,dock} from './deeds/river.mjs'

const places={
  deedsFlood:{name:'Sump Street',desc:'A street below the level of the river. At every door a little black line telling you how high the water came last time.'},
  deedsDesk:{name:'County Land Office',desc:'A small room on the green with a privet hedge outside the window. A clerk works in her shirtsleeves at a table with a burnt corner. The drawers are labelled by street.'},
  deedsYard:{name:'House and yard',desc:c=>sites[c.f.at][0]+' · '+loc(c,c.f.at)}
}

function deskScene(c) {
  const f=c.f
  return 'Estate account '+f.reserve+' coin · '+households(c).length+' addresses · reputation '+f.rep+
    '\nThe house on the green is ready to view. Buy, borrow, rent or take on an existing tenant. To look elsewhere, turn on surveying and walk to any address in the county survey. You can always visit a house you manage.'
}
function survey(c,add) {
  const f=c.f
  add('scout',f.scout?'Put the property map away':'Survey property on the road',{...free,group:'Registry',
    hint:'Turn '+(f.scout?'off':'on')+' viewing offers in '+Object.keys(sites).length+' settlements. Owned addresses stay visible.'},()=>{
    f.scout=!f.scout
    c.log(f.scout?'You carry the property map folded in your pocket.':'You put the map away.')
  })
}
function inspect(c,at) {
  const f=c.f
  nav(f,f.houses[at]?'main':'offer',{at,origin:at,room:4})
  c.move(yard)
}
function desk(c,add) {
  const f=c.f
  add('view',f.houses.green?'Enter Carpenter’s Cut':'View Carpenter’s Cut',{group:'Registry',hint:'Visit the yard here in Brackenford.'},()=>inspect(c,'green'))
  survey(c,add)
  link(c,add,'list','Read the county survey','list','Check prices, location and local problems.','Registry')
  link(c,add,'salvage','Work in the salvage yard','salvage','Earn coin or basic materials.','Registry')
  link(c,add,'file','Open the file on number five','file','Follow a dispute about a missing house.','Registry')
  link(c,add,'lift','Join the night lift','lift','Pack a removal van, deliver furniture and learn to move whole rooms.','Registry')
  records(c,add)
}
function records(c,add) {
  const f=c.f
  link(c,add,'bank','Move money','money','Transfer coin between your purse and the estate.','Estate',{bankBack:f.menu})
  if(households(c).length) link(c,add,'book','Review holdings','book','Look up residents and the last week’s account.','Estate')
  if(f.mail.length) link(c,add,'mail','Read messages','mail','Latest reports from across the estate.','Estate')
}
function houseScene(c) {
  const h=current(c),f=c.f,period=waitingWeeks(c,h),struck=cannotBuild(h)
  return prices[h.tenure]+' · estate '+f.reserve+' coin · '+h.plan.filter(Boolean).length+'/9 rooms · '+residents(h).length+' households · '+vacant(h).length+' spare beds\n'+
    (period?'Rent due. Close one week at a time, up to three after a long absence.':'Rent day in '+(h.closed+168-c.hour)+'h. You can stay to rent day from Weekly accounts.')+
    (struck?' '+struck+'.':'')+(h.plan.some(r=>r&&!active(r))?' Rooms closed. Repair them on the plan.':'')+
    (h.notices.length?' A possession hearing awaits you at the ward table.':'')+
    (h.weeks===0?'\nFurnish a bedroom and sleep here for lasting benefits, or let it to a household. Wages and debt come from the estate account before rent.':'')
}
function house(c,add) {
  const h=current(c),f=c.f
  link(c,add,'stay','Spend the night','stay','Prepare for the road in a spare bed.')
  link(c,add,'layout','Plan and furnish rooms','layout','Inspect a room, make repairs or build next to an existing room.')
  if(f.stories.length>=2)link(c,add,'wing','Move a whole room','wing','Put a vacant room on jacks or set one down here.','Estate')
  if(c.done('hearth:avice')&&(c.state.flags.hearth?.backdoor==='street'||c.done('hearth:twice')))add('otherStair','Open Avice’s door',{group:'Estate',hint:'Walk the other stair to the Crooked End.'},()=>{
    nav(f,'');c.move('hearthEnd');c.log('A woman in green opens the door just as you put a hand on the latch.')
  })
  link(c,add,'roster','Meet tenants and applicants','roster','Let bedrooms and negotiate terms.')
  link(c,add,'use','Use the building','use','Make goods, teach, take in lodgers or feed neighbours.')
  link(c,add,'week','Weekly accounts','week','Review the forecast, add supplies and collect rent.')
  link(c,add,'crew','Hire household staff','crew','Appoint workers to specific jobs.')
  link(c,add,'ward','Ward table','ward','Street improvements, tenants’ rights and hearings.')
  link(c,add,'title',h.tenure==='trust'?'Review your title and the tenants’ box':'Review your title','title',h.tenure==='tenancy'?'Work for the owner or ask to buy.':h.tenure==='trust'?'Allocate their share to repairs, low earners or meals.':'Terms of ownership or sale.')
  records(c,add)
  link(c,add,'salvage','Work in the salvage yard','salvage','Earn money or supplies.','Estate')
  if(h.at==='green') link(c,add,'file','Open the file on number five','file','The old mill enquiry.','Estate')
  survey(c,add)
}
const screens={
 lift:[liftScene,lift],wing:[liftScene,liftWing],
 desk:[deskScene,desk],main:[houseScene,house],offer:[listing,purchase],title:[titleScene,titleActions],
 layout:[planScene,plan],tile:[planScene,plan,'layout'],purpose:[planScene,plan,'layout'],
 routes:[routeScene,routes,'tile'],connection:[routeScene,routes,'routes'],
 supply:[planScene,plan,'purpose'],material:[planScene,plan,'supply'],fit:[planScene,plan,'tile'],
 roster:[tenantScene,tenants],applicants:[tenantScene,tenants,'roster'],contract:[tenantScene,tenants,'applicants'],
 tenant:[tenantScene,tenants,'roster'],move:[tenantScene,move,'tenant'],petition:[tenantScene,tenants,'tenant'],
 crew:[staffScene,hiring],week:[weekScene,weekly],money:[weekScene,money],
 ward:[wardScene,ward],proposal:[wardScene,ward,'ward'],hearing:[wardScene,ward,'ward'],
 file:[recordScene,record],list:[listScene,lists],book:[listScene,lists],mail:[listScene,lists],
 patterns:[craftScene,craft,'use'],ingredient:[craftScene,craft,'patterns'],
 stay:[restText,routines],use:[useScene,use],lesson:[useScene,study,'use'],orders:[orderScene,orders,'use'],
 salvage:[planScene,salvage]
}
function scene(c) {
  if(c.at===afloat)return riverScene(c)
  if(c.at!==start&&c.at!==yard) return
  return screens[c.f.menu][0](c)
}
function actions(c,add) {
  if(c.at===afloat)return river(c,add)
  const f=c.f
  if(c.at!==start&&c.at!==yard) {
    if(c.at==='green') add('office','Visit the County Land Office',{hint:'Find property, work for materials or follow a housing dispute.'},()=>{
      f.joined=true;nav(f,'desk',{origin:'green',at:'green'});c.move(start)
    })
    if(!f.joined) return
    if(sites[c.at] && (f.houses[c.at] || f.scout)) add('yard',(f.houses[c.at]?'Enter ':'Inspect ')+sites[c.at][0],{hint:f.houses[c.at]?'Manage your property.':'View the house without obligation.'},()=>inspect(c,c.at))
    investigation(c,add); handover(c,add); vanRoad(c,add);dock(c,add)
    return
  }
  const home=c.at===start?'desk':current(c)?'main':'offer'
  const [,render,parent]=screens[f.menu]
  render(c,add)
  const back=f.menu==='money'?f.bankBack:parent||home
  if(f.menu!==home) link(c,add,'back',back===home?'Back to '+(c.at===start?'the office':'the yard'):'Back',back,'','Return')
  if(back!==home) link(c,add,'home','Return to '+(c.at===start?'the office':'the yard'),home,'','Return')
  add('out','Leave for '+loc(c,f.origin),{group:'Return'},()=>{c.move(f.origin);nav(f,'')})
}
function journal(c) {
  const f=c.f
  if(!f.joined) return
  const count=households(c).length
  const todo=f.bond.length&&!f.finished?' The file on number five is open at the Land Office.':''
  const home=f.benefit.until>c.hour?' '+f.benefit.name+' · '+(f.benefit.until-c.hour)+'h left.':''
  const job=(f.errand?' '+orderNote(c):'')+liftNote(c)+(f.boat?' Your room is afloat at Orr Ferry.':'')
  return (count?count+' addresses · '+f.reserve+' estate coin · '+households(c).filter(h=>waitingWeeks(c,h)).length+' awaiting settlement.':'See the County Land Office on Brackenford Green.')+home+job+todo
}
export default {
 id:'deeds',title:'A Place of Your Own',guide:{at:'green',text:'Rent a home, build a neighbourhood or earn a living from other people’s rent.'},
 places,items:{...items,...liftItems},init:()=>({...init(),...liftInit(),...riverInit()}),actions,scene,journal,bonuses,after:aftermath,tests
}
