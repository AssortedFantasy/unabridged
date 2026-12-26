// The retired keeper lives three further turns. No missed visit causes a toll.
// There is room for one old person at the stove, independent of cargo berths.
import {role,project,name,nav} from './basin.mjs'
import {memory} from './lives.mjs'
const dates=[
  [
    'Brin has gone to live at the works. All day on the porch a pair of boots waits for somebody to take it there.',
    'Brin finally writes. “They put a village on the bottom of the lake before they let the water in. I want to see which house they gave us.”',
    'In the morning you find two pairs of boots on the porch, one black and one green. The green ones have the soles worn right through.',
    'Brin takes your hand. Together you sink the boots, stuffed with watercress seed, where the house would have been.',
    'You turn the boots into four little shoes. The children make a game of walking in step.',
    'With the last of the luggage off the raft a green boot breaks the surface, a single white flower standing upright in it.'
  ],
  [
    'Dun the postman is halfway through a life’s worth of rounds. Every day he brings the same empty sack and stays the same twelve minutes.',
    'In the post bag is a letter addressed to someone’s first love. All it says on the outside is YOU KNOW WHO YOU ARE.',
    'Dun is at the back door with the letter in his hand. It has been round the valley a hundred times. The outside is covered with kisses.',
    '“I know who I am.” Dun pulls up a chair and stays for the rest of the day.',
    'The children use the last scrap of space on the envelope for one green thumbprint each. It goes round the valley again.',
    'Dun walks the whole route on the day of the funeral, collecting every letter he gets. He tips the sack into the empty grave.'
  ],
  [
    'The night ferryman is afraid of the dark these days. Two old people at a window wait for dawn and won’t tell each other why.',
    'The ferry is gone, the landing too. On moonless nights you hear a stick tapping from the place where the bell used to be.',
    'A lease has come up on a good square yard of darkness. Three farthings a year, no pets.',
    'You sit holding the lantern for as long as it takes. The light goes out of its own accord in the morning.',
    'The little ones stay up far too late making faces at one another by the light of a match.',
    'For the burial you keep the lantern going all night. In the morning you can just make out familiar shapes under the surface of the glass.'
  ],
  [
    'Your three guardians have taken to exchanging birthdays. One claims to be forty-seven, the others have not decided.',
    'An invitation arrives for a birthday party in an empty room. It is addressed to all three of the people who used to carry you up the stairs.',
    'The cake weighs thirty pounds. The icing bears a row of little white steps. There is nobody strong enough left to take it up.',
    'You make the journey one small plate at a time. For the first time in years the old nursery is full of talk.',
    'The children pull the cake to pieces. The three old people take turns eating the crumbs out of their hands.',
    'You have been clearing the room for a week. Under a loose step you find a year’s worth of silver sixpences and a small hard piece of cake.'
  ]
]
export const elder=f=>f.t>=4&&f.t<20&&f.t%4<3?f.book.at(-1):null
const visiting=f=>elder(f)?.home
export function elderText(f){
  const r=elder(f),a=f.t%4,i=f.book.length-1
  const visit=r.seen===f.t
  const pledge=visiting(f)?'Helping as '+role[r.trade]+'.':'An invitation to the stove brings their trade until age 88.'
  return r.head+', '+(64+8*a)+'. '+pledge+'\n\n'+dates[i][a]+
    '\n\n'+(r.trust[r.steward??r.choice]>=4?'“Listen. You must remember this.”':'“I was never sure you’d remember.”')+' '+memory(4*i+a,f.story[4*i+a])+
    (visit?'\n\nYou have spent time together this turn.':'')+'\n\nTwo visits let you inherit a custom after their death. This chance ends next handover.'
}
export function elderNav(c,add){
  const f=c.f,r=elder(f)
  if(r)nav(c,add,'elder','Visit '+r.head+', '+(64+8*(f.t%4)),'elder','A retired keeper’s last years. Learn their trade and pass down a custom.')
  const b=f.book.at(-1)
  if(f.t<20&&f.t%4===3&&b?.died&&!b.rite)nav(c,add,'wake','Hold a wake for '+b.head,'wake','Remember the previous keeper before you make your will.')
}
export function elderActions(c,add){
  const f=c.f,r=elder(f),i=f.book.length-1,a=f.t%4
  if(!r||r.seen===f.t)return
  function visit(text){
    r.seen=f.t;r.visits=(r.visits||0)+1
    c.log(text)
  }
  if(!r.home)project(c,add,'inviteBack','Make a place by the stove','Gain the '+role[r.trade]+' trade for the rest of their life. No berth needed.',()=>{
    r.home=true;f.oldTrade=r.trade
    visit(r.head+' says there is no need to go to any trouble. By tea the chairs are in the right order again for the first time in eight years.')
  },1,'',0,'Old age')
  if(a===2){
    project(c,add,'alone','Spend the last afternoon together','A second project crew helps before the funeral.',()=>{
      visit(dates[i][3]);r.crew=true
    },0,'',0,'Old age')
    project(c,add,'little','Bring the grandchildren','Both children gain 2 trust.',()=>{
      f.trust=f.trust.map(x=>x+2);visit(dates[i][4])
    },0,'',0,'Old age')
    return
  }
  const witnesses=f.carried.filter(k=>['hold','raft'].includes(f.map[k]))
  for(const w of witnesses)project(c,add,'seeWard'+w,'Take a holiday in '+name(w),'Only with families you lifted before the flood. Hear a claim to the land and bind the old ward to an oath of sharing.',()=>{
    if(!f.witnesses.includes(w))f.witnesses.push(w)
    visit('The old people of '+name(w)+' let you carry the little table out into the sun. As you pass the bread between them the story comes together. '+r.head+' is ready to swear to it in court.')
  },0,f.witnesses.includes(w)?'Already testified':'',0,'First neighbours')
  project(c,add,'walkOld','Take an afternoon off','Spend a visit together. Gain 2 Heart experience.',()=>{
    c.xp('heart',2);visit(a?'The two of you walk a long way without saying anything. Halfway back you change sides to keep the sun out of each other’s eyes.':'The old keeper leads you out into the daylight. You sit in the shade practising the old family signatures, yours included.')
  },0,'',0,'Old age')
}
export function goodbye(c){
  const f=c.f,r=f.book.at(-1),i=f.book.length-1
  if(f.t>=20||f.t%4!==3||!r)return
  f.oldTrade='';r.died=true
  if(r.crew)f.work+=2
  c.log(r.head+' dies in the spring, aged eighty-seven. '+dates[i][5]+(r.crew?' The neighbours lend you two extra projects this turn.':'')+' You can hold a wake in the kitchen before handing on.')
}
export function wakeText(f){
  const r=f.book.at(-1)
  return 'A place at the table for '+r.head+'. “'+r.words+'”\n\n'+(r.visits>=2?'Choose a custom to keep in this house.':'You can ask the neighbours to tell a story or mark the date in the book.')
}
export function wake(c,add){
  const f=c.f,r=f.book.at(-1)
  if(r.rite)return
  function rite(kind,text){
    c.log(text);r.rite=kind;f.page='home'
    c.mark('wake','Sat with the old keepers of Malkin')
  }
  add('stories','Invite the neighbours to speak',{hint:'Gain 3 timber from the funeral platform.'},()=>{
    f.wood+=3
    rite('voices','You are startled, at the end of a very long night, by the sheer number of times the old keeper got into a fight. The boatmen leave you the planks to take home.')
  })
  add('stone','Choose an inscription',{input:{label:'Words for the family book',initial:'Knew a good boat when they saw one.',limit:100},hint:'Record an epitaph and gain 2 Lore experience.'},s=>{
    r.stone=s||'Keeper of the house.';c.xp('lore',2)
    rite('stone','The sexton takes down your words one at a time. “'+r.stone+'”')
  })
  if(!(r.visits>=2))return
  for(const [k,title,hint,text] of [
    ['fires','First fire','Begin each new life with an extra project.','Before sunrise someone has set a match to the fire. The kettle is already singing.'],
    ['forget','A day off','Outings never cost a project.','A parent takes the day off to teach you to whistle. Nobody asks you to make a living at it.'],
    ['cups','Extra cup','With just 2 trust the other child will stay.','There is an extra cup at every meal now. People begin to get the idea.'],
    ['sprig','Sprig of willow','You may bind a new ward to a shared title without spending a project.','At every burial the children push a live stick into the mud. The ground is dotted with groves.']
  ])if(!f.customs.includes(k))add(k,title,{hint,group:'Family custom'},()=>{
    f.customs.push(k);rite(title,text)
  })
}
