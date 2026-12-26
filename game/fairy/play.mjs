import {start,play,status,preview,outcome,signs,beasts,saddle} from './ring.mjs'
import {chases} from './chases.mjs'
import {limit,mastered} from './bridle.mjs'
import {laws,aid} from './tales.mjs'
import {beastFromFrame,outfit,deliver} from './letter.mjs'

// A route through every chase, shared by Jude's in-world hints and replay tests.
export const lines=['g 0k1 g','3l2 g 2k1 g','2l1 g 1l0','0k1 3k1 2k1 2k0',
  '4k3 1k0','g 3k4 1k0 2l4 0k3','1k0 1k5 2l5','g 2k0 0k1 g 2l0']
function recite(d,id){
  return lines[id].split(' ').map((s,i)=>(i+1)+'. '+(s==='g'?'Let them ride.':
    d.riders[s[0]][0]+' and '+d.riders[s[2]][0]+(s[1]==='k'?' swap mounts.':' swap badges.'))).join('\n')
}

// Moth House's awake, travelling companion lends its frame for a stroke.
// The borrowed form stays in this race. No pet object or equipment changes.
export function escort(c){
  const m=c.state.flags.moth,p=m?.pets[m.escort]
  if(!p||p.away||p.sleep>c.hour||!m.team.includes(p.id))return null
  return {name:p.name,k:beastFromFrame[Math.floor(p.kind/6)],l:p.origin==='roof'?p.kind%6:-1}
}
function reset(c,id){
  const f=c.f,p=escort(c)
  f.race={id,eye:-1,undo:[],b:{...start(chases[id],1+Number(c.done('moth:rafter'))+Number(f.vow===1)),
    spare:!!f.aid,aid:f.aid,mount:f.k,pet:p?p.k:-1,heart:p?p.l:-1,coat:c.wears('fairyPockets')?f.l:-1}}
  if(id===7)f.race.team=outfit(c,f.race.b)
}
const titles=['Brought the missing wife ashore','Strung a river between two brothers','Corked the thirteenth knight','Raised the lightning orchard','Gave a wave three days off','Taught a groom to fall','Took the reins of the Wild Hunt','Posted a letter to the wrong side of the world']
const found=(f,b)=>[...new Set(b.r.filter(x=>x.o).map(x=>x.k*6+x.l))].filter(p=>!f.pairs.includes(p))
const combinations=xs=>xs.map(p=>beasts[Math.floor(p/6)]+' / '+signs[p%6]).join(', ')
function land(c){
  const f=c.f,{id,b}=f.race,d=chases[id],newPairs=found(f,b),first=!f.won[id]
  f.won[id]=true;f.pairs.push(...newPairs)
  if(first){
    c.xp(['heart','wild','guile','craft','heart','lore','lore','guile'][id],3)
    c.mark('ride'+id,titles[id]);c.log(d.home)
  }else c.log('The print of the old ride darkens under your hand. A second set of hoof marks runs through the first.')
  if(!c.has('fairyBridle')){
    c.give('fairyBridle')
    c.log('A little bridle hangs from the switch by one thorn. Equip the Foxglove bridle to call wild mounts on the roads. Hare and Milk always answer. Every FREE rider on a winning stroke lends both mount and badge.')
  }
  if(newPairs.length)c.log('New pairs · '+combinations(newPairs)+'.')
  if(id===0&&b.r[2].o&&!f.won[6]&&!f.answer){
    f.answer=true
    c.log('The Queen dismounts too. Jude thrusts the pen at her. “There. You’re free to sign.”\n\n“Free to go,” says the Queen. “If you want me free to sign, bring three witnesses and set me down at zero on the day of the hearing. Mind what badge you leave on me. I shall have to make a law of it.” She goes off up the bank in her stocking feet.')
  }
  for(const i of new Set(newPairs.map(p=>p%6)))if(mastered(f,i)){
    c.mark('silk'+i,'Brought '+signs[i]+' home on every mount')
    c.log(signs[i]+' has ridden every mount. Inspect captured pairs at Whiteclover Ford for a second source of dew.')
  }
  if(f.pairs.length===36)c.mark('cloth','Completed all thirty-six scenes on the bridle')
  if(id===6){
    f.law=b.r[0].l;f.laws[f.law]=true
    const law=laws[f.law]
    c.mark('law'+f.law,law.name);c.log(law.name+'. '+law.text+'\n\n'+law.hint)
  }
  if(id===7)deliver(c,f.race.team)
  if(f.vow===2){c.give('coin',4);c.log('Four pennies from the household purse.')}
  f.dew=limit(f)
  f.race=null;c.move(d.at)
}
export function enter(c,add,id){
  const d=chases[id],f=c.f,p=escort(c),resume=f.race?.id===id
  if(f.race&&!resume)return
  const help=p?' '+p.name+' can lend '+saddle(p.k)+(p.l>=0?' and '+signs[p.l]:'')+'.':''
  add('ride'+id,(resume?'Resume · ':f.won[id]?'Ride again · ':'Ride · ')+d.name,{
    group:'The Wild Hunt',hours:resume?0:1,hint:resume?d.goal:d.hook+help+(id===7?' Earn roof stamps. Take a familiar through to win Penn’s coat.':f.won[id]?' Catch more pairs.':'')
  },()=>{
    if(!resume)reset(c,id)
    c.move('fairyRing')
    c.log(resume?'The horses are still in the air, waiting for a place to put their feet.':d.intro)
  })
}
export function ringScene(c){
  if(!c.f.race)return 'No horses today.'
  const {id,b}=c.f.race,d=chases[id]
  const more=[]
  if(b.spare)more.push(aid[b.aid].name+' once.')
  if(b.pet>=0)more.push('Familiar · '+saddle(b.pet)+' once.')
  if(b.heart>=0)more.push('Paper heart · '+signs[b.heart]+' once.')
  if(b.coat>=0)more.push('Penn’s coat · '+signs[b.coat]+' once.')
  if(id===7&&c.f.race.team.length)more.push('A custom lineup may be impossible. Abandon and restore Penn’s couriers for a known route.')
  if(d.win(b))more.push('You can land now. New pairs · '+(combinations(found(c.f,b))||'none')+'.')
  else if(b.t===d.max)more.push('They have passed. Undo a stroke or call them back for free.')
  if(id===6)more.push(laws[b.r[0].l].name+' · '+laws[b.r[0].l].hint)
  if(c.f.race.song)more.push('Jude’s count from the start ·\n'+recite(d,id))
  return status(d,b)+(more.length?'\n\n'+more.join(' '):'')
}
export function moves(c,add){
  const f=c.f,q=f.race
  if(!q){add('leave','Wade to Whiteclover Ford',{hours:0},()=>{c.move('fairyFord');c.log('You find your footing.')});return}
  const {id,b,eye}=q,d=chases[id],win=d.win(b)
  const btn=(id,label,fn,hint='',group='Hold the switch')=>add(id,label,{hours:0,hint,group},fn)
  const tryIt=(kind,i,j,label,group)=>{
    const n=play(d,b,kind,i,j)
    btn(kind+(j??''),label,()=>{
      q.eye=-1;q.undo.push(b);q.b=n
      const note=outcome(d,b,n)
      c.log(label+'. '+(note||'Hooves strike sparks off the stones.'))
    },preview(d,b,n)+(id===6&&n.r[0].l!==b.r[0].l?' · '+laws[n.r[0].l].name+' · '+laws[n.r[0].l].hint:''),group)
  }
  if(win){
    btn('land','Land the ride',()=>land(c),id===6?'Set the law · '+laws[b.r[0].l].name+'.':'Every free rider lends a mount and badge. Fill the bridle.')
  }else if(b.t<d.max){
    if(eye<0){
      tryIt('go',0,null,'Let them ride')
      b.r.forEach((x,i)=>btn('pick'+i,'Take hold of '+x.name,()=>{
        q.eye=i;c.log('You follow '+x.name+' with the tip of the switch.')
      },'Choose a swap or spell. '+saddle(x.k)+' · '+signs[x.l]+'.'))
      if(b.spare&&b.aid===4)tryIt('wave',0,null,'Salt wives · tide +1')
    }else{
      const x=b.r[eye]
      for(const kind of ['k','l','team']){
        if(kind==='team'&&(!b.spare||b.aid!==1))continue
        const group=kind==='k'?'Exchange mounts · '+x.name:kind==='l'?'Exchange badges · '+x.name:'Rope · exchange both with '+x.name
        b.r.forEach((y,j)=>{
          if(eye===j||y[kind]===x[kind]&&kind!=='team')return
          tryIt(kind,eye,j,y.name+' · '+(kind==='k'?saddle(y.k):kind==='l'?signs[y.l]:beasts[y.k]+' and '+signs[y.l]),group)
        })
      }
      if(b.pins)tryIt('pin',eye,null,'Pin '+x.name+' for this stroke')
      if(b.spare&&b.aid===2)tryIt('wax',eye,null,'Cut '+x.name+' free with wax')
      if(b.spare&&b.aid===3)tryIt('pip',eye,null,'Reflect '+x.name+' through 0')
      if(b.spare&&b.aid===5)tryIt('flight',eye,null,'Call '+saddle(b.mount)+' for '+x.name)
      if(b.pet>=0)tryIt('pet',eye,null,'Familiar · give '+x.name+' '+saddle(b.pet))
      if(b.heart>=0)tryIt('heart',eye,null,'Paper heart · give '+x.name+' '+signs[b.heart])
      if(b.coat>=0)tryIt('coat',eye,null,'Penn’s coat · give '+x.name+' '+signs[b.coat])
      btn('drop','Let go of '+x.name,()=>{q.eye=-1;c.log('The name slips off your tongue.')},'No stroke.')
    }
  }
  if(q.undo.length)btn('undo','Undo the last stroke',()=>{
    q.b=q.undo.pop();q.eye=-1;c.log('From hoof to eye a ripple runs up each animal. There they were.')
  },'Return to stroke '+(b.t-1)+'.','At the water’s edge')
  if(b.t)btn('reset','Call the ride back',()=>{
    const initial=q.undo[0];q.eye=-1;q.undo=[];q.b=initial;c.log('They gallop in a circle and arrive at the start.')
  },'Start over with the same help.','At the water’s edge')
  if(!win&&!q.team?.length)btn('song',q.song?'Quiet Jude’s count':'Ask Jude for a route',()=>{
    q.song=!q.song;c.log(q.song?'She taps a rhythm out against her knee. Count from the very beginning.':'She stops tapping.')
  },q.song?'Hide her solution.':'Reveal one solution from the start. Does not change the ride.','At the water’s edge')
  btn('pause','Step out at '+c.place(d.at).name,()=>{
    c.move(d.at);c.log('You hook the switch on the next moment to keep the ride open.')
  },'Keep this ride and return here to resume.','At the water’s edge')
  btn('quit','Abandon this ride',()=>{
    f.race=null;c.move(d.at);c.log('The last horse fades like the print of a kiss on a glass.')
  },'Return to the crossing. Lose only these strokes.','At the water’s edge')
}
