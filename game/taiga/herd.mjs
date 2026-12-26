import {ice,house,flow,adjacent,directions,short,ids,addOnce} from './river.mjs'
import {invitation,pickup,blaze,madeIt,smokeRisk,excavation} from './smoke.mjs'

const names=['Gun','Pip','Red']
const posts=['A gunshot in the distance. Again. A third. It comes from the old cow’s arthritic knee. Now you understand her name.',
  'On the bank you look round for Pip. A finger of trunk comes up between your knees, feeling for biscuits.',
  'Somewhere a mile behind you Red is singing. A pine cone jumps in your palm. It has been travelling in his voice.',
  'No more birdsong. You have crossed an invisible line. Even the blood in your ears is loud on this side of it.',
  'The leading edge of a cloud catches in Gun’s guard hairs. Her back is smoking as if she has come straight from the forge.',
  'Pip trumpets in the thin sweet voice of a child. An immense bass note, almost too low to hear, sounds in reply.',
  'Gun goes a little faster. The footprints in front of you are older than the soil. Rock has formed around the nails.']
const returnPosts=[
  'You point south. Gun takes the end of your scarf in her trunk and puts you down beside the print of a fourth foot.',
  'Below the water you see two very large mouths open to take the smell of the herd. For the first time the river is following you.',
  'Red walks with his head sideways. He carries a whole birch by the crown so a little brown bird can finish feeding her young.',
  'You find a worn stone on a thong. The hole has been drilled from both sides. A woman was here before there were trees.',
  'Something the exact colour of the northern light swims beneath the animal’s belly. Gun stops to let it pass.']
