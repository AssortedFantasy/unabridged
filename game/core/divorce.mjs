import {appearance,nickname} from './street.mjs'

// Tessa Pike (36) and Dar Borr (41) want different futures. The public
// business is never conditional on a private invitation. Who hears which
// story changes the cost of the divorce and who will pay for the next feast.
const pikes=[
  {name:'Tessa',figure:'a woman with forearms like the tiller of a barge and a new gold tooth',
    matter:'“I own a dozen fiddles, a fine bed and two barrels of brandy. From the day we married, if a governor wants a tune for his ball he sends the order to Dar. Dar can barely fart in time. Put my name on the bills or I’ll never earn a penny of my own.”'},
  {name:'Dar',figure:'a man in his forties with a bunch of purple grapes tattooed across a bald head',
    matter:'“I like the bed and the fiddles. I want a house in which I can throw a party every night without having to pay a bandmaster a penny per foot tapping on the premises. Every time she plays a note we owe her father more money. But I do like the fiddles.”'},
]
const doors=['green','market','quay']
const where=['Brackenford Green','Cloth Market','Orr Ferry']
const hosts=['The wedding cook','The merchant','The boatman']
const knocks=[
  'Beck turns the joint with a huge iron fork. You can smell it in the open air three streets away. “Their wedding dinner cost me a side of beef. The marriage ends where it started. That means a second side. Who pays?”',
  'Nan takes down two contracts, one wrapped in red silk and one in yellow. “I’ve had a very good run lending on the security of the same bed to both parties. Give me one good reason to tear either of these up.”',
  'The boatman who carried them across on their wedding night remembers a hard job holding the boat steady. “I’d do it all again for the pleasure of hearing that woman play. What’ll she give us if I sign?”',
]
const reason=[
  [['court','field'],['house','oath','hand'],'Set the feast on two long tables','You put down one knife to mark the head of each table. Beck looks at them for a little while. “Two separate suppers. That’s two booking fees.” He goes through the door so fast the joint rolls off the spit.'],
  [['cell','mill'],['palm','barter','folio'],'Find the same bed on both bills','The castor on the left foot is down as broken in both inventories. Nan asks who taught you to read her writing. You wait. She puts both contracts under a pair of long shears and bears down on them with her whole body.'],
  [['chart','siege'],['ford','wolf','salt'],'Reckon up the passage money','You put a finger on each jetty in turn. “A dance here. A second on the other bank. One ticket admits you to both. How many crossings will you sell?” The boatman misses a landing thinking about it.'],
]
export const lovers=[
  ['Tessa','She takes a swig of water from the jug and runs the back of her wrist across her mouth. “I fancy you something shocking. Is that going to be a nuisance? Because I have the best room in the house upstairs and I’d rather make a night of it.”',
    'You kiss her on the landing. The tooth is cold against your lip. She says yes again before you can get the key to go into the lock. Between laughter and the enormous racket downstairs you barely hear the door shut.\n\nAt breakfast she wants four eggs fried in butter and your honest opinion of her last public performance.'],
  ['Dar','He pulls you out of the crush by the stove. “I have been trying to get your attention for half an hour. Would you like to go upstairs with me? I can put it in writing if you want. I have never in my life had so much paper.”',
    'He puts his mouth against your ear and tells you a very long story about the first time he saw you. It gets shorter and less coherent every time you kiss him. You take his hand and the two of you go upstairs.\n\nHalf the house hears the bed go through the floor at dawn. Dar puts his head out of the door and takes full credit.'],
]
function beginParty(c) {
  const f=c.f.supper
  f.process={marks:[null,null,null],reading:-1,brag:false,toast:''}
  c.log('You meet '+pikes[0].figure+' and '+pikes[1].figure+'. They have been married for sixteen years. They want to get divorced before dinner, have a dance, and perhaps go to bed together afterwards.\n\nTessa · '+pikes[0].matter+'\n\nDar · '+pikes[1].matter+'\n\nTwo of their original witnesses must give back the kiss each gave the couple at the wedding. It is a figure of speech. A dab of red ink on the paper will do.')
}
const count=p=>p.marks.filter(Boolean).length
export function ceremonyScene(c) {
  const f=c.f.supper,p=f.process
  if (!p) return 'The people at the circular table are passing a great wooden hammer from hand to hand. A woman keeps saying, “Mind where you put that, I shall want it for my husband.”'
  if (f.won) return 'The first divorce dance of the season is still going on under the old wedding arch. '+(f.bed==='stage'?'Tessa has set up her own booking desk right on the dance floor.':'The best bed in the house is now a public attraction. Dar takes bookings for the afternoon.')
  return 'Gather two wedding marks and return here. A third pays a bonus.\n'+p.marks.map((m,i)=>where[i]+' · '+(m||hosts[i]+' still to see')).join('\n')+(p.brag?'\nWord has got round. No more bluffing.':'')
}
function worthy(c,i) {
  return reason[i][0].includes(c.past)||reason[i][1].includes(c.job)
}
function lie(c,i) {
  const look=appearance(c)
  if (c.fame>=30||c.f.supper.process.brag) return false
  return i===0?['fine','rich'].includes(look)||c.trait('speech')>=2:
    i===1?['quiet','hand'].includes(look)||c.count('coin')>=35:
    look==='hard'||c.trait('sail')>0||c.rank('guile')>=3
}
function sign(c,i,mark,line) {
  const p=c.f.supper.process
  p.marks[i]=mark
  p.reading=-1
  c.xp('heart',2)
  c.log(line+' '+count(p)+' marks.'+(count(p)>=2?' Bring them back to the Red Boar when you’re ready.':''))
}
export function witnessScene(c) {
  const p=c.f.supper.process,i=doors.indexOf(c.at)
  if (p&&!c.f.supper.won&&i>=0&&p.reading===i&&!p.marks[i]) return knocks[i]
}
export function streetParty(c,add) {
  const f=c.f.supper,p=f.process,i=doors.indexOf(c.at),group='The divorce'
  if (i<0||!p||p.marks[i]||f.won) return
  if (p.reading!==i) {
    add('boar:ask','Call on '+hosts[i].toLowerCase(),{group,hours:0,hint:'Recover a wedding mark for Tessa and Dar.'},()=>{
      p.reading=i
      c.log(knocks[i])
    })
    return
  }
  if (worthy(c,i)) add('boar:know',reason[i][2],{group,hours:0,hint:'You know this business. No charge.'},()=>sign(c,i,'favour',reason[i][3]))
  const bluff=['Say the duke is coming to supper','Claim the bed for an official inventory','Say you’re the new harbour officer'][i]
  if (!p.brag) add('boar:bluff',bluff,{group,hint:lie(c,i)?'They’ll believe you. Your description will go round town afterwards.':'You look wrong for the part. They’ll warn the other witnesses.'},()=>{
    const passes=lie(c,i)
    p.brag=true
    if (passes) {
      sign(c,i,'bluff','“If you’ll just give me a moment.” The red mark hits the page with a smack like the kiss it represents. You get well out of sight before anyone can ask for your credentials.')
      c.xp('guile',2)
    } else c.log('“Everybody knows you, '+nickname(c)+'. You’re going to have to find a different face to put that story on.” They send a boy running to warn the others.')
  })
  add('boar:pay','Settle the matter in silver',{group,cost:{coin:i+2},hours:0,hint:'Secure the mark at once.'},()=>{
    sign(c,i,'paid in full','Four fingers as red as a slap come up off the paper. “My compliments to the newly unmarried.”')
  })
  add('boar:labour',['Turn the spit through dinner','Haul out the bed for inspection','Take an oar for the crossing'][i],{group,hours:3,hint:'Earn the mark by working for it.'},()=>{
    sign(c,i,'labour',[
      'You get a savoury stripe of fat across the front of your clothes and the best bit of the joint in a fold of hot bread.',
      'A very large bed for two people, you remark. Nan makes a noise like a horse snorting and has to sit down on it.',
      'At the end of the trip your arms feel about a foot longer. You make a very good job of waving to the happy couple.',
    ][i])
    if (i===0) c.give('bread')
  })
}
export function ceremony(c,add,win) {
  const f=c.f.supper,p=f.process,group='The untying'
  if (!p) {
    add('boar:meet','Hear the couple out',{group,hours:0},()=>beginParty(c))
    return
  }
  if (f.won) {
    privateParty(c,add)
    return
  }
  if (count(p)<2) {
    add('boar:positions','Review the terms',{group,hours:0},()=>c.log('Tessa · '+pikes[0].matter+'\n\nDar · '+pikes[1].matter+'\n\nThe cook on the green, Nan at the market and the boatman at Orr Ferry were all at the wedding. Bring back any two marks.'))
    return
  }
  if (!p.toast) add('boar:toast','Propose the divorce toast',{group,hours:0,
    input:{label:'What should we drink to?',initial:'Two sets of keys',limit:60},hint:'The last decision will be who keeps the bed.'},answer=>{
    p.toast=answer||'Two sets of keys'
    c.log('“'+p.toast+'!” Everybody drinks. Dar swallows so fast he has to bend double. Tessa bangs him on the back with a flat hand. “Last time I have to do that for legal reasons.”')
  })
  else for (const [id,label,hint,story] of [
    ['stage','Put the bed on the stage','Tessa books the band. Her singers can draw customers at the White Apron.',
      'You stand the bed on end and take a hammer to the brass trim. Tessa nails her name up in the empty space. “First engagement,” she says, “a divorce party. About two hundred people. I intend to be very expensive.”'],
    ['rooms','Rent the bed by the hour','Dar opens a lodging house. His contacts can fill rooms at the White Apron.',
      'Dar slings the hammer through a loop on his belt and takes the headboard. Four volunteers carry the rest. Before the bed is halfway up the stairs Dar has rented it out to a velvet merchant and an insurance man for the remainder of the afternoon.'],
  ]) add('boar:'+id,label,{group,hours:2,hint:hint+' This settles the property for good.'},()=>{
    f.bed=id
    c.log(story+'\n\nThe two take hold of opposite ends of the marriage paper and pull. The sound of it tearing starts a dance that shakes every candlestick off the mantelpiece. “'+p.toast+'!”')
    if (count(p)===3) {
      c.give('coin',12)
      c.log('All three witnesses have put in for your fee. Twelve extra silver pennies.')
    }
    win(c)
  })
}
function privateParty(c,add) {
  const f=c.f.supper,group='After the dance'
  if (f.night==='friends') return
  if (f.night) {
    const [name,,story]=lovers[f.night==='Tessa'?0:1]
    add('boar:stay','Spend the night with '+name,{group,hours:8,hint:'An intimate night between consenting adults. Recover all health. You can decline instead.'},()=>{
      f.date=name
      f.night='friends'
      c.heal(c.maxHp)
      c.mark('night','Made a night of the divorce with '+name)
      c.log(story)
    })
    add('boar:no','Keep it to a dance',{group,hours:0},()=>{
      f.night='friends'
      c.log('“Fair enough. Left foot first, then. If you let go when the drum stops we’re both going through that window.”')
    })
    return
  }
  for (const [i,[name,ask]] of lovers.entries()) add('boar:dance'+i,'Flirt with '+name,{group,hours:0,hint:'A private invitation. You can turn it down.'},()=>{
    f.night=name
    c.log((c.done('village:married')?'“Don’t make anybody a fool on my account,” '+name+' says. “You know who you have promises to.” ':'')+ask)
  })
  add('boar:friends','Bring both of them onto the floor',{group,hint:'Stay friends and finish the party with a dance.'},()=>{
    f.night='friends'
    c.log('You put Dar on your right and Tessa on your left and go the length of the room like a ship with its sails out. Someone thinks to open the doors at the far end. All three of you dance clear across the yard and into the street.')
  })
}
