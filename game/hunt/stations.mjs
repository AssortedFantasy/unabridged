// A stop has a physical job, a resident and two land uses. No universal
// good-use score. A hedge gives cover to breeding birds and blocks a road.
// A quiet ground protects the herd, but a market pays to keep the watch fed.

import {available} from './field.mjs'
import {cap,neighbours} from './bands.mjs'



export const stations={}
function stop(id,person,land,ask,offer,use,costTag,yes,other,second,no){
  stations[id]={id,person,land,ask,offer,use,costTag,yes,other,second,no}
}
stop('pass','Sidra, drover',
  'Snow water runs down the road in the slots left by winter sledges. The cows drink on the move. Several have a narrow white strip of bare hair on either side of the neck.',
  'Sidra blocks the road with her saddle. “The landlord calls them wild when a cow goes through the barley. Calls them his when we put a price on a hide. I want to know who is going to pay for the barley.”',
  'Raise a toll yard','market','wood',
  'The first penny over the rail is a very small one, rubbed almost smooth. By dark there is a bag of them and Sidra has let the barley men come in and count.',
  'Open the old drift','lane',
  'The drift below the road is wide enough for twelve animals abreast. The barley men go down with a mattock to pile the spoil along their side.')
stop('high','Lem and his brothers',
  'A little green shelf below the snow. Dried dung keeps the shape of the grass in its underside. Half the holes in the bank are facing south.',
  'The brothers have been cutting turf for the sleeping huts. A shag of roots like a bed of nerves hangs off the cut. Lem says they can move the cut downhill if someone will show them how to keep the roofs on.',
  'Tie down the roofs','cover','cord',
  'The wind goes into the turf and comes out with a small whistle. Lem puts a hand down on the new seam. Nothing moves under it.',
  'Keep a strip for the huts','market',
  'They take every other strip and put a little aside to fill the deep cuts near the lip. You can buy a dry bed here now for the price of a handful of turf.')
stop('frost','Shenn at the beacon',
  'A terrace of wind-scoured rock and short grey plants. A foot below the surface of the snow there is another surface, a hard blue lid laid down in a midwinter thaw.',
  'A storm has stripped the lamp house to its rafters. The last light the cows followed here was a pot of burning fat that a child carried out into the drift.',
  'Glaze the beacon again','watch','crystal',
  'Shenn sets a white shard in the shutter. The beam comes down to the level of a cow’s eyes. Miles away a small company of heads turns together.',
  'Mark a low snow road','lane',
  'You pile dark rock on dark rock, close enough for the next man to make out the line with a face full of snow.')
stop('red','Caro, charcoal burner',
  'Smoke goes straight up out of a stand of silver birch. The long tongue of a cow is curled round the black tip of a willow shoot. Bright grass comes in behind the burn.',
  'The fire line is old and very wide. “My mother says keep it open. My father says the soil is blowing away. One of them has to sleep beside me through the burn month.”',
  'Stake the loose soil','cover','stick',
  'The birch twigs go in slantwise. In the first wind a finger of black soil piles up behind each. Caro makes a line on the wall at the height of the old bank.',
  'Keep an open firebreak','lane',
  'Caro brings a team of mules. The sound of bells and the smell of warm leather follow you all along the black border.')
stop('sky','Hett, rope tender',
  'A strip of moss on a beam of stone. Birds rise from it one by one and settle on the backs of the oxen like people stepping onto a ferry.',
  'One end of the old swaying bridge has pulled away from its staple. The foot traffic can cross by the high stair. A heavy animal has no other way to the fell.',
  'Hang a second rail','lane','rope',
  'The lead cow walks out to the join, backs off and comes again. This time all four feet leave the stone. Hett holds the loose end in both hands until the last hoof is down.',
  'Buy a nest ledge','cover',
  'Hett lets the old end fall against the cliff. Long streamers of grass hang in the strands by evening. The birds take the west face.')
