// Specialties change the actual choices in other stories. A prepaid warrant
// substitutes one common material in the NEXT eligible, timed action. Keep
// personal, quest and sellable investment goods out of the substitution list.
// Additional standing benefits in words, logic and loop use the public marks.
import {courses,ids,count,licensed,attrs,holdings,rate,menu,title,chairs} from './common.mjs'
import {start} from './exercises.mjs'

const vouchers={
  survey:['wood','rope'],law:['ink','cloth'],ward:['herb','bread'],
  tide:['salt','fish'],assay:['ore','iron'],star:['oil','ink']
}
const proof=c=>c.at==='stHall'||c.at==='stForge'
const skilled=(c,d)=>c.rank(d.skill)>=4||c.trait(d.sign)>=2
export function fieldHere(c){
  return ids.flatMap(k=>courses[k].evidence.filter(([id])=>id===c.at).map(([id,label,text])=>({id,label,text,k})))
}
export const summary=(c,k)=>{
  const f=c.f,d=courses[k]
  const seat=f.major===k?' · principal':f.minor===k?' · second':''
  if(licensed(f,k))return d.name+' · licensed'+seat
  const sources=rate(c,k)
  return d.name+' · '+(sources>=2?'ready · '+sources+' sources':sources+'/2 sources')
}
export const sourceLine=(c,k)=>{
  const d=courses[k]
  return d.evidence.map(([place])=>(c.f.records[k+place]?'✓ ':'')+c.place(place).name).join(', ')
}
export const permit=c=>c.f.ticket?'One '+c.item(c.f.ticket).name.toLowerCase()+' under warrant.':''
export const subjects=(c,k)=>{
  const d=courses[k],f=c.f,things=holdings(c,k)
  const proof=[...d.deed.filter(id=>c.done(id)).map(id=>c.state.marks[id].title),...things.map(id=>c.item(id).name)]
  return [
    summary(c,k)+' · '+d.teacher,
    d.story,d.citation,
    'Practical · '+d.work+'. '+d.grant,
    'Sources · '+sourceLine(c,k)+'. Visit any two. A qualifying object or deed can replace one.',
    'Credit · '+(proof.length?'One source accepted · '+proof.join(' · '):d.precedent),
    'Principal · '+attrs(chairs(k))+'   Second · '+attrs(chairs(k,true)),
    'Workshop · '+c.item(d.material).name+'   Licence gift · '+c.item(d.tool).name
  ].join('\n\n')
}
export function fieldView(c){
  const f=c.f
  return [
    'Field book · '+c.place(c.at).name,
    f.major?'Principal · '+title(f.major)+'   '+attrs(chairs(f.major)):'The two nearest pieces of evidence are often enough. Look under a discipline for its list of sites.',
    f.minor?'Second · '+title(f.minor)+'   '+attrs(chairs(f.minor,true)):'',
    fieldHere(c).map(({k})=>summary(c,k)+' · '+(f.records[k+c.at]?'recorded':'uncopied source')).join('\n'),
    permit(c),
    f.taken?'Next destination · '+c.place(f.taken).name:'',
    'Collegiate work is excluded from the triggering of personal inscriptions.'
  ].filter(Boolean).join('\n\n')
}
export function read(c,show){
  const f=c.f
  for(const k of ids)show('open'+k,summary(c,k),courses[k].grant+' '+sourceLine(c,k)+'.',()=>{
    f.k=k;f.page='course';c.log(courses[k].school+'. '+courses[k].citation)
  },'','Disciplines')
}
export function qualify(c,k){
  const f=c.f,d=courses[k]
  f.degrees[k]=true
  if(!f.major)f.major=k
  c.xp('lore',3);c.xp(d.skill,2);c.mark(k,d.title)
  c.give(d.tool);c.give(d.material,2);c.give('stAmber',2);c.give('stSilver')
  c.log(d.degree+' The court gives you the '+c.item(d.tool).name.toLowerCase()+', two lots of '+c.item(d.material).name.toLowerCase()+', two amber reserves and charter silver.'+(f.major===k?' This is your principal discipline.':''))
  if(count(f.degrees)===2)c.log('You may now assume a double form at the Engravers’ Court. Read both terms first.')
  if(count(f.degrees)===6){c.mark('college','Qualified in all six disciplines');c.give('stRule');c.log('The porters admit you to every bench. Your rule bears six different touches of the punch.')}
}
export function subject(c,add){
  const f=c.f,k=f.k,d=courses[k],show=menu(add,'Discipline')
  if(!f.degrees[k]){
    const saved=f.practice?.k===k
    const block=rate(c,k)<2?'Record two sources, or one and a recognised deed or object.':!proof(c)?'Sit the examination at the college or its Engravers’ Court.':''
    show('sit',saved?'Return to the practical':d.work,saved?'Continue from the last entry.':f.practice?'This replaces the unfinished '+title(f.practice.k)+' slate.':'Free retries. Your last slate is saved.',()=>{
      if(saved)f.page='case'
      else start(f,k)
      c.log(d.start)
    },block)
  }else{
    if(f.major!==k)show('major','Make principal · '+d.name,attrs(chairs(k))+' This replaces your previous principal and allows local methods.',()=>{
      if(k===f.minor) f.minor=f.major
      f.major=k;c.log('Your instrument now carries the stamp of '+d.school+'.')
    },!proof(c)&&!c.wears('stRule')?'Change at college or wear an engraver’s rule.':'')
    if(f.minor!==k&&f.major!==k)show('minor','Take second chair · '+d.name,attrs(chairs(k,true))+' Opens the same methods with less power.',()=>{
      f.minor=k;c.log('The clerk leaves a second copy of your instructions at the gate.')
    },c.baseRank('lore')<4&&count(f.degrees)<3?'Learn Lore 4 or qualify in three arts.':!proof(c)&&!c.wears('stRule')?'Change at college or wear an engraver’s rule.':'')
    if(f.minor===k)show('resign','Resign the second chair','Keep the licence and instrument.',()=>{
      f.minor='';c.log('Your name is left on the list of graduates.')
    })
    if(!c.has(d.tool)&&proof(c))add('replacement','Obtain a replacement instrument',{group:'Discipline',cost:{[d.material]:2,coin:4}},()=>{
      c.give(d.tool);c.log('The armourer checks the number on the old bill of sale.')
    })
  }
  for(const [place,label,text] of d.evidence)if(f.records[k+place])show('entry'+place,'Read · '+c.place(place).name,label,()=>c.log(text),'','Register')
  record(c,add,k)
}
export function record(c,add,only=''){
  const f=c.f
  for(const {id,label,text,k} of fieldHere(c)){
    if(only&&only!==k)continue
    const d=courses[k],key=k+id
    if(!f.records[key]){
      add('note'+k,label,{group:'Fieldwork',hours:skilled(c,d)?1:2,hint:'One '+d.name+' source and two '+c.item(d.material).name.toLowerCase()+'. '+d.skill+' 4 or '+d.sign+' 2 saves an hour.'},()=>{
        f.records[key]=true;c.give(d.material,2);c.xp('lore',2);c.xp(d.skill);c.log(text+' You enter the finding under '+d.name+'.')
      })
    }else{
      const n=1+Number(skilled(c,d))+Number(c.wears(d.tool))
      add('sample'+k,'Renew '+c.item(d.material).name.toLowerCase(),{group:'Fieldwork',hours:2,hint:'Take '+n+'. Wear the licence instrument for one extra.'},()=>{
        c.give(d.material,n);c.log('A fresh sample from '+c.place(id).name+'. You sign for '+n+' measures.')
      })
    }
  }
}
const stamp='Verified College warrant'
export function modify(c){
  const item=c.f.ticket
  if(!item)return
  return a=>{
    if(!a.hours||!a.cost[item]||a.id.startsWith('study:')||a.id.startsWith('sell:')||a.id.startsWith('buy:')) return
    if(--a.cost[item]===0)delete a.cost[item]
    a.hint=[a.hint,stamp+' supplies one '+c.item(item).name.toLowerCase()+'.'].filter(Boolean).join(' ')
  }
}
export function discharge(c,a){
  const f=c.f
  if(f.ticket&&a.hint?.includes(stamp)){
    c.log('The clerk cancels the warrant for '+c.item(f.ticket).name.toLowerCase()+'.')
    f.ticket=''
  }
}
export function warrants(c,add){
  const f=c.f
  if(f.ticket){
    menu(add,'Warrants')('cancelTicket','Cancel the unspent warrant','Recover the charge and keep the material cost of future actions unchanged.',()=>{
      if(f.paidWith)c.give(f.paidWith)
      f.ticket='';f.paidWith='';c.log('You strike the entry before it can be collected.')
    })
    return
  }
  const permitted=[f.major,f.minor].filter(Boolean)
  for(const k of permitted){
    const d=courses[k],fee=c.has('stSheet')?'stSheet':d.material
    for(const item of vouchers[k]){
      add('ticket'+k+item,'Claim one '+c.item(item).name.toLowerCase(),{group:d.name,hours:0,cost:{[fee]:1},hint:'The next timed action with this listed cost uses one less. Excludes college business and buying or selling. Cancel before use for a refund.'},()=>{
        f.ticket=item;f.paidWith=fee;c.log('This warrant pays for the next eligible use of '+c.item(item).name.toLowerCase()+'. Check the hint before going ahead.')
      })
    }
  }
}
const sites={
  survey:{places:['mine','pass','high','steppe','glass','red','woods','ruin'],
    job:'Mark the site of a roadside quarry',pay:{ore:3,wood:1},text:'The man carrying the red flags takes the line down to the stream. By the time you have done the measuring they have barred out a cartload of good stone.'},
  law:{places:['market','green','inn','free','court','spire','ink','vine','veil','brass'],
    job:'Serve as a counter-clerk',pay:{coin:5,stSheet:1},text:'Half the day passes hearing one deposition. The notary pays you for the copy and adds a signed leave of passage.'},
  ward:{places:['inn','green','still','orchard','woods','free','frost','vine','fell','mine'],
    job:'Prepare a relief parcel',pay:{bread:2,herb:2},text:'The householders send over a bowl of greens and a loaf apiece. You tie your share up in the old cotton.'},
  tide:{places:['quay','coast','rim','jade','fen','under','ink','bone','still'],
    job:'Take a tide mark for the river watch',pay:{salt:2,fish:2},text:'Cam taught his pupils to check the mark twice by touch. The first scratch you find is a hand above the true one.'},
  assay:{places:['mine','brass','red','bone','pass','ruin','clock','spire'],
    job:'Recover metal from the slag bank',pay:{ore:1,iron:1},text:'You break the old heads over a bed of sand. Small hard beads settle in the groove of the tray.'},
  star:{places:['sky','clock','high','sun','frost','veil','ink','ruin'],
    job:'Regulate the public clock',pay:{ink:1,oil:1,coin:2},text:'At the foot of the tower a woman takes down the change of time on a slate. One of her boys has been paid a day short.'}
}
function paths(c,add,k){
  const f=c.f,d=courses[k]
  if(!d.travel.includes(c.at))return
  const night=c.time>=18||c.time<6
  for(const dest of d.travel)if(c.at!==dest&&c.state.seen[dest]){
    const cost=k==='star'&&night&&c.wears(d.tool)?{}:{[d.material]:1}
    add('passage'+k+dest,'Transfer to '+c.place(dest).name,{hours:1,group:d.school,
      hint:'A surveyed route to a known station. '+(k==='star'?'Wearing eclipse glass waives the fare after dark.':'') ,cost},()=>{
      c.move(dest);c.log('The movement order bears the mark of '+d.teacher+'. You sign once at departure and once at '+c.place(dest).name+'.')
    })
  }
}
export function practice(c,add){
  const f=c.f
  for(const k of [f.major,f.minor].filter(Boolean)){
    const d=courses[k],site=sites[k]
    if(site.places.includes(c.at)){
      add('field'+k,site.job,{group:'Practice',hours:c.wears(d.tool)?2:3,hint:Object.entries(site.pay).map(([key,n])=>n+' × '+c.item(key).name).join(', ')+'. Also earns a reagent. The licence instrument saves one hour.'},()=>{
        for(const [key,n] of Object.entries(site.pay))c.give(key,n)
        c.give(d.material);c.xp(d.skill,2);f.work[k]=(f.work[k]||0)+1
        c.log(site.text)
      })
    }
    paths(c,add,k)
    if(k==='ward'&&c.hp<c.maxHp)add('shelter','Set a shelter against the weather',{hours:1,group:'Practice',cost:{stLinen:1},hint:'Restore '+(6+c.rank('heart'))+' health. Time still passes.'},()=>{
      c.heal(6+c.rank('heart'));c.log('You close the makeshift door with a broken stick. For an hour there is nobody else to answer.')
    })
  }
}
export function fieldSummary(c){
  const f=c.f
  return [f.major,f.minor].filter(Boolean).map(k=>{
    const h=sites[k],d=courses[k]
    return title(k)+' · '+(f.work[k]||0)+' paid shifts\n'+h.job+' at '+h.places.map(x=>c.place(x).name).join(', ')+'.\nTransfer between visited stations · '+d.travel.map(x=>c.place(x).name).join(', ')+'.'
  }).join('\n\n')
}
export function supplies(c,add){
  const f=c.f
  const button=menu(add,'Tools')
  if(!c.has('stRule')&&count(f.degrees))add('rule','Make a travelling engraver’s rule',{group:'Equipment',cost:{iron:1,wood:1},hours:2,hint:'Wear to inscribe gear, change chairs and open the moulds away from college.'},()=>{
    c.give('stRule');c.xp('craft',2);c.log('The apprentice cuts three windows in the brass. You file a shallow V at each end to hold a length of wire.')
  })
  if(!proof(c)&&!c.wears('stRule'))return
  add('amber','Prepare two reserves of amber',{group:'Materials',cost:{oil:1,salt:1},hours:2,hint:'Used for personal inscriptions and their reserves.'},()=>{
    c.give('stAmber',2);c.xp('craft');c.log('The resin has set by the time you lift the paper off.')
  })
  add('silver','Beat out charter silver',{group:'Materials',cost:c.rank('craft')>=4||c.trait('fire')>=2?{iron:1,coin:2}:{iron:1,coin:4},hours:2,hint:'For a second setting or a transformation. Craft 4 or fire 2 saves two coin.'},()=>{
    c.give('stSilver');c.xp('craft');c.log('A slip as thin as vellum. You test it for cracks over a lamp.')
  })
  for(const k of ids){
    const d=courses[k],tagged=c.tagged(d.tag)
    const owned=holdings(c,k)
    const object=owned[0]||tagged[0]
    if(!object||!f.degrees[k])continue
    const bonus=owned.length>0
    button('compare'+k,'Compare '+c.item(object).name,'Keep the object. Draw '+(bonus?'three':'one')+' measures of '+c.item(d.material).name.toLowerCase()+' against a specimen of '+d.tag+'. Once per discipline each day.',()=>{
      f.sampleDay[k]=c.day;c.give(d.material,bonus?3:1)
      c.log('The specimen agrees in every particular save one. '+d.teacher+' issues a new standard for comparison.')
    },f.sampleDay[k]===c.day?'Come back on another day.':'','Specimens')
  }
}
