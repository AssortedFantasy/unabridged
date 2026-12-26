import {peoples,sites,restore} from './world.mjs'
import {helm,ports,helmScene,landExit,launch,table,where} from './flight.mjs'
import {stitch,laundryScene} from './laundry.mjs'
import {gears,workshop} from './works.mjs'

export const relief=()=>({spare:false,asked:false,prism:false,lessons:[],taught:false,cover:'',walk:'',steps:[],returning:false,fetchAge:-1})
export const cabinet={
  planetTable:{name:'Whin’s kitchen table',desc:'The tablecloth is littered with spilled salt, a white map of the galaxy. On a high stool sits a woman with smoke in her hair.'},
  planetHelm:{name:'The world under way',desc:'Coasts turn dark as the safety line unreels.'},
  planetLanding:{name:'At the far end of the lamp',desc:c=>where[c.f.dock][0]}
}
export const clothes={
  planetHood:{name:'Swifts’ hood',desc:'White as new snow. There is always a little wind in it.',slot:'head',traits:{sight:2,speed:2},tags:'cloth garment'},
  planetWrap:{name:'Clothes for two people',desc:'Straps for a passenger, lined with the wool of a very small sun.',slot:'back',traits:{haul:3,warmth:3},tags:'cloth wool garment'},
  planetSail:{name:'Night window',desc:'An opening in the dark. Can be set before a wind.',slot:'offhand',traits:{sail:3,focus:2},tags:'cloth canvas'},
  planetCollar:{name:'Hess’s silver collar',desc:'A little bell rings on the far side of the sun when you move.',slot:'charm',traits:{speed:2,wild:2},tags:'silver metal'},
  planetCuff:{name:'Tebb’s cuff link',desc:'A fastening between one weather and the next. Warm even in blizzard country.',slot:'charm',traits:{fire:3,warmth:2},tags:'metal brass'}
}
const tasks=[
  ['Rain','Let water evaporate from a hot strip and fall further east.','“I thought they were throwing it away.” Tap tries it on a tiny scale. A whole shower falls out of a single cloud the size of a hat.'],
  ['Ice fishing','Raise the Long Ice to three where two waters lie.','“But what’s underneath?” A bright mark appears in the ice. You show her how to keep the hole from freezing over.'],
  ['Neighbours','Bring two peoples to strength 2 or more in the same strip. An established neighbour speeds up growth.','Tap looks in through a little door. Two bowls have been put out for supper and someone is laying a third place. She stops shining, just for a moment.']
]
const samples=f=>tasks.flatMap(([name,line],i)=>f.lessons.includes(i)?[]:[name+' · '+line]).join('\n')
export const homework=f=>f.prism&&!f.taught?'Tap’s lessons · '+(samples(f)||'Ready. Return to her cradle.'):''
export function teach(c,wet){
  const f=c.f
  if(!f.prism||f.taught)return
  const ready=[wet,f.life.some((row,i)=>row[3]===3&&f.sea[i]===2),f.life.some(row=>row.filter(v=>v>=2).length>=2)]
  ready.forEach((ok,i)=>{
    if(ok&&!f.lessons.includes(i)){
      f.lessons.push(i);c.log('You show Tap a little light. '+tasks[i][2])
    }
  })
}
const cradleScene=f=>f.taught?'Tap is busy laying tables on the smallest of her planets. Every plate gets a little of everything.':!f.prism?
  'Tebb’s companion is a little red star with the habit of following you around the room with her eyes. “I could do his job,” she says. “I do it over here all the time.” Through the bars of her cradle you see twenty perfectly circular planets, all baked through.':
  'A tiny image of your world hangs on the ceiling over the cradle. Tap watches it night and day.\n\n'+(samples(f)||'She has seen all three lessons.')
function tutor(c,add){
  const f=c.f
  if(!f.prism)add('prism','Put a prism over the cradle',{hint:'Show Tap rain, ice fishing and two peoples sharing a strip as you advance ages.'},()=>{
    f.prism=true
    c.log('“School?” she says. “I always wanted to try that.”')
  })
  else if(!f.taught){
    if(c.done('void:contact')&&!f.lessons.includes(0))add('lilt','Show her the water of Lilt',{hint:'Teach rain from your visit to March.'},()=>{
      f.lessons.push(0);c.log('You tell her about the way the water there hangs in the air, like tears in the eyes. '+tasks[0][2])
    })
    add('graduate','Lend her the keys to the sky',{disabled:samples(f)?'Show all three lessons from the mantle.':''},()=>{
      f.taught=true;c.xp('heart',3)
      c.log('“If somebody’s getting cold on this side I have to think about the other side BEFORE I go over there.” She turns up the light just a fraction. “I think I can do that.”')
    })
  }
}
const wake=f=>f.hess?'Hess still likes to come running out here. One or both collars can be found on the way back. Bring both in one trip for Whin’s reward.':
  'The old sun is still here. She has flopped down on her side for a sleep, paws twitching. The name on her dish is HESS. When you whistle she springs up and shakes a billion tiny worlds out of her hair.\n\nShe noses your hand, then looks back the way you came. She wants to go home.'