stop('fell','Old Mouse, waller',
  'The moving hills are at their closest here. Two old boundary walls run elbow to elbow for a mile. In the middle a handful of white hairs trembles in a crack.',
  'Old Mouse has made his wage filling the holes the cows knock in the walls. He has been asked to set every third stone upright and make the wall too high to jump.',
  'Build a low step through','lane','stone',
  'The step works on both sides of the moving boundary. The land can slide a good twenty feet before he will have to move the crossing.',
  'Keep a lambing paddock','hedge',
  'He sets the last stone on edge. The black dogs retire into the enclosure with their sheep. A cow on the far side trots all the way to the gate.')
stop('woods','Wren, foster mother',
  'Under the first oaks a line of bark has gone pale with rubbing. The biggest tree has been worked smooth as a doorpost on both sides.',
  'Wren carries a short length of red blanket inside her shirt. It belonged to a calf she reared. She wants a place to wait where she can bring it out when the herd comes through.',
  'Make a quiet screen','watch','cloth',
  'A dark nose comes through the screen and rests on her shoulder. She closes her eyes. The cow breathes once into her ear and follows the others.',
  'Leave the grove alone','cover',
  'She puts the blanket in the fork of the tree and goes home. You find it in strips all over the grove later, worked into the nests of small birds.')
stop('green','Anst, hay reeve',
  'Ropes have been tied from house to house at the height of a grown man’s hip. The low stone lip of the well is newly scarred by the tips of horns.',
  '“The whole green used to go for hay. Then we wanted a place to play.” Anst turns up a strip of turf with his stick. The roots are white and wet. “It would still go for hay.”',
  'Keep a hay strip','hay','grain',
  'Children run a line with stones and bits of thread. You agree that a ball landing in the hay may be picked up but not kicked out.',
  'Hold the drovers’ fair','market',
  'The booths go up above the well. Anst makes the men put their stakes on boards and wear the grass down evenly.')
stop('market','Netta Crow, carter',
  'The smell of cloth left damp in a wagon. Behind the row of poles a thin hedge separates the booths from what used to be a pasture for strangers’ horses.',
  'A calf came through the awnings yesterday and took the goods of seven households with it. Netta wants a night pen, the linen buyers want another day of trading.',
  'Make a night pen','hedge','wood',
  'Late that evening you can hear a calf testing the strength of the poles. Its mother stands on the other side, licking the dust off the little ears.',
  'Move trading to the alley','market',
  'A narrow bazaar winds along the back of the houses. The cloth is out of reach now except for one long red bolt Netta hangs out to mark the turn.')
stop('quay','Dale, swimming master',
  'The wake of the ferry goes under the bank and comes back brown. Seven yards upriver an old pair of oak piles leans out at an angle.',
  'A plan was drawn up last year to take the piles out. The boats would lie better. Dale says it would take one good flood to eat the whole bank away.',
  'Weave a willow apron','cover','fiber',
  'You weave a great loose mat between the piles. Sand comes in through the lower part. A little cloud of fry holds quite still in the lee.',
  'Cut steps for swimmers','lane',
  'Dale takes the first step down. “Another inch off this one.” When he is satisfied he leads a cow in and turns her about in the stream.')
stop('free','Joss, cold-store porter',
  'The city has grown down to the bank on both sides. Behind the ice houses a little curving lane follows the contour of a hill no one can see any more.',
  'The drovers can pay for the passage by leaving a leg of meat at the ice house. Joss will take a written guarantee if there is a company behind it.',
  'Make a common bond','lane','ink',
  'Joss signs at the bottom and then up the side with the names of all the porters who already take the turn without pay.',
  'Lease the old weigh house','market',
  'A whole side of beef swings on the scale like the pendulum of a clock. There will be a man here all night to mind it.')
stop('coast','Two Sisters, net maker',
  'A slope of loose stones worn flat in an hourglass shape by the spring crossings. The marks in the centre are at the bottom of a shallow stream of moving shingle.',
  'Two Sisters is one person. “I’ve been paid twice all my life. Once for the nets. Once to mend what the cows have done to them.” She offers to give up one wage if she can keep her name.',
  'Hang the nets clear','lane','cord',
  'A bright green procession of nets moves up the beach. She marks her new shed with two large hands, one pointing each way.',
  'Repair a fish trap','market',
  'The new basket fits tightly between two rocks. In the morning there is a little crowd to buy what was carried over the bar in the night.')
