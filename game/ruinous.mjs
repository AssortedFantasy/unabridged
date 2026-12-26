// Off exDesk in The Twelve Yards. game/ruinous/pledges.mjs owns the
// explicitly signed, reversible transfers of named collateral. Exchange
// goods go through exchange/local. No liability until read + sign. A closed
// account incurs no risk. First debt, cash and default records persist.
// Stable marks ruinous:default, seized, paper, take, book, raid, strip,
// seat, turn, million, option, hands. Released households can work off
// arrears with you even after closing and reopening the account.
import {room,interval,next,hour,contracts,security,issuer,groups,company,means,identity,collar,origin,join,balance,markName,
  free,need,stake,scandal,paperValue,shares,record,say,sign,num,active,movement,draw,cap} from './ruinous/model.mjs'
import {admission,notice,enter,terms,cashText,cash,flatten,settle,collect,liabilities} from './ruinous/margin.mjs'
import {board,boardText,ticker,tickerText,bids,bidText,warrants,warrantText,strike,pos} from './ruinous/floor.mjs'
import {pledge,pledgeText} from './ruinous/pledges.mjs'
import {stock,stockText,rumour,badText,investigate,stores} from './ruinous/ring.mjs'
import {table,tableText,trust,trustText,directors,ordersText,earnings} from './ruinous/trusts.mjs'
import {bank,bankText,claim,claimText,collectNotes,inventory,hands} from './ruinous/claims.mjs'
import {tests} from './ruinous/replays.mjs'
import {clearing} from './exchange/clock.mjs'

