// Each of three patrons can employ one different partner for a season.
// Matching can be revised after a trial. Only the current matching confers
// mechanical effects (see works.mjs). Dinner records the first partnership.
import {towns,goods} from './works.mjs'
const patrons=[
  ['Het',0,'Het Bear ran the Lock and Pavier until her wife died. She keeps the long table laid for twenty-four. “A useful building. Very little use as a house.”'],
  ['Vi',1,'Vi sold her barbershop to a company of singers who wanted a room with twenty mirrors. They pay her in small silver. She wants somewhere to put it.'],
  ['August',3,'August Rigg is the last of nineteen people who built Furnace Row. He has the authority to spend the balance of the fund. “You have to let young people make their own mistakes.”']
]
const partners=[
  ['Crick','A school cook with a knife mark all the way up his forearm. Has a good sense of exactly how much a child will eat.'],
  ['Sol','A setter of type and a devout believer in the right to print things in letters large enough to read from the other bank.'],
  ['Renn','Painters for the stage usually come in teams. Renn carries all the colours on his back and prepares the walls by walking up them.']
]
const changed=(g)=>event=>event.newLots.includes(g)
const crossed=(i,g)=>event=>event.i===i&&event.deck.includes(g)
const proposals=[
  {
    name:'Welcome school',goods:'bread',
    aim:['Grind rye at A','Bake meal at C'],tests:[changed('flour'),changed('bread')],
    talk:'“I see what you mean,” says Crick. “If we make it a school, we have to charge. If we make it a kitchen, I can show them letters with the cutters.”',
    bonus:'All wharves buy ship bread for 12 slips.',
    after:'The first letters Crick cuts are H and E. When Het calls in late there are twenty-four small, irregular tributes to her wife on the breadboard.'
  },
  {
    name:'The long notice',goods:'paper',
    aim:['Beat flax to tow at B','Bring tow through B again','Make paper at A'],tests:[changed('tow'),crossed(1,'tow'),changed('paper')],
    talk:'Sol asks the length of the upstairs room. “You’ll never get a press up those stairs,” says Het. “No. But I can get the paper down.”',
    bonus:'Publish prices by the yard. No repeat-sale penalty.',
    after:'Every Wednesday a bell rings and a mile of news comes unrolling out of Het’s window. The edition ends with the birthdays of everybody on the cut.'
  },
  {
    name:'A winter sky',goods:'sticks',
    aim:['Grind chalk at D','Press the dust into pencils at A'],tests:[changed('dust'),changed('sticks')],
    talk:'“You can have the ceiling,” says Het. “All I ask is you do it as it was the winter we had the red snow.” Renn begins with a little hand test on the back of her wrist.',
    bonus:'Renn paints the lower channels in luminous chalk. Four extra beats every dive.',
    after:'Outside the weather is drawing in. Inside the Lock and Pavier you can see across the whole clear winter to the day the women met.'
  },
  {
    name:'The bottle chorus',goods:'beer',
    aim:['Descend A carrying at least two lots','Make small beer at D'],tests:[a=>a.i===0&&!a.rising&&a.deck.length>=2,changed('beer')],
    talk:'The choir need something to drink and something to blow across. Crick sets out the bottles by note. Vi tries the big one. All along the bank the small dogs sit up.',
    bonus:'The choir tips two extra slips when a sale empties your hold.',
    after:'In the midst of the performance Vi puts the scissors to an old customer. He holds his head perfectly still for her, mouth open, sustaining the high C.'
  },
  {
    name:'Mirror press',goods:'foil',
    aim:['Beat a bloom to iron plate at B','Carry the plate down A'],tests:[changed('foil'),crossed(0,'foil')],
    talk:'Vi stands behind Sol as he writes her first name in reverse with a soapy finger. The name is two letters long. He spends an unreasonable time over the dot.',
    bonus:'Offset presses make every mill work the first two lots.',
    after:'A row of twenty mirrors, all of them backed in fresh type. Vi shows a man the dent in the back of his head and the result of the election at the same time.'
  },
  {
    name:'Cloud room',goods:'soap',
    aim:['Burn chalk at C','Beat quicklime into soap at B'],tests:[changed('lime'),changed('soap')],
    talk:'“I want people to be able to say, honestly, I’ve been inside a cloud.” Vi shows Renn a trick with a loop of wire and some shaving soap. A sparrow catches sight of itself in a bubble.',
    bonus:'The reflecting pool powers a free descent even from an empty chamber. Turning still takes time.',
    after:'The first guests emerge from the shop shining and wet. A small boy escapes inside a bubble. The porter brings him back with a butterfly net.'
  },
  {
    name:'The breakfast line',goods:'rope',
    aim:['Make tow at B','Take it through C','Twist cable at D'],tests:[changed('tow'),crossed(2,'tow'),changed('rope')],
    talk:'August has seen dinner come down a wire from the mess room to the bottom of a mine. “Why do we wait for hungry people to come to us?” he asks.',
    bonus:'A cable crane reaches right over the hold. Pull your stern lot forward for free.',
    after:'Little red buckets of porridge run along the canal every morning. At the first two bends spoons are still free. After that you have to give back yesterday’s.'
  },
  {
    name:'Small type foundry',goods:'nails',
    aim:['Fire a bloom at C','Draw wire at D','Cut nails at A'],tests:[changed('iron'),changed('wire'),changed('nails')],
    talk:'“Nail heads,” says August. “We printed the pay chits with them before you were born. Do you know how to file a letter?” Sol takes off his shoes and sits at his feet.',
    bonus:'The foundry buys nails for 16 slips at all wharves.',
    after:'The type is very small. August has to borrow a pair of spectacles to read the dedication on the title page of the first small book.'
  },
  {
    name:'Breathing wall',goods:'lime',
    aim:['Burn chalk at C','Send quicklime down C intact','Land at Rook by D with quicklime'],tests:[changed('lime'),crossed(2,'lime'),crossed(3,'lime')],
    talk:'“Paint out the chimneys,” says August. “They make the street ugly.” Renn paints in twelve great trees. The smoke drifts out of their upper branches.',
    bonus:'The new draught turns all four tail wheels on descents, even before construction.',
    after:'August has bought a strip of waste ground on the inside bend. On Sundays you can see him watering twelve saplings with a tin dipper.'
  }
]
const pair=n=>patrons[Math.floor(n/3)][0]+' and '+partners[n%3][0]
const at=n=>patrons[Math.floor(n/3)][1]
const conflict=(x,y)=>x%3===y%3||at(x)===at(y)
const timeLimit=c=>5+Number(c.done('fleet:carousel'))+Number(c.done('fleet:tour'))
export const heading=f=>{
  const t=f.party
  return t?pair(t.n)+' · '+t.left+' crossings left · '+proposals[t.n].aim[t.stage]+'.':''
}
export function witness(c,event){
  const f=c.f,t=f.party
  if(!t)return
  const p=proposals[t.n]
  t.left--
  if(p.tests[t.stage](event)){
    t.stage++
    if(t.stage===p.aim.length){
      f.proved.push(t.n);f.party=null
      c.log(p.talk+' Sign the partnership at the long table, or try another pairing.')
      c.xp('heart',1);return
    }
  }
  if(!t.left){
    f.party=null;c.log('The visitors take the packet back. Try again from '+towns[at(t.n)]+'.')
  }else c.log(heading(f))
}
const table=f=>f.pacts.map(n=>pair(n)+' · '+proposals[n].name+' · '+proposals[n].bonus).join('\n')
const dinner=f=>f.pacts.map(n=>proposals[n].goods)
const set=f=>f.pacts.length===3&&dinner(f).every(g=>f.deck.includes(g))
export function supperScene(c){
  const f=c.f
  if(f.choice>=0){
    const n=f.choice,p=proposals[n]
    return pair(n)+' · '+p.name+'\n'+patrons[Math.floor(n/3)][2]+'\n'+partners[n%3][1]+'\n\n'+(f.proved.includes(n)?p.talk:'Start at '+towns[at(n)]+' · '+timeLimit(c)+' crossings. In order, one condition per crossing.\n'+p.aim.join(' → '))+'\n\n'+p.bonus
  }
  return 'Three people with money, three with ideas. Bring a pair aboard from their patron’s wharf. They’ll sign after a demonstration. Each can back one enterprise at a time. Reassign them freely. Fleet shows at one and three towns each add a crossing to the visitors’ stay.'+
    '\n\n'+(heading(f)||'')+'\n'+(table(f)||'No partnerships signed.')+
    (f.supper?'\nSedge’s hand turns every chamber ahead of you.':f.pacts.length===3?'\n\nAt Rook, bring the three samples together in the hold for supper. Any order · '+dinner(f).map(g=>goods[g]).join(', ')+'. Keep all three.':'')
}
export function supper(c,add){
  const f=c.f
  if(f.party)add('land','Land the visitors',{hours:0,hint:'Cancel their trip. They will board again at home.'},()=>{f.party=null;c.log('Sedge goes ashore with them to find a ride back.')})
  if(f.choice>=0){
    const n=f.choice,p=proposals[n]
    add('list','Back to the long table',{hours:0},()=>{f.choice=-1})
    if(f.proved.includes(n)){
      const on=f.pacts.includes(n),drop=f.pacts.filter(x=>conflict(n,x))
      if(!on)add('pair','Sign · '+p.name,{hours:0,hint:drop.length?'Replaces '+drop.map(x=>proposals[x].name).join(', ')+'. All demonstrations remain valid.':'Activate this enterprise.'},()=>{
        f.pacts=f.pacts.filter(x=>!conflict(n,x));f.pacts.push(n);f.choice=-1
        c.log(p.after+' '+p.bonus)
      })
      else add('unpair','Suspend this enterprise',{hours:0},()=>{
        f.pacts=f.pacts.filter(x=>x!==n);f.choice=-1;c.log('The workshop closes until the books are signed again.')
      })
    }else if(!f.party)add('visitors','Welcome '+pair(n),{hours:0,disabled:f.port!==at(n)?'Start at '+towns[at(n)]+'.':'',hint:'Only crossings count. Prepare the hold first if you like.'},()=>{
      f.party={n,left:timeLimit(c),stage:0};f.choice=-1;f.page='helm';c.log(heading(f))
    })
    return
  }
  for(const [n,p] of proposals.entries())add('plan'+n,partners[n%3][0]+' · '+p.name+(f.pacts.includes(n)?' · active':f.proved.includes(n)?' · ready':''),{hours:0,group:patrons[Math.floor(n/3)][0]+' · '+towns[at(n)],hint:p.bonus},()=>{f.choice=n})
  if(f.pacts.length===3&&!f.supper)add('feast','Host the first supper',{hours:2,disabled:f.port!==0?'Set the table in Rook.':!set(f)?'Bring all three samples aboard.':'',hint:'Keep your cargo. Earn a third hand on the lock beam.'},()=>{
    f.supper=[...f.pacts];c.mark('supper','Set a table for six new partners');c.give('canalGloves')
    c.log('The long table barely fits between the bollards. Halfway through supper a boat comes through. Every single guest gets up to work it, each yelling advice at the others. Afterwards, Sedge puts her money on the table. “My turn. I’ll pay for a hand to go ahead and get the gates ready for you.”\n\nNo more waiting to turn a lock. Water costs remain.')
  })
}
