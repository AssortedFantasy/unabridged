// Public action at inn or ink. The window is a menu, never a new place.
// Stable deeds messenger:book (registered), five, twelve, perfect, drivers,
// six/twenty (relays), maker, relief, all, circle, dozen, friend<contact id>.
// c.state.flags.messenger?.relays array, wires[stop] expiry hour, help[stop]
// relief record. Read only from elsewhere. See bench.mjs for shared gear.
// messenger:return, errata (five notices). Editions ordered in editions.mjs,
// copies[source] = {edition,mode,time,signature,note,prior} on delivery.
// Register new contacts in contacts.mjs/far.mjs. No time work until opted in.
import {title,onRoad,moveMail,atHome} from './messenger/roads.mjs'
import {bench,benchScene,stock,allRelays} from './messenger/bench.mjs'
import {invitations,answerBack,letters,letterScene,calls} from './messenger/letters.mjs'
import {carry,hands,bagScene,arrived} from './messenger/bags.mjs'
import {report,news,newsScene} from './messenger/wire.mjs'
import {purchased,shop,tradeScene} from './messenger/trade.mjs'
import {receipt,copies,copyScene} from './messenger/returns.mjs'
import {windows,windowScene} from './messenger/window.mjs'
import {tests} from './messenger/replays.mjs'

const init=()=>({
  live:false,page:'',home:'inn',seen:-1,number:0,mail:[],relays:[],sheet:0,pick:0,collected:0,
  chats:{},pen:'',invites:false,letterPage:0,
  help:{},published:{},wires:{},clippings:{},region:0,source:'',
  category:0,recipe:0,patterns:{},mat:0,seller:0,lot:0,copies:{},caseId:'',leaf:0,
  jobs:[],serial:0,piece:0,incident:-1,nextScene:0,steps:0,helped:0,served:{},delivered:0,perfect:0,jobDay:0,taken:{}
})
function turn(c,b,h) {
  if(b.kind==='report')report(c,b,h)
  else if(b.kind==='erratum')receipt(c,b,h)
  else if(b.kind==='order')purchased(c,b,h)
  else answerBack(c,b,h)
}
const count=(f,stage)=>Object.values(f.chats).filter(t=>t.stage===stage).length
const line=c=>c.f.mail.length+' bags · '+atHome(c).length+' ready here · '+count(c.f,'open')+' letters to answer · '+count(c.f,'call')+' invitations.'
const first=c=>c.at==='inn'||c.at==='ink'
function scene(c){
  const f=c.f
  if(!f.page||!onRoad(c))return
  if(f.page==='book')return 'The mainland post · '+line(c)+' Return address · '+title(c,f.home)+'.\n\n'+
    (f.jobs.length?f.jobs.length+' hand deliveries in your charge. ':'')+
    (f.collected?'A new address applies to future mail. Use Forwarding and express to call in the old bags.':'Try tracking Gilly’s letter in Mail bags, or request a parcel. You can go about your business while the carriers work.')
  if(f.page==='guide')return [
    'Mail bags · Each name in the book is a real bag on a particular road. Collect it at the destination, catch the runner, or have it forwarded here. A round trip turns into a return bag with the same number. You can wait through either journey, or go do something else.',
    'Roads take two hours, three in poor weather, four in storms. Express mail, active news connections and roads entering relay houses take one. A letter from Orla’s old island post can take years there in the space of hours here. The two offices share the mainland counters.',
    'Correspondence · An acquaintance who hears of one of your deeds may write. Collect the first letter. A reply can bring a present or an invitation. Look for the meeting under the post book at the named stop. A standing exchange sends goods for news once a day.',
    'Mail orders · Pay when you place your order. The runner must first reach the supplier, then bring the goods to your return address. Get a page of bank paper by copying books under Local work. Use it to send road reports.',
    'Hand deliveries · Carry other people’s things. Damage or a missed deadline costs a tip. The post is still worth delivering. Every third prompt, sound bag earns a warrant. Keep one eye on your clock if you stop to help anyone.'
  ].join('\n\n')
  return windowScene(c)||bagScene(c)||letterScene(c)||tradeScene(c)||newsScene(c)||benchScene(c)||copyScene(c)
}

