import {season,weather} from '../weather/climate.mjs'

// The gaps between domestic scenes can be spent anywhere. They aren't a
// subscription: the household only settles a sample week's expenses when
// the player closes it. No tick and no loss from spending time elsewhere.
export const house='grTable',shop='grYard',room='grLoft',door='grSteps'
export const places={
 [door]:{name:'Penny Stairs',links:['quay',house],desc:'Two rows of brick houses back to back below the ropewalk. In the gaps between the houses you can see the water flashing on the other side. A long, shallow track edged with broken crockery leads to the green door.'},
 [house]:{name:'The Pikes’ kitchen',links:[shop,room],desc:'Three rooms in a line, all opening off this one. A small window high up over the sink. Beneath it a row of boot hooks makes a sort of shelf for the pans. Each time one of the big boats comes in the pans ring softly against each other.'},
 [shop]:{name:'The borrowed yard',desc:'At the back of the house, between the rope fence and the slip. Two trestles and a long saw set out under an awning. An old pattern of white marks all along the top of the fence where people have tried out the paint for their boats.'},
 [room]:{name:'Room under the eaves',desc:'You can hear most of the life of the house through the boards. Two boards under the slope of the roof are loose and there is a good foot of space to put things in.'}
}
export const items={
 grRule:{name:'Mara’s folding rule',desc:'One edge graduated by touch, so you can set a length on the inside of a hull in the dark.',slot:'tool',traits:{craft:1,focus:1},tags:'wood tool'},
 grBelt:{name:'Quay porter’s harness',desc:'Two wide straps and a soft old pad to keep a heavy piece from cutting into your back.',slot:'back',traits:{haul:2,might:1},tags:'cloth leather tool'},
 grCoat:{name:'Arm-in-arm coat',desc:'Room at the front for a small passenger, with little openings for the hands. There’s a warmer in each pocket.',slot:'body',traits:{warmth:2,rain:1,heart:1},tags:'cloth wool garment'},
 grRead:{name:'Tod’s book of cuts',desc:'A woodcut on each left-hand page and a very few words the size of your thumb on the right. He has put your name right at the front.',slot:'offhand',traits:{lore:1,sight:2},tags:'book paper art'},
 grBrooch:{name:'Pair of tin swallows',desc:'One coming in and one going out. Both have a good hold on the same thread. Wear to take the short road home from Brackenford Green.',slot:'charm',traits:{heart:1,speech:1},tags:'metal tin'},
 grShoe:{name:'Mick’s cork soles',desc:'A pattern of crossed cuts in the bottoms for standing on a wet deck.',slot:'feet',traits:{sail:1,speed:1,rain:1},tags:'leather garment'},
 grStool:{name:'Three-legged milking stool',desc:'Made in the Pikes’ yard. Fits an uneven floor. Sell at the Cloth Market or deliver to a neighbour.',value:6,tags:'furnishing wood'},
 grRoll:{name:'Hot dripping roll',desc:'Eat on the road for 7 health. Made with the last of what was in the roasting tin.',value:3,tags:'food grain ration'},
 grBoat:{name:'Painted punt',desc:'A little working model on two wooden wheels. Sell at Orr Ferry or take a turn with Tod.',tags:'wood art',value:9},
 grBench:{name:'Settle with arms',desc:'For the Three Lamps on the high road. Deliver at High Drovers’ Road.',value:16,tags:'wood furnishing'},
 grSaw:{name:'Bow saw with beech grip',desc:'From the Pikes’ yard. You can work faster with one hand free to steady the stock.',slot:'hand',traits:{craft:1,blade:1},tags:'wood metal tool blade'},
 grGlass:{name:'Glass bird on wire',desc:'Nell made this from three pieces of window. Suspend it where there is a change of air.',slot:'charm',traits:{focus:1,luck:1,spirit:1},tags:'glass art'}
}
export const dates=[0,4,12,26,42,56,75,95,112]
export const titles=['The man on the boards','Three days of callers','A house to work in','Nell’s leaving money','Any child of his','The first year','Mara goes out','A boy big enough','Where we put the table']
export const coins=n=>n+' '+(n===1?'penny':'pennies')
export const startWeek=()=>({food:0,fire:0,used:0})
export function fresh(){
  return {ch:0,bank:2,arrears:0,shorts:0,week:startWeek(),letters:[],stock:[],projects:{},training:0,memories:[],todo:[]}
}
export function remember(c,s){
  if(!c.f.memories.includes(s))c.f.memories.push(s)
}
export const doing=f=>f.started&&!f.finished
export const trip=(f,k)=>f.todo.includes(k)
export function arrange(f,k) {if(!trip(f,k)&&!(k==='garden'&&f.garden))f.todo.push(k)}
export function clear(f,k){f.todo=f.todo.filter(j=>j!==k)}
export function option(c,add,group) {
  return (id,label,text,opts={},act)=>{
    const {cost,hours=0,hint='',disabled='',repeat=false,when=true}=opts
    if(!when||(!repeat&&c.f[id]))return
    add(id,label,{group,hours,cost,disabled,hint},()=>{
      if(!repeat)c.f[id]=true
      if(text)c.log(typeof text==='function'?text():text)
      act?.()
    })
  }
}
export function resolve(c,k,v) {
  if(k==='school')clear(c.f,'master')
  c.f[k]=v
  c.f.ready=true
  c.log('This part of the story is settled. You can spend the rest of the week’s time, make visits or close the week at the kitchen table.')
}
export const roadWeather=c=>weather(c,'quay')
export const plateCost=2
export function bill(c) {
  const f=c.f,w=f.week
  // The company of a paying guest trades privacy for rent relief. A
  // small permanent minimum keeps the house connected to the river trade.
  const rent=(f.tenure==='share'?2:4)-(f.boarder?2:0)
  const plates=f.ch===0?(f.funeral==='open'?5:3):f.ch>=3&&(f.school==='town'||f.studio)&&!f.homeward?2:3
  const heat=Math.max(1,(f.snap?3:2)-(f.projects.sash?1:0))
  const food=Math.max(0,plates-w.food)*plateCost
  const fuel=Math.max(0,heat-w.fire)
  const berth=f.boat==='keep'&&!f.launched?2:0
  const total=rent+food+fuel+berth+f.arrears
  const missing=Math.max(0,total-f.bank)
  const slots=3+(f.projects.path?1:0)+(f.projects.bench&&f.ch>=2?1:0)+(f.partner==='invite'&&f.ch>=7?1:0)
  return {rent,plates,heat,food,fuel,berth,total,missing,slots,left:slots-w.used}
}
export function costs(c) {
  const f=c.f,w=f.week,b=bill(c)
  return 'House purse '+f.bank+' · Due '+b.total+(b.missing?' · Short '+b.missing:' · Covered')+
  '\nRent '+b.rent+(b.berth?' · Berth '+b.berth:'')+(f.arrears?' · Owed '+f.arrears:'')+
  ' · Meals '+w.food+'/'+b.plates+' · Firing '+w.fire+'/'+b.heat+' · Family afternoons left '+b.left+
  '\nEach missing meal costs 2, each fire 1.'+(f.snap?' Cold week.':'')+(f.boarder?' The other lodger covers 2 rent.':'')
}
export const first=(c,keys)=>Array.from(new Set(keys.flatMap(tag=>c.tagged(tag)))).filter(k=>!c.wears(k)&&!c.items[k].slot)
export const wage=c=>1+(c.rank('craft')>=3?1:0)+(c.trait('focus')>0?1:0)
export const phase=f=>f.finished?'At home':titles[f.ch]
export function dateOf(c){
  const f=c.f
  return f.ch<8?Math.max(1,f.firstHour+dates[f.ch+1]*24-c.hour):1
}
export function earnings(c,n){
  if(!c.f.finished)c.f.bank+=n
  else c.give('coin',n)
}
export function gap(c) {
  const f=c.f
  return f.ch===8?'End the two years':(dateOf(c)>1?'Wait '+dateOf(c)+'h for “'+titles[f.ch+1]+'”':'Start “'+titles[f.ch+1]+'”')
}
export function previous(c){
  return c.f.memories.length?c.f.memories.map(s=>'• '+s).join('\n'):'A pressed leaf and three blank sides.'
}