const covers=[
  ['tap','Let Tap take the early shift','Leap noon two strips in either direction.','Tap hangs the prism about her neck. “If there’s a third bowl at supper, that’s mine.”'],
  ['mill','Turn on the noon works','Design your own sunlight at the works.','The old engine turns over. Three great shutters open together and the morning comes down like warm rain.'],
  ['dog','Split the day with Hess','Let Hess fetch a vanished people from their bones each age.','The old dog trots out, trailing a long plume of golden hair. A hundred mountains lift their heads and turn to face the familiar light.']
]
const ready=f=>[f.taught,f.fixed,f.hess]
const itinerary=[
  ['frost','The Pale Reach','Stand under the frozen falls','Tebb stretches out his palms to the drops thawing on the underside of the ice. “This is where I bought that suit. It was for a dance.” He shows you three steps of it.'],
  ['red','Kettle Country','Borrow a candle of iron','He blows it out, to everybody’s surprise. For a while he watches the dark, the way a man in a boat watches the horizon.'],
  ['sky','The Blue Stair','Come down the ladder together','Swifts cling to his coat, half a dozen on each sleeve. “If I’d been clever enough to ask for this twelve years back I might never have taken that job.”'],
  ['under','The Lantern Sea','Wait for the fishing boats','He leans over the gunwale, watching his face turn between the ripples. “Got her chin, haven’t I?” From all over the black lake, the heads of little blind fish turn towards him.'],
  ['voidArch','The moon’s back kitchen','Visit the cook','Tot comes as far as the kitchen door, looks him up and down, and bursts into tears. “Look what they’ve done to your collar.” She sits him down and starts picking the stitches out.']
]
export const strolling=(f,at)=>f.cover&&!f.returning&&itinerary.some(([id])=>id===at)&&!f.steps.includes(at)
export function outing(c,add){
  const f=c.f
  if(!strolling(f,c.at))return
  const [,,label,line]=itinerary.find(([i])=>i===c.at)
  add('walk',label+' with Tebb',{group:'Tebb’s day off',hint:'Visit any two places, then go home to the lamp tower.'},()=>{
    f.steps.push(c.at);c.log(line)
    if(f.steps.length===2)c.log('He takes his shoes off to rest his feet. “I think I’d like to see my mum now. When you’re ready.”')
  })
}
export function tea(c,add){
  const f=c.f
  if(!f.cover||f.returning)return
  const done=(id,label,hint,line)=>add(id,label,{disabled:f.steps.length<2?'Walk with Tebb in any two places.':'',hint},()=>{
    f.walk=id;f.returning=true;c.give('planetCuff');c.xp('heart',3)
    c.mark('holiday','Gave a sun a day off')
    c.log('Whin has forgotten how to make tea for two. Three boilings of the kettle before the pot gets to the table. Then they sit, mother and son, saying nothing at all.\n\n'+line+'\n\nWhen you get up to go he presses a little cuff link into your hand. “Didn’t think I’d ever get to wear them again.”')
  })
  done('summer','Make a rota with the relief','Tebb keeps the job. Take lamp oil and bread at the tower every day.','The years ahead have little Sundays in them now. You see him out on the ice sometimes in his shirt sleeves pushing the broom.')
  done('stay','Put the lamp on a high shelf','Tebb stays out. Whin opens a quick route between the tower and the Blue Stair.','He hangs up his coat. A thousand tiny sparks go out at once. The relief will keep the sky. Tomorrow he and his mother plan to run a rope from the light to the moon.')
}
export function walkNote(c){
  const f=c.f
  if(!f.cover||f.returning)return ''
  return 'Tebb’s day off · '+f.steps.length+' walks. '+(f.steps.length>=2?'Go back to the lamp tower for tea.':'Take him to any two · '+itinerary.filter(([id])=>c.state.seen[id]||id!=='voidArch').map(([,name])=>name).join(', ')+'.')
}
function kitchen(c){
  const f=c.f
  if(!f.asked)return 'Tebb, a solid man in a state of continuous combustion, looks at the clock above his mother’s head. He hasn’t moved a muscle. The tea inside the pot begins to boil.'
  return [
    f.cover?'The relief has the sky. You can still fly out on the safety line.':'“A coat to get him out and somebody to mind the sun.” Whin draws on the tablecloth with a wet finger. “The little one would like the job, or you could get the old mill going. We used to have a dog.”',
    (f.sewn.length?'Coat ready.':'Coat needed from the laundry.')+' Relief available · '+(covers.filter((_,i)=>ready(f)[i]).map(([id])=>({tap:'Tap',mill:'Noon works',dog:'Hess'})[id]).join(', ')||'none yet')+'.',
    'Launch at (0, 0), velocity (0, 0). Up to 14 pulses to reach a port at speed 1 or less. You can always start again. Try the laundry first.',
    'Friends aboard · '+['Flames double thrust','Loam add fuel','Nets stop you','Long Ice undo a pulse'].filter((_,i)=>f.friends.includes(i)).join(', ')+'.',
    homework(f),walkNote(c)
  ].filter(Boolean).join('\n\n')
}
export function reliefScene(c){
  const f=c.f
  if(c.at===table)return kitchen(c)
  if(c.at==='planetHelm')return helmScene(f)
  if(c.at==='planetLanding')return [laundryScene,cradleScene,workshop,wake][f.dock](f)
}
export function reliefActions(c,add){
  const f=c.f
  if(c.at==='planetHelm')return helm(c,add)
  if(c.at==='planetLanding'){
    if(f.dock===0)stitch(c,add)
    if(f.dock===1)tutor(c,add)
    if(f.dock===2)gears(c,add)
    if(f.dock===3)add('hess','Whistle for Hess',{hint:'Escort her home in a new flight. Retry by returning to the wake.'},()=>launch(c,4))
    return landExit(c,add)
  }
  if(c.at!==table)return
  if(!f.asked)add('ask','Ask the sun what he wants',{hours:0},()=>{
    f.asked=true
    c.log('“A day off.” He tries to get one leg over the other. A shower of white sparks. “Twelve years I’ve been keeping that lamp alight for the little ones. I’d like to go for a walk.”\n\nWhin lays her hand on the table. It is all crisscrossed with little white scars where she’s tried to touch him.')
  })
  else{
    ports(c,add)
    if(!f.cover&&f.sewn.length)covers.forEach(([id,label,hint,line],i)=>{
      if(!ready(f)[i])return
      add(id,label,{group:'Choose a permanent relief',hint:hint+' Take Tebb for a walk.'},()=>{
        f.cover=id;c.mark('relief','Freed the sun from his shift')
        c.move('planetTower')
        c.log(line+'\n\nIn the pocket of Tebb’s old suit is a folded paper listing the places he wants to go. '+walkNote(c))
      })
    })
  }
  add('skin','Go back to the mantle',{hours:0},()=>{c.move('planetMantle');c.log('Once again the small familiar weight of the mountains.')})
  add('door','Step into the tower',{hours:0},()=>{c.move('planetTower');c.log('You step away from the lamp.')})
}
export function council(c,add){
  if(c.f.friends.length>=2)add('table','Sit at Whin’s table',{hours:0,group:'Lamp',hint:'Talk to the sun. Pilot your world through the stars.'},()=>{
    c.move(table);c.log(c.f.cover?'Whin brushes away the crumbs to make room for the map.':'Whin lifts the lid of the lamp, and the sun comes down to breakfast.')
  })
}
export function fetch(c,add){
  const f=c.f
  if(f.cover!=='dog'||f.fetchAge===f.age)return
  if(f.menu==='dig'){
    add('stopDig','Call Hess off',{hours:0},()=>{f.menu=''})
    sites.forEach((s,i)=>peoples.forEach((name,k)=>{
      if(f.bone[i]&(1<<k)&&f.life[i][k]===0)add('fetch'+i+k,'Fetch '+name+' from '+s,{group:'Hess at '+s,hint:'Return at strength 3. Once per age.'},()=>{
        restore(c,i,k);f.fetchAge=f.age;f.menu=''
        c.log('Hess comes bounding back with a city in her mouth. You have never seen so many wide-open eyes.')
      })
    }))
  }else if(!f.menu)add('scent','Send Hess for a lost people',{group:'Next age',hours:0,hint:'She can fetch a population from its ruins.',disabled:f.bone.some((n,i)=>f.life[i].some((v,k)=>!v&&(n&(1<<k))))?'':'No buried peoples are missing.'},()=>{f.menu='dig'})
}
