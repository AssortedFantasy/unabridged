// kin:dream0..4 recover a private hour. kin:night clears the clerk's dream.
// The optional seventh ward comes from cradle:family. kin:tenth sends the
// extra patch back to the Row. Night walks never move the public calendar.
import {dreams} from './dreams.mjs'
import {attend,goodwill,grant} from './care.mjs'
import {homes} from './people.mjs'
export const nightRoom='kinNight'
export const nightPlace={name:'The night nursery',links:['kinPost'],desc:'Six beds under a blue and white counterpane. At the foot of each is a music box, big enough for a pair of walking shoes.'}
export const nightStart=()=>({results:Array(7).fill(-1),kept:[],walk:null,last:-1})
const links=dreams.map(d=>d.ways.split(' ').map(s=>{
  const [ends,raw]=s.split(':')
  return {a:+ends[0],b:+ends[1],g:raw?raw.split('+'):[]}
}))
const route=(d,path)=>path.map(i=>d.rooms[i]).join(' → ')
const where=(path,t)=>path[Math.min(t,path.length-1)]
const done=w=>w.path.at(-1)===0&&w.path.includes(1)
const time=w=>w.path.length-1
const rules=(w,d,g,beat)=>{
  const there=w.echoes.map(p=>where(p,beat))
  if(w.pin>=0)there.push(w.pin)
  return g.map(s=>{
    if(s==='E'||s==='O')return [s==='E'?'even':'odd',beat%2===(s==='O'?1:0)]
    const absent=s.startsWith('!'),r=Number(s.replace('!',''))
    return [(absent?'empty ':'held ')+d.rooms[r],absent?!there.includes(r):there.includes(r)]
  })
}
const saved=f=>f.night.results.slice(0,5).filter(i=>i>=0).length
const access=(c,i)=>i<5||i===5&&saved(c.f)===5||i===6&&c.done('cradle:family')
function support(c,i){
  const h=c.f.houses[i]
  const restored=h?.files[0]?.path===1
  const ally=i<5&&c.f.outreach[i]
  const plus=Number(!!h?.station)+Number(h?.trust>=3)
  return {limit:dreams[i].beats+plus,slots:2+Number(!!(restored||ally)),help:c.done('cradle:nGrown')||!!h?.taught}
}
function introduction(c,w,d){
  const f=c.f,i=w.i
  const first=f.houses[i]?.files[0]
  if(i===6){
    const row=c.state.flags.cradle||{boy:'The younger child',call:'there'}
    return d.start+' '+row.boy+' has brought a candle. Nel is trying to put a name to the shape in the bed. “Is it you, '+row.call+'?”'
  }
  if(i===5)return d.start+(f.pact?' Under the terms of your charter he should have had a relief a long time ago.':f.saturday.taken?' He has crossed the second Saturday out of his diary.':'')
  return d.start+(first?' '+d.old[first.path]:'')
}
function map(w,d){
  return links[w.i].map(({a,b,g})=>{
    const when=rules(w,d,g,1).map(r=>r[0]).join(' + ')
    return d.rooms[a]+' ↔ '+d.rooms[b]+(g.length?' · '+when:'')
  }).join('\n')
}
export function nightNote(f){
  const w=f.night.walk
  if(!w)return ''
  const d=dreams[w.i]
  return 'Night nursery · '+d.title+' · '+d.rooms[w.path.at(-1)]+' · Beat '+time(w)+'/'+w.limit+'. '
}
export function nightScene(c){
  const f=c.f,n=f.night,w=n.walk
  if(!w)return [
    '“There are people who can’t sleep for the time they’ve missed,” says the clerk. “I put a little of it aside at night. Could you walk them through to the other end?”',
    saved(f)+'/5 households · '+n.kept.length+' keepsakes. No calls required. The night work leaves the public season alone.',
    saved(f)<5?'Recover five hours to give the clerk a night off.':n.results[5]<0?'There is a sixth box ticking away behind his chair.':'The window is open to let in a little dawn.',
    c.done('cradle:family')&&n.results[6]<0?'A seventh bed has arrived from Damson Row.':''
  ].filter(Boolean).join('\n\n')
  const d=dreams[w.i],t=time(w),here=w.path.at(-1),first=!t&&!w.echoes.length&&w.pin<0
  const out=[d.title+' · '+d.rooms[here]+' · Beat '+t+'/'+w.limit+' · Echoes '+w.echoes.length+'/'+w.slots]
  if(w.show)return out.concat([map(w,d),'Conditions use echo positions on arrival. Wait is one beat. Recorded walks always replay, then stop on their last step.',...w.echoes.map((p,j)=>'Echo '+(j+1)+' · '+route(d,p)),'You · '+route(d,w.path)]).join('\n\n')
  if(first)out.push(introduction(c,w,d))
  if(done(w))out.push(d.ask)
  else out.push((w.path.includes(1)?'Bring the hour back to '+d.rooms[0]+'.':'Reach '+d.rooms[1]+' for '+d.hour+', then return to '+d.rooms[0]+'.')+' '+(w.path.includes(2)?'Carrying '+d.relic+'.':'Optional · '+d.relic+' in '+d.rooms[2]+'.'))
  if(first)out.push('Walk to a switch, then record your steps. You’ll start over with an echo repeating them. It stays where it ends. Doors look for echoes on the beat you enter. You can wait, undo and rehearse freely.')
  if(w.echoes.length||w.pin>=0)out.push(w.echoes.map((p,j)=>'Echo '+(j+1)+' · '+d.rooms[where(p,t)]+' → '+d.rooms[where(p,t+1)]).concat(w.pin>=0?['Helper holding '+d.rooms[w.pin]]:[]).join('\n'))
  if(t&&!done(w))out.push('You · '+route(d,w.path))
  return out.join('\n\n')
}
function finish(c,w,d,k){
  const f=c.f,n=f.night,i=w.i
  const keeps=w.path.includes(2)
  n.results[i]=k;n.walk=null
  c.log(d.choices[k][1])
  if(keeps){n.kept.push(i);f.study++;c.log(d.after)}
  if(i<5){
    attend(f,i,2);goodwill(f.houses[i],k?1:2);grant(f,k?3:1)
    c.mark('dream'+i,'Returned '+d.hour+' to '+d.who)
    if(saved(f)===5)c.log('The clerk has fallen asleep on the counter. His music box is playing backwards.')
  }else if(i===5){
    c.give('kinSlippers');c.mark('night','A night off for Robin')
    c.log('The pair of boots under your bed has become a pair of blue slippers. You can now work a night watch in the nursery each day.')
  }else{
    c.give('kinPillow');c.mark('tenth','The tenth patch')
    c.log('One extra square. Take it home to Damson Row.')
  }
  c.xp('lore',2)
}
function watch(c,add){
  const f=c.f,n=f.night
  if(n.results[5]<0||n.last===c.day)return
  const dorm=n.results[5]===1
  if(dorm)add('dorm','Open the dormitory',{hours:3,hint:'Once a day. Remove one drift everywhere, without making visits.'},()=>{
    n.last=c.day
    f.drift=f.drift.map(x=>Math.max(0,x-1));c.log('The sound of people sleeping spreads out across the five houses like a tide.')
  })
  else for(const [i,h] of homes.entries())add('watch'+i,'Watch over '+h.short,{group:'Robin’s watch',hours:2,hint:'Once a day. Visit and clear up to four drift. Gain one trust.'},()=>{
    n.last=c.day;attend(f,i,4);goodwill(f.houses[i],1);c.log('You find '+h.visitor+' reading in bed. You sit together until dawn.')
  })
}
export function nightActions(c,add){
  const f=c.f,n=f.night,w=n.walk
  if(!w){
    for(const [i,d] of dreams.entries())if(access(c,i)&&n.results[i]<0){
      const {slots,limit,help}=support(c,i)
      add('dream'+i,d.title,{hint:d.who+' · '+limit+' beats, '+slots+' echoes'+(help?', a helper':'')+'.'},()=>{
        n.walk={i,echoes:[],path:[0],pin:-1,show:false,slots,limit,help}
        c.log('You put your shoes in the little box. It plays a note for each of your feet.')
      })
    }
    return watch(c,add)
  }
  const d=dreams[w.i],t=time(w),here=w.path.at(-1)
  const act=(id,label,hint,fn,disabled='')=>add('night'+id,label,{hours:0,hint,disabled,group:'Music box'},fn)
  if(w.show)return act('Map','Put the plan away','',()=>{w.show=false;c.log('You fold the paper.')})
  if(done(w))for(const [k,[label]] of d.choices.entries()){
    const bonus=w.path.includes(2)?' Keepsake · one study leaf.':' Leave the keepsake behind.'
    const what=w.i<5?'Visit, remove 2 drift. '+(k?'1 trust, 3 funds.':'2 trust, 1 fund.'):w.i===5?(k?'Ease drift in all houses once daily.':'Watch over one house per day.'):k?'Keep a Sunday for family walks.':'Keep a Sunday for private talks.'
    add('wake'+k,label,{hint:what+bonus},()=>finish(c,w,d,k))
  }
  if(t<w.limit&&!done(w)){
    for(const {a,b,g} of links[w.i]){
      if(a!==here&&b!==here)continue
      const j=a===here?b:a
      const req=rules(w,d,g,t+1)
      const need=req.filter(r=>!r[1]).map(r=>r[0])
      add('step'+j,'Walk to '+d.rooms[j],{hours:0,group:'Beat '+(t+1),hint:req.map(r=>r[0]).join(' + '),disabled:need.length?'Need '+need.join(' + '):''},()=>{
        const first=!w.path.includes(j);w.path.push(j)
        c.log(first&&j===1?d.find:first&&j===2?'You tuck away '+d.relic+'.':'Your shoes touch down at '+d.rooms[j]+'.')
      })
    }
    add('nightWait','Wait one beat',{hours:0,group:'Beat '+(t+1)},()=>{w.path.push(here);c.log('The comb of the music box plucks one tooth.')})
  }
  if(t){
    if(w.echoes.length<w.slots)act('Record','Record this walk','Keep the steps, go back to the start. Your echo holds the final room.',()=>{
      w.echoes.push(w.path);w.path=[0];c.log('A pair of shoes starts out on its own.')
    })
    if(w.help&&w.pin<0)act('Pin','Ask someone to stay at '+d.rooms[here],'A helper holds this room from beat one. Start your walk again.',()=>{
      w.pin=here;w.path=[0];c.log((c.done('cradle:nGrown')?'Nel':'A trained visitor')+' sits down to watch the door.')
    })
    act('Undo','Undo a step','',()=>{w.path.pop();c.log('A note goes back into the box.')})
    act('Again','Restart your walk','Keep all echoes.',()=>{w.path=[0];c.log('You slip back into your shoes.')})
  }else{
    if(w.echoes.length)act('Recall','Edit the last echo','Resume that walk at its final step.',()=>{w.path=w.echoes.pop();c.log('The empty shoes settle around your feet.')})
    if(w.pin>=0)act('Free','Relieve the helper','',()=>{w.pin=-1;c.log('Your helper goes home.')})
  }
  act('Map','Study the floor plan','See all doors and recorded walks.',()=>{w.show=true;c.log('You unfold a plan in blue pencil.')})
  act('Clue','Ask for a route','A possible solution from the beginning.',()=>c.log(d.trace))
  act('Out','Leave this dream','Forget these walks. You can choose any unfinished dream.',()=>{n.walk=null;c.log('The sleeper turns over. You put the lid on the box.')})
}
