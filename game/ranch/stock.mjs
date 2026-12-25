import {first as welcome,friend} from './person.mjs'
import {shortcut,yieldAt} from './round.mjs'
import {breeds,capacity,occupied,stock,room,traits,fields,statNames,fmt,describe,chosen,busy,rank,ready,clamp,go,page,tagged} from './base.mjs'

export const starters=['red','tinder','hill','bell','apple','snow','grey']
const settling=a=>a.paid&&!a.days
export const band=a=>a.young?'young · '+a.young+' nights':a.ail||a.shape<2?'needs care':a.preg?'due in '+a.preg.days+' fed nights':settling(a)?'settling · needs a fed night':a.bag?'ready':'resting'
export const terms='First collection and full sale price after one fed night. Earlier returns cost 1 coin.'
export function brief(a){
  return a.name+' · '+breeds[a.breed].name+' · '+fields[a.land]+' · '+band(a)
}
export const rooms=f=>occupied(f)+'/'+capacity(f)+' stalls, counting expected young.'
export function animalScene(c){
  const f=c.f,a=chosen(f)
  if(!a)return rooms(f)
  const b=breeds[a.breed]
  const facts=[brief(a),b.text,fmt(a)+'. Condition '+a.shape+'/6, trust '+a.trust+'/6. '+a.bag+' collections. '+(a.dam?'Out of '+a.dam+', second line '+a.other+'. ':'')+'Generation '+a.gen+'. '+(a.blue?'Show winner. ':'')+(a.id===f.use?'On halter · ':'Halter potential · ')+describe(a)]
  if(f.tab==='stud')facts.push('Borrow a sire from any line you’ve registered. Choose one inherited strength. Other traits take either parent’s natural value. '+(rank(c,'lore','focus')>=6?'At Lore + Focus 6 the chosen trait gains a point.':'At Lore + Focus 6 improve the chosen trait.'))
  if(f.tab==='school')facts.push('Three lessons per animal. A lesson adds one point above inherited stock. Trust 3 for a second, 5 for a third.')
  return facts.join('\n\n')
}
export function roster(c,add){
  const f=c.f
  shortcut(c,add)
  f.herd.forEach((a,i)=>add('see'+a.id,a.name+' · '+breeds[a.breed].name,{group:i<8?'Near byre':'Far byre',hours:0,hint:fields[a.land]+' · '+band(a)+' · '+a.bag+' collections · '+(f.use===a.id?'Assigned. ':'')+fmt(a)},()=>{
    f.pick=a.id;go(c,'animal',breeds[a.breed].text)
  }))
  page(c,add,'stock','Sales and stall space','Buy a foundation animal or expand.')
}
export function adopt(c,key,{first=false,paid=0}={}){
  const f=c.f,a=stock(f,key,paid?{paid,bag:0}:{})
  if(!f.lines.includes(key))f.lines.push(key)
  f.pick=a.id
  go(c,'animal',(first?welcome(c,a)+'\n\n':'')+a.name+' comes to you with a note of her feeding habits. '+breeds[key].text)
}
export function own(c,add,start=false){
  const f=c.f
  for(const k of starters){
    const b=breeds[k]
    add('buy'+k,b.name,{hours:start?0:1,group:start?'First share':'Yard sale',cost:start?{}:{coin:b.price},hint:fields[b.land]+' · '+b.goods.map(x=>c.item('ranch'+x).name).join(', ')+'. '+b.text+(start?'':' '+terms),disabled:room(f)?'':'Expand or sell a head first.'},()=>{
      if(start){f.started=true;c.give('ranchHay',3);c.mark('yard','Took a share in Cross Sticks')}
      adopt(c,k,{first:start,paid:start?0:b.price})
    })
  }
  if(start)return
  if(!f.loft)add('loft','Board the hayloft',{group:'Stalls',cost:{wood:3,rope:1},hours:rank(c,'craft','might')>=4?2:4,hint:'Four more stalls and full hay in rain.'},()=>{
    f.loft=true;c.xp('craft',2);c.log('Marn takes out the one good board you couldn’t find a place for and puts it across the joists so she can go up and watch the hens laying.')
  })
  if(!f.byre)add('byre','Build the far byre',{group:'Stalls',cost:{wood:5,iron:1},hours:rank(c,'craft','might')>=6?2:6,hint:'Six more stalls.'},()=>{
    f.byre=true;c.xp('craft',3);c.log('The mason shows you where to set the feed trough so a horn can never wedge the door shut from inside. There’s a scar from his ear down to his chin.')
  })
  add('book','Read the stud book',{hours:0,group:'Stalls',hint:f.lines.length+' of '+Object.keys(breeds).length+' breeds registered.'},()=>{
    c.log(Object.entries(breeds).map(([k,b])=>b.name+' · '+(f.lines.includes(k)?'registered':k==='mule'?'horse × donkey':c.place(b.place).name)+' · '+b.stats.join('/')).join('\n'))
  })
  if(c.done('angle:flock')&&!f.lamb)add('lamb','Take Old Rose’s lamb',{group:'Stalls',disabled:room(f)?'':'No stall',hint:'A Forktail from the Hanging Pastures.'},()=>{
    f.lamb=true;adopt(c,'fork');chosen(f).name='Youngest Rose';c.log('She goes straight to the ladder and puts a hoof on the first rung.')
  })
}
function value(c,a){
  return Math.floor(breeds[a.breed].price*.6)+a.shape+Math.max(0,a.gen-1)*2+a.learn.reduce((m,n)=>m+n,0)*2+Number(a.blue)*11+Math.floor(rank(c,'guile','speech')/2)
}
export function retire(c,a){
  const f=c.f
  if(f.use===a.id){
    f.use=0
    if(c.has('ranchTally'))c.take('ranchTally')
  }
  f.pick=0;f.tab='herd'
  f.herd=f.herd.filter(x=>x.id!==a.id)
}
function end(c,add,a,b){
  const f=c.f,disabled=busy(f,a)?'Finish the contract first.':a.young||a.preg?'Wait for young to grow or be born.':''
  const early=settling(a),pay=early?a.paid-1:value(c,a)
  add('sell',(early?'Return ':'Sell ')+a.name+' · '+pay+' coin',{disabled,hint:early?terms:'Permanent. The family keeps a place in the stud book.'},()=>{
    retire(c,a);c.give('coin',pay)
    if(early){c.log('The dealer counts back the price less one coin for the pen. '+a.name+' knows the way back.');return}
    c.xp('guile')
    c.log(a.name+' stops at the turn in the path. The woman who bought her puts down the bucket. It’s a while before either moves. She knows enough for that.')
  })
  const cuts={ranchMeat:Math.max(1,Math.floor((traits(a)[0]+a.shape)/2)),ranchBone:1,ranchLiver:1}
  if(b.kind!=='bird')cuts.ranchHide=b.ration
  if(['rabbit','deer'].includes(b.kind)||b.goods.includes('Kemp'))cuts.ranchPelt=1
  if(b.kind==='bird')cuts.ranchGoose=2
  else cuts.ranchTallow=Math.ceil(b.ration/2)
  if(['cow','sheep','goat','deer'].includes(b.kind))cuts.ranchHorn=1
  add('cut','Send '+a.name+' to slaughter',{disabled:disabled||(early?'Wait for one fed night.':!c.has('knife')?'Bring a knife.':''),hint:'Permanent. '+Object.entries(cuts).map(([k,n])=>n+' '+c.item(k).name).join(', ')+'.',hours:c.rank('blade')>=3?1:3},()=>{
    retire(c,a);for(const [k,n] of Object.entries(cuts))c.give(k,n)
    c.xp('blade');c.log('You take '+a.name+' down before the others are brought out. The slaughterman brings back the empty halter, then comes twice with the cuts. You scrub down the bench while he makes his mark in the book.')
  })
  if(a.trust>=4)add('give','Settle '+a.name+' on a smallholder',{disabled,hint:'Permanent. Sponsor a family. Each gives one extra feed on yard work.'},()=>{
    retire(c,a);f.homes++;c.xp('heart',3)
    c.log('The first person to take the halter is about the height of the gate. He stands very still while '+a.name+' smells the top of his head. By the time his father comes in they’ve made an arrangement.')
    if(f.homes===3){c.mark('homes','Put three families back on the land');c.give('ranchPipes')}
  })
}
function lessons(c,add,a){
  const f=c.f,used=a.learn.reduce((x,y)=>x+y,0)
  const test=[
    ['Pull an even stone','might','The trick is to get it rocking. You put a shoulder to the other side of the load until the traces take it.'],
    ['Stand for the pail','focus','You tip the pail upside down and let her hear the sound before turning it over. The next time she leaves it upright.'],
    ['Walk by a rattling gate','speech','You take the latch off and carry it. By evening she’ll let you put it on her back.'],
    ['Pick a way over poles','speed','You spread the poles a hand at a time until her back feet follow exactly in the prints left by her front.']
  ]
  for(let j=0;j<4;j++){
    const [name,t,line]=test[j]
    add('teach'+j,name,{hours:rank(c,'heart',t)>=5?1:3,hint:'+1 '+statNames[j]+'.',disabled:used>=3?'All three lessons learned.':a.trust<used*2+1?'Build trust to '+(used*2+1):!ready(a)?'Check condition and age.':''},()=>{
      a.learn[j]++;c.xp('heart',2);c.log(line)
      if(used===2)c.mark('trained','Brought a working animal through three lessons')
    })
  }
}
function stud(c,add,a,b){
  const f=c.f
  const kin=k=>{
    const y=breeds[k]
    return b.kind===y.kind&&(b.kind!=='bird'||k===b.id)||b.kind==='horse'&&y.kind==='ass'||b.kind==='ass'&&y.kind==='horse'
  }
  statNames.forEach((k,j)=>{
    if(j!==f.bias)add('bias'+j,'Select '+k,{group:'Breed for',hours:0,hint:'Pass down the stronger parent’s natural '+k+'.'},()=>{
      f.bias=j;c.log('You copy the higher '+k+' figure into the first column.')
    })
  })
  const ownLine=rank(c,'lore','focus')>=6
  const options=Object.keys(breeds).filter(k=>kin(k)&&(f.lines.includes(k)||k===a.breed||c.state.bag.nomadStud&&['horse','ass'].includes(breeds[k].kind)))
  for(const k of options){
    const y=breeds[k],j=f.bias
    const base=b.kind===y.kind?[a.breed,k]:['mule']
    const n=2+Number(b.ration>=3)
    const high=Math.min(7,Math.max(a.stats[j],y.stats[j])+Number(ownLine))
    add('mate'+k,y.name+' sire',{group:'Borrow a sire',cost:c.done('nomad:stud')||c.rank('heart')>=5?{}:{coin:2},disabled:!room(f)?'Reserve a free stall.':a.preg?'Already expecting.':!ready(a)||a.shape<4?'Grow to condition 4.':busy(f,a)?'Finish the contract first.':'',
      hint:statNames[j]+' '+high+' · '+n+' full nights · '+(base[0]==='mule'?'mule':y.stats.join('/'))},()=>{
      const key=c.pick(base),stats=a.stats.map((v,i)=>i===j?high:c.pick([v,y.stats[i]]))
      if(key==='mule'){stats[2]=Math.max(stats[2],5);stats[0]=Math.max(stats[0],4)}
      a.preg={key,stats,days:n,second:y.name}
      if(!f.lines.includes(key))f.lines.push(key)
      c.xp('lore',2);go(c,'animal','You sign for the loan. The keeper counts back '+n+' full feeds on her fingers and saves a place for the young one.')
    })
  }
}
function collect(c,add,a,b){
  const {key,id,n}=yieldAt(c,a,a.care)
  add('take','Gather '+n+' '+c.item(id).name,{disabled:!ready(a)?'Needs adult stock in good condition.':!a.bag?'Feed on a booked watch first.':'',hint:'One collection. '+(b.goods.length>1?'Next comes '+c.item('ranch'+b.goods[(a.care+1)%b.goods.length]).name+'.':'')},()=>{
    a.bag--;a.care++;c.give(id,n);c.xp('wild')
    c.log(a.name+' · '+({
      Milk:'The first squirt rings out against the bottom of the pail. The rest falls quietly into the foam.',
      Cream:'You skim the milk with a shell. The bottom of it comes up streaked blue from the tin.',
      Kemp:'Little clean clouds come off in your fingers. You do the neck first while she’s still in a good temper.',
      Fleece:'Under a hand’s breadth of weathered wool the tip of the blade goes through soft gold. A long breath from the ewe when you lift the weight off.',
      Hair:'The long strands hang from the teeth of the comb. The short ones make their own arrangements with your coat.',
      Goose:'By the far gate a pile of dropped feathers is caught against the wire. They rattle in the bucket.',
      Egg:'She sits exactly where you need to put your hand. A little sidestep to let you through, then back to work.',
      Horn:'A piece of shed horn by the gate has picked up a little ring of chew marks. The mice will miss it.',
      Mush:'She stops with her head tipped. You get a hand into the ground before she can turn the whole patch upside down.'
    })[key])
  })
}
export function animal(c,add){
  const f=c.f,a=chosen(f)
  if(!a)return
  const b=breeds[a.breed]
  if(f.tab==='school')lessons(c,add,a)
  else if(f.tab==='stud')stud(c,add,a,b)
  else if(f.tab==='sell')end(c,add,a,b)
  else if(f.tab==='move'){
    fields.forEach((name,i)=>{
      if(i!==a.land)add('to'+i,name,{hours:rank(c,'heart','speech')>=4?0:1,hint:(i===b.land?'Home field. ':'')+f.fields[i].grass+' grass.'},()=>{
        a.land=i;go(c,'animal',a.name+' takes a long look at the fence and follows you in.')
      })
    })
  }else{
    collect(c,add,a,b)
    friend(c,add,a)
    if(a.ail){
      const remedy={thirst:'Carry two buckets up the bank','sore foot':'Wash and pack the hoof',fright:'Sit out the weather together'}[a.ail]
      const herb=c.has('ranchMedicine')?'ranchMedicine':tagged(c,'medicine herb','herb')
      add('treat',remedy,{hint:'Clear '+a.ail+' and gain 1 trust.',cost:a.ail==='sore foot'?{[herb]:1}:{},hours:rank(c,'lore','focus')>=4?1:3},()=>{
        a.ail='';a.trust=clamp(a.trust+1);a.shape=clamp(a.shape+2);c.xp('lore',2);c.log('When you stand up she follows you. You put the gate back on its hinge and wait to see that she is eating.')
      })
    }
    if(a.trust<6||a.shape<6)add('kind','Hand feed and brush',{cost:c.has('ranchHay')?{ranchHay:1}:{bread:1},hint:'+2 condition, +1 trust. Heart and speech 4 doubles trust.'},()=>{
      a.shape=clamp(a.shape+2);a.trust=clamp(a.trust+1+Number(rank(c,'heart','speech')>=4))
      c.xp('heart');c.log(a.name+' leans into the brush. You have to do the same amount on the other side before you’re allowed to stop.')
    })
    page(c,add,'school','Working lessons','Train muscle, yield, nerve or foot.')
    if(b.kind!=='mule')page(c,add,'stud','Stud book','Choose a sire and a trait to pass on.')
    page(c,add,'move','Move paddock','Favourite ground · '+fields[b.land]+'.')
    if(a.id!==f.use||!c.has('ranchTally'))add('halter','Assign the halter',{hours:0,disabled:ready(a)?'':'Needs care or growth.',hint:'Replace your travelling companion. Equip the Stock farm halter in Mount. '+describe(a)},()=>{
      f.use=a.id;if(!c.has('ranchTally'))c.give('ranchTally');c.log('You take a winding out of the nose band and fit it again. Wear the Stock farm halter to take '+a.name+' along.')
    })
    page(c,add,'ring','Show yard','Compete or train here. Selected animal enters.')
    page(c,add,'sell','Sale and retirement','See price, cuts and alternatives. No sale yet.','Contracts')
  }
  if(f.tab!=='animal')page(c,add,'animal','Return to '+a.name,'','Records')
  page(c,add,'herd','All stock','','Records')
}
