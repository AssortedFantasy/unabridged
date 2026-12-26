// A note travels down the three columns in three beats. Keep even dispersed
// companies on the roll. Their places in the canon must remain empty.
export const arms = {
  bill: ['Bills',7,3,1,1,'Hit all companies on the nearest enemy square.'],
  bow: ['Bows',4,2,3,1,'Shoot over the line at the farthest enemy in reach.'],
  horse: ['Elk',5,3,1,2,'Deal 2 on a march ending in contact.'],
  ox: ['Oxen',9,4,1,1,'Soak one hit point per beat, even in a fire.'],
  sling: ['Sling',4,1,4,1,'Scatter stones across every enemy in reach.'],
  witch: ['Sisters',5,2,2,1,'Mend all friendly ranks by 1 on striking, even out of reach.'],
  bear: ['Guard',6,2,1,1,'On Stand shelter every friendly square.'],
  roc: ['Rocs',4,2,2,2,'March over the enemy line.'],
  gun: ['Mortars',5,3,5,1,'Can only hit targets at least two squares off.'],
  prince: ['Regent',10,4,2,1,'Hit every enemy in reach.'],
}
export const drill = {M:'March',S:'Strike',G:'Stand',R:'Regroup',V:'Vault','-':'Wait'}
export const stat = id => {
  const [name,hp,hit,reach,speed,text]=arms[id]
  return name+' · '+hp+' strength, hit '+hit+' at '+reach+', move '+speed+'. '+text
}
const name = u=>arms[u.k][0]
const at = (b,u,i) => i<3 ? u.p : 6-u.p
const next = (b,u,n=0)=>u.music[(b.t+n)%u.music.length]
const living = u=>u.hp>0
const unit = (k,p,music='')=>({k,p,music,hp:arms[k][1],max:arms[k][1]})
// Roster, starting square counted from their gate, independent repeating signals.
const defences = [
  [['bow',0,'MSMS'],['bear',2,'MGSS']],
  [['bill',2,'MSSG'],['bow',0,'MMSS']],
  [['bear',2,'GMS'],['witch',1,'MSS'],['sling',0,'MSSG']],
  [['horse',1,'MMSR'],['horse',0,'GMMS'],['bill',2,'MSG']],
  [['roc',0,'MMSMS'],['bow',1,'SGMS'],['roc',1,'GMS']],
  [['ox',2,'MGS'],['gun',0,'GSS'],['sling',0,'MSGS']],
  [['prince',2,'MSSG'],['bear',1,'MGG'],['gun',0,'SSG'],['horse',0,'GMMS']],
  [['bill',1,'MSS'],['witch',0,'MSMS'],['horse',2,'MSRM']],
]
export function startField(f,to,aid,options={}){
  const h=f.hosts[f.sel]
  const us=h.line.map((k,i)=>unit(k,i===0?1:0))
  if(h.wins>=2)for(const u of us)u.max=++u.hp
  const them=defences[to].map(x=>unit(...x))
  if(options.tough)for(const u of them)u.max=++u.hp
  return {to,from:h.pos,t:0,echo:'--',troops:[...us,...them],horns:1+aid,
    vault:1,help:false,wind:options.wind||0,limit:options.limit||10}
}
const safe = n => Math.max(0,Math.min(6,n))
function fire(b){
  if(b.to===1&&b.t%3===2)return [2,3,4]
  if(b.to===5||b.to===6)return [[2,4,3,1,5][(b.t+b.wind)%5]]
  return []
}
function terrain(b){
  const burn=fire(b)
  if(burn.length)return 'Fire on '+burn.join(', ')+' after movement (2 damage).'
  if(b.to===2)return 'Shrine on 3 heals 1 each beat.'
  if(b.to===4&&b.t%3===1)return 'Gale blows everyone 1 toward their gate at 6 after movement.'
  if(b.to===7&&b.t%3===2)return 'Undertow pulls everyone 1 toward your tent at 0 after movement.'
  return ''
}
// One pure resolution shared by the preview, played beat and drills.
export function sound(src,note,together=false) {
  const a=src.troops.map(u=>({...u}))
  const b={...src,troops:a}, tones=a.map((u,i)=>i>=3?next(b,u):together?note:(note+b.echo)[i])
  if(together)b.horns--
  if(note==='V')b.vault--
  b.echo=note+b.echo[0]
  const foes=i=>a.map((_,j)=>j).filter(j=>living(a[j])&&(i<3)!==(j<3))
  const range=(i,j)=>Math.abs(a[i].p-a[j].p)
  const damage=a.map(()=>0),care=a.map(()=>0),guard=a.map(()=>0)
  let ours=false,theirs=false
  // A drum is heard on our slope first. Retreat and flight can leave
  // troops behind the line. A square shared after flight counts as contact.
  for(const [i,u] of a.entries()){
    if(!living(u))continue
    const k=tones[i]
    if(k==='R'){u.p=safe(u.p-1);care[i]+=2}
    if(k==='V')u.p=safe(u.p+2)
    if(k==='M'){
      for(let step=0;step<arms[u.k][4];step++){
        if(u.k!=='roc'&&foes(i).some(j=>u.p<=6-a[j].p&&u.p+1>=6-a[j].p))break
        u.p=safe(u.p+1)
      }
    }
  }
  const gust=b.to===4&&b.t%3===1?1:b.to===7&&b.t%3===2?-1:0
  for(const [i,u] of a.entries()){
    if(!living(u))continue
    u.p=safe(u.p+(i<3?gust:-gust))
    if(fire(b).includes(at(b,u,i)))damage[i]+=2
    if(b.to===2&&u.p===3)care[i]++
    if(u.k==='ox')guard[i]++
    if(tones[i]==='G'){
      for(const [j,v] of a.entries())if((i<3)===(j<3)&&(v.p===u.p||u.k==='bear'))guard[j]+=3
    }
    if(tones[i]==='S'&&u.k==='witch')for(const j of a.keys())if((i<3)===(j<3))care[j]++
  }
  for(const [i,u] of a.entries()){
    if(!living(u))continue
    const k=tones[i],charge=k==='M'&&u.k==='horse'
    if(k!=='S'&&!charge)continue
    if(k==='S'&&u.p===6){
      if(i<3)ours=true
      else theirs=true
    }
    const dist=j=>Math.abs(6-u.p-a[j].p)
    let targets=foes(i).filter(j=>dist(j)<=arms[u.k][3]&&(u.k!=='gun'||dist(j)>=2))
      .sort((x,y)=>(dist(x)-dist(y))*(u.k==='bow'?-1:1))
    if(!targets.length)continue
    if(u.k==='bill')targets=targets.filter(j=>a[j].p===a[targets[0]].p)
    else if(!['prince','sling'].includes(u.k))targets.length=1
    for(const j of targets){
      damage[j]+=charge?2:arms[u.k][2]
      if(tones[j]==='G'&&dist(j)<=1)damage[i]+=2
    }
  }
  for(const [i,u] of a.entries())if(living(u))u.hp=Math.max(0,Math.min(u.max,u.hp+care[i]-Math.max(0,damage[i]-guard[i])))
  b.t++
  const left=a.slice(0,3).filter(living).length,right=a.slice(3).filter(living).length
  // The challenger must survive, and keep their own tent, to carry a draw.
  b.result=theirs?'tent':!left?'broken':ours?'gate':!right?'rout':b.t>=b.limit?'night':''
  return b
}
export const wins = b=>['gate','rout'].includes(b.result)
const endings={tent:'Your tent falls',broken:'Your army breaks',gate:'Take their gate',rout:'Break their army',night:'Nightfall · withdraw'}
function change(src,b){
  const lines=[]
  for(let side=0;side<2;side++){
    const info=[]
    for(const [i,u] of b.troops.entries()){
      const v=src.troops[i]
      if(side!==+(i>=3)||!living(v))continue
      if(!u.hp)info.push(name(u)+' breaks')
      else if(u.hp!==v.hp||u.p!==v.p)info.push(name(u)+(u.p!==v.p?' to '+at(b,u,i):'')+(u.hp!==v.hp?' ('+(u.hp>v.hp?'+':'')+(u.hp-v.hp)+')':''))
    }
    if(info.length)lines.push((side?'Foe · ':'You · ')+info.join(', '))
  }
  return [endings[b.result],...lines].filter(Boolean).join('. ')||'Lines hold'
}
export function fieldText(b){
  const roll=b.troops.map((u,i)=>!u.hp?name(u)+' dispersed':name(u)+' '+u.hp+' at '+at(b,u,i)+
    (i>=3?' · '+drill[next(b,u)]+' then '+drill[next(b,u,1)]:i===0?' · your call':' · '+drill[b.echo[i-1]]))
  return [
    'Beat '+(b.t+1)+' of '+b.limit+' · March from tent 0 to gate 6. Strike there or break every foe. '+terrain(b),
    'Your ranks in drum order\n'+roll.slice(0,3).join('\n'),
    'Opposition\n'+roll.slice(3).join('\n'),
    'Each beat your call passes one rank back. All move, then attacks land together. Strength shown after each name.'
  ].join('\n\n')
}
const tips={
  M:'Close to contact.',S:'Hit in reach or take the gate at 6.',G:'Block 3 on this square. Return 2 to close attackers.',
  R:'Fall back one and recover 2.',V:'Leap two even through the line. Once.'}
export function fieldActions(c,add,finish){
  const f=c.f,b=f.battle
  for(const together of [false,true]){
    if(together&&!b.horns)continue
    for(const k of 'MSG RV'.replace(' ','')){
      if(k==='V'&&!b.vault)continue
      const out=sound(b,k,together),diff=change(b,out)
      add((together?'horn':'beat')+k,(together?'All · ':'')+drill[k],{
        group:together?'Trumpet · all ranks now, still echoes ('+b.horns+')':'Drum · first rank now',
        hint:tips[k]+' '+diff+'.',hours:0},()=>{
        c.log((together?'Trumpets · ':'Drum · ')+drill[k]+'. '+diff+'.')
        f.battle=out
        if(out.result)finish(c,wins(out))
      })
    }
  }
  add('read','Read the order of battle',{group:'Field command',hours:0},()=>{
    c.log([...new Set(b.troops.map(u=>u.k))].map(stat).join('\n')+'\n\nThe defenders can strike your tent in return. If both fall, they hold. A drum passes even through a dispersed rank. A trumpet replaces both old calls for this beat only.')
  })
  add('leave','Call the retreat',{group:'Field command',hours:0,hint:'Spend this host’s march. Keep your starting ground.'},()=>finish(c,false))
}
