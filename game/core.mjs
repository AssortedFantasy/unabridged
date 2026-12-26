// Brackenford's ten public places and common stock. buy:<id>, sell:<id> at market.
// Milestones core:window (found Rue), core:home or core:post (the oak door).
// Independent trades: see core/goods.mjs for products and places. coreYard
// off market. core:work<ID>, core:calling<ID>, core:link<ID> use raw job
// IDs bake/spin/wood/herb/fish/salt/oil/ore. core:priority, core:routes.
import {places as workshops,goods as products,initWork,workScene,workChoices,workJournal,bonus,shift,panTick} from './core/work.mjs'
import {replays} from './core/replay.mjs'
import {boar,rewards,initSupper,innScene,innActions,innJournal,recognition,room,contactHint} from './core/boar.mjs'
import {title as workplace} from './core/goods.mjs'
import {postScene,postNote,moves,collect,openLetter} from './core/letters.mjs'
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
const properties={
  coin:'currency silver',bread:'food grain ration',fish:'food fish bait meat',herb:'herb medicine leaf plant',
  wood:'material wood timber fuel stick',ore:'material ore mineral iron',salt:'material salt mineral spice',
  rope:'material rope cord fiber',cloth:'material cloth textile linen fiber',oil:'oil fuel',ink:'ink dye pigment',
  iron:'material iron metal',gem:'material gem crystal jewel luxury',knife:'knife blade tool',key:'key brass'
}
for(const [id,i] of Object.entries(items)){
  i.tags=properties[id]; i.value=goods[id][2]
}
Object.assign(items.knife,{slot:'hand',traits:{blade:1}})
Object.assign(items.rope,{slot:'tool',traits:{haul:1}})
Object.assign(items.key,{slot:'charm',traits:{luck:1}})

