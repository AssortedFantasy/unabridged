// A margin in different hands. Catch-up is independent of build. Apply a
// change only at the instant work is done, saving its effects with the site.
const signs={
  siege:[
    'On bare ground you still find them by the dozen. Little crescents of iron where a horse tore free of its shoes. A heavy cut should fetch up metal here.',
    'Trees take the marks of shot into the heartwood. That bulge in the trunk would turn a saw. You could take iron by the cartload.',
    'You remember dragging iron up out of the ditches with your belt looped through the eyelets. A cut deep enough to bring up roots would reach it now.'],
  chart:[
    'You used to draw deserts with the blunt end of a small stick. A square yard here would take a pen finer than a hair. A study could fix the exact shelter of a plant.',
    'On paper the trees would run together into a stain. Among them every little thing finds its own shelter. Study one to learn its hiding places in bad weather.',
    'You see the contour of the bank repeated on the surface of the water, in reverse and a few inches to the left. A study would show where to look when the weather turns.'],
  court:[
    'A low note like the edge of a wet glass. A hundred little bodies hanging in the air, waiting for your hand to open a flower.',
    'Only a singer would notice the part that falls out of the chord when you move into the shade. Take flowers by hand to call the bees back.',
    'There is enough resonance in these hollows to shake the fluff off a flower. The bees know what it means. You could do it with one hand.'],
  field:[
    'Just below the root crown there is a joint that will bend without breaking. Even here, even after everything, a light hand can take crops without thinning the stand.',
    'The blackberry flower you used to suck when even the last beans were gone. If you work with your fingers the rest of the fruit will keep coming.',
    'You recognise the man with his face in the water. For a season you could have counted his ribs from the other bank. Take the grain by hand and it will keep coming.'],
  cell:[
    'A black twig pushed into the ground, head down. The old sign for a place where you can leave a packet and be sure of the carrier. One sale will get through before they change the mark.',
    'One tree with a date in the bark. Your office used to pay a man to change that date once a year. There will be a little money tucked away here for a first delivery.',
    'A knot in the rope under every third plank. Nobody ever wants a first delivery put through the books by daylight down here.'],
  mill:[
    'The clay at the bottom of the furrow has come away in one piece. A few long slivers of wood would set the water running straight again.',
    'Here and there a charred stump with an iron staple still in it. Fetch out wood or resin and you could get the old waterworks going again.',
    'A sloping line of stakes below water. You used to walk out on things like that. You could bring water up to the margin with a handful of shavings.']
}
export function sense(c,z,s){
  if(c.at==='fell'&&c.done('pack:empty'))return 'There is a great growth of grass at the top of the cliff. It would be sweet now if anything came to eat it. There is no wool left. The ravens have had a second brood.'
  if(c.at==='plotYard'&&c.done('plot:stay'))return 'A sudden waist-deep depression close to the pear tree where you used to stand on tiptoe. The dark liquid in the bottom moves in time with Saturday’s heart. Worms have come up in thousands.'
  if(c.at==='orchard'&&c.done('colony:swarm'))return 'An ant will eat an egg. An ant will eat a bird if you hold it still for her. Between fallen apples you see the shining lines of black backs. The slow insects are all gone.'
  if(c.at==='orchard'&&c.done('colony:sisters'))return 'The two women sit up in the branches with their bare heels pressed together. Wherever the shadow falls the apples gleam. Every last one is clean.'
  if(c.at==='pass'&&c.done('pack:empty'))return 'A man with one arm leads the ponies down the hill away from you. The wool has already been picked out of the thorns along the road.'
  if(s.broken)return 'The barrow tracks run straight out into open water. Someone has stuck a blackthorn wand in the mud where the driver went over. You can gather on foot.'
  if(s.warrant)return 'The men with the split sticks are still here. You can hear their figures called aloud over the sound of the cutting. Nobody is allowed to work on foot.'
  if(s.history&&c.fame>=8&&!s.offer)return 'Somebody has put up a notice. CARTS WANTED. The name underneath is yours. You could endorse the lease in the earthworks book.'
  if(!s.history&&signs[c.past])return signs[c.past][s.water>=3?2:s.cover>=2?1:0]
  return z.note
}
export function missing(c,d){
  if(d.id==='Wool'&&c.at==='fell'&&c.done('pack:empty'))return 'No sheep left in Houndfell. Try the Green.'
}
export function count(c,s,d,cut,n,amount){
  const k=c.at,g=d.group
  if(k==='fell'&&c.done('pack:empty')&&d.id==='Raven')n+=3
  if(k==='orchard'&&g==='animal'&&c.done('colony:swarm'))n=1
  if(k==='orchard'&&g==='hedge'&&c.done('colony:sisters'))n+=2
  if(k==='plotYard'&&d.id==='Baitworm'&&c.done('plot:stay'))n+=4
  if(cut&&s.warrant)n+=4
  if(c.job==='salt'&&s.water>=3&&cut)n+=2
  if(c.job==='bear'&&!cut&&g==='hedge')n+=2
  if(c.job==='edge'&&g==='animal'&&cut)n+=3
  if(c.job==='join'&&g==='woody'&&amount>=4)n+=1
  if(c.job==='hand'&&d.tags.includes('medicine'))n+=2
  if(c.job==='glass'&&g==='shade')n+=1
  if(c.job==='palm'&&['market','green','quay','court','free'].includes(k)&&!cut)n+=1
  return n
}
export function effort(c,s,d,cut,hours){
  if(cut&&s.warrant)hours--
  if(c.job==='ford'&&s.water>=3)hours--
  if(c.job==='clock'&&hours>2)hours--
  if(c.job==='wolf'&&cut&&s.cover<2)hours--
  return Math.max(1,hours)
}
export function costOf(c,d,cut){
  if(cut)return 4
  if(c.past==='field'&&['field','hedge'].includes(d.group))return 0
  if(c.job==='field'&&d.tags.includes('food'))return 0
  return 1
}
export function annotate(c,s,d,cut,study){
  if(study&&c.past==='chart')return 'Map a refuge against bad weather here.'
  if(study)return ''
  if(c.past==='siege'&&cut&&!s.slag)return 'Recover two iron.'
  if(c.past==='cell'&&!s.paid)return 'Cash the hidden receipt.'
  if(c.past==='mill'&&!s.work.leat&&['woody','sap'].includes(d.group))return 'Turn on irrigation.'
  if(c.past==='court'&&!cut&&d.group==='blooms')return 'Call pollinators.'
  if(!costOf(c,d,cut))return 'Leaves reserves intact.'
  return ''
}
export function imprint(c,s,d,cut,study){
  if(study){
    if(c.past==='chart'){
      s.refuges??={}
      s.refuges[d.id]=true
      c.log('You make a second smaller drawing of the place, with the points of the compass reversed. Now you can find '+d.name+' here in the lee of any storm.')
    }
    if(c.job==='oracle'&&d.group==='animal')c.give('ink')
    if(c.job==='oath')c.xp('heart')
    return
  }
  if(c.past==='siege'&&cut&&!s.slag){
    s.slag=true;c.give('iron',2)
    c.log('The barrow tips. Two heavy brown fists of metal and the little round buckle that used to go below an ear. You have to go and sit down for a bit.')
  }
  if(c.past==='cell'&&!s.paid){
    s.paid=true;const n=(c.hour%24<6||c.hour%24>=18)?9:4
    c.give('coin',n)
    c.log('A receipt made out to the bearer. You know the hand. That man has been dead for ten years. You get '+n+' coin for the first load from here.')
  }
  if(c.past==='mill'&&!s.work.leat&&['woody','sap'].includes(d.group)){
    s.work.leat=true
    c.log('The old way. Chock, lever, pack the underside with clay. A mouse comes bursting out of the channel ahead of the first rush of water. The feeder runs again.')
  }
  if(c.past==='court'&&!cut&&d.group==='blooms'){
    if(s.brood&&['bee','mason'].includes(s.brood.type)){
      s.brood.stock=Math.min(6,s.brood.stock+2)
      c.log('An open interval. You can feel them coming in through the bones of your head. Two measures towards the next box.')
    }else{
      c.give('floraPollen')
      c.log('The first returning bee lands on the wet inside of your lip. When you open your mouth again she leaves her load behind.')
    }
  }
  if(c.job==='waste'&&cut)s.soil=Math.min(8,s.soil+1)
  if(c.job==='ward'&&cut)s.damage=Math.min(1,s.damage)
  if(s.warrant)c.give('coin',3)
}
export function lease(c,add,s,save){
  if(s.offer||c.fame<8||!s.history)return
  add('lease','Sign the margin over to the carters',{group:'Carts wanted',hours:2,
    hint:'Permanent here. Lose hand gathering. Cart loads gain four units and three coin and take one hour less. Studies and stands stay yours.'},()=>{
    s.offer=true;s.warrant=true;save(c,s)
    c.mark('lease','Signed away the right to work a margin on foot')
    c.log('The auctioneer asks for quiet and reads your name into his trumpet. By the time you have finished signing they have pulled down the little gate. The first wagon goes straight across the path.')
  })
  add('refuse','Keep the right of foot',{group:'Carts wanted',hint:'Permanent here. Gain a shelter hedge and keep both methods.'},()=>{
    s.offer=true;s.work.hedge=true;save(c,s)
    c.log('You have the man’s boards pulled up and throw them into the ditch with a load of brush. A little earth and three stout whips of thorn to hold it together.')
  })
}
