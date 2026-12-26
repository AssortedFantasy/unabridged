// Rider rows are [name, stone, mount, badge, starts free]. Order also sets who
// speaks for the ride. Each title uses a different condition for an escape.
import {mod, beasts, signs} from './ring.mjs'
import {post} from './letter.mjs'
const either=(mask,a,b)=>mask===3?a+' and '+b:mask===1?a:mask===2?b:'neither'
const marked=(mask,arr)=>arr.filter((_,i)=>mask>>i&1).join(', ')||'none'
export const chases=[
  {
    name:'The inconvenient widow',at:'fairyFord',max:7,
    hook:'Get Alis back for long enough to sign a paper.',
    intro:'On the other side of the water the foxes are barking in church Latin. A bride rides out in a dress with a black stripe from the collar to the ground. “Alis!” Jude shouts. The bride turns, sees you and spurs her hare.\n\nJude hands you a little switch. “Let them ride the first stroke. Will carries the Key. He’ll touch her at three. From there she wants stone zero. Mind the Queen.”',
    riders:[['Alis',2,0,0],['Will',1,1,1],['Queen',5,2,2]],
    goal:'Bring Alis FREE to stone 0.',
    win:b=>b.r[0].o&&b.r[0].s===0,
    home:'Alis crashes through the shallows on her knees. Under a stitching of pearls the black stripe turns out to be a line of dates.\n\n“I kept count,” she tells Jude.\n\n“I know you did, love. Look at my hands.” One hand holds the writ. The other is a bird’s nest, full of little eggs about to hatch.'
  },
  {
    name:'The wet end of the rope',at:'fen',max:8,
    hook:'Two brothers land on opposite banks. The river needs both its ends.',
    intro:'For a hundred years when a barge went wrong the brothers would take a rope between them and walk the riverbed. Their boots were issued by the Crown. They kept working after the leather gave out, then the skin, then the river.\n\nOld Wat hails you from his saddle. “Ask him who gets the deep end this time.”',
    riders:[['Wat',5,2,0],['Tam',1,0,2],['Crane',3,1,1],['Queen',2,3,3]],
    goal:'Land Wat FREE on 1 and Tam FREE on 5, in either order. A landing holds even if they ride away.',
    score:b=>{for(const [i,s] of [1,5].entries())if(b.r[i].o&&b.r[i].s===s)b.trail|=1<<i},
    track:b=>'Landed · '+either(b.trail,'Wat','Tam'),
    win:b=>b.trail===3,
    home:'A white rope comes up through the mud. On each end a brother hangs like a bead on a rosary. Tam sits down abruptly. The line goes loose. In the distance you hear an entire river shake out its bedclothes.'
  },
  {
    name:'The thirteenth hollow',at:'ruin',max:7,
    hook:'Get a page close enough to put the stopper back in a stone knight.',
    intro:'“He did it for our protection,” says the page of the thirteenth knight, “but imagine a hundred thousand fighting men compressed into a nutshell. For seven years I’ve had to go to sleep listening to them cough.”\n\nSomewhere inside the shell a horse goes mad. Knit presses a ball of soft wax against the hole. Her hands begin to shake.',
    riders:[['Knit',1,0,1],['Knight',4,3,0,1],['Mouse',2,2,2],['Queen',3,1,3]],
    goal:'Meet the Knight with Knit FREE and the Knight bound. Landing on 6 drops any rider down to 4 before meetings.',
    land:b=>{for(const x of b.r)if(x.s===6)x.s=4},
    win:b=>b.r[0].o&&!b.r[1].o&&b.r[1].s===b.r[0].s,
    home:'Knit holds her ear to the little nut. In the terrible stillness a clear, cracking voice begins the first line of a marching song. The second line draws them all in. “There you are,” she says, and leans her forehead on the stone.'
  },
  {
    name:'Scion of the lightning tree',at:'orchard',max:8,
    hook:'Plant an orchard on the far side of the fire.',
    intro:'A little man wearing his hair in the shape of a crown unbuttons his coat. Inside his breast, where the heart ought to be, hang three apples. “I came away just as the bolt struck. If you have a knife I can give you a pip of each.”\n\nHe points out three black stumps. He knows the people who used to eat in their shade.',
    riders:[['Ash',0,3,0],['Soot',5,4,2],['Coal',1,2,1],['Queen',2,1,4]],
    goal:'Ride Ash FREE to 2, 4 and 6 in any order. A pip stays planted.',
    score:b=>{const x=b.r[0];if(x.o&&x.s&&x.s%2===0)b.trail|=1<<(x.s/2-1)},
    track:b=>'Planted · '+marked(b.trail,[2,4,6]),
    win:b=>b.trail===7,
    home:'You put your fingers in your ears. The roar is all of a piece, a hundred years of bees at work. When it stops there is the fat sound of an apple falling on short turf, then another, then one more.'
  },
  {
    name:'The salt wives',at:'coast',max:8,
    hook:'Break the indentures of the three women inside one wave.',
    intro:'Three old women roll in with a comber. They have been washing the same linen for a very long time. One was paid with eternal life, one with eternal beauty and one with the right always to be remembered. “Guess which of us that is,” says the third. You cannot.\n\nThe tide takes them to the horses.',
    riders:[['Sea',4,5,5],['Spit',2,0,3],['Foam',6,1,0],['Gull',3,2,1],['Queen',1,3,2]],
    goal:'Get Sea, Spit and Foam FREE together. On EVEN strokes the tide shifts everyone +1 after moving, even held riders.',
    land:b=>{if(b.t%2===0)for(const x of b.r)x.s=mod(x.s+1)},
    track:b=>'Next tide '+(b.t%2?'+1':'still'),
    win:b=>b.r.slice(0,3).every(x=>x.o),
    home:'A sheet taller than the cliffs, spread in front of the sun. One after the other, the women step out of it into an inch of quiet water. For some reason no one has thought to bring towels.'
  },
  {
    name:'Stolen flight',at:'sky',max:7,
    hook:'Teach a groom to fly before the flock turns south.',
    intro:'Bay grew up in a stable on the moon. He can groom a horse in full gallop and birth a foal without waking its dam. And every night he empties the slops through a hole in the sky and cries for somewhere to drop.\n\n“Can I learn it before they take my hands away?” He shows you two new primary feathers, stiff as pens.',
    riders:[['Bay',4,4,2],['Kite',2,5,4],['Queen',5,1,5],['Goose',0,2,1],['Cloud',1,0,3]],
    goal:'Finish a stroke FREE on each of Stag, Seal and Hare with Bay. Order doesn’t matter.',
    score:b=>{const x=b.r[0],i=[4,5,0].indexOf(x.k);if(x.o&&i!==-1)b.trail|=1<<i},
    track:b=>'Mastered · '+marked(b.trail,[beasts[4],beasts[5],beasts[0]]),
    win:b=>b.trail===7,
    home:'The fall seems to have gone on a very long time. Far below you something straightens up, spreads its great arms and comes shearing back up the face of the wind. Bay has a clump of wet soil in each fist.'
  },
  {
    name:'Who holds the bridle',at:'fairyFord',max:9,
    hook:'Catch the Queen herself. The badge she wears at the ford becomes the law of the Hunt.',
    intro:'The Queen gets down from her saddle and goes on one knee for Jude to mount. A perfect silence until they’re away. Then the birds in Jude’s fingers begin to sing under the water.\n\n“None of them was supposed to live for ever,” says Alis. “The Queen couldn’t undo it. You’ll have to set her free first.”',
    riders:[['Queen',6,3,2],['Jude',2,1,5],['Alis',5,4,1],['Will',3,0,0],['Crane',0,5,4],['Knit',1,2,3]],
    goal:'Meet Jude and Alis, both FREE, to witness the writ. Then bring the Queen FREE to 0, even on the same stroke. Her final badge sets the law.',
    score:b=>{const [,x,y]=b.r;if(x.s===y.s&&x.o&&y.o)b.trail=1},
    track:b=>(b.trail?'Witnessed':'Unwitnessed')+' · Queen wears '+signs[b.r[0].l],
    win:b=>b.trail&&b.r[0].s===0&&b.r[0].o,
    home:'Every creature on the moor has come to the water’s edge. The Queen reaches out. Jude takes her hand, Alis takes the pen and a dozen fully fledged wrens shoot up through the sleeve of her wedding dress.'
  },
  post
]