function trade(c, add) {
  for (const [id, [name, , price]] of Object.entries(goods)) {
    if (!price) continue
    const raw = price <= 3
    add('buy:' + id, 'Buy ' + name.toLowerCase(), {
      group: raw ? 'Buy supplies' : 'Buy wares', cost: {coin:price}, hours:0,hint:contactHint(c,'buy:'+id).trim(),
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
      'Beck pays you out of the blue jar. He always bakes one loaf in the shape of a hare for his daughter Kit.'],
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
    add(id,label,{group:'Day work',hint:'Earn '+pay+'. Work for yourself at '+workplace(id)+'.'+contactHint(c,id),hours:2},()=>{
      for (const [k,v] of Object.entries(yielded)) c.give(k,v)
      c.xp(skill,2)
      c.log(line+' You take home '+pay+'.')
    })
  }
  if (c.at === 'quay') {
    const run = c.time >= 5 && c.time < 9 || c.time >= 17 && c.time < 21 || c.done('deep:river')
    const catchSize = (run ? 3 : 1) + (c.rank('wild') >= 4 ? 1 : 0)
    add('fish','Fish off the steps',{group:'Day work',hours:2,
      hint:`${catchSize} fish. ${c.done('deep:river')?'The good run now lasts all day.':'Best starts 05:00–08:00 and 17:00–20:00.'} An extra fish at Wild 4. Take a skiff at the Lower Stairs.`+contactHint(c,'fish')},()=>{
      c.give('fish',catchSize)
      c.xp('wild',2)
      c.log(`You land ${catchSize} fish. `+(run ? 'The whole shoal turns at once, like a coin tossed in the air.' : 'You have time to unpick three knots in the borrowed line.'))
    })
  }
  if (c.at === 'mine') {
    if (c.has('ore')) add('smelt','Smelt a bar of iron',{group:'Day work',hours:2,cost:{wood:1,ore:1},hint:contactHint(c,'smelt').trim()},()=>{
      c.give('iron')
      c.xp('craft',2)
      c.log('Under a crust of black slag lies a spongy mass of iron. You hammer it down into a single bar.')
    })
    if (c.has('iron')) add('forge','Forge two small knives',{group:'Day work',hours:2,cost:{iron:1,wood:1},hint:contactHint(c,'forge').trim()},()=>{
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

// Each oak grows an annual ring per hour. Store the hour of its first ring,
// backdating neighbours for extra sunlight. Nothing needs ticking while away.
const oaks = ['Bell', 'Spoon', 'Drum']
const crop = age => age < 4 ? 'shoot' : age < 9 ? 'rope' : age < 14 ? 'wood' : 'ink'
const ages = c => c.f.roots.map(h=>c.hour-h)
const door = 'Bell in ink, Spoon in rope, Drum in wood'
const ready = c => ages(c).map(crop).join() === 'ink,rope,wood'
const grove = 'Three oaks'

// Only standing trees change while you wait. Give the player a way to
// stop at the next change without choosing the cuts or solving the door.
function watchRings(c,add) {
  const now=ages(c)
  const until=Math.min(...now.map(age=>age<4?4-age:age<9?9-age:age<14?14-age:Infinity))
  if(!Number.isFinite(until))return
  const next=now.flatMap((age,i)=>crop(age)===crop(age+until)?[]:[oaks[i]+' · '+crop(age+until)])
  const warning=!c.f.end&&ready(c)?' The open door will close.':''
  add('rings:watch','Wait for the next harvest change',{
    group:grove,scheduled:true,hours:until,hint:next.join(', ')+'. Time passes everywhere.'+warning
  },()=>c.log('You watch the grain turn under your thumb. '+next.join(', ')+'.'))
}

function scene(c) {
  const f = c.f
  if (c.at === 'green') {
    if (f.end === 'home') return 'A woman in a green apron is helping the little knight nail a visor onto her saucepan. They squint the same way.'
    if (f.end === 'post') return postScene(c)
    if (f.window) return 'The little knight waits on the well curb, her saucepan in her lap.'
  }
  if (c.at !== 'woods' || !f.roots.length) return
  const rows = ages(c).map((age,i)=>oaks[i]+' '+age+' ('+crop(age)+')')
  const status = rows.join(' · ')+'. Each hour adds one ring. Cut at 4 for rope, 9 for timber or 14 for ink. Cutting resets that tree and gives both others four extra rings.'
  if (f.window) return f.told
    ? 'Rue takes the toy sword. “There are people all through these woods, from years I’ve never heard of. Pull us through with a rope and the door will go with us. Wedge it with iron and we could get letters through. I’d stay here and find the others.”'
    : 'The way to the old wood is wedged open with a saucepan. Take word of Rue to Kit on the green.'
  if (f.end) return status
  return status+(ready(c) ? ' A door stands open between the trees!' : ' The door needs '+door+'.')
}

function coppice(c,add) {
  const f = c.f
  if (c.at === 'green') {
    if (f.end === 'post') moves(c,add)
    if (!f.roots.length) add('helm','Challenge the saucepan knight',{group:'On the green',hint:'Ask about the oaks in Hartwood.'},()=>{
      f.roots = [8,12,16].map(age=>c.hour+2-age)
      c.xp('blade')
      c.log('She beats you on a point of law. Only seven-year-olds may draw steel on the green.\n\n“I’m Kit. This was my mam’s pot. On the day I was born she took her axe to the three oaks and when Dad came up with me all he found was the pot. Still boiling. On the bottom it says how to get in.”\n\nShe turns it over. Under the soot you read “Hartwood. '+door+'.”')
    })
    if (f.window && !f.told) add('tell','Tell Kit about Rue',{group:'On the green'},()=>{
      f.told = true
      c.xp('heart',2)
      c.log('You expect questions about time. Kit wants to know if her mother has freckles. She unlaces a painted wooden sword from her belt and sends it up to the wood as proof of her rank.\n\n“Tell her we need her here. Tell her Dad still can’t make soup.”')
    })
    return
  }
  if (c.at !== 'woods') return
  if (!f.roots.length) {
    add('rings','Read the marks on the oaks',{group:grove,hours:0},()=>{
      c.log('A bell, a spoon and a drum. The marks match the dents in the saucepan worn by the little knight on Brackenford Green.')
    })
    return
  }
  // The door stays open even as the trees grow past the right ages.
  if (f.window) {
    if (!f.told) {
      add('rue','Listen at the oak door',{group:grove,hours:0},()=>{
        c.log('Rue has gone to tell the woodcutters what year it is. Take her news to Kit on Brackenford Green. The door will hold.')
      })
      return
    }
    add('home','Help Rue bring the crew through',{group:grove,cost:{rope:1},hours:3,
      hint:'Everyone comes home. The door closes for good. The crew shares an extra unit of each harvest.'},()=>{
      f.end = 'home'
      f.window = false
      c.xp('heart',3)
      c.mark('home','Brought the lost woodcutters home')
      c.log('You tie a line around a tree in each wood. The men come first, carrying an injured boy on a coat. Then Rue passes you the axe and steps out. The line goes slack.\n\nKit runs full tilt into her mother’s arms. “I was going to make you a little horse,” Rue says into her hair. “What do you like now?”\n\n“Horses,” says Kit.')
    })
    add('post','Hold the door with iron',{group:grove,cost:{iron:1},hours:3,
      hint:'Rue stays to guide the lost. Letters can cross both ways. Carry a mailbag to the green for 8 coin once a day.'},()=>{
      f.end = 'post'
      f.window = false
      c.xp('lore',3)
      c.mark('post','Opened the post to the old wood')
      c.log('The iron pinches the opening down to a slit. It goes deep through the years. Rue slides a shaving from the little sword through for Kit.\n\n“Hundreds back here yet,” she says. “I’ll bring them to the river and see if the ferry’s running. Put your ear to the door. You’ve a long letter to take down.”')
    })
    return
  }
  if (!f.end && ready(c)) add('window','Open the oak door',{group:grove,hours:0},()=>{
    f.window = true
    c.mark('window','Found Kit’s mother in the old wood')
    c.xp('lore',2)
    c.log('A pot rolls between your feet and jams the door. Its twin is still on the head of a little girl a mile away.\n\n“I only came to lend a hand,” says a woman on the other side. “I’m Rue. A tree fell on a lad. Can you tell Beck I’ll be back by dinner? Baby’s due a feed.”\n\nYou tell her how old the baby is. Rue sits down. “Tell her where I am. Please.”')
  })
  if (!f.end && !ready(c)) add('hint','Ask Kit for a hint',{group:grove,hours:0},()=>{
    const [bell,spoon,drum]=ages(c)
    const delay=Math.max(14-bell,4-spoon,9-drum)
    const clue=delay>0&&spoon+delay<9&&drum+delay<14
      ? 'Hands off the axe! Just '+delay+' more hour'+(delay===1?'':'s')+'.'
      : 'Let them all get big. Cut Drum, then Spoon right away. Watch for rope on Spoon and timber on Drum. Bell wants ink.'
    c.log('Kit puts two fingers to her mouth and whistles from the other side of a log. “'+clue+' Don’t go off on an adventure!”')
  })
  if (f.end === 'post' && !f.mail && f.last !== c.day) add('collect','Collect letters from Rue',{group:grove,cost:{ink:1},hint:'Deliver to Beck on the green for 8 coin.'},()=>{
    f.mail = true
    f.last = c.day
    collect(c)
  })
  watchRings(c,add)
  ages(c).forEach((age,i)=>{
    const kind = crop(age)
    const extra=f.letters?.winner==='kit'&&kind==='rope'||f.letters?.winner==='lio'&&kind==='ink'
    const amount = (kind === 'wood' ? 4 : 1) + Number(f.end === 'home'||extra)
    add('cut:'+i,'Cut '+oaks[i],{
      group:grove, disabled:age < 4 ? 'Needs '+(4-age)+' more ring'+(age===3?'':'s') : '',
      hint:age < 4 ? 'New shoot.' : 'Take '+amount+' '+kind+'. Both neighbours gain four extra rings.',
    },()=>{
      f.roots = f.roots.map((h,j)=>i === j ? c.hour : h-4)
      c.give(kind,amount)
      c.xp(kind === 'ink' ? 'lore' : 'craft')
      c.log((kind === 'rope' ? 'The young bark peels in ribbons. You twist them together against your thigh.'
        : kind === 'wood' ? 'Every cut opens a new window of sky. The neighbouring trees shiver in the light.'
        : 'You crush the galls in a rusty cup. Slow black drops gather at the lip.')+' You get '+amount+' '+kind+'.')
    })
  })
}

const meet = ['go:green','helm','go:woods']
const find = [meet,'cut:2','cut:1','wait','wait','wait','window','go:green','tell','go:woods']
const mailRun=['collect','go:green','deliver']
const match=[find,'go:green','go:market','buy:iron','go:green','go:woods','post',mailRun]
const nextBag=['rest','rest','rest','go:woods','cut:0',mailRun]
function groveJournal(c) {
    if (c.f.mail) return 'Carry the letters from the old wood to Beck on the green.'
    if (c.f.end==='post') return postNote(c)
    if (c.f.end || !c.f.roots.length) return
    if (c.f.window) return c.f.told ? 'Return to Hartwood with rope to rescue Rue or iron to keep the post open.' : 'Tell Kit on Brackenford Green where you found her mother.'
    return 'In Hartwood, grow the three oaks to open a door. '+door+'.'
}
export default {
  id:'core', title:'Brackenford', places:{...places,...workshops,[room]:boar}, items:{...items,...products,...rewards},
  guide:{at:'green',text:'Work a shift, learn a trade, or ask the saucepan knight about three oaks in Hartwood.'},
  init:()=>({roots:[],window:false,told:false,end:'',mail:false,last:0,letters:null,supper:initSupper(),...initWork()}),
  scene:c=>[workScene(c)||scene(c),innScene(c)].filter(Boolean).join('\n'),
  journal:c=>[groveJournal(c),workJournal(c),innJournal(c)].filter(Boolean).join(' '),
  bonuses:bonus,after(c,a) {shift(c,a);recognition(c,a)},tick:panTick,
  actions(c, add) {
    if (c.hp<c.maxHp&&c.has('coreRusk')) add('eat:rusk','Eat a ship’s biscuit (+5 health)',{
      group:'Essentials',hours:0,cost:{coreRusk:1},
    },()=>{
      c.heal(5)
      c.log('You have to crack it on something hard. The crumbs are the best part.')
    })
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
    workChoices(c,add)
    innActions(c,add)
    coppice(c, add)
    if (c.at === 'green' && c.f.mail) add('deliver','Deliver the letters to Beck',{group:'Knights by post'},()=>{
      c.f.mail = false
      c.give('coin',8)
      c.xp('heart',2)
      c.log('Beck tucks the letters inside his shirt for the walk home. You earn 8 coin from the parish box.')
      openLetter(c)
    })
  },
  tests: [
    ...replays,
    {name:'Nan buys back goods at half price', steps:['go:green','go:market','buy:wood','sell:wood'],
      check:c=>c.count('coin') === 11 && !c.has('wood')},
    {name:'All stalls open',steps:['go:green',Array(13).fill('bake'),'go:market',
      Object.keys(goods).filter(id=>goods[id][2]).flatMap(id=>['buy:'+id,'sell:'+id])],
      check:c=>c.has('key') && c.has('knife') && c.count('bread')===28},
    {name:'A circuit of the commons',steps:['go:green','go:woods','go:fen','herb','go:woods','go:green','go:market','go:quay','fish','go:coast','salt','go:quay','go:market','go:pass','oil','go:ruin'],
      check:c=>c.has('fish') && c.has('herb',3) && c.has('oil',2) && c.has('salt',3)},
    {name:'Empty pockets to a working smithy',steps:['go:green','go:market','buy:gem','sell:knife','go:green','bake','spin','go:woods','wood','go:green','go:market','go:pass','go:mine','ore','smelt','forge','ore','ore','wash'],
      check:c=>c.has('knife',2) && c.has('cloth') && c.has('gem',2) && c.has('bread',4)},
    {name:'Young bark makes rope',steps:[meet,'cut:0'],check:c=>c.has('rope')},
    {name:'Catch the ring change after losing a morning',steps:[meet,'rest','cut:2','cut:1','wait','hint','rings:watch','window'],
      check:c=>c.done('core:window')&&ages(c)[1]===4&&ages(c)[2]===9},
    {name:'Rescue Rue and harvest with the crew',steps:[find,'go:green','go:market','buy:rope','go:green','go:woods','home','cut:0'],
      check:c=>c.done('core:home') && c.has('ink',4)},
    {name:'Keep the post running',steps:match,
      check:c=>c.done('core:post') && c.has('coin',14) && !c.f.mail},
    {name:'Two deputies in different years',steps:[match,'shield:2',nextBag,'shield:2',nextBag,'go:woods','cut:0'],
      check:c=>c.done('core:kit')&&!c.done('core:lio')&&c.has('rope',2)},
    {name:'A step at the well',steps:[match,'shield:1',nextBag,'shield:3',nextBag,'shield:1',nextBag,'go:woods','cut:1'],
      check:c=>c.done('core:lio')&&!c.done('core:kit')&&c.has('ink',3)},
  ],
}
