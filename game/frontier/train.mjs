// Imports consume a specific bag item. Public collections instead hold an
// item in trust, by its real ID. Unworn only. They survive annexation and fire.
import { world,give,list,spend,job,tab,loyal,you,record,speed,house,wet,local } from './basin.mjs'
import { flip } from './people.mjs'

export const prizes={
  frontJudge:{name:'Ring of the long table',desc:'Three little panels of beaten tin carry judgements from the old lake.',tags:'jewel metal',slot:'charm',traits:{lore:1,speech:2,focus:1},value:26},
  frontChain:{name:'Flood chain',desc:'A coil of thin brass wire. You can follow the old flood level from one end of the country to the other.',tags:'tool brass',slot:'tool',traits:{craft:1,focus:2,sail:2},value:32},
  frontCup:{name:'Walking spring',desc:'The water follows you. Speak at Shingle Bay to refill it each day.',tags:'tool silver',value:24,slot:'charm',traits:{sail:2,rain:2,spirit:1}},
  frontSpur:{name:'Mere spur',desc:'A curved rib of brass with a figure of a swimming horse mounted on its back.',tags:'art brass',value:30,slot:'feet',traits:{speed:3,warmth:2}},
  frontSeal:{name:'Assembly matrix',desc:'Four tiny flags impressed side by side on wax. Together the strips of cloth make a whole animal.',tags:'art silver',slot:'charm',value:48,traits:{heart:2,speech:2}},
  frontWheel:{name:'Road bailiff’s rig',desc:'A harness and a single wheel for carrying a travelling court on your back.',tags:'tool leather',slot:'back',value:51,traits:{haul:5,craft:1,speed:1}},
  frontRod:{name:'Four bars of office',desc:'A bundle of short metal rods in a tight leather grip. Each head is in the shape of a little ruined tower.',tags:'weapon metal',slot:'hand',value:52,traits:{blade:2,might:2,guard:1}},
  frontAtlas:{name:'The walking sheets',desc:'A survey of sixty-one acres with particular observations on old roads and the price of a bed.',tags:'book paper',slot:'tool',value:37,traits:{wild:2,lore:1,sight:2}},
  frontGlass:{name:'Red water goggles',desc:'Thick little spectacles of crystallised salt on a strip of leather.',tags:'glass tool salt',slot:'head',value:12,traits:{sight:2,rain:1}},
  frontFloat:{name:'Sedge jacket',desc:'Waterproof bladders in a loose basket of reeds. The neckline supports the back of the head.',tags:'garment reed leather',slot:'body',value:14,traits:{sail:2,vigor:4}},
  frontAxe:{name:'Blue digging axe',desc:'Stiff enough to take the strain of a lever. One edge has been twisted a quarter turn for digging under a wall.',tags:'tool blade metal',slot:'tool',value:22,traits:{dig:2,might:1}},
  frontBrick:{name:'Square salt',desc:'A minted brick of old lake salt with the price of a loaf stamped on each end.',tags:'salt mineral material block',value:5}
}
const salvage={
  grain:['food grain fish fruit seed vegetable meat fungus ration tea',3],
  cane:['wood timber reed bark fiber leather rope textile cloth stick',3],
  ore:['metal copper bronze tin iron brass silver ore coal steel',2],
  lime:['stone block clay chalk mineral shell rock ceramic tile bone',3],
  salt:['salt spice seaweed herb medicine',3],
  clues:['ink paper book scroll dye glass crystal',2],
  shot:['blade tool weapon metal powder fuel oil',2],
  voice:['art gem luxury jewel flower scent gold',2]
}
const incoming=(c,k)=>{
  const matches=new Set(salvage[k][0].split(' ').flatMap(t=>c.tagged(t)))
  return [...matches].filter(id=>!c.wears(id)&&!['coin','key'].includes(id))
}
// A square salt brick unpacks to exactly the two measures used to press it.
const salvageYield=(c,id,k)=>id==='frontBrick'&&k==='salt'?2:salvage[k][1]+Number(c.item(id).value>=10)
const exportPlans=[
  ['frontBrick',{salt:2},'Press square salt'],['frontGlass',{salt:3,ore:1},'Grind red water goggles'],
  ['frontFloat',{cane:4,salt:1},'Sew a sedge jacket'],['frontAxe',{ore:3,cane:1},'Forge a digging axe'],
  ['bread',{grain:3},'Bake a loaf'],['iron',{ore:3},'Work an iron bar'],['coin',{silver:2},'Exchange two silver']
]
const examples=[
  ['barter',[{silver:4},'Settle an account','Two sets of weights on a long plank and a half hour of quiet argument.']],
  ['clock',[{orders:2},'Wind the order clock','The hand goes on moving after you put the clock away. Two more orders before the roll.']],
  ['folio',[{clues:3},'Collate a roll','Two versions of the tax list. It is the small differences in spelling that give them away.']],
  ['wolf',[{grain:2,orders:1},'Run dispatches','One hand on the edge of the saddle. You take the pouch at full stretch.']],
  ['palm',[{silver:4,clues:1},'Lift an officer’s pouch','A few loose coins and a folded order bearing the seal of the nearest garrison.']],
  ['salt',[{salt:3,shot:1},'Recover a hidden load','The cache is under a square of turf held down by a pair of old shoes.']],
  ['bear',[{grain:4},'Recover a winter store','A bag of roots and half a barrel of meat, as sweet as the day it went under the ice.']],
  ['glass',[{shot:2,clues:1},'Sight a practice battery','You put two balls through the middle of the paper wreath.']],
  ['oracle',[{clues:2,voice:1},'Read the summer bones','The answer lies in the space between the bones. You show it to the parish men one at a time.']],
  ['ford',[{cane:3,grain:1},'Salvage a scow','A wet line in the bank, a black shape in the water. You work it loose with your feet.']],
  ['house',[{voice:3},'Grant the right of the table','You put three empty bowls on the sill and have three callers before the food is ready.']],
  ['ward',[{shot:1,orders:1},'Turn out the militia','They come in with a great variety of hats. When the drums start they all turn the same way.']],
  ['hand',[{voice:2},'Tend a field hospital','You are the first visitor since the surgeons left who knows how to get the bandages off.']],
  ['join',[{cane:3,lime:1},'Finish a building frame','Ten identical mortices cut with the same hard piece of chalk.']],
  ['waste',[{ore:2,lime:2},'Strip a broken cart','The lads at the gate call it waste until you weigh the axle.']],
  ['field',[{grain:4},'Cut wild oats','The best ears come away without a pull. You save a little to sow.']],
  ['edge',[{silver:3,shot:1},'Drill the town watch','The pay is rotten. The powder is good.']],
  ['oath',[{voice:1,clues:2},'Attest a common right','A seal at the bottom of the old deed. You find a woman on the bank who remembers the ceremony.']]
]
const trade=Object.fromEntries(examples)
export function gifts(c) {
  const f=c.f
  for(const h of f.land)if(h.flag===you&&h.display&&Object.hasOwn(c.items,h.display)) {
    const benefit=exhibit(c,h.display)
    give(f,benefit);if(h.loyal<6)loyal(h,1)
  }
}
function exhibit(c,id) {
  const item=c.item(id),is=(...tags)=>item.tags.some(tag=>tags.includes(tag))
  const n=item.value>=20?2:1
  if(is('weapon','blade','armor','steel'))return {shot:n}
  if(is('art','gem','jewel','book','paper'))return {clues:n}
  if(is('food','seed','fruit','grain'))return {grain:n}
  if(is('tool','gear','material','wood','metal'))return {ore:n}
  return {voice:n}
}
export function chestText(c) {
  const f=c.f,h=world(c)
  if(f.page==='pieces')return 'Display one possession at this settlement. It leaves your pack until reclaimed. Lose the ground and the item stays here. Each roll brings the indicated benefit. Worn items are excluded.'
  if(f.page==='import')return 'Requisition '+f.goods+' · Choose a single item. This spends it permanently. Worn equipment never enters the cart.'
  if(f.page==='craft')return 'Draw goods from your stores to take beyond the marches.'
  return 'Your train · '+list(f.bag)+'. Silver is local pay. Voice persuades those who know you. Use clues in border disputes and at old sites.'+
    (h.display&&c.items[h.display]?' Public collection · '+c.item(h.display).name+' for '+list(exhibit(c,h.display))+' each roll.':'')
}
export function train(c,add) {
  const f=c.f,h=world(c),k=job(c)
  if(f.page==='pieces'||f.page==='import') {
    const show=f.page==='pieces'
    const options=show?Object.keys(c.state.bag).filter(id=>!['coin','key'].includes(id)&&!c.wears(id)):incoming(c,f.goods)
    for(const id of options.slice(f.skip,f.skip+6)) {
      const item=c.item(id),gain=show?exhibit(c,id):{[f.goods]:salvageYield(c,id,f.goods)}
      add('stock'+id,item.name+' · '+list(gain),{group:show?'Display':'Spend',hours:show?1:0,cost:show?{}:{[id]:1},hint:show?"Held in the collection until reclaimed.":""},()=>{
        if(show){c.take(id);h.display=id;record(f,'Deposited '+item.name+' at '+h.name+'.',f.i);f.page='train';c.log('A strip of bright cloth is laid under it. The first visitor asks if it is really yours.')}
        else {give(f,gain);c.log('You hand over the '+item.name+'. Received '+list(gain)+'.')}
        f.skip=0
      })
    }
    flip(add,f,options.length)
    tab(add,f,'train','Back to stores')
    return
  }
  if(f.page==='craft') {
    for(const [id,bill,label] of exportPlans)spend(c,add,'export'+id,label,'Field shop',bill,c.item(id).desc,()=>{
      c.give(id);c.log('You wrap the '+c.item(id).name+' in a corner of your coat.')
      if(id.startsWith('front')&&id!=='frontBrick')c.xp('craft')
    })
    tab(add,f,'train','Back to stores');return
  }
  if(trade[k]) {
    const [gain,label,line]=trade[k]
    add('practice',label,{group:'Calling',hours:2,hint:list(gain)+'. Once per roll.',disabled:f.jobTurn===f.turn?'Already practised':''},()=>{
      f.jobTurn=f.turn;give(f,gain);if(k==='hand')c.heal(6)
      c.log(line+' '+list(gain)+'.')
    })
  }
  add('labour','Work the supply yard',{group:'Field shop',hours:3,hint:'Two grain, one silver. Always available.'},()=>{
    give(f,{grain:2,silver:1});c.log('You take the wet grain out of the bottom of the bin and spread it in the sun. Two grain and a silver piece for your trouble.')
  })
  add('pay','Send coin to the pay chest',{group:'Field shop',hours:0,cost:{coin:1},hint:'Two silver.'},()=>{give(f,{silver:2});c.log('The paymaster cuts the penny in two.')})
  spend(c,add,'buytools','Buy local tools','Field shop',{silver:2},'Two cane and two lime.',()=>{give(f,{cane:2,lime:2});c.log('A mason directs you to the end of the cart line.')})
  spend(c,add,'letters','Hire a speaker','Field shop',{silver:2},'Two voice.',()=>{give(f,{voice:2});c.log('A fair copy and a public reading.')})
  tab(add,f,'craft','Export to your pack','Tools, salt, food, iron and coin.','Field shop')
  if(f.home>=0)tab(add,f,'rations','Check the granaries','Estimate local harvests, road supply and hunger on the next roll.','Field shop')
  if(h.display&&c.items[h.display]) {
    const bill=h.flag===you?{}:{silver:5}
    spend(c,add,'recall','Reclaim '+c.item(h.display).name,'Collection',bill,'Recover the deposited item.',()=>{
      c.give(h.display);h.display='';c.log('A pale patch where it lay. The keeper shuts the doors.')
    })
  }else if(h.flag===you)tab(add,f,'pieces','Lend to the settlement','One working collection per acre.','Collection',{skip:0})
  for(const type of Object.keys(salvage)) {
    const available=incoming(c,type)
    if(available.length)add('bring'+type,'Requisition '+type,{group:'From your pack',hours:0,hint:available.slice(0,3).map(id=>c.item(id).name).join(', ')},()=>{
      f.goods=type;f.page='import';f.skip=0
    })
  }
}
