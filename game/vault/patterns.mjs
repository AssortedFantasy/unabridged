// The Surface Office. All parts and finished products are ordinary bag items.
// Craft recipes take one explicit tagged material, plus Smallbeer stock. A
// part bought on the road can be re-used in any matching pattern.
import { active,route,workers,plus,addAll,list,buy,page,spend,powered } from './rules.mjs'

const hardware={
  Pin:['Fishplate','Slotted iron plate. When two rails meet at a curve, this keeps the ends in line without tearing the sleepers up.','part material metal iron steel tool',6],
  Rope:['Tarred hawser','Twelve hemp tails laid round a heart of bitumen. The small end is black with thumb marks.','part material rope fiber cord tool',7],
  Tile:['Hollow voussoir','A stone arch block of two chambers. Rain enters the first and goes out of the second.','part material stone block mortar',6],
  Leaf:['Sprung axle','Three strips of hammered metal and a little chamber where the grease goes.','part material metal alloy tool',9],
  Box:['Waterproof chest','A cedar trunk with a second skin of wool. The handles are crossed so two porters can change places on a stair.','part material wood furnishing',9],
  Cloth:['Bleached drive belt','A flat endless braid of linen. A stripe of blue wool shows which side runs against the wheel.','part material textile cloth linen fiber',6],
  Bell:['Tuned signal bell','The casting has two notes a third apart. Strike along the seam to sound the higher one.','part material metal brass art',10],
  Dial:['Road clock','A lead hand measures the steepness of the road. A little brass cup underneath catches the oil.','part tool glass luxury',12],
  Wick:['Miner’s wick','Three red threads in a stiff white jacket. Suitable for a lamp burning tallow in the wind.','part material thread yarn fuel',4],
  Shutter:['Survey shutter','A clouded pane marked with a grid of burnished silver. Standard times reckoned at Smallbeer.','part material glass crystal tool',10]
}
const foreign={
  Yoke:['Split ash collar','Made in Houndfell for a small animal pulling a tall cart. Sold with the name of the carpenter burned into one wing.','wood hardwood timber tool',5],
  Cord:['Red tow','Wound on a roll of bark. The Rivallers used to pay their rent in it before every one of the inland customs posts took to demanding hard cash.','fiber textile cloth linen rope',5],
  // vaultScale belongs to the four-house steelyard. Lorn trades raw brass.
  Brass:['Scrivener’s brass','An old coin rolled flat. Good brass has become harder to get since the guilds of Lorn called in the old weights.','metal brass copper material',7],
  Felt:['Double felt','Two families felt each end, often in different valleys. A joining season in autumn settles the colour of the middle.','cloth textile wool felt bedding',8],
  Coke:['Lathe coke','Grey, nearly smokeless fuel for the gauge shops of the Ninth Borough.','fuel carbon coal material',5],
  Gum:['Tide resin','The harvest is measured out into clay bowls while the trees stand dry. At high water the bowls float free.','oil resin wax rubber material',6],
  Hide:['Oiled flank','Felt tents have made the herders wealthy in this long, soft leather. The hide lasts longer if it has spent a winter on a door.','leather material furnishing',8]
}
export const imports=Object.keys(foreign).map(k=>'vault'+k)
export const components=Object.keys(hardware).map(k=>'vault'+k)
const patterns={
  Pin:['iron metal steel',{blocks:1},'Gauge shop','The ears go into the dog clamp hot. You let the metal shrink round the pins.'],
  Rope:['fiber rope reed',{pitch:1},'Rope walk','Each tail takes a little of the strain until you can no longer pull one out with a pair of tongs.'],
  Tile:['stone rock block clay mineral',{blocks:1},'Gauge shop','A wooden core floats out in the kiln. The masons keep the ash to seal the joints.'],
  Leaf:['metal alloy bronze steel',{iron:1},'Gauge shop','Ankle deep in oil you bend the leaves against the cutting stone and listen for the start of a crack.'],
  Box:['wood timber bark',{silk:1},'Joinery','You rub lampblack along the seal. One white speck is all it takes to send the box back for another pass.'],
  Cloth:['textile cloth wool silk fiber',{caps:2},'Rope walk','The cap juice brings the fibres up white and stiff. The last join is a day’s labour to find.'],
  Bell:['brass bronze copper metal',{glass:1},'Gauge shop','The foundry cats leave by the same window the moment before the mould comes off.'],
  Dial:['glass gem crystal',{gears:1},'Joinery','You set the cup level with a plumb bob and take the instrument out to the steep part of the gate road.'],
  Wick:['herb moss lichen fiber cloth',{pitch:1},'Rope walk','The girls sorting the rushes by length sing a long song about a number of unlikeable men with the same surname.'],
  Shutter:['glass crystal salt quartz',{glass:1},'Joinery','A copper saw drawn straight through the last sheet of silver makes a second grid on your hands.']
}
// Workwear follows local designs. Unlock by apprenticeship, see offices.mjs.
// Each entry requires one named component and another (different) material.
const equipment={
  Jack:['Drift jack','tool',{dig:2,might:1,craft:1},'Pin','wood metal stone',{iron:1},0,'The stem threads through an iron shoe. A quarter turn brings a seam of hard rock to your feet.'],
  Shield:['Tram shield','offhand',{guard:2,haul:1},'Tile','wood leather rope',{iron:1},0,'A steward’s buckler with an adjustable brass hook for holding the balance rope.'],
  Lamp:['Judging lamp','head',{sight:2,focus:1,lore:1},'Wick','glass crystal gem metal',{glass:1},0,'Look away from the flame. Anything that still shines on the wall is ore.'],
  Rig:['Fell harness','back',{haul:4,warmth:1},'Rope','leather wood fiber',{wood:2},1,'Tavy sets the chest strap against your collar bones and makes you walk a mile before he’ll punch the last hole.'],
  Gown:['Seven-fold mantle','body',{rain:3,heart:1,speech:1},'Cloth','textile silk cloth',{silk:2},2,'Every family on the canal owns a colour in the hem. When you put on the mantle the red panel hangs over your heart.'],
  Glass:['Scale reader','charm',{guile:1,sight:2,speech:2},'Shutter','metal silver brass copper',{jewels:1},3,'A shard of convex glass in a disc of thin brass. The honest weights of Lorn carry a single hairline round the rim.'],
  Boot:['Salt boots','feet',{warmth:3,speed:1,wild:1},'Box','wool fur cloth leather',{pitch:1},4,'The soles come away for drying. In hard frost each boot carries a cup of loose salt in a pocket above the heel.'],
  Mitt:['Foundry claw','hand',{fire:3,might:2,craft:1},'Leaf','leather textile fiber',{iron:2},5,'The jaws close with the thumb. A foundry worker can eat with these without putting down the billet.'],
  Outrigger:['Gumwood float','offhand',{sail:3,rain:2,haul:2},'Box','wood resin wax',{pitch:2},6,'A short float with an iron socket for the pole. The side where you sit has a square of woven palm leaves tacked over it.'],
  Mule:['Grass road mule','mount',{haul:5,speed:2,vigor:4},'Bell','fiber leather rope',{meals:6},7,'Keen jawed and shy, with a spoonful of grey in the hair behind each ear. Trained to answer the bell.']
}
export const articles={}
for(const [key,[name,desc,tags,value]] of Object.entries({...hardware,...foreign}))
  articles['vault'+key]={name,desc,tags,value}
