import {earned,leave,March,Knife,o,opt,place,known} from './common.mjs'
import {oar,guns} from './war.mjs'

// The first crossings use the long way through ordinary space. The watch
// on the travelling deck makes twelve exterior years a single home hour.
// A lantern established on arrival catches the next ship in the same hour.
const worlds=[
  ['Oar','orbitEdge',0,'A ring of working lights at the very back of March.'],
  ['Wrack','orbitWrack',1,'A yellow sun rising out of a grey field of upright fins.'],
  ['The Forge','orbitForge',2,'Two blue stars in a dark red bag. A company of lampmen abreast along the seam.'],
  ['Lo','orbitLo',3,'A hollow star with a door on it. There’s a little card tacked to the frame. “Please let me know how you found the place.”']
]
const from=c=>worlds.findIndex(([,p])=>p===c.at)
const span=[[0,12,18,30],[12,0,9,24],[18,9,0,15],[30,24,15,0]]
const events=[
  [6,'Dear Keeper, I am six today. I live in the house that you are looking at. I know you can’t see me because the mirror doesn’t work that way. Don’t make a silly face. I know about that too. Yours, Bem.'],
  [16,'I have a watch of my own. I know how many people live in this lamp tower. I know which ones were here on the day you left and I don’t think I am one of them. Are you coming to see me soon?'],
  [28,'My daughter is named after you. Of course I don’t know your name. It’s the word for people with one of their feet outside time. There are two ways of spelling it. She has chosen the difficult one.'],
  [42,'We have a union now. A rule that there must be a window within reach of everyone who has to work by night. We kicked out all the old boards and put in glass. You never saw such a thing as that first morning shift.'],
  [60,'Today I went down six flights of stairs before I noticed I’d left my stick in the laundry. I stayed down there all afternoon watching the boats on the lake. The lake is in splendid health. How are you?'],
  [75,'If you are reading this on your way home, it’s all right. I know what it costs to go even a little out of your way. I like to think of the ship, with the little white beds on either side, going up a long quiet road under the trees.']
]
export function age(f){return 6+f.years}
// The school boat gives a first visit before the usual adult meeting.
const stages=[0,20,28,42,60,75,82]
export const meeting=f=>stages.findLastIndex(n=>age(f)>=n)
const era=f=>events.findLastIndex(([n])=>age(f)>=n)
const ready=f=>Number(!!f.wrackDeal)+Number(!!f.lamps)
function advance(c,n){
  const f=c.f,prev=era(f)
  f.years+=n
  const now=era(f)
  if(now>prev)c.log('A parcel has come through the little slot above the washstand. '+(now-prev)+' more of Bem’s letters.\n\n'+events[now][1])
  if(age(f)>=82&&age(f)-n<82)c.log('The bundle is tied with black thread. A note in another hand asks that future letters go to Bem’s daughter. There are the two spellings, one crossed out.')
  if(f.reply&&f.years>=f.reply.due){
    const {kind,due}=f.reply
    f.reply=null;f.letters.push(kind)
    c.log((6+due>=82?'A note from Bem’s daughter. “I found this one in the back of her desk, already stamped.”\n\n':'')+[
      'I liked the bit about your river. I told them you can look down through it and see your own toes and they didn’t believe me. I have had to draw the toes. Here’s what I drew, I hope it’s right.',
      'The boots arrived in excellent condition, in time for the cold spell two years ago. I wouldn’t have thought to put wool in the bottom. It has made all the difference.',
      'The measurements were exact. We’ve hung the new mirror. There is a person in it carrying your letter up the steps. I suppose I am finally looking at myself.'
    ][kind])
    c.give(['orbitSketch','cloth','orbitMirror'][kind])
    c.xp(kind===2?'lore':'heart',2)
  }
}
function watch(c,add){
  const f=c.f
  if(!f.outer)return
  opt(c,add,'postbag','Open the bundle of letters',()=>{
    c.log(events.filter(([n])=>age(f)>=n).map(([n,x])=>'Year '+n+'\n'+x).join('\n\n'))
  },{group:'Lamp post'})
  if(!f.reply){
    for(const [i,[name,hint]] of [
      ['Describe the Orr','Receive a drawing of a river.'],
      ['Send a pair of boots','Spend cloth. The old pair will come back as cloth.'],
      ['Send a design for a mirror','Receive a return mirror. Requires Lore + Focus 4 or a completed tower.']
    ].entries()){
      if(f.letters.includes(i))continue
      add('write'+i,name,{hours:0,cost:i===1?{cloth:1}:{},disabled:i===2&&earned(c,'lore','focus')<4&&!f.lamps?'Need a tower or Lore + Focus 4':'',hint:hint+' Answer in 6 outer years. After Bem’s death her family answers from the archive.',group:'Lamp post'},()=>{
        f.reply={kind:i,due:f.years+6}
        c.log(age(f)>=82?'The letter goes to the archive. Bem’s daughter is trying to finish all the correspondence her mother started.':'The engineer takes a copy. One goes in the lamp post, the other stays here under the glass in case the years should get crossed.')
      })
    }
  }
  if(age(f)<82||f.reply)add('linger','Spend six years on watch',{hours:4,hint:'Four hours pass at home. '+(age(f)+6>=82&&age(f)<82?'This is Bem’s last watch.':age(f)<82?'Bem will be '+(age(f)+6)+'.':'Her daughter looks after the post.'),group:'Lamp post'},()=>{
    c.log('You write up the watch. In the minute it takes you to put a line through the waste, a whole tree has grown on the side of the nearest hill.')
    advance(c,6)
  })
  const shifts=Math.ceil((stages[meeting(f)+1]-age(f))/6)
  if(shifts>1&&!f.reply&&age(f)+6*shifts<82)add('relief','Stand '+shifts+' watches · '+(6*shifts)+' outer years',{
    hours:4*shifts,group:'Lamp post',hint:'Visit Bem at the Forge at age '+(age(f)+6*shifts)+'.'+(c.at==='orbitForge'&&!f.met.includes(meeting(f))?' You can still visit her here before leaving.':'')
  },()=>{
    c.log('The crew take turns marking off the watches on the frame of the mirror. On your last morning a long arm comes up from the lake and wipes the glass clean.')
    advance(c,6*shifts)
  })
}
function fare(c,i,j){
  const d=span[i][j]
  const swift=(c.f.lights[i]&&c.f.lights[j])
  const sail=earned(c,'wild','sail')
  return {years:swift?0:d,hours:swift?1:Math.max(2,d-Math.min(6,sail)-Number(c.f.treaty==='escort')*4)}
}
function arrive(c,i,j,years){
  const f=c.f
  c.log((years?'The mate gives you a final look through the glass and tells you to keep your hands inside the blanket. By the time the alarm sounds, '+years+' years have passed in the dark.':'You step into the bright place between two lanterns.')+'\n\n'+worlds[j][3])
  advance(c,years)
  c.move(worlds[j][1])
  if(!f.lights[j]){
    f.lights[j]=true;c.xp('lore',2)
    c.log('You screw a lantern to the landing stage. This place is tied to the other lit stations now. The years won’t pass on return journeys between them.')
  }
  if(f.lights.every(Boolean))c.mark('lanterns','Linked four suns to the same hour')
}
function routes(c,add){
  const i=from(c),f=c.f
  for(const [j,[label]] of worlds.entries()){
    if(i===j)continue
    const {years,hours}=fare(c,i,j)
    add('sun'+j,'Sail to '+label+' · '+years+' outer years',{hours,group:'Star passage',disabled:j===3&&ready(f)<2?'Bring a rider from Wrack and light the Forge':'',hint:years?'Bem ages '+years+' years in transit. Light a lantern there on arrival.':'Walk the lantern road in one home hour.'},()=>arrive(c,i,j,years))
    // Ordinary first passages put Bem at 24 at the earliest. The outward
    // packet can spend one of Loom's hours before the first watch turns.
    if(i===0&&j===2&&f.years===0&&years)add('early','Catch the school boat to the Forge · 10 outer years',{
      hours:hours+1,group:'Star passage',cost:{voidPearl:1},
      hint:'Arrive for Bem’s sixteenth birthday. Only before your first crossing or long watch. Get an hour pearl by sending food to Loom at the Cloth Market.'
    },()=>{
      c.log('The school boat left eight years ago. For an hour you hold the pearl against the dent in the pillow where a child slept on the way out. A small hot hand comes through the ticking and pulls you aboard.')
      arrive(c,i,j,10)
    })
  }
}
function edge(c,add){
  const f=c.f
  if(!f.outer)add('first','Sign the deep watch',{hours:1,hint:'Take a packet beyond March. The first trip to each star costs years there, hours at home.'},()=>{
    f.outer=true
    c.log('The ship is an open boat, long and narrow and built out of old doors. There is a cot in the bow just your size. One strap for your legs and one for your chest. The surgeon reads out the terms.\n\n“On the deck and at home only hours will pass. Out there, years. We do not promise to deliver your letters before you arrive. We do not promise that if delivered they will be opened by the person to whom they are addressed.”\n\nThere is already a letter under your pillow.\n\n'+events[0][1])
  })
}
export const stars=[oar,guns,o('beyond first')]
export default {
  places:{
    orbitWrack:place('Wrack • The travelling plain','A salt flat under a yellow sun. Tall grey triangles come up through it like the fins of enormous fish. From the nearest you hear the cry of a woman giving birth. The others call back, each in its own good time.'),
    orbitForge:place('The Forge • A tower between stars','A steel tower slung between two hot blue stars. Two hundred flights of steps go down round the inside of it. Underneath the last step lies a blue lake full of paper boats. In every boat, a little flame.'),
    orbitLo:place('Lo • The bottom of the sky','Behind the little door a ladder goes right down into Lo. Here at the bottom of the star there is a strip of river beach no wider than your sword is long. Someone has put out a chair for you.')
  },
  init:()=>({years:0,lights:[true,false,false,false],letters:[],reply:null}),
  items:{
    orbitSketch:{name:'Drawing of the Orr',desc:'A river with ten toes. On the back a little heart inside a square. Sign of the lamp post.',tags:'art paper',slot:'offhand',traits:{heart:1,spirit:1}},
    orbitMirror:{name:'Return mirror',desc:'Over your shoulder there is always somebody on a staircase, reading a letter.',tags:'glass tool',slot:'offhand',traits:{sight:3,focus:1,lore:1}}
  },
  scene(c){
    const f=c.f
    if(from(c)<0||!f.outer)return
    return 'Outer year '+f.years+' · '+(age(f)<82?'Bem is '+age(f)+' at the Forge.':'Bem’s letters are held by her family.')+(f.reply?' Post due in '+(f.reply.due-f.years)+' outer years.':'')+' Stations lit '+f.lights.filter(Boolean).length+'/4. Only new crossings and the long watch advance this clock.'
  },
  actions(c,add){
    const i=from(c)
    if(i<0)return
    if(!i)edge(c,add)
    if(c.f.outer){
      routes(c,add)
      watch(c,add)
    }
  },
  tests:[
    {name:'two letters going opposite ways',steps:[stars,o('write0 sun1 postbag sun0 sun2 sun1')],check:c=>c.has('orbitSketch')&&c.f.years===30&&c.at==='orbitWrack'}
  ]
}
