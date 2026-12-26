// One survivor wins their case permanently. Follow-up petitions use the
// winner's index, not the order in which the docket was heard.
export const suits = [
  {
    name:'A house on a cart',
    story:'On the Rib Roads an old woman dies and leaves a house to two people. The boundaries of the estate are given as “the neck of my first ox and the rump of my second”. The carter and the lodger have dragged it all the way down here.',
    party:[['Duff',3,2],['Yen',4,1]],
    wishes:[
      ['Duff wants to stay on the road. Take rope and a travelling stove.','The wheels turn of their own accord. Duff waves until the light is gone. Along the highways of the kingdom people begin to hear a knock at the door, and through the open door to see another. A sign says BEDS TWOPENCE.',{rope:1,ratkingStove:1}],
      ['Yen wants a fixed address. Take wood and open a free bakery here.','The house strikes root in a crack between teeth. Yen leans out of her first good window and shakes a tablecloth. Chop comes in before the crumbs have all fallen. They take down the curtains to make aprons.',{wood:2}],
    ],
  },
  {
    name:'The Tall Volunteers',
    story:'The town watch of Hollow has brought the town thief. Both sides keep renewing his contract. Otherwise how could the watch get paid? The difficulty is that they are all getting on.',
    party:[['Ned',4,1,'tin'],['Col',3,3,'hand'],['Ida',4,1,'cut']],
    wishes:[
      ['Ned wants to live in his armour. Take a guard’s cap.','His plates knit shut before our eyes. He asks very politely whether somebody would oil him on his birthday. It will probably fall to his granddaughters.',{ratkingCap:1}],
      ['Col wants his pension. He will put two silver in every new pot.','You have never seen a man more surprised to be paid honestly. Every payday a little comes back to you, sewn into the hems of a hundred worn-out hats.',{coin:4}],
      ['Ida wants to hear the prisoners’ side. Catchers lose their shears.','“That’s odd,” she says. “They’re all guilty.” Then she looks down at the little manacles on her own belt and begins to cry. By morning the constables in this country have put away their shears.',{iron:2}],
    ],
  },
  {
    name:'The junior orchestra',
    story:'A barge loaded with children went over the weir. Three people waded in. Each is quite insistent that the other two drowned. Somebody must take the orchestra home.',
    party:[['Bess',5,1,'drum'],['Jem',4,0,'shade'],['Sal',4,2,'glass']],
    wishes:[
      ['Bess wants everyone to hear the band. A drummer’s flight will yield a pull.','At sundown beginners all over the country discover how to play a little march in thirds. It catches badly about the middle. There is always somebody to pick it up again.',{gem:1}],
      ['Jem wants the drowned to have their own boat. Ghosts arrive marked.','You see them come alongside, dressed for the concert, parents and siblings leaning over the gunwale. For one long second everybody wavers. Then a small girl with a big horn jumps aboard.',{oil:3}],
      ['Sal wants to live. Broken glass will earn three extra silver.','Sal falls to her knees and coughs up about twenty gallons of brown river water. She goes back alone, in somebody else’s socks, carrying a large book of names.',{salt:4}],
    ],
  },
  {
    name:'The cure for bone',
    story:'A family of giants brings the last egg. Through the shell you can see the little one petrifying. In five days you will be able to walk on him. In a hundred years there will be houses.',
    party:[['Gad',5,2,'iron'],['Ora',3,1,'balm'],['Jun',5,2,'nail'],['Egg',2,0,'tin']],
    wishes:[
      ['Gad wants a city. Start the deep expedition with two extra timber.','He turns the egg slowly, looking for a good place for a harbour. His daughter lays her ear against the hardening shell. “The first stones have been laid,” she says.',{ore:4}],
      ['Ora wants a childhood. Take medicine and an extra ration below.','Ora breaks the shell with the point of a knife. A pair of hands as big as boats reaches out to hold her. For now the little one will be able to play.',{herb:4}],
      ['Jun asks for a stone axe. It cuts through ribs on the deep expedition.','There is a new cleft in the Rib Roads. When a giant stiffens, the young go up quietly with the axe. Half a house comes off, sometimes a cliff. The old ones say it hurts terribly. They go dancing.',{ratkingAxe:1}],
      ['The egg wants to go home. Open a return road to the Lantern Sea.','For several days the whole shore is covered in spawn. Little white pebbles go nosing through the weed. At night you can hear their grandparents calling to them from deep in the earth.',{fish:3}],
    ],
  },
  {
    name:'Rent for a king',
    story:'A bailiff has tracked a speck of royal blood to its present address. The original tenant is nine hundred years behind on rent. Four creditors would each like to come away with a piece.',
    party:[['Lock',5,2,'tin'],['Vein',4,2,'hare'],['Coal',6,1,'drum'],['Wren',4,3,'hand']],
    wishes:[
      ['Lock demands a jawbone. All later bills cost no silver.','An entire row of empty shops goes trundling away on blocks. The bankrupt proprietors are lifted out of bed to have their debts forgiven.',{iron:2}],
      ['Vein demands a heartbeat. Start expeditions one pulse later.','An old racehorse, stopped on the home stretch, puts down her front feet. The crowd is long gone. She finishes at a walk.',{gem:1}],
      ['Coal demands a hot meal. Kitchens feed the deep expedition.','The cold furnaces of the Teeth light up. For a month we eat like lords. Then the first iron pots are brought out for the feast of the poor, and we eat much better.',{bread:4}],
      ['Wren demands our secret books. Each private dinner counts as a royal breath.','She does a brisk trade in the terrible letters of quite ordinary rats. Many people stay home for a week and come out looking curiously rested.',{ink:3}],
    ],
  },
]
const strangers=['Broom','Hugh','Wool','Vine','Yoke','Rush','Lark','Lion','Boss','Clove','Tea','Leaf']
const kinds=['tin','cut','hand','balm','nail','drum','glass','hare','shade','iron','','']
export function company(c,tier){
  const stock=strangers.slice()
  const party=Array.from({length:tier+2},()=>[stock.splice(c.rand(stock.length),1)[0],2+tier+c.rand(3),1+c.rand(3),kinds[c.rand(kinds.length)]])
  return {name:['The night coach','The gold wagon','A company of saints'][tier-1],party,
    story:'The passengers have drawn lots. '+party[0][0]+' must reach the tongue alone to claim the prize. Any other lone survivor pays half. Turn them all away for a royal breath.'}
}