const pages={
  main:[index,summary],cash:[cash,cashText],pledge:[pledge,pledgeText],board:[board,boardText],ticker:[ticker,tickerText],
  bids:[bids,bidText],warrants:[warrants,warrantText],stock:[stock,stockText],rumour:[rumour,badText],
  table:[table,tableText],trust:[trust,trustText],control:[directors,ordersText],bank:[bank,bankText],
  claim:[claim,claimText],account:[account,statement],instructions:[instructions,manual]
}
function positions(f){
  const out=[]
  for(const [i,v] of f.lines.entries())if(v.owned||v.stack||v.borrow||v.whisper||v.watch)out.push(join([markName(i)+' '+v.mark,v.owned?pos(v)+' · '+sign(v.total):null,v.stack?'locked '+v.stack:null,v.borrow?'owe '+v.borrow+' in '+(v.call-f.turn):null,v.whisper?'pressure '+sign(v.whisper):null,v.watch?'hostile '+sign(v.watch.n)+' at '+v.watch.risk+'%':null]))
  for(const [i,t] of f.trusts.entries())if(t.stock)out.push(join([groups[i].nick,t.stock+' × '+t.price,t.control?'control':null,t.tender?'BID in '+(t.tender.until-f.turn):null]))
  for(const w of f.options)out.push(markName(w.i)+' '+(w.n>0?'own ':'wrote ')+Math.abs(w.n)+(w.direction>0?' call ':' put ')+w.strike+' · '+(w.expiry-f.turn)+' bells')
  if(f.debts.length)out.push(f.debts.length+' claims, '+f.debts.filter(d=>d.stopped).length+' out of time')
  if(f.bids.length)out.push(f.bids.length+' resting orders')
  if(f.dirt.length)out.push('Inspection '+f.heat+'% · possible charge '+scandal(f))
  if(f.note)out.push('Note due '+hour(f.next+(f.term-1)*6)+' · interest in '+f.coupon+' bells')
  return out.join('\n')
}
function summary(c){
  const f=c.f,x=means(c)
  return join([x.name,identity(c),num(free(f))+' free',num(stake(f))+' pledged','variation '+sign(f.variation)])+
    '\n\n'+(positions(f)||'No open lines. Transfer coin or draw a note at the cash window before placing a ticket.')+
    '\n\n'+(f.tape.slice(0,3).join('\n')||'“I am the only man here who will tell you the truth about what he wants. I want the money in your pocket.”')
}
const desks=[
  ['cash','Cash and leverage','Deposit, withdraw, borrow, repay or change your margin rate.'],
  ['board','The fixing board','Trade eight price lines, write warrants, corner physical cargo and sell bad paper.'],
  ['pledge','Pledge real property','Transfer named assets from other ventures. They can be lost for good.'],
  ['table','Quoted companies','Buy shares, seize control or break up a firm. Live bids need an answer within two bells.'],
  ['bank','Buy distressed debts','Buy another household’s paper. Collect immediately, extend or seize their property.'],
  ['account','Statement and exit','Read settlements, flatten all derivatives, or close a clean account.'],
  ['instructions','House terms','See the risk rules, your standing and who will give you time.']
]
function page(c,key){
  c.f.page=key
  c.log({
    main:'The board is visible again.',cash:'“Both hands above the counter, please.”',board:'“Cash on the nail. No holding out for a better print.”',
    pledge:'“If you request a valuation, I carry it out in the presence of the owner. If you request credit, I keep the goods.”',
    table:'“Which business would you like to be in tomorrow?”',bank:'“I can deal you the debts of people who live in your own street.”',
    account:'The books open flat under a brass ruler.',instructions:'“You asked why the man next to you had another hour. He has a different account.”'
  }[key])
}
function index(c,add){
  for(const [key,label,hint] of desks)add(key,label,{hours:0,group:'Floor',hint},()=>page(c,key))
  if(c.f.lines.some(v=>v.owned)||c.f.bids.length||c.f.options.length)add('risk','Manage current line',{hours:0,group:'Floor',hint:'Return to the last viewed commodity.'},()=>{
    c.f.page='ticker';c.log(markName(c.f.which)+' · the same clerk is writing.')
  })
}
function statement(c){
  const f=c.f
  return company(c)+' · floor value '+num(paperValue(f))+' · best '+num(f.best)+'\n'+
  'Values shares at print and warrants at intrinsic. Excludes physical stock, debtor recoveries, inspection charges and selling costs.\n'+
  join(['In '+num(f.deposits),'out '+num(f.withdrawn),'ticket fees '+num(f.fees),'interest '+num(f.interest)])+
  '\n'+join(['Turnover '+num(f.activity),'best move '+sign(f.high),'worst '+sign(f.low),'defaults '+f.failures,'liens sold '+f.lost,'attached '+num(f.paid)])+
  '\n'+join(['Seizures '+f.taken,'companies taken '+f.acquired,'examinations '+f.caught,'frauds cleared '+f.passed])+
  (f.last?'\n'+f.last:'')+'\n\n'+(f.tape.slice(0,f.long?32:8).join('\n')||'No transactions.')
}
function account(c,add){
  const f=c.f
  if(f.lines.some(v=>v.owned)||f.options.length||f.bids.length)add('flat','Close all derivatives now',{hours:0,
    hint:'Costs 2 per open futures unit (1 for Shield-bearers). All warrants settle early, all orders lapse. A deficit can cause immediate foreclosure.'},()=>flatten(c))
  if(f.tape.length>8)add('history',f.long?'Last eight entries':'All 32 entries',{hours:0},()=>{f.long=!f.long;c.log('The clerk finds the right leaf.')})
  add('alias','Change the account name',{hours:0,input:{label:'Trading name',initial:company(c).slice(0,32),limit:32},hint:'Your liability stays with you.'},answer=>{
    f.name=answer;c.log('“I’ll cross out the heading. I’m leaving the numbers.”')
  })
  add('closebook','Terminate the agreement',{hours:0,disabled:active(f)?'Clear all positions, stock, orders, liens, debts and live frauds first':f.cash<0?'Clear the overdraft':'',hint:'Withdraw any remaining cash. This ends exposure until you sign again. Previous defaults remain on file.'},()=>{
    const n=f.cash
    if(n)c.give('coin',n)
    f.withdrawn+=n;f.cash=0; f.on=false;f.read=false;f.warning=false;f.page='main'
    say(c,'Account closed. I have no further claim against you. '+num(n)+' returned.')
    c.move('exDesk')
  })
}
function manual(c){
  return admission(c)+'\n\n'+notice+
    '\n\nAt each bell the board fixes all contracts, pays variation and settles expiring warrants. Standing orders fill after stops. The house examines live frauds, takes physical charges, settles companies and debtors, then collects interest and tests margin.'+
    '\n\nCover = floor cash + pledged value + half quoted shares − current liability on written warrants. The opening requirement is gross futures face divided by your margin multiple, plus 26% of written strikes. Maintenance takes 60% of the futures portion and all the warrant portion. A bad fix can run straight through a stop.'+
    '\n\nExhausted cash with no margined positions, or unpaid principal at term, forces sale even for a private client. A forced sale charges two per futures unit, closes warrants early, takes shares at half, calls every fraud and sells pledged assets in order only if still short. A forced sale can leave cash. A personal default takes assets or pocket money or leaves a debt.'
}
function instructions(c,add){
  add('cash','Cash and leverage',{hours:0},()=>page(c,'cash'))
}
function tick(c,from,to){
  const f=c.f
  if(!f.on)return
  clearing(c,from,to,{fix(){
    f.next+=interval;f.turn++
    strike(c)
    investigate(c)
    stores(c)
    earnings(c)
    collectNotes(c)
    settle(c)
    movement(c)
  }})
}
function actions(c,add){
  const f=c.f
  if(c.at==='exDesk'&&c.state.flags.exchange?.page==='home'){
    add('door',f.on?'Return to the private floor':'Read terms at the private floor',{group:'Exchange',hours:0,hint:f.arrears?num(f.arrears)+' still due. Pay here or work a shift on the meat boats.':f.on?'Your account is open. Next fixing in '+next(c)+'h.':'Speculation with personal liability. Reading costs nothing. No risk until you sign.'},()=>{
      f.read=false;f.page='main';c.move(room)
      c.log(f.on?'“I still have your name down.”':'A narrow staircase behind the scale house. The man at the desk looks first at your cuffs and then at your face.')
    })
    return
  }
  if(c.at!==room)return
  if(!f.on)enter(c,add)
  else if(f.arrears){liabilities(c,add);hands(c,add)}
  else{
    pages[f.page][0](c,add)
    const group='Private floor'
    if(f.page!=='main')add('main','Return to the floor',{group,hours:0},()=>page(c,'main'))
    if(['rumour','stock','bids','warrants'].includes(f.page))add('ticker','Return to '+markName(f.which),{group,hours:0},()=>{
      f.page='ticker';c.log('The dealer points to the last print.')
    })
    add('bell','Wait to the next bell',{group,scheduled:true,hours:next(c),hint:'Every line settles.'},()=>{
      c.log('The caller lifts one hand. The door at the end of the room is shut.')
    })
  }
  add('leave','Leave for the exchange',{group:'Private floor',hours:0,hint:f.on?'The clock keeps running. To end liability, close your book under Statement and exit.':'Leave without signing.'},()=>{
    f.page='main';f.read=false;c.move('exDesk')
    c.log(f.on?'“I’ll send a boy to find you if anything changes.”':'The clerk leaves the signature line empty.')
  })
}
function scene(c){
  if(c.at!==room)return
  const f=c.f
  if(!f.on)return admission(c)+'\n\n'+notice
  if(f.arrears)return 'ATTACHMENT · '+num(f.arrears)+' due · '+f.failures+' personal defaults.\n\n'+f.last+
    '\n\nTwo thirds of all net coin gains, rounded up, will be taken wherever you earn them until the balance is clear. You may pay directly. The reduced credit standing is permanent.'
  return balance(c)+'\n\n'+pages[f.page][1](c)
}
export default {
  id:'ruinous',title:'No Extension',needs:['exchange','path'],tests,
  guide:{at:'market',text:'Inside the wholesale exchange, read the terms of a speculative account with personal liability.'},
  init:()=>({
    started:false,on:false,read:false,page:'main',name:'',next:0,turn:0,roll:0,cash:0,deposits:0,withdrawn:0,
    lines:contracts.map(({i})=>security(i)),trusts:groups.map(({i})=>issuer(i)),trust:0,traps:0,options:[],bids:[],debts:[],ask:[],bought:0,glut:{},serial:0,
    liens:[],dirt:[],hands:[],chosen:0,category:0,slice:0,which:0,qty:1,length:4,distance:0,ratio:4,warning:false,
    note:0,term:0,coupon:0,rate:0,renewed:false,interest:0,pass:0,hush:-1,heat:0,arrears:0,failures:0,
    calls:0,paid:0,lost:0,acquired:0,taken:0,passed:0,caught:0,activity:0,fees:0,high:0,low:0,best:0,variation:0,
    last:'',tape:[],long:false
  }),
  places:{[room]:{name:'The private floor',links:[],desc:c=>{
    const f=c.f
    return f.on?company(c)+' · bell '+f.turn+' · '+next(c)+'h to fixing.':'A clerk with a narrow face has put a black ribbon over the amount you can borrow.'
  }}},
  scene,actions,tick,
  after(c,a,old){
    if(!c.f.on)return
    if(!c.f.ask.length)inventory(c.f)
    collect(c,a,old)
    if(old.flags.ruinous?.arrears&&!c.f.arrears)c.log(c.at===room?'The clerk draws a line through the amount. You wait for him to cross out your name. He blows on the ink and closes the book.\n\nAttachment lifted. Your earnings are yours again. The default stays on file.':'The last payment clears the attachment. You keep your earnings from now on. The default stays on file.')
    if(c.at===room)movement(c)
  },
  journal(c){
    const f=c.f
    if(!f.on)return
    if(f.arrears)return 'Private floor · '+num(f.arrears)+' under attachment. The house takes two thirds of net coin gains, rounded up. Pay or work at the private floor inside the wholesale exchange.'
    return 'Personal liability · '+balance(c)+' · '+next(c)+'h to fixing. '+(f.note?'Principal due in '+f.term+' bells. ':'')+(f.dirt.length?'Inspection '+f.heat+'%. ':'')+'Close at the private floor.'
  }
}
