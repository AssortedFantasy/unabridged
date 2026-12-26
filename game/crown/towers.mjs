// Local age changes are reversible. The pair at the door (Oren, Epp)
// can reach every summit and every hidden memory without magic. A gift
// opens an age gate but never permits leaving the living range 0–69.
// Each rung: direction, lower age, upper age, gift, visible name, encounter.
export const towers=[
  {
    name:'The City in a Sheaf',rule:'Follow the arrows on each rung.',
    desc:'The village you can see between the stalks is bigger than your capital. The people here have never been to bed. No one has told them how to end the first day.',
    path:[
      [[1,36,69,0,'Assembly of elders','Each man has a dozen heads. They nod in the wind with a dry, papery sound.'],
       [-1,0,38,1,'Reaper’s lane','The sickle comes round with the sun. For a moment there is shade between its little teeth.'],
       [-1,18,34,3,'Longest afternoon','The sunlight is thick as honey. You can leave finger marks in it.'],
       [1,35,55,2,'Lantern hill','All the way up the hillside people have planted lamp wicks in the ground. They have begun to sprout.']],
      [[1,12,24,3,'School of owls','The owls cannot tell the time. They hold an examination every hour to see if any of them have worked it out.'],
       [1,35,69,2,'The last miller','Each time the wheel comes round he grows a long black beard and shaves it off again.'],
       [-1,24,39,0,'Hay gate','The sleepers have made little dents in the hay but there is nobody there.'],
       [-1,0,25,1,'First stars','By the light of three shaking stars you find a girl in a blue nightdress. She is fast asleep.']]
    ],
    echo:[3,1,'The lost week','You can see through the barley to a room where a girl of eighteen is running a dreadful fever. Beside her bed is a crib. All night a little fist bumps on the wood like someone knocking to be let in.'],
    summit:'The first dreamer is a child called Mab. “If I wake up it will be morning,” she says in her sleep. “And my father has to go to war in the morning.” Below you a regiment of fathers stand in the long grass wearing horseshoes on their hands.',
    offers:[
      ['Wake Mab and enlist the fathers','Raise 6 knights. Every future muster brings 6 instead of 4.','You can see the whole army in the first long ray of the next day. The girl has a piece of chalk. She draws a mark on the gatepost for each man who leaves. At the end of the line she puts a second, shorter stroke.'],
      ['Take the first watch yourself','Gain 6 grain. All newly fostered children can return for a free childhood lesson.','It is a long night. The army sits down to supper, then to breakfast, then to supper again. In the small hours one of the fathers brings you a blanket. Daybreak finds the last of them in his own bed.']
    ]
  },
  {
    name:'The Hanging Keep',rule:'The siege chains allow a lead of at most two rungs.',
    desc:'A castle stands upside down under a long bough. An army on the upper side is trying to dig through with their swords. Each believes the other has stolen the sky.',
    path:[
      [[-1,0,25,3,'Squire’s hole','A greaved leg kicks through the ceiling. A small boy hands it a boot.'],
       [1,28,42,0,'The march','Your shadow goes up the wall in splendid armour. It raises a gauntlet to you and steps over the parapet.'],
       [1,35,50,1,'Old salt road','A line of pack horses runs along the underside of the stair, each with the shadow of a rider on its back.'],
       [1,47,69,2,'Crown of the breach','A woman in a red and silver coat hammers the last nail into a very small coffin. Inside are the keys to the city.']],
      [[1,20,36,2,'Parley','The sentry asks where you keep your feet. Your answer occasions a great deal of amusement.'],
       [1,30,45,1,'Lance forest','An upside-down company of pikemen goes by with ears pink from the cold.'],
       [-1,8,21,0,'Chapel of screens','For the first time in years the chaplain has seen the soles of his congregation’s feet. He starts a collection for boots.'],
       [-1,0,12,3,'Drummer’s seat','You can hear the other army’s drum answering. The two skins draw closer and closer with each thump.']]
    ],
    echo:[1,2,'The black horse','A boy slips off a black horse outside a house. The lame old animal whinnies for him. A girl at a window lets down a green thread on the end of which is a folded invitation to come up.'],
    summit:'The siege is over. The diggers have broken through into the throne room and discovered that all the men in the room are themselves. A captain on either side offers you his sword. The hilts fit one another perfectly.',
    offers:[
      ['Make a knight of each shadow','Royal adults now provide two guard each. Receive the double sword.','You tap one shoulder above, one below. It makes a noise like striking a chisel. The first knight takes a step and cries out with joy. For the first time in his life his shadow is holding his hand.'],
      ['Cut away the fighting platforms','Receive 5 silver. Each liberation by householders now takes a single order.','You cut a great length of rope. The towers fall together. Under the walls of the new castle a drummer boy lies blinking at the pure blue sky. He can see it on either side of him.']
    ]
  },
  {
    name:'The City Under Sail',rule:'The tide turns every step. Odd steps age the climber, even steps make them younger.',
    desc:'Two great fleets drift round one another in the branches, masts for roots and hulls pointing up into the sun. An old sailor has nailed the name of a street to the keel of his boat.',
    path:[
      [[0,24,36,2,'Whale stairs','The stairs heave under you. A dark blue eye rolls open in the third step.'],
       [0,34,50,0,'Admiral Street','Signal flags hang soaked and heavy from the window of every public house. The message is always the same. Come home.'],
       [0,18,32,3,'Harbour mouth','Both halves of the lighthouse are working. The light in the water shines on faces where the other light shows only waves.'],
       [0,0,21,1,'Royal launch','Under the benches you find twenty-five red shoes for left feet and the rudder of an old tub engraved with a crown.']],
      [[0,20,32,3,'Cloud bank','The gulls have got into the vault. They are picking all the silver out of the edges of the clouds.'],
       [0,35,69,1,'Pilot house','An ancient pilot inserts an oar through a knothole and gives a mighty shove. The horizon comes unstuck.'],
       [0,22,32,2,'Hospital ship','The sick lie out on deck with cups of broth in their hands. The youngest of them has a barnacle attached to her elbow.'],
       [0,35,69,0,'Orchard pier','One last plum is ripening here on a length of sun-blackened rope.']]
    ],
    echo:[1,3,'A boat for two','There is a green boat just big enough for two children. Someone has carved OREN on the seat. Underneath, Iva has drawn a picture of the enormous house she means to buy him.'],
    summit:'The captains have caught a great wind by the tail. If they let go, the fleet will be scattered among a hundred different years. If they hang on, every harbour will stay exactly where it is for ever.',
    offers:[
      ['Sail for a hundred years','Take the sail of the west wind. Link other fiefs to the workshops here.','A girl unties the bowline. The ships scatter like thistledown. From now on, every year, one of them will come into port in the spring with news of what has become of all the others.'],
      ['Anchor the whole city','Bring 8 silver to the treasury. Imported supplies count double.','The chain goes down. When the last link runs out a jar goes through the town so hard the little street signs fall off. People get their first chance in years to decide where they live.']
    ]
  },
  {
    name:'The Music of Vesper',rule:'When the partner stands on an odd rung the climber gets younger. On even rungs, including the ground, the climber ages.',
    desc:'A stair of bright wire stretches between two bells. The whole city has gone to hear the concert. The first note has been sounding for forty-six years.',
    path:[
      [[0,30,42,3,'Organ loft','The great pipes are full of rain. A man with a tuning fork is going from one to the other bringing out the drowned.'],
       [0,42,56,1,'Song of the air','You hear a high fluting note. Half a mile away a girl at the top of a ladder takes a breath.'],
       [0,21,32,0,'The missing beat','A rest in the music. All over the city a million faces turn towards you.'],
       [0,0,25,2,'Bird cage','A starling flies out of the mouth of a very surprised herald and carries on singing the news.']],
      [[0,18,24,0,'Choir gate','The little singers line up in order of height. The smallest has the deepest voice.'],
       [0,30,42,2,'Listening gallery','A duchess lifts a jewelled ear trumpet to the wall. In the next room a shepherd is learning to play the flute.'],
       [0,18,25,1,'Bell maker','The old man hammers in a great tear of brass as big as your hand. He means to get the right degree of sadness into the chord.'],
       [0,40,69,3,'Last verse','The song is coming to an end. The last few notes run down the stair ahead of you like beads on a string.']]
    ],
    echo:[3,3,'The morning of the ladder','A girl sits in the fork of an apple tree holding a baby on each knee. Two older children lie asleep in the hollow of the trunk. Through a hole between the leaves you see a ladder coming up, rung by rung, terribly slowly.'],
    summit:'In the hall of the stars a woman of nineteen is singing a lullaby to a woman of forty-six. Every night she starts at the beginning. They both know the ending. Neither can bring herself to sing it.',
    offers:[
      ['Give the ending to the daughter','Gain 5 stars. A second gift can teach another child.','The daughter picks up the tune. She has her mother’s voice exactly apart from a faint catch on the high note. One by one the lamps in the audience go out.'],
      ['Write a new verse','Keep the starling. Meetings with family no longer cost an order.','You find them later at a table in the wings with scraps of paper scattered all about them. The song is now seven verses long. They are stuck for a rhyme for ladder.']
    ]
  }
]