export const startHerd=()=>({
  herd:[],wind:[],to:ice,journeys:0,marches:0,delays:0,help:0,pulse:0,wrap:false,best:0,waits:0,shags:false,braid:[],
})
export function begin(c){
  const f=c.f
  f.to=f.journeys%2?house:ice
  f.herd=Array(3).fill(f.to===ice?house:ice)
  f.wind=[4,4,4];f.marches=0;f.delays=0;f.help=0;f.waits=0;f.braid=[]
  if(!f.journeys){
    c.log('“Press on the roof of her mouth,” says Ul. You do. The enormous tongue goes still.\n\n“Now tell her the way to the Navel.”\n\nGun can smell water under six feet of rock. Age has taken her sight. Two woolly shapes wait behind her, a small round one pressed against a very large red knee. None of them will move until she does.')
    c.log('March Gun north. Each call moves all three a step along your trail, then the water shifts. Watch the wind left to each. Scout on foot or go away for supplies as often as you like. The river waits for you.')
  }else if(f.journeys===1){
    c.log('You have to squeeze past four animals on your way to the front. The new one, already ankle deep in water, keeps very close to Pip. They will travel as one.\n\nUl takes the hollow of your hand and draws three fish in it. “Bring their smell home. In autumn the big ones will run.”')
  }else c.log('Pip leans down to put her trunk against your chest. What was once the size of a bread oven now casts a shadow you could shelter a wagon under.')
}
const covering=(f,i)=>f.logs.includes(i)
// Scores inspect only the ground before the simultaneous move. The animals
// travel in single file. Interior cells never hold more than one family.
function preview(f,j){
  const {water}=flow(f),into=[j,...f.herd.slice(0,2)],change=[],effects=[]
  for(const [k,p] of into.entries()){
    let d=water[p],tile=f.land[p],score=0
    if(p<ice){
      if(k===0){
        if(d>=3)score=-1
        else if(tile==='wood'||tile==='grove')score=1
        if(tile==='wood'&&!covering(f,p))effects.push('clearing')
      }else if(k===1){
        const safe=covering(f,p)||d<=(f.wrap?2:1)
        score=safe?1:d===2?-1:-2
        if(!covering(f,p)&&d>=1&&d<=2&&tile!=='rock'&&!f.pool.includes(p))effects.push('pool')
      }else{
        score=d>=2||['grass','grove'].includes(tile)?1:-1
        if(tile==='glade'&&d>=1&&!covering(f,p))effects.push('grove')
      }
    }
    change.push(Math.min(5,f.wind[k]+score))
  }
  const rest=change.some(x=>x<0)
  return {into,effects,rest,wind:rest?change.map(v=>Math.max(3,v)):change}
}
export function herdLine(f){
  if(!f.herd.length)return ''
  return 'To '+short(f.to)+' · '+f.marches+' calls, '+f.delays+' layovers, '+f.waits+' waits\n'+f.herd.map((p,k)=>names[k]+' '+f.wind[k]+'/5 at '+short(p)).join(' · ')+(f.shags?'\nBlue scouts · '+f.braid.length+'/3 different spill wings crossed.':'')
}
export const care=f=>'Gun eats timber and fruit below depth 3, tires in water 3+. Pip tires above '+(f.wrap?2:1)+' unless on a log road, losing two at 3+. Red needs depth 2+, grass or fruit. A bad step below zero means a layover (+2 melts).\nGun clears timber. Pip prints a nursery at depth 1–2 on soft ground. Red plants fruit in wet clearings. A road prevents all three changes. Gather at the far end in eight calls without a layover to keep pace with the cranes.'
function arrive(c){
  const f=c.f, north=f.to===ice, first=f.journeys===0
  f.journeys++;f.herd=[];f.wind=[]
  const days=f.marches+f.delays*2+f.waits
  f.best=Math.min(days,f.best||days)
  if(first){
    c.mark('north','Took Gun back to the Navel of the Ice')
    c.xp('wild',5);c.give('taigaCloud')
    c.log('Gun steps into the ring of green. There is a great shout behind you. Red and Pip, ropes of steam hanging from their mouths, are making the noise of the end of the world.\n\nA bag of clear water bursts on the earth. A fourth mammoth slides out, small for a mountain, large for a child. For an hour they do nothing but touch it.\n\nWhen Red moves away you are standing on a blanket of moulted wool. Ul has walked all the way up to show you something under the ice.')
  }else if(north){
    c.log('The cranes go off like a handful of thrown snow. Beside the old prints in the grass stand four new ones. Ul combs a bolt of wool out of the willow hedge for you.')
    c.give('taigaCloud')
  }else{
    c.log('First you smell broth. Then you hear the dogs. Last of all you see the people, some of them running waist deep in the river to get to you first. The little one puts its foot through the kitchen roof. Twelve silver pennies for the passage.')
    c.give('coin',12)
    if(c.mark('round','Brought four home where three set out')){
      c.xp('heart',4);c.give('taigaCall')
      c.log('Ul sits up all night making you a deep horn of rolled birch. You can call from one end of the valley to the other now.')
    }
  }
  if(days===8&&c.mark('cranes','Beat the cranes across five valleys')){
    c.give('taigaSki');c.log('The cranes are still far to the south of their nests. For matching their pace, the post runner gives you his best skis.')
  }
  if(days===8&&!f.help&&c.mark('clean','A crossing on forage alone')){
    c.xp('wild',4);c.log('No feeding stops, no pocket grain. The calf has learned to choose where to put her feet. On the next crossing Pip can wade to depth two.')
    f.wrap=true
  }
  if(f.passenger)landPassenger(c)
  madeIt(c)
  if(f.braid.length>=3&&c.mark('braid','Crossed three spill wings with the blue scouts')){
    c.give('taigaSpool');c.xp('heart',3)
    c.log('As the last of the scouts arrives Ul opens a little brass tin under its nose. It snorts so hard the lid flies out of her hand. You have the whole crossing on wire. Take it to the Wire Loft to guide one straggler at a time.')
  }
}
function march(c,j,result){
  const f=c.f,{into,wind,effects,rest}=result
  f.marches++
  f.herd=into;f.wind=wind
  c.move(ids[j])
  const news=[]
  if(effects.includes('clearing')){
    f.land[j]='glade'
    news.push('Gun strips the stand at '+short(j)+'. Two lengths of windthrow for you.')
    c.give('wood',2)
  }
  if(effects.includes('pool')){
    f.pool.push(into[1]);news.push('Pip leaves a chain of little pools at '+short(into[1])+'.')
  }
  if(effects.includes('grove')){
    f.land[into[2]]='grove'
    news.push('Seeds in Red’s dung open almost at once. Fruit wood takes at '+short(into[2])+'.')
  }
  if(rest){
    f.delays++
    news.push('The line stops of its own accord. Two extra melts in camp. Even Red lies down on his side, all four feet pointing at the same star.')
  }
  if(f.passenger)ride(c,j)
  const delay=Number(excavation(f,j))
  f.waits+=delay
  pickup(c,j)
  for(let h=0;h<(rest?3:1)+delay;h++){blaze(c);f.pulse++}
  const note=(f.journeys===0?posts:f.journeys===1?returnPosts:[])[f.marches-1]
  c.log([note,...news].filter(Boolean).join('\n')||'One after another, three low notes. The herd comes on.')
  if(into.every(i=>i===f.to))arrive(c)
}
export function herdActions(c,add,i){
  const f=c.f,group='Mammoth road'
  if(i===house&&!f.shags&&c.done('wilds:shag'))add('shags','Harness the blue scouts',{group,hint:'March diagonally along flowing spill wings. Cross three different wings in a passage to make a wire for Ro.'},()=>{
    f.shags=true
    c.log('The harness has two ends and no middle. A calf at each end walks into the river and the sound goes down through the current like a rope. With the scouts you can follow any running spill wing in either direction.')
  })
  if(!f.herd.length){
    if(i===(f.journeys%2?ice:house))add('lead',!f.journeys?'Guide the blind mammoth':f.journeys%2?'Lead the family back south':'Take the northern road again',{group,hint:!f.journeys?'Begin at full strength. No supplies needed.':f.run?'Finish or release the shoal first.':'All three files start with four wind. Keep the current melt.',disabled:f.run?'The shoal is running.':''},()=>begin(c))
    if(i===(f.journeys%2?ice:house))invitation(c,add)
    return
  }
  if(f.herd[0]!==i)return
  const {water,edges}=flow(f)
  const options=i===f.to?[i]:adjacent(i)
  if(f.kin==='here'&&[8,10].includes(i))options.push(18-i)
  const wings=[]
  if(f.shags&&i<ice)for(const [a,b] of edges){
    if(a>=ice||b>=ice||b-a===3||a!==i&&b!==i)continue
    const j=i===a?b:a
    if(!options.includes(j)){options.push(j);wings.push(j)}
  }
  for(const j of options){
    if(j<ice&&f.herd.includes(j))continue
    const result=preview(f,j)
    const dig=excavation(f,j)
    const hint=[j<ice&&'depth '+water[j],result.wind.map((v,k)=>names[k]+' '+v).join(' · '),result.rest&&'layover +2 melts',...result.effects,smokeRisk(f,result.into),dig&&'clear shelter +1 melt'].filter(Boolean).join(' · ')
    const wing=wings.includes(j)
    add('march'+j,j===i?'Gather the stragglers':(wing?'Scout ford':Math.abs(j-i)===2&&i<ice&&j<ice?'Old bridge':directions(i,j))+' · March to '+short(j),{group,hint,hours:(result.rest?12:4)+(dig?4:0)},()=>{
      if(wing&&f.braid.length<3)addOnce(f.braid,Math.min(i,j))
      march(c,j,result)
    })
  }
  if(f.wind.some(x=>x<5)){
    for(const id of ['bread','ranchHay','ranchOats','ranchCake','taigaQuince']){
      if(!c.state.bag[id])continue
      const n=id==='bread'?1:id==='ranchHay'?2:3
      add('feed'+id,'Share '+c.item(id).name.toLowerCase(),{group,cost:{[id]:1},hint:'All three regain '+n+' wind. Counts as help on this passage.'},()=>{
        f.wind=f.wind.map(v=>Math.min(5,v+n));f.help++
        c.log('The youngest tries to eat the bag. The oldest puts a foot on it.')
      })
    }
  }
}

