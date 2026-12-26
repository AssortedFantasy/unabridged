import {chart,pos,keys,names} from './plan.mjs'
import {paired} from './doors.mjs'
// Avice lives in a room saved when number five was taken down. The stairs
// teach two-body movement. Every prepared landing also works without help.
// The street leads to actual managed properties. No cross-module writes.
export const stairInit=()=>({stair:0,step:null,stops:[],backdoor:'',skidDay:-1,belowName:'',meet:false})
export const stairItems={
  hearthDoor:{name:'Door in the pocket',desc:'A little brass door. The knocker is the size of a grain of mustard. On Houndfell the hinges point back to the county.',slot:'charm',tags:'brass tool',traits:{focus:1,guile:1,spirit:1}},
  hearthCandle:{name:'Long candle',desc:'A night light that has been burning for most of a lifetime. Cups of blue wax all the way to the ground.',slot:'offhand',tags:'wax light',traits:{sight:2,fire:2,lore:1}}
}
export const canDescend=c=>c.f.stair||c.done('deeds:porters')||paired(c.f)>=3||keys.filter(k=>c.done('hearth:'+({h:'hall',n:'nance',m:'midge',c:'cherry',t:'tob',f:'fair'}[k]))).length>=2
export const dirs=[['north',-5],['east',1],['south',5],['west',-1]]
const nameDir=['N','E','S','W']
// name, direction map NESW, each person's start, destination, blocked squares.
export const stages=[
  ['The wardrobe','SWNE',[0,7,[4]],[14,7,[10]],
    'The washerwomen find a pair of dry blue shoes inside the wet sheets. You lie flat on the floor to see where they came from. Directly beneath your face on the other side of the boards there is a girl about nine years old. “If you’re going to be me, you have to do it backwards.”',
    'The two of you arrive at the wardrobe together. She is quite small. She has pulled the cuffs of her nightgown over her hands so that you won’t see them shaking. “I’m Avice. What time is it?”'],
  ['The mill race','NWSE',[1,9,[2,6,8]],[13,0,[4,7,10]],
    'She remembers the mill. They moved it through a gap in the lane, an inch a day. Her father worked at a screw on one side of it, her mother at a screw on the other. “We were supposed to be gone before the wheels got here.”',
    'A red mark down the middle of a school slate. On one side two names in a grown hand. On the other, AVICE, in a very laborious imitation.'],
  ['The first frost','ESWN',[5,3,[0,7,11]],[6,13,[8,10,12]],
    'When you get to the wardrobe again Avice is older than you. She is looking at a piece of ice in her hand. “I used to think that when I died I should see all the people. And yet I have died once this morning already.”',
    '“We had a lamp in the window of the shed. You could see the horses on their way to work.” The ice has melted. “I was quite happy most of the time.”'],
  ['A continuing education','WNES',[14,5,[3,6,13]],[3,14,[1,8,11]],
    'She is learning her letters. Her copybook is full of the names of people she will meet if she ever manages to get out of bed. The last few pages have been filled in with a single name. Yours.',
    'On the underside of the paper someone has done a very creditable drawing of the house. A table with no legs under it. A cupboard with a horse inside. A small square of sky where the floor should be.'],
  ['The drift','SENW',[11,2,[5,7,12]],[3,11,[2,6,9]],
    'What happened to the room? “It was on wheels,” says Avice. “It used to move when you turned over in bed. They put it on a slope.” Below the lip of the boards you can see a piece of black grass moving to and fro.',
    'At the end of the road the house has passed its own foundations. You are looking down into the long hole it has left behind. The hole is full of people putting their coats on.'],
  ['The day she came back','SWNE',[10,4,[7,6,8,12]],[0,14,[3,5,9,11]],
    'She is an old woman in a green dress. In her hands a door latch. “Now then,” she says briskly. “I shall go home the first time. Then you shall take me there the way the others remember it.”',
    'You both lift the latch. The inside of the house fills with light. It takes Avice a little while to come through and all that time she is about the same age. Afterwards you find you cannot tell what age it was.']
]
export function walk(p,i,blocked){
  const q=p+dirs[i][1]
  return q<0||q>=15||Math.abs(q%5-p%5)>1||blocked.includes(q)?p:q
}
export function stride(n,a,b,i,hold=''){
  const [,rule,u,v]=stages[n]
  return [hold==='you'?a:walk(a,i,u[2]),hold==='her'?b:walk(b,nameDir.indexOf(rule[i]),v[2])]
}
const arrived=(n,a,b)=>stages[n][2][1]===a&&stages[n][3][1]===b
const local=(f,q)=>names[f.map[q]]
const place=(f,q)=>pos(q)+' '+local(f,q)
const mapText=(f,v,q)=>place(f,q)+' → '+place(f,v[1])+' · blocked '+v[2].map(pos).join(', ')
function start(f,n){const d=stages[n];f.step={n,a:d[2][0],b:d[3][0],moves:0,hold:'',used:false,prev:null}}
export function stairText(c){
  const f=c.f,r=f.step
  if(!f.stair)return 'Nance has left a wardrobe on its face in the wash house. Someone on the other side of the floor is trying to get it open.'
  if(r){
    const [name,rule,u,v]=stages[r.n]
    return name+' · '+r.moves+' knocks\n'+chart(f.map)+'\n\nYou · '+mapText(f,u,r.a)+'\nAvice · '+mapText(f,v,r.b)+
      '\n\nOne knock moves you both. Your N E S W become her '+[...rule].join(' ')+'. Walls and edges stop only the walker who hits them. Reach both targets at the same time. The rooms are landmarks.\n'+
      (r.hold?(r.hold==='you'?'You stay still.':'Avice stays still.'):'A sleeper over either walker can hold that walker still if you ask. A pin always works.')
  }
  if(f.stair===2)return 'On the kitchen table are two letters in her handwriting. One to her older brother, one to her younger self. “I could have a whole street of houses,” she says, “if I were willing to live in all of them at once.”'
  if(f.stair===3)return 'Avice’s room · '+f.belowName+'. '+(f.backdoor==='street'?'The passage runs to the houses in your name.':'There is a steady light in the window. Avice keeps the way clear.')+
    '\nBest crossings · '+f.stops.map((n,i)=>stages[i][0]+' '+n).join(' · ')+'.'+(c.done('deeds:child')?'\nA pair of hands on the other side of the door. The third child of number five has come back twice.':'')
  return f.stops.length+' of six landings. Next · '+stages[f.stops.length][0]+'.\n\n'+stages[f.stops.length][4]
}
function resolve(c,r){
  const f=c.f,n=r.n
  if(arrived(n,r.a,r.b)){
    const first=n===f.stops.length
    if(first||r.moves<f.stops[n])f.stops[n]=r.moves
    c.log(stages[n][5]+'\n\n'+r.moves+' knocks. Best · '+f.stops[n]+'.')
    f.step=null
    if(first){
      c.xp('lore',2)
      if(n===1)c.mark('below','Heard Avice under the floor of the Crooked End')
      if(f.stops.length===6){f.stair=2;c.mark('stairs','Walked all six days of Avice’s life')}
    }
  }
}
export function stair(c,add){
  const f=c.f,r=f.step
  if(!f.stair)return add('listen','Open the wardrobe',{},()=>{
    f.stair=1;c.log(stages[0][4])
  })
  if(r){
    const [,rule]=stages[r.n]
    dirs.forEach(([dir],i)=>{
      const [a,b]=stride(r.n,r.a,r.b,i,r.hold)
      add('knock'+i,dir[0].toUpperCase()+dir.slice(1)+' · Avice '+dirs[nameDir.indexOf(rule[i])][0],{hours:0,
        hint:'You to '+place(f,a)+' · Avice to '+place(f,b)+(arrived(r.n,a,b)?' · through!':''),
        disabled:a===r.a&&b===r.b?'Both blocked':''},()=>{
        r.prev=[r.a,r.b,r.used];r.moves++
        if(r.prop)r.used=true
        r.prop=false
        r.a=a;r.b=b;r.hold=''
        if(!arrived(r.n,a,b))c.log('You · '+place(f,a)+'. Avice · '+place(f,b)+'.')
        resolve(c,r)
      })
    })
    if(!r.hold){
      for(const [k,q] of [['you',r.a],['her',r.b]]){
        const assisted=(f.inn+f.pins).includes(f.map[q])
        if(!assisted&&(r.used||!c.done('deeds:porters')))continue
        add('hold'+k,k==='you'?'Stay still':'Ask Avice to wait',{hours:0,hint:assisted?'Free for the next knock.':'Use Bo’s prop once this crossing.'},()=>{
          r.hold=k
          r.prop=!assisted
          c.log(assisted?'The bed creaks as someone leans out to help.':'You put a borrowed prop under the high corner.')
        })
      }
    }else add('release','Let go',{hours:0},()=>{r.hold='';r.prop=false;c.log('You raise an open hand.')})
    if(r.prev)add('undo','Undo the last knock',{hours:0},()=>{
      const [a,b,used]=r.prev;r.a=a;r.b=b;r.prev=null;r.hold='';r.prop=false;r.moves--;r.used=used;c.log('The last sound goes back into the boards.')
    })
    add('restart','Start the crossing over',{hours:0},()=>{start(f,r.n);c.log(stages[r.n][4])})
    add('leaveStair','Stop this crossing',{hours:0},()=>{f.step=null;c.log('The wardrobe shuts.')})
    return
  }
  if(f.stair===2){
    const settle=(id,label,hint,text,item)=>add(id,label,{hint,input:{label:'Name Avice’s room',initial:'The First Landing',limit:28}},s=>{
      f.backdoor=id;f.stair=3;f.belowName=s||'The First Landing';c.give(item)
      c.log(text+'\n\nYou hang a sign over the door. '+f.belowName+'. Avice leaves '+c.item(item).name+' in your hands.')
      c.mark('avice','Made a place for Avice')
    })
    settle('street','Give her the street','Door in the pocket. Open a shortcut to any managed property.',
      'A whole string of doors opens down the slope. At each of them an astonished woman in a green dress. She meets herself in the middle. “Tea?”','hearthDoor')
    settle('room','Give her one good room','Long candle. You can pin two more rooms.',
      'She tries the latch. Twice. Three times. “I am going to stay in tonight,” she says. She has never been able to say it before.','hearthCandle')
    return
  }
  if(f.stair===1)add('cross','Enter '+stages[f.stops.length][0],{hint:'Knock directions. Arrive together. Free retries.'},()=>{
    start(f,f.stops.length);c.log('You take up positions above and below the floor.')
  })
  f.stops.forEach((n,i)=>add('again'+i,'Revisit '+stages[i][0]+' · '+n,{group:'Earlier landings',hint:stages[i][4]},()=>{
    start(f,i);c.log(stages[i][4])
  }))
  if(f.stair===3&&c.done('deeds:child')&&!f.meet)add('double','Introduce the two Avices',{hint:'Keep both the street and the room.'},()=>{
    f.meet=true;c.mark('twice','Avice meets Avice')
    c.give(f.backdoor==='room'?'hearthDoor':'hearthCandle')
    c.log('The visitor produced by the night lift takes off her blue shoes. The old woman leans down, puts a thumb in each heel and stands them up to dry. For the rest of the evening, whenever one of them speaks, the other puts out a hand to catch the end of the sentence.\n\nTwo more pins and the passage to your properties are both yours.')
  })
  if(f.stair===3&&(f.meet||f.backdoor==='street')){
    for(const at of Object.keys(c.state.flags.deeds?.houses||{})){
      add('pass'+at,'Go through to '+c.place(at).name,{hours:1,group:'Your street',hint:'Arrive on the public road.'},()=>{
        f.page='';c.move(at);c.log('On the far side of the door the street is exactly where she said it would be.')
      })
    }
  }
}
