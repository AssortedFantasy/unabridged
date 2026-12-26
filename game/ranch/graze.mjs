import {weather} from '../weather/climate.mjs'
import {coverDawn,handBack} from './round.mjs'
import {breeds,fields,traits,draft,load,stock,clamp,tagged,rank,ready,go} from './base.mjs'

export const makeFields=()=>fields.map((_,i)=>({grass:[14,11,10,9][i],wet:[2,3,1,2][i],soil:2,fence:false,shelter:false,ditch:false,seed:false}))
export const cap=(p,i)=>[18,15,13,14][i]+p.soil+4*Number(p.seed)+(p.sky?2:0)
export const climate=(c,i,h=c.hour)=>weather(c,['green','fen','pass','woods'][i],h)
export const due=c=>(Math.floor(c.hour/24)+1)*24
const next=c=>climate(c,c.f.land,due(c)-8)
export const living=(f,i)=>f.herd.filter(a=>a.land===i)
const fieldWords=[
  'On the good bottom land a white flower grows between the grasses. On a warm afternoon the cows eat it right down to the root.',
  'The narrow end of the field is full of frogs. Put a foot down and a little fountain comes up between your toes.',
  'Broken shale comes down to a flat shelf of thin grass. It dries as quickly as you can cut it.',
  'At the sound of your feet in the litter, little dark shapes move away under the leaves. They know what pigs look like from below.'
]
// Stock days are prepaid in labour. No unattended starvation or death.
// Growth between rounds is deliberately limited; only full days on a
// booked watch run the herd, and long global skips cost at most 14 passes.
export function need(a,p,i,w){
  const breed=breeds[a.breed]
  const extra=(w.frost||w.storm)&&!p.shelter&&breed.land!==2
  return Math.max(1,load(a)-Number(i===breed.land)+Number(extra)-Number(p.lick>0))
}
export function cycle(p,i,w){
  const wet=clamp(p.wet+(w.wet?2:w.heat?-2:i===1?0:-1),0,5)
  p.wet=p.ditch&&wet>3?3:wet
  const drought=p.wet===0
  const grown=(w.frost?0:w.season==='winter'?1:w.season==='spring'?4:3)+Number(i===3&&w.season==='autumn')*3+Number(p.seed)+Math.floor(p.soil/3)
  const growth=Math.max(0,grown-(drought?2:p.wet>=5?1:0))+(p.sky?1:0)
  p.grass=Math.min(cap(p,i),p.grass+growth)
  return growth
}

