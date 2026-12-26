// Each national council posts one intention a roll ahead. Neutral land
// changes hands immediately at muster. Opposed campaigns leave siege lines
// on the actual plot. An investing player company stays there without you.
import { you,sides,adj,plots,world,code,name,house,mode,hand,road,join,exit,wet,strong,spend,speed,job,local,plus,give,list,record,memory,loyal,count,balance,pay } from './basin.mjs'
import { support,siteName } from './ground.mjs'
import { institutions,posture,reaches,legal,reportRoute,doctrine,style } from './powers.mjs'

const types=['foot','bows','horse']
export const troops=a=>a.foot+a.bows+a.horse
const orderNames={wall:'Tortoise',charge:'Sally',quiver:'Countershoot',fire:'Night fires'}
const tacticHint={
  wall:'The defenders hunker down. Counter with a mine. Strength +2.',
  charge:'A sortie against the trenches. Double foot attack. Loss on a tie.',
  quiver:'Fire from the parapet. A screen of hurdles protects the crews. Bows count only once.',
  fire:'They will try to burn the camp. One extra grain on an assault.'
}
const advance={1:'raft crews',2:'grey riders',3:'miners',4:'hospital knights'}
export function capital(f,id) {
  const q=f.courts[id]
  if(f.land[q.seat].flag===id)return q.seat
  return f.land.findIndex(h=>h.flag===id)
}
export function report(f,id) {
  const q=f.courts[id],a=q.plan
  if(!a)return 'Resting'
  if(a.type==='raise')return 'Fortifying '+code(a.at)
  return (a.type==='ride'?'Target ':'Settling ')+code(a.at)+' from '+code(a.from)+' · '+a.power+reportRoute(f,a)+(a.halted?' (halted)':'')
}
function prize(f,i,j,id) {
  const a=f.land[i],h=f.land[j],q=f.courts[id]
  if(h.flag===id||a.siege||h.siege||exit(j)&&!h.flag)return -999
  if(h.flag===you&&q.terms!=='war'&&!legal(f,id,i,j))return -999
  if(!h.flag&&h.claim&&h.claim>=f.turn)return -999
  if(h.flag&&h.flag!==you&&(q.friend===h.flag||f.courts[h.flag].friend===id))return -999
  const goal=q.goal
  const wants=[false,wet(f,j)||h.z===0,h.kind==='turf'||h.site==='horse',h.kind==='scree'||h.kind==='ochre',h.kind==='orchard'||h.pop>1][goal]
  return (h.flag===you?10:h.flag?-1:2)+(h.native===id?4:0)+(wants?3:0)+(h.wonder?2:0)+
    Number(road(f,i,j))*2-h.wall-h.unit-(wet(f,j)&&id!==1?3:0)+a.unit
}
export function plan(c) {
  const f=c.f;institutions(f)
  for(const id of sides) {
    const q=f.courts[id],cap=capital(f,id)
    if(q.faith<=-5&&q.terms==='peace') {
      declare(c,id)
      c.log(house(f,id)+' return the little wooden bridge carried by your envoy. It is broken across the middle. War.')
    }
    q.plan=null
    if(cap<0||q.terms==='union')continue
    const own=f.land.flatMap((h,i)=>h.flag===id?[i]:[])
    const border=own.filter(i=>!f.land[i].siege&&adj[i].some(j=>f.land[j].flag!==id))
    if(!border.length)continue
    const lean=border.sort((a,b)=>f.land[a].wall+f.land[a].unit-f.land[b].wall-f.land[b].unit)[0]
    if(q.terms!=='war'&&((f.turn+id)%3===0||q.strength<3||own.length>=9&&c.rand(3))) {
      q.plan={at:lean,type:'raise'};continue
    }
    const options=[]
    for(const i of border)for(const {j,via} of reaches(f,id,i)) {
      const score=prize(f,i,j,id)
      if(score< -8)continue
      if(own.length>=9&&!f.land[j].flag)continue
      const terms=posture(f,id,i,j,via)
      const power=2+Math.min(4,f.land[i].unit)+Math.floor(q.strength/4)+terms.gain
      options.push({...terms,at:j,from:i,score:score+terms.priority+c.rand(4),power,type:f.land[j].flag?'ride':'plant'})
    }
    q.plan=options.sort((a,b)=>b.score-a.score)[0]||{at:lean,type:'raise'}
  }
}
// Each pair of former enemies can witness one peace for the player.
// Keep the company with the host court even when its seat changes hands.
function bond(f,id) {
  const other=f.courts[id].friend
  if(!other)return
  const host=f.courts[id].surety?id:other
  return f.courts[host].surety
}
export function warWarning(f,id) {
  const q=f.courts[id],p=bond(f,id)
  return (q.terms==='friend'||q.terms==='union'?'Break your pledge. +2 infamy and −2 trust at all four courts. ':'')+
    (p?.status==='away'?'Your '+p.kind+' company will defect to '+house(f,p.host)+'. ':'')
}
export function declare(c,id) {
  if(!id||id===you)return
  const f=c.f,q=f.courts[id],p=bond(f,id)
  if(p?.status==='away'){
    p.status='lost'
    const at=capital(f,p.host)
    if(at>=0)f.land[at].unit++
    const text='The '+p.kind+' company you left in pledge joins '+house(f,p.host)+(at<0?' in exile.':' at '+name(f,at)+'.')
    record(f,text,at)
    c.log('They send back the flag with the names of the soldiers carefully picked out of the silk. '+text)
  }
  if(q.terms==='friend'||q.terms==='union') {
    f.infamy+=2
    for(const side of sides)balance(f,side,-2)
    record(f,'A broken pledge to '+house(f,id)+'.')
    c.log('News of the broken road pledge reaches all four courts. Two infamy. All four lose two trust.')
  }
  q.terms='war';q.faith=Math.min(-3,q.faith)
  if(f.waterRights.includes(id)){
    f.waterRights=f.waterRights.filter(k=>k!==id)
    c.log(house(f,id)+' tear up your water licence. Until you regain access, their gates stay as you left them.')
  }
}
export function cease(f,id) {
  const q=f.courts[id]
  q.plan=null
  for(const h of f.land)if(h.siege) {
    const s=h.siege
    if(s.id===id&&h.flag===you||s.id===you&&h.flag===id) {
      if(s.id===you)for(const k of types)plus(f.arm,k,s.arm[k])
      memory(h,'Roll '+f.turn+' · The armies stand down with the ground still under dispute.')
      h.siege=null
    }
  }
}
export function lineText(f,id) {
  const k=f.courts[id].friend
  if(!k)return ''
  const p=bond(f,id),line='Settled border with '+house(f,k)+'. '
  if(!p)return line+'Either can hold one company in pledge to end your war with the other, once.'
  const at=capital(f,p.host)
  if(p.status==='away')return line+'Your '+p.kind+' company serves '+house(f,p.host)+' until you settle its oath. Keep peace with both. From roll '+p.due+', collect them at '+(at<0?'either embassy':name(f,at))+' or release them into local service.'
  return line+'Your '+p.kind+' company '+({home:'came home under safe conduct.',guard:'stayed to guard the border.',lost:'changed sides when you broke the peace.'})[p.status]
}
export function sureties(c,add,id) {
  const f=c.f,q=f.courts[id],host=q.friend,p=bond(f,id)
  if(!host)return
  if(!p&&q.terms==='war'){
    const at=capital(f,host),w=f.courts[host]
    const camps=f.land.filter(h=>h.siege?.id===you&&h.flag===id)
    for(const kind of types)if(f.arm[kind]||camps.some(h=>h.siege.arm[kind]))
      add('pledge'+kind,'Pledge one '+kind+' to '+house(f,host),{hours:1,group:'Peace under witness',
        hint:'Lift both sides’ sieges and reset trust to zero. Keep peace with both courts until you reclaim the company or give it up for road rights. Two rolls at least. Once per pair.',
        disabled:w.terms==='war'?'The witness is at war with you':at<0?'The witness has no seat':w.faith<1?'The witness needs one trust':''},()=>{
          cease(f,id);q.terms='peace';q.faith=0
          f.arm[kind]--
          w.surety={host,kind,due:f.turn+2,status:'away'}
          record(f,'Peace with '+house(f,id)+'. One company of '+kind+' lodged at '+name(f,at)+'.',at)
          c.log('The two elders fetch the low stools they sat on when you settled their border. This time they set out a third. You are the last to sit down.\n\n'+lineText(f,id))
        })
    return
  }
  if(p?.status!=='away')return
  const at=capital(f,p.host),early=f.turn<p.due?'Wait until roll '+p.due:''
  const finish=stay=>{
    p.status=stay?'guard':'home'
    for(const k of [id,host]){
      balance(f,k,2)
      if(stay&&f.courts[k].terms==='peace'){f.courts[k].terms='friend';f.courts[k].plan=null}
    }
    f.infamy=Math.max(0,f.infamy-1)
    if(stay)f.land[at].unit++
    else plus(f.arm,p.kind)
    record(f,stay?'The sureties take the local oath at '+name(f,at)+'.':'The '+p.kind+' company comes home with two safe conducts.',at)
    c.mark('witness','Kept the peace under two foreign seals')
    c.log(stay?'The sergeant comes to the border with the old company colours folded over one arm and a baby on the other. You take the flag back. Both roads are open.':
      'The sergeant stops on the boundary. The company sings a marching song in the language they learnt on the other side. You learn the second verse on the way home.')
  }
  const hint='+2 trust with both. Remove one infamy.'
  add('repatriate','Bring your '+p.kind+' company home',{hours:1,group:'Peace under witness',hint:'Return to the field company. '+hint,
    disabled:early||(at>=0&&f.i!==at?'Visit this embassy at '+name(f,at):'')},()=>finish(false))
  if(at>=0)add('volunteer','Release the company to '+name(f,at),{hours:1,group:'Peace under witness',
    hint:'Permanent. One garrison there. Both courts grant you road rights. '+hint,disabled:early},()=>finish(true))
}
function shock(c,i,n,why) {
  const f=c.f,h=f.land[i]
  h.scar+=n;h.loss+=n;loyal(h,-n)
  if(n>=2&&h.wall)h.wall--
  if(h.pop>1) {h.pop--;f.refugees++}
  memory(h,'Roll '+f.turn+' · '+why)
  if(h.scar>=4&&h.site) {
    memory(h,'The '+siteName(h)+' burned. Only the line of the cellars remains.')
    h.site=''
  }
}
function sentry(c,i) {
  return c.pick(['wall','charge','quiver','fire'])
}
function war(c,s,i) {
  const f=c.f,h=f.land[i]
  h.siege=s
  s.intent=sentry(c,i);s.progress=0;s.age=0;s.play=-1;s.screen=0;s.preserve=false
  s.need=2+h.wall+Number(h.site==='tower')
  h.old=h.old||h.flag||s.id;h.scar++
  memory(h,'Roll '+f.turn+' · '+house(f,s.id)+' dug siege lines facing '+house(f,h.flag)+'.')
}
function intention(c,id) {
  const f=c.f,q=f.courts[id],a=q.plan
  q.strength=Math.min(12,q.strength+1)
  if(!a||q.terms==='union')return ''
  const i=a.at,h=f.land[i]
  if(a.type==='raise') {
    if(h.flag===id) {
      if(h.wall<2)h.wall++
      else h.unit=Math.min(5,h.unit+1)
      q.strength++
    }
    return ''
  }
  const from=f.land[a.from]
  if(from.flag!==id||prize(f,a.from,i,id)<-100)return ''
  if(a.type==='plant'&&h.flag!==0)return ''
  const result=doctrine(c,id,a)
  if(result!==undefined)return result||''
  const focal=h.flag===you||h.known
  if(!h.flag) {
    h.flag=id;h.pop=Math.max(1,h.pop);h.year=f.turn;h.unit=1;h.loyal=5
    if(!h.site&&c.rand(2))h.site=['','boat','horse','pit','chapel'][id]
    if(from.unit>1)from.unit--
    if(a.via===undefined)join(f,a.from,i)
    memory(h,'Roll '+f.turn+' · Claimed by '+house(f,id)+' from '+from.name+'.')
    q.strength=Math.max(0,q.strength-2)
    return focal?house(f,id)+' raise a flag at '+code(i)+'.':''
  }
  q.strength=Math.max(0,q.strength-3)
  war(c,{id,from:a.from,power:a.power,special:a.special||0,via:a.via??-1},i)
  return focal?house(f,id)+' lay siege at '+code(i)+' · '+a.power+' strong.':''
}
function relief(f,i,id) {
  return Math.min(3,adj[i].filter(j=>f.land[j].flag===id&&road(f,i,j)&&!f.land[j].siege&&f.land[j].unit).length)
}
export function defence(f,i) {
  const h=f.land[i],s=h.siege,home=h.flag===you
  const d=home?support(f,i):strong(h)+h.unit+Math.floor(h.pop/3)
  return d-(s?.special===3?Math.min(2,h.wall):0)+relief(f,i,h.flag)+(s?.screen||0)+(s?.intent==='wall'?1:0)
}
function lose(c,i) {
  const f=c.f,h=f.land[i],s=h.siege,prior=h.flag
  shock(c,i,2,advance[s.id]+' overran the old earthwork. The rampart was pulled down for the wounded.')
  h.flag=s.id;h.unit=2;h.year=f.turn;h.loyal=3;h.siege=null
  if(prior===you) {
    f.falls++
    f.bag.voice=Math.max(0,f.bag.voice-2)
  }else f.courts[prior].loss++
  const text=house(f,s.id)+' take '+name(f,i)+' from '+house(f,prior)+'.'
  record(f,text,i);return text
}
function beat(c,i) {
  const f=c.f,h=f.land[i],s=h.siege,info=h.flag===you||h.known
  if(s.id===you) {
    const cost=Math.ceil(troops(s.arm)/3)+(s.intent==='fire'?1:0)
    if(f.bag.grain<cost||!troops(s.arm)) {
      return withdraw(f,i)+' No food or no one left to hold the line.'
    }
    f.bag.grain-=cost
    if(s.play!==f.turn-1&&s.intent==='charge'&&!s.screen)casualty(f,s.arm,1)
    s.age++
    if(s.age%2===0&&h.unit) {
      h.unit--
      shock(c,i,1,'The last stores in the houses along the gate were divided between the soldiers.')
    }
    s.intent=sentry(c,i)
    if(!troops(s.arm))return withdraw(f,i)
    return 'Your lines at '+code(i)+' eat '+cost+' grain. Next · '+orderNames[s.intent]+'.'
  }
  if(f.land[s.from].flag!==s.id||(s.via>=0&&f.land[s.via].barrier>=f.turn)) {
    h.siege=null
    memory(h,'Roll '+f.turn+' · The relief column cut the road behind the siege.')
    return info?'Lines at '+code(i)+' abandoned.':''
  }
  const d=defence(f,i),n=s.power+Number(s.intent==='charge')+Number(s.intent==='fire'&&!wet(f,i))
  s.age++
  if(n<=d||s.power<=0) {
    s.power-=Math.max(1,d-n+1)
    if(s.power<=0||s.age>=3) {
      const text=house(f,h.flag)+' hold '+code(i)+' against '+house(f,s.id)+'.'
      h.siege=null;memory(h,'Roll '+f.turn+' · '+text)
      if(h.flag===you) {
        f.held++;give(f,{ore:2,voice:1})
        c.mark('stand','Held an acre in the Plover wars')
      }
      return info?text:''
    }
  } else {
    s.progress+=n>=d+3?2:1
    if(h.unit)h.unit--
    if(s.intent==='fire'||s.age%2===0)shock(c,i,1,'The outer ditch is full of burnt wattle and straw.')
    if(s.progress>=s.need)return lose(c,i)
  }
  s.screen=0;s.intent=sentry(c,i)
  return h.flag===you?'Siege at '+code(i)+' · enemy progress '+s.progress+'/'+s.need+'.':''
}
export function campaigns(c) {
  const f=c.f,out=[]
  for(const [i,h] of f.land.entries())if(h.siege) {
    const line=beat(c,i)
    if(line)out.push(line)
  }
  for(const id of sides) {
    const line=intention(c,id)
    if(line)out.push(line)
  }
  const due=Math.ceil(troops(f.arm)/3)
  const paid=Math.min(due,f.bag.silver)
  f.bag.silver-=paid
  if(paid<due) {
    const n=due-paid;casualty(f,f.arm,n,false)
    out.push(n+' unpaid soldiers leave the field company.')
  }
  return out
}
const assault=(c,i,kind)=>{
  const f=c.f,h=f.land[i],s=h.siege,a=s.arm,w=local(c,i)
  const bog=wet(f,i)||w.wet||h.kind==='sedge'
  const steel=Math.floor(speed(c,'blade','might')/3)
  const pike=a.foot*(s.intent==='charge'?2:1)
  const bow=a.bows*(s.intent==='quiver'||w.wind>=4||w.fog?1:2)
  const horse=a.horse*(bog||h.wall?1:3)
  const mine=hand(f,s.from,'delver')+Math.floor(speed(c,'craft','dig')/3)
  const points=({
    storm:pike+bow+horse+steel+s.screen,
    trench:a.foot+a.bows+mine+Number(s.intent==='wall')*3+s.screen,
    flint:bow+horse+Math.floor(speed(c,'guile','stealth')/2)+Number(s.intent==='fire')*2+s.screen,
    battery:2*a.bows+4+Math.floor(speed(c,'lore','focus')/3)+s.screen
  })[kind]
  const enemy=strong(h)+h.unit+relief(f,i,h.flag)+(s.intent==='wall'&&kind!=='trench'?2:0)
  const gain=points<enemy?0:points>=enemy+4?2:1
  const loss=kind==='battery'?0:points<enemy?2:points===enemy&&s.intent==='charge'||kind==='storm'&&gain===1?1:0
  return {points,enemy,gain,loss}
}
function casualty(f,army,n,write=true) {
  while(n-->0&&troops(army)) {
    const k=types.find(k=>army[k]>0)
    army[k]--
    if(write)f.dead++
  }
}
function withdraw(f,i) {
  const h=f.land[i],s=h.siege
  for(const k of types)plus(f.arm,k,s.arm[k])
  h.siege=null
  const text='Withdrew from '+name(f,i)+'. The old camp is visible from the high road.'
  record(f,text,i)
  return text
}
function occupy(c,i,mercy) {
  const f=c.f,h=f.land[i],s=h.siege,prior=h.flag
  if(prior&&prior!==you){f.courts[prior].loss++;balance(f,prior,-1)}
  const old=house(f,prior)
  h.flag=you;h.year=f.turn;h.unit=0;h.pop=Math.max(1,h.pop);h.loyal=mercy?5:2
  if(!mercy) {
    f.infamy+=2;give(f,{silver:5,ore:2})
    shock(c,i,2,'The houses were opened by force and the oats taken for the pay chest.')
  }
  if(troops(s.arm)){casualty(f,s.arm,1,false);h.unit++}
  for(const k of types)plus(f.arm,k,s.arm[k])
  h.siege=null;f.taken++
  const text=name(f,i)+' changes hands. '+old+' march out with '+(mercy?'their linen and the little trumpets made for births.':'the clothes they stand up in.')
  record(f,text,i);c.log(text)
  c.mark('breach','Took a wall in Plover Basin');c.xp('blade',2)
}
export function battleText(c) {
  const f=c.f,h=world(c),s=h.siege,i=f.i
  const action=local(c)
  if(!s)return 'Old ditches and parapets · '+h.scar+'. Losses here · '+h.loss+'. '+siteName(h)+' · defence '+defence(f,i)+'. '+(h.flag===you?'Move troops into the garrison or send them back to the field company.':'An investment commits the field company here. You may leave without it.')
  if(s.id===you) {
    return 'Your company · '+list(s.arm)+'. Breach '+s.progress+'/'+s.need+' · wages in grain each roll '+(Math.ceil(troops(s.arm)/3)+Number(s.intent==='fire'))+
      '. '+action.kind+' · wind '+action.wind+'.\n\n'+orderNames[s.intent]+'. '+tacticHint[s.intent]+
      ' A lead of four wins two steps. Bows lose range in fog and high wind. Horses fare best on dry, open ground. Casualties fall on foot, then bows, then horse.'
  }
  return (s.special?style(s.special)+(s.via>=0?' via '+code(s.via):'')+'. ':'')+house(f,s.id)+' at the wall from '+code(s.from)+' · '+s.power+' power, '+orderNames[s.intent]+
    '. '+(s.intent==='charge'||s.intent==='fire'&&!wet(f,i)?'Extra attack +1. ':'')+
    'Defence '+defence(f,i)+'. Breach '+s.progress+'/'+s.need+'. Match or beat their strength for three exchanges or cut off their source.'
}
export function siege(c,add) {
  const f=c.f,i=f.i,h=world(c),s=h.siege
  if(!s&&h.flag&&h.flag!==you) {
    const why=!troops(f.arm)?'Recruit a company first':''
    spend(c,add,'invest','Invest '+h.name,'War',{orders:1,grain:2},warWarning(f,h.flag)+'Declare war. Commit the entire company. The siege will leave earthworks.',()=>{
      declare(c,h.flag)
      const from=adj[i].find(j=>f.land[j].flag===you)??i
      war(c,{id:you,arm:f.arm,from},i)
      f.arm={foot:0,bows:0,horse:0}
      c.log('You plant the first shovel at the edge of the road. A line of women come out of town with bags of washing and ask if the bridge is still open.')
    },{disabled:why})
  }
  if(h.flag===you) {
    add('leavefoot','Post a foot company',{hours:1,group:'Garrison',disabled:!f.arm.foot?'Recruit foot first':'',hint:'One foot from your field company stays here.'},()=>{
      f.arm.foot--;h.unit++;c.log('The cookhouse gets an extra shelf for boots.')
    })
    if(h.unit)add('joinfoot','Call a company out',{hours:1,group:'Garrison',hint:'One garrison to field foot. Paid in silver.'},()=>{
      h.unit--;f.arm.foot++;c.log('The sergeant comes out last with the key to the gate.')
    })
    if(h.post===0)spend(c,add,'picket','Set a winter picket','Garrison',{cane:1,grain:1},'Two extra defence for three rolls.',()=>{
      h.post=3;c.log('A shoulder of timber at the weak corner of the wall. A fire for the men on the outside.')
    })
    if(s) {
      const locked=s.play===f.turn?'One relief action each roll':''
      const hit=1+Math.floor(speed(c,'blade','might')/3)+Math.min(2,f.arm.horse)
      spend(c,add,'attack','Counterattack','Relief',{orders:1},'Reduce their power by '+hit+'. Lose 3 health.',()=>{
        s.play=f.turn;s.power=Math.max(0,s.power-hit);c.hurt(3);c.xp('blade')
        c.log('You charge the head of the column and get back through the gap just before the door goes shut.')
      },{disabled:locked})
      spend(c,add,'barrage','Fire over the gate','Relief',{shot:1},'Four extra defence this roll.',()=>{
        s.play=f.turn;s.screen=4;c.log('The smoke clings to the wall like the new coat of a sheep.')
      },{disabled:locked})
      spend(c,add,'screen','Lay new hurdles','Relief',{cane:2},'Two defence. Erase one breach.',()=>{
        s.play=f.turn;s.screen=2;s.progress=Math.max(0,s.progress-1);c.log('A new wall goes up just behind the old one.')
      },{disabled:locked})
      if(h.pop>1)add('flee','Move civilians out',{hours:1,group:'Relief',hint:'Shelter displaced families elsewhere. Lose local militia.'},()=>{
        f.refugees+=h.pop-1;h.pop=1
        c.log('They pass the smallest children over the wall and go through the gate with the older ones.')
      })
    }
  }
  if(s?.id===you) {
    if(s.progress>=s.need) {
      spend(c,add,'honour','Accept a surrender','Occupation',{grain:2},'Keep the buildings and feed the town. Trust 5.',()=>occupy(c,i,true))
      add('loot','Seize the pay chest',{group:'Occupation',hours:1,hint:'Five silver and two ore. Damage, displacement and lasting infamy.'},()=>occupy(c,i,false))
    } else {
      for(const [id,title,bill] of [['storm','Press the gate',{}],['trench','Dig a mine',{cane:1}],['flint','Raid in the dark',{salt:1}],['battery','Fire the battery',{shot:2}]]) {
        const {points,enemy,gain,loss}=assault(c,i,id)
        spend(c,add,id,title,'Assault',{orders:1,...bill},points+' against '+enemy+' · gain '+gain+' · lose '+loss+' companies.'+(id==='battery'?' Destroys a wall and scars the town.':''),()=>{
          s.play=f.turn
          if(id==='battery'||!gain)shock(c,i,id==='battery'?2:1,id==='battery'?'The bombard lifted the tiles and drove them into the square.':'An assault failed. A row of shallow graves along the sally port.')
          casualty(f,s.arm,loss)
          s.progress+=gain;s.screen=0
          if(gain&&h.unit)h.unit--
          if(!troops(s.arm)){c.log(withdraw(f,i));return}
          c.log((gain?'You drive a stake into the new line.':'The company comes back in twos and threes.')+(s.progress>=s.need?' White cloth on the parapet. Choose terms.':' Wait a roll for the next assault.'))
          c.xp(id==='flint'?'guile':id==='trench'?'craft':'blade')
        },{disabled:s.play===f.turn?'Once each roll':''})
      }
      if(!s.screen)spend(c,add,'mantlet','Raise a mantlet','Trenches',{cane:2},'Two extra assault strength. Repels a sortie until used.',()=>{
        s.screen=2;c.log('Soaked hides over woven willow. The noise of arrows striking it is deafening.')
      })
      if(troops(f.arm))add('reinforce','Send in reserves',{hours:1,group:'Trenches',hint:list(f.arm)},()=>{
        for(const k of types){s.arm[k]+=f.arm[k];f.arm[k]=0}
        c.log('The replacements go into the line directly off the road.')
      })
    }
    add('retreat','Lift the siege',{hours:1,group:'Trenches',hint:'Surviving troops return to the field company.'},()=>c.log(withdraw(f,i)))
  }
  if(h.loss&&!s) {
    spend(c,add,'inter','Name the fallen','Aftermath',{voice:1},'Clear one loss. Restore two trust. Leave a permanent list here.',()=>{
      h.loss--;loyal(h,2)
      if(f.infamy&&h.loss===0)f.infamy--
      record(f,'A board of names set by the road at '+h.name+'.',i)
      c.log('You have no names for some of the dead. A witness describes each face while the painter works.');c.xp('heart')
    })
    if(!h.looted)add('lead','Sift the ditch',{hours:2,group:'Aftermath',hint:'Recover two shot. Adds one infamy and costs local trust.'},()=>{
      f.infamy++;h.looted=true;plus(f.bag,'shot',2);loyal(h,-1)
      c.log('The children know where the heavy balls lie. You catch one of them with a strip of coloured braid between his teeth.')
    })
  }
}
export function drill(c,add) {
  const f=c.f,h=world(c)
  for(const [k,label,bill,hint] of [
    ['foot','Levy foot',{grain:1,silver:job(c)==='edge'?0:2},'Hold lines and counter sorties.'],
    ['bows','Hire bowmen',{cane:1,silver:2},'Long range. Use them with a battery.'],
    ['horse','Mount outriders',{grain:2,silver:h.site==='horse'||job(c)==='wolf'?2:4},'Break open ground and lead counterattacks.']
  ])spend(c,add,'raise'+k,label,'Recruit',bill,hint,()=>{
    plus(f.arm,k);c.log('You count out the first pay in front of witnesses. One company of '+k+' joins your banner.')
  },{disabled:h.flag!==you&&mode(f,h.flag)!=='friend'?'Recruit on friendly or home ground':troops(f.arm)>=12?'Field company full':''})
  for(const k of types)if(f.arm[k])add('retire'+k,'Discharge '+k,{group:'Retire',hours:0,hint:'One company returns home.'},()=>{
    f.arm[k]--;f.refugees++;c.log('You tear a name strip off the colour. There is an extra family looking for a roof.')
  })
  for(const id of sides) {
    const p=f.courts[id].plan
    if(p)add('intel'+id,house(f,id),{group:'Intentions',hours:0,hint:report(f,id)},()=>{
      const h=f.land[p.at];h.known=true
      c.log(report(f,id)+'. '+name(f,p.at)+' · '+plots[h.kind][0]+', '+house(f,h.flag)+'.')
    })
  }
}
