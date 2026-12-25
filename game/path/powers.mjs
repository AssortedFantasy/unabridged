import {trades} from './trades.mjs'
const water=['quay','coast','fen','under','still','jade','rim','ink','bone']
const town=['inn','green','market','quay','vine','free','court','still','steppe','sun','spire','brass','red','rim','ink','jade']
const signs=['blade','heart','wild','guile','craft','lore']
const recipe=['wood','ore','herb','fish','salt','bread','rope','cloth','ink','oil']
const actual=k=>k&&!k.startsWith('path:')&&!k.startsWith('wear:')&&!k.startsWith('remove:')
function local(c){
  if(water.includes(c.at))return ['fish','rope','salt']
  if(town.includes(c.at))return ['bread','cloth','ink']
  return ['wood','ore','herb']
}
export function activate(c,add,job,r){
  const f=c.f,{act,hint,prose}=trades[job]
  const inTown=town.includes(c.at)
  const blocked=job==='salt'&&f.packet
  const tired=c.hour<f.due
  const disabled=blocked?'Deliver your parcel first.':tired?'Available in '+(f.due-c.hour)+'h.':
    job==='edge'&&f.contract?'Work off the current advance or buy out the contract.':
    job==='waste'&&!f.salvage.length?'Spend common supplies on a task first.':
    job==='hand'&&c.hp===c.maxHp?'You are uninjured.':
    job==='house'&&f.invites.includes(c.at)?'Return after a new deed.':
    (['house','palm','salt'].includes(job)&&!inTown)?'Try a settlement such as the green.':
    job==='oath'&&f.promise?'Keep your promise first.':
    job==='ford'&&!water.includes(c.at)?'Try Orr Ferry or another landing.':''
  const cost=job==='bear'?{bread:2}:job==='hand'?{herb:1}:{}
  const desc=hint+(job==='waste'?' Salvaged: '+(f.salvage.map(k=>c.item(k).name).join(', ')||'nothing yet')+'.':'')
  if(job==='oath'&&!disabled){
    for(const k of signs)add('swear'+k,'Pledge to '+k,{cost,hint,hours:0},()=>{
      f.promise=k;f.due=c.hour+12;c.log(prose)
    })
    return
  }
  add('use',act,{cost,disabled,hint:desc,hours:0},()=>{
    f.due=c.hour+12; c.log(prose)
    switch(job){
      case 'ward':f.charge=6;break
      case 'wolf':f.charge=4;break
      case 'edge':c.give('coin',15);f.contract=12;f.balance=15;break
      case 'folio':f.charge=4;break
      case 'oracle':{
        const field=local(c), rare=['gem','iron','ink','oil']
        const k=c.time%4?field[c.time%3]:rare[Math.floor(c.time/4)%4]
        c.give(k,c.time===6||c.time===18?4:2)
        c.log('You find '+c.item(k).name.toLowerCase()+' where there should have been nothing.')
        break
      }
      case 'glass':f.charge=5;break
      case 'waste':for(const k of f.salvage.splice(0,r>=9?10:5))c.give(k);break
      case 'join':c.give('wood',2);c.give('rope');break
      case 'clock':f.charge=r>=6?4:3;break
      case 'palm':{
        const count=f.thefts[c.at]||0
        if(count>=(r>=6?2:1)){
          c.hurt(7);c.log('Somebody in this crowd has seen the trick. The man with the cudgel was waiting for a sign.')
        }else{
          c.give('coin',r>=9?20:7)
          if(r>=9&&!c.rand(3))c.give('gem')
        }
        f.thefts[c.at]=count+1;break
      }
      case 'barter':f.charge=3;break
      case 'salt':f.packet={from:c.at,places:[],day:c.day};break
      case 'field':{
        c.give('bread');c.give('herb'); c.give('pathSeed',2)
        c.give(c.pick(local(c)))
        break
      }
      case 'bear':f.charge=9;break
      case 'ford':for(const k of ['fish','fish','rope',c.pick(['oil','ink','iron','gem','cloth'])])c.give(k);break
      case 'hand':c.heal(c.maxHp);f.bandage+=3;if(r>=6)f.guard=c.hour+24;break
      case 'house':f.invites.push(c.at);c.heal(c.maxHp);c.give(c.pick(local(c)),3)
        if(r>=6)f.charge=2
        if(r>=9)c.give('coin',9)
    }
  })
  if(job==='salt'&&f.packet&&inTown&&f.packet.from!==c.at&&f.packet.places.length){
    const n=6+3*Math.min(12,f.packet.places.length)+(r>=6&&f.packet.day<c.day?8:0)
    add('drop','Deliver for '+n+' coin',{hint:'Longer routes pay up to twelve distinct stops.',hours:0},()=>{
      c.give('coin',n);if(r>=9)c.give('gem');f.packet=null
      c.log('The package changes hands at a doorway. A moment later, from behind the locked door, you hear an infant crying.')
    })
  }
}
export function modify(c){
  const f=c.f,k=f.job
  if(!k)return
  const r=c.baseRank(trades[k].skill)
  return a=>{
    if(!actual(a.id))return
    function alter(s){a.hint=(a.hint?a.hint+' ':'')+s;a.trained=k}
    if(f.charge){
      if(k==='wolf'&&a.id.startsWith('go:')&&a.hours){a.hours=0;alter('Ride hard.')}
      if(k==='barter'&&a.cost.coin>=3){
        a.cost.coin=Math.max(1,a.cost.coin-(r>=9?4:2));alter('Factor’s terms.')
      }
      if(k==='clock'&&a.hours>=2&&a.id!=='rest'){a.hours--;alter('Spare hour.')}
    }
    if((k==='join'||k==='glass')&&r>=6) {
      const wood=a.cost.wood||a.cost.rope
      if(k==='join'&&wood){
        for(const t of ['wood','rope'])if(a.cost[t]>1)a.cost[t]--
        if(r>=9&&a.hours>1)a.hours=Math.ceil(a.hours/2)
      }
      if(k==='glass'&&r>=9&&a.cost.gem&&a.hours>1)a.hours=Math.max(1,a.hours-4)
    }
    if(k==='bear'&&r>=6&&a.id==='rest')a.hours=r>=9?4:6
    if(k==='ford'&&r>=9&&a.id.startsWith('go:')&&water.includes(c.at))a.hours=0
  }
}
export function after(c,a,prev){
  const f=c.f,job=f.job
  if(!job)return
  const r=c.baseRank(trades[job].skill),first=!prev.seen[c.at],road=a.id.startsWith('go:')
  const mastery=()=>{
    if(c.baseRank(trades[job].skill)>=9&&c.mark('master','Master of a calling'))
      c.log('You are a master of your calling. '+trades[job].nine)
  }
  mastery()
  const deed=Object.keys(c.state.marks).length>Object.keys(prev.marks).length
  if(!actual(a.id)&&!deed)return
  const pay=(n)=>{c.give('coin',n)}
  if(deed){
    f.thefts={};f.invites=[]
    if(job==='edge'&&r>=9)c.give('gem')
    if(job==='folio'&&r>=9){c.give('pathPaper',3);c.give('ink',2)}
    if(job==='oracle'&&r>=9)f.due=0
    if(job==='clock'&&r>=9)f.charge+=3
    if(job==='barter'&&r>=6)f.charge++
    if(f.promise){
      c.log('You have kept the promise you made. Your training in '+f.promise+' bears fruit.')
      c.xp(f.promise,10)
      mastery()
      if(job==='oath'&&r>=6)pay(10)
      if(job==='oath'&&r>=9)c.give('pathOath'+f.promise)
      f.promise=''
    }
  }
  if(a.trained===job&&f.charge>0) f.charge--
  if(f.packet&&road&&!f.packet.places.includes(c.at))f.packet.places.push(c.at)
  if(job==='wolf'&&first&&r>=6) {
    if(++f.newPlaces%3===0)pay(2)
    if(r>=9)f.charge=Math.min(6,f.charge+1)
  }
  if(job==='ward'){
    if(c.hp<prev.hp&&r>=6)f.bandage++
    if(r>=9&&c.hp<=0&&f.saved!==c.day){
      c.heal(5);f.saved=c.day
      c.log('A buckle gives. A shield turns half an inch. The blade just misses the artery.')
    }
  }
  if(c.hp>0&&a.hours&&f.charge&&['bear','ward'].includes(job)){
    f.charge--; c.heal(job==='bear'?3:2)
  }
  if(job==='bear'&&r>=9&&a.id==='rest')f.charge+=2
  if(f.contract&&c.count('coin')>(prev.bag.coin||0)&&a.hours){
    const n=Math.min(f.balance,c.count('coin')-(prev.bag.coin||0))
    c.take('coin',n);f.contract=Math.max(0,f.contract-a.hours)
    f.balance-=n
    if(!f.balance)f.contract=0
    c.log('The company collects '+n+' coin. '+(f.contract?f.contract+' hours or '+f.balance+' coin left on the contract.':'Your contract is paid off.'))
  }
  if(job==='edge'&&r>=6&&c.hp<prev.hp&&f.paid!==c.day){f.paid=c.day;pay(6);c.log('The company pays 6 coin for the injury.')}
  if(job==='oracle'&&first&&r>=6)c.give(c.pick(local(c)))
  if(job==='glass'&&r>=6&&f.find!==c.day){
    const t=['iron','gem','salt'].find(k=>c.count(k)>(prev.bag[k]||0))
    if(t){f.find=c.day;c.give(t,c.count(t)-(prev.bag[t]||0))}
  }
  if(job==='ford'&&r>=6&&first&&water.includes(c.at))pay(6)
  if(job==='field'&&r>=6&&road&&++f.roads%5===0){
    const k=c.pick(local(c));c.give(k,r>=9&&c.items[k].tags.includes('food')?2:1)
    c.log('Roadside gleanings. You find '+c.item(k).name.toLowerCase()+'.')
  }
  if(job==='waste')for(const k of Object.keys(a.cost)){
    if(f.salvage.length>=10||f.salvage.includes(k))continue
    if(recipe.includes(k)||(r>=6&&c.items[k].tags.includes('material')&&c.items[k].value<=5)||(r>=9&&['gem','iron'].includes(k)))f.salvage.push(k)
  }
  const targets=job==='folio'?['ink']:job==='glass'?['salt','oil','ore']:job==='house'?['fish','bread']:[]
  if(f.charge&&targets.some(x=>a.cost[x])){
    for(const k of targets)if(a.cost[k])c.give(k,a.cost[k])
    f.charge--
    if(job==='folio'&&r>=6){
      for(const k of Object.keys(c.state.bag))if(!prev.bag[k]&&c.items[k]?.tags.includes('material'))c.give(k)
    }
  }
}
