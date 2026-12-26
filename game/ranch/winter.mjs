// The winter table uses a private feed ledger. No real pasture debt or missed
// animal meals result from a bad plan. Oats, hay and outside deliveries enter
// only through explicit donations. Six weeks last six normal game hours.
import {all} from './drove.mjs'
import {cap} from './graze.mjs'
import {room,chosen,ready,breeds,fields} from './base.mjs'
import {adopt} from './stock.mjs'

const villages=['Sparrow Cut','Well Head','Winter doors']
const sites=['Cut','Well','Doors']
const turns=[
  ['Late mowing',[4,-1,-4],'The cobbler puts on a borrowed coat to go out mowing. On the ridge the frost has gone right through the roof into a sleeping child’s hair.'],
  ['The spring runs',[-4,3,-3],'For three days the stream pours out of the face of the rock. The quarrymen are using a boat to get to the further cottages.'],
  ['The thaw',[-1,-4,4],'The snow comes off the ridge in one piece and lies right across the valley road. The grass it leaves behind is blue.'],
  ['Rider in black',[-3,-2,-2],'A man with very small ears arrives on a pony. He says that in the books everybody here owes him the price of the pony. The pony has a voice in this too.'],
  ['The drowned sheds',[1,-5,-3],'Three little islands of roof that you could once have walked under. A bright red hen sails past on an upturned pail.'],
  ['Calving night',[-4,-2,-3],'All up the white road people are out with lanterns, lifting the new calves onto their legs. The light at Well Head stays on till morning.']
]
const projects=[
  ['Open the cobbler’s shop','Give one extra on transfers from now on, without taking it from the sender.','A boy comes in with a size nine foot and goes out with size ten boots. “For the wool,” says the cobbler. Now every driver has two pairs.'],
  ['Sink the warm well','Well Head gains 1 each week, starting now.','A thread of steam goes up like a root growing the wrong way. All along the well shaft the grass starts growing again.'],
  ['Roof the winter houses','The doors save 1 in bad weeks, starting now.','The first roof goes on at night. In the morning a woman opens her door, looks up and sits down very suddenly on the step.']
]
export const winterInit=()=>({winter:null,winterBest:null,promises:[false,false,false],writ:'',ward:-1,wardDay:0,lot:0,farmer:false})
const plus=n=>n>0?'+'+n:String(n)
const values=a=>a.map((n,i)=>sites[i]+' '+plus(n)).join(' · ')
const closed=w=>w.round>=6
const event=w=>turns[w.order[w.round]]
const vector=(w,index=w.round)=>{
  const v=turns[w.order[index]][1].slice()
  if(w.built[1])v[1]++
  if(w.built[2]&&v[2]<0)v[2]++
  if(w.hard)v[w.order[index]%3]--
  return v
}
function report(w){
  const v=vector(w)
  return w.food.map((x,i)=>x+v[i])
}
const touched=w=>w.used.filter(Boolean).length
const budget=c=>Math.min(3,Number(c.f.homes>0)+Number(Boolean(c.f.settlement))+Number(c.done('derby:roll'))+Number(c.f.prizes.length===4))
const initial=c=>[0,1,2].map(i=>2+Number(all(c.f.white,1+i))+Number(c.f.settlement===['share','common','charter'][i]))
const list=n=>n.map((v,i)=>v?sites[i]:'').filter(Boolean).join(', ')||'none'
const completion=w=>w.debt===0
const info='Each village works once a week. One shared scythe gathers four feed at a single site. Cover each negative closing balance to avoid a loan. You can work in any order. Transfers move up to three current stores. Shops cost one store and one turn. Their benefits begin immediately.'
export function winterScene(c){
  const f=c.f,w=f.winter
  if(!w)return ['Six weeks at the winter table. Each represents one hour. Clear all six without loans for the winter warrant. Build shops in a clear winter to earn their services. You can play again to collect missed services.',
    'Starting stores · '+values(initial(c))+' · '+budget(c)+' relief calls. Finish each of the three outer grounds for an extra store there. Old titles, a show sweep, sponsored homes and the tenants’ roll all help.',
    f.winterBest||'', 'Services · '+list(f.promises)+'. '+(f.writ?'Settlement · '+f.writ+'.':'')].filter(Boolean).join('\n\n')
  const ahead=w.order.slice(w.round+1).map((v,j)=>turns[v][0]+' · '+values(vector(w,w.round+1+j)))
  return [event(w)[0]+' · week '+(w.round+1)+'/6 · '+(3-touched(w))+' crews ready · '+w.aid+' relief · '+w.debt+' borrowed.',
    'Stores now · '+values(w.food)+'\nWeather · '+values(vector(w))+'\nAt close · '+values(report(w)),
    'Built · '+list(w.built)+'. '+(w.limit?'Transfer limit '+w.limit+'. ':'')+(w.help?info:''),
    w.forecast?'Ahead\n'+ahead.join('\n'):ahead.length?'Next · '+ahead[0]:'Last week.'].filter(Boolean).join('\n\n')
}
function begin(c,hard){
  const order=[0,1,2,3,4,5]
  if(hard)for(let i=5;i>0;i--){const j=c.rand(i+1);[order[i],order[j]]=[order[j],order[i]]}
  const w=c.f.winter={order,hard,round:0,used:['','',''],built:[false,false,false],food:initial(c),aid:budget(c),given:false,debt:0,help:true,forecast:false,history:[]}
  c.log('Marn pushes a little stack of shells across the winter table. “This is what they were promised. This time, let’s see it through.”\n\n'+event(w)[2])
}
function finish(c,w){
  const f=c.f,n=w.built.filter(Boolean).length
  const line=(w.hard?'Deep winter':'First winter')+' · '+w.debt+' borrowed · '+n+' shops built.'
  f.winter=null
  if(!completion(w)){
    c.log(line+' The families bring their animals through on borrowed meal. A boy brings the last of it in a hat. Marn wipes the slate down with her sleeve. “We’ll try again.”')
    if(!f.winterBest)f.winterBest=line
    return
  }
  f.winterBest=line
  const prize=w.hard?16:7
  c.give('coin',prize);c.xp('heart',2)
  if(c.mark('winter','Fed three villages through calving night'))c.give('ranchWinter')
  w.built.forEach((v,i)=>{if(v)f.promises[i]=true})
  if(n===3&&c.mark('fires','Kept all three fires lit through winter')){
    c.give('ranchLadle')
    c.log('A great ladle, black with use. Whoever holds it must taste what is in the pot and say in a clear voice whether there is enough salt.')
  }
  if(w.hard&&c.mark('deepwinter','Kept the drove through deep winter'))c.give('ranchWrap')
  c.log(line+' '+prize+' coin. The last cart rattles back up the shell road empty. The boy driving it is sitting sideways on the seat, whistling into his collar.')
}
const snapshot=w=>({food:w.food.slice(),built:w.built.slice(),used:w.used.slice(),aid:w.aid})
function round(c,add,w){
  const limit=w.limit||3
  if(w.food.some((v,i)=>v>1&&!w.used[i])){
    const next=limit===3?1:limit+1
    add('loadlimit','Change transfer limit · '+limit+' → '+next,{hours:0,group:'Carters',hint:'Move up to this much per trip for the rest of this week. Cycle 1, 2, 3. No crew needed.'},()=>{
      w.limit=next
      c.log('Marn moves the chalk mark on the side of the cart. Limit '+next+'.')
    })
  }
  for(const i of [0,1,2]){
    if(w.used[i])continue
    const group=villages[i]+' · '+w.food[i]+' stores'
    const take=(id,title,hint,fn,disabled='')=>add(id+i,title,{group,hours:0,hint,disabled},()=>{
      w.history.push(snapshot(w));w.used[i]=title;fn()
      c.log(sites[i]+' · '+title+'. At close · '+values(report(w))+'.')
    })
    if(!w.used.some(label=>label.startsWith('Gather')))take('cutmeal','Gather at '+sites[i]+' · +4','Use the shared scythe for the week.',()=>{w.food[i]+=4})
    const size=Math.min(limit,w.food[i]),gain=size+Number(size>0&&w.built[0])
    for(const j of [0,1,2])if(j!==i)take('givefeed'+j,sites[i]+' → '+sites[j]+' · '+size+' for '+gain,'Move stores this week. The receiving crew can still work.',()=>{
      w.food[i]-=size;w.food[j]+=gain
    },size?'':'No stores.')
    if(!w.built[i])take('workshop',projects[i][0],'Spend one feed. '+projects[i][1],()=>{
      w.food[i]--;w.built[i]=true;c.log(projects[i][2])
    },w.food[i]?'':'Need one store.')
  }
  if(w.aid>0)for(const i of [0,1,2])add('relief'+i,'Send relief to '+sites[i],{hours:0,group:'Neighbours',hint:'Spend one relief for two feed. No crew.'},()=>{
    w.history.push(snapshot(w));w.aid--;w.food[i]+=2;c.log('A sledge arrives from the other valley with two sacks sewn together.')
  })
  if(!w.given)for(const i of [0,1,2])add('donate'+i,'Send hay to '+sites[i],{cost:{ranchHay:1},hours:0,group:'Yard stores',hint:'One delivery a week. Gives 2 feed. Spending hay locks earlier orders this week.'},()=>{
    w.history=[];w.given=true;w.food[i]+=2;c.log('The hay smells of last summer. For a moment everybody is back there.')
  })
  if(w.history.length)add('scratch','Undo a table order',{hours:0,group:'Table'},()=>{
    Object.assign(w,w.history.pop());c.log('You move the shells back.')
  })
  const v=report(w),lost=v.reduce((n,x)=>n+Math.max(0,-x),0)
  add('endweek','End week '+(w.round+1)+(lost?' · borrow '+lost:' · no loan'),{group:'Table',hint:(3-touched(w))+' crews will rest. '+(lost?'No winter prize with loans.':'Keep all unused stores.')},()=>{
    w.debt+=lost;w.food=v.map(x=>Math.max(x,0));w.round++;w.history=[];w.used=['','',''];w.given=false;w.limit=0
    if(closed(w))finish(c,w)
    else c.log((lost?'The dealer lends '+lost+' feed. ':'')+event(w)[2])
  })
  add('weeks',w.forecast?'Fold the almanac':'Read every forecast',{group:'Table',hours:0},()=>{w.forecast=!w.forecast})
  add('weekhelp',w.help?'Close the winter rules':'Read the winter rules',{group:'Table',hours:0},()=>{w.help=!w.help})
  add('winterend','Pack up this winter',{group:'Table',hours:0,hint:'Abandon the attempt. Gifts of hay stay with the village.'},()=>{
    c.f.winter=null;c.log('Marn stacks the unused shells along the sill.')
  })
}
function services(c,add){
  const f=c.f,a=chosen(f)
  if(f.ward>=0){
    const j=f.ward
    if(a&&a.learn[j])['Muscle','Yield','Nerve','Foot'].forEach((name,k)=>{
      if(j===k)return
      add('shoe'+k,'Refit for '+name,{group:'Cobbler',hint:'Move the chosen lesson to '+name+'. Does not change inherited ability.'},()=>{
        a.learn[j]--;a.learn[k]++;f.ward=-1;f.wardDay=c.day
        c.log('The cobbler takes a little off the heels and walks '+a.name+' twice about the table. “Good. I’ll make a pair for the other end.”')
      })
    })
    add('noshoe','Leave the lesson alone',{hours:0},()=>{f.ward=-1})
    return
  }
  if(f.promises[0]&&a&&ready(a)&&f.wardDay!==c.day){
    a.learn.forEach((x,j)=>{
      if(x)add('refit'+j,'Refit '+a.name+' · '+['Muscle','Yield','Nerve','Foot'][j],{group:'Cobbler',hours:0,hint:'Reassign a trained lesson once a day.'},()=>{f.ward=j})
    })
  }
  if(f.promises[1]&&f.wellDay!==c.day)add('irrigate','Open the warm sluice',{group:'Winter services',hint:'Return all pastures to moisture three and add two grass to each. Once a day.'},()=>{
    f.wellDay=c.day
    for(const [i,p] of f.fields.entries()){
      p.wet=3;p.grass=Math.min(cap(p,i),p.grass+2)
    }
    c.log('A low white fog settles over the bottom field. The warm ditch fills with sparrows, bathing.')
  })
  if(f.promises[2]&&f.sickDay!==c.day)add('shelterherd','Send for the ridge women',{group:'Winter services',hint:'One herd visit a day. Clear ailments and improve condition by one.'},()=>{
    f.sickDay=c.day;for(const x of f.herd){x.ail='';x.shape=Math.min(6,x.shape+1)}
    c.log('Each woman has a pennyworth of oil and a bit of a blanket. They have nearly a thousand years of practice between them.')
  })
  if(!f.farmer&&c.done('ranch:winter'))for(const [i,k] of ['peatface','runner','white'].entries()){
    if(!f.promises[i])continue
    const b=breeds[k],goods=b.goods.map(x=>c.item('ranch'+x).name).join(', ')
    add('winterstock'+i,'Accept '+b.name+' · '+b.kind,{group:'One animal in return',hint:fields[b.land]+' · '+b.ration+' feed a night · '+goods+'. Choose only one. Other shops open other choices.',disabled:room(f)?'':'No spare stall.'},()=>{
      f.farmer=true;c.move('ranchYard');adopt(c,k)
      c.log('The animal comes in with her own little bag of feed. One of the children has tucked in a small letter asking you to write.')
    })
  }
}
export function winter(c,add){
  const f=c.f,w=f.winter
  if(w)return round(c,add,w)
  if(f.ward<0){
    add('winter','Sit for the first winter',{group:'Six weeks',hours:0,hint:'No fee. Meet each village’s needs without loans. Seven coin.'},()=>begin(c,false))
    if(c.done('ranch:winter'))add('deepwinter','Sit for deep winter',{group:'Six weeks',hours:0,hint:'Shuffled weather and one more mouth a week. Sixteen coin.'},()=>begin(c,true))
  }
  services(c,add)
}

