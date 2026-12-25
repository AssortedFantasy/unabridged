import {records,land,ids,byTag,turn,pages,why} from './book.mjs'
import {apiary,hiveCrops,insects,save,forage} from './land.mjs'
const product=(name,tags,value,desc,slot,traits)=>({name,tags,value,desc,...(slot?{slot,traits}:{})})
export const finished={
  floraCharcoal:product('Coppice charcoal','wood charcoal fuel black',3,'Dry black lumps. A small bag for a long heat.'),
  floraTar:product('Wood tar','resin waterproof fuel',4,'A blacked pot that should stand upright in the pack.'),
  floraOil:product('First press oil','oil food',5,'Clear oil from a small village press.'),
  floraTannin:product('Tanner’s liquor','tannin dye brown extract',5,'The vat tender marks a line where the colour has reached.'),
  floraBast:product('Hackled bast','fiber linen',4,'An arm’s length of straight combed fibre tied at both ends.'),
  floraSugar:product('Cane loaf','food sugar spice',5,'A little hard cone wrapped in a blue paper.'),

  floraGum:product('Waterproof gum','rubber resin waterproof',6,'Stretches between thumb and finger without breaking.'),
  floraInk:product('Nut black','ink dye black extract',6,'An ink with a bluish cast, beloved of scriveners.'),
  floraCake:product('Hearth cake','bread food grain',3,'A flat cake with the mark of a red tile on one side.'),
  floraChip:product('Dried orchard slices','food fruit sugar',4,'Round slices on a linen tape. A convenient road ration.'),
  floraBroth:product('Mushroom stock','food fungus',5,'A small jar of thick dark stock for the travelling kitchen.'),
  floraDrop:product('Honey lozenge','honey food medicine',5,'A little amber sweet for the throat.'),
  floraGraft:product('Grafting wax','wax resin',5,'A soft wax in a folded leaf. An early start for a managed stand.'),
  floraRoseHoney:product('Rose honey','honey flower scent food sugar',6,'Pale, almost transparent and still carrying the scent of its ground.'),
  floraFruitHoney:product('Fruit blossom honey','honey fruit food sugar',6,'A thin fragrant spring honey that runs right off the spoon.'),
  floraCloverHoney:product('Pasture honey','honey food sugar',5,'Creamy white when stirred.'),
  floraForestHoney:product('Forest honey','honey sap food sugar',6,'A slow dark thread with a slight resinous bite.'),
  floraRosewater:product('Floral water','scent extract flower',5,'A screw-top bottle of blossom water. The barber buys it by the dozen.'),
  floraAmberOil:product('Wood perfume','scent extract oil',6,'A resinous scent for linen chests and rooms with heavy curtains.'),
  floraBitters:product('Drover’s bitters','herb extract medicine',6,'The tea stall’s familiar dark bottle. A tag shows a pair of boots.'),
  floraCordial:product('Wedding syrup','extract fruit scent food sugar',6,'A red syrup in a glass with a pair of hands joined on the side.'),
  floraSoot:product('Charcoal pencil','charcoal ink dye black',4,'Wrapped in paper to keep the fingers clean.'),
  floraLeafTea:product('Leaf tea','tea herb food',3,'A packet ready for the kettle.'),
  floraPadded:product('Felted soles','wool fiber',5,'Cut to fit inside a pair of boots.'),
  floraScents:product('Whole caravan spice','extract spice food scent',6,'A sharp smell that cuts through wet wool and tired horses.'),
  floraLens:product('Naturalist’s lens','tool glass',14,'Thirty fine scratches on the brass rim.','offhand',{sight:2,lore:1}),
  floraBodkin:product('Willow bodkin','wood tool',5,'Bends around a rib to lead a strand of cane through.','tool',{craft:1,focus:1}),
  floraSpade:product('Narrow planting iron','tool metal iron',10,'A handspan of steel for the cracks between stones.','tool',{dig:2,wild:1}),
  floraBag:product('Specimen pannier','fiber bag',9,'Three swivelling compartments keep the leaves upright.','back',{haul:2,focus:1}),
  floraCape:product('Reed rain cape','fiber reed garment',8,'Overlapping blades stitched to shed the water away from the pack.','back',{rain:2,warmth:1}),
  floraGlove:product('Hedge gloves','leather garment',8,'Long cuffs, broad fingers and a patch for drawing a billhook.','hand',{guard:1,wild:1}),
  floraVeil:product('Apiarist’s hood','silk cloth garment',10,'Fine gauze on a springy willow ring.','head',{sight:1,focus:1}),
  floraSock:product('Stalking shoes','wool garment',8,'The sole can be replaced when the nap wears down.','feet',{stealth:2,warmth:1}),
  floraMark:product('Parish tally','wood token',10,'A notch for every household on the common.','charm',{speech:2,heart:1}),
  floraSeedcase:product('Tin of root labels','metal tool',10,'A list of holdings etched in permanent ink.','offhand',{focus:2,wild:1})
}
// Recipes name the purchased work as well as the chosen material. Only
// field records are accepted here. Other adventures consume the shared tags.
const trades=[
  ['wood','Split for firewood',1,'wood',1,{},'A twist in the grain takes the last chip sideways.'],
  ['wood','Burn a small clamp',2,'floraCharcoal',2,{},'Your allotted half of the charcoal fits into a narrow sack.'],
  ['hardwood','Fit a planting iron',2,'floraSpade',1,{iron:1},'The smith lets you test the balance before the last rivet goes in.'],
  ['stick','Carve a bodkin',1,'floraBodkin',1,{},'The handle retains a little of the shape the wind gave it.'],
  ['softwood','Hire the tar yard',2,'floraTar',1,{},'A cooper rolls your share out to the gate.'],
  ['fiber','Comb the fibres',2,'floraBast',2,{},'The last loose ends fall at your feet.'],
  ['fiber','Twist a length of rope',2,'rope',1,{},'You back down the lane drawing the strands after you.'],
  ['fiber','Make a field pannier',3,'floraBag',1,{wood:1},'A fitted lid keeps the rain off the papers.'],
  ['reed','Sew a rain cape',3,'floraCape',1,{cloth:1},'The first time you try it on, someone empties a bucket over your head.'],
  ['leather','Stitch hedge gloves',1,'floraGlove',1,{cloth:1},'The thumb patch takes the most work.'],
  ['silk','Stretch a bee veil',2,'floraVeil',1,{wood:1},'You cannot get even the smallest fly through it.'],
  ['wool','Press a pair of soles',1,'floraPadded',2,{},'You trace the shape of your foot in damp grey felt.'],
  ['wool','Make stalking shoes',3,'floraSock',1,{cloth:1},'Even on the stair the new soles make hardly a sound.'],
  ['feather','Fletch a writing quill',2,'ink',1,{},'The clerk pays in common black ink.'],
  ['oil food','Send to the oil mill',2,'floraOil',1,{},'The first oil comes back through a little window in the mill door.'],
  ['oil','Trade with the lamp maker',2,'oil',1,{},'He rubs a drop on his cuff and examines it in the light.'],
  ['tannin','Take to the tan pit',1,'floraTannin',1,{},'Your share of the liquor is delivered in an old black pitcher.'],
  ['ink','Sell to the school',1,'floraInk',1,{},'The school returns your measure in writing ink.'],
  ['rubber','Commission waterproof gum',1,'floraGum',1,{},'A pot with a lid so tight the shopkeeper has to open it for you.'],
  ['wax','Blend grafting wax',1,'floraGraft',2,{},'Little pats in folded leaves. Each marked with the bud of a tree.'],
  ['sugar food','Call at the sugar house',2,'floraSugar',1,{},'The sugar loaf comes off the mould with a tap.'],
  ['grain food','Take grain to the mill',2,'bread',2,{},'Two loaves are your share after milling and the oven fee.'],
  ['grain food','Bake hearth cakes',1,'floraCake',2,{},'You break the crisp edge off one for the dog.'],
  ['fruit food','Dry fruit on the racks',2,'floraChip',2,{},'A narrow string of fruit, one for each mile.'],
  ['fungus food','Commission a pot of stock',2,'floraBroth',1,{},'The cook seals your jar with a disk of greased paper.'],
  ['medicine','Trade at the dispensary',1,'herb',2,{},'The clerk records your name and fills two paper packets.'],
  ['scent flower','Commission a blossom water',1,'floraRosewater',1,{},'Even the cork has taken a little of the fragrance.'],
  ['scent wood','Hire the perfumer',1,'floraAmberOil',1,{oil:1},'The man at the counter seals an amber flask.'],
  ['tea','Order a packet of tea',1,'floraLeafTea',1,{},'The tea woman writes the price above the fold.'],
  ['herb food','Take to the village still',2,'floraBitters',1,{},'The still keeper fills a brown bottle. One more horse drawn in the ledger.'],
  ['fruit food','Commission a wedding syrup',2,'floraCordial',1,{},'The confectioner asks for the date. You tell him you are still looking.'],
  ['spice food','Grind a spice blend',2,'floraScents',1,{},'A fine dust hangs above the stone.'],
  ['honey','Press a tray of sweets',1,'floraDrop',2,{},'The tins have matching dents, one for each tooth.'],
  ['seaweed salt','Trade at the salt house',2,'salt',2,{},'The keeper holds the long leaves to the light and weighs out your share.']
]
export const draughts={
  floraRosewater:['Scent your cuffs','speech',2,10,'A familiar, reassuring smell of clean linen.'],
  floraAmberOil:['Dab wood oil on your boots','stealth',2,12,'You smell a little more like the wood than its visitor.'],
  floraCordial:['Drink wedding syrup','heart',1,10,'A hundred small occasions to be glad come back to you.'],
  floraBitters:['Take the drover’s cup','speed',2,8,'Time to see how far a pair of feet can take you.'],
  floraLeafTea:['Brew leaf tea','focus',2,8,'By the second cup the noise in your head has settled.'],
  floraDrop:['Unwrap a lozenge','speech',1,6,'Your voice carries well across the room.'],
  floraBroth:['Heat the stock','warmth',3,10,'You cup your fingers around the bowl until you can feel the tips again.'],
  floraScents:['Season a walking meal','haul',2,12,'You settle back under the weight of the pack.']
}
export function bench(c,add){
  const f=c.f,go=turn(c,add),group='The workbench'
  if(f.panel==='bag'){
    const stock=ids(c)
    pages(c,add,stock,6,id=>{
      const d=records[id]
      go('use'+id,d.name+' ×'+c.count(d.item),'recipe',d.note,{group,hint:d.tags.join(' ')},()=>f.pick=id)
    })
    const goods=Object.keys(draughts).filter(id=>c.has(id))
    if(goods.length)go('tonic','Use a prepared good','tonic','You undo a little parcel of bottles.',{group})
    for(const id of ['floraCake','floraChip'])if(c.has(id)&&c.hp<c.maxHp)add('eat'+id,'Eat '+c.item(id).name,{group:'Provisions',cost:{[id]:1},hint:'Heal 5 health.'},()=>{
      c.heal(5);c.log('A small meal in a sheltered place.')
    })
    if(c.has('floraOil'))add('lamps','Fill a common oil flask',{group:'Provisions',cost:{floraOil:1},hours:0},()=>{
      c.give('oil');c.log('A drop still clings to the lip of the press jar.')
    })
    if(c.has('floraCharcoal'))add('black','Bind two charcoal pencils',{group:'Provisions',cost:{floraCharcoal:1}},()=>{
      c.give('floraSoot',2);c.log('Enough black to draw the whole length of the river.')
    })
    if(c.has('floraPadded'))add('line','Line your travelling boots',{group:'Provisions',cost:{floraPadded:2},hint:'Warmth +2 for 24 hours. Replaces the current preparation.'},()=>{
      f.dose={key:'warmth',n:2,until:c.hour+25}
      c.log('Felt underfoot. It will pack flat by tomorrow.')
    })
    return
  }
  go('bag','Return to the basket','bag','You tie the parcel up again.')
  if(f.panel==='tonic'){
    for(const [id,[label,key,n,h,msg]] of Object.entries(draughts))if(c.has(id))add('take'+id,label,{
      group,cost:{[id]:1},hours:0,hint:'+'+n+' '+key+' for '+h+'h. Replaces your last field preparation.'},()=>{
      f.dose={key,n,until:c.hour+h}; f.panel='bag'; f.offset=0
      c.log(msg+' +'+n+' '+key+' for '+h+' hours.')
    })
    return
  }
  const d=records[f.pick]
  if(!d||!c.has(d.item))return
  const rank=c.rank('craft')+Math.min(2,c.trait('focus'))
  for(const [i,[tags,label,n,out,m,extra,msg]] of trades.entries()){
    if(!tags.split(' ').every(t=>byTag(d,t))||byTag(d,'poison'))continue
    const count=m+Number(rank>=6&&!c.item(out).slot&&m>1)
    add('make'+out,label,{group:'Work',cost:{[d.item]:n,...extra},hours:rank>=3?1:2,
      hint:c.item(out).name+' ×'+count+' · '+c.item(out).desc},()=>{
      c.give(out,count);c.xp('craft',1); c.log(msg+' '+c.item(out).name+' ×'+count+'.')
      if(!c.has(d.item)){f.panel='bag';f.offset=0}
    })
  }
  const coins=Math.max(1,Math.floor(d.value*(c.rank('heart')+c.trait('speech')>=4?0.85:0.55)))
  for(const n of [1,5])if(n===1||c.has(d.item,n))add('vend'+n,'Sell '+n+' to the carrier',{group:'Trade',cost:{[d.item]:n},hint:coins*n+' coin.'},()=>{
    c.give('coin',coins*n)
    c.log('The carrier counts out '+coins*n+' coin and marks the parcel for '+land[d.keys[0]].title.toLowerCase()+'.')
    if(!c.has(d.item)){f.panel='bag';f.offset=0}
  })
}

