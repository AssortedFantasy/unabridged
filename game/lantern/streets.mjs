// Board notation for authors: stone #, water ~, open/closed lamp Oo,
// permanent +, tidal Uu, mirrors slash/backslash. A goal takes position,
// exposure (0 shade, 1 light, 2 two lamps), name, text, optional echo square.
export const streets={
  wash:{
    id:'wash',name:'Monday Wash',door:'A5',limit:17,
    rows:['.....','.#...','..O..','...#.','.....'],
    goals:[['D2',0,'Pip','A charcoal boy with his ears pinned back for swimming. He hugs your knuckle with two arms. “Do we have to go back the way we came?”']],
    foes:['E1'],lace:['E3',1],
    story:'Aunt Vale works the slide. The print of your hand drops into a wash yard. Pip, her nephew’s shadow, is on a line with the black stockings. You can hear something sniffing its way along the hems.',
    tip:'Reach Pip in shade, then return to A5. From shade, skip straight across a strip of light. The hound can’t cross it. Set down your own lamp to split the yard again.',
    end:'Pip slips off your hand and runs straight up the wall. Nardo, the boy he belongs to, has been standing against it for three days. Neither of them moves to make the edges fit.'
  },
  ward:{
    id:'ward',name:'The Long Infirmary',door:'E5',limit:19,
    rows:['.....','./.#.','~~O~~','.#.\\.','.....'],
    goals:[['A1',1,'Mull','You hold a yellow square of light to the patient’s feet. Out of him crawls the shadow of an immense woman in a clean pinafore.'],['D1',0,'Casebook','Every page is thin as a shed skin. Mull reads off the names of the fever dead. There are two dates against each name, sometimes decades apart.']],
    foes:['A3+','C1'],lace:['A5',0],
    story:'The ward floats on its own reflection. In the beds, perfectly flat patients turn their heads for a better look at you. Mull the nurse is doing half a dozen rounds at once.',
    tip:'Light makes a bridge on water. Ride a beam to its end, even round a mirror. Shears hunt in light as hounds do in shade. Set your lamp under Mull if need be.',
    end:'Mull’s patient wakes up on the landing. “My shadow,” he tells you, “ran a fine hospital. The man over the way had one that went to sea. You can’t tell by looking at us.”'
  },
  foundry:{
    id:'foundry',name:'The Cannon Pump',door:'C5',limit:20,tide:3,
    rows:['..U..','.#.#.','O./.o','.~~~.','.....'],
    goals:[['E1',2,'White brass','Two shadows move under the brass, one for each light. Between them is a hairline crack. Inside, a pair of tiny hands is doing up a row of buttons.'],['A2',0,'Reed','The machinist climbs the length of your sleeve. He carries a shirt no bigger than a postage stamp. Someone has stitched a little moon on the pocket.']],
    foes:['D1+','B5'],lace:['C3',2],
    story:'The new pump shines like a cannon. Every third stroke a little wave runs over its lantern. In the engine room the shadow of a man is trying to cut through a pipe with a pin.',
    tip:'Crosslight needs two distinct lamps. The tide flips U lamps after movement, before collection. A hand lamp counts even on another lamp.',
    end:'Reed and Mull stand over the brass until the child inside is dressed. “Who does she belong to?” Vale asks. “Us,” says Mull. “But up here?” They look at her blankly.'
  },
  heart:{
    id:'heart',name:'The Limestone Heart',door:'A1',limit:23,tide:2,
    rows:['..O..','.\\~/.','U~#~u','./~\\.','..o..'],
    goals:[['C2',2,'Fore valve','A turn to starboard. For an instant your house throws a shadow on the inside of your skull.'],['C4',2,'Aft valve','Steam whistles out in a stream of bright white squares. You can make out a window in each of them.'],['E5',0,'Counterweight','Four hundredweight of chalk swings into the sea. The white works close like a book.']],
    foes:['A5','E1+','D5+'],lace:['E3',2],
    story:'Pumping out the sea has exposed a mile of chalk. The glare is eating the city off the walls. The foreman, sunburnt to the gums, tells you which valves would stop it. “As a matter of interest.”',
    tip:'Stop on each wet valve under two lights. Lay a lamp there, or bend two beams together. Watch for the tide as you move off.',
    end:'A sound like twenty thousand people suddenly remembering the second verse. The beam tilts, throws a town across the ceiling and stays there. On every doorstep someone with no thickness at all is coming out in their slippers to see.'
  }
}
