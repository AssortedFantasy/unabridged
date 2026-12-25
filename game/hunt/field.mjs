import {weather} from '../weather/climate.mjs'

export const enrich={
  huntHorn:{tags:'material bone horn',value:6},
  huntShell:{tags:'material shell scale',value:8},
  huntSinew:{tags:'material fiber cord thread',value:8},
  huntGall:{tags:'material pigment dye',value:7},
  huntGold:{tags:'material fat',value:13},
  huntMilk:{tags:'medicine sap',value:7},
  huntSalt:{tags:'material salt mineral bait',value:6}
}
const parts={
  huntFolded:['Blind on a pack frame','back','The hide drops open and stands on its own legs. A free blind on any trail.','timber cloth tool',{stealth:2,haul:1},'huntHorn','wood','Two curved ribs hinge at the shoulder. Push the first rib with your chin.'],
  huntShoes:['River shoes','feet','A high soft cuff keeps gravel out of the welt.','leather garment waterproof',{speed:1,rain:1},'huntHorn','cloth','Ulla makes you walk a wet mile before she trims the heel.'],
  huntCap:['Hood with ear flaps','head','Raised seams make the cloth stand clear of the ears. You can hear mice through it.','garment cloth',{warmth:2,sight:1},'huntSinew','fiber','The left flap has a notch in it to take a pencil.'],
  huntSpecs:['Yellow snow glass','head','For looking at a white field long after the prints have filled in.','glass tool',{sight:2,focus:1},'huntShell','crystal','Two slivers of scale go into the frames, convex side in.'],
  huntSprings:['Carcass lift','tool','A ratchet, a block and a hook that only closes under load.','metal tool',{haul:2,might:2},'huntShell','metal','A short pull lifts a heavy burden. Use it on the way down too.'],
  huntKnell:['Alarm line','offhand','A row of rattling teeth threaded on a strip of gut.','bone cord tool',{guard:1,stealth:-1},'huntSinew','bone','A trip line for the dark. You will have to tie down the teeth if you mean to go quietly.'],
  huntMantle:['Drover’s storm coat','body','Short in front for climbing. The back spreads over a wet saddle.','garment cloth waterproof',{rain:2,warmth:1},'huntGall','oil','The oil sinks in to the last seam. It will smell of flax for months.'],
  huntGag:['Heat veil','head','A pale veil with a rigid nose piece, cut to keep off the sparks.','cloth garment',{fire:2,rain:1},'huntGall','cloth','A little bit of gall fixes the chalk wash against the rain.'],
  huntRod:['Measuring crook','hand','The heel carries an inch scale, the elbow a little plumb bob.','wood tool',{focus:2,lore:1},'huntGold','wood','A drawn line between two notches becomes a remarkably good level.'],
  huntHeart:['Herd mother’s brooch','charm','A wisp of winter coat mounted behind a polished plate of horn.','bone jewel',{heart:1,speech:2},'huntGold','horn','Ulla does the chasing herself. Two heads lowered to touch noses.']
}
export const goods=Object.fromEntries(Object.entries(parts).map(([k,[name,slot,desc,tags,traits]])=>[k,{name,desc,slot,tags,traits,value:17}]))
export const available=(c,tag)=>c.tagged(tag).filter(k=>!c.wears(k)&&k!=='key'&&k!=='coin')
export function bench(c,add){
  const f=c.f
  if(f.page==='outfit'){
    for(const [i,[id,[name,slot,desc,,traits,mat,tag]]]of Object.entries(parts).entries()){
      add('pattern'+id,name,{group:i<5?'Field gear':'Camp gear',hours:0,
        hint:slot+'. '+c.item(mat).name+' + '+tag+'. '+Object.entries(traits).map(([k,n])=>k+' '+n).join(', ')+'. '+desc},()=>{
        f.cut=id;f.page='pattern';f.offset=0;c.log(name+'. '+desc)
      })
    }
  }
  if(f.page!=='pattern')return
  const [name,,,,,share,tag,text]=parts[f.cut]
  const keys=available(c,tag),offset=f.offset
  for(const k of keys.slice(offset,offset+6)){
    const cost=k===share?{[share]:2}:{[share]:1,[k]:1}
    add('stitch'+k,'Use '+c.item(k).name,{cost,group:'Choose material',hours:c.rank('craft')>=4?1:3,hint:'Make '+name+'. Wear from Character.'},()=>{
      c.give(f.cut);c.xp('craft',2);f.page='outfit';c.log(text+' Finished '+name+'. Wear it from Character.')
    })
  }
  if(keys.length>6||offset)add('fabrics','More materials',{hours:0},()=>{
    f.offset=offset+6>=keys.length?0:offset+6;c.log('You turn over the next bundle.')
  })
  add('outfit','Choose another pattern',{hours:0},()=>{f.page='outfit';c.log('Ulla sets out the paper patterns.')})
}
export function pattern(c){
  const [name,,desc,,,share,tag]=parts[c.f.cut]
  return name+' · '+desc+' Bring '+c.item(share).name+' and one item tagged '+tag+'. Only unequipped materials are shown.'
}

// A front is sampled when closing with the beast. The same front may offer
// very different tactics in the earth, sky and water ranges.
export function forecast(c,land){
  const w=weather(c,land.road)
  const tactic=w.storm||w.wind>=4?'gust':w.fog?'fog':w.snow||w.frost?'ice':w.wet?'wet':w.heat?'hot':'sun'
  const [label,trait,skill,value,desc]={
    gust:['Back into the wind','speed','wild',4,'Move freely once without spending a beat.'],
    fog:['Read the outline','sight','lore',3,'Read both parts through the fog.'],
    ice:['Break the crust','warmth','craft',3,'Stun the next answer.'],
    wet:['Wipe away the mud','rain','craft',3,'Clear wounds and regain all breath.'],
    hot:['Offer the shade cloth','fire','heart',3,'Gain two readings.'],
    sun:['Catch the light','focus','guile',4,'Expose a fracture for +5 damage on your next hit.']
  }[tactic]
  const ready=c.trait(trait)>0||c.rank(skill)>=value
  const need=trait+' 1 or '+skill+' '+value
  return {tactic,label,ready,need,desc,report:w.kind+', '+w.temp+'°C, wind '+w.direction+' '+w.wind}
}
export function weatherPlay(c,add,wind){
  const h=c.f.h,a=h.front
  if(!a||h.weathered)return
  const play=(s,label,fn)=>add('front'+s,label,{hours:0,group:'Weather',hint:a.desc,disabled:a.ready?'':'At approach need '+a.need},()=>{
    h.weathered=true;fn();c.log(a.label+'. '+a.desc)
  })
  if(a.tactic==='gust'){
    if(!h.snare)for(const [i,x]of ['close','reach','far'].entries())if(i!==h.pos)
      play(i,a.label+' · '+x,()=>{h.pos=i;h.moved=true})
  }else play('',a.label,()=>{
    switch(a.tactic){
      case 'fog':h.known=[0,1];h.reads+=2;break
      case 'ice':h.stun=Math.max(h.stun,1);break
      case 'wet':h.bleed=h.burn=h.snare=h.blind=0;h.wind=wind;break
      case 'hot':h.reads+=2;break
      case 'sun':h.fracture=true;break
    }
  })
}
