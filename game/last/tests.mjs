import {passage,walk} from './walk.mjs'
function hint(c,id){
 let result=''
 walk(c,(k,label,options)=>{if(k===id)result=options.hint})
 return result
}
const gate=['go:green','go:market','go:pass','go:ruin','go:lastHall','last:open']
const doIt=s=>s.split(' ').map(k=>'last:'+k)
const first=doIt('roads road0 walk seatreed walk seatwren walk seatlock walk walk')
const crossings=[
 first,
 doIt('roads road0 quote jump quote jump seatdora jump'),
 doIt('roads road1 walk seatveil jump seatnun walk seatnell jump walk'),
 doIt('roads road1 walk jump jump seatsaw jump'),
 doIt('roads road2 quote walk seattull jump seataunt quote walk seatape jump walk'),
 doIt('roads road2 walk walk seatbear walk walk jump'),
 doIt('roads road3 walk seattub quote jump seatiris quote jump jump jump'),
 doIt('roads road3 walk walk jump seatpaper walk seatblue jump walk'),
 doIt('roads road4 walk seatgoat jump seatwit jump seatpage walk walk jump'),
 doIt('roads road4 walk walk walk jump seatqueen walk jump'),
 ['go:ruin','go:glass','last:visitblue','go:ruin','go:lastHall','last:book','last:voiceglass'],
 doIt('roads road5 walk seatsouth quote walk jump walk seatnorth jump seatgrass walk'),
 doIt('roads road5 jump jump walk jump walk seatbones jump')
]
export const tests=[
 {name:'Two trips and a ticket without a second rescue fee',steps:[gate,crossings.slice(0,2),
   doIt('street talkwren ask street talkdora rejoin walk walk home door walk seatlock jump')],
   check:c=>c.count('coin')===24&&c.count('lastTicket')===2&&c.f.pairs.lock&&c.f.guide==='wren'},
 {name:'Missing her stop leaves both friends settled',steps:[gate,crossings.slice(0,2),
   doIt('street talklock rejoin walk jump jump walk street talklock rejoin')],
   check:c=>c.f.walk.guide==='lock'&&c.f.walk.reunion==='dora'&&c.f.saved.dora&&!c.f.pairs.dora},
 {name:'The street marked here falls away on a hold',steps:[gate,doIt('roads road0 quote jump quote jump seatdora hold home door')],check:c=>passage(c).includes('gap at The short mile')&&c.f.walk.axle===1&&c.f.walk.food===1},
 {name:'A leap over the binding would strand the empty inn',steps:[gate,doIt('roads road0 walk walk walk')],check:c=>hint(c,'jump').includes('fail')&&passage(c).includes('Iron stile (4) here')},
 {name:'An echo on five fields',steps:[gate,first,doIt('home visitreed drums'),
   'pace stride pace stride pace stride pace pace stride stride stride stride stride stride stride silence rim stride pace stride pace stride pace silence'.split(' ').map(k=>'last:beat'+k),
   doIt('signpim redcoat')],check:c=>c.done('last:drums')&&c.has('lastMarch')},
 {name:'The two captains at the drums',steps:[gate,first,doIt('home visitreed workreed')],check:c=>c.f.pairs.reed&&c.f.work.reed===c.day},
 {name:'One ark with room for everyone',steps:[gate,crossings,doIt('king royalblank answergreen whole')],check:c=>c.at==='inn'&&c.has('lastSpine')&&c.done('last:all')},
 {name:'A ribbon keeps the answer during a return to the roads',steps:[gate,crossings,doIt('king royalblank retitle royalname answerhouse postpone home door king write')],
   check:c=>c.at==='inn'&&c.has('lastRoof')&&c.f.endtext.includes('The travels of ')&&!c.f.ribbon},
 {name:'A blank page is allowed',steps:[gate,doIt('roads road0 walk seatreed retry giveup back')],check:c=>!c.f.walk&&!c.f.saved.reed},
 {name:'They keep their seats if you go home',steps:[gate,doIt('roads road0 walk seatreed home'),'go:green','go:market','go:pass','go:ruin','go:lastHall',doIt('walk seatwren walk walk walk')],check:c=>c.f.pairs.reed}
]