for(const [key,[name,slot,traits,,,,,desc]] of Object.entries(equipment))
  articles['vault'+key]={name,desc,slot,traits,tags:'gear luxury '+(slot==='tool'?'tool':slot==='mount'?'mount animal':'garment'),value:30}
export const traditions=Object.entries(equipment).slice(3).map(([,a])=>a[0])
const categories=['Gauge shop','Rope walk','Joinery','Workwear']
const title=k=>articles['vault'+k].name
export const within=(c,k)=>c.tagged(k).filter(id=>!c.wears(id)&&!['coin','key'].includes(id))
export const suitable=(c,tags)=>[...new Set(tags.split(' ').flatMap(tag=>within(c,tag)))]
const built=(f,k)=>active(f,k).length>0
const know=(c,k)=>{
  const req=equipment[k]?.[6]
  return !req||c.f.line?.stations[req]?.trained
}
const category=k=>patterns[k]?.[2]||'Workwear'
const keys=group=>Object.keys({...patterns,...equipment}).filter(k=>category(k)===group)
export function products(c) {
  const f=c.f
  if(f.page==='catalog')return 'Use real materials from your pack and stock from C1. You choose the exact item to spend. Worn gear and the brass key stay off the bench. Foreign patterns come from apprenticeships on the surface.'
  if(f.page==='intake')return 'Break down spare supplies at the gate. Only unworn items appear. Each press consumes one selected item. More specialised materials yield more stock.'
  if(f.page==='choice') {
    const k=f.pattern
    return title(k)+' · '+articles['vault'+k].desc+'\n\n'+(equipment[k]?'Requires '+title(equipment[k][3])+' in the pack in addition to the material. ':'')+
      'Select one · '+(patterns[k]?.[0]||equipment[k][4]).split(' ').join(', ')+'.'
  }
  return f.category==='Workwear'?'Wear these through Character. Study local trades at surface offices to unlock more patterns.':
    'A Turning shop, a dwarf with Mechanics 3 or Craft 3 saves an hour. A powered Turning shop with Craft 5 doubles part output. The workshops still work normally on a watch.'
}
function batch(c) {
  const f=c.f,d=route(f.rooms),on=powered(f)
  const shops=active(f,'shop',d)
  const skilled=shops.length||c.rank('craft')>=3||workers(f).some(p=>p.skills.wheel>=9&&!p.hurt)
  return {hours:skilled?1:2,n:shops.some(i=>on.has(i))&&c.rank('craft')>=5?2:1}
}
function cards(c,add,group,show,fn) {
  const f=c.f,start=f.sheet*6
  for(const id of show.slice(start,start+6))fn(id)
  for(const [id,n] of [['previous',-1],['next',1]])if(f.sheet+n>=0&&(f.sheet+n)*6<show.length)
    add(id,n>0?'Next materials':'Earlier materials',{hours:0,group},()=>{f.sheet+=n})
}
const intake={
  food:{meals:3},grain:{meals:4},fruit:{meals:3},fungus:{caps:3},herb:{salve:2},medicine:{salve:3},
  wood:{wood:3},hardwood:{wood:5},reed:{wood:1},stick:{wood:1},timber:{wood:3},stone:{blocks:3},block:{blocks:4},marble:{blocks:4,wares:1},
  ore:{ore:3},coal:{pitch:1},metal:{iron:2},steel:{iron:3},bronze:{gears:1},brass:{gears:1},fuel:{pitch:1},resin:{pitch:2},
  glass:{glass:2},crystal:{glass:3},gem:{jewels:2},jewel:{jewels:2},silk:{silk:3},textile:{silk:2},leather:{silk:2},wool:{silk:1},
  dye:{wares:1},paper:{drawings:1}
}
function goods(c,id) {
  const possible=c.item(id).tags.map(k=>intake[k]).filter(Boolean)
  const units=b=>Object.values(b).reduce((m,n)=>m+n,0)
  return possible.sort((a,b)=>units(b)-units(a))[0]
}
export function make(c,add) {
  const f=c.f
  if(f.page==='intake') {
    const show=Object.keys(c.state.bag).filter(id=>id!=='key'&&id!=='coin'&&!c.wears(id)&&goods(c,id))
    cards(c,add,'Break down',show,id=>{
      const gift=goods(c,id)
      add('feed'+id,c.item(id).name+' → '+list(gift),{group:'Break down',hours:0,cost:{[id]:1}},()=>{
        addAll(f.stock,gift);f.sheet=0;c.log('Stamped and paid in. The storekeeper chalks up '+list(gift)+'.')
      })
    })
    page(add,f,'stores','Standard exchanges')
    return
  }
  if(f.page==='catalog') {
    for(const [i,group] of categories.entries())add('group'+i,group,{group:'Patterns',hours:0,hint:keys(group).filter(k=>know(c,k)).map(title).join(', ')},()=>{
      f.category=group;f.page='patterns'
    })
    return
  }
  const {hours,n}=batch(c)
  if(f.page==='patterns') {
    page(add,f,'catalog','All patterns')
    for(const k of keys(f.category)) {
      const p=patterns[k],e=equipment[k]
      const hint=p?[p[0],list(p[1])]:[title(e[3]),e[4],list(e[5])]
      if(e)hint.push(Object.entries(e[2]).map(([k,n])=>k+' +'+n).join(', '))
      add('plan'+k,title(k),{group:!e||!e[6]?f.category:'Foreign patterns',hours:0,hint:hint.join(' · '),
        disabled:know(c,k)?'':'Learn at '+['','Houndfell','the Red Cantons','Lorn','the Pale Reach','the Ninth Borough','the Jade Estuary','the Grass Sea'][e[6]]},()=>{
          f.pattern=k;f.page='choice';f.sheet=0
        })
    }
    return
  }
  const k=f.pattern,p=patterns[k],e=equipment[k],part=e?'vault'+e[3]:''
  const candidates=suitable(c,p?p[0]:e[4]).filter(id=>id!==part)
  page(add,f,'patterns','Other patterns')
  page(add,f,'catalog','All patterns')
  cards(c,add,'Select material',candidates,id=>{
    const count=p?(components.includes(id)?1:n):1
    const cost=e?{[id]:1,[part]:1}:{[id]:1}
    buy(c,add,'make'+id,'Use '+c.item(id).name,'Select material',p?p[1]:e[5],
      'Make '+count+' × '+title(k)+'.',()=>{
        c.give('vault'+k,count);c.xp('craft',p?1:2);f.sheet=0
        c.log((p?p[3]:e[7])+' Received '+count+' × '+title(k)+'.')
        if(!f.made.includes(k))f.made.push(k)
        if(f.made.filter(key=>patterns[key]).length===10)c.mark('master','Cut all ten standard patterns at Smallbeer')
        if(f.made.filter(key=>equipment[key]).length===10)c.mark('journey','Practised the seven trades of the surface')
      },{hours:e?hours+1:hours,cost})
  })
}
