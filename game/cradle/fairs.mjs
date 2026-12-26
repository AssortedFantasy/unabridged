// Pools run 0 (cold) to 4 (hot). Guests leave their water one degree
// cooler. A pair occupies both tubs. A predecessor names a guest by index.
const guest=(who,want,why,story,need=-1)=>({who,want,why,story,need})
export const stops=[
  {
    at:'quay',pool:[3,1],time:8,fuel:2,title:'Shore leave',
    start:'Down on the mud a woman is combing half the river out of her daughter’s hair. For the first time Bena sees the cart as somebody on the bank might see it. “Put the steps on the other side. She’s got that baby on her hip.”',
    rule:'Calm water. Each bath cools its tub by one.',
    line:[
      guest('Alba',[3],'A deckhand, still in her wedding shoes.','There are rose petals in the strainer. She gives you a handful of sugared almonds rolled in a banknote.'),
      guest('Little Moss',[1],'She’s afraid of being boiled.','Once she is in she wants to stay for life. § tells her about the things you find down a plughole.'),
      guest('The ferrymen',[2,4],'The bride’s two fathers must finish together for a toast.','They go down to the feast with their trouser legs rolled to exactly the same height.',0),
      guest('Goose',[1],'His false leg swells in warm water.','He lent the bride his boots to come ashore in. He washes the mud out of them too.')
    ],
    dinner:'Alba catches Bena’s hand when the dancing starts. Her grip is so strong that Bena’s bracelet snaps. Nel is on the floor before the first bead stops rolling.'
  },{
    at:'mine',pool:[0,2],time:9,fuel:3,title:'Early shift',
    start:'A pit canary is singing in a washhouse that hasn’t seen water since winter. A mason in a neat grey coat says he knew Bena’s brother once. “He got out before they hit the black seam.”',
    rule:'Cold stone. The left tub loses one extra degree after every third bell.',
    line:[
      guest('Two boys from the hoist',[1,1],'Their mother insists on seeing them both at once.','The water has gone quite black. Bena takes a dab of it to draw the boys as they were before.'),
      guest('Aunt Feld',[4],'The shift boss has just come up from the ice shafts.','She stays until the water is cool enough to see straight through the cloud of steam.'),
      guest('The mason',[2],'He has to take the boys back to their mother first.','His name’s Silver. He presses a folded letter for Bena into your hand.',0),
      guest('The grader',[3],'His fingers are worn smooth as glass.','He slips a piece of rock salt under the soap dish. At its centre there’s a bubble of sea air.')
    ],
    dinner:'All night the children talk about their uncle. Nobody says it, but sometimes a man has been away so long that writing home is a kind of heroism.'
  },{
    at:'free',pool:[4,4],time:9,fuel:2,title:'Festival of laundries',
    start:'The City has put on all its clean clothes at once. Jory has strung the washing lines with little red lights from the lamps that used to mark the entrances to the lazarets.',
    rule:'Gas jets. The right tub heats one degree after every second bell, up to 4.',
    line:[
      guest('Jory',[2],'She wants to look her best for Bena.','Afterward she sits in the little patch of light beside the stove and holds out her wet hands to you. “Look. Washerwoman’s hands.”'),
      guest('The bearers',[0,3],'A backwards race down the seven stairs has left one sprained foot.','They have a silver medal between them. Jory finds a chisel and makes it two.'),
      guest('Civic dignitary',[4],'She has a set speech to deliver in the hottest possible water.','Ladies and Gentlemen, I, in full possession of my faculties — that’s as far as she gets.'),
      guest('Tassel',[1],'The victory runner has to hear the speech.','Fifteen seconds in and he’s away. The crowd has made him a garland of handkerchiefs.',2)
    ],
    dinner:'Jory asks Bena to come and live with her in Lorn when the tour is over. Bena says, “Help me get this washing in.” The two stand for a very long time holding the ends of a sheet.'
  },{
    at:'vine',pool:[1,3],time:9,fuel:3,title:'The boundary',
    start:'The line between two cantons runs down the middle of the cart. An official on each side holds out a hand for duty on any water crossing the road.',
    rule:'Border duty. Moving one degree between tubs also costs a log.',
    line:[
      guest('Nurse Pastel',[2],'She brought soap for everyone.','Her uniform has a detachable collar with a different flag on either side.'),
      guest('Young Six',[4],'Six doesn’t want to share a bath with the officials.','A second child climbs out of the laundry basket. Nobody saw Seven go in.'),
      guest('The two officials',[2,2],'They’ve agreed to share the soap.','At the exact same moment each offers the other a dry towel in the other’s language.',0),
      guest('The town crier',[0],'He wants to be woken in time to announce the result.','He goes running down the road shouting “We won!” in a dialect neither canton knows.',2)
    ],
    dinner:'Nel speaks in the accent she used when she was six. You hadn’t realised she’d lost it. Then § does a perfect imitation of you at the breakfast table twenty years ago.'
  },{
    at:'still',pool:[0,0],time:10,fuel:4,title:'Two shores',
    start:'A very small boat draws level with the steps. Mallow gets out carrying an egg laid on the other side of the river. “One last thing,” she says. “I’d like to go back clean.”',
    rule:'The dead remember heat. A bath in the left tub leaves its temperature unchanged.',
    line:[
      guest('Mallow',[2],'Her knees are giving her trouble again.','She draws her knees up to her chin. “That’s funny. I’d forgotten they could do that.”'),
      guest('The midwives',[2,4],'They’re born on different banks, but they have the same employer.','The midwives taught Bena to wash a baby. They say they learned the trick from a very good cat.'),
      guest('The last king',[3],'He’ll go after the old lady.','He has the shoulders of an ordinary man and a purple thumbprint where a priest once tried to bring him back.',0),
      guest('An empty coat',[1],'The buttons do up by themselves.','When § hangs it up you see the outline of somebody very slender walking down the line taking it in.')
    ],
    dinner:'On the return ferry Bena has a sudden fit of giggles. Mallow has left the egg in her pocket and sat on it. There’s a chicken asleep on her lap.'
  },{
    at:'orchard',pool:[4,0],time:9,fuel:3,title:'Home waters',
    start:'A queue around the block. Some of the bathers have put on their best clothes for the occasion and most of them have changed shape. You still know every single one by the feet.',
    rule:'Turning seasons. The left and right water trade places after every third bell.',
    line:[
      guest('Tam',[3],'He’s done in from hauling the steps.','He lies back with a happy grunt. There are new scars on his shoulders where the carrying pole goes.'),
      guest('The schoolmistress',[0],'She’s been doing this every morning for sixty years.','Without her glasses she has Nel’s old shy look. Nel takes her home by the hand.'),
      guest('The stair twins',[1,2],'Two more children of the house next door.','They’re absolutely identical except that one has a gap in her teeth. Quite suddenly you miss your babies.'),
      guest('Bena',[4],'She won’t get in until Tam has had a turn.','Bena closes her eyes for a long time. “There was one day,” she says, “when I did nothing. I’m doing it again.”',0)
    ],
    dinner:'A line of bright lights marks the way from the baths to your door. Jory comes out to count the heads as you all come home.'
  }
]
