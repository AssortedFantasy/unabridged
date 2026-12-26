import {boards,walks,targets,flash} from './lamps.mjs'
import {crew} from './round.mjs'

// stories[1..6] follow the chair IDs + 1. Route 0 strengthens the gift,
// route 1 the animal. The last two hearings govern different rights.
const stories=[
  ['The first door',['Soot','Pearl'],
    '“A street of doors,” says $. “Watch. I can make things change their minds.” On the pavement a bird’s black shadow takes fright at the light. The little pearl of sun on its eye follows the lamp. Can you put the bird at 5 and the pearl at 4?',
    ['Let the bird in','The bird hurries home through a slit between the stones. A whole town opens under your feet.\n\nSeven years ago when the roads came back, some of the people standing on them lost their shadows. Most shadows went back to their old feet. The ones who had started families down here kept the doors locked. Six households are willing to talk.']],
  ['A mile to spare',['Horse','Track'],
    'Tilda measures roads with a chestnut mare. She charged for seven miles where there were six and saved the extra mile for her old age. It leads down here. At the other end her shadow keeps a stable for horses put down on the road. There is very little grazing.',
    ['Give the mile to Tilda','Tilda sows her pension in oats. The horses down below begin to dream of a wind blowing through the heads of grain.'],
    ['Keep the stable below','Tilda is seventy in the morning. She goes into town on foot and comes home on a little black horse with two white socks. On her lap a parcel of books on veterinary practice.']],
  ['The widow of a living man',['Spade','Bell','Man'],
    'Yarrow’s husband took sick at the Reversal. His shadow died. The man lived, got up, made a good breakfast, ran away with the river company. Down here his stone says BELOVED. Every day Yarrow lays a different flower on the stone. Every day the bell asks her who is dead.',
    ['Carry the bell upstairs','“My marriage,” says Yarrow. She rings for it until all the handles of all the doors in Farbank are shaking. The sexton invites everybody to a funeral tea.'],
    ['Give the stone to the man','The man sits up in bed one night on a boat in Lorn and knows that he is missed. A week later you see a second bunch of flowers on the grave, tied with greasy blue twine.']],
  ['A child of butter',['Cradle','Hand','Moon'],
    'Bess stole the cream from a hundred farms on the first night of May. She churned it by moonlight. A little boy stepped out of the tub, so beautiful she kept him. A day later he ran down the drain. He is here in a cool cellar. He likes model boats, and the light of a single star.',
    ['Make a cold house above','Every dairy gives one stone, Bess the door. He runs a succession of boats under it, testing the fit. The mothers come to see if he has the eyes of any of their missing sons. He does not.'],
    ['Let the boy stay below','Bess gives up her claim. The boy begins to write to her during the long hot months, mainly about boats. At the end of one letter there is a large inky kiss.']],
  ['The unstruck coin',['Head','Tail','Die'],
    'Jo worked at the mint when the king was sick. They struck a new face into the coinage once a month to keep up with his appetite. Her shadow filed each silver shaving into a country where the king had died young. In one of them her brother is still alive.',
    ['Spend that country','You buy the life of a boy on the scaffold here in Farbank. Jo keeps a penny sharpened like a knife and never again draws the king with a chin.'],
    ['Climb through the die','Jo reaches her brother in a washhouse on a rainy day. They wash the whole morning side by side. When she has to come home he makes her take half the dry clothes.']],
  ['The voice that broke',['Treble','Bass','Bee'],
    'When Gant’s voice broke his treble left by the window. Now a man of forty stands on the bank and a child of nine sings the high part of the service below. Neither knows how to finish. The bees here are sick from the noise.',
    ['Build the missing chord','An enormous quiet. The windows open one after another. In each a man singing in the voice he had at nine. Gant draws breath for the first time in thirty years.'],
    ['Take the bees out','You walk towards the river in a fur coat of bees. All the way down the hill you can hear the two voices running down the last four notes, again and again. The singers seem content.']],
  ['Room for the drowned',['Boat','Boy','Girl'],
    'Kiel has carried one passenger too many across the Orr all his life. There are twins on opposite banks who take turns to have the one body. In winter the girl hauls brick. In summer the boy picks pears. Both would like a chance to go to school.',
    ['Carry the school across','A dozen children in a boat are a full-time job. The twins share an exercise book, working from opposite ends. They learn one another’s names in the middle.'],
    ['Bring both children here','A boat as thin as a fingernail comes in at dawn. The children run up the bank on four good legs. Kiel turns his collar up and goes to find somebody who sells school coats in pairs.']],
  ['Your turn at the doors',['Heel','Goose','Sun','Name'],
    '$ has asked for a hearing. “I have all these memories of being you, and I like them a great deal. I have none of being me. Do you suppose we could do something about that?”\n\nOne door leads to a double body, able to sing in harmony with itself. Through the other there is a little house to let among the nesting geese.',
    ['Share a body','You roll up both sleeves. Two people lift one arm and point, with some difficulty, to the moon. That night you dream two dreams. In the other one you have always been called $.'],
    ['Give $ a house','The landlord eyes your empty heels and asks very quietly if he can put two names on the lease. You say no. At the gate $ gives you your first letter, written before the hearing. “Come to supper. Any night.”']],
  ['An invasion of light',['East','West','Lamp','Child'],
    'Every door in Farbank has a crack of daylight under it. Each dawn a finger wider. When the sun gets in, the children here will learn to cast shadows. There will be another town underneath this one. The old witches are terrified. The children are practising.',
    ['Lead the children out','The first procession comes up through reeds in the rain. Six mothers at Gander Pool take off their aprons and wrap the children. Six mothers in Farbank fall asleep in shirts still damp from the river. You find room for a fourth voice.'],
    ['Light the lower sun','At dawn you see a farrier’s daughter turn to her own shadow, perfectly black on the whitewashed wall. “Do you want to play?” she asks it. Far down below your feet a new street opens its first door.']]
]
const tricks=[
  'Take two steps, checking mirrors and drains between them.',
  'Hold the first traveller still.',
  'Everybody follows the light this flash, even fleers.',
  'After the step, reverse every traveller’s nature.',
  'Only the first traveller moves.',
  'Join the ends of the street, so a step past the end comes out at the other.',
  'Pull the last traveller two steps. Let the others stay.'
]
const write=(c,t)=>t.replaceAll('$',()=>c.f.twin)
const board=f=>boards[f.puzzle.id]
const plans=a=>a.path?[a.path]:walks[a.id]
const doors=a=>a.path?[a.dest]:targets[a.id]
const routeName=(c,a,j)=>a.path?'Join '+c.place(a.from).name+' to '+c.place(a.to).name:write(c,stories[a.id][3+j][0])
export const settled=f=>f.legacy.filter(x=>x!==null).length
const closed=(f,i)=>!i?f.bird:i<=6?f.legacy[i-1]!==null:i===7?!!f.fate:!!f.dawn
const vector=(i,p)=>p.map((x,j)=>stories[i][1][j]+' '+Math.abs(x)+(x<0?' in':' out')).join(' · ')
const same=(a,b)=>a.every((x,i)=>x===b[i])
const benefit=(i,j)=>{
  if(i===7)return j?'Free parcel calls and one more roost.':'Choose one singer at a time to strengthen both of their spells at the pool.'
  if(i===8)return j?'Light a second lamp in every street. Unlock the endless streets.':'Seat four witches at once. Unlock the endless streets.'
  if(!i)return 'Open the six households.'
  return 'Recruit '+crew[i-1].name+'. '+(j?crew[i-1].skin+' lasts 9 turns.':['3 free walks per cast.','Bank 10 healing per cast.','3 copies per cast.','12 turns of borrowed gear.','3 lessons per cast.','3 tides per cast.'][i-1])
}
const limit=f=>f.dawn==='below'?2:1
function begin(c,id){
  c.f.puzzle={id,p:[...boards[id].start],history:[],used:0,spell:-1}
  c.log(write(c,stories[id][2]))
}
export function under(c){
  const f=c.f, a=f.puzzle
  if(!a)return !f.bird?'A reflection of a bird beats helplessly against the underside of the water.':
    [settled(f)+'/6 households. '+(f.fate?'Your own hearing is settled.':settled(f)>=3?f.twin+' asks to speak.':'Hear three households to call your own hearing.'),
    f.dawn?'The sun has risen.':settled(f)===6&&f.fate?'A seventh family is gathering at a crack under the door.':''].filter(Boolean).join(' ')
  const b=board(f), i=a.id
  return [
    (a.path?'The endless streets':stories[i][0])+' · doors 1–'+b.n+'. In follows a lamp, out flees. A traveller on the lamp stays put.',
    b.mirror?'Enter mirror '+b.mirror.join(' or ')+' to switch in and out.':'',
    b.passage?'A drain joins '+b.passage.join(' and ')+'. Enter either and come out at the other.':'',
    'Now · '+vector(i,a.p),
    ...doors(a).map((p,j)=>routeName(c,a,j)+' · '+vector(i,p)),
    (a.spell>=0?'Next flash · '+crew[a.spell].name+'. ':'')+(limit(f)-a.used)+' witch '+(limit(f)-a.used===1?'trick':'tricks')+' left. '+(a.history.length?'Lamps · '+a.history.map(h=>h.l+(h.spell>=0?'*':'')).join(', '):'')
  ].filter(Boolean).join('\n')
}
function accept(c,i,j){
  const f=c.f
  f.puzzle=null
  c.log(write(c,stories[i][3+j][1]))
  if(closed(f,i))return
  if(!i){f.bird=true;c.mark('bird','Opened Farbank');c.xp('lore',2)}
  else if(i<=6){
    const id=i-1
    f.legacy[id]=j
    if(!f.members.includes(id))f.members.push(id)
    c.mark('house'+id,stories[i][3+j][0]);c.xp(j?'wild':'heart',2)
    c.give('covenFeather')
    c.log(crew[id].name+' can now sit in any chair. '+benefit(i,j).split('. ')[1]+' A pinion comes loose from the wet black sky.')
  }else if(i===7){
    f.fate=j?'leave':'join'
    if(!j)f.bound=f.chairs[0].who
    c.mark(f.fate,j?'Gave '+f.twin+' a house':'Shared a body with '+f.twin)
    c.give('covenShoe')
    c.log(benefit(i,j)+' A pair of shoes waits by the door.')
  }else{
    f.dawn=j?'below':'above'
    if(!j)f.chairs.push({who:f.members.find(k=>!f.chairs.some(x=>x.who===k)),skin:true,off:false,when:'road'})
    c.mark(f.dawn,stories[i][3+j][0]);c.give('covenDawn');c.log(benefit(i,j)+' The last lamp belongs to you.')
  }
}
export function farbank(c,add){
  const f=c.f,a=f.puzzle
  if(!f.circle){
    add('wake','Climb the slippery bank',{hours:0},()=>{c.move('covenPool');c.log('You come up for air.')})
    return
  }
  if(!a){
    add('wake','Climb up to Gander Pool',{hours:0},()=>{c.move('covenPool');c.log('The sun comes up with you in a mouthful of water.')})
    if(f.dawn)streets(c,add)
    for(let id=0;id<stories.length;id++){
      if(id&&!f.bird||id===7&&settled(f)<3||id===8&&(!f.fate||settled(f)<6))continue
      const done=closed(f,id),person=id>0&&id<=6?crew[id-1].name+' · ':''
      add('street'+id,person+stories[id][0],{hours:0,group:done?'Rehearse a settled case':'Street hearings',
        hint:done?'See both routes without changing the settlement.':targets[id].map((_,j)=>benefit(id,j)).join(' / ')},()=>begin(c,id))
    }
    return
  }
  const i=a.id,b=board(f)
  for(const [j,target] of doors(a).entries()){
    const done=!a.path&&closed(f,i)
    add('accept'+j,(done?'Rehearse · ':'')+routeName(c,a,j),{
      hours:done?0:1,group:'At the doors',hint:done?'Practice only.':a.path?'Create a permanent two-way street.':'Permanent. '+benefit(i,j),
      disabled:same(a.p,target)?'':'Reach '+vector(i,target)+'.'
    },()=>{
      if(!a.path)return accept(c,i,j)
      f.streets.push([a.from,a.to]);f.puzzle=null;c.give('covenFeather')
      c.mark('street','Made a street out of shade')
      c.log('All night the bricklayers put down cobbles. At dawn the foreman draws his boot through a puddle. It comes out dry in '+c.place(a.to).name+'. Open the pin at either end for free passage.')
    })
  }
  for(const l of b.lamps){
    const p=flash(b,a.p,l,a.spell)
    add('lamp'+l,'Flash lamp '+l,{hours:0,hint:vector(i,p),group:'Lamplight'},()=>{
      if(a.history.length===20)a.history.shift()
      a.history.push({p:a.p,l,spell:a.spell})
      a.p=p
      if(a.spell>=0)a.used++
      a.spell=-1
      c.log(vector(i,p)+'.')
    })
  }
  if(a.used<limit(f))for(const x of f.chairs){
    const id=x.who
    add('trick'+id,(a.spell===id?'Cancel ':'Call ')+crew[id].name,{hours:0,hint:tricks[id],group:'Change the next flash'},()=>{
      a.spell=a.spell===id?-1:id;c.log(a.spell<0?'Ordinary lamplight.':tricks[id])
    })
  }
  if(a.history.length)add('undo','Undo the last flash',{hours:0,hint:'Recover its trick. Up to 20 steps.'},()=>{
    const h=a.history.pop();a.p=h.p;a.spell=-1;if(h.spell>=0)a.used--
    c.log('The lamp takes its light back.')
  })
  add('rules','Read the street signs',{hours:0},()=>{
    c.log('All travellers step at once. “In” moves one door towards the lamp, “out” one away. Stop at the ends. You can share a door. Only entering a mirror flips a direction. A drain makes a single crossing on entry. Match the numbers AND directions, then choose the door. You can use the same lamp again. A trick changes just one flash and is optional.')
    if(!a.path)c.log(write(c,stories[i][2]))
  })
  for(const [j,seq] of plans(a).entries())add('hint'+j,'Ask the bird · '+routeName(c,a,j),{
    hours:0,hint:'Reveal a complete route from the start.'
  },()=>c.log('From the start with no tricks, flash '+seq.join(' → ')+'.'))
  add('reset','Restart this street',{hours:0},()=>{
    a.p=[...b.start];a.history=[];a.used=0;a.spell=-1;c.log('The lamps come on at the beginning of the street.')
  })
  add('quit','Leave this street',{hours:0,hint:'Discard the current walk.'},()=>{f.puzzle=null;c.log('The lamp cools in your hand.')})
}

