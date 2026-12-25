import {weather} from '../weather/climate.mjs'
import {materials,choices} from '../void/stock.mjs'
import {earned,friends,known,leave,March,o,opt,place} from './common.mjs'
import {stars} from './outer.mjs'
import {fish} from './riders.mjs'
import {lights} from './forge.mjs'

// Three doors in the bottom of a star. Each is set down in person. Walk
// only between public travel locations, with Lo as a zero-cost interchange.
// An occupied door brings a whole neighbourhood with it when moved.
const publicRoads=new Set('inn green market quay coast woods fen mine ruin pass rim sky jade bone under frost steppe sun veil glass orchard brass vine still court fell clock high spire free red ink'.split(' '))
const inscription=[
  ['YOUR FEET','A pair of footprints on the beach. Each has filled with clear water. Passing overhead you see a pair of ships in each, riding at anchor under the same short strip of beach.\n\nAn old voice says, from behind you, “I brought them here on foot. We thought it would be the best way of seeing the place. No one told us there would be so much more place than there were feet.”'],
  ['THEIR FEET','The chair has feet like yours, only much, much older. It stands up and walks a few paces to get into the shade.\n\n“I was the first minister for roads,” the chair says. “It was generally felt that I had the qualifications. I could get down the stairs and back up again without assistance. In those days there was only one flight.”'],
  ['THE FEET OF THE DEAD','A little pile of shoes. The laces are tied around one another so the two of a pair can’t go far apart. One pair is very new. The mud on it is red clay with yellow grit, the kind you find on the Green after the rain.\n\n“Yes,” the voice says. “They were here. I put the boots somewhere safe but I’m afraid I’ve lost the knight.”']
]
const roads=[
  ['The first road','A little girl, separated from her mother in a crowd, came up here and asked for a way back. I drew it with my toe in the sand. I was about to tell her where we were in the drawing when she stepped on the line and was gone.'],
  ['The trouble with maps','We used to argue about how much a road should know. To get you home it must know where you live. Does it need to know who lives with you? That they are expecting you? That they would rather you didn’t come at all?'],
  ['The Reversal','An ordinary bit of rain. The river came a little higher up the beach than I had allowed for. All the roads I had rubbed out in the last ten thousand years came up white against the sand. At a thousand places in the country you call home, people found themselves looking into an open door.']
]
const position=f=>f.doors.findIndex(x=>x.at)
const settlement=[
  ['The boatyard','wood hardwood bark',['wood'],'sail','The first boat built in the yard is so beautifully balanced that you can tip it over with one finger. The second is a better boat.'],
  ['The night school','paper ink pigment chalk',['ink'],'lore','Classes finish just before first light. The people of Wrack must be back at their beds in the salt by then. There is a very good attendance on both sides of the road.'],
  ['The kitchen','grain food vegetable fruit',['bread','fish'],'heart','In the kitchen some people are packing a meal for tomorrow. Some have just put yesterday’s supper on. The cook serves both, and washes up in the few minutes they have in common.']
]
const towns=[
  ['Listen at the yard','A small party of the lampmen have been teaching the men of Pale to sail by listening to the wind along the gunwales. Every time they try it, the same little brown dog starts to bark. Until today. Today he is at the bow of the boat, his ears flat and his nose pointing the way.'],
  ['Take a night class','An evening on the things that come into being the moment you leave a room. The teacher passes round a bowl. It is your bowl, the one you remember throwing into the river when you were four. On the other side is a small, rather melancholy landscape you had never noticed.'],
  ['Eat with the carriers','There’s a pot of stew at the end of the table, with a ladle in it. As the last of the carriers sits down, an elderly woman comes out of the kitchen to ask whether the boy who used to mend the harness is here tonight. Nobody knows him at first. Then Petty lifts her face from the bowl. “You mean his father?”']
]
const specials=[
  ['sea','Set down the widow’s shoes','Send them to the inn. In the kitchen you may choose a new trade for their owner.'],
  ['sky','Let them follow the knight','Gain a pair of boots that work like a little road.'],
  ['twin','Make a pair of ferries','Run cargo from the other Fox to Lo for the common purse.']
]
function verdict(c,id){
  const f=c.f
  f.lo=id;c.give('orbitRoad')
  c.mark('chair','Sat in the first Ministry of Roads')
  c.log({
    sea:'You put the shoes in a basket. It is heavier going up than you would have guessed. The chair walks ahead of you carrying the laces over one arm.\n\n“Do you suppose she kept her old room?” it asks. “I should hate to have done all this and find somebody else in the bed.”',
    sky:'The first boot walks to the edge of the beach and waits. After a little while the other comes to stand beside it. With their heels turned to you they look enormously pleased with themselves.\n\nYou set them on the water. Every time a wave comes in there is another footprint on the sand. You try the last one on. It fits.',
    twin:'You turn over the two little shoes. Underneath are two little ships with the same fox for a figurehead, going opposite ways. You set them afloat. At once a load of empty barrels rolls down the beach and an elderly man appears with a bill of lading for the other side.'
  }[id]+'\n\nThe chair has left you a school ruler. There’s a little strip of white road on the underside. You can set down three doors in places on the king’s roads. Choose them in person. Every one will come out here.')
  if(id==='sky')c.give('orbitBoot')
}
function beach(c,add){
  const f=c.f
  if(!f.questioned){
    for(const [i,[sign,msg]] of inscription.entries())opt(c,add,'foot'+i,sign.toLowerCase().replace(/^./,s=>s.toUpperCase()),()=>{
      c.log(msg)
      if(!f.sand.includes(i))f.sand.push(i)
    },{group:'Three inscriptions'})
    if(f.sand.length)add('question','Sit down and listen',{hours:1},()=>{
      f.questioned=true;c.log('The chair is warm. The voice coming up through the wood is saying something about a woman who came all this way in search of a pair of old boots.\n\n“She thought if she put them on she could find her way to her husband. I did not explain to her that the boots had been trained to look for somebody else.”')
    })
    return
  }
  for(const [i,[title,msg]] of roads.entries())opt(c,add,'road'+i,title,()=>{
    if(!f.questions.includes(i))f.questions.push(i)
    c.log('“'+msg+'”')
  },{group:'The chair'})
  if(!f.lo){
    for(const [id,label,hint] of specials)add('lo'+id,label,{hint:'Final. '+hint,group:'The shoes',disabled:f.questions.length<2?'Ask about two roads':id==='twin'&&!known(c,'voidKnot')?'Need a knot in the world':''},()=>verdict(c,id))
    return
  }
  for(const [i,{at,shop}] of f.doors.entries())if(at){
    add('door'+i,c.place(at).name+(shop>=0?' · '+settlement[shop][0]:''),{group:'Your roads'},()=>{
      c.move(at);c.log('At the turn of the ruler this strip of beach becomes a familiar street.')
    })
  }
  opt(c,add,'change','Plan a settlement',()=>{
    c.move('orbitPlan')
    c.log('The chair stands at one end of the beach. “Below the line that’s wet belongs to the river. The rest is yours, within reason.”')
  })
  if(!f.laying&&f.doors.some(x=>!x.at))opt(c,add,'resume','Carry the ruler again',()=>{
    f.laying=true;c.log('Roadside surveying resumed. Set down a door in person on any of the king’s roads.')
  })
}
function entry(c,add) {
  const f=c.f,i=f.doors.findIndex(x=>x.at===c.at)
  if(i<0){
    if(f.laying&&f.doors.some(x=>!x.at))opt(c,add,'stake','Survey a door to Lo',()=>{
      f.survey=c.at;c.move('orbitSurvey')
      c.log('You draw a little line from one end of the road to the other. Under the line, in the dark, you can feel the warmth of a star.')
    })
    return
  }
  opt(c,add,'threshold','Cross the threshold of Lo',()=>{
    f.survey=c.at;c.move('orbitSurvey');c.log('You stop with one foot on each side of the road.')
  })
}
function survey(c,add){
  const f=c.f,i=f.doors.findIndex(x=>x.at===f.survey)
  leave(c,add,f.survey,'Go back to '+c.place(f.survey).name,'You put both feet back on the ground.')
  if(i<0){
    add('anchor','Plant the ruler here',{},()=>{
      const d=f.doors.find(x=>!x.at)
      d.at=f.survey
      c.log('A little white keyhole in the ground. A little red fox comes up to sniff it. While your eyes are on the fox the hole grows big enough for a person.')
      if(f.doors.every(x=>x.at)){
        f.laying=false;c.mark('doors','Set down three short roads to a distant star')
      }
    })
    opt(c,add,'stopRoad','Put away the ruler',()=>{
      f.laying=false;c.move(f.survey);c.log('You can resume surveying from the beach at Lo.')
    })
    return
  }
  const d=f.doors[i]
  opt(c,add,'lo','Step onto the beach at Lo',()=>{
    c.move('orbitLo');c.log('You step through. The beach is the colour of a wet dog. The chair has put the kettle on.')
  })
  if(d.shop>=0){
    const j=d.shop,[label,msg]=towns[j]
    add('visitShop',label,{hours:2,disabled:d.last===c.day?'Come back tomorrow':'',hint:['Gain a sounding lead or a length of rope.','Earn Lore and a bottle of ink.','Heal and receive a loaf.'][j]},()=>{
      d.last=c.day
      if(!j)c.give(c.items.tideLead&&!known(c,'tideLead')?'tideLead':'rope')
      if(j===1){c.xp('lore',2);c.give('ink')}
      if(j===2){c.heal(12);c.give('bread')}
      c.log(msg)
    })
  }
}
function plan(c,add){
  const f=c.f
  leave(c,add,'orbitLo','Return to the chair','The tide has come in as far as your line and stopped.')
  if(f.buildSite<0){
    f.doors.forEach(({at,shop},i)=>{
      if(!at)return
      opt(c,add,'plot'+i,c.place(at).name,()=>{
        f.buildSite=i;c.log(shop<0?'A clear square with a survey peg at each corner.':settlement[shop][4])
      },{hint:shop<0?'Open lot':settlement[shop][0]})
    })
    return
  }
  const d=f.doors[f.buildSite]
  opt(c,add,'backPlan','Show all lots',()=>{f.buildSite=-1;f.buildKind=-1;c.log('You turn the little map over.')})
  if(d.shop<0){
    if(f.buildKind<0){
      settlement.forEach(([name,tags],j)=>{
        if(f.doors.some(x=>x.shop===j))return
        opt(c,add,'kind'+j,name,()=>{
          f.buildKind=j;c.log('The first builders used sand alone. These days the guild will accept '+tags.split(' ').join(', ')+'.')
        },{hint:tags.split(' ').join(', ')+'. Grants +1 '+settlement[j][3]+' while the door stands.'})
      })
    }else{
      const j=f.buildKind,[name,tags,base,,msg]=settlement[j]
      const reduced=c.rank('craft')>=4||friends(f)===3
      choices(c,add,{id:'found',label:'Build '+name.toLowerCase(),options:materials(c,tags,base),min:reduced?1:2,hours:6,group:'Foundation',hint:'Craft 4 or three citizen households halve the materials.',effect:()=>{
        d.shop=j;f.buildSite=-1;f.buildKind=-1;c.log(msg)
        if(f.doors.every(x=>x.shop>=0)){
          c.mark('city','Founded a city with streets in three different countries')
          c.log('A new entry in the gazette. “A town of no fixed latitude with three streets, no gaol, one school, five hundred mouths and a small reliable sun.”')
        }
      }})
    }
  }
  add('uproot','Lift this door',{hint:'Close the site and its business. You may set up another anywhere on the roads.'},()=>{
    if(f.stocks)f.stocks[f.buildSite]=[0,0,0]
    f.buildSite=-1;f.buildKind=-1;f.laying=true
    d.shop=-1;d.at=''
    c.log('The road rolls itself up with a little sigh. Where the door stood there is a strip of grass a different colour from the rest.')
  })
}
function home(c,add){
  const f=c.f
  if(c.at==='inn'&&f.lo==='sea'&&!f.trade){
    for(const [id,label,hint,msg] of [
      ['widow','Offer a room to the traveller','Once a day, hear where the roads have gone and gain a favour in the ports.','Her name is Yan. There’s a room free above the stable. She has been carrying the key for seventeen years. The second thing she does after she gets the door open is to take off the shoes. The first is to move aside to see if anybody is following her.'],
      ['stay','Ask her to run the kitchen','Gain a warm meal and two loaves each day.','She takes a long look at the board on the kitchen wall and begins to cross out dishes. “I never liked husband hunting,” she says. “I’m not much better at finding husbands than I was at keeping them. A good stew I can get right every time.”']
    ])add(id,label,{hint},()=>{f.trade=id;c.log(msg)})
  }
  if(c.at==='inn'&&f.trade&&f.guestDay!==c.day){
    const cook=f.trade==='stay'
    add('visitor',cook?'Eat with Yan':'Share the road news',{hours:2},()=>{
      f.guestDay=c.day
      if(cook){
        c.heal(16);c.give('bread',2)
        c.log('The meat falls apart at a touch of your spoon. The dog waits until you’re buttering the bread and then rests his chin on your knee.')
      }else{
        c.give('orbitPass')
        c.log('A new road has been seen against the east wall. Another has left the village after some unpleasantness with a flock of ducks. Yan gives you a letter for a friend of hers in the fleet.')
      }
    })
  }
  if(c.at==='voidTwin'&&f.lo==='twin')add('ship','Take the ferries to Lo',{hours:1,hint:'Carry goods across to the little chair. Receive 3 in the common purse.'},()=>{
    f.fund+=3;c.move('orbitLo')
    c.log('Two shoes make a pair of boats. On the way out your cargo is six barrels, each containing the view from a different window of the inn.')
  })
}
export default {
  places:{
    orbitSurvey:place('Across the line','The end of an ordinary road, seen from just under its surface. Above the little pebbles that show through the sand, feet are passing to and fro.'),
    orbitPlan:place('The plan in the sand','Three streets laid out in a fan. The chair has found a stack of doors of a perfectly serviceable size and is attempting to hang them in midair.')
  },
  init:()=>({doors:Array.from({length:3},()=>({at:'',shop:-1,last:0})),sand:[],questions:[],laying:true,buildSite:-1,buildKind:-1}),
  items:{
    orbitRoad:{name:'The minister’s ruler',desc:'Measure a doorway at up to three public stops. Every one comes out on the beach at Lo.',slot:'tool',traits:{craft:2,focus:1},tags:'wood tool'},
    orbitBoot:{name:'The last footprint',desc:'A boot that wears a hole in the road. Travels very well through the thin air of March.',slot:'feet',traits:{speed:3,wild:1,stealth:2},tags:'leather garment'},
    orbitPass:{name:'A letter from Yan',desc:'Redeem at the greasy slip in Rimhaven for a favour from the captains.',tags:'paper'}
  },
  bonuses(c){
    const result={}
    for(const {shop} of c.f.doors)if(shop>=0)result[settlement[shop][3]]=1
    return result
  },
  scene(c){
    const f=c.f
    if(c.at==='orbitLo'&&f.lo||c.at==='orbitPlan')return f.doors.map((d,i)=>(i+1)+'. '+(d.at?c.place(d.at).name+' · '+(d.shop>=0?settlement[d.shop][0]:'vacant lot'):'unplaced')).join('\n')+'\n\nSet down doors on public roads. Build one establishment of each kind here. Lifting a door removes the building and its bonus.'
    if(c.at==='orbitSurvey')return c.place(f.survey).name+' · '+weather(c,f.survey).kind+'. Each door stays until lifted at the beach.'
  },
  actions(c,add){
    const f=c.f
    if(c.at==='orbitLo')beach(c,add)
    if(c.at==='orbitLo'&&f.wrackDeal==='route')add('saltRoad','Follow the salt to Orr Ferry',{hours:1},()=>{
      c.move('orbitBarge');c.log('The taste of salt turns to river water. Before you open your eyes you hear the creaking of the ferry. Someone has put your hand on the rope.')
    })
    if(c.at==='orbitSurvey')survey(c,add)
    if(c.at==='orbitPlan')plan(c,add)
    if(!f.lo)return
    if(publicRoads.has(c.at))entry(c,add)
    home(c,add)
  },
  tests:[
    {name:'a town of no fixed latitude',steps:[stars,fish,o('sun2 meet'),lights,o('union sun3 foot0 foot1 foot2 question road0 road1 road2 losky wear:orbitRoad sun2 downLight stake anchor out go:fell go:woods go:green stake anchor out go:market buy:wood buy:wood buy:ink buy:ink stake anchor lo change plot0 kind0 foundwood plot1 kind1 foundink plot2 kind2 foundbread out door1 threshold visitShop lo change plot1 uproot out')],check:c=>c.done('orbit:city')&&c.f.doors[1].at===''&&c.trait('sail')>=1},
    {name:'the room above the stable',steps:[stars,fish,o('sun2 meet'),lights,o('union sun3 foot2 question road0 road1 losea sun2 downLight go:fell go:woods go:green go:inn widow visitor go:green go:market go:quay go:coast go:rim go:tideSlip tide:sign tide:yan')],check:c=>c.state.flags.tide.favors.length===1}
  ]
}
