// Each nation's budget pays for a different kind of movement or siege.
// Campaign markers are fixed a roll ahead. Counterplay acts on the proposed
// route before execution, then resolveDoctrine checks the ground again.
import { you,sides,adj,wet,local,mode,house,count,world,code,name,road,join,plus,give,tab,spend,speed,job,record,memory,loyal,clip,list,need,pay,balance,hand,tide } from './basin.mjs'

const identity=[null,
  ['Osel','hulls','Landing party','Caulkers assemble the hulls upstream and let them down on the rising lake. Crews can cross a flooded or low middle acre by water. A dry winter and a blockade of the landing strand them.'],
  ['Patrol','remounts','Flying column','A chain of fresh horses lets them cross a dry pasture or follow a road for a double march. They graze the middle plot bare. On the second crossing the grazing will be worse.'],
  ['Diet','pay chests','Paid miners','Concession wages buy a gallery through chalk or a mining claim. Their men ignore most walls. If the line is flooded, the gang turns back. The entrance remains a possible route.'],
  ['Ward','beds','Asylum','They give sanctuary in areas of recent loss. A frightened town can vote to let them in before a blade is drawn. Restore trust to five and tend its dead.']
]
export const style=id=>identity[id][2]
const office=(f,id)=>f.regimes[id]
const busy=(f,id)=>office(f,id)?.closed>=f.turn
const dry=(f,i,d)=>!wet(f,i,d)&&!f.land[i].siege
const shares=[null,
  ['Boat share',{cane:1},'Ride wet land without the boat penalty. Their wharf sends two salt each roll.'],
  ['Relay privilege',{grain:2},'Free extra order. At the horse fair turn a company of foot into riders.'],
  ['Union card',{silver:2},'One lime and two ore. Use a mine gallery as a hidden road.'],
  ['Sanctuary',{salt:1},'Treat all guests. Ward will shelter one household from each starving settlement.']
]
export function institutions(f) {
  if(f.regimes?.length)return
  f.regimes=[null,...sides.map(id=>({
    stock:3+((f.offset+id)%3),closed:-1,deal:false,supplied:false,aid:-1,last:-1,
    crisis:0,resolved:'',paid:0
  }))]
}
export const chartered=(f,id)=>!!f.regimes?.[id]?.supplied
export const doctrinePower=(f,id)=>!!office(f,id)&&!busy(f,id)&&office(f,id).stock>=2
export function strength(c,id) {
  const f=c.f,n=office(f,id),areas=f.land.flatMap((h,i)=>h.flag===id&&!h.siege?[i]:[])
  if(!areas.length)return 0
  switch(id) {
    case 1:return Math.min(4,Number(tide(f)>0)+areas.filter(i=>wet(f,i)||f.land[i].site==='boat'||f.land[i].quay).length)+Number(n.resolved==='count')
    case 2:return Math.min(3,areas.filter(i=>!wet(f,i)&&!f.land[i].spent&&(f.land[i].kind==='turf'||f.land[i].site==='horse')).length)+Number(local(c,areas[0]).season!=='winter')
    case 3:return Math.min(4,areas.filter(i=>!wet(f,i)&&(['ochre','scree'].includes(f.land[i].kind)||f.land[i].site==='pit')).length+Math.floor(areas.length/4))
    case 4:return Math.min(4,areas.filter(i=>f.land[i].site==='chapel'||f.land[i].loss).length+Number(f.refugees>0))
  }
}
export function forecast(c,id) {
  const f=c.f,n=office(f,id)
  return identity[id][0]+' · '+identity[id][1]+' '+n.stock+'/9 · local output '+strength(c,id)+
    (busy(f,id)?' · closed through '+n.closed:'')+(n.crisis?' · dispute':'')+(n.deal?' · '+shares[id][0]:'')
}
export function reportRoute(f,a) {
  if(!a?.special)return ''
  return ' · '+style(a.special)+(a.via!==undefined?' via '+code(a.via):'')
}
function middle(f,id,from,i,at,d) {
  const m=f.land[i]
  if(m.siege||m.barrier>=f.turn+d)return false
  if(m.flag===you&&mode(f,id)!=='war'&&mode(f,id)!=='friend')return false
  if(id===1)return wet(f,i,d)||m.site==='boat'||m.quay
  if(id===2)return dry(f,i,d)&&!m.spent&&(m.kind==='turf'||m.site==='horse'||road(f,from,i)&&road(f,i,at))
  if(id===3)return dry(f,i,d)&&(m.kind==='chalk'||m.site==='pit'||m.tunnels?.length)
  return false
}
// Produce two-step routes once, preferring an unopposed intermediate plot.
export function reaches(f,id,i) {
  const options=adj[i].map(j=>({j})),seen=new Set([i,...adj[i]])
  if(id!==4&&doctrinePower(f,id))for(const via of adj[i]) {
    for(const j of adj[via])if(!seen.has(j)&&middle(f,id,i,via,j,1)) {
      options.push({j,via});seen.add(j)
    }
  }
  return options
}
export function posture(f,id,i,j,via) {
  const h=f.land[j],a=f.land[i]
  const extra=via!==undefined?{via}:{}
  const normal={priority:0,gain:0}
  if(!doctrinePower(f,id))return normal
  if(id===1&&(via!==undefined||wet(f,j,1)||a.site==='boat'||a.quay))
    return {...extra,special:1,priority:wet(f,j,1)?7:via!==undefined?4:1,gain:wet(f,j,1)?3:1}
  if(id===2&&(via!==undefined||!wet(f,j,1)&&['turf','sedge'].includes(h.kind)))
    return {...extra,special:2,priority:via!==undefined?6:2,gain:1+Number(!h.wall)}
  if(id===3&&!wet(f,j,1)&&(via!==undefined||h.wall||h.site==='pit'||a.site==='pit'))
    return {...extra,special:3,priority:h.wall*2+Number(via!==undefined)*5,gain:1}
  if(id===4&&h.pop&&(!h.flag||h.loyal<5||h.loss>0))return {special:4,priority:10,gain:0}
  return normal
}
export function legal(f,id,from,j) {
  const h=f.land[j]
  // Ward can appeal to the sick across a neutral border, but never an ally.
  return id===4&&doctrinePower(f,id)&&h.flag===you&&mode(f,id)==='peace'&&
    h.pop>0&&(h.loyal<5||h.loss>0)&&!h.siege&&!f.land[from].siege
}
export function cut(f,a) {
  return a.via!==undefined&&!middle(f,a.special,a.from,a.via,a.at,0)
}
export function doctrine(c,id,a) {
  const f=c.f,n=office(f,id),h=f.land[a.at]
  if(!a.special)return
  const heard=h.known||h.flag===you
  if(a.halted||n.stock<2||busy(f,id)||cut(f,a)) {
    return heard?style(id)+' turned back short of '+code(a.at)+'.':null
  }
  n.stock-=2
  if(id===1) {
    if(wet(f,a.at)&&h.bridge) {
      if(h.guardBoat>=f.turn)return 'The harbour chain holds at '+code(a.at)+'.'
      h.bridge=false
      memory(h,'Roll '+f.turn+' · The Osel landing crew tore up the plank walk.')
    }
    if(!h.flag)h.quay=true
  }
  if(id===2) {
    if(a.via!==undefined){
      const middle=f.land[a.via]
      middle.spent=4
      memory(middle,'Roll '+f.turn+' · The herds ate right down to the roots on their way to '+code(a.at)+'.')
      if(middle.flag===you)loyal(middle,-1)
    }
    h.stock=Math.max(0,h.stock-2)
  }
  if(id===3&&a.via!==undefined) {
    const middle=f.land[a.via]
    middle.tunnels??=[]
    if(!middle.tunnels.some(pair=>pair.includes(a.from)&&pair.includes(a.at))) {
      middle.tunnels.push([a.from,a.at]);middle.scar++
      memory(middle,'Roll '+f.turn+' · Miners’ drift from '+code(a.from)+' to '+code(a.at)+'.')
    }
  }
  if(id===4&&!h.flag) {
    h.flag=4;h.year=f.turn;h.pop=Math.min(8,h.pop+1);h.unit=1;h.loyal=7;h.site='chapel'
    if(f.refugees)f.refugees--
    record(f,'A sanctuary at '+name(f,a.at)+' took a displaced family.',a.at)
    return heard?'Ward opens a sanctuary at '+code(a.at)+'.':null
  }
  if(id===4&&h.flag) {
    if(h.prayer==='ward'||h.loyal>=5&&h.loss===0||hand(f,a.at,'healer')) {
      return heard?'Ward turned away at '+code(a.at)+'. The infirmary is coping.':null
    }
    if(h.loyal>=4&&h.loss<2) {
      loyal(h,-1)
      return heard?'Petition at '+code(a.at)+'. The Convent asks to take over. Local trust falls by one.':null
    }
    const before=h.flag
    h.flag=id;h.loyal=6;h.year=f.turn;h.unit=1
    if(!h.site)h.site='chapel'
    const text='Ward takes the keys to '+name(f,a.at)+' from '+house(f,before)+' under the asylum law.'
    record(f,text,a.at)
    return heard?text:null
  }
}
const troubles=[null,
  ['A portage in winter','The boats are frozen in at an angle. Each family is expected to pay for the labour of sawing out its own hull. The women of the third wharf have no saws left.',
    ['Buy the crews a share',{silver:3},'count','A table of shares takes the place of the labour roll. The women of the wharf ask pointedly whether widows can be counted twice.','Increase hull output. Gain trust.'],
    ['Pay for a free tow',{cane:3},'haul','The first team to come through is made up entirely of men who used to own boats. They walk slowly along the edge, looking down at their names still visible in the ice.','Hold Osel boatyards closed for three rolls. Gain two grain.']],
  ['Two masters','All spare horses are called up in the name of the Patrol. A mare arrives at the muster carrying a dead man in the saddle with a cloth tied across his mouth. His son asks for her back.',
    ['Send replacements',{grain:4},'breed','You pick two strong geldings. The master of horses puts one hand on the dead man’s boot to steady it while the son takes the halter.','Supply four remounts. Gain trust.'],
    ['Support the refusal',{voice:2},'mutiny','One rider dismounts, then three more. The line of men walking home is longer than the column they leave behind.','Stop flying columns for three rolls. Gain a horse company.']],
  ['The chalk cough','A cough like stones shaken in a cup passes down the line of men coming out of the drift. The owners say it is a bad year for colds. Esek has invited the owners to endure a shift down below.',
    ['Buy wet drills',{ore:2,cane:2},'wet','Water streams out at the head of the drill. When the two shifts meet they are astonished to find they can see each other across the face.','Pay the gang. Gain trust and three lime.'],
    ['Call a stoppage',{voice:2},'stop','The first week the men sing on the lip of the pit. The second week they grow quiet. At the end the owners go down underground for a single shift.','Close mining contracts for three rolls. Gain two voice.']],
  ['Brass beds','Somebody has laid the brothers from two sides of the late battle side by side. One has the plainer coat and the better blanket. In the night a fist comes through the little screen.',
    ['Build a peace house',{lime:3,salt:1},'infirmary','By the end of the week they are singing the same song through the gap. The difference between the two versions is the name of a girl and the length of her hair.','Gain trust. Each acre recovers one food.'],
    ['Let the sick go home',{grain:3},'repatriate','A procession of wheeled beds leaves the hill. Children run out of doors to take hold of the brass headboards as they go by.','Suspend petitions for three rolls. Bring two families home.']]
]
export function officeText(c) {
  const f=c.f,id=f.side,n=office(f,id),q=f.courts[id],a=q.plan
  return [forecast(c,id),identity[id][3],a?.special?'Next · '+style(id)+' at '+code(a.at)+(a.via!==undefined?' via '+code(a.via):'')+'. Costs two '+identity[id][1]+'.':'No special manoeuvre posted.',
    'Standing agreement · '+shares[id][0]+'. Pay '+list(shares[id][1])+' per roll. '+shares[id][2],
    n.crisis&&!n.resolved?troubles[id][0]+'. '+troubles[id][1]:''].filter(Boolean).join('\n\n')
}
function intervene(c,id,index) {
  const f=c.f,n=office(f,id),[label,,key,line]=troubles[id][index+2]
  n.resolved=key;n.crisis=0
  if(index===0){balance(f,id,3);n.stock=clip(n.stock+4)}
  else {n.closed=f.turn+3;n.stock=0}
  if(key==='wet')plus(f.bag,'lime',3)
  if(key==='haul')plus(f.bag,'grain',2)
  if(key==='mutiny')f.arm.horse++
  if(key==='stop')plus(f.bag,'voice',2)
  if(key==='infirmary')for(const h of f.land)if(h.flag===you)h.stock++
  if(key==='repatriate')f.refugees+=2
  c.log(line);record(f,house(f,id)+' · '+label+'.')
  c.mark('crisis'+id,'Settled '+troubles[id][0]);c.xp('heart',2)
}
export function contracts(c,add) {
  const f=c.f,id=f.side,n=office(f,id),q=f.courts[id],a=q.plan
  const [title,cost,hint]=shares[id]
  tab(add,f,'audience','Return to '+house(f,id))
  if(n.crisis&&!n.resolved)for(const [j,[title,bill,,line,hint]] of troubles[id].slice(2).entries())
    spend(c,add,'motion'+j,title,'A local dispute',bill,hint+' Choose once.',()=>intervene(c,id,j),{hours:2})
  if(!n.deal)add('subscribe','Take '+title,{group:'Contract',hours:1,hint:'Pay on every roll until cancelled. '+hint,
    disabled:q.terms==='war'?'At war':q.faith<2?'Trust 2':''},()=>{
      n.deal=true
      c.log('The clerk takes the length of your forearm on a strip of knotted wool. The agreement begins at the next roll.')
    })
  else add('cancelpact','End '+title,{group:'Contract',hours:0,hint:'Stop payments and privileges immediately.'},()=>{
    n.deal=false;n.supplied=false;c.log('The wool is cut through at the third knot and the two ends handed back separately.')
  })
  if(q.terms!=='war'&&n.aid!==f.turn)spend(c,add,'fund','Sell supplies to '+identity[id][0],'Contract',cost,
    'Earn two silver and one trust. Adds two to their reserve.',()=>{
      n.aid=f.turn;balance(f,id,1);n.stock=clip(n.stock+2);plus(f.bag,'silver',2)
      c.log('A receipt bearing the court seal. You put it away for a lean year.')
    })
  if(a?.special&&!a.halted) {
    const covert=job(c)==='palm'||job(c)==='salt'||speed(c,'guile','stealth')>=5
    spend(c,add,'divert','Divert their supplies','Border work',{orders:1,clues:1},
      'Cancel the manoeuvre. '+(covert?'Your part stays hidden.':'Lose two trust. Use Guile + stealth 5 to hide your hand.'),()=>{
        a.halted=true;n.stock=Math.max(0,n.stock-2)
        if(!covert)balance(f,id,-2)
        c.log('A single letter moved from one pigeonhole to the next. Three teams on the wrong road.')
        c.xp('guile',2)
      })
  }
  if(n.stock>0&&q.terms==='war'&&n.last!==f.turn)
    spend(c,add,'raid','Raid the stores','Border work',{orders:1},'Seize three reserves for your train. Risk 1–5 health.',()=>{
      const loss=Math.max(1,5-Math.floor(speed(c,'blade','might')/2))
      c.hurt(loss);n.last=f.turn;n.stock=Math.max(0,n.stock-3)
      give(f,[{}, {salt:2,cane:1},{grain:4},{ore:2,lime:1},{salt:1,grain:2}][id])
      c.log('A watchman in his shirt turns back upstairs for his boots. The first cart is through before he reaches the gate again.')
      c.xp('blade',2)
    })
}
export function groundDefence(c,add) {
  const f=c.f,h=world(c),i=f.i
  if(h.tunnels?.length) {
    for(const [j,pair] of h.tunnels.entries())spend(c,add,'close'+j,'Seal drift '+pair.map(code).join('–'),'Mine galleries',{lime:1},
      'Block passage and remove the miner’s advantage here.',()=>{
        h.tunnels.splice(j,1);h.barrier=f.turn+3
        c.log('The cord is drawn out of the topmost shutter and you hear the deep, very long rush of earth.')
      })
  }
  if(h.flag!==you)return
  if(h.spent)spend(c,add,'rest','Resow the pasture','Borders',{grain:1},'Repair grazing damage now.',()=>{
    h.spent=0;loyal(h,1);c.log('After the horses there are one or two hoofprints in every foot of ground. You put a seed in each.')
  })
  if(!(h.barrier>=f.turn+1))spend(c,add,'block','Block the crossing','Borders',{orders:1,cane:1},
    'Stop flotillas, flying columns and mine crossings through this acre for three rolls. Protect causeways.',()=>{
      h.guardBoat=h.barrier=f.turn+3;c.log('A low fence on the bank and a gap wide enough for a single person, watched at both ends.')
    })
  if(h.prayer!=='ward')spend(c,add,'protection','Guarantee sanctuary','Borders',{salt:1,voice:1},'Protect this place from Ward petitions.',()=>{
    h.prayer='ward';loyal(h,1)
    c.log('The first line of the oath is cut into the lintel. Those who come in need will be received.')
  })
  if(chartered(f,2)&&h.site==='horse'&&f.arm.foot)
    spend(c,add,'remount','Draw a remount','Borders',{grain:1},'Turn a travelling foot company into horse.',()=>{
      f.arm.foot--;f.arm.horse++;c.log('The youngest foot captain claims the first choice by right of long service.')
    })
}
export function rise(c) {
  const f=c.f,notes=[]
  institutions(f)
  for(const h of f.land)if(h.spent)h.spent--
  for(const id of sides) {
    const q=f.courts[id],n=office(f,id)
    n.supplied=false
    if(n.deal) {
      const [title,cost]=shares[id]
      if(q.terms==='war'||need(f,cost)) {n.deal=false;notes.push(title+' lapses.')}
      else {
        n.supplied=true;pay(f,cost);n.stock=clip(n.stock+1);n.paid++
        if(id===1)plus(f.bag,'salt',2)
        if(id===3)give(f,{lime:1,ore:2})
        if(id===4)for(const p of f.people)p.sick=0
      }
    }
    const add=strength(c,id)
    if(!busy(f,id))n.stock=clip(n.stock+add)
    // A country's old geography may leave it dependent on outside supplies.
    if(!n.resolved&&!n.crisis&&(q.loss>0||f.turn>=2+(f.offset+id)%6||!add&&f.turn>=3)) {
      n.crisis=1
      const line=troubles[id][0]+' · hear the dispute in '+house(f,id)+' trade talks.'
      notes.push(line);record(f,line)
    }
  }
  return notes
}
