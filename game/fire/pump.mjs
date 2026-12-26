// The pump is a separate tactical clock. Holds an immutable snapshot of
// response gear and city layout. No other system advances this clock.
const wind={E:1,W:-1,N:-3,S:3}
const grid=[1,2,3,4,5,6,7,8,9]
export const hose={north:[1,2,3],middle:[4,5,6],south:[7,8,9],west:[1,4,7],centre:[2,5,8],east:[3,6,9]}
const arrows={E:'east',W:'west',N:'north',S:'south'}
export function step(i,d){
  const j=i+wind[d]
  if(j<1||j>9||d==='E'&&i%3===0||d==='W'&&i%3===1)return 0
  return j
}
export function create(site,gear){
  return {id:site.id,heat:[0,...site.heat],at:5,spots:[...site.spots],hand:[],won:[],turn:0,jet:'',...gear}
}
// A Neverday pattern is a copy in the brigade's own iron. The pony moves
// after the runner and can carry a second load from a different corner.
function trotAfter(p,heat,spots,won,site){
  const t=p.trot
  if(!t)return {trot:null,line:''}
  let {at,program,index,gear}=t,bag=t.bag.slice(),log=[]
  const stride=gear.includes('S')&&p.turn%3===0?2:1
  for(let i=0;i<stride;i++){
    const ch=program[index++%program.length],dest=ch==='.'?at:step(at,ch)
    if(!dest||heat[dest]===3&&!gear.includes('P')){
      log.push('blocked');continue
    }
    at=dest
    if(at===5&&bag.length){
      log.push('landed '+labels(site,bag));won.push(...bag);bag=[]
    }else for(const [j,k] of spots.entries())if(k===at&&bag.length<1+Number(gear.includes('H'))){
      spots[j]=0;bag.push(j);log.push('took '+site.objects[j])
    }
  }
  return {trot:{...t,at,index,bag},line:' '+t.name+' → '+at+(log.length?' · '+log.join(', '):'')+'.'}
}
export function spray(p,key){
  const h=p.heat.slice()
  if(key)for(const k of hose[key])h[k]=Math.max(0,h[k]-p.power)
  return h
}
const gust=(p,site)=>site.wind[p.turn%site.wind.length]
function spread(p,site,h){
  const a=[...h],direction=gust(p,site)
  for(const i of grid){
    if(h[i]<2)continue
    const j=step(i,direction)
    if(j&&j!==5)a[j]=Math.min(3,a[j]+1)
  }
  const spark=site.sparks[p.turn]
  if(spark)a[spark]=Math.min(3,a[spark]+1)
  return a
}
const labels=(site,ids)=>ids.map(i=>site.objects[i]).join(', ')||'none'
export function move(p,site,dest){
  const wet=spray(p,p.jet)
  if(wet[dest]===3)return null
  const heat=spread(p,site,wet),hand=p.hand.slice(),spots=p.spots.slice(),won=p.won.slice()
  let at=dest,text='Room '+dest+'.',recall=p.recall
  if(dest===5&&p.at!==5&&!Object.keys(wind).some(d=>step(p.at,d)===5))recall--
  if(heat[dest]===3){
    at=5;text+=' Flashover! The belt reels you back. Cargo stays in the room.'
    hand.forEach(i=>{spots[i]=dest});hand.length=0
  }else if(at===5&&hand.length){
    text+=' Landed '+labels(site,hand)+'.'
    won.push(...hand);hand.length=0
  }else if(at!==5){
    for(const [i,k] of spots.entries())if(k===at&&hand.length<p.cap){
      hand.push(i);spots[i]=0;text+=' Took '+site.objects[i]+'.'
    }
  }
  const {trot,line}=trotAfter(p,heat,spots,won,site)
  return {next:{...p,at,heat,hand,won,spots,recall,trot,water:p.water-Number(!!p.jet),turn:p.turn+1,jet:''},text:text+line}
}
const clock=(p,site)=>site.beats+p.extra-p.turn
const diagram=(p,h)=>[1,4,7].map(i=>[i,i+1,i+2].map(k=>k+(k===5?' base':' heat '+h[k])+(p.at===k?' YOU':'')+(p.spots.includes(k)?' *':'')).join('  |  ')).join('\n')
const change=(was,now)=>grid.filter(k=>was[k]!==now[k]).map(k=>k+' to '+now[k]).join(', ')||'no change'
export function picture(p,site){
  const wet=spray(p,p.jet),spark=site.sparks[p.turn]
  return site.name+' · '+clock(p,site)+' moves left · '+p.water+' water · carry '+p.cap+' · '+p.recall+' recalls. Land '+site.goal+' at base.\n\n'+
    diagram(p,wet)+'\n\n'+p.spots.map((k,i)=>k?'* '+k+' '+site.objects[i]:'').filter(Boolean).join(' · ')+
    '\nCarrying '+labels(site,p.hand)+' · safe '+labels(site,p.won)+'.\n\n'+
    (p.trot?p.trot.name+' in '+p.trot.at+' · '+labels(site,p.trot.bag)+' · next '+p.trot.program[p.trot.index%p.trot.program.length]+' on '+p.trot.program+'.\n\n':'')+
    'Jet '+(p.jet||'off')+' · wind '+arrows[gust(p,site)]+(spark?' · spark at '+spark:'')+'. After moving · '+change(wet,spread(p,site,wet))+'.\n\n'+
    'Set one jet before moving to cut '+p.power+' heat along its line. Heat 2 or 3 throws one spark downwind. Heat 3 blocks entry. A flashover in your room drops the cargo there and sends you to base.'
}
export function play(c,add,p,site,commit){
  const choices=Object.keys(wind).map(d=>step(p.at,d)).filter(Boolean)
  if(p.at!==5&&p.recall&&!choices.includes(5))choices.push(5)
  choices.push(p.at)
  for(const k of choices){
    const r=move(p,site,k)
    const recall=k===5&&p.at!==5&&p.recall&&r&&r.next.recall<p.recall
    add('brigStep'+k,k===p.at?'Hold position':recall?'Ring the recall bell':'Enter '+k,{group:'Fire belt',hours:0,hint:r?.text,disabled:r?'':'Heat 3. Set a jet first.'},()=>{
      c.log(r.text);commit(r.next,clock(r.next,site)===0||r.next.won.length===site.objects.length)
    })
  }
  if(p.water){
    for(const [key,line] of Object.entries(hose)){
      if(p.jet===key)continue
      const wet=spray(p,key)
      add('brigJet'+key,'Aim at '+line.join('–'),{hours:0,group:'Pump',hint:'1 water on moving. Heat · '+change(p.heat,wet)+'. Then wind and sparks · '+change(wet,spread(p,site,wet))+'.'},()=>{
        p.jet=key;c.log('The jet covers '+line.join('–')+'. Water runs when you move.')
      })
    }
    if(p.jet)add('brigDry','Shut off the jet',{group:'Pump',hours:0},()=>{p.jet='';c.log('The hose goes slack.')})
  }
  add('brigExit','Wind in the belt',{group:'Fire belt',hours:0,hint:'Finish with the cargo already safe at base.'},()=>commit(p,true))
}
