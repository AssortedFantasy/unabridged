import {witness} from './supper.mjs'
import {towns,goods,raw,bid,cost,mills,gate,ends,lifts,maxHead,maxLoad,rate,copy,step,trial,book,loads} from './works.mjs'

export function menu(f,add,id,title,hint='',group='Pilot house'){
  add(id,title,{hours:0,hint,group},()=>{f.page=id})
}
export function signs(c){
  const f=c.f
  if(!f.sold.some(Boolean)){
    const g=f.deck[0]
    if(g&&bid(f,g))return 'The '+towns[f.port]+' buyer will take your '+goods[g]+'. The first sale earns you Sedge’s barrel organ.'
    if(f.port===0&&(!g||g==='corn'))return (g?'Mill your rye at A.':'Try loading rye in Rook and milling it at A.')+' Sell the meal on Bleach Green. Look under Rates for other trades.'
    return 'Find a buyer for your first load. Rates shows the mills and bids on all four banks.'
  }
  if(!f.passed.every(Boolean))return 'Sedge wants the sound of all four locks. Still missing '+lifts.filter((_,i)=>!f.passed[i]).join(', ')+'.'
  return ''
}
export function status(f){
  return f.name+' at '+towns[f.port]+' · '+f.purse+' slips · head '+f.head+'/'+maxHead(f)+' · '+loads(f)+' ('+f.deck.length+'/'+maxLoad(f)+')'+(f.record?' · cutting drum '+f.record+' · '+f.draft.length+'/24 orders':'')
}
export function changed(c){
  const f=c.f
  if(f.sold.some(Boolean)&&!c.done('canal:trade')){
    c.mark('trade','First trade on the Sixpenny Rise')
    c.xp('guile',2)
    c.log('Sedge unties a cloth bundle. A barrel organ, with two cylinders cut down to the brass. “The steersman used to play the whole trade on this and sleep till it was time to take his cut. Take it. And listen close when the water goes down.”')
  }
  if(f.passed.every(Boolean)&&!c.done('canal:ring')){
    c.mark('ring','Heard all four voices under the Rise')
    c.log('At each of the locks a different note. But that last time you heard something after it. A man singing the scale back up, and falling short of the high note. Sedge puts her ear against the bottom boards. “I know that voice.”')
  }
  if(f.sold.every(Boolean)&&!c.done('canal:round')){
    c.mark('round','Found buyers at every wharf')
    c.give('canalCoat')
    c.log('The buyers put in for a coat for you, each according to the local taste. There are four kinds of buttons. The lining is so thick you can lean on a winch all day.')
  }
}
export function helm(c,add,echo){
  const f=c.f,p=f.port,g=f.deck[0]
  function order(k,label,hint,group='Derrick',hidden=''){
    const next=copy(f),a=step(next,k)
    add(k,label,{hours:a.hours,disabled:hidden||a.disabled,hint,group},()=>{
      const deck=f.deck
      Object.assign(f,next)
      c.log(a.text)
      if(f.record){
        f.draft.push(k)
        if(f.draft.length===24)save(c)
      }
      changed(c)
      if(k==='cut')witness(c,{i:4,deck:f.deck,newLots:[],rising:false})
      if(k[0]==='m'||k[0]==='p'&&k!=='pump'){
        const i=+k[1]
        echo(c,i)
        witness(c,{i,deck:f.deck,newLots:f.deck.filter((g,n)=>g!==deck[n]),rising:next.port===2||p===0})
      }
    })
  }
  for(const i of ends(f)){
    const q=gate(f,i),l=lifts[i]+' → '+towns[q.target]
    const h=[q.rising?'Up':'Down',q.hours>1?'turn first':'ready',q.draw?'−1 head':'free',q.refund?'+1 back':'',echo(c,i,true)].filter(Boolean).join(' · ')
    if(q.work)order('m'+i,l+' · '+q.work,h,'Lock flight')
    order('p'+i,l+' · pass',h+' · Keep cargo unchanged.','Lock flight')
  }
  if(f.cut&&(p===1||p===3))order('cut','Fifth Cut → '+towns[4-p],'Level passage · no head or milling. Counts as a crossing for partners.','Lock flight')
  if(f.head<maxHead(f)||f.record)order('pump','Work the summit pumps','Refill to '+maxHead(f)+' head.','Lock flight')
  const r=raw[p]
  if(g&&bid(f,g))order('sell','Sell '+goods[g]+' · '+rate(f,g)+' slips','Land the first lot.')
  order('load','Load '+goods[r]+' · '+cost[p]+' slip'+(cost[p]>1?'s':''),'Add to the bow. '+ends(f).filter(i=>mills[i][r]).map(i=>lifts[i]+' makes '+goods[mills[i][r]]+'.').join(' '))
  if(f.deck.length>1)order('turn','Wind the boat round','Reverse the order of all lots.')
  if(f.deck.length>1&&f.cradle)order('rotate','Roll the bow lot aft','Move the first lot to the end, keeping all the others in order.')
  if(f.deck.length>1&&f.pacts.includes(6))order('forward','Pull the stern lot forward','Crane the last lot to the bow.')
  if(g&&!bid(f,g))order('dump','Salvage '+goods[g]+' · 1 slip','Sell the bow lot for scrap.')
  menu(f,add,'rates','Rates and lock map','Where to take your cargo. How water works.')
  menu(f,add,'yard','Accounts and boatyard','Earn slips, withdraw coin, import materials, improve the boat and locks.')
  if(f.sold.some(Boolean))menu(f,add,'organ',f.record?'Finish or edit the recording':'Play or record a route','Repeat your own series of orders.')
}
function save(c){
  const f=c.f
  f.scores[f.record-1]=[...f.draft]
  c.log('Cylinder '+f.record+' · '+f.draft.length+' orders pinned. The drum lifts clear.')
  f.record=0;f.draft=[]
}
export function organScene(f){
  if(f.record)return 'Recording ordinary lock, pump and derrick orders only. Corrections to the strip leave the real boat alone.\n'+(f.draft.map(k=>({load:'load',pump:'pump',sell:'sell',turn:'wind',cut:'cut',forward:'crane',rotate:'roll',dump:'scrap'}[k]||'ABCD'[k[1]]+(k[0]==='m'?' mill':' pass'))).join(' · ')||'Blank.')
  const score=f.scores[f.which]
  if(!score.length)return 'Record a trip as you play it. A load takes local goods and a sale always offers the bow lot. Start at the same port, with enough water. Include a pump stroke to repeat a thirsty trip.'
  const {next,trace,net,hours,disabled}=trial(f,score)
  return 'Cylinder '+(f.which+1)+' · '+score.length+' orders\n'+trace.join(' → ')+'\n'+(disabled||'In '+hours+'h · '+status(next)+' · net '+net+' slips.')
}
export function organ(c,add){
  const f=c.f
  if(f.record){
    if(f.draft.length){
      add('finish','Pin cylinder '+f.record,{hours:0},()=>save(c))
      add('undo','Pull the last pin',{hours:0,hint:'Removes only the order, keeping the voyage.'},()=>{c.log('Out comes '+f.draft.pop()+'.')})
    }
    add('discard','Abandon this recording',{hours:0,hint:'Keep the old cylinder.'},()=>{f.record=0;f.draft=[];c.log('Sedge brushes the brass shavings into a tin.')})
    return
  }
  const score=f.scores[f.which]
  add('swap','Inspect cylinder '+(2-f.which),{hours:0},()=>{f.which=1-f.which})
  add('cut','Record on cylinder '+(f.which+1),{hours:0,hint:'Replaces previous work only on finishing or reaching 24 orders.'},()=>{
    f.record=f.which+1;f.page='helm';c.log('A copper tongue follows every pull of the tiller. Include a pump stroke even at full head if you like.')
  })
  const free=c.done('fleet:pictures')||c.state.bag.fleetReel||f.projector
  add('paper',free?'Edit a paper copy':'Fit a paper projector · 8 slips',{hours:0,
    disabled:!free&&f.purse<8?'Earn eight slips or play a perfect through show with the carriers.':'',
    hint:'Draft, trace or repair routes without spending time on real crossings. Free after a perfect through show.'},()=>{
    if(!free)f.purse-=8
    f.projector=true;f.paper=[...score];f.page='paper'
    c.log('Through the shutter the whole hill fits into a square of white paper.')
  })
  if(!score.length)return
  for(const n of [1,3,8]){
    const q=trial(f,score,n)
    add('play'+n,'Play '+n+' ×'+(q.next?' · net '+q.net+' slips':''),{hours:q.hours,hint:q.next?status(q.next):'',disabled:f.party?'Land the visitors first.':f.dive?'Disconnect the lower boat first.':q.disabled||(!q.hours?'The drum needs a timed order.':'')},()=>{
      Object.assign(f,q.next)
      c.log('The little organ plays '+n+' time'+(n===1?'':'s')+' through. '+status(f)+'.')
      changed(c)
      if(n>=3&&q.net>0&&!c.done('canal:organ')){
        c.mark('organ','Made a profit on three turns of the drum');c.xp('craft',3)
        c.log('The first time through, you stand over the off lever. The second, you sit. By the third Sedge has dealt you in at cards.')
      }
    })
  }
}
export const handbook=f=>book(f)+'\n\nFinish on a side to set a lock there. Starting from the other side takes an extra hour to turn it. Every rise and every descent that needs turning uses one head. Pumps work from anywhere. The towpath to Twelve Towers always leads back to your boat.'
