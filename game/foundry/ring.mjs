import {kit,parts,bill,bins,stock,need} from './cast.mjs'

// A load is keyed by its source. Stocks are keyed by the same letter at
// their destination. A shift is explicit, never runs on global travel.
const ring='ABCDEFGH'
const goods={
  A:['coal','D',''],B:['pears','F',''],C:['oil','G',''],D:['iron','H','A'],
  E:['letters','A','G'],F:['dinners','G','B'],G:['lit windows','E','FC'],H:['returns','A','D']
}
export const fresh=()=>({A:0,B:0,C:0,D:0,F:0,G:0})
export const depot=()=>({team:[],pick:0,stores:fresh(),pulse:0,mail:0,loads:0,lit:0,meet:false})
const fits={
  S:'One extra step each pulse.',R:'Two extra steps if empty after loading at the start.',
  H:'Carry two lots together.',P:'Haul iron and returns on odd pulses too.',
  F:'Cross the E–F flood on odd pulses too.',B:'Ring for a free second lot from a working mill when it has only one. Fit a hook too.'
}
const freight=p=>p.load?p.n+' '+goods[p.load][0]+' → '+goods[p.load][1]:'empty'
const card=p=>p.name+' · '+(p.out?'camera tour · ':'')+p.at+(p.dir===1?' →':' ←')+' '+(p.route||'parked')+' · '+freight(p)+' · '+(bill(p.gear)||'bare')+(p.strip?' · '+p.strip:'')
const inventory=s=>'D coal '+s.A+' · F pears '+s.B+' · G dinners '+s.F+', oil '+s.C+' · E windows '+s.G+' · H iron '+s.D
const routeText='Clockwise A B C D E F G H then A. Empty ponies load at marked letters only. Deliver at the destination even if unmarked. One stop per step. Ponies move in stable order.\n\nA coal → D iron → H returns → A charges. B pears → F dinners and C oil both feed G. A dinner and oil make one lit window → E letters → A. Mills need one incoming lot of each kind per load unit. On odd pulses iron and returns stand still and the E–F crossing shuts.'
const horse=(i,name)=>({name,at:['A','B','C'][i],route:['ADH','BFG','C'][i],dir:1,gear:'',load:'',n:0})
export function stable(c){
  const f=c.f,p=f.team[f.pick]
  return bins(f)+'\n\n'+(p?f.team.map((t,i)=>(i===f.pick?'Selected · ':'')+card(t)).join('\n')+'\n\nEach pony takes two extras. They unclip intact. Set pickup letters here and run the string at the dispatch drum.':'Pour the pony line next door for one of each part. The first pony comes trained to carry coal, iron and returns around the ring.')
}
export function saddles(c,add){
  const f=c.f,i=f.team.length,p=f.team[f.pick]
  if(i<3){
    const missing=need(f,kit)
    add('build','Assemble pony '+(i+1),{hours:2,hint:'One of each part. Starts at '+card(horse(i,['Ada','Trifle','Widower'][i]))+'.',disabled:missing?'Need '+missing+'.':'',input:{label:'Stable name',initial:['Ada','Trifle','Widower'][i],limit:18}},answer=>{
      const t=horse(i,answer||['Ada','Trifle','Widower'][i])
      f.team.push(t);f.pick=i;stock(f,kit,-1);c.xp('craft',2)
      c.log(['Nim files the edges off four little teeth. “They used to catch on the nose bag. No need for one now, of course.” She fastens the bag anyway. Your first circuit will pay in charges.','The second animal goes straight for the first one’s mane, looking for fleas. Nim cries a little over this.','The third animal smells the pears on the loaded wagons and tears its own stall door off. Four rivets and a promise set matters straight.'][i]+' '+t.name+' is ready at the dispatch drum.')
      if(!i)c.mark('stable','Put a brass pony on the Neverday ring')
    })
  }
  if(!p)return
  for(const [j,q] of f.team.entries())if(q!==p)add('pick'+j,'Select '+q.name,{hours:0},()=>{f.pick=j;c.log(card(q))})
  if(p.out)return
  add('orders','Change pickups for '+p.name,{hours:0,input:{label:'Any of A–H, or a dash to park empty',initial:p.route||'-',limit:20},hint:'Only the stops matter. ADH brings charges. Try BEFG and C together for letters.'},answer=>{
    const a=answer.toUpperCase().replace(/[ ,]/g,'')
    if(!/^([A-H]+|-)$/.test(a)||a==='-'&&p.load)return c.log('Use pickup letters A to H. Only empty ponies can park.')
    p.route=[...ring].filter(x=>a.includes(x)).join('');c.log(card(p))
  })
  add('turn','Reverse '+p.name,{hours:0,hint:'Change direction even mid-delivery.'},()=>{p.dir*=-1;c.log(card(p))})
  if(!p.load)add('place','Lead '+p.name+' to a station',{input:{label:'Station A–H',initial:p.at,limit:1},hint:'Set the starting position of an empty pony.'},a=>{
    if(!a||!ring.includes(a.toUpperCase()))return c.log('Choose a station A–H.')
    p.at=a.toUpperCase();c.log(card(p))
  })
  else add('unload','Leave the freight on the siding',{hours:0,hint:'Lose the load. Free the pony for parking or refitting.'},()=>{p.load='';p.n=0;c.log('The porters take their pick of what’s on the wagon.')})
  for(const [k,desc] of Object.entries(fits)){
    const on=p.gear.includes(k)
    if(!on&&p.gear.length===2)continue
    add('fit'+k,(on?'Return ':'Fit ')+parts[k],{group:p.name+' · fittings',hours:0,hint:desc,disabled:on?(p.load&&k==='H'&&p.n>1?'Unload before removing this hook.':''):f.stock[k]?'':'Cast one more.'},()=>{
      p.gear=on?p.gear.replace(k,''):p.gear+k;stock(f,k,on?1:-1);c.log(card(p))
    })
  }
  add('map','Read the station list',{hours:0},()=>c.log(routeText))
}

