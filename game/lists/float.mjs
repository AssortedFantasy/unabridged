// Two copies of the regular exchange. Score from their deltas, ignoring
// single-combat finish conditions. Breath travels with a person. Ground,
// distance and rival wind belong to the plank. Calls cost only on commitment.
export const jobs={
  lesson:{
    name:'A dry crossing',foes:['bea','amos'],turns:6,limit:6,
    goal:'Score 3 touches together.',test:r=>r.hits>=3,
    weather:['000000','000000'],
    start:'Fia lays two planks across an open drain. “My mother said if you can stand the smell you can stand the sea.” The miller’s sister takes the near board. Amos steps onto the far one gingerly, as if walking on an expensive cake.',
    end:'One toe in the water. “Now put a river underneath it,” Fia says.\n\nShe was small when the Reversal brought the old river back. One father ran into the flood from the east, another from the west. Two identical men, each with a little girl in his arms. Only one girl came back. Now the ferrymen are dredging up her things.'
  },
  yard:{
    name:'The miller’s window',foes:['kit','bea'],turns:7,limit:6,
    goal:'Gain 6 ground in all. A rail counts as 4.',test:r=>advance(r)>=6,
    weather:['0+00-00','00-00+0'],
    start:'A sash window floats downstream with a nail still in it and a pocket of breathable air. The miller used to stand here to mark the heights of all his nieces. Bea claims the wood for a boat. Little Kit claims the air.',
    end:'Two scratches in the frame. Same date, one barely higher than the other. Fia runs her thumb over them. “I was five that day. They made me stand on a book for the second one. I’m sure they did.”'
  },
  shirts:{
    name:'Two shirts on the line',foes:['vale','kel'],turns:7,limit:6,
    goal:'Twice, score on both boards in the same exchange.',test:r=>r.pairs>=2,
    weather:['0-000+0','000+00-'],
    start:'The laundress has hooked a length of wire in the current. Two little white shirts flap from it, each embroidered F. She won’t cut the line while a customer might come for them. Sister Vale and Kel have agreed to stand in for the customers.',
    end:'Fia puts a finger through a rent in the right cuff, turns the other shirt over and finds the same hole on the left. “One for school and one for best. But who was left-handed?”'
  },
  lamps:{
    name:'The toll lamps',foes:['fia','nettle'],turns:6,limit:3,
    goal:'Keep both lamps through 6 exchanges. Concede at most 2 touches.',test:r=>r.i>=6,
    weather:['00-00-','0-00-0'],
    start:'Somehow you are looking at Fia from both ends of the plank. The one who has just arrived is still wearing her school apron. Lady Nettle stands on the other plank, growing out of an old crack in the wood.',
    end:'Two toll lamps with a glass slide between them. The tollkeeper caught the day of the flood and kept it for an insurance claim. In the last inch of light Fia sees her father take his own right hand in his left.'
  },
  return:{
    name:'The crossing of the fathers',foes:['fia','fia'],offsets:[0,2],turns:8,limit:7,
    goal:'Score 8 touches, or answer both men with a successful riposte on each board at least once.',test:r=>r.hits>=8||r.answered.every(Boolean),
    weather:['0-00+0-0','00+00-00'],
    start:'The fathers have exchanged coats especially for the occasion. One of them has come in a jacket too long for his arms. A long way up the river something white and very large is coming slowly round a bend.',
    end:'The white thing is a sheet from the laundry. For an instant the shadows of the men running down the causeway fall on the cloth. Both men, both children. One pair as clear and sharp as a pen drawing. The other wet and running like ink.\n\nThe first father ran into the water to save a girl. The man in the water ran up into the light to save another.'
  }
}
const wave=n=>n==='+'?1:n==='-'?-1:0
export const advance=r=>4*r.rails+r.boards[0].ground+r.boards[1].ground
export const jobOf=r=>r.race||jobs[r.id]
export const waves=r=>jobOf(r).weather.map(w=>wave(w[r.i]))
const body=(id,o,offset)=>({id,range:o.start,offset,round:0,ground:0,air:5,wind:5,you:0,them:0,last:'',read:'',repeat:false,parries:0,pommels:0,echoes:0})
const zero=()=>({i:0,me:0,cross:false,order:'',help:false,aim:false,hits:0,loss:0,pairs:0,rails:0,answered:[false,false]})
export function ship(e,id,crew,calls,quick,rail,race=null){
  const m=race||jobs[id]
  const boards=m.foes.map((k,i)=>body(k,e.circuit[k],m.offsets?.[i]||0))
  return {...zero(),id,boards,crew,calls,quick,rail,race,history:[]}
}
export function swap(r){
  if(!r.cross)return r.boards
  return r.boards.map((d,i)=>{
    const other=r.boards[1-i]
    return {...d,air:other.air-Number(!r.quick),last:other.last,read:other.read,repeat:other.repeat}
  })
}
export function preview(e,r){
  const boards=swap(r),me=r.cross?1-r.me:r.me,mate=1-me
  const want=r.order||r.crew.pattern[r.i%r.crew.pattern.length]
  const move=e.moves[want][1]>boards[mate].air?'rest':want
  return {boards,me,mate,want,move,foes:boards.map(e.next)}
}
function cut(e,d,key,tide){
  const z=e.exchange(d,key)
  const ground=z.ground+tide,rail=ground>=4,fall=ground<=-4
  const next={...d,range:rail||fall?2:z.range,ground:rail||fall?0:ground,round:z.round,air:z.air,wind:z.wind,
    last:z.last,read:z.read,repeat:z.repeat}
  return {next,you:z.you,them:z.them,rail,fall,parry:z.parries>0}
}
export function exchange(e,r,key){
  const {boards,me,move}=preview(e,r),w=waves(r),m=jobOf(r)
  const hits=boards.map((d,i)=>cut(e,d,i===me?key:move,w[i]))
  const [a,b]=hits
  const falls=Number(a.fall)+Number(b.fall)
  const z={...r,me,cross:false,order:'',i:r.i+1,calls:r.calls-Number(!!r.order),
    boards:hits.map(x=>x.next),hits:r.hits+a.you+b.you,loss:r.loss+a.them+b.them,
    pairs:r.pairs+Number(!!(a.you&&b.you)),rails:r.rails+Number(a.rail)+Number(b.rail),
    rail:Math.max(0,r.rail-falls),answered:r.answered.map((n,i)=>n||hits[i].parry),
    history:[...r.history,[key,move,me]]}
  if(falls>r.rail)z.result='overboard'
  else if(z.loss>=m.limit)z.result='out'
  else if(r.race?z.hits>=m.target:m.test(z))z.result='win'
  else if(z.i>=m.turns)z.result='late'
  return z
}