stop('rim','Tor, boatwright',
  'The shells here have been stepped on so often that the ground resembles a white tiled floor. Oxen with black feet cross it very slowly.',
  'Tor wants to grease the hulls up on land. A party of mothers has come down to keep the patch for drying winter fish. Neither claims the rocky strip in the middle.',
  'Oil the cradle rollers','market','oil',
  'The hulls slide up with a noise like an animal settling to sleep. Tor leaves the best track open for the night crossing.',
  'Leave a band of salt grass','cover',
  'A little fenced island in a sea of feet. By the second crossing the seed heads are thick enough to collect in the fold of a coat.')
stop('jade','Preen, channel pilot',
  'The side channels divide like the veins of a hand. On each little island a black mass of insects rises as the first pair of feet comes down.',
  'Preen would rather take the old channel out of service. “It fills with trees every season. Ask any of the women who cuts it. Ask how many hours she sleeps.”',
  'Pay for a season of cutting','lane','metal',
  'You buy the women their own tools and a share of the traffic. At the first corner you find a little niche in the bank where they kept a kettle.',
  'Protect the young trees','cover',
  'The women take their kettle to a new landing upstream. In the old channel the mud gets deep enough to hold a knee print for days.')
stop('sun','Han, keeper of the last well',
  'A hundred red birds come and go above the trough. One old cow pushes at the boards with her forehead. The damp patch at the foot of the wall is dark with flies.',
  'The well serves six camps. The camps have sent six lengths of chain to draw the water with. Nobody thought to send a bucket.',
  'Rivet a public bucket','hay','metal',
  'Han tests the handle with both hands. “This is the seventh share. We keep it for the ones who can’t draw for themselves.”',
  'Buy shade at the trough','watch',
  'A long wing of woven straw goes up over the water. Half the birds change course in the air and come down to inspect it.')
stop('ruin','Vail, keeper of names',
  'An old red seam runs through the masonry. The roots of a tree have followed the seam up into the air, then turned back in search of water.',
  'A company of soldiers once drove their beef cattle through a gate here. The road is still there under the nettles. Vail is paid for every letter she can recover from the stones.',
  'Take a wet copy','watch','pigment',
  'Under the names in square capitals is a row of plain marks. A fork. Two strokes and a bar. The notch made on the right ear of a calf.',
  'Clear the cattle gate','lane',
  'The old hinges are good. A boy takes a run and swings out over the nettles, singing a very rude verse about the regiment.')
stop('glass','Beren, salt mason',
  'Rock pools shine in the grass. Some are water. Some are thin places in the world through which you can see the soles of the children walking in the sky.',
  'An old salt shelf lies under the road. Beren has a grant to quarry it. Every night a file of cows comes up to lick the wall.',
  'Keep the licking face open','hay','salt',
  'You buy back the end of the cutting. The rough tongues go to work on the pick marks. Slowly, very slowly, the rock takes a polish.',
  'Work the cutting','market',
  'Beren sets two benches in the shade. The cutters sell off a bag of sweepings at the end of the day and go home with cash in their boots.')
stop('orchard','Minta, tree surgeon',
  'Ripe fruit lies in snow under a tree still in flower on one side. The cows nose through the snow for fallen apples and leave the grass alone.',
  '“Every pip through a belly makes me a journey,” says Minta. “Some of my best trees are twenty miles away. On land I have to ask leave to enter.”',
  'Plant a common nursery','cover','seed',
  'Minta plants the crooked seedlings first. “Give them space. Someone in this row is going to have a branch low enough for a child.”',
  'Keep a grafting ground','hedge',
  'She paints a white line round the grafts and hangs her knife by the gate. Anybody can go in as long as the cows stay out.')
stop('vine','Mother Nette, vintner',
  'The lanes run in long diagonals across the slopes. When the herd goes through a vineyard the animals follow the rows until they see daylight between the vines.',
  'Two young families took up land on the common and planted it the same day. There is one row between them that neither owns. They each want it fenced on the other side.',
  'Agree a shared drove road','lane','ink',
  'Mother Nette reads the little agreement aloud in three languages. A man who thinks he heard it differently the first time makes her do it again.',
  'Plant a wind hedge','hedge',
  'The children from both houses put slips in the wet earth. Each child is to have a share of the berries from both sides.')