function actions(c,add) {
  const f=c.f
  if(!f.live) {
    if(first(c))add('start','Register for the mainland post',{hours:0,hint:'Free. Receive letters after deeds, order supplies or carry a bag yourself. Public roads only.'},()=>{
      f.live=true;f.home=c.at;f.page='book'
      c.give('msgSheet',2);c.give('msgWafer')
      c.mark('book','Registered a mainland postal address')
      c.log('The clerk holds a mirror over the blank line so you can see your name right way up while he writes it. He gives you two sheaves of paper and a wafer of gum.\n\n“Give the address to anybody you want to hear from. If you should go away, which most of you do, tell a postmaster where you’ll be.”')
    })
    return
  }
  if(!onRoad(c))return
  const show=(page,text)=>{f.page=page;c.log(text)}
  if(f.page!=='book')add('book',f.page?'Back to the post book':'Open the mainland post book',{
    hours:0,hint:f.page?'':line(c)+(arrived(c).length?' Deliver here.':'')+(calls(c).length?' Someone is waiting.':'')
  },()=>show('book','You ask the clerk for the working copy.'))
  if(!f.page)return
  if(f.page==='book') {
    const tab=(id,label,hint,text,group='Mainland post')=>add(id,label,{hours:0,hint,group},()=>{
      f.sheet=0;f.invites=false;f.letterPage=0
      show(id,text)
    })
    tab('bags','Mail bags',f.mail.length+' on the books. Track, collect or forward.','A small dog starts up at the jingle of the station keys.')
    tab('names','Correspondence',Object.keys(f.chats).length+' names. Answers, visits and standing parcels.','The book opens at the last name entered.')
    tab('supplies','Order goods','Eight suppliers. Road delivery.','Price lists from the last arrival.')
    tab('jobs','Hand deliveries',f.jobs.length+' in your care · '+f.delivered+' handed in.','The clerk weighs out the day’s business.')
    tab('news','Exchange road reports','Get news, requests for help and faster arrivals.','The papers have just come in.')
    tab('post','Local work and relays',allRelays(c)+'/32 relays. Earn coin and paper.','The next clerk clears a place on the bench.')
    tab('bench','Writing bench','Make supplies and equipment.','A folding knife and several dishes of sand.')
    tab('guide','How the post works','Routes, deliveries and correspondence.','The clerk gives you his own explanation.')
  }
  windows(c,add,show)
  letters(c,add,show)
  hands(c,add,show)
  shop(c,add,show)
  news(c,add,show)
  copies(c,add,show)
  bench(c,add,show)
  add('close','Close the post book',{hours:0,group:'Mainland post'},()=>show('','The clerk lifts the counter for the next customer.'))
}

export default {
  id:'messenger',title:'The mainland post',items:stock,guide:{at:['inn','ink'],text:'Register for letters from people you’ve helped, follow the carriers on the roads and carry other people’s mail.'},
  init,actions,scene,tests,
  tick(c){if(c.f.mail.length)moveMail(c,turn)},
  after(c,a,prev) {
    if(!c.f.live)return
    if(c.at!==prev.at)c.f.page=''
    carry(c,prev)
    invitations(c)
  },
  journal(c){
    const f=c.f
    if(!f.live)return
    const n=count(f,'open'),m=count(f,'call')
    if(!n&&!m&&!f.jobs.length&&!f.mail.length)return
    const j=f.jobs[0]
    return 'At public stops · '+line(c)+(j?' Take '+f.jobs.length+' bags by hand. First to '+title(c,j.to)+' in '+Math.max(0,j.due-c.hour)+'h.':'')
  }
}
