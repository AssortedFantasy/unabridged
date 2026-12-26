// Penny Stairs off quay. grief:wake after funeral, :lodger the home key,
// :path, :chair access and privacy, :launch, :work the trades. :reader,
// :light, :toy, :two, :year, :board and :shore are family memories. :home after
// two years, :even no short weeks, :supper then :family to belong here.
// All equipment, including grBrooch (Green shortcut), is in grief/common.
// Paid furniture orders are in yard.mjs. External help comes via home.mjs.
// No passive household costs. Only grief:turn advances this household.
import {places,items,door,house,shop,room,fresh,phase,coins,costs,bill,option} from './grief/common.mjs'
import {stairs,chapters,houseScene} from './grief/life.mjs'
import {accounts,close,pantry} from './grief/week.mjs'
import {company,after,loft,loftScene,known} from './grief/home.mjs'
import {workshop,workScene,sell} from './grief/yard.mjs'
import {abroad,list} from './grief/visits.mjs'
import tests from './grief/tests.mjs'
import {hub,landing,tackle,lines,lineNote,lineScene} from './grief/lines.mjs'
import {personal,paid} from './grief/tod.mjs'
const sections={
  table:'Talk at the table',shift:'Plan family afternoons',pay:'Put in money or supplies',company:'Ask the neighbours',trip:'Read the messages',help:'How the household works'
}
function kitchen(c) {
  const {f}=c
  if(!f.started)return houseScene(c)
  if(f.finished)return houseScene(c)+(f.todo.length?'\n'+list(c):'')
  const summary=phase(f)+' · Week '+(f.ch+1)+' of 9\n'+costs(c)
  const text={
    help:'Close nine weeks to follow two years of the family’s life. Only closing a week advances the story. The wait shown is real time on the game clock, so use the hours elsewhere first if you like. No penalties for being away.\n\nSettle a family question at the table each week. Put food or firewood in the cupboard, use the household’s afternoons or bring in money. The goal is to cover that one difficult week. Family afternoons renew. Work in the yard takes your time alone. All the purse is theirs.\n\nIf you fall short they’ll make do, carrying up to four owing. A second shortage can bring another lodger. No one dies or goes away from want. The house keeps its savings between weeks. Food, heat and afternoons don’t carry over.',
    shift:'A family afternoon means someone else must be free to work with you. Work you can do alone is out in the yard or up under the eaves.',
    pay:'Give only what you want them to keep. Leave to earn your own pay in the yard, or ask the neighbours for help.',
    company:(f.exchange==='pot'?'You share a pot with May. A meal comes over the fence at the start of each week.':f.exchange==='letters'?'May and Tod are teaching one another to read.':f.bowl?'May keeps a place for the bowl. Visits so far · '+(f.visitsMay??1)+'.':'The houses have always taken turns feeding each other.')+(f.week.asked&&f.exchange!=='pot'?' You’ve called for food this week.':'')+(known(c).length?' You have friends further afield. Each can help once.':''),
    trip:(list(c)||'No unanswered messages.')+'\n\nComing to Penny Stairs settles nothing on its own. Some invitations are for this week only. All the others stay open until you visit.',
    table:houseScene(c)
  }
  return summary+'\n\n'+text[f.page||'table']+(f.ready&&f.page?'\n\nReturn to the table to close the week.':'')
}
function rooms(c,add) {
  const f=c.f
  if(!f.started)return
  if(f.finished)return after(c,add)
  const page=f.page||'table'
  if(page==='shift'){accounts(c,add);paid(c,add)}
  if(page==='pay')pantry(c,add)
  if(page==='company')company(c,add)
  if(page==='table'){
    chapters(c,add)
    personal(c,add)
    close(c,add)
  }
  for(const [id,name] of Object.entries(sections)) {
    if(id===page||id==='trip'&&!f.todo.length)continue
    add('page'+id,name+(id==='trip'?' ('+f.todo.length+')':''),{group:'Penny Stairs',hours:0},()=>{
      if(id==='table')delete f.page
      else f.page=id
      c.log({
        table:'You go back to your place by the window.',shift:'You look for a space between the little figures in the margin.',pay:'You bring out the covered dish where they keep the money.',
        company:'The people across the way have put a board over the open drain at their door.',trip:'An invitation, a list and a sheaf of papers pinned to the wall.',help:'You put a finger to the place where the last book ended.'
      }[id])
    })
  }
}
export default {
  id:'grief',title:'The Table at Penny Stairs',places:{...places,[hub]:landing},items:{...items,...tackle},init:fresh,tests,needs:['path','hall','bonfire'],
  guide:{at:'quay',text:'A girl on Penny Stairs needs help bringing a board inside. Follow a bereaved family through the next two years.'},
  scene(c) {
    const {at,f}=c
    if(at===hub)return lineScene(c)
    if(at===door)return !f.started?'A girl of sixteen or seventeen with a dirty streak down her cheek is calling from the landing. She lets half a dozen strong men go by and picks you.':(f.finished?'Even with the door standing open you have got into the habit of knocking.':f.ch===0?'They’ve put the chain up across the front for privacy. Go in at the side to the kitchen.':'Here you can arrange lodgings. The kitchen is behind the green door. The yard and the room under the eaves are through it.')
    if(at===house)return kitchen(c)
    if(at===shop)return workScene(c)
    if(at===room)return loftScene(c)
  },
  actions(c,add) {
    const {at,f}=c
    if(at===hub||at===door)lines(c,add)
    if(at===door)stairs(c,add)
    else if(at===house)rooms(c,add)
    else if(at===shop)workshop(c,add)
    else if(at===room)loft(c,add)
    else if(f.started) {
      abroad(c,add);sell(c,add)
    }
    if(c.hp<c.maxHp&&c.has('grRoll'))add('eat','Eat a hot dripping roll',{group:'Penny Stairs',cost:{grRoll:1},hours:0,hint:'Restore 7 health.'},()=>{
      c.heal(7);c.log('The fat runs down as far as your sleeve. You tear off the corner you were going to save for later and mop it up.')
    })
  },
  journal(c) {
    const f=c.f
    if(!f.started)return
    const q=list(c)
    const note=f.finished?(f.supper?'Visit the family at Penny Stairs for '+(f.table==='kitchen'?'supper.':'a night’s lodgings.'):'Bring a loaf for the first supper after the two years.'):
      (phase(f)+' · '+(f.ready?'Close the week in the Pikes’ kitchen.':'Talk at the table at Penny Stairs, off Orr Ferry.')+' '+(bill(c).missing?'Short '+bill(c).missing+'.':'Costs covered.'))
    return note+lineNote(f)+(q?' '+q:'')
  }
}