// A newly surveyed pair of roosts needs no continuing maintenance. At
// most 29 streets, each hub with degree <=2, even after moving every roost.
function streets(c,add){
  const f=c.f
  const posts=f.roosts.map(r=>r.at)
  const degree=x=>f.streets.filter(pair=>pair.includes(x)).length
  if(!f.origin||!posts.includes(f.origin)){
    add('streetbook','Read the endless street book',{hours:0,group:'The endless streets'},()=>{
      c.log('Link two roosts with a street of shade. Wear the pin to cross for free from either end, even after the roosts move. Each station fits two streets. Unpick a street at either end.')
      c.log(f.streets.map(pair=>pair.map(k=>c.place(k).name).join(' ↔ ')).join('\n')||'No streets yet. Set roosts at two outdoor stations to begin.')
    })
    for(const x of posts)add('from'+x,'From '+c.place(x).name,{
      hours:0,group:'The endless streets',disabled:degree(x)>=2?'Two streets here already.':posts.length<2?'Set a second roost.':''
    },()=>{f.origin=x;c.log('Which roost will be the other end?')})
  }else{
    const from=f.origin
    add('cancel','Cancel street from '+c.place(from).name,{hours:0,group:'The endless streets'},()=>{f.origin='';c.log('You close the book.')})
    for(const to of posts)if(to!==from)add('to'+to,'To '+c.place(to).name,{
      hours:0,group:'The endless streets',disabled:degree(to)>=2?'Two streets here already.':f.streets.some(q=>q.includes(from)&&q.includes(to))?'Already linked.':''
    },()=>{
      f.origin=''
      const id=3+c.rand(6),b=boards[id],path=[]
      let dest=b.start
      for(let step=0;step<9;step++){
        const lamps=b.lamps.filter(l=>!same(dest,flash(b,dest,l)))
        if(!lamps.length)break
        const l=c.pick(lamps);path.push(l);dest=flash(b,dest,l)
      }
      if(same(dest,b.start)){path.splice(0,path.length,...walks[id][0]);dest=targets[id][0]}
      f.puzzle={id,path,dest,from,to,p:[...b.start],history:[],used:0,spell:-1}
      c.log('Two roads set out underground to find each other. A citizen of each end carries a coloured lamp.')
    })
  }
}