function newborn(c,a){
  const f=c.f,{key,stats,second}=a.preg
  const b=stock(f,key,{stats,young:2,bag:0,land:a.land,gen:a.gen+1,trust:Math.floor(a.trust/2),dam:a.name,other:second})
  a.preg=null
  c.log('At first there is one damp patch on the bedding and then a second one. '+a.name+' has a young '+breeds[b.breed].name+'. The hand on duty enters “'+b.name+'” in the book. Two well-fed nights until grown.')
  c.mark('first','Raised the first young stock at Cross Sticks')
  if(b.gen>=4&&c.mark('line','Four generations at Cross Sticks')){
    c.give('ranchBell');c.log('The breeder brings over the bell that belonged to the first mother, polished bright. She lays two fingers along each line of descent.')
  }
}
function care(c,a,i,p,w,fed,newborns){
  if(!fed){a.shape=clamp(a.shape-1,1);return}
  a.days++
  const atHome=breeds[a.breed].land===i
  if(!a.ail)a.shape=clamp(a.shape+1)
  if(a.young){
    a.young--
    if(!a.young)c.log(a.name+' can reach the high manger now. Ready for work and the stud book.')
  }else if(!a.ail){
    a.bag=Math.min(4,a.bag+1)
    if(atHome&&a.days%3===0)a.trust=clamp(a.trust+1)
    if(a.preg&&!--a.preg.days)newborns.push(a)
  }
  if(!a.ail&&!p.shelter&&!atHome){
    if(w.heat&&p.wet===0)a.ail='thirst'
    else if(p.wet>=5&&!p.ditch&&traits(a)[3]<4)a.ail='sore foot'
    else if(w.storm&&traits(a)[2]<3)a.ail='fright'
  }
}
function midnight(c,h){
  const f=c.f,born=[]
  let failed=0,manure=0,used=0,wet=0
  for(let i=0;i<4;i++){
    const p=f.fields[i],w=climate(c,i,h-8)
    const group=living(f,i).sort((a,b)=>b.young-a.young||a.shape-b.shape)
    cycle(p,i,w)
    if(w.wet)wet++
    let grazed=false
    for(const a of group){
      let qty=need(a,p,i,w)
      const graze=Math.min(qty,Math.max(0,p.grass-(f.reserve?2:0)))
      if(graze)grazed=true
      p.grass-=graze;qty-=graze
      if(qty>f.manger&&f.silo===1){
        f.silo=2;f.manger+=12
        c.log('The first empty trough. Before anyone can come for you, you’ve gone up the hedge with a fork. The old bone turns up under a foot of green grass. Twelve feeds unlocked from the hidden store.')
      }
      const ration=Math.min(qty,f.manger)
      f.manger-=ration;qty-=ration;used+=ration
      if(qty)failed++;else manure++
      care(c,a,i,p,w,!qty,born)
    }
    if(p.lick&&group.length)p.lick--
    if(grazed&&p.grass<2)p.soil=clamp(p.soil-1,0,5)
    else if(!group.length)p.soil=clamp(p.soil+1,0,5)
  }
  for(const a of born)newborn(c,a)
  f.watch--
  f.muck=Math.min(30,f.muck+manure)
  if(f.pond)f.pond.water=clamp(f.pond.water+(wet>=2?1:-1),0,5)
  f.report='Night '+(h/24)+' · '+manure+' fed, '+failed+' short. '+used+' stored feeds used. '+f.herd.filter(a=>a.ail).length+' needing care.'
  if(failed)f.watch=0
  coverDawn(c)
  if(f.watch===0&&failed)c.log('A short ration at Cross Sticks. '+f.report+' The men stop the watch and take the stock back under cover.')
  if(f.watch===0&&!failed&&c.at==='ranchYard')c.log('The last watch comes in. '+f.report)
}
export function tick(c,from,to){
  const f=c.f
  if(!f.started||!f.watch)return
  for(let h=(Math.floor(from/24)+1)*24;h<=to&&f.watch;h+=24)midnight(c,h)
}
export function summary(c,i){
  const f=c.f,p=f.fields[i],w=climate(c,i,due(c)-8),stock=living(f,i)
  const tomorrow={...p}
  cycle(tomorrow,i,w)
  const needAll=stock.reduce((n,a)=>n+need(a,tomorrow,i,w),0)
  return fields[i]+(p.sky?' · sky barley':'')+' · '+stock.length+' head · grass '+p.grass+'/'+cap(p,i)+' → '+tomorrow.grass+' · need '+needAll+(f.reserve&&needAll?' + 2 held':'')+' · '+w.kind+(p.lick?' · lick '+p.lick+' nights':'')
}
export function fieldScene(c){
  const f=c.f,i=f.land,p=f.fields[i],w=next(c)
  if(f.tab==='field')return [fieldWords[i],summary(c,i)+'. Moisture '+p.wet+'/5, soil '+p.soil+'/5. '+(p.shelter?'Roof. ':'')+(p.ditch?'Drains. ':'')+(p.seed?'Sown. ':'')+(p.fence?'Hurdles. ':'')+'Next count uses '+w.temp+'° and '+w.kind+'. '+(living(f,i).map(a=>a.name).join(', ')||'Resting.')].join('\n\n')
  return 'At midnight the grass grows first. Young and thin stock graze first, then draw on the manger. A short feed stops the watch. If you run no watch, the neighbours keep them for you.\n\n'+fields.map((_,i)=>summary(c,i)).join('\n')+'\n\n'+f.report
}
export function fieldsMenu(c,add){
  const f=c.f
  for(let i=0;i<4;i++)add('field'+i,fields[i],{hours:0,group:'Fields',hint:summary(c,i)},()=>{f.land=i;go(c,'field',fieldWords[i])})
  if(f.watch)add('stop','Stop the watch',{hours:0,hint:'Freeze grass and stock. Unworked cover is refunded in the dairy.'},()=>{f.watch=0;handBack(f);c.log('The keeper closes the book over a blade of grass. Your neighbours will see to the stock.')})
  else for(const n of [1,3,7,14])add('watch'+n,'Book '+n+(n===1?' night':' nights'),{hours:0,group:'Night watch',hint:'Until the next '+n+' midnights, even away. No money or bag supplies taken.'},()=>{
    f.watch=n;c.log('A red mark against each date on the slate. The first hand will come to work tonight.')
  })
  add('sleep','Work to midnight',{scheduled:true,hours:due(c)-c.hour,hint:f.watch?'Resolve a booked night.':'Time passes. Book a watch for growth and grazing.'},()=>c.log('The gate chain swings as the animals go past it. A lamp moves up the hill.'))
  if(f.watch>1)add('pass','Stay through the watch',{scheduled:true,hours:due(c)-c.hour+(f.watch-1)*24,hint:'Pass the whole booked period everywhere, even if feed runs short.'},()=>c.log('One day it is Sunday and the next time you look up at the weathervane it is Sunday again.'))
  add('reserve',f.reserve?'Graze to the roots':'Hold back two grass',{hours:0,group:'Feed',hint:'Leaving two grass protects soil. Off-field rations come from the manger.'},()=>{
    f.reserve=!f.reserve;c.log(f.reserve?'You raise the bottom rail. The sheep grumble about it.':'You let the stock at the short grass.')
  })
  // Press cake and oats also count as seeds. Only offer each at its
  // proper rate, and keep looking for an actual garden surplus.
  const feed={ranchHay:1,ranchCake:4,bread:2,ranchOats:3,ranchWhey:1}
  const extra=['vegetable','fruit','nut','seed'].flatMap(c.tagged).find(k=>
    !Object.hasOwn(feed,k)&&!c.item(k).slot&&!c.item(k).tags.some(t=>t==='live'||t==='poison'))
  if(extra)feed[extra]=2
  for(const [k,n] of Object.entries(feed)){
    if(!c.has(k))continue
    const qty=Math.min(5,c.count(k))
    for(const count of qty===1?[1]:[qty,1])add((count===qty?'fill':'single')+k,'Store '+count+' '+c.item(k).name,{hours:0,group:'Feed',cost:{[k]:count},hint:'Add '+count*n+' feeds to the shared manger.'},()=>{
      f.manger+=n*count;c.log('You rake the new stuff up the front of the trough so the old will come out first.')
    })
  }
  add('hay','Fork down hay',{group:'Feed',hours:2,hint:'Six armfuls of hay from the common stack.'},()=>{
    c.give('ranchHay',6);c.xp('wild')
    c.log('One dry day in July the entire parish went out and put this stack up in an hour. It takes a day to get through the first yard of it.')
  })
  if(f.muck)add('muck','Turn the midden',{group:'Feed',hint:'Collect up to 6 muck. One per full ration.',hours:rank(c,'wild','might')>=4?1:2},()=>{
    const n=Math.min(6,f.muck);f.muck-=n;c.give('ranchDung',n)
    c.log('The oldest layer comes away like cake. '+n+' forkfuls.')
  })
}
function strong(f){
  const a=f.herd.find(x=>ready(x)&&draft(x)&&traits(x)[0]>=4&&!x.preg)
  return a?.name
}
export function fieldActions(c,add){
  const f=c.f,i=f.land,p=f.fields[i],w=climate(c,i),draft=strong(f)
  if(!p.lick)add('lick','Put out a salt lick',{cost:{ranchSalt:1},hint:'For three occupied nights each animal needs one less feed, minimum one.'},()=>{
    p.lick=3;c.log('They crowd round the post like bees at a flowering bush.')
  })
  const mower=Boolean(draft||c.wears('ranchDraft'))
  const work=mower||rank(c,'craft','might')>=5?1:3
  const dry=w.wet&&!f.loft
  const bundle=Math.min(p.grass,mower?8:5)
  add('mow','Mow '+fields[i],{hours:work,hint:'Cut '+bundle+' grass for '+(dry?Math.ceil(bundle/2):bundle)+' hay.'+(dry?' Wet. Build the loft to dry it.':'')+(draft?' '+draft+' draws the cart.':''),disabled:bundle?'':'No grass.'},()=>{
    p.grass-=bundle;c.give('ranchHay',dry?Math.ceil(bundle/2):bundle)
    c.xp('wild');c.log('The first strip of meadow falls towards you. Beyond it in the standing grass the mice have made a small village.')
  })
  add('irrigate','Open the leat',{hours:1,hint:'Add two moisture. Ideal 1 to 4. Heat at 0 and mud at 5 trouble stock away from their native fields.'},()=>{
    p.wet=clamp(p.wet+2,0,5);c.log('The water reaches the level of the field. A hairline comes off it towards the wettest place.')
  })
  add('dress','Spread dressing',{cost:c.has('ranchSoil')?{ranchSoil:1}:{ranchDung:2},hours:work,hint:'+2 soil and +3 grass.'},()=>{
    p.soil=clamp(p.soil+2,0,5);p.grass=Math.min(cap(p,i),p.grass+3)
    c.log('The next flush of green tells you exactly where the load ran short.')
  })
  const seed=tagged(c,'seed grain','bread')
  for(const [flag,name,cost,hint,line] of [
    ['seed','Overseed with clover',{[seed]:1},'+1 growth and +4 capacity.','The birds follow the harrow out. In the afternoon you have to go back and scare the same birds all over again.'],
    ['shelter','Frame a three-sided shed',{wood:3},'Stop ailments and extra feed in cold weather.','You put the ground sill on stones. The first load of bedding stays dry for a week.'],
    ['ditch','Cut a drain',{wood:1},'Limit moisture to three at midnight.','After the first turn of the spade, two streams of water follow you down the field.'],
    ['fence','Weave movable hurdles',{wood:1,rope:1},'Drive all animals here together.','Lengths of green hazel, woven against their will.']
  ])if(!p[flag])add('make'+flag,name,{group:'Improvements',hours:work,cost,hint},()=>{
    p[flag]=true;c.xp('craft',2);c.log(line)
  })
  if(p.fence)add('gather','Bring in the whole herd',{hint:'Move everyone to this field.'},()=>{
    for(const a of f.herd)a.land=i
    c.log('It takes longer to get them off the path than to get them up it.')
  })
  add('native','Return all stock to home ground',{hint:'Send every animal to its favourite pasture.'},()=>{
    for(const a of f.herd)a.land=breeds[a.breed].land
    c.log('By the second gate you can let go. They know where their mothers used to graze.')
  })
  add('list','All pastures',{hours:0},()=>go(c,'fields','You fold the field map along the old hedge.'))
}

