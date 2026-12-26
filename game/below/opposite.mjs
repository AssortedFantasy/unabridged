// The opposite sphere follows only the old public channels, one instruction
// per *crossing*. Only the player's hull can use a moon road or the cable.
import {siteNames as label} from './crown.mjs'
const pairs=[
  [
    ['Post','Chime','A note in the post chute. A note on the pasture bell. You hear both through the porcelain. Together they make the sound of someone clearing her throat.'],
    ['Dam','Post','The postmistress opens her mouth. Out of the gargoyle at the Water Stair comes a little whistling voice. “Is the day school out yet?”'],
    ['Loom','Glade','A line of shadow runs the length of a white thread. At the other end a ten-year-old girl stands up in a boat and waves both arms.']
  ],
  [
    ['Loom','Chime','The girl runs her hands down a taut length of silk. The herds on the far side of the water split in two. Deep in a hoofprint is a school slate.'],
    ['Post','Dam','On one side of the slate, instructions on how to put a shadow back. On the other side, an application to run an evening class.']
  ]
]
const home=c=>c.f.calf.twin
const need=(m,i)=>{
  const pair=pairs[m.lesson]?.[i]
  if(pair)return 'You at '+label[pair[0]]+' · shadow at '+label[pair[1]]
  return m.lesson===1&&i===2?'Meet in Button Wood to go home together, or the Undersky to start a new school.':'Surface intact.'
}
const place=(m,n)=>m.path[Math.min(n,m.path.length-1)]
export function schoolDoor(c,add){
  const m=c.f.calf
  if(!m.done.includes('post'))return
  add('other','Rig an opposite sphere',{hours:0,hint:'Send a shadow diver up from the far side. Plan two voyages at once.'},()=>{
    if(!m.twin){
      m.twin={path:['Cloud'],active:false,lesson:0}
      c.log('Kit’s shadow has fallen through a hole in the school floor. At the other end of the world she has found a boat exactly like yours. She’s asking you to tell her how to get home.')
    }else c.log('Paley opens the logbook upside down.')
    m.view='other'
  })
}
export function logbook(c){
  const m=home(c)
  return [
    'You start at Button Wood. Your partner starts in the Undersky. Each time you steer, she takes her next instruction and then waits at the end. Other actions take no step. Only your sphere spends air.',
    m.lesson<2?'Visit these pairs in order on one dive. Surface intact to file the route.\n'+pairs[m.lesson].map((_,i)=>need(m,i)).join('\n')+
      (m.lesson===1?'\n'+need(m,2)+' The first successful return settles this.':''):'The opposite sphere can lead you straight across the lake once each dive.',
    'Instructions · '+(m.path.length-1)+'/12\n'+m.path.map((k,i)=>i+' '+label[k]).join(' → '),
    'The opposite sphere takes only original channels. It can wait where it is. Send it on your next dive or leave it ashore.',
    m.lesson||c.done('lantern:hand')?'Once per dive you can cross directly to your partner’s current reef. Entry pressure applies.':''
  ].join('\n\n')
}
export function plot(c,add,channels){
  const m=home(c),p=m.path.at(-1)
  const act=(id,name,hint,fn)=>add('twin'+id,name,{hours:0,group:'Opposite sphere',hint},fn)
  if(m.path.length<=12)for(const k of [...channels(p),p])act(k,(k===p?'Hold at ':'Go to ')+label[k],'Steering '+m.path.length,()=>{
    m.path.push(k);c.log('Step '+(m.path.length-1)+' · '+label[k]+'.')
  })
  if(m.path.length>1){
    act('undo','Erase the last instruction','',()=>{m.path.pop();c.log('You rub off the last line.')})
    act('clear','Start a fresh page','Keep story progress.',()=>{m.path=['Cloud'];c.log('A clean page. The boat waits under the clouds.')})
  }
  for(const on of [true,false])act(on?'on':'off',on?'Send the second sphere':'Leave it ashore','Save this route. '+(on?'Hitch up the moon too.':''),()=>{
    m.active=on;c.f.calf.view=''
    if(on)c.f.calf.awake=true
    c.log(on?'A small dark hand gives the thumbs up from the bottom of the lake.':'The opposite boat goes back on its hook.')
  })
}
export function launchTwin(c){
  if(c.f.sling&&home(c)?.active)c.f.sling.twin={n:0,done:0,used:false}
}
export function crossing(c){
  const a=c.f.sling?.twin
  if(!a||a.used)return ''
  const m=home(c)
  return m.lesson>=1||c.done('lantern:hand')?place(m,a.n):''
}
export function moveTwin(c,k,portage){
  const a=c.f.sling?.twin
  if(!a)return
  a.n++
  if(portage){a.used=true;c.log('The shadow takes the end of the cable. For one breath you see the lake turned inside out.')}
  const m=home(c),p=place(m,a.n),pair=pairs[m.lesson]?.[a.done]
  if(pair&&pair[0]===k&&pair[1]===p){
    a.done++;c.log(pair[2])
  }else if(m.lesson===1&&a.done===2&&k===p&&(k==='Cloud'||k==='Glade')){
    a.done++;a.end=k
    c.log(k==='Cloud'?'Two lamps shine through the window of an empty schoolroom in the sky. On the glass a girl is writing her name backwards.':'The little boat comes alongside. A line of black stitches closes the hole under the school desk.')
  }
}
export function twinScene(c){
  const a=c.f.sling?.twin
  if(!a)return ''
  const m=home(c)
  return '\nShadow · '+label[place(m,a.n)]+' → '+label[place(m,a.n+1)]+(m.lesson<2?'\n'+need(m,a.done):'')
}
export function twinLand(c,crash){
  const a=c.f.sling?.twin
  if(!a||crash||a.done<3)return
  const m=home(c)
  m.active=false;m.lesson++;m.path=['Cloud']
  if(m.lesson===1){
    c.mark('other','Found the girl on the other side')
    c.log('Six birthdays up here might be a minute for her. The girl in the other sphere is still ten. Plan one more trip from the moon pen. Once each dive she can pull you to her present reef across open water.')
  }else{
    m.end=a.end
    if(a.end==='Cloud'){
      c.mark('skyschool','Opened an evening school under the clouds')
      c.log('Faint white scratches appear on the lower face of a cloud. On the clean side of every cloud she can reach, your first pupil is teaching the sky how to read. In the Half Light District you can now make your double take an extra step.')
    }else{
      c.mark('schoolmates','Sat two girls at one desk')
      c.log('You find two names in the class register against a single age. A postcard from the future slips between the pages. In the Half Light District you can now make your double step back.')
    }
    c.xp('heart',2);c.give('belowGlass',2)
  }
}