const figures={glide:'rest',trace:'dart',mirror:'turn',catch:'butt',pass:'mill',throw:'heave',lift:'arch'}
// Cutwater's last.key is the opening partner, even in the relay. Their
// permanent off-ice choice grants a call, never a lesson for the player's hand.
const skaters={sedge:'Sedge',jory:'Jory',tal:'Tal'}
const iceCalls={flight:'arch',hook:'coil',glass:'toll',wire:'staff',knife:'mill',spring:'slip'}
export const skating=c=>{
  const tape=c.state.flags.doubles?.last?.beats
  if(c.done('doubles:school')&&tape?.length&&tape.every(k=>figures[k]))return tape.map(k=>figures[k])
}
export function partners(c,e){
  const f=c.f
  const out={
    fia:{name:'Fia',pattern:['mill','turn','rest','arch','butt','rest'],blurb:'Fast opening, then a riposte.'},
    punt:{name:'Aunt Punt',pattern:['heave','heave','butt','back','turn','rest'],blurb:'Drives until her knees ache.'},
    clerk:{name:'The toll clerk',pattern:['turn','turn','dart','turn','back','rest'],blurb:'An abundance of caution.'}
  }
  if(f.plan.length)out.pupil={name:f.office==='commons'?'Your pupil':'Your guard',pattern:[...f.plan],blurb:'Follows your drill from the yard.'}
  const ice=skating(c)
  if(ice){
    const club=c.state.flags.doubles,key=club.last.key
    const sign=iceCalls[club.path?.[key]]||''
    out.ice={name:skaters[key]||'The Cutwater skater',pattern:ice,sign,
      blurb:'Your last Cutwater skate. Change boards freely.'+(sign?' You can call for '+e.moves[sign][0]+'.':'')}
  }
  if(c.done('doubles:door'))out.oar={name:'The girl from the door',pattern:['turn','mill','toll','staff','rest','thorn'],blurb:'One free rail rescue.'}
  if(f.shadow==='free')out.shade={name:'Your shadow',pattern:['toll','arch','back','toll','mill','rest'],blurb:'Counters for ground and breath.'}
  for(const id of f.learned)if(id!=='fia'){
    const o=e.circuit[id]
    out[id]={name:o.name,pattern:o.pattern.split(' '),blurb:'Your teacher takes a board.'}
  }
  return out
}
