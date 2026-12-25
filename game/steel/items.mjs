import {gear,kits} from './arms.mjs'
import {beasts} from './beasts.mjs'
// Prefix steel + the short code used by a creature. Every prize has a
// use beyond cash. Most consumable parts fit the shared material catalogue.
const parts={
  Fur:['Patch of rat fur','Tiny black fleas stand out against the white belly.','fur hide textile',2],
  Hide:['Houndskin','Cured with smoke from a bracken fire.','leather hide fur',4],
  Plume:['Blood quill','A point that will sign without ink.','feather quill fiber',4],
  Ivory:['Crooked tusk','A child has cut a flower into the broad end.','bone ivory material',5],
  Bile:['Vial of green gall','Three poisoned strokes at the Ward or an ingredient at a poisoner’s bench.','poison extract',6],
  Chitin:['Slab of blue shell','If you file it thin enough you can see clouds moving through it.','shell armor material',7],
  Gear:['Worn escapement','The alloy has taken the shape of its partner instead of wearing down.','metal brass alloy tool',8],
  Rib:['Watchman’s rib','A scrap of knotted ribbon along the bone.','bone relic',5],
  Ash:['Cold ash','A spoonful of grey stuff that rustles in the windless dark.','ash charcoal powder',5],
  Coal:['Firebird heart','Hot for the rest of your life. Give it to somebody young.','coal fuel mineral fire',9],
  Silk:['Night silk','Shiny black threads wrapped round a thumbnail.','silk thread textile fiber',6],
  Scale:['Blue scale','A dark strip of heatproof horn, spotted white at one end.','shell scale leather material',9],
  Horn:['Ramshorn','A long hollow tube full of whorls and whistles.','bone horn instrument',6],
  Seed:['Pip of a second wood','Set it on the ground and it tips up looking for rain.','seed herb medicine',10],
  Coin:['Arrears penny','Silver on both faces. The edge is made of paper.','silver metal precious',14],
}
const prizes={
  Knife:['Market dirk','A crooked knife in a cobbled sheath.','knife weapon blade metal edgeveil','offhand',{guile:1,stealth:1},6],
  Rein:['Bridle of the remount','One glove is still sewn to the reins.','leather bridle','tool',{speed:2,wild:1},11],
  Lens:['Judge’s blue lens','Hold it over a drop of water to see the date it last fell as rain.','glass instrument','head',{sight:2,lore:1},14],
  Mane:['Mantle of the salt cats','The shoulders are stiff with sweat.','garment fur leather','back',{warmth:2,might:2},17],
  Censer:['Sinner’s censer','A mouth of iron on a long brass chain.','weapon chain metal edgecoal','offhand',{spirit:2,heart:1},15],
  Antler:['Winter forks','Antlers pinned to a spear with nails of ice.','weapon spear bone edgecold','hand',{wild:2,warmth:2},21],
  Down:['Unheard boots','Owl down stitched inside the soles.','garment feather leather','feet',{stealth:2,speed:1},13],
  Needle:['Lightning pin','A bright point cut from a vane.','weapon knife metal edgestorm','tool',{focus:2,craft:1},17],
  Plate:['Quarter harness','Four names on the shield and room for a fifth.','shield metal armor','offhand',{guard:2,vigor:4},22],
  Mirror:['Reverse steel','A blade on the wrong side of its reflection.','weapon sword blade metal edgeveil','hand',{blade:2,guile:1},24],
  Minute:['Clock adze','A curved brass blade with an extra minute of daylight.','weapon axe metal edgeiron','hand',{craft:2,speed:2},25],
  Wing:['Black wings','Two broad curtains of oily black feather.','feather waterproof garment','back',{rain:3,sail:2,speed:1},24],
  Ledger:['Sef’s account','A red running total in the margin.','book paper document','tool',{lore:2,guile:1},18],
  Jar:['Mother’s copper jar','Somebody inside is whistling a tune you almost remember.','metal copper instrument','offhand',{spirit:3,fire:2},24],
  Spur:['Seven-ford spurs','A scrap of wet mane caught in the star.','metal tool','feet',{speed:2,might:1,sail:1},22],
  Die:['Mint hammer','In the corner of the die Linn has signed her name.','hammer metal weapon edgeiron','hand',{craft:2,focus:2,blade:1},25],
  Guard:['Harness of the common man','Fitted to everyone according to the office of weights and measures.','metal armor plate','body',{guard:3,vigor:7,might:1},40],
  Fang:['The last milestone','A tremendous tooth, scored with the distances to all the cities it has eaten.','blade sword weapon bone edgeoath','hand',{blade:3,vigor:5,spirit:2},52],
  Master:['Old ward sword','The hilt is worn into eight hollows where the keepers’ thumbs rested.','sword blade weapon metal edgeoath','hand',{blade:3,focus:3,speed:1},64],
  Divide:['The Breed-ender','A giant’s splitter. In the hollow of the beard there is a little red light that will go out when the last road dies.','axe weapon metal edgecoal','hand',{blade:2,might:3,fire:3},48],
  Wake:['Wake staff','A length of blackthorn grown from the earth of your first grave. The bark shows your face asleep.','staff weapon wood edgeveil','hand',{spirit:3,lore:2,vigor:4},32],
  Vow:['Keeper’s clasp','Two hands twined in an old workman’s greeting.','silver metal award','charm',{heart:2,speech:2},32],
  Mask:['Black leather mask','The straps fasten at the throat. In its pockets are two small stones for closing eyes.','leather garment','head',{guile:2,stealth:2,sight:1},32],
  Knot:['Field knot','One end goes under the other so the person being pulled can undo it with a thumb.','rope fiber tool','back',{haul:2,guard:1},9],
  River:['Rescue oar','The blade is thick enough to carry a man across moving water.','staff wood weapon edgewell','hand',{sail:3,lore:2},18],
  Bone:['Jaw guard','Oiled leather stamped with a row of white teeth.','leather armor','head',{guard:1,blade:1},15],
  Lantern:['Road light','Built to hang on a belt so both hands stay free.','lamp light brass metal','tool',{sight:2,spirit:2},16],
  Step:['Hedge boots','Split at the back to let the heel of a spur through.','leather garment','feet',{speed:2,wild:1},15],
}
const generic={
  steelBraid:{name:'Keeper’s braid',desc:'A strand of the rank cord worn at the Road Ward.',tags:'fiber cloth cord',value:10},
  steelBadge:{name:'Ward badge',desc:'An open gate cast in bronze. A badge of the Road Ward.',tags:'bronze metal award',value:8,slot:'charm',traits:{focus:1}},
  steelBoneWax:{name:'Staunching wax',desc:'Put it over the face of a cut. Save it for a bad day on the road.',tags:'wax medicine',value:4},
}
export const items={
  ...gear(kits),...gear(Object.fromEntries(Object.entries(prizes).map(([k,v])=>['steel'+k,v]))),
  ...Object.fromEntries(Object.entries(parts).map(([k,[name,desc,tags,value]])=>['steel'+k,{name,desc,tags,value}])),
  ...generic,
}
for(const e of Object.values(beasts)) if(!items[e.reward]) throw Error('Missing trophy for '+e.id)
const plans={
  Knot:[{steelHide:1,rope:1},'Plait a field knot','Water men can loosen the plait with a thumbnail even in the cold.'],
  River:[{steelPlume:2,wood:2},'Carve a rescue oar','You split the quills and set one on each edge. The water will barely notice the blade.'],
  Bone:[{steelIvory:1,steelFur:1},'Make a jaw guard','The tusk saws up neatly into imitation teeth.'],
  Lantern:[{steelGear:1,oil:1},'Fit a belt lamp','The flame bobs under its pivot and keeps upright even when you run.'],
  Step:[{steelSilk:1,steelHide:1},'Sew riding boots','You can tie the laces with one hand, as long as nobody is watching.'],
  BoneWax:[{steelAsh:1,herb:1},'Mix staunching wax','You press the new wax into three cakes between cold stones.'],
}
export function work(c,add){
  for(const [k,[cost,label,text]] of Object.entries(plans)){
    const id='steel'+k
    add('craft'+k,label,{hours:2,cost,group:'Workshop',hint:c.item(id).desc+(k==='BoneWax'?' Makes three.':'')},()=>{
      c.give(id,k==='BoneWax'?3:1)
      c.xp('craft',2)
      c.log(text)
    })
  }
  const owned=Object.keys(parts).filter(k=>c.has('steel'+k))
  for(const [i,k] of owned.entries()){
    const id='steel'+k,n=Math.ceil(items[id].value/2)
    add('sell'+k,'Sell '+items[id].name+' · '+n,{group:i<8?'Parts':'More parts',cost:{[id]:1},hours:0},()=>{
      c.give('coin',n)
      c.log('A rag and bone woman puts the price down in small change. She carries a scale in the pocket where most people carry a knife.')
    })
  }
}
