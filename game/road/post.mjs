// Live telegraph work is separate from watch rehearsals. The post horses buy
// from and sell to the same pressure counters as a player's road train.
import {home,town,lead,post,compose,travelPlan,edgeName,reset,tab} from './signals.mjs'

const local=[0,1,3,2,1]
const stock=['fleece','tiles','bowstrings','blue salt']
const riders=[
  ['The baby catcher',2,'A woman in a white hood rides with a little spiral of wool on the end of her finger. “To show them there’s something out here.”','A boy at the Pans has his first tooth before anybody thinks to pay the midwife.'],
  ['A soldier in a tin coat',3,'The corporal has the soldier’s mother’s address. Nobody wants to use it until they find out what he remembers.','One look at the chimney above his bed and the soldier asks for the ladder he used to climb out of the house at night.'],
  ['Salt widow',0,'She is taking an empty cage to the Fold in the hope of finding a bird whose song she can stand.','She comes out with a small boy who has agreed to live with her and do the singing.'],
  ['Mane doctor',4,'“Have you seen this?” He lifts his hair. His ears have each grown a little plait down to the shoulder.','The old queen’s mane has gone on growing under the beaten metal. He will have work for life.'],
  ['Chimney girl',1,'She has put her wages in a sock and her sock in her mouth in case the brigands have dogs.','She is back in time to see the flaming arrow go into the new kiln. Her sock is still full of money.']
]
const badge=load=>load.person?riders[load.from][0]+' → '+post[load.to]:stock[load.good]+' from '+post[load.from]
// Calling the wild herds closes the royal post. The voluntary post needs its own watch.
const bonus=f=>f.belfry.includes('wild')?2:0
const postpay=(c,quote,k)=>{
  const f=c.f,l=f.freight[k],here=f.station[k]
  if(l.person)return 4+bonus(f)+(c.hour<=l.due?4:0)
  return Math.max(1,quote(f,town[here],l.good,c.hour).sell-1)+bonus(f)
}
const desc=c=>c.f.duet?c.f.first?'Pairing '+edgeName(c.f.first)+'.':'Pick the first road.':'Signal to move. Open the booking sheet to load and unload horses. Each ring costs two hours. Only ringing changes wind. Your own wagon stays put.'
const deliveries=(c,p)=>{
  const f=c.f
  return home.map(a=>{
    const k=f.station.indexOf(a),l=f.freight[k]
    const note=l?.person&&l.to===a?' · arrived':l?.person?' · '+Math.max(0,l.due-c.hour)+'h for bonus':''
    return post[a]+' · '+lead[k]+' '+f.pace[k]+' · '+(l?badge(l)+note:'empty')+(k===p?' ◀':'')
  }).join('\n')
}
const line=k=>k.length?k.map(edgeName).join(' + '):'Rest'
export function postText(c,quote){
  const f=c.f,k=f.dispatching
  const basic=deliveries(c,k)+'\n\n'+desc(c)+'\nPassengers served · '+f.fares.map(i=>post[i]).join(', ')+(f.fares.length?'':'none')+' · imported lots '+f.runs+'.'
  if(f.loft==='commands')return basic+'\n\nLast eight rings · '+(f.history.map(line).join(' / ')||'none')+'\nSaved · '+(f.knots.map(line).join(' / ')||'none')
  if(k<0||f.loft!=='trunk')return basic
  const l=f.freight[k]
  return basic+'\n\n'+lead[k]+' at '+post[f.station[k]]+'. '+(!l?'An empty pannier or a passenger.':l.person?riders[l.from][2]:
    'Net bids now · '+town.map((t,i)=>post[i]+' '+(Math.max(1,quote(f,t,l.good,c.hour).sell-1)+bonus(f))).join(', ')+'.')
}
function book(c,add,quote){
  const f=c.f,k=f.dispatching,a=f.station[k],t=town[a],l=f.freight[k],group='Station master'
  function pay(amount){
    f.freight[k]=null;c.give('coin',amount);f.remit+=amount
    f.loft='books';f.dispatching=-1
  }
  if(l){
    const price=postpay(c,quote,k)
    if(l.person){
      add('fare','Collect the fare · '+price,{group,hours:0,disabled:a!==l.to?'Ride to '+post[l.to]:'',hint:'Four extra coins if delivered in six hours.'},()=>{
        pay(price);c.log(riders[l.from][3])
        if(!f.fares.includes(l.from)){
          f.fares.push(l.from)
          if(f.fares.length===5){
            c.mark('post','Carried a passenger from every horse town');c.give('roadPlait')
            c.log('The five passengers send a hank of hair each. The girls make you a six-strand plait. Where the sixth came from nobody will say. It will hold a station on the Sound.')
          }
        }
      })
      add('unbook','Ask another horse to finish the job',{group,hours:2,hint:'No fare. Clear this saddle.'},()=>{
        f.freight[k]=null;c.log('A grey looks in through the stable door. “We’ll have you there by tea.”')
      })
    }else{
      const q=quote(f,t,l.good,c.hour)
      add('bid','Sell '+stock[l.good]+' · '+price,{group,hours:0,disabled:a===l.from?'Ride to another town':'',
        hint:'Net of a one-coin fee. Moves the market like a wagon sale. Only wagon imports earn a Ford fan.'},()=>{
        f.balance[t][l.good]=q.delta-1;f.stamp[t][l.good]=c.hour;f.runs++;pay(price)
        c.log('Under the telegraph the packer plucks one hair out of the mare’s back and winds it round the receipt. Your share is '+price+' coins.')
        if(f.runs===5){c.give('rope',3);c.mark('postage','Put five lots through the mane exchange')}
      })
    }
  }else{
    const i=local[a],q=quote(f,t,i,c.hour)
    add('pannier','Buy '+stock[i]+' · '+q.buy,{group,hours:0,cost:{coin:q.buy},hint:'Local stock. Raise prices here by one. Sell at another post.'},()=>{
      f.balance[t][i]=q.delta+1;f.stamp[t][i]=c.hour;f.freight[k]={from:a,good:i}
      f.loft='books';f.dispatching=-1;c.log('The pannier at '+post[a]+' closes with a little snap you can feel all the way up the hair.')
    })
    const [who,to]=riders[a]
    const busy=f.freight.some(l=>l?.person&&l.from===a)
    add('passenger',who+' to '+post[to],{group,hours:0,disabled:busy?'Passenger already travelling':'',hint:'Fare '+(4+bonus(f))+' coins, plus 4 if you arrive and collect within six hours.'},()=>{
      f.freight[k]={from:a,to,person:true,due:c.hour+6}
      f.loft='books';f.dispatching=-1;c.log(riders[a][2])
    })
  }
  add('sheet','Return to the booking sheet',{hours:0,group},()=>{f.loft='books';f.dispatching=-1;c.log('The station master puts the key back above his head.')})
}
function sheet(c,add,quote){
  const f=c.f
  for(const a of home){
    const k=f.station.indexOf(a),l=f.freight[k]
    add('bag'+a,post[a]+' · '+lead[k],{hours:0,group:'Booking sheet',hint:l?badge(l)+(l.person&&l.to!==a||!l.person&&l.from===a?'':' · collect '+postpay(c,quote,k)):
      stock[local[a]]+' · '+quote(f,town[a],local[a],c.hour).buy+' or '+riders[a][0]+' to '+post[riders[a][1]]},()=>{
      f.loft='trunk';f.dispatching=k;c.log(lead[k]+' at '+post[a]+'.')
    })
  }
  tab(c,add,'post','Signal the horses','post','The girls take the five manes in their hands.')
}
export function live(c,add,quote){
  const f=c.f
  if(f.loft==='books')return sheet(c,add,quote)
  if(f.loft==='trunk')return book(c,add,quote)
  const preview=calls=>{
    const p=travelPlan(c,f.station,f.pace,calls)
    if(p.error)return p
    p.hint=p.moved.map(k=>lead[k]+' → '+post[p.pos[k]]+(f.freight[k]?.to===p.pos[k]?' · arrived':'')).join('. ')||'Rest every team for one wind.'
    return p
  }
  const execute=(calls,p)=>{
    f.pace=p.pace;f.station=p.pos
    f.history.push(calls);if(f.history.length>8)f.history.shift()
    c.log(p.hint+'.')
  }
  if(f.loft==='commands'){
    if(f.history.length)add('record','Knot the last '+f.history.length+' signals',{hours:0,hint:'Replace your saved sequence. Follow one knot at a time.'},()=>{
      f.knots=f.history.slice();c.log('The girl ties a loop at both ends of your sequence. You can start again at the first knot when the last one passes.')
    })
    add('blank','Clear the recording strip',{hours:0,hint:'Keep the saved knots. Start a clean strip.'},()=>{
      f.history=[];c.log('The string hangs straight again.')
    })
    if(f.knots.length)add('skip','Pass over the next knot',{hours:0,hint:'Rotate the recorded line without signalling.'},()=>{
      f.knots.push(f.knots.shift());c.log('Next · '+line(f.knots[0])+'.')
    })
    tab(c,add,'post','Return to the five horses','post','One eye on the reins, one on the clock.')
    return
  }
  tab(c,add,'books','Open the booking sheet','books','Load passengers or buy and sell goods at any of the five posts.')
  if(f.knots.length&&!f.duet){
    const calls=f.knots[0],p=preview(calls)
    add('nextKnot','Pull the knot · '+line(calls),{group:'Calling',hours:2,disabled:p.error||'',hint:p.hint},()=>{
      execute(calls,p);f.knots.push(f.knots.shift())
    })
  }
  compose(c,add,preview,execute)
  if(!f.duet&&c.done('caravanserai:guestschool')){
    for(const k of ['124','142','234','243']){
      const p=preview([k])
      add('circle'+k,edgeName(k),{group:'Moving school',hours:2,disabled:p.error||'',hint:p.hint},()=>execute([k],p))
    }
  }
  tab(c,add,'commands','Keep a string of orders','commands','Record the last eight calls or turn a saved sequence to the next knot.')
  tab(c,add,'loftHome','Return to the belfry','home','Leave all passengers and goods aboard. Fare bonuses still run.')
}