function take(p,s){
  if(p.load||!p.route.includes(p.at))return
  const deps=[...goods[p.at][2]],cap=p.gear.includes('H')?2:1
  const n=Math.min(cap,...deps.map(x=>s[x]))
  if(n<1)return
  for(const d of deps)s[d]-=n
  p.load=p.at;p.n=n===1&&cap===2&&p.gear.includes('B')?2:n
}
// Per pulse: take goods at origin, then step repeatedly, unloading on
// arrival and loading again only if another step remains.
export function run(f,count){
  const team=f.team.map(p=>({...p})),s={...f.stores}
  const dog=f.dog?{...f.dog}:null
  const walkers=dog?[...team,dog]:team
  const result={team,dog,stores:s,pulse:f.pulse,mail:0,loads:0,lit:0,meet:false,log:[],wire:[]}
  for(let n=0;n<count;n++){
    const odd=++result.pulse%2
    let home=''
    for(const p of walkers){
      if(!p.route||p.out)continue
      const signal=p.strip?.[(result.pulse-1)%p.strip.length]
      if(signal==='-'){
        if(count===1)result.log.push(p.name+' waits at '+p.at)
        continue
      }
      if(signal==='U')p.dir*=-1
      const has=k=>p.gear.includes(k)
      if(signal!=='X')take(p,s)
      const speed=1+Number(has('S'))+2*Number(has('R')&&!p.load)
      let note=''
      for(let j=0;j<speed;j++){
        if(j&&signal!=='X')take(p,s)
        const dest=ring[(ring.indexOf(p.at)+p.dir+8)%8]
        if(odd&&['D','H'].includes(p.load)&&!has('P')){note+=' · heavy';break}
        if(odd&&['EF','FE'].includes(p.at+dest)&&!has('F')){note+=' · flood';break}
        p.at=dest
        if(!p.load||p.at!==goods[p.load][1])continue
        const k=p.load
        if(k==='H'){result.loads+=p.n;home+=k}
        else if(k==='E'){result.mail+=p.n;home+=k}
        else {s[k]+=p.n;if(k==='G')result.lit+=p.n}
        note+=' · delivered '+p.n+' '+goods[k][0]
        p.load='';p.n=0
      }
      if(count===1)result.log.push(p.name+' at '+p.at+note)
    }
    if(home.includes('H')&&home.includes('E'))result.meet=true
    if(home)result.wire.push([n+1,home.includes('H')?(home.includes('E')?'together':'iron'):'post'])
  }
  return result
}
const total=(n,word)=>n+' '+word+(n===1?'':'s')
export const show=r=>total(r.loads,'charge')+' · '+total(r.lit,'window')+' · '+total(r.mail,'letter')+(r.meet?' · joined arrival':'')
export function dispatch(c){
  const f=c.f
  if(!f.team.length)return 'First pour the pony line at the casting floor. Assemble a pony in the stable.'
  const gap=f.lit&&!f.mail&&!f.dog&&!f.team.some(p=>p.route.includes('E'))?'\n\nWindows are piling up at E. Give a pony E pickups in the stable. The pony that delivers the windows is in a good spot to take the post.':''
  return 'Next pulse '+(f.pulse+1)+' · lifetime '+show(f)+'.\n'+inventory(f.stores)+'\n\n'+f.team.map(card).join('\n')+(f.dog?'\nBeam · '+f.dog.at+' → E · '+freight(f.dog)+' · swims the flood':'')+gap+'\n\n'+routeText
}
export function drive(c,add){
  const f=c.f
  if(!f.team.length)return
  for(const n of [1,4,8,16]){
    const r=run(f,n)
    add('run'+n,'Run '+n+' pulse'+(n===1?'':'s'),{hours:Math.ceil(n/4),disabled:f.dog||f.team.some(p=>p.route&&!p.out)?'':'All parked or on tour.',hint:show(r)+(n===1?' · '+r.log.join('. '):'')},()=>{
      const first=!f.mail&&r.mail,meet=!f.meet&&r.meet
      f.team=r.team;f.dog=r.dog;f.pulse=r.pulse;f.stores=r.stores
      f.loads+=r.loads;f.feed+=r.loads;f.mail+=r.mail;f.lit+=r.lit;f.meet||=r.meet
      c.log((r.log.length?r.log.join('. ')+'. ':'')+'This run · '+show(r)+'.')
      if(f.laws.includes('shares')){
        f.dividend+=r.loads
        const n=Math.floor(f.dividend/3)
        if(n){f.dividend%=3;c.give('coin',n);c.log('The works pay '+n+' coin in dividends.')}
      }
      if(f.laws.includes('pension')){
        f.relief+=r.mail
        const n=Math.floor(f.relief/4)
        if(n){f.relief%=4;c.give('iron',n);c.log('Your share of the mutual · '+n+' iron.')}
      }
      if(f.loads&&!c.done('foundry:returns')){
        c.mark('returns','Brought the first returns to the headstock')
        c.log('Hot iron from H, stamped with a date seven years out. On the other side somebody has scratched a grocery list. Nim points to the line for pears. “My wife’s writing.” Try pickups BEFG and C together to bring letters home.')
      }
      if(first){
        c.mark('post','Reopened the post from Neverday')
        c.log('A letter on onion skin. “Dear Nim. I was not among the dead. We had a vote on what to do with the meat in the icehouse. It went against me. The dates here make no sense. Will you come down?” Take the letters to the wages office.')
      }
      if(meet){
        c.mark('join','Ran letters and returns into Crown on one pulse')
        c.log('Two wagons come in under the same stroke of the bell. Through the space between them you see a railway platform thronged with people in bright clothes. A man on a crate is mending the station clock.')
      }
    })
  }
  add('forecast','Trace the next eight pulses',{hours:0,hint:'See stops, loads and deliveries. No time passes.'},()=>{
    let t=f
    const lines=[]
    for(let i=1;i<=8;i++){
      t=run(t,1)
      lines.push(t.pulse+' · '+t.log.join(' / '))
    }
    c.log(lines.join('\n'))
  })
}
