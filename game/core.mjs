// Brackenford's ten public places and common stock. buy:<id>, sell:<id> at market.
const places = {
  inn: {
    name: 'The Fox and Firkin', links: ['green'],
    desc: 'A fire of apple logs, a black hound sleeping under the settle. Through the open door you can see the well on Brackenford Green.',
  },
  green: {
    name: 'Brackenford Green', links: ['market', 'woods'],
    desc: 'Children in wooden armour defend the well. The one with a saucepan on her head can see over the rim if she tilts her head just so. Market cries carry up the slope.',
  },
  market: {
    name: 'Cloth Market', links: ['quay', 'pass'],
    desc: 'Bolts of wool hang like banners above Nan Crow’s general stall. She keeps a little brass bell by her pillow for the night trade.',
  },
  quay: {
    name: 'Orr Ferry', links: ['coast'],
    desc: 'The great river Orr runs west, carrying petals, corks and the occasional sheep. A rope as thick as your wrist leads across it into mist.',
  },
  coast: {
    name: 'Shingle Bay', links: [],
    desc: 'The tide sorts the stones by size. Small ones hiss against your boots. Out beyond the breakers the big ones knock like a fist on a door.',
  },
  woods: {
    name: 'Hartwood', links: ['fen'],
    desc: 'Tall beech and oak shelter patches of bluebells. A strip of bark has been cut from each tree along the wet path down to the fen.',
  },
  fen: {
    name: 'Candle Fen', links: [],
    desc: 'Lights hover the height of a man’s chin above the bog. Little steps cut in the peat go down into perfectly still water.',
  },
  pass: {
    name: "High Drovers' Road", links: ['mine', 'ruin'],
    desc: 'The road climbs a saddle of grey rock. Far below, the Orr makes a loop so tight that the boatmen on opposite banks can shake hands.',
  },
  mine: {
    name: 'Copper Delve', links: [],
    desc: 'Blue water drips into a trough at the adit. On the lintel someone has scratched a tally of days since the last cave-in. Fifty-six, if you count the newest crack.',
  },
  ruin: {
    name: "Saint Orra's Keep", links: [],
    desc: 'Pigeons nest in the eye slits of twelve stone knights. The thirteenth has taken off his helm to look at something in the palm of his hand.',
  },
}

const goods = {
  coin:  ['Coin', 'A silver penny bearing the young king’s old face.'],
  bread: ['Bread', 'A small rye loaf. Eat when hurt to recover 4 health.', 2],
  fish:  ['Fish', 'Already gutted and scaled. Cook when hurt to recover 6 health.', 3],
  herb:  ['Herb', 'A bundle of bitter leaves tied with grass.', 2],
  wood:  ['Wood', 'Straight, dry lengths of timber.', 2],
  ore:   ['Ore', 'Heavy lumps of red and black stone.', 3],
  salt:  ['Salt', 'Sea salt in a twist of paper.', 2],
  rope:  ['Rope', 'Ten fathoms of hemp line.', 4],
  cloth: ['Cloth', 'A length of plain, close-woven linen.', 3],
  oil:   ['Oil', 'A stoppered flask of clear oil.', 3],
  ink:   ['Ink', 'A horn of dark gall ink.', 4],
  iron:  ['Iron', 'A bar of good working iron.', 6],
  gem:   ['Gem', 'A clear stone, hard enough to score glass.', 12],
  knife: ['Knife', 'A belt knife with a horn handle.', 5],
  key:   ['Brass key', 'The hedge knight left this little key in your keeping.'],
}
const items = Object.fromEntries(Object.entries(goods).map(([id, [name, desc]]) => [id, {name, desc}]))

function trade(c, add) {
  for (const [id, [name, , price]] of Object.entries(goods)) {
    if (!price) continue
    const raw = price <= 3
    add('buy:' + id, 'Buy ' + name.toLowerCase(), {
      group: raw ? 'Buy supplies' : 'Buy wares', cost: {coin:price}, hours:0,
    }, () => {
      c.give(id)
      c.log(`Nan hands over the ${name.toLowerCase()} and scratches a line in her book.`)
    })
    if (!c.has(id)) continue
    const offer = Math.floor(price / 2)
    add('sell:' + id, `Sell ${name.toLowerCase()} for ${offer} coin`, {
      group: raw ? 'Sell supplies' : 'Sell wares', cost: {[id]:1}, hours:0,
    }, () => {
      c.give('coin', offer)
      c.log(`Nan counts out ${offer} coin for the ${name.toLowerCase()}.`)
    })
  }
}