export function broodScene(c,s,w){
  if(!s.brood)return 'Choose one stock per holding. The keeper supplies a box and brood against a sample or a fee. Stock works every six hours while you travel.'
  const b=s.brood
  return insects[b.type][0]+' · '+b.stock+'/6 · '+apiary(c.at,s,w,c.hour).note+(b.type==='bee'?' '+(b.route?hiveCrops[b.route][0]:'Mixed forage')+'.':'')
}
export function apiaries(c,add,s,w){
  const f=c.f,b=s.brood,group='The keeper'
  if(!b){
    for(const [type,[name,hint]] of Object.entries(insects)){
      const [goods,price]=({bee:['floraWax',5],mason:['floraBee',4],worm:['floraSilk',6],lac:['floraLac',8]})[type]
      const cost=c.has(goods)?{[goods]:1}:{coin:Math.max(1,price-Math.floor((c.rank('heart')+c.trait('speech'))/2))}
      add('rear'+type,'Keep '+name.toLowerCase(),{group,cost,hint,hours:2},()=>{
        s.brood={type,stock:0,route:null}
        save(c,s);c.log('The keeper lends a stand and shows you the chalk marks on the legs. Check the box after the next six-hour turn.')
      })
    }
    return
  }
  const name=insects[b.type][0],fast=c.trait('focus')>=2||c.wears('floraVeil')||c.rank('wild')>=5
  const goods=({bee:[b.route?hiveCrops[b.route][1]:'floraHoney','floraWax'],
    mason:['floraPollen','floraBee'],worm:['floraSilk','floraSilk'],lac:['floraLac','floraCochineal']})[b.type]
  const harvest=Math.floor(b.stock/2)+Number(fast), extra=Number(b.stock>=4)+Number(b.stock===6)
  add('lift','Collect from '+name.toLowerCase(),{group,
    hint:harvest+' '+c.item(goods[0]).name+(extra?' and '+extra+' '+c.item(goods[1]).name:'')+'. Clears the box.',
    disabled:why(b.stock<2,'Wait for at least two measures. Read the forecast above.')},()=>{
    c.give(goods[0],harvest)
    if(extra)c.give(goods[1],extra)
    b.stock=0; save(c,s);c.xp('wild',1)
    c.log(name+'. '+[harvest+' '+c.item(goods[0]).name,extra?extra+' '+c.item(goods[1]).name:''].filter(Boolean).join(', ')+'. The keeper chalks the empty box.')
    if(b.route&&!f.runs.includes(b.route)){
      f.runs.push(b.route)
      if(f.runs.length===4){c.mark('nectar','Traced four honeys to their ground');c.give('floraSeedcase')}
    }
  })
  if(b.type==='bee'&&b.route)add('mixed','Return to mixed forage',{group:'Move the hives',
    hint:'Take ordinary honey from any forage. Clears the box. Keep the bees.'},()=>{
    b.stock=0;b.route=null;save(c,s)
    c.log('You take the little board off the flight hole. A scout zigzags between two rows, then makes straight for a gap in the hedge.')
  })
  if(b.type==='bee')for(const [k,[label,,hint]] of Object.entries(hiveCrops)){
    if(k===b.route)continue
    add('run'+k,label,{group:'Move the hives',hint:'Take '+hint+'. Changes the honey. Resets the box.',
      disabled:why(!forage(c.at,s,w,k,c.hour),'Need a mature stand or a recovered wild source in season.')},()=>{
      b.stock=0;b.route=k;save(c,s)
      c.log('At first light the bees start work on the new line. Their first journey draws a thin dark thread across the sky.')
    })
  }
  add('pack','Return the box to the keeper',{group,hint:'Give up the stock and uncollected goods.'},()=>{
    s.brood=null;save(c,s);c.log('You give the stand a last shake. The keeper shoulders it without help.')
  })
}

