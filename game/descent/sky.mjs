// No clockwork outside a flight. Every turn, even the barrage and the shear,
// is computed here once for each displayed direction. This also runs the replays.
import {at,read,board,copy,fall,ways,names,index,erase,occupied,step,won} from './fall.mjs'
const fields=[
  ['Sugar Hill','The empty hillside glitters with cut cane. Below the crest a distant machine is still feeding on the standing crop.',
    'F..#..*/...~.../.#...#./.A.Y.O./...#.../#....^./..F#...'],
  ['Alder Wood','Alder roots like a comb through a skein of white wool. A whole flock has come apart on those tines.',
    '.A..F../##..=../...#..*/..Y..^./....#../.F..O../..~...#'],
  ['The wringer','A leather belt turns in a cotton mill. The other end of it has gone round a church spire and is pulling in the town.',
    '.*...F./...##../~...A.#/..Y.#../.^O...=/.#.F#../.......'],
  ['White Smoke','Potters banking up their winter fires. The ground comes up out of the smoke with a frightening suddenness.',
    'F.#.A../.....#./.O....F/=..Y.#./.#...~./...#^../.....*.'],
  ['The submerged steeple','The cross is thirty fathoms down. The weathercock is here beside you, dripping.',
    '...F..*/.#.^.../..A..#./.Y..=../#.....O/...F.#./.~.....'],
  ['On the tail of Harrow','The iron bird has a hundred little birds for lice. They are eating through the rivets, working under the plates to get at his blood.',
    '.F...*./..#..F./..A.~../^..Y..^/..=.O../#...#../..F....']
]
export const goals={
  dive:['Break the flight','Destroy both waves of F. Gunfire, shot and teeth count.'],
  mail:['Recover the bells','Fly Y over every *.'],
  lift:['Recover the lost pilot','Get S through X. Take the guns on your own wings if you have to.'],
  both:['Board Harrow','Destroy both waves of F and take both bells (*) with Y.']
}
export const countBirds=b=>b.p.filter(([t,i])=>t==='F'&&i>=0).length
export const success=(b,goal)=>goal==='lift'?won(b):goal==='dive'?!countBirds(b):goal==='mail'?!b.tile.includes('*'):!b.tile.includes('*')&&!countBirds(b)
const spin=(rows,n)=>{
  if(n>3)rows=rows.slice().reverse()
  for(let i=0;i<n%4;i++)rows=rows.map((_,k)=>rows.map(row=>row[k]).reverse().join(''))
  return rows
}
export function map(c,field,goal){
  const rows=fields[field][2].split('/')
  if(goal==='lift'){
    rows[0]='S'+rows[0].slice(1)
    rows[6]=rows[6].slice(0,6)+'X'
  }
  if(goal==='mail'||goal==='both'){
    rows[6]=rows[6].slice(0,2)+'*'+rows[6].slice(3)
    if(goal==='mail')rows[3]='*'+rows[3].slice(1)
  }
  return read(spin(rows,c.rand(8)))
}
const line=(b,i,axis)=>axis==='row'?Math.floor(i/b.w)+1:String.fromCharCode(65+i%b.w)
export const has=(a,key)=>a.mods.includes(key)
export function nextStorm(c,a){
  const b=a.b, y=b.p[index(b,'Y')][1], target=c.rand(3)?y:c.rand(49)
  const band=a.turn%2===0?'row':'column'
  const lines=[line(b,target,band)]
  if(a.danger>1&&a.turn%2)lines.push(line(b,y,'row'))
  a.lines=lines
  a.wind=a.danger>0&&a.turn%3===2&&!has(a,'keel')?c.pick(Object.keys(ways)):''
}
const inFire=(a,i)=>a.lines.includes(line(a.b,i,'row'))||a.lines.includes(line(a.b,i,'column'))
export function describe(a){
  const n=fields[a.field], [goal,details]=goals[a.goal]
  return [n[0]+' · '+goal+' · '+(a.limit-a.turn)+' falls left',a.turn?'':n[1],
    board(a.b,a.pin).replace('* seal','* bell'),
    details+(a.b.got?' Salvage aboard.':'')+(a.waves?' Last wave.':''),
    (a.wind?'Then fall '+ways[a.wind]+' again. ':'')+(a.cover?'Young birds drawing fire from ':'Gunfire on ')+a.lines.map(i=>(typeof i==='number'?'row ':'column ')+i).join(' and ')+'.'+(a.ward?' Armour ready.':''),
    a.tab==='help'?'After each fall and any extra wind, the guns clear loose iron and floats on the listed row or column. They hit people for 1 hull each. A falcon or moving shot hitting you, or flying over teeth, costs 2 hull. Fly into a falcon to destroy it safely. Deadly falls for S are forbidden. Refill 1 breath by turning across your last direction. Pins last through the wind. No undo.':''
  ].filter(Boolean).join('\n\n')
}
export const maxBreath=a=>has(a,'chest')?6:4
export function fly(a,d){
  const r=d==='stay'?{b:copy(a.b),events:[],damage:0}:fall(a.b,d,a.pin,true)
  if(r.loss)return r
  if(a.wind){
    const gust=fall(r.b,a.wind,a.pin,true)
    if(gust.loss)return gust
    r.events.push(...gust.events)
    r.b=gust.b;r.damage+=gust.damage
  }
  const {b,events}=r
  if(a.cover)events.push('Barrage drawn away')
  for(const p of b.p){
    const [t,i]=p
    if(a.cover||i<0||!inFire(a,i))continue
    if('YS'.includes(t)){
      r.damage++
      events.push('Flak hits '+names[t])
    }else{
      p[1]=-1
      events.push('Flak clears '+names[t])
    }
  }
  if(a.ward&&r.damage){
    r.protected=true
    events.push('Plate breaks')
    r.damage=Math.max(0,r.damage-2)
  }
  const kills=countBirds(a.b)-countBirds(b)
  if((a.goal==='dive'||a.goal==='both')&&!a.waves&&!countBirds(b)){
    const sites=[0,48,6,42,24,3,45,21,27,22,23,25,26,10,31].filter(i=>b.tile[i]==='.'&&occupied(b,i)<0)
    const flock=sites.slice(0,a.goal==='dive'?2:3)
    for(const i of flock)b.p.push(['F',i])
    events.push('Reinforcements '+flock.map(i=>at(b,i)).join(', '))
    r.spawn=true
  }
  const transverse=d!=='stay'&&a.last&&'ns'.includes(d)!=='ns'.includes(a.last)
  const breath=(transverse?1:0)+(has(a,'chest')&&d==='stay'?2:0)
  r.earned=Math.min(maxBreath(a)-a.breath,breath)
  r.repair=has(a,'barb')?Math.min(a.max-a.hull,kills):0
  r.kills=kills
  r.wins=success(b,a.goal)
  r.timeout=!r.wins&&a.turn+1>=a.limit
  r.end=a.hull+r.repair<=r.damage||r.timeout
  r.hint=[...events.map(t=>t==='Seal found'?'Bell aboard':t),'Y '+at(b,b.p[index(b,'Y')][1]),r.damage?'-'+r.damage+' hull':'',r.repair?'+'+r.repair+' hull':'',r.earned?'+'+r.earned+' breath':'',r.end?'Flight lost':r.wins?'Clear':''].filter(Boolean).join(' · ')
  return r
}
export function execute(c,a,d,r){
  a.hull+=r.repair-r.damage
  a.breath+=r.earned
  a.turn++
  a.score+=3*r.kills
  if(r.spawn)a.waves=1
  a.b=r.b
  if(r.protected)a.ward=false
  if(a.cover){a.cover=false;a.called=true}
  if(d!=='stay')a.last=d
  a.pin=-1
  a.tab=''
  if(!r.end&&!r.wins)nextStorm(c,a)
}
function target(a,j){
  const [t,i]=a.b.p[j]
  return names[t]+' '+at(a.b,i)
}
export function tricks(c,add,a){
  function opt(id,label,hint,cost,run){
    add(id,label,{hours:0,group:'Whistle',hint:(cost?cost+' breath. ':'')+hint,disabled:a.breath<cost?'Need '+cost+' breath':''},()=>{
      a.breath-=cost
      a.tab=''
      run()
    })
  }
  if(a.tab==='kick'){
    const b=a.b,y=b.p[index(b,'Y')]
    for(const [d,label] of Object.entries(ways)){
      const i=step(b,y[1],d)
      if(i<0||occupied(b,i)>=0||!'.*~X'.includes(b.tile[i]))continue
      opt('kick'+d,label+' to '+at(b,i),'Move just Y. No wind or gunfire.',1,()=>{
        y[1]=i
        if(b.tile[i]==='*')b.got=true
        if('*~'.includes(b.tile[i]))erase(b,i)
        c.log('One stroke of the short wing. Hold through one fall to claim a completed field.')
      })
    }
    opt('belay','Cancel the order','',0,()=>c.log('You lower the whistle.'))
    return
  }
  if(a.tab==='pin'||a.tab==='trade'){
    const trade=a.tab==='trade'
    a.b.p.forEach(([t,i],j)=>{
      if(i<0||trade&&t==='Y')return
      opt('aim'+j,(trade?'Trade with ':'Hold ')+target(a,j),trade?'Change places. No fall.':'Stays fixed through the next fall.',trade?(has(a,'twins')?1:3):has(a,'line')?0:1,()=>{
        if(!trade){a.pin=j;c.log('The hook bites.');return}
        const y=a.b.p[index(a.b,'Y')]
        a.b.p[j][1]=y[1]
        y[1]=i
        const tile=a.b.tile[i]
        if(tile==='*'){erase(a.b,i);a.b.got=true}
        if(t==='S'&&a.b.tile[a.b.p[j][1]]==='X')a.b.p[j][1]=-1
        c.log('The space between you turns inside out. Hold until the end of the next fall to claim the field.')
      })
    })
    opt('belay','Cancel the order','',0,()=>c.log('You lower the whistle.'))
    return
  }
  opt('clamp','Hold one body','Fix it through one fall. '+(has(a,'line')?'Free.':'1 breath.'),0,()=>{a.tab='pin';c.log('Line away.')})
  opt('kick','Kick with the short wing','Step Y one free square for 1 breath.',0,()=>{a.tab='kick';c.log('Check the air around you.')})
  if(a.escorts&&!a.called)opt('decoy',a.cover?'Wave the young birds off':'Send the young birds across the guns',a.cover?'Keep their flight for a later fall.':'Cancel all gunfire on the next fall, including shots at falcons. Once per field.',0,()=>{
    a.cover=!a.cover
    c.log(a.cover?'Three little mirrors turn towards the gun pits.':'The birds drop under your wing.')
  })
  opt('trade','Exchange places','Swap with any other body. '+(has(a,'twins')?'1':'3')+' breath.',0,()=>{a.tab='trade';c.log('Choose a body to change places with.')})
  if(!a.ward)opt('ward','Spread steel wings','Block up to 2 on the next hit.',has(a,'armour')?1:2,()=>{a.ward=true;c.log('The breastplate comes up.')})
  if(has(a,'gun')){
    const b=a.b
    for(const d in ways){
      let i=b.p[index(b,'Y')][1]
      while((i=step(b,i,d))>=0){
        if(b.tile[i]==='#')break
        const j=occupied(b,i)
        if(j!==-1){
          if(b.p[j][0]==='F')opt('shoot'+d,'Fire '+ways[d],'Destroy falcon at '+at(b,i)+'. Finish the fall to claim the field.',1,()=>{
            b.p[j][1]=-1;a.score+=3;c.log('A burst of wire and bone.')
          })
          break
        }
      }
    }
  }
}

