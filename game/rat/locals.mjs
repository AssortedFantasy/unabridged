// rat:local0..2 are the Copper Cooks, Underpost and Company lines.
// After the assembly each settled household can run one trial service.
// The driver reads the points before the wash. Only a safe exit opens a line.
import {around,dial,wet,mend,word} from './wash.mjs'

const orders=[
  'Meet the night shift. Put the car at Twelve and yourself at Six on the same beat.',
  'Exchange places with the car twice, once through a pipe and once along the dial.',
  'On a wash beat stand on one side of the works with the car on the other. Both streets must be wet before the wash. Two bottles of rain supplied.',
]
const trips=[
  [
    'One of the men who borrows your body asks you to wait at Six. “Come and see where we take you at night.” He gets into the dining car. You recognise the way you duck your head.',
    'The men at the low tables have made twelve sandwiches. “Whoever takes the day shift gets the top halves,” says Maud. She puts the bottoms on a little train.',
  ],
  [
    'Pill has a bag of stamps made from his old wedding rings. “Where does a letter go when nobody can bear to post it?” Half go with you, half on the train. You are to exchange bags whenever you pass.',
    'A row of little brass baskets runs over the wire. Each has a false bottom. “Private letters,” Pill says. “The sort that shouldn’t spend too long in one pair of hands.”',
  ],
  [
    'Rook and his father have made a little engine which draws its power from the baths. They give you opposite instructions, exchange a sharp glance and agree it will run either way.',
    'All night a tune comes out of the speaking tube. Rook has made a carriage with a single brass ear. “We’re going to see how far he can be heard.”',
  ],
]
const arrival=[
  'Two sets of jaws work in perfect time. You take a bite at Six and can taste what the man at Twelve is having. Pickles.',
  'You toss the last bag across. For the length of a breath there isn’t a single undelivered letter in anybody’s possession.',
  'A note goes up like the sound from the rim of a wineglass. The streetlamps on both sides of the works come on for the first time in living memory.',
]
export const upgrades=[
  'With Maud, lifting a seal restores 3 wax.',
  'With Pill, climb through any grate at the other end of a side pipe.',
  'With Rook, exchange your pool with the opposite street once per outing without spending a beat.',
]
const next=(r,t)=>t.pipe?r.rooms[t.at].pipe:around(t.at+t.dir)
export function timetable(r){
  const t=r.local
  if(!t)return ''
  const aim=[
    'You at 6, car at 12.',
    'Crossings left · '+[!t.road&&'dial',!t.tunnel&&'pipe'].filter(Boolean).join(' and ')+'.',
    'On the wash, occupy '+(t.home-1)+' and '+(t.home+1)+' in either order, both wet.',
  ][t.id]
  return 'Car at '+dial(t.at)+' → '+dial(next(r,t))+' · '+aim
}
export function dispatch(c,r,id,act,tuck){
  const deal=c.f.deals[id]
  if(!deal||!c.f.ending||r.city||r.opened!==undefined||c.done('rat:local'+id))return
  act('local'+id,['Run the dining car','Run the mail car','Test the electric car'][id],
    orders[id]+' Surface to open the line. '+upgrades[id],m=>{
      r.local={id,at:r.at,home:r.at,dir:r.dir,wait:true}
      r.pass.push(id)
      if(id===2){tuck(r,'rain');tuck(r,'rain')}
      m.push(trips[id][deal-1],orders[id],'The car starts here. From next beat it rolls one street each time you act. Reverse, brake or set the points for free before moving.')
    },'Night service')
}
export function signals(c,r,free,exit){
  const t=r.local,group='Night service'
  if(t){
    const signal=(id,label,dir,pipe=false)=>free(id,label,'Set the signal without spending a beat.',()=>{
      t.pipe=pipe;t.dir=dir;c.log(timetable(r))
    },group)
    for(const d of [-1,1])if(t.dir!==d||t.pipe)
      signal(d<0?'carback':'caron','Send the car to '+dial(around(t.at+d)),d)
    if(t.dir||t.pipe)signal('carstop','Brake the car',0)
    const pipe=r.rooms[t.at].pipe
    if(pipe!==null&&!t.pipe)signal('carpipe','Divert the car through the pipe to '+dial(pipe)+' once',t.dir,true)
  }
  const pipe=r.rooms[r.at].pipe
  if(c.f.ally===1&&c.done('rat:local1')&&pipe!==null&&r.rooms[pipe].grate&&!r.rooms[r.at].grate)
    free('postout','Send yourself up at '+dial(pipe),'Pill takes the whole haul through the pipe.',exit,'Ways')
  if(c.f.ally===2&&c.done('rat:local2')&&!r.pumped){
    const j=around(r.at+6),a=r.rooms[r.at],b=r.rooms[j]
    if(a.pool!==b.pool)free('pump','Pump across the dial','Exchange '+word(a.pool)+' here with '+word(b.pool)+' at '+dial(j)+'. No beat, once per outing.',()=>{
      ;[a.pool,b.pool]=[b.pool,a.pool]
      r.pumped=true;c.log('A long knock under the street. '+word(a.pool)+' here, '+word(b.pool)+' at '+dial(j)+'.')
    },'Company of Teeth')
  }
}
export function drive(r,old,action,m){
  const t=r.local
  if(!t)return
  if(t.wait){t.wait=false;return}
  const last=t.at
  t.at=next(r,t)
  if(t.id===1&&old!==last&&r.at===last&&t.at===old){
    if(t.pipe&&action==='pipe'&&!t.tunnel){t.tunnel=true;m.push('A bag changes hands in the dark.')}
    if(!t.pipe&&['cw','ccw'].includes(action)&&!t.road){t.road=true;m.push('A bag changes hands on the cobbles.')}
  }
  t.pipe=false
  const done=t.id===0?r.at===6&&t.at===0:t.id===1?t.road&&t.tunnel:
    (r.turn+1)%4===0&&Math.abs(t.at-t.home)===1&&t.at+r.at===2*t.home&&wet(r.rooms[t.at].pool)&&wet(r.rooms[r.at].pool)
  if(done){
    m.push(arrival[t.id],'Eight chips. Bring the news to the Yard.')
    r.coins+=8;r.opened=t.id;r.local=null
  }
}
export function supper(c,r,m){
  if(c.f.ally===0&&c.done('rat:local0')){
    mend(r,3);m.push('Maud hands you a sandwich.')
  }
}
