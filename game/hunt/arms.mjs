// A weapon has a basic stroke and a second technique at rank 2. Rank 3 installs
// the named mechanism permanently. Reach is tested AFTER the hunter's footwork.
export const stock = ['huntHorn','huntShell','huntSinew','huntGall','huntGold']
export const stockItems = {
  huntHorn:{name:'Ridge horn',desc:'Flexible under heat. A hunter’s share from the grazers.'},
  huntShell:{name:'Furnace scale',desc:'Cool in a bare hand even at white heat. Digging beasts grow it over the eyes.'},
  huntSinew:{name:'Singing gut',desc:'Draw it taut and you can hear the footfall of the animal. From the hunters.'},
  huntGall:{name:'Thief’s gall',desc:'A changeling fluid from the crop of a scavenger. Perfect for hardening glass.'},
  huntGold:{name:'Crown marrow',desc:'A king’s strength to the last spoonful. Rub into tempered steel.'},
  huntMilk:{name:'Cradle milk',desc:'Sweet sap from a beast’s first peaceful sleep. Raise young stock or cure all wounds in a fight.'},
  huntSalt:{name:'Blacklick',desc:'Brine dried on trampled soil. Buys an early end to a live hunt.'}
}
export const ranges=['close','reach','far']
export const describe = zones=>[...zones].map(z=>ranges[z]).join(', ')
export const arms={
  spear:{
    name:'Ash spear',cost:{},stock:0, second:2,
    lore:'The first hunters carried these home from the war. Still a flake of somebody’s blue paint on the haft.',
    master:'Strike back for 4 core damage after any full block.',
    moves:[['Thrust','01',5,2,0,'+2 at reach.'],['Set the butt','1',4,2,0,'Block 6 as you hit.']]
  },
  saw:{
    name:'Butcher’s wheel',cost:{huntHorn:1},stock:2,second:3,
    lore:'Six inches of serrated bone turning in a hoop. Let it pick its own way through the joints.',
    master:'Every wound from the wheel restores 2 health.',
    moves:[['Run in sawing','0',5,2,-1,'Step in. Double part damage.'],['Cut and run','01',6,3,0,'Step out after cutting. Inflict a lasting bleed (2 per beat).']]
  },
  bow:{
    name:'Rafter bow',cost:{huntSinew:1},stock:0,second:1,
    lore:'From the rafters of the tallow hall. The timber took a certain spring in the heat.',
    master:'Gain 2 power per step of distance instead of 1 on a long shot.',
    moves:[['Loose a long shot','12',4,2,0,'+1 per step of distance.'],['Hop back shooting','12',3,1,1,'Step out. The barbs pin the beast for this beat, cancelling displacement.']]
  },
  mallet:{
    name:'Kneeling bell',cost:{huntShell:1},stock:1,second:0,
    lore:'A bronze cup on a yoke. The blow sows fractures that ripen at the next stroke of the bell.',
    master:'Fractures last until the end of the hunt.',
    moves:[['Ring the bell','01',4,2,0,'Plant a fracture (+5 to next hit).'],['Bring the tower down','0',10,4,-1,'Step in. Stun the beast if it carries a fracture.']]
  },
  pipe:{
    name:'Adder pipe',cost:{huntGall:1},stock:3,second:2,
    lore:'Blow down the long end to spit a dart. The short end speaks half a dozen dialects of snake.',
    master:'Whistle at any distance. Each whistle also counts as one reading towards capture.',
    moves:[['Dart the hide','012',2,1,0,'Add 2 venom (bypasses armour each beat).'],['Whistle a lullaby','12',0,2,0,'Spend all venom to cancel this beat and the next. Deals no damage.']]
  },
  fists:{
    name:'Two red gauntlets',cost:{huntGold:1},stock:4,second:3,
    lore:'Lined with a thin, warm muscle which contracts when you wish it would.',
    master:'Every second hook in a chain costs no breath and heals 3.',
    moves:[['Throw a hook','0',4,1,-1,'Step in. +3 per consecutive hook.'],['Catch the jaw','01',3,2,0,'Drag the beast close. Block 10 and extend your hook chain.']]
  }
}
export const coats={
  bare:['Linen shirt',{},'Recover 1 extra breath with a sidestep.'],
  hide:['Ploughman’s jack',{huntHorn:1},'Begin with 2 extra breath. Gain 1 on breaking a part.'],
  stone:['Scaled greatcoat',{huntShell:1},'Reduce each hit by 2. Sidesteps cost 1 breath.'],
  red:['Fox slippers',{huntSinew:1},'Change distance freely before acting once per beat. No extra roll costs.'],
  wax:['Green smock',{huntGall:1},'Ignore all wound effects.'],
  gilt:['The ewe queen’s train',{huntGold:1,huntMilk:1},'A full block restores 3 health. Capture with one fewer reading.']
}
export const packs={
  kit:['Field dressings',{},'Twice per hunt, heal 5 and clear all wounds before acting.'],
  flare:['Flash bulbs',{oil:1},'Twice, cancel the next attack before acting.'],
  line:['Climbing tackle',{rope:1},'Twice, pull to any distance before acting. Blocks forced movement for the beat.'],
  meal:['Pepper pie',{bread:1},'Twice, refill breath before acting.'],
  decoy:['Straw double',{cloth:1},'Once, read both parts and add two readings towards capture.'],
  glass:['Red lens',{gem:1},'Each stroke ignores armour and wounds a part for 3 extra damage. Lasts the hunt.']
}
export const rank=f=>f.weapons[f.weapon]
export function armory(c,add) {
  const f=c.f
  for (const [id,w] of Object.entries(arms)) {
    const level=f.weapons[id]||0
    if (level&&f.weapon!==id) add('wield'+id,'Take up '+w.name+' · '+level,{hours:0,group:'Rack',hint:w.lore},()=>{
      f.weapon=id; c.log(w.lore)
    })
    if (level>=3) continue
    const cost=level===0?w.cost:level===1?{[stock[w.stock]]:1,ore:1}:{[stock[w.second]]:1,huntGold:1,iron:1}
    add('forge'+id,(level?'Improve ':'Make ')+w.name+' · '+(level+1),{cost,hours:2,group:'Ulla’s bench',
      hint:'Equip. '+(level===2?w.master:w.moves[level][0]+'. '+w.moves[level][5])},()=>{
      f.weapons[id]=level+1; f.weapon=id; c.xp('craft',2)
      c.log(level===2?'Ulla signs your weapon with a maker’s mark of your own. “Stand by your repairs.” '+w.master:w.lore)
    })
  }
  for(const [id,[name,cost,hint]] of Object.entries(coats)) {
    if (id===f.coat) continue
    const owned=f.coats.includes(id)
    add('wear'+id,(owned?'Wear ':'Make ')+name,{hours:owned?0:2,group:'Coats',cost:owned?{}:cost,hint},()=>{
      if(!owned){f.coats.push(id); c.xp('craft',2)}
      f.coat=id; c.log('You dress in the '+name.toLowerCase()+'. '+hint)
    })
  }
}

