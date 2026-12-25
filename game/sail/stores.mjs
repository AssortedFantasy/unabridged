// The clean stores are shared by the Magpie, Thimble Drydock and Wheel Yard.
// Quantities in the stores are ordinary bag items. Buying clothing never equips it.
export const kit={
  sailTin:{name:'Biscuit tin',desc:'Hard bread and oily fish. Crew provisions for cold or heavy work.',tags:'food ration fish',value:4},
  sailMug:{name:'Covered water can',desc:'A gallon in a wrapped stone jug. Cool axles or refill a boat at sea.',tags:'water drink',value:3},
  sailPatch:{name:'Pitch parcel',desc:'Oakum, canvas and pitch. Field repairs at sea, on wheels and at depth.',tags:'cloth repair pitch',value:5},
  sailTackle:{name:'Snatch block',desc:'A hook that opens to take a line under load. Spend to double a pull.',tags:'metal tackle pulley',value:6},
  sailFlare:{name:'Tar torch',desc:'A bright, short-lived light in waxed paper. Works under a diving bell.',tags:'light fire oil',value:4},
  sailWrap:{name:'Oiled blanket',desc:'Packed in a canvas sleeve. Keeps a passenger warm.',tags:'cloth wool shelter',value:5},
  sailSkins:{name:'Yellow oilskins',desc:'Hard collar, brass toggles. Brace against a squall on the Magpie.',slot:'body',traits:{rain:3,warmth:1,sail:1},tags:'coat cloth waterproof',value:13},
  sailLugs:{name:'Cork soles',desc:'A pair of boots with replaceable soles for running on deck.',slot:'feet',traits:{speed:1,rain:1,sail:1},tags:'boot leather',value:9},
  sailLamp:{name:'Hooded lamp',desc:'A copper light with a flat window and a tight shutter.',slot:'offhand',traits:{sight:2,focus:1},tags:'metal lamp light',value:12},
  sailGloves:{name:'Rigger’s gloves',desc:'Two palms sewn into each glove. Pull against the seam.',slot:'hand',traits:{might:1,craft:1},tags:'leather glove',value:10},
  sailHarness:{name:'Shoulder slings',desc:'Old trace leather. Carries a line where an elbow would fail.',slot:'back',traits:{haul:2,might:1},tags:'leather strap',value:10},
  sailBrooch:{name:'Union pin',desc:'A blunt pin struck from the copper left over after paying the families.',slot:'charm',traits:{heart:1,speech:1},tags:'metal badge',value:16},
  sailMap:{name:'Cold soundings',desc:'Depths under the winter waterline. Some are recorded in two hands.',slot:'tool',traits:{sail:2,lore:1},tags:'map book chart',value:15}
}
const supplies={
  sailTin:[{bread:1,fish:1},4,'You set each plain biscuit on top of a piece of smoked fish. The lid comes down hard.'],
  sailMug:[{},3,'You stand in line at the public pump. The last inch of water takes as long as the first nine.'],
  sailPatch:[{cloth:1,oil:1},5,'You twist a little rope of fibre inside a square of oiled canvas. The black comes through your cuffs.'],
  sailTackle:[{rope:1,wood:1},6,'The sheave spins quietly at last. You slip the pin through the cheeks and knock it home.'],
  sailFlare:[{wood:1,oil:1},4,'You spill a little melted wax down the paper to seal it.'],
  sailWrap:[{cloth:1},5,'The edges turn over on themselves. An old hem and a double row of thread hold them down.']
}
const clothing={
  sailSkins:{cloth:2,oil:1},sailLugs:{wood:1,cloth:1},
  sailLamp:{ore:1,oil:1},sailGloves:{cloth:1,salt:1},sailHarness:{cloth:1,rope:1}
}
export function base(c){
  if(c.at==='sailDeck'&&c.f.p==='E3'&&!c.f.air)return 'sea'
  if(c.at==='wheelYard')return 'road'
  if(c.at==='belowSlip')return 'lake'
}
export function stores(c,add){
  const f=c.f,port=base(c)
  if(!port)return
  const page=f.counter?.port===port?f.counter.page:''
  const ui=(id,label,fn)=>add(id,label,{group:'Wharf stores',hours:0},fn)
  if(!page){
    ui('stores','Visit the wharf stores',()=>{
      f.counter={port,page:'pick'}
      c.log('A shed of creosoted boards that smells of pepper and wet wool. Bring your own materials or buy ready-made. Equipment must be worn to take effect.')
    })
    return
  }
  ui('shut','Leave the stores',()=>{
    f.counter=null
    c.log('The counter goes up with a rattle of tins.')
  })
  for(const [id,label]of Object.entries({buy:'Buy stores',cook:'Pack provisions',wear:'Order work clothes',sew:'Make work clothes',swap:'Use other materials'})){
    if(page!==id)ui('counter'+id,label,()=>{
      f.counter.page=id
      c.log(id==='swap'?'The storekeeper will take other lengths of cloth, planks, lamp oil and cord. Equipped gear is left alone.':label+'. The storekeeper has laid a greaseproof sheet on the counter.')
    })
  }
  if(page==='swap'){
    for(const tag of ['cloth','wood','oil','rope']){
      const items=c.tagged(tag).filter(k=>!c.item(k).slot&&!kit[k]&&k!==tag&&(c.item(k).value||99)<=6)
      // Offer only the least valuable alternate material for each category.
      const k=items.sort((a,b)=>(c.item(a).value||99)-(c.item(b).value||99))[0]
      if(k)add('swap'+tag,'Cut up '+c.item(k).name,{group:'Reclaim material',hint:'Consume this item to recover one '+c.item(tag).name+'.',cost:{[k]:1}},()=>{
        c.give(tag)
        c.log('You weigh out a useful length. The storekeeper sweeps the ends into a box under the counter.')
      })
    }
    return
  }
  if(['wear','sew'].includes(page)){
    for(const [id,cost] of Object.entries(clothing)){
      if(c.has(id))continue
      const item=kit[id],buy=page==='wear'
      add(page+id,(buy?'Order ':'Make ')+item.name,{group:'Work clothes',hours:buy?1:c.rank('craft')>=3?1:3,cost:buy?{coin:item.value}:cost,
        hint:Object.entries(item.traits).map(([k,n])=>'+'+n+' '+k).join(' · ')+' · '+item.slot},()=>{
        c.give(id)
        if(!buy)c.xp('craft',1)
        c.log('You try the fit, then put it in your bag. Equip it when you are ready to work.')
      })
    }
    return
  }
  if(page==='pick')return
  for(const [id,[cost,price,desc]] of Object.entries(supplies)){
    const buy=page==='buy',pair=!buy&&(id==='sailTin'?c.rank('wild'):c.rank('craft'))>=3
    const n=pair?2:1
    add(page+id,(buy?'Buy ':'Pack ')+n+' × '+kit[id].name,{group:'Stores',cost:buy?{coin:price}:cost,hours:buy?0:id==='sailMug'?2:1,
      hint:kit[id].desc+' Have '+c.count(id)+'.'},()=>{
      c.give(id,n)
      if(!buy&&id!=='sailMug')c.xp(id==='sailTin'?'wild':'craft')
      c.log(buy?'You check the seal before the coins leave your hand.':desc)
    })
  }
}
export const suppliesText=c=>['sailTin','sailMug','sailPatch','sailTackle','sailWrap','sailFlare'].map(k=>c.item(k).name+' ×'+c.count(k)).join(' · ')

