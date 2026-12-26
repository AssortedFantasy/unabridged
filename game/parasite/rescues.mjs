// Conditions are checked after movement. History includes only completed beats.
// "keep" is permanent at the first live rescue. Rehearsals may teach a new
// daughter but they never unmake a person (or give the reward twice).
const goal=(text,test)=>({text,test})
const tooth=(i,n)=>p=>p[i]===n
export const all=(s,p,h)=>s.need.every(g=>g.test(p,h))
export const past=(run)=>run.frames.slice(1).map(b=>b.p)
export const rescues={
  lawn:{
    name:'The Sunday picnic',beats:2,jaw:'climb',
    cast:[['Doss',3,'stoop'],['Pip',6,'dive'],['Kettle',4,'root']],
    open:'A woman in a dress made from a green tablecloth has got up from tea. Just above her hangs a little paper sign saying EXIT. The vicar’s hen Pip has made off with a whole pat of butter. All this happened forty-six years ago. A drop of tea still hangs from the spout.',
    listen:'Mardy presses the side of her cheek to the tooth. “She always took two little steps to the right before she turned a corner. I’d give years to see it.”\n\nGive Doss Climb first. You can leave her climbing. Coast to let everyone act unchanged, or pass her old Stoop to Pip on the second beat.',
    need:[goal('Doss at the exit (5)',tooth(0,5))],
    extra:[goal('Pip at the nest (3) for a new appetite',tooth(1,3))],
    keep:([d,p])=>({hen:p===3}),
    after:k=>'Doss comes around the corner. Mardy, who has made a careful speech every year on this day, says, “I’ve had your back tooth seen to.”\n\nShe means the one in the village churchyard. There was very little to bury. Doss touches her jaw. She takes the old woman’s hand and sets a finger on each of the teeth.'+(k.hen?' Pip lays an egg with a tiny staircase inside.':' Pip pecks at the old woman’s laces.'),
  },
  wash:{
    name:'The white flood',beats:3,jaw:'leap',
    cast:[['Una',1,'climb'],['Sail',7,'stoop'],['Lamp',4,'call'],['Shirt',5,'dive']],
    open:'The river is flying up in sheets. Only the lamp at the head of the towpath can bring it down. Una, who dries sails for the bargemen, plans to catch one and drift to shore. Each landing leads to a different trade. She has tied knots in the corners of her shirt to remember her father.',
    listen:'“There’s a littler river up there, flowing down. You can see the old barge dogs laid out in it like tea leaves.”\n\nGive the Lamp a stride before its Call draws Una and the Sail to the middle. One tooth to either side of 4 takes them to different landings.',
    need:[goal('Una and Sail together on 3, 4 or 5',([u,s])=>u===s&&u>=3&&u<=5),goal('Lamp lit (6 or 7)',p=>p[2]>=6)],
    extra:[goal('Una at the canvas loft (3)',tooth(0,3)),goal('Una at the dyehouse (4)',tooth(0,4)),goal('Una at the docks (5)',tooth(0,5)),goal('Shirt with Una for a keepsake',p=>p[0]===p[3])],
    keep:([u,s,l,h])=>({shore:u,shirt:h===u}),
    after:k=>'A hand comes down through the rushes, then another. They fold the river lengthways, heave it over a line and leave the little fish hanging by their tails. Una shakes out her skirts.'+({
      3:' She has come ashore at the deserted loft. She claims it by hammering her shoes one by one into the boards.',
      4:' Nobody here has the old blue anymore. To Una’s great delight she is about to make a killing in the dye trade.',
      5:' She takes the tiller of a little flatboat and finds that she is right-handed on this side of Sunday.'
    })[k.shore]+(k.shirt?' In the pocket of her shirt a wind-up man still ticks.':''),
  },
  vows:{
    name:'Marry in haste',beats:4,jaw:'call',
    cast:[['Gull',3,'dive'],['Bay',6,'climb'],['Flame',5,'hiss'],['Ox',3,'fold'],['Cake',2,'stoop']],
    open:'The Sunday brides have asked you to get them to the same side of the church. Gull would also like a hot wedding. In the old rite a flame enters the mouths of the couple and they speak with one voice thereafter. Bay has bought a second pair of rings in case they have a cold one.',
    listen:'Bay’s nail catches in the veil. “I would like to be able to tell her things she doesn’t know.”\n\nA Call followed by a Hiss can split a crowd at the middle. Trade the Hiss away or call them all the way to a wall. Ox is the name of their little dog.',
    need:[goal('Gull and Bay together',p=>p[0]===p[1]),goal('Flame at a brazier (1 or 7)',p=>[1,7].includes(p[2]))],
    extra:[goal('Hot vows if Flame joins them, cold if apart',p=>p[2]===p[0]),goal('Ox with the brides for a travelling dog',p=>p[3]===p[0]),goal('Cake on the high table (4)',tooth(4,4))],
    keep:([a,b,f,o,c])=>({hot:a===f,dog:a===o,cake:c===4}),
    after:k=>(k.hot?'Gull swallows the flame. A yellow line forms down the middle of Bay’s tongue, a matching one down Gull’s. “There’s a heron in the chimney,” they say. “I know,” they say. Then for a few minutes they just look into one another’s faces. Everybody waits.':
      'They make their vows as two people. At the reception someone asks Bay if she was afraid of losing her voice. “Terrified,” she says. At the same time from the far end of the table Gull says “Never.” This strikes the two of them as terribly funny.')+
      (k.dog?' Ox digs up both pairs of rings. They ask you to take him for a walk.':' Ox puts himself to bed in the vestry.')+
      (k.cake?' The cake, entire and very drunk, climbs onto its stand.':''),
  },
  wake:{
    name:'The hanging wake',beats:4,jaw:'root',
    cast:[['Bell',2,'raft'],['Low',2,'stoop'],['Shade',5,'trade'],['High',6,'climb'],['Nellum',3,'fold']],
    open:'The village hung its bell across a shaft. Low at the foot of the shaft and High at its mouth must pull in opposite directions to get one true stroke. Poor Nellum the sexton fell in last year. His shadow is still doing the rounds.',
    listen:'“The shadow knows all the new addresses,” says Low. “Nellum knows all the old.” High will not speak to you, except with his feet.\n\nThe Bell takes Low with it on the first Raft. Stop it exactly halfway with Root. Shade trades with High before High moves.',
    need:[goal('Bell over the shaft (4)',tooth(0,4)),goal('Low at 1 and High at 7',p=>p[1]===1&&p[3]===7)],
    extra:[goal('Nellum with Shade · revive him to teach pursuit',p=>p[2]===p[4]),goal('Nellum apart on 4 · speaking bell to teach anticipation',p=>p[2]!==p[4]&&p[4]===4),goal('Nellum apart elsewhere · shadow to teach reflection',p=>p[2]!==p[4]&&p[4]!==4)],
    keep:([b,l,s,h,n])=>({sexton:n===s?'man':n===4?'bell':'shadow'}),
    after:k=>'The sound takes a long time coming back. The others eat boiled potatoes. Somebody offers you the burnt ones from the bottom of the pan. '+({
      man:'At last the shadow rolls itself up under Nellum’s feet. He climbs the ladder, asks for salt and very shyly inquires whether a man has to pay for a second burial.',
      bell:'“Portion for one more please.” The voice is coming from the bell. High puts a potato inside and you can hear it going round like a marble in a washbasin.',
      shadow:'Nellum goes on down. In his place a long cool woman on the ground holds out her plate for seconds. Low lays the shadow of the spoon across it.'
    })[k.sexton],
  },
  ferry:{
    name:'The double post',beats:5,jaw:'hiss',
    cast:[['Post',4,'trade'],['Writ',3,'fold'],['Boat',7,'call'],['Red',1,'gulp'],['Blue',1,'climb'],['Gold',6,'dive']],
    open:'A writ of seizure has been sent for the only boat big enough to carry the sick. A postwoman is cutting across the drained bed with the countermand. Both banks must stamp it. She whistles her walking song through a hole in her cheek. Three paint pots rock in the mud.',
    listen:'“Writ and Boat can cross if they do it quick. It’s where they land that counts.”\n\nPost can use Trade to borrow Writ’s place. Try putting Hiss into Writ early. You need both stamps at any time, in either order. Undo a beat if the bailiff catches the boat.',
    need:[goal('Post has landed at 1',(_,h)=>h.some(p=>p[0]===1)),goal('Post has landed at 7',(_,h)=>h.some(p=>p[0]===7)),goal('Writ and Boat apart after every beat',(_,h)=>!h.some(p=>p[1]===p[2]))],
    extra:[goal('All three paints together to name the boat',p=>p[3]===p[4]&&p[4]===p[5]),goal('Post home in bed (4) to teach Fold',tooth(0,4))],
    keep:([p,w,b,r,u,g])=>({paint:r===u&&u===g,home:p===4}),
    after:k=>'The postwoman has the left bank’s mark on one cheek and the right bank’s on the other. She presses them in turn to the face of the bailiff. The sick boat goes out over the fields.'+(k.paint?' The pots break open. The paint flows backwards into gilded letters, waiting for a name.':' Her stern is bare.')+(k.home?' For the first time in ten years the postwoman gets a whole night in her own bed.':''),
  }
}
