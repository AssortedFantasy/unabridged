// The cellar aboard the Small Mercy exports five currents. The returning
// lodgers are read by void/keel.mjs. Integrate by value, never adjust the
// other module's state. No guest ages outside "Let one age pass".
import {sites,peoples,plan,ring,heat} from './world.mjs'
export const roomsForRent=()=>({lodgers:[],beds:[null,null,null,null,null],placing:-1,tile:null,westerly:false})
const owners=['Senn','Pip','The shepherd','Ada and Ada','The other house']
const origins=['Cinder','Lilt','Quince','Loom','Black']
const current=c=>c.state.flags.void?.currents||[]
const desk='planetBoard'
const opposite=i=>ring(i+3)
const elder=(p,i)=>p.life[i].findIndex(v=>v===3)
const birthdays=(p,i)=>Math.min(3,Math.max(0,heat(p,i)))
const desires=[
  'Make a tile at one site. First a wet strip at 1–2°, then fire it at 3° or more, then cool it at 0° or less. Take as many ages as you need between stages.',
  'Start anywhere. Pip follows water moved by river from her strip and rides clouds east with it. Let her fall as rain on two different strips.',
  'The shepherd rides rock. Lower his strip and raise another to move him there. Visit four different strips, including the starting one.',
  'Ada starts at birth. Her older self starts at three, opposite her. Each gains one birthday per positive degree per age, up to three. Get both to six in the same age. Overshoot and both rewind.',
  'Choose opposite strips with different peoples at strength 3. Exchange their inhabitants by changing the world until each of those two peoples speaks at the opposite address.'
]
const greetings=[
  'Senn has taken the shape of a small child with a loose tooth. “If I can keep ONE of the days I spent at school, I promise I’ll share it with the others.”',
  '“Hullo.” A small moon knocks on the window with a teaspoon. “I’ve been round and round and round. What I should like is to come DOWN.”',
  'You hear a rumbling cry from inside the rock. The shepherd wants to get his bearings. For that he needs to see the world end to end.',
  'The older woman shows you the picture of a child. “That’s me on the morning we went to work. I know what I want to tell her. I just need her to be old enough to understand.”',
  'A brass number six has been nailed to your mountainside. Far off, on the other side of the planet, you can hear your neighbour turning the key in the lock.'
]
const endings=[
  'In the little blue picture on the tile the children are climbing over the railings. “It was the last day of school,” Senn says. “I didn’t know it at the time.” She shows you how to keep one strip at the same temperature for ever.',
  'The little moon goes up into the air again on a string. “East is a very good way to go,” she calls down. “I’ll show you another one.” Now you can reverse the wind.',
  'The shepherd unfolds a map of the underside of the world. Hundreds of tiny teeth, biting together, make a path through the rock. He shows you where to find the largest crystals.',
  '“There’ll be somebody coming with a piece of paper. Before you sign, ask him what happens to the time.” The older woman listens to the child’s answer. Slowly she takes her own hand off the pen.',
  'For one entire afternoon there is just the one house on the planet. A child runs up the back steps and down the front, turning from one people into another in the hallway. When they all go home the door is left open.'
]
const initial=(f,i,k)=>{
  const j=opposite(i)
  return {i,n:0,seen:k===2?[i]:[],a:k===4?elder(f,i):0,b:k===4?elder(f,j):3}
}
function result(f,p,rain,t,k){
  const g={...t,seen:[...t.seen]},w=f.work
  const h=heat(p,g.i)
  if(k===0){
    if([h>=1&&h<=2&&p.sea[g.i],h>=3,h<=0][g.n])g.n++
    return [g,g.n===3]
  }
  if(k===1){
    if(w?.type==='sea'&&w.from===g.i)g.i=w.to
    const trip=rain.find(([i])=>i===g.i)
    if(trip){g.i=trip[1];if(!g.seen.includes(g.i))g.seen.push(g.i)}
    return [g,g.seen.length===2]
  }
  if(k===2){
    if(w?.type==='land'&&w.from===g.i){
      g.i=w.to
      if(!g.seen.includes(g.i))g.seen.push(g.i)
    }
    return [g,g.seen.length===4]
  }
  if(k===3){
    g.a+=birthdays(p,g.i);g.b+=birthdays(p,opposite(g.i))
    g.rewind=g.a>6||g.b>6
    if(g.rewind){g.a=0;g.b=3}
    return [g,g.a===6&&g.b===6]
  }
  return [g,p.life[g.i][g.b]===3&&p.life[opposite(g.i)][g.a]===3]
}
const progress=(t,k)=>{
  if(k===0)return sites[t.i]+' · '+['wet clay needed','ready to fire','ready to cool','finished'][t.n]
  if(k===1||k===2)return sites[t.i]+' · '+(t.seen.map(i=>sites[i]).join(', ')||'no rain yet')
  if(k===3)return sites[t.i]+' '+t.a+' / '+sites[opposite(t.i)]+' '+t.b+(t.rewind?' (rewind)':'')
  return peoples[t.b]+' to '+sites[t.i]+', '+peoples[t.a]+' to '+sites[opposite(t.i)]
}
export function prospects(f){
  if(!f.beds.some(Boolean))return ''
  const {p,rain}=plan(f)
  return f.beds.map((t,k)=>{
    if(!t)return ''
    const [g,done]=result(f,p,rain,t,k)
    return owners[k]+' · '+progress(t,k)+(done?' → home this age':progress(t,k)===progress(g,k)?'':' → '+progress(g,k))
  }).filter(Boolean).join('\n')
}
export function checkOut(c,forecast){
  const f=c.f
  f.beds.forEach((t,k)=>{
    if(!t)return
    const [g,done]=result(f,forecast.p,forecast.rain,t,k)
    if(done){
      f.beds[k]=null;f.lodgers.push(k)
      c.xp('heart',2)
      c.log(endings[k]+' Back on the Small Mercy, a lodger will take one watch per encounter in '+origins[k]+' weather.')
      if(k===2)c.give('gem',3)
      if(k===3)c.give('planetPendulum')
      if(k===4)c.give('planetDoorknob')
      if(f.lodgers.length===5)c.mark('guesthouse','Made a home for five weathers')
    }else f.beds[k]=g
  })
}
export function boardScene(c){
  const f=c.f,k=f.placing
  if(k>=0)return greetings[k]+'\n\n'+desires[k]+'\n\n'+sites.map((s,i)=>s+' '+heat(f,i)+'° · water '+f.sea[i]+' · '+(peoples[elder(f,i)]||'no city')).join('\n')
  if(k===-2)return 'Senn’s tile will hold one strip at its present temperature until you move or remove it. Put it down before you let the age pass.'
  return ['The other side of the hatch is full of weather. A few of the people who came in with it have asked for a place to stay. You can take them all at once. Their clocks only run when you let an age pass.',
    prospects(f),
    f.beds.flatMap((t,i)=>t?[owners[i]+' · '+desires[i]]:[]).join('\n\n'),
    f.lodgers.length?'On watch aboard the Small Mercy · '+f.lodgers.map(i=>owners[i]).join(', '):''].filter(Boolean).join('\n\n')
}
export function boarding(c,add){
  const f=c.f,k=f.placing
  if(c.at==='planetMantle'){
    if(current(c).some(Boolean)&&!f.menu)add('boarders','Look under the mountains',{group:'Lamp',hours:0,hint:'Give a home to visitors from March.'},()=>{
      c.move(desk);c.log('Under your oldest mountain is a little hatch with the number six on it.')
    })
    return
  }
  if(c.at!==desk)return
  if(k===-1){
    current(c).forEach((mask,i)=>{
      if(!mask||f.lodgers.includes(i))return
      if(f.beds[i])add('evict'+i,'Rehouse '+owners[i],{hours:0,hint:'Clear their progress so you can choose another site.'},()=>{f.beds[i]=null;c.log('The rooms go back into the suitcase.')})
      else add('room'+i,'House '+owners[i],{hours:0,group:'From March',hint:desires[i]},()=>{
        f.placing=i;c.log(mask&1?'An old guest recognises you and waves.':'In the folds of the broken wind somebody has managed to hold on.')
      })
    })
    if(f.lodgers.includes(0)){
      add('tile','Move Senn’s tile',{hours:0,hint:'Hold the current temperature of one strip.'},()=>{f.placing=-2})
      if(f.tile)add('freeTile','Take the tile off '+sites[f.tile.i],{hours:0},()=>{f.tile=null;c.log('The picture fades. Ordinary weather resumes.')})
    }
    if(f.lodgers.includes(1))add('weathercock','Blow the clouds '+(f.westerly?'east':'west'),{hours:0,hint:'Affects all evaporation until changed.'},()=>{f.westerly=!f.westerly;c.log('The small moon leans on the tiller of the wind.')})
  }else{
    sites.forEach((s,i)=>{
      const j=opposite(i),t=initial(f,i,k)
      const hint=k===3?'Gain '+birthdays(f,i)+' and '+birthdays(f,j)+' years at present temperatures.':k===4?'Opposite '+sites[j]+'.':k===-2?'Keep '+heat(f,i)+'°.':''
      add('bed'+i,(k===-2?'Lay tile at ':'Settle at ')+s,{hours:0,hint,disabled:k===4&&(t.a<0||t.b<0||t.a===t.b)?'Need different cities on opposite sides.':''},()=>{
        if(k===-2)f.tile={i,h:heat(f,i)}
        else f.beds[k]=t
        f.placing=-1;c.log('A little square of light appears in '+s+'.')
      })
    })
    add('notNow','Leave it for now',{hours:0},()=>{f.placing=-1})
  }
  add('boardUp','Return to the mantle',{hours:0,group:'Leave'},()=>{f.placing=-1;c.move('planetMantle');c.log('The mountain settles back in its socket.')})
}
