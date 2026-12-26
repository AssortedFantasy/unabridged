import {fresh,step,goal,calls,names,explains,fmt,stats,field,carriers,rider} from './run.mjs'
import {lower} from './run.mjs'
import {site,cuts,soil,height} from './land.mjs'

export const migrateInit=()=>({run:null,after:[],casts:[false,false,false,false],last:'',all:false,post:false,tar:false,fire:false,turning:false})
export const prints=['Bells','Shears','Swarm','Eel']
const findings=[
  'The little bell pushes her nose up to drink. Milk spills from both sides of her mouth. All five toes sink into the mud together.',
  'Under a great right claw, safe in the shadow of the kill, six little scissor blades toss meat to each other.',
  'A capsule in a flower wall splits along its length and the black seeds scatter down the wet cliff.',
  'A tide of little glass bodies fills the cistern, climbing over one another to get back up the stream.',
]
const buried=['Summer plain','Bitumen Sea','Fall of the Sun']
const quests=[
  '',
  'Every pool is pitch. Feed Shears at least four times and bring all five animals out alive.',
  'Salt flats burn like ash. Bring all five animals out alive, both bells through the east chimney.'
]
const other=f=>f.weathered||f.studies.length>=6
const heel=c=>c.state.bag.hsHeel&&c.wears('hsHeel')
const reached=(c,r)=>r.tab===0||r.tab>0&&heel(c)
function completeRain(c,r){
  const f=c.f,live=r.hp.every(Boolean),win=live&&(r.age===1?r.fed>=4:r.pos[0]===2&&r.pos[1]===2)
  const mark=r.age===1?'tar':'fire'
  if(win&&!f[mark]){
    f[mark]=true;c.xp('lore',3)
    c.mark(mark,r.age===1?'Fed a hunter on a sea of pitch':'Brought the herd out through a volcano')
    c.log(r.age===1?
      'Where the pitch closes round its feet the great hunter begins to swim. It takes a long, very narrow boat in its jaws and tows it to shore. As the keel scrapes on the rocks a woman steps out, one bare foot feeling for the ground. A ledge of air holds her weight.':
      'The calf looks straight into the mouth of the furnace. The bells round her throat begin to melt and drop off one by one. She walks out among the stars with her mother. An old woman puts up both arms and catches her by her ears. Behind them the air is full of rowing boats.')
    if(f.tar&&f.fire)c.log('Two halves of the same road. A river of air over the cliff. Look for its banks at Spillway Farm.')
  }
  f.last=buried[r.age]+' · '+r.record.map(fmt).join('')+'. '+stats(r)+'. Meals '+r.fed+'. '+(win?'All through.':'The sky closes. Try again.')
  c.log(f.last);f.run=null
}
const goals='For living casts, bring both bells out together, feed Shears twice, set fruit twice with the swarm or bring the eel to Rain Head. Each must survive. Bring all four through together for a whole landscape.'
const guide=[
  'Five rains, one per terrace. W west, M middle, E east. The number is life. Zero fixes the animal in stone until the next run. Every forecast includes injuries and bites.',
  'Cow and eel move one lane towards rain. Calf heads for Cow’s old lane, or the rain if orphaned. Salt or flowers heal a bell by 1. Thorns cost 1, tar and dry ash cost 2. Eels heal 1 in rain or pools, lose 1 elsewhere.',
  'The swarm flies to the nearest dry flower, otherwise the nearest dry ground. Ties go west. Dry flowers heal 1 and set fruit. Pools count as wet. Ash or water costs 1.',
  'Shears follows Calf’s old lane one step, or Eel’s if Calf is gone. First choice is grubs in thorns. Else Cow wards the entire lane. In an unguarded lane it bites Calf, then Swarm, then Eel in that order. One bite costs 1 life. A meal refills Shears, hunger costs 1.',
]
function awards(c,r) {
  if(r.age)return completeRain(c,r)
  const f=c.f,result=goal(r),newborn=[]
  for(const [k,ok] of result.entries())if(ok&&!f.casts[k]){
    f.casts[k]=true; newborn.push(prints[k])
    c.log(findings[k]); c.xp('wild',2); c.mark('cast'+k,'Found the living cast of the '+prints[k])
  }
  if(result.every(Boolean)&&!f.all){
    f.all=true;c.mark('whole','Brought an entire landscape through the fire')
    c.log('It happens at the instant the fire goes out. Rain continues to fall. The bells set off along a path they have never taken before. A little country of their own making. In the middle of the road you find a single black feather.')
  }
  if(reached(c,r)&&!f.home){
    if(r.tab>0)c.log('Your heel touches the ground once and the plain moves sideways. The west gate is just in reach.')
    f.home=true;c.mark('tab','Brought Tab back from the Running Wall');c.xp('heart',4)
    c.log('You put out a hand beyond the gate. He grabs your arm with both hands and in his fright nearly has the two of you over the edge. One step onto the road and he begins to cough. Below the cliff somebody drops a saw.\n\nYou let him down in the basket. Marit is waiting at Sawyers’ Lip.')
  }
  f.last='Last rain '+r.record.map(fmt).join('')+'. '+stats(r)+'. Meals '+r.fed+', fruit '+r.visits+'. '+(newborn.length?'New living casts at the quarry below — '+newborn.join(', ')+'.':'No new casts.')+(f.ready&&!f.home?r.tab<0?' Tab turned to stone.':' Tab missed the west gate.':'')
  c.log(f.last)
  if(!c.done('fossil:rain'))c.mark('rain','Watched the last day of the summer plain')
  f.run=null
}