// Simple repeatable jobs remain available even if you sell your last knife.
const jobs = {
  green: [
    ['bake','Work the bread oven','heart', {bread:2, coin:3},
      'Widower Beck pays you out of the blue jar. He still bakes one loaf in the shape of a hare, the way his wife liked it.'],
    ['spin','Spin flax for the weavers','craft', {cloth:1, coin:2},
      'The women singing at the wheels leave gaps where the rude words go. You soon learn what to put in them.'],
  ],
  woods: [
    ['wood','Gather fallen timber','wild',{wood:3},
      'In the lee of a great fallen beech the branches have dried straight as arrows.'],
  ],
  fen: [
    ['herb','Pick bog mint','wild',{herb:3},
      'A cold smell comes off the leaves. The midges leave you in peace as long as you keep your fists clenched.'],
  ],
  coast: [
    ['salt','Rake the salt pans','craft',{salt:3},
      'The sand under the crust is pink with tiny shrimp. A gull keeps careful pace with your rake.'],
  ],
  pass: [
    ['oil','Turn the linseed press','craft',{oil:2},
      'You lean your back against the beam. Slabs of warm cake go to the sheep, the oil to you.'],
  ],
  mine: [
    ['ore','Sort the spoil heaps','wild',{ore:2},
      'The trick is to pick the stones that leave rusty streaks on your palm.'],
  ],
}
function work(c, add) {
  for (const [id,label,skill,yielded,line] of jobs[c.at] || []) {
    const pay = Object.entries(yielded).map(([k,v])=>v+' '+k).join(', ')
    add(id,label,{group:'Day work',hint:'Earn '+pay+'.',hours:2},()=>{
      for (const [k,v] of Object.entries(yielded)) c.give(k,v)
      c.xp(skill,2)
      c.log(line+' You take home '+pay+'.')
    })
  }
  if (c.at === 'quay') {
    const run = c.time >= 5 && c.time < 9 || c.time >= 17 && c.time < 21 || c.done('deep:river')
    const catchSize = (run ? 3 : 1) + (c.rank('wild') >= 4 ? 1 : 0)
    add('fish','Fish off the steps',{group:'Day work',hours:2,
      hint:`${catchSize} fish. Best from 5–9 and 17–21. An extra fish at Wild 4.`},()=>{
      c.give('fish',catchSize)
      c.xp('wild',2)
      c.log(`You land ${catchSize} fish. `+(run ? 'The whole shoal turns at once, like a coin tossed in the air.' : 'You have time to unpick three knots in the borrowed line.'))
    })
  }
  if (c.at === 'mine') {
    if (c.has('ore')) add('smelt','Smelt a bar of iron',{group:'Day work',hours:2,cost:{wood:1,ore:1}},()=>{
      c.give('iron')
      c.xp('craft',2)
      c.log('Under a crust of black slag lies a spongy mass of iron. You hammer it down into a single bar.')
    })
    if (c.has('iron')) add('forge','Forge two small knives',{group:'Day work',hours:2,cost:{iron:1,wood:1}},()=>{
      c.give('knife',2)
      c.xp('craft',2)
      c.log('A sheep horn from the midden supplies both handles. You test the knives on a lock of your hair.')
    })
    if (c.has('ore')) add('wash','Wash out a gem',{group:'Day work',hours:2,cost:{ore:c.rank('wild') >= 3 ? 3 : 4},
      hint:'Wild 3 saves one ore.'},()=>{
      c.give('gem')
      c.xp('wild',2)
      c.log('A long afternoon’s colour turns in the bottom of the pan. One little stone survives the hammer.')
    })
  }
}

export default {
  id:'core', title:'Brackenford', places, items,
  actions(c, add) {
    if (c.hp < c.maxHp && c.has('bread')) add('eat:bread', 'Eat bread (+4 health)', {
      group:'Essentials', hours:0, cost:{bread:1},
    }, () => {
      c.heal(4)
      c.log('You break the little loaf in two. The middle is still soft.')
    })
    if (c.hp < c.maxHp && c.has('fish')) add('eat:fish', 'Cook fish (+6 health)', {
      group:'Essentials', cost:{fish:1},
    }, () => {
      c.heal(6)
      c.log('You eat the fish off a stick, picking the hot flesh away from the bones.')
    })
    if (c.at === 'market') trade(c, add)
    work(c, add)
  },
  tests: [
    {name:'Nan buys back goods at half price', steps:['go:green','go:market','buy:wood','sell:wood'],
      check:c=>c.count('coin') === 11 && !c.has('wood')},
    {name:'Empty pockets to a working smithy',steps:['go:green','go:market','buy:gem','sell:knife','go:green','bake','spin','go:woods','wood','go:green','go:market','go:pass','go:mine','ore','smelt','forge','ore','ore','wash'],
      check:c=>c.has('knife',2) && c.has('cloth') && c.has('gem',2) && c.has('bread',4)},
  ],
}
