import {order,letter,ring,cases} from './cases.mjs'
import {chambers,access} from './chambers.mjs'

const words=[
  ['Bite for 2 per tooth, +2.','Also block 2.','Also hit for 3.'],
  ['Hit per tooth and plant one on both sides.','Block 3.','Plant one opposite. Hit for 3 more.'],
  ['Hit per tooth and heal up to 4.','Heal 2 more.','Double the hit.'],
  ['Hit for 2 and block per tooth.','Block 3 more.','Hit for every point blocked by the Goat.'],
  ['Hit for the teeth and stop both mouths. They eat nothing.','Hit for 3 more.','Add 2 teeth opposite.'],
  ['Hit per tooth, plus 2 per empty bowl.','Heal 3.','Add 3 to the hit.']
]
const name=i=>cases[order[i]].people[0].name
const fate=(f,i)=>f.results[order[i]]
export const setup=(f,k)=>({
  key:k,turn:0,hp:chambers[k].body,life:17,field:[...chambers[k].teeth],
  back:2+(f.carvings.includes('hook')?2:0),snares:0,closed:-1,last:-1,
  seed:f.carvings.includes('comb'),coal:f.carvings.includes('coal'),mirror:f.carvings.includes('mirror')
})
const intent=b=>chambers[b.key].plan[b.turn%chambers[b.key].plan.length]
const mouth=b=>{
  const [i,n]=intent(b)
  return letter(i)+' for '+n+(b.key==='hour'?' and '+letter(ring(i+3))+' for 3':'')
}
const bowls=b=>b.field.map((n,i)=>letter(i)+' '+n+(b.closed===i?' shut':'')).join(' · ')
function legend(f){
  return words.map(([rule,safe,cut],i)=>{
    const v=fate(f,i)
    return letter(i)+' · '+name(i)+' · '+(v?rule+' '+(v==='tight'?safe:cut):'Unheard. Hit per tooth until you settle this petition.')
  }).join('\n')
}
function season(b){
  const s=chambers[b.key]
  return b.key==='nest'&&b.hp*2<=s.body?-1:s.tide||0
}
function stroke(f,b,at,dir){
  const u={...b,turn:b.turn+1,field:[...b.field],closed:-1},teeth=u.field
  let count=teeth[at],i=at
  teeth[i]=0
  for(let j=0;j<count;j++){i=ring(i+dir);teeth[i]++}
  if(dir<0)u.back--
  const n=teeth[i],v=fate(f,i),free=v==='loose',k=b.key
  const [mouth,power]=intent(b),opposite=ring(mouth+3)
  let hit=n,block=0,heal=0,still=false,extra=''
  if(v)switch(i){
    case 0:hit=n*2+2+(free?3:0);block=free?0:2;break
    case 1:
      teeth[0]++;teeth[2]++
      if(free){teeth[4]++;hit+=3}else block=3
      break
    case 2:heal=Math.min(4,n)+(free?0:2);if(free)hit*=2;break
    case 3:block=n+(free?0:3);hit=2+(free?n:0);break
    case 4:still=true;if(free)teeth[1]+=2;else hit+=3;break
    case 5:hit+=2*teeth.filter(x=>!x).length+(free?3:0);heal=free?0:3;break
  }
  if(k==='mint'&&i!==mouth)hit=Math.max(0,hit-3)
  if(k==='nest'&&i===b.last)hit=Math.floor(hit/2)
  if(i===mouth){hit+=3;extra=' · mouth +3'}
  if(k==='ember'&&i!==mouth){
    const wind=Math.min(3,teeth[mouth])
    teeth[mouth]-=wind;teeth[ring(mouth+1)]+=wind
  }
  u.last=i;u.hp=Math.max(0,u.hp-hit)
  u.life=Math.min(17,u.life+heal)
  let bite=0
  if(u.hp&&!still){
    bite=Math.max(0,power-teeth[mouth]);teeth[mouth]=0
    if(k==='hour'){bite+=Math.max(0,3-teeth[opposite]);teeth[opposite]=0}
    if(k==='yard'&&b.turn%2===0)u.closed=mouth
    u.life=Math.max(0,u.life-Math.max(0,bite-block))
  }
  if(k==='yard')teeth[opposite]++
  if(k==='mint'&&u.turn%3===0)teeth[opposite]+=3
  const tide=season(u)
  if(tide)u.field=teeth.map((_,j)=>teeth[ring(j-tide)])
  const lost=u.hp&&(u.life<=0||u.turn>=12||(!u.field.some(Boolean)&&!u.seed&&!u.coal))
  const result=!u.hp?'win':lost?'lost':''
  return {
    b:u,result,target:i,
    hint:letter(i)+' '+name(i)+' ×'+n+extra+' · Hit '+hit+(still?' · Stifle':'')+(heal?' · Heal '+heal:'')+(block?' · Block '+block:'')+
      ' · Breath → '+u.life+' · Foe → '+u.hp+(result?' · '+result:'')
  }
}
export function options(f,b){
  const plans=[]
  for(const d of [1,-1])if(d>0||b.back)for(let i=0;i<6;i++)if(b.field[i]&&b.closed!==i){
    const plan=stroke(f,b,i,d)
    const dir=d>0?'Forward':'Back'
    plans.push({...plan,id:'sow'+dir+i,label:letter(i)+' → '+letter(plan.target)+' · '+name(plan.target),group:d>0?'Sow forward':'Sow backwards ('+b.back+')'})
  }
  return plans
}
export function dreaming(f){
  const b=f.dream,s=chambers[f.room]
  if(!b)return s?s.first+'\n\n'+s.rule:'Behind the lid there is no bottom to the bed. Six bowls come up in a cradle, each with a tooth inside. The names of your petitioners are written underneath. Look into a bowl to enter an old nightmare.'
  const wish=s.wish<0||f.names.includes(b.key)?'':' Win at '+letter(s.wish)+' for '+name(s.wish)+'’s memory.'
  const tip=b.key==='hour'&&!f.results.bell?'Two mouths each beat. Hear Alice’s petition to learn how to stop them both.':s.rule
  return 'Beat '+(b.turn+1)+'/12 · Breath '+b.life+'/17 · '+s.enemy+' '+b.hp+' · Biting '+mouth(b)+'\n\n'+bowls(b)+'\n\nTake all from one bowl and drop one per bowl around the ring. The last bowl acts with its new total. Finish at the first mouth for +3 damage. Teeth at a mouth block 1 each, then vanish.\n\n'+tip+wish
}
function win(c,b){
  const f=c.f,s=chambers[b.key],first=!f.won[b.key]
  f.dream=null;f.room=''
  if(first){
    f.won[b.key]=order[b.last]
    c.mark('under'+b.key,'Under the bed · '+s.name)
    c.log(s.win)
    c.xp('lore',3)
    if(b.key==='ember'){
      f.carvings.push('coal');c.give('curseSpark')
      c.log('You can now fill empty bowls with fire once per nightmare. Take the white spark to Amar.')
    }
    if(b.key==='nest'){
      c.give('curseFace')
      c.log('Your double has left a mask at the foot of your bed. Come back to the rookery to decide how you will live together.')
    }
  }else c.log('You find yourself at the foot of the bed again with a little sand between your toes.')
  if(s.wish===b.last&&!f.names.includes(b.key)){
    f.names.push(b.key)
    c.log(s.echo+'\n\nThat memory is yours now. One piece of witch ivory and a new way to write in the red book.')
    c.give('curseIvory');c.xp('heart',2)
    c.mark('name'+b.key,'Heard '+name(s.wish)+' beneath the house')
    if(f.names.length===6)c.mark('remember','Knew every name the bed remembered')
  }
}
export function dream(c,add){
  const f=c.f,b=f.dream,k=f.room,s=chambers[k],group='Under the bed',zero={group,hours:0}
  if(!b&&!s){
    for(const [id,room] of Object.entries(chambers))if(access(c,id)){
      const aim=room.wish>=0&&!f.names.includes(id)?' Finish at '+letter(room.wish)+' with '+name(room.wish)+' for a memory.':''
      add('enter'+id,(f.won[id]?'Recall ':'Look into ')+room.name,{...zero,hint:room.body+' strength.'+aim},()=>{f.room=id;c.log(room.first)})
    }
    if(f.won.nest)add('echoes','Read back the names',{...zero},()=>{
      c.log(f.names.map(id=>chambers[id].echo).join('\n\n')||'Win with a witness at the last strike to recover a name.')
    })
    if(f.won.mint&&f.won.hour&&Object.keys(f.results).length<6)
      add('need','The empty nest',{...zero,disabled:'Settle all six petitions.'},()=>{})
    return
  }
  if(!b){
    add('sink','Sit down at the bowls',{group,hint:'Twelve beats. Win before your breath runs out. Retry freely.'},()=>{
      f.dream=setup(f,k)
      c.log('Teeth clatter into six little dishes.\n\n'+legend(f))
    })
    add('wake','Choose another bowl',zero,()=>{f.room='';c.log('You fish your hand out of the dream.')})
  }else{
    for(const move of options(f,b)){
      add(move.id,move.label,{group:move.group,hint:move.hint,hours:0},()=>{
        f.dream=move.b;c.log(move.hint+'.')
        if(move.result==='win')win(c,move.b)
        if(move.result==='lost'){
          f.dream=null;c.log('Mother Dight pulls you gasping out of the dark. “You were making a sound like a little steam engine.” You can try again.')
        }
      })
    }
    if(b.seed)add('comb','Comb one tooth into each bowl',{...zero,hint:'Once per dream. No beat.'},()=>{
      b.seed=false;b.field=b.field.map(x=>x+1);c.log('The teeth of the comb fall out one by one.')
    })
    if(b.coal)add('flare','Fill all empty bowls with coals',{...zero,hint:'Plant 3 teeth in each empty bowl. Once, no beat.'},()=>{
      b.coal=false;b.field=b.field.map(x=>x||3);c.log('White fire goes up along the empty places.')
    })
    if(b.mirror)add('mirror','Turn all six bowls end for end',{...zero,hint:'Exchange A with F, B with E and C with D. Once, no beat.'},()=>{
      b.mirror=false;b.field.reverse();c.log('Your hands and their reflections change places.')
    })
    add('surface','Leave the nightmare',{...zero,hint:'Start this fight over.'},()=>{f.dream=null;c.log('You blow all your breath out at once and shoot up through the slats.')})
  }
  add('laws','Read the six bowl powers',zero,()=>c.log(legend(f)))
}