const postAllowed=r=>r.tab>=0&&r.prints.includes(3)&&!r.patched.includes(3)
const tabText=(c,r)=>{
  if(r.tab<0)return ''
  const id=rider(r)
  return 'Tab at '+fmt(r.tab)+' → '+(r.cast===3?'post':id<0?'no ride':names[id])+'. Change mounts every rain. The swarm cannot carry him. '+(heel(c)?'The first farmer’s heel brings him home from any lane.':'End west.')+' No ride or a lost mount sends him back into stone.'
}
export function migrateScene(c){
  const f=c.f,r=f.run
  if(f.turning)return 'Turn a studied bed before bringing rain. Every change also applies on the wall.'
  if(!r)return [goals,f.last,c.done('fossil:rain')&&!other(f)&&!c.state.flags.history?.open&&'Study six beds, settle the farm or date the first layer at the Cutting to find two older rains.'].filter(Boolean).join('\n\n')
  if(r.menu)return [...guide,quests[r.age]||goals,'Climb all five strides in one set of tracks to learn its call. Studying an outcrop from the wall lets you expose an older bed for future migrations.'].join('\n\n')
  const map=field(r).map((g,x)=>fmt(x)+' '+g+' ('+site(3*r.t+x)+')').join(' · ')
  const tally=r.age===2?'':r.age===1?' Meals '+r.fed+'/4.':' Meals '+r.fed+'/2, fruit '+r.visits+'/2.'
  return [r.age?buried[r.age]+' · '+quests[r.age]:'','Rain '+(r.t+1)+'/5 · '+map,stats(r)+'.'+tally+' W west, M middle, E east. Numbers show life.',tabText(c,r),r.cast<0?'':calls[r.cast]+' ready. '+explains[r.cast]].filter(Boolean).join('\n')
}
function forecast(c,r,x){
  const {next,events}=step(r,x)
  if(next.tab>=0){
    if(next.t===5)events.push(reached(c,next)?'Tab reaches Marit':'Tab misses the gate')
    else{
      const mounts=carriers(next).map(i=>names[i])
      if(postAllowed(next))mounts.push('Post')
      events.push(mounts.length?'next ride · '+mounts.join(' or '):'no ride next rain')
    }
  }
  return stats(next)+(events.length?'. '+events.join(', ')+'.':'')
}
export function migrateActions(c,add){
  const f=c.f,r=f.run
  if(f.turning){
    add('doneTurning','Return to the summit',{hours:0},()=>{f.turning=false;c.log('The clear film sets.')})
    for(const j of [...f.studies].sort((a,b)=>a-b)){
      const old=f.after.includes(j)
      add('turn'+j,site(j)+' → '+(old?soil(j):lower[j]),{hours:0,group:'Terrace '+height(j)},()=>{
        f.after=old?f.after.filter(x=>x!==j):[...f.after,j]
        c.log('A flake of stone comes away. '+site(j)+' goes dark, then light.')
      })
    }
    return
  }
  if(!r){
    if((f.roof===2||c.state.bag.hsVarnish)&&f.studies.length)add('varnish',f.roof===2?'Turn a bed from a memorial rubbing':'Turn a bed with Lye’s varnish',{hours:0},()=>{
      f.turning=true;c.log('A thousand little images in a single drop.')
    })
    if(c.done('fossil:rain')&&(other(f)||c.state.flags.history?.open))for(const a of [1,2]){
      add('buried'+a,'Rain over '+buried[a],{group:'Older beds',hint:quests[a]+' These runs leave no stock.'},()=>{
        f.run=fresh(f,a);c.log('You wipe one migration away with the palm of your hand. A still older one is running underneath.')
      })
    }
    add('rain','Bring rain to the fossil plain',{group:'Last migration',hint:'Guide five species through five rains. Only your rain choices move them. Replay freely.'},()=>{
      f.run=fresh(f)
      if(f.post)f.run.prints.push(3)
      c.log('You lie down and put your cheek to the rim. The plain rolls out below you. The only sound is of small bones shaking inside their living jackets.')
    })
    return
  }
  add('book',r.menu?'Close the field book':'Read the rules of the plain',{hours:0},()=>{
    r.menu=!r.menu;c.log(r.menu?'The ink is quite fresh.':'A gust of hot air turns the last page.')
  })
  if(r.menu)return
  for(const x of [0,1,2]){
    add('pour'+x,'Rain in the '+cuts[x],{group:'Forecast',hint:forecast(c,r,x)},()=>{
      const {next,events}=step(r,x)
      c.log('Rain in the '+cuts[x]+'. '+(events.join('. ')||'The whole line moves ahead')+'.')
      if(next.t===5)awards(c,next)
      else f.run=next
    })
  }
  for(const j of r.prints)if(!r.patched.includes(j)&&(j!==3||postAllowed(r))){
    add('call'+j,(r.cast===j?'Cancel ':'Use ')+calls[j],{group:'Once per run',hours:0,hint:explains[j]+' Choose one, spent only on rain.'},()=>{
      r.cast=r.cast===j?-1:j;c.log(r.cast<0?'You let the sound die.':'The air stirs. Check the forecast.')
    })
  }
  for(const i of carriers(r))if(i!==rider(r)&&r.cast!==3){
    add('lead'+i,'Put Tab on '+names[i],{hours:0,group:'Change rides'},()=>{
      r.carrier=i;c.log('Tab slips his fingers under the edge of the cast.')
    })
  }
  add('stop','Let the plain dry',{hours:0,hint:'End this attempt. Keep earlier finds.'},()=>{
    f.run=null;c.log('The sky lifts off. A mile of red rock drops away between your feet.')
  })
}