// Rides between the two ends stay booked if the guide leaves on foot.
// Each rider asks for a route, not a payment.
const riders={
  cart:{title:'Old Verd, the millwright',wants:'Visit the Mill and Milk Falls. Either order.',stops:[13,14],reward:'Two iron and a sluice key for remote control.'},
  ash:{title:'Marda from the Burn',wants:'Visit the Burn after the Amber Stand, with a seed cone.',stops:[12,6],reward:'Regrow timber at will with seed cones.'},
  echo:{title:'The little vicar',wants:'Visit Rain Chapel and Drum Head in the same passage. No layovers.',stops:[4,2],reward:'The old right to cross under the hills.'},
}
export function booking(c,add,i){
  const f=c.f
  if(!f.journeys||f.herd.length||f.run||i!==(f.journeys%2?ice:house))return
  if(f.passenger){
    add('unbook','Give the seat back to '+riders[f.passenger].title,{group:'Howdah',hours:0},()=>{f.passenger='';f.stops=[]})
    return
  }
  for(const [k,r] of Object.entries(riders)){
    if(c.done('taiga:'+k))continue
    add('ride'+k,'Take '+r.title,{group:'Howdah',hours:0,hint:r.wants+' '+r.reward},()=>{
      f.passenger=k;f.stops=[];c.log('There is room for one in the wicker box. '+r.wants)
    })
  }
}
export function fare(f){
  const r=riders[f.passenger]
  return r?r.title+' · '+r.wants+' '+f.stops.length+'/2.':''
}
function ride(c,j){
  const f=c.f,k=f.passenger
  if(f.stops.includes(j)||!riders[k].stops.includes(j))return
  if(k==='ash'&&j===6&&(!f.stops.length||!c.has('taigaCone'))){
    c.log('“We need the cone. Pick one at the Amber Stand, then bring me through here again.”');return
  }
  addOnce(f.stops,j)
  if(k==='ash'&&j===6){
    c.take('taigaCone');f.land[j]='wood'
  }
  c.log({
    13:'Verd runs a hand along the wheel, counting the lugs by touch. “I was a yard shorter when I made this.”',
    14:'At the lip of the falls Verd drops a handful of yellow meal in the water. He follows it down the ribbons, timing its passage with an old drinking song.',
    12:'“The upper branches,” Marda tells you. “See where the squirrels went? Take a cone from there before we leave.”',
    6:'Marda keeps her fingers in the hole with the seed, for the pleasure of feeling a root curl round her thumb.',
    4:'The vicar drops to her hands and knees. “Somewhere here.” Under the pews, a hollow ringing sound.',
    2:'The vicar recites a list of burials. From under the rock comes a polite cough. “Everyone is in.”',
  }[j])
}
function landPassenger(c){
  const f=c.f,k=f.passenger
  if(f.stops.length<2||k==='echo'&&f.delays)c.log('Your passenger thanks you for the lift. You can try the errand again on the next crossing.')
  else{
    c.mark(k,'Carried '+riders[k].title+' across the valley')
    if(k==='cart')c.give('iron',2)
    c.log({cart:'Verd unfolds a long iron key into your palm. You can swing a spill wing from anywhere on the river chart. He throws in two bars of iron for mending it.',
      ash:'By the time you set Marda down, green has come to the Burn. She leaves you her little planting spade. Use cones on grass, clearings or ash.',
      echo:'The vicar stamps your boot soles with the parish mark. The buried faithful will let you through between Drum Head and Rain Chapel, and between the Comb and the Ox Horn.'}[k])
  }
  f.passenger='';f.stops=[]
}
