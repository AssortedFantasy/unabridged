import {choices,materials} from '../void/stock.mjs'
import {weather} from '../weather/climate.mjs'
import {begin,o,accounts,count,earned,cost,friends,fund,home,known,label,leave,March,opt,place,siteNames,visited,villages} from './common.mjs'

const chatter=[
  ['An old man stands in the wet road having a furious argument with the rain. As you come closer you can hear the rain making rather good points about rents.','A woman in a blue apron guides a load of water upstairs with a broom, taking care to keep one particularly green patch from sliding over the banister.'],
  ['An extra set of chalk lines has appeared round the village well. At night the Green takes a little turn round the houses to get the stiffness out of its knees.','The children of Brackenford are trying to teach the orchard to skip. They will need a longer rope.'],
  ['Each lamp flame in the Delve has a chimney of its own and a little plaque giving the hours at which the fire is willing to receive visitors.','At shift change a line of men comes up through the adit and a line of women goes down. The third shift goes in through the gaps between the stones.']
]
const speeches=[
  'TRANSLATION. A room with southern exposure. Quiet. Feet of music all right. Rain noise no. We would like to see the photograph of the inside of the roof. There are nine of us. There is one of us. That is the trouble with this tongue.',
  '“I know what the farmer said. You tell him to come here in the morning. Come here with his trousers rolled up to the knees. If he can tell me the difference between his bloody sheep and my bloody sheep by the way they bite, he can keep the lot.”',
  '“My first husband burned at a red heat. My second never got above a glow. A woman can be happy with either. Give me a good strong updraught, a lifetime interest in the hearth and an address where my pension can find me.”'
]
const works=[
  ['A copper roof','copper metal bronze iron',['iron','ore'],'I want to be in it when it rains. That is when I will know for certain whether we are outside.'],
  ['A felt track','wool felt cloth textile',['cloth'],'Round the well, under the hedge and down the lane. Let them scuff it up. You should see the soles of their poor little feet.'],
  ['A clay grate','clay ceramic brick stone',['ore','wood'],'They call it a grate but what it really is is a gate. Knock before you come in.']
]
const voteNames=[['The tenant','The landlord'],['The drover','The grower'],['The widow','The mine']]
const testimony=[
  [
    'I have paid for the whole room. There is water at the window, water at the foot of the bed and water in the tick. Every bit is a paying tenant.',
    'I let the room to one soul under the name of Ven. In the night it rained. In the morning I counted eight faces looking out of the window. I can let that space to eight labourers at two a week.'
  ],[
    'The sheep are feet. When they get big enough they leave the animal and become feet for the hills. How do you think those nice fields of yours come back after winter?',
    'They like oats. I say oats, I mean anything. They ate my daughter’s wedding dress on the line. Two of them have got old lace hanging out of their mouths this minute.'
  ],[
    'I own a third of the flame. I was married twice in it. I kept it through the strike. When you blow it out, where exactly do you suggest I go?',
    'This is a working mine. We need the air down there. When a man closes the shutters on a lamp it’s usually for a good reason.'
  ]
]
const remedies=[
  [
    ['Set a rent per room','Housed for life. Gain Shell of many voices.','Ven makes a tour of the room. You can hear the joy in the little slosh at each corner. At one window a new face forms and immediately starts arguing about the view.'],
    ['Purchase the whole freehold','Spend 3 purse. Use a room to collect rain.','The landlord retires. Ven tacks up a notice offering a bed to anyone who has been ill used by a roof. By evening there’s a cheerful crowd on the landing.']
  ],[
    ['Return the common to grazing','The shepherd provides a mount.','The field is too small for them. Under cover of dark you and Grit take the fence apart and move it, a few inches a night, until the sheep stop crying.'],
    ['Compensate the grower','Spend 3 purse. Receive oats at every harvest.','The young woman comes out in her new dress. A sheep follows her all the way to the chapel. You never saw such good behaviour.']
  ],[
    ['Make a hearth an address','Get a pension warrant.','The postman tries twice before he can bring himself to put the letter into the fire. Underneath the grate you hear Morrow say “Oh! From my sister!”'],
    ['Buy the upper galleries','Spend 3 purse. Open a public kiln.','They lay two flues. One to bring in the working air, and one for the snug domestic puffs of smoke that signal a row or a wedding or a bit of bread catching in the toaster.']
  ]
]
function census(c,i,method){
  const f=c.f
  f.houses[i]=method
  c.xp(method==='help'?'heart':'craft',2)
  c.log(['Ven chooses a corner room over the ferry. A boy runs up and down the stairs for an hour with a blue enamel jug, carrying the family upstairs one person at a time.','In the morning a little group of trees comes walking down the road on long yellow roots. Each one in turn dips its head at the low branch of the elm.','You shut off the draught. For three long breaths there is nothing. Then a small flame comes forward into the light. “Is there a bath?”'][i])
  if(count(f)===3)c.mark('houses','Found a place for three households from the star March')
}
function citizen(c,i,j){
  const f=c.f
  f.citizens[i]=j?'trust':'right'
  if(j)fund(f,-3)
  else c.give(['orbitChorus','orbitHoof','orbitPension'][i])
  c.log(remedies[i][j][2]);c.xp('heart',2)
  if(friends(f)===3){
    c.mark('charter','Wrote the first laws of the Inshore Stars')
    c.log('The names go into the book. At the end of the page the clerk asks how to spell Lilt. Ven shows her. It takes all the space left on the page and most of the table.')
  }
}
function lodging(c,add,i) {
  const f=c.f,[,where,,name]=villages[i],[project,tags,base,bid]=works[i]
  const w=weather(c,where==='Copper Delve'?'mine':villages[i][0])
  opt(c,add,'ask'+i,'Speak to '+name,()=>{
    if(!f.heard[i]){f.heard[i]=true;c.xp('heart')}
    c.log(speeches[i]+'\n\n'+bid)
  })
  const help=earned(c,'heart','speech')>=3||c.done(['void:choir','void:drive','void:cinder'][i])||c.done('tide:society')
  const sheltered=w.wet&&c.trait('rain')<2
  const fine=c.rank('craft')>=3||c.f.houseTools
  const n=fine?1:2
  const hint='Use '+n+' supplies · '+tags.split(' ').join(', ')+'. Craft 3 or borrowed tools halves materials.'
  choices(c,add,{id:'build'+i,label:project,options:materials(c,tags,base),min:n,group:'Housing',hint,hours:sheltered?6:3,effect:()=>census(c,i,'build')})
  add('pay'+i,'Pay a local builder',{group:'Housing',hours:4,hint:'3 from the common purse.',disabled:cost(f,3)},()=>{
    fund(f,-3);census(c,i,'cash')
  })
  const favour=['find work for the voices of Lilt','return all three herds on Quince','settle the title to the egg works on Cinder'][i]
  add('askHelp'+i,'Call in the neighbours',{group:'Housing',hours:5,hint:'Ask for the work as a favour after hearing the family.',disabled:!f.heard[i]?'Speak to '+name:!help?'Reach Heart + Speech 3, form the sailors’ society or '+favour+'.':''},()=>{
    c.log('Somebody needs a baby watched. Two men have to leave early to get to the shift change. Nobody has brought a saw. Somehow it gets done.')
    census(c,i,'help')
  })
}
function hearing(c,add,i){
  const f=c.f
  for(const j of [0,1])opt(c,add,'hear'+i+j,'Hear '+voteNames[i][j].toLowerCase(),()=>{
    f.accounts[i]|=1<<j
    c.log(testimony[i][j])
  })
  const seen=f.accounts[i]===3
  for(const [j,[label,hint]] of remedies[i].entries())add('settle'+i+j,label,{hint:'Final. '+hint,group:'Ruling',disabled:!seen?'Hear both sides':j?cost(f,3):''},()=>citizen(c,i,j))
}
function street(c,add){
  const f=c.f,i=f.ward,[to,where]=villages[i]
  leave(c,add,to,'Back to '+where,'You step back into the street you used to know.')
  if(!f.houses[i])return lodging(c,add,i)
  if(!f.citizens[i])return hearing(c,add,i)
  const w=weather(c,to)
  if(f.citizens[i]==='trust'&&f.rations[i]!==c.day){
    if(i===0)add('rain','Collect bottled rain',{hours:w.wet?1:4,hint:'Get two in wet weather or one in dry.'},()=>{
      c.give('orbitRain',w.wet?2:1);f.rations[i]=c.day
      c.log('Ven tips a quiet little drizzle into the neck of a bottle. You stop the top with a folded letter.')
    })
    if(i===1)add('grain','Help with the harvest',{hours:3},()=>{
      f.rations[i]=c.day;c.give('bread',w.season==='autumn'?5:2)
      c.log('The ground is soft underfoot. As the sacks fill you have to keep moving down the slope to stop the field sliding after you.')
    })
    if(i===2)add('kiln','Fire a small world',{hours:3,hint:'Make pressure glass in the public kiln.',cost:{ore:1}},()=>{
      f.rations[i]=c.day;c.give('voidGlass')
      c.log('A little ball of air turns and turns inside the glass. You can almost tell which of the little clouds is going to be a continent.')
    })
  }
  if(f.story[i]<3&&!(i===2&&f.ran))add('call'+i,'Call on '+villages[i][3],{},()=>{
    c.log([
      ['The entire room is full of people. They have come to be present at a birth. A bead of water at the end of a twig is swelling, very slowly, into the shape of a little round head.','VEN. We have called her after your village. We hope that is acceptable.\n\nTRANSLATOR. Brackenford has a difficult time learning to wave. For the first three days the family are continually straightening up the chairs.','The day that Brackenford first gets as far as the other bank and back again, the ferry crew stand in a line and lift their caps.'],
      ['There are no sheep in the orchard. “They’ve gone home for a funeral,” Grit tells you. “You didn’t think we let a whole world go into the ground on its own?”','A postcard arrives from a blue road under a red sky. On the front, PRINTED AT THE FOOT OF THE MOUNTAIN. On the back a set of unmistakable hoofprints.','On a low branch among the fruit you find the first shoe. There are thirty-nine more over the course of the summer. Grit wears them on Sundays so as not to spoil the shine.'],
      ['Morrow is in mourning. A little row of black cinders on the mantelpiece. Her son is away in the outer batteries. Nobody has told her he’s dead. They don’t have to. The letter has come back unopened.','She asks for work. Anything will do as long as there’s a little company. You find a place at the front of the miners’ reading room where there is a grate.','When the first of the battery ships comes home, she is teaching a pair of young pitmen how to keep a household account. She leaves the room very quietly and closes the door.']
    ][i][f.story[i]++])
  })
}
function barge(c,add){
  const f=c.f
  leave(c,add,'quay','Step onto the quay','You have to stoop as you leave. Most of the deck is somebody’s ceiling.')
  if(!f.landed){
    opt(c,add,'open','Answer the knock',()=>{
      f.landed=true
      c.log('On the bottom of the boat somebody knocks once. You tap the plank and it opens. A tin cup comes up first, a face behind it.\n\nOn the far side of March the king has opened a battery. He says the people there invited him to. Most of the people from that particular place are in this boat.\n\nThe ferryman has kept a collection for the strangers. You can use it to help them find rooms. Visit the Rain Street here at the ferry, the Spoke Orchard on the Green and the Charcoal Terrace in Copper Delve.')
      c.mark('landing','Answered a knock from the underside of the ferry')
    })
    return
  }
  if(!f.houseTools)add('borrow','Borrow the joiner’s chest',{hint:'Spend 2 common pennies. Halves building materials.',disabled:cost(f,2)},()=>{
    f.houseTools=true;fund(f,-2); c.log('You leave your name in chalk on the door of the shed. Take a hammer, leave a message.')
  })
  add('give','Put 3 coin in the common purse',{cost:{coin:3}},()=>{
    fund(f,3); c.log('Ven gives you a receipt with a long row of stamps. Each one is a kiss from a wet mouth.')
  })
  add('oars','Work relief on the ferry',{hours:5,hint:'Earn 2 for the purse. Raise Craft.'},()=>{
    fund(f,2);c.xp('craft')
    c.log('The boat needs a new middle thwart. At dusk you knock one together and by morning the edges have been worn quite round by people sitting down to cross.')
  })
}
export default {
  init:()=>({fund:6,houses:[null,null,null],citizens:[null,null,null],rations:[0,0,0],heard:[false,false,false],accounts:[0,0,0],story:[0,0,0]}),
  places:{
    orbitBarge:place('The boat under the ferry','A narrow gangplank leads down between the hulls. There is a boat moored under the ferry, set so low in the water that on a calm day a line of bubbles marks the edge of the deck.'),
    orbitWard:place('The new neighbours',c=>{
      const f=c.f,i=f.ward
      return label(i)+' · '+villages[i][3]+', '+villages[i][4]+'. '+home(c,i)
    })
  },
  items:{
    orbitRain:{name:'Bottled rain',desc:'A few minutes of very local weather, from the Rain Street at Orr Ferry.',tags:'glass water',value:5},
    orbitHoof:{name:'Grit’s spare foot',desc:'A foot big enough for two riders. Put your legs through the buckles.',slot:'mount',traits:{speed:2,haul:3,wild:1},tags:'leather'},
    orbitChorus:{name:'Shell of many voices',desc:'Given by eight tenants and a room. In a quarrel it sounds remarkably like a majority.',slot:'charm',traits:{speech:2,heart:1},tags:'shell'},
    orbitPension:{name:'Pension warrant',desc:'Evidence of a person who lives in a fire. Stamped in triplicate.',slot:'offhand',traits:{lore:1,fire:2,guile:1},tags:'paper'}
  },
  scene(c){
    const f=c.f
    if(!f.landed)return
    if(c.at==='orbitBarge')return accounts(f)+'\n'+siteNames((i,v)=>v[3]+' at '+v[1]+' · '+(f.citizens[i]?'settled':f.houses[i]?'hear a dispute':'needs a room'))
    if(c.at==='orbitWard')return accounts(f)+(f.citizens[f.ward]?'\n'+chatter[f.ward][c.day%2]:'')
    const i=villages.findIndex(([at])=>at===c.at)
    if(i>=0&&f.houses[i])return chatter[i][c.day%2]
  },
  actions(c,add){
    const f=c.f
    if(c.at==='quay'&&(visited(c)||f.landed))opt(c,add,'saucer',f.landed?'Board the relief barge':'Look under the ferry',()=>{
      c.move('orbitBarge')
      c.log(f.landed?'The pile of luggage on the foredeck is a little smaller.':March(c).lilt==='sell'?'A sound you know. The diver has been selling Pip’s voice for use as a foghorn.':'Dozens of tiny faces in the water. One of them is trying to get your attention.')
    })
    if(c.at==='orbitBarge')barge(c,add)
    if(!f.landed)return
    const i=villages.findIndex(([at])=>at===c.at)
    if(i>=0)opt(c,add,'ward'+i,label(i),()=>{
      f.ward=i;c.move('orbitWard');c.log(f.houses[i]?chatter[i][c.day%2]:'A square of earth marked out with string. A number on a stick. The family are waiting at the edge.')
    })
    if(c.at==='orbitWard')street(c,add)
  },
  tests:[
    {name:'the neighbourhood kiln',steps:[o('path:past path:pastcourt'),begin,o('out ward0 ask0 askHelp0 out go:market buy:ore go:pass go:mine ward2 ask2 askHelp2 hear20 hear21 settle21 kiln')],check:c=>c.f.houses[0]==='help'&&c.f.houses[2]==='help'&&c.has('voidGlass')},
    {name:'the first address',steps:[begin,o('oars oars out ward0 pay0 hear00 hear01 settle00 wear:orbitChorus call0 call0 call0 out go:market go:green ward1 ask1 askHelp1 hear10 hear11 settle10 wear:orbitHoof out go:market go:pass go:mine ward2 pay2 hear20 hear21 settle21')],check:c=>c.done('orbit:charter')&&c.trait('haul')>0},
    {name:'the rain house',steps:[begin,o('out ward0 pay0 hear00 hear01 settle01 rain')],check:c=>c.has('orbitRain')}
  ]
}
