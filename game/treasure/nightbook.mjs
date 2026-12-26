import {cases} from './catalogue.mjs'
import {code} from './common.mjs'
import {room,cells,layout,movePack} from './knocks.mjs'
export const clock='treasureClock'
export const nightGoods={
  treasureButton:{name:'Bone button with a pupil',desc:'One of the first things to grow in the coat of an honest working man. His favourite perch is the second buttonhole from the top.',slot:'charm',tags:'treasure bone kin',traits:{sight:2,focus:1}},
  treasureLoop:{name:'Porters’ loop',desc:'A pair of rabbit cuffs. Both on the same arm, always.',slot:'hand',tags:'treasure fur cloth',traits:{haul:2,warmth:2}},
  treasureStamp:{name:'Understudies’ punch',desc:'The stamp is blank until the person using it has chosen a name.',slot:'tool',tags:'treasure metal tool',traits:{craft:2,speech:1}}
}
// Routes and true locations stay in room order A…I. Catches use 1 or 2 creatures.
// Finishers of either charter may still run rehearsals for the other.
export const acts=[
  {title:'The lost button',turns:6,types:[[0],[1]],
    opening:'Inga locks up. As she turns away from the glass case, a white button slides along the inside of the lid and drops out through the keyhole.\n\n“Father took those in place of rent. They always come back for their coats. Knock on a door. A Pup comes towards you, a Hare goes away. We need the right room and the right invitation.”',
    end:'You ask the button to dinner. A small tongue draws the crumbs through one of its holes. Inga counts the holes twice. “It had four when I was a girl. Which one do you think is the eye?”\n\nButtons will follow you onto the auction ship at Furniture Beach in Rimhaven. He’ll also help here on the night watch.',
    finish(c){c.give('treasureButton');c.mark('buttons','Adopted a fugitive button')}},
  {title:'The hands of Harl',turns:6,types:[[0,1]],
    opening:'Harl has come in with his auction bell and no cuffs on his coat. Two little things run from him in the dark. A Pup and a Hare. Listen for both distances. They can share a room.\n\n“Never could keep those two together,” says Harl. His wrists are thin and very white.',
    end:'You put a cuff to each ear. One is calling out the names of streets. The other is reading a roll of tenants. Inga flattens a page of the rent book. There are two entries per address. “People upstairs. And downstairs, their things.”',
    finish(c){c.mark('cuffs','Heard the names of the downstairs tenants')}},
  {title:'The two halves of a receipt',turns:8,loc:'GC',route:['AI','CA'],
    opening:'Harl opens his bell. There is half a receipt inside. “I used to have the run of this place, you know. The other half will be in the well.”\n\nLead the Pup to A to take the receipt and then to I. Stamp the Hare at C and bring it to A. Have them reach their last rooms at the same time. They don’t need to stay together on the way.',
    end:'A receipt on old blue paper for the price of a child. Harl’s name is on the bottom line. “My parents had already given all their buttons,” he says. “Underneath was a good place to live. All I had to do was learn to imitate a person.”\n\nHe gives you his cuffs. At your request, the little ones will now make casts from field notes on the night shift.',
    finish(c){c.give('treasureLoop');c.mark('under','Obtained a receipt for the young auctioneer')}},
  {title:'Spring tides',turns:7,types:[[0,1],[0,2],[1,2]],
    opening:'A swinging bell has two mouths, a child tells you from below the grate. One old habit you haven’t seen yet is the Tide. It comes close on one knock and runs away on the next.\n\nThere are two voices inside the bell. Work out which two are awake tonight.',
    end:'One of the voices is Harl as a child. The other is his voice as an old man. “When they bought me there was a condition. My children, if I had any, would pass on to the owner of this building.”\n\nInga gets a pair of scissors. They will barely dent the blue paper.',
    finish(c){c.mark('voices','Heard Harl at either end of his life')}},
  {title:'How to unmake a sale',turns:8,loc:'GIH',route:['AE','CA','HI'],
    opening:'Inga thinks she knows how to make the receipt let go. The Pup must wet the ink at A. The Hare must hold it up to the light at C. The Tide must carry it through the iron hoop in H. Then all three to their final stations, together. “I should have done this the day I took the keys.”',
    end:'One sharp clap. A stir in the cases. The receipt, blank now on both sides, falls to the floor. For a moment nothing happens. Then from under the floorboards comes the noise of a very large class being let out of school.',
    finish(c){c.mark('receipt','Broke the tenancy of the things beneath the floor')}},
  {title:'The night articles',turns:10,loc:'CGI',route:['DEI','A','HC'],
    opening:'The little ones have written their own articles. They want you to conduct their procession out of the House. Through the Wharf at I, they will start a porters’ guild, moving whole exhibitions. Through the Gate at G, a school where they’ll teach you to prove the origin of finds.\n\nChoose the Pup’s last stop before the first knock. The other two will serve as witnesses. The decision stands once they leave.',
    end:'Harl takes up his bell and goes into the street. “For sale,” he calls out of long habit, then stops and grins. A line of bright buttons runs down the back of his coat, scattering into the city.',
    finish(c,w){
      const school=w.school
      c.f.articles=school?'school':'guild'
      c.give('treasureStamp');c.mark(c.f.articles,school?'Opened a school for things':'Founded the night porters’ guild')
      c.log(school?'Take an attributed find to the night desk and a pupil will prove its maker for Harl.':'From the night desk you can switch the contents of two galleries in a single trip.')
    }}
]
export const crossings=[
  {title:'Passage for a village',loc:'IAE',route:['G','C','BE'],turns:7,
    opening:'A crate marked LAND has come in from Rimhaven. The addresses inside it are all moving. The Tide must get the chain from B and bring it to the Rotunda. Send the others to opposite corners to pull it taut.',
    end:'The crate shudders. A small country comes out to stretch its legs. It will go with you next time, as long as you give it the window seat.'},
  {title:'The sleeping ship',loc:'GEC',route:['AD','CB','IE'],turns:7,
    opening:'A foot from a bed has walked here from Furniture Beach. It wants a second set of legs made, for the longer crossings. Inga says to measure the room with footsteps. Take the three corners, then gather round the centre.',
    end:'Your visitors leave a set of brass feet at Furniture Beach. The next time you walk a house through a dream, you will be able to slide a floor without disturbing the sleepers.'}
]
export const conservable=f=>Object.keys(f.files).filter(k=>f.files[k].read&&!f.files[k].hurt&&!f.files[k].copies)
export function newCast(c,k){
  const f=c.f,lesson=!k,env=layout(f,!!f.nightPlain)
  let live=[c.rand(9),9+c.rand(9)]
  if(lesson)live.push(18+c.rand(9))
  const loc=live.map(n=>code(room(n))).join('')
  const stamps=[]
  const n=lesson?6:4
  for(let i=0;i<n;i++){
    live=movePack({...env,t:i},live,c.pick(cells))
    if(i===1||i===n-1)stamps.push(live.map(n=>code(room(n))))
  }
  const route=live.map((_,i)=>stamps[0][i]+stamps[1][i])
  return {title:k?cases[k].name:'Rehearsal at the night school',loc,route,turns:n+1,cast:k||'',
    opening:k?'Four sets of impressions for '+cases[k].name+'. Carry them to the casting tables, then back to the racks.':'The older pupils draw a route on the slate. “We’ve walked it already. Now you try.”',
    end:k?'Four facsimiles go into the drawers. On each one there is a tiny maker’s mark, a closed eye.':'The judge strikes the bell with a spoon. The paying guests rattle their buttons.'}
}