stop('steppe','Pav, keeper of the count',
  'At first the grass looks quite still. Then you notice a faint line going through it and another line a mile beyond. Every one of those lines is a company of animals on the move.',
  'An entire generation of young cattle has to learn the way home. Pav can send riders to keep the families together or offer a strip of the best grass to anyone bringing a cow through.',
  'Pay for outriders','watch','fiber',
  'The riders go behind, as far back as they can get and still see the slowest animal. “We’re learning the road too,” says Pav.',
  'Divide the first grass','hay',
  'You make the first cut across the wind. The grass lies in long dark waves. By evening half the families have moved to the new line.')

export const benefits={
  watch:'A watch lowers danger by 1. Quiet approaches and a field hand in flood time.',
  cover:'Restore cover. Reduce scars and danger, support nesting birds.',
  market:'A chandler pays 2 coin on every departure but the yard makes noise.',
  hay:'Store two extra feed for each passing band.',
  lane:'A permanent open lane. Draw herds, keep calves together, make the next passage safer.',
  hedge:'Keep out wolves and increase nesting cover. Fences can divide a herd and divert traffic.'
}
const category={market:'camp',hay:'camp',cover:'field',watch:'field',lane:'road',hedge:'road'}
export function voice(p,k,n=1){p.votes[k]=(p.votes[k]||0)+n}
export function host(p,q){
  const t=stations[q.id]
  if(q.id!=='sky'||p.flood?.status.Hett!=='lost')return t
  return {...t,person:'Nell, Hett’s sister',
    ask:'Nell wears her brother’s old cap, the brim still stiff with river mud. '+t.ask,
    yes:t.yes.replace('Hett','Nell'),no:t.no.replace('Hett','Nell')}
}
export function neighbourScene(c,p,q){
  const t=host(p,q),aid=neighbours(c,q.id)[0]
  return t.person+'. '+t.ask+'\n\n'+(q.accord?(q.accord===t.use?t.yes:t.no)+' '+benefits[q.accord]:'Agree one permanent use. '+t.costTag+' supplies can support the first proposal. Pay wages for the second.')+
    (aid?'\n\n'+aid+' helps shape this crossing.':'')
}
function commit(c,p,q,type,text){
  q.accord=type;p.pacts.push(q.id);voice(p,category[type]);c.xp('heart',2);c.give('huntRound')
  if(type==='hedge'){q.fence=true;q.wolves=cap(q.wolves-2,4);q.birds=cap(q.birds+1,4)}
  if(type==='cover'){q.habitat=true;q.scars=cap(q.scars-2,5)}
  if(type==='market')q.noise++
  if(type==='lane')q.fence=false
  c.log(text+' '+benefits[type]+' The household cuts you a tally.')
  if(p.pacts.length===6)c.mark('gates','Agreed six local uses for the white road')
  if(p.pacts.length===20){c.mark('charter','Brought all twenty households to the common table');c.give('huntCharter')}
}
export function neighbour(c,add,p,q){
  const t=host(p,q)
  if(!q.accord){
    const skill=c.rank('craft')+Math.floor(c.rank('lore')/2)
    const discount=Math.min(4,Math.floor((c.rank('heart')+c.trait('speech'))/2))
    const candidates=available(c,t.costTag).slice(0,5)
    for(const k of candidates)add('agree'+k,t.offer+' · '+c.item(k).name,{group:'Council',hours:skill>=5?2:4,
      cost:{[k]:1},hint:benefits[t.use]},()=>commit(c,p,q,t.use,t.yes))
    add('skill',t.offer+' with local tools',{group:'Council',hours:5,hint:benefits[t.use],disabled:skill>=5?'':'Craft + half Lore 5, or bring '+t.costTag},()=>commit(c,p,q,t.use,t.yes))
    add('hire',t.other,{group:'Council',hours:2,cost:{coin:5-discount},hint:benefits[t.second]},()=>commit(c,p,q,t.second,t.no))
  }
}


