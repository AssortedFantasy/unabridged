// Optional line at the Eight Doors. All dive work is local to port.panel.
// port:beacon opens a fourth flood at Basket End. port:nightboat unlocks
// resettlement. Echo decisions persist at echo.nel, echo.pete, echo.sa.
import {site,here,move,menu,friend,bond,stable,close} from './town.mjs'
import {onsite,spot,cast} from './faces.mjs'
import {diveInit,embark,diveRules,diving,diveView,chartView,kit,goods,finds,dname} from './fathoms.mjs'
import {hostInit,hostStreet,hostPages,hostScene,hostNote} from './hosts.mjs'
import {runInit,runScene,runPages} from './runs.mjs'
import {opticsMenu,prismView,prism} from './light.mjs'
export const wellItems={
 portBeam:{name:'Watch glass of the ninth door',desc:'Turn the three little reflectors until the blue mark reaches the brow.',slot:'head',tags:'glass tool',traits:{sight:2,lore:1,sail:1},value:26},
 portBreather:{name:'Diver’s lung',desc:'A curled brass tube that pulls a long breath out of the wettest air.',slot:'back',tags:'brass tool waterproof',traits:{vigor:8,haul:2,rain:3},value:36}
}
const opening='The handle of the well goes round by itself. When the bucket comes up there is a little dish of pears at the bottom. All perfectly dry. Sarra Nine takes one. “They send us fruit now and then. A lot of people in this yard think I’m making the whole thing up.”'
export const wellInit=()=>({...hostInit(),...runInit(),...diveInit(),diver:false,lenses:0,mirrors:Array(6).fill(0),skySeen:false,beacon:false,echo:{},callDay:{}})
const personal=[
 ['oar','nel','The name on the blade',
   'Nel Basket stands with his legs well apart and his hands on his hips while you explain. When he takes up the oar he rocks over on his back foot. “He used to stand me in his boots on the bottom boards while he worked. Tell him I still have his boots.”',
   ['boat','Offer the oar to the night boat','An extra pump and a daily paid boat shift.','He trims an inch off the blade and carries the shaving home to his little girl.'],
   ['box','Give it back to the family','A bond with the Lodgers and a daily supply of tide bread.','Nel comes round the following morning. The little girl has worked out a way of standing inside her father’s boots, behind his feet. He would like you to come and see.']],
 ['flame','pete','A word for the wind',
   '“Enough,” Petrel says, experimentally. The wind goes on blowing. “She’d get it right every time.” He puts his long pole down, very slowly, against a wall. “I never used to let her light a lamp. I thought I’d go out of business.”',
   ['watch','Turn the tin into a watch light','A free reserve for diving and a daily flask of oil.','Not a breath of air moves between the holes in the tin. He leans his face in close and you see him shaped in a hundred little dots of blue.'],
   ['lamp','Set a light for her in the hospital','Standing at the Hospital and a daily evening cordial.','Her name appears on the brass plate under the lamp. Petrel’s is scratched underneath it in a much smaller hand.']],
 ['weights','sa','The number on the scales',
   'Sarra looks once at the scales, takes the little boy off her hip and sets him in the sling. He swings happily there, chewing the bag of his shirt. “That was my name on the scales. And he weighs precisely what I weighed the day the last house went down.”',
   ['lease','Turn the old trust to room money','Sarra extends a lease by a day each day you help her.','The basket goes up in the hall at the Eight Doors. Soon it is full of the little slips of paper that say how much a family owes.'],
   ['child','Put the nursery back in business','Standing with the Lodgers and a daily bowl of house supper.','She weighs every child, then every parent, then the big grey cat from the roof. A remarkable number of moths have taken up residence in its fur.']]
]
const onFile=(f,s)=>f.raised.includes(s[0])&&!f.echo[s[1]]
const where=(c,k)=>cast[k].name+' · '+(c.f.company===k?'at your side':site(spot(c.f,k,c.hour)))
function offer(c,add,record){
  const f=c.f,[id,k,title,story,...opts]=record
  add('show'+k,'Show '+goods(id)+' to '+cast[k].name,{hours:0,group:'Under the well',hint:'Discuss who should keep it.'},()=>{
    f.panel='echo'+k;f.panelAt=c.at;c.log(story)
  })
}
function decide(c,add,p){
  const f=c.f,k=p.slice(4),[, , , ,...opts]=personal.find(s=>s[1]===k)
  for(const [result,label,hint,text] of opts)add('echo'+result,label,{hours:0,hint:'Permanent. '+hint,disabled:!onsite(c,k)?'Find them again.':''},()=>{
    f.echo[k]=result
    if(result==='boat')f.pump=true
    if(result==='watch')f.flask=true
    move(f,({lamp:'lamp',watch:'lamp',boat:'hand',box:'table',lease:'table',child:'table'})[result],2)
    bond(f,k,3);c.log(text);close(f)
    if(Object.keys(f.echo).length===3)c.mark('three','Brought three lost things up from the sea')
  })
}
const pay={
 boat:['Take Nel’s boat out',4,'coin',7,'Nel keeps the little girl ashore. You can see her on a box at the end of the wharf, counting the strokes it takes you to get away.'],
 box:['Help Nel cook for his family',2,'portBun',2,'He puts both ends of the loaf aside for his daughter.'],
 watch:['Top up the watch lamps',2,'oil',2,'Petrel holds the can under his arm and calls out the height of each flame as you pass.'],
 lamp:['Tend the ferrywoman’s light',1,'portTea',1,'From the far side of the ward somebody keeps whispering “Enough.”'],
 lease:['Sort the room slips',3,'',1,'“That’s a day’s grace for each of us,” says Sarra.'],
 child:['Help out at the nursery',2,'portStew',1,'Every child brings a clean spoon. Nobody can remember which bowl is theirs.']
}
export function wellStreet(c,add){
  hostStreet(c,add)
  const f=c.f
  if(here(c)==='House'){
    if(!f.diver)add('pears','See what came up in the well',{hours:0,hint:'Go diving for the ninth door. You can borrow the equipment for free.'},()=>{
      f.diver=true;f.panelAt=c.at;f.panel='deep';c.log(opening)
    })
    else menu(c,add,'deep','Go to the wellhead',wellNote(c)||'Dive, raise salvage or tend the lamps.')
  }
  if(!f.diver)return
  if(f.skyway&&c.at==='portHouse'&&c.items.tenementLadle)add('sky','Ride the ferry to Basket End',{hint:'One hour to Twelve Towers.'},()=>{c.move('tenementYard');c.log('The rope rises into the night. Stars give way to windows.')})
  if(f.lenses===3&&c.at==='portHouse')menu(c,add,'nightline','Run the night ferry','Take passengers between the wells. File four runs to decide the use of the street.')
  for(const s of personal){
    const k=s[1]
    if(!onsite(c,k))continue
    if(onFile(f,s))offer(c,add,s)
    const r=f.echo[k]
    if(!r||f.callDay[k]===c.day)continue
    const [label,hours,item,n,text]=pay[r]
    const rent=!item&&!f.deed
    add('call'+k,label,{hours,group:'Friends from the well',hint:'Once daily. '+(rent?'Add 24 hours to your lease.':item?n+' × '+c.item(item).name+'.':'You own the place. Collect 5 coin.')},()=>{
      if(rent)f.rent=Math.max(f.rent,c.hour)+24
      else c.give(item||'coin',item?n:5)
      f.callDay[k]=c.day;c.log(text)
    })
  }
}
const equipment=[
  ['pump','Fit a double pump',{wood:1,oil:1},4,'Four more air. Free with Nel’s boat.'],
  ['winch','Mount a deck winch',{rope:1},5,'Carry one more. Ignore one weight when swimming or floating things.'],
  ['flask','Add a spare bladder',{cloth:1},4,'Restore six air once per trip. Free with Petrel’s watch light.']
]
function workshop(c,add){
  const f=c.f
  for(const [k,t,cost,n,hint] of equipment)if(!f[k]){
    const can=Object.keys(cost).every(id=>c.has(id,cost[id]))
    add('fix'+k,t,{hours:2,cost:can?cost:{coin:n},hint:hint+(can?'':' Or bring '+Object.keys(cost).map(j=>c.item(j).name).join(' and ')+'.')+' Applies next dive.'},()=>{
      f[k]=true;c.xp('craft',1);c.log(t+'. You put your mark on a little square of copper. Sarra promises to keep the set for you.')
    })
  }
  for(const k of f.raised.filter(k=>finds[k][4]==='sale'&&!f.taken.includes(k))){
    const n=2+finds[k][1]*2+(f.laws.open?2:0)
    add('salvage'+k,'Sell '+goods(k)+' · '+n+' coin',{hours:0,group:'Salvage dealer',hint:'No one at the Eight Doors needs it.'},()=>{
      f.taken.push(k);c.give('coin',n);c.log('The dealer weighs it twice, once wet and once after an energetic rubbing with a piece of sail.')
    })
  }
  if(f.raised.includes('ash')&&!f.taken.includes('ash'))add('loaf','Wake the old starter',{hours:3,hint:'Trade it to the kitchen for four tide bread instead of selling.'},()=>{
    f.taken.push('ash');c.give('portBun',4);move(f,'table')
    c.log('The smell on the landing is so familiar to some of the older tenants that you have to put a rope across the stairs to keep people from rushing the kitchen.')
  })
  menu(c,add,'deep','Return to the well','Choose a descent.')
}
const next=f=>!f.beacon?kit(f).length===3?'Set the lens bench.':'Gather the three fittings.':!f.skySeen?'Knock on the glass beyond the ninth door on the flood.':f.lenses===1?'Send an answer on the lens bench.':!f.echo.nel?'Bring Nel the oar from Inside pier.':f.lenses===2?'Guide the night ferry with the lens.':'The night boat runs.'
export function wellNote(c){
  const f=c.f
  if(!f.diver)return hostNote(c)
  return [hostNote(c),f.lenses===3&&!f.grant?'Run the night ferry at the Eight Doors.':'',f.inside?'Descent paused at '+dnameAt(f)+'.':'',f.lenses<3?'Eight Doors · '+next(f):'',...personal.filter(s=>onFile(f,s)).map(s=>'Take '+goods(s[0])+' to '+where(c,s[1])+'.')].filter(Boolean).join(' ')
}
const dnameAt=f=>dname(f.inside.at)
export function wellScene(c,p){
  const f=c.f
  if(p==='hosts')return hostScene(c)
  if(p==='deep')return 'Sarra’s well · '+f.sunk+' laden returns · '+f.raised.length+'/'+Object.keys(finds).length+' raised. '+next(f)+'\n\nPear lens in the orchard, clapper in the chapel, spring at the school. '+kit(f).length+'/3 here.'+(f.inside?'\n\n'+diveView(c):'')
  if(p==='dive')return diveView(c)
  if(p==='deepchart')return chartView(c)
  if(p==='deephelp')return diveRules
  if(p==='gearwater')return 'Improvements stay at the well. The dealer only buys objects no one has claimed.\n\nRaised · '+(f.raised.map(goods).join(', ')||'nothing yet')+'.'
  if(p==='prism')return prismView(c)
  if(p.startsWith('echo'))return personal.find(s=>s[1]===p.slice(4))[3]
  return runScene(c,p)
}
export function wellPages(c,add,p){
  if(p==='deep'){
    if(c.f.lenses===3)menu(c,add,'nightline','Run the night ferry','Choose a passenger run for the ninth door.')
    embark(c,add);opticsMenu(c,add)
    menu(c,add,'deepchart','Read the divers’ chart','See the whole street and all its treasures.')
    menu(c,add,'deephelp','Learn to dive','Air, weight, tide and recovery.')
    menu(c,add,'gearwater','Outfit the dive and sell salvage','Fit permanent improvements or sell unclaimed goods.')
  }
  if(p==='hosts')hostPages(c,add)
  runPages(c,add,p)
  if(p==='dive')diving(c,add)
  if(p==='deepchart'||p==='deephelp'){
    if(c.f.inside)menu(c,add,'dive','Return to the diver','Resume the descent.')
    menu(c,add,'deep','Back to the wellhead','Keep this descent for later.')
  }
  if(p==='gearwater')workshop(c,add)
  if(p==='prism')prism(c,add)
  if(p.startsWith('echo'))decide(c,add,p)
}
