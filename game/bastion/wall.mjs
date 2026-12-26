// Both sieges use these exact rules. Only resolve mutates the board.
// Range 3 is the tree line, 0 the foot of the curtain. Ranks stay sorted,
// so a fast troop can screen the slow engines behind it.
export const wards=['Ovens','Minster','Mews']
export const works={
  bow:['Great bow','2 to the nearest here at any range.'],
  pot:['Bronze lion','Boiling sand. 3 to all here at range 0–1. Ignores armour.'],
  sling:['Queen’s sling','2 across ALL wards at one range. Free to retune.'],
  mill:['Saw mill','1 to all ground troops here. Hold the nearest of them still. Ignores armour.'],
  choir:['Stone choir','Restore 1 wall in every standing ward, up to 4.'],
  kite:['Kite strings','3 to every wing across ALL wards, then 1 to the nearest here.'],
}
// Name, life, stride, reach, wall damage, special
export const ranks={
  ram:['Ram',6,1,0,3,'Armoured. Shaves 1 off bow, sling and strings.'],
  wing:['Herons',3,2,1,2,'Air. Clear of saws and ditches.'],
  stone:['Stonecart',5,1,2,2,'Lobs stones from the first rise.'],
  sap:['Miners',4,1,0,6,'One touch brings down the curtain.'],
  pike:['Ladders',4,2,0,2,'Double pace.'],
  ox:['Mantlet',7,1,0,1,'Armoured. Shaves 1 off bow, sling and strings.'],
}
export const armyCard=k=>{
  const [,hp,speed,reach,hit,hint]=ranks[k]
  return hp+' life, stride '+speed+', hits for '+hit+' from '+reach+'. '+hint
}
export const freshWall=()=>['bow','sling','pot'].map(work=>({work,wall:4,range:2,lost:false,army:[],pit:false,quiet:false}))
export function send(line,k,d=3){
  line.army.push({k,d,hp:ranks[k][1],held:false})
  line.army.sort((a,b)=>a.d-b.d)
}
const nearest=(l,p=()=>true)=>l.army.find(t=>t.hp>0&&p(t))
export function hurt(t,n,sharp=false){
  if(!t)return
  t.hp-=n-Number(sharp&&(t.k==='ram'||t.k==='ox'))
}
export function clear(l){l.army=l.army.filter(t=>t.hp>0)}
const low=t=>t.k!=='wing'

// Simultaneous fire against the starting line, except that the first shot
// cannot waste the second bolt on a dead target. Breaches remove all troops.
export function resolve(lines){
  const fallen=[]
  for(const l of lines){
    if(l.lost||l.quiet)continue
    switch(l.work){
      case 'bow': hurt(nearest(l),2,true);break
      case 'pot': for(const t of l.army)if(t.d<=1)hurt(t,3);break
      case 'sling':
        for(const x of lines)for(const t of x.army)if(t.d===l.range)hurt(t,2,true)
        break
      case 'mill':{
        for(const t of l.army)if(low(t))hurt(t,1)
        const a=nearest(l,low)
        if(a)a.held=true
        break
      }
      case 'choir':
        for(const x of lines)if(!x.lost&&x.wall<4)x.wall++
        break
      case 'kite':
        for(const x of lines)for(const t of x.army)if(!low(t))hurt(t,3)
        hurt(nearest(l),1,true);break
    }
  }
  for(const [i,l] of lines.entries()){
    if(l.lost)continue
    l.quiet=false
    clear(l)
    for(const t of l.army){
      const [,,speed,reach,hit]=ranks[t.k]
      if(!t.held)t.d=Math.max(0,t.d-speed)
      t.held=false
      if(l.pit&&low(t)&&t.d<=1){
        t.hp-=3
        l.pit=false
        continue
      }
      // A rigged lift diverts one company before it can hit the wall.
      // It must survive the works and get there, even in the projected row.
      if(l.lift&&low(t)&&t.d<=1){
        l.lift=false;l.trapped=false;l.saved=true
        t.hp=0
        continue
      }
      if(t.d<=reach){
        if(l.guard)l.guard=false
        else l.wall=Math.max(0,l.wall-hit)
      }
    }
    clear(l)
    l.army.sort((a,b)=>a.d-b.d)
    if(l.wall===0){
      fallen.push(i)
      l.lost=true
      l.army=[]
      l.pit=false
      if(l.lift)l.lift=false
    }
  }
  return fallen
}

export const countFalls=lines=>lines.filter(x=>x.lost).length
const troop=t=>ranks[t.k][0]+' '+t.hp+' at '+t.d+(t.held?' (held)':'')
const weapon=l=>works[l.work][0]+(l.work==='sling'?' at '+l.range:'')+(l.quiet?' (silent)':'')
const silhouette=l=>l.army.map(troop).join(', ')||'clear'
export function board(f,attack=false){
  const after=JSON.parse(JSON.stringify(f.lines))
  resolve(after)
  return f.lines.map((l,i)=>{
    const p=after[i]
    const name=(i===f.eye?'› ':'')+wards[i]
    if(l.lost)return name+(attack?' • yours':' • fallen')
    const rescue=l.trapped&&!p.trapped
    const changed=l.wall!==p.wall||silhouette(l)!==silhouette(p)||l.pit!==p.pit||l.guard!==p.guard||rescue
    const row=x=>x.wall+' wall'+(x.pit?' + ditch':'')+(x.guard?' + guard':'')+(x.trapped?x.lift?' + lift ready':' + trapped':'')+' • '+silhouette(x)
    return name+' / '+weapon(l)+' / '+row(l)+(changed?' → '+(p.lost?'BREACH':row(p))+(rescue?' • RESCUED':''):'')
  }).join('\n')
}
export function sights(c,add,attack=false){
  const f=c.f
  f.lines.forEach((l,i)=>{
    if(i===f.eye||l.lost)return
    add('look'+i,'Command at '+wards[i],{group:'Curtain',hours:0,hint:weapon(l)+' • '+works[l.work][1]},()=>{
      f.eye=i
      c.log(wards[i]+' • '+weapon(l)+'. '+works[l.work][1])
    })
  })
  const sling=f.lines.find(l=>!l.lost&&l.work==='sling')
  if(!sling||attack)return
  for(const r of [1,2,3])if(sling.range!==r){
    const targets=f.lines.flatMap(l=>l.army).filter(t=>t.d===r)
    const hint=f.phase==='rig'&&r===3?'All three opening columns.':targets.map(troop).join(', ')||'No targets at that range.'
    add('aim'+r,'Set sling to '+r,{group:'Curtain',hours:0,hint},()=>{
      sling.range=r
      c.log(['','Wind down to the counterscarp.','Enter the orchard mark on the wheel.','Let out the whole rope.'][r])
    })
  }
}

export function instructions(c,add){
  const f=c.f
  add('chart','Read the siege table',{group:'Curtain',hours:0,hint:'Weapons, movement and exact troop strengths.'},()=>{
    c.log('Each row shows life and range now → after the bell. Engines fire in ward order from Ovens down. The first living troop is nearest. Then the columns advance toward 0 and strike if in reach. A hold stops movement only. Attackers keep hitting until dead or through. One breach silences that ward for the siege.\n\n'+
      f.lines.map((l,i)=>wards[i]+' • '+works[l.work].join(' — ')).join('\n')+'\n\n'+Object.keys(ranks).map(k=>ranks[k][0]+' • '+armyCard(k)).join('\n'))
  })
}
