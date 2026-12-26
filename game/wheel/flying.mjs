// Flying fishery. Course rows are [shore road, offshore road,
// absolute mark, species]. Mirror Lake and the carpet have moving crowds,
// but fixed marks so a new outfit can attempt the same problem again.
import {drivers} from './courses.mjs'
export const crews={
  private:['Private berth',null,'A second ship fitted to your own plans.'],
  don:['Don',drivers.fen.build,'His land tug has grip and a running jack. Good on slow roads.'],
  jo:['Jo',drivers.mill.build,'A cold iron mill pulls hard in headwinds. Watch the trim on turns.'],
  bette:['Bette',drivers.red.build,'Big downwind sail. Cool axles. Very fast on loose ground.'],
  ado:['Ado',drivers.blue.build,'Light hull, ice spurs and an exceptional brake.'],
  cal:['Cal',['boat','church','spring','horn','level'],'The bell sail works in a dead calm. The captain can ride your wake from eight lengths back.']
}
export const nets={
  plain:['Cotton',7,3,3,'An all-round net.'],
  beam:['Marra’s long trawl',10,2,2,'Long reach. Light cord and a shallow tank.'],
  box:['Garden seine',5,4,5,'Short span. Five places for market fish and their feed.'],
  lace:['Hair lace',6,3,1,'Silent and invisible. Ignores species conditions. Only a single space in the tank.']
}
export const flying={
  pin:['Pin mackerel',1,2,1,'Any taut catch.','A bright red fish the length of a child’s finger. When a school goes by, somebody has to get up on a ladder and take the washing down.'],
  flute:['Fluting bass',2,3,1,'No skids or heat spills.','A hollow bone runs its whole length. Caught in the wind of a wheel it sings a long way up a scale and comes down by a different route.'],
  bale:['Bale ray',3,5,2,'Gap at least 4.','Underside the colour of an empty bed. Two little hands fold and unfold just where the wings join.'],
  glass:['Glass sprat',3,3,1,'Gap at most 3.','Most people first see it by the little stream of green eggs on its way out. The old ones are full of other people’s hooks.'],
  fire:['Rocket pike',3,4,1,'Both exit speeds at least 6.','There is a row of grey sparks under the chin. The hunter who discovered this did so by lighting a pipe.'],
  leash:['Dogfish',2,4,1,'Your ship ahead.','Usually found in the lee of a larger animal. On calm days it lies under the grandstand and dreams of the sea.'],
  purse:['Purse skate',4,6,2,'Even gap.','A folded bet inside an envelope of skin. The fish feeds on the glue. The bookmakers insist the letters get through.'],
  house:['House sturgeon',6,0,0,'Gap 3–5. Returns alive.','A kitchen chimney pokes out of a ridge of scales. Light moving behind two little panes of glass.']
}
export const shoals={
  orchard:{
    name:'The orchard nets',goal:6,road:[
      ['d3=0','p2=0',6,'pin'],['d2=7','r4=6',14,'flute'],['d1+0','s1=0',20,'bale'],['y3-0','d2=0',30,'leash'],['y2=6','h3=5',37,'pin']
    ],
    start:'Leda Loft gives you half a net. A few feet off the ground the first mackerel come shouldering through the blossom. “When the line passes between you, lift.”',
    finish:'The apple trees hold on to a little of the sound of the wheels. Come back in the autumn and shake one.'
  },
  salt:{
    name:'Brine Road',goal:10,road:[
      ['s2=0','t2=0',5,'bale'],['t3-0','d3=0',15,'pin'],['t1=6','p2=5',21,'glass'],['y0=0','s2+0',28,'leash'],['t4=0','y3-0',40,'fire'],['t2=7','d3=8',49,'flute']
    ],
    start:'Salt pans. A high white house. Between the two a sailor keeps a path swept every day for the wife he met on a bale ray.',
    finish:'A great dark mark travels against the wind. Leda tells you to watch for a house with smoke coming out of it.'
  },
  smoke:{
    name:'The chimney schools',goal:11,road:[
      ['a1+0','p0=0',4,'pin'],['d4=7','f2-6',12,'fire'],['b3=0','p1=0',21,'purse'],['h1+4','s2+5',26,'glass'],['r2=0','d4=0',35,'fire'],['y3=6','a2=7',42,'leash']
    ],
    start:'A hundred chimney pots at eye level. The factory whistles keep trying to round the shoal up for work.',
    finish:'A row of old women flash their skirts at the end of the road. There used to be a bend there. They have always done this.'
  },
  mirror:{
    name:'Narrow Water',goal:12,road:[
      ['g4=8','i3-8',8,'glass'],['g1=0','h2=7',16,'flute'],['i2=8','g3=7',25,'bale'],['g4-0','i0=0',36,'fire'],['h1+5','g1=6',42,'glass'],['g3=0','d4=0',53,'house']
    ],
    start:'The sturgeon comes up through its own reflection. A nightshirt and two pairs of drawers flap on a line between its dorsal fins.',
    finish:'There is someone waving from a window. Someone who knows you well enough to use both hands.'
  },
  wake:{
    name:'The parlour race',goal:13,road:[
      ['y2=0','r3=0',6,'purse'],['p0=5','p1=6',12,'leash'],['d4-0','t2=0',23,'purse'],['y2=7','s1=0',31,'flute'],['r3=0','y4=0',41,'bale'],['d1=7','p1=6',49,'purse']
    ],
    start:'Someone has painted a racecourse on a gaming table. Underneath it there is room for the entire fleet. Whole bets change hands in the teeth of the fish.',
    finish:'The losing tickets are out on the lawn in their hundreds. Collectors comb them off the grass and drop them in a bucket.'
  },
  dairy:{
    name:'The Milk Cup',goal:16,road:[
      ['d3=0','p2=0',6,'pin'],['f4=8','r3=7',14,'fire'],['b1=0','h2+0',22,'leash'],['g2=7','g3=8',30,'glass'],['i2=6','p1=5',37,'bale'],['t4=0','d4-0',48,'purse'],['p0=6','y2=7',55,'house']
    ],
    start:'Tradition obliges every team to leave a jug of milk in the middle of the course. The champion has first pick of the cheese at the other end.',
    finish:'Somewhere on the back straight it rained. Leda steps into a puddle up to her waist and comes out with the cup.'
  }
}
export const grounds=Object.keys(shoals)
export const orders={
  school:['School dinners',['pin','flute'],'The children eat the pin mackerel like beans, five or six to the spoon. They ask that the hollow bone be sent to the music room.'],
  bride:['A wedding in the salt pans',['bale','glass'],'A canopy of white skin, a garland of glass. The bride is only visible where somebody has kissed her.'],
  post:['The number office',['purse','leash'],'Inside the purse is a note signed by the girl who used to live on the sturgeon. “For the love of heaven send us a dog.”'],
  kilns:['The oven crew',['fire','fire'],'Both pike vanish into the feed pipe. For the first time in years the night crew see the tops of their own heads in the light.']
}
export const fishPrizes={
  wheelCreel:{name:'Leda’s wicker tank',desc:'A wet garden with adjustable straps. It carries its own supply of little silver flies.',slot:'back',traits:{haul:3,wild:1},tags:'basket reed waterproof',value:17},
  wheelThimble:{name:'Hairwork thimble',desc:'The comb maker left room for your nail.',slot:'charm',traits:{focus:2,craft:1},tags:'bone tool',value:13},
  wheelJug:{name:'The Milk Cup',desc:'Silver churn. It sloshes when you carry it empty.',slot:'offhand',traits:{speech:2,speed:2},tags:'silver cup',value:24},
  wheelEnvelope:{name:'Betting envelope',desc:'A living skate cut free of the bookmaker’s hook. Set it swimming beneath the tables of the Loose Axle.',tags:'fish pet',value:13}
}

