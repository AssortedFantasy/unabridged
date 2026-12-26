// Ferments advance only on shift moves. Both cups age together. Malt and
// apple can age at different rates, so their shared timing matters.
import {ids,away,here,bond,names,list,holds,knows} from './common.mjs'
const move=list('Behind the bar')
export const drinks=[
  ['fresh milk','milk',0,'cool and white'],
  ['hot buttered milk','milk',2,'white with a skin'],
  ['curds','milk',4,'thick and sour'],
  ['green cider','apple',0,'green and sharp'],
  ['mulled cider','apple',2,'apple and steam'],
  ['apple treacle','apple',4,'dark and sticky'],
  ['small ale','malt',0,'weak and brown'],
  ['old brown','malt',2,'brown with a head'],
  ['dragon stout','malt',4,'black as your hat']
]
export const typical={net:5,oat:1,lin:7,jaw:2,ros:0,reed:4,war:8,pet:3}
const serve={
  net:'Nettle keeps one hand on the barrel to feel how the evening’s going.',
  oat:'Oates tests it with the tip of his knife before drinking.',
  lin:'A bright little line of froth stays on Linnet’s upper lip. Nobody dares say a word.',
  jaw:'Jaw holds the mug between two fingers and the handle between another two for safety.',
  ros:'Rosamund dips the tip of a burnt finger in hers. Relief spreads across her face.',
  reed:'Reed blows an island clear in the centre and names it after you.',
  war:'The drink goes right through Warril. The glass on the shelf below fills up again.',
  pet:'Petrich counts the bubbles round the rim and writes a figure on his cuff.'
}
function fill(c){
  const f=c.f,people=here(c),big=!!f.feast
  if(big&&people.length<6)people.push(ids.find(id=>!people.includes(id)&&!away(c,id)))
  const orders=[]
  while(people.length&&orders.length<(big?6:4)){
    const id=people.splice(c.rand(people.length),1)[0]
    orders.push({id,want:c.rand(2)?typical[id]:c.rand(drinks.length),served:false})
  }
  f.shift={orders,cups:[null,null],left:(big?18:13)+(c.job==='house'?3:0),score:0,big,ice:(f.fridge?2:0)+(c.job==='bear'?2:0)}
  f.feast=false
  c.log('Nettle tips you a wink. “Give it two beats to heat, two more to thicken. The fifth is still good. Six and it’s yours to clean out.” You pull the little double stove towards you.')
}
const index=cup=>drinks.findIndex(([,base,age])=>base===cup.base&&Math.floor(cup.age/2)*2===age)
const label=cup=>cup?drinks[index(cup)][0]+' ('+cup.age+')':'empty'
const mug=i=>['Horn','Pewter','Wood'][i]
function tally(c){
  const f=c.f,s=f.shift
  const bonus=s.score===s.orders.length
  const tip=s.score+(bonus?s.big?8:3:0)
  c.give('coin',tip)
  if(s.score)c.xp('craft',bonus?3:1)
  if(bonus){
    f.rounds++
    c.mark(s.big?'feast':'shift',s.big?'Served a full house at the Firkin':'Brought off a faultless shift')
    c.give('bread',2)
  }
  c.log('The little bell rings. '+s.score+' served. '+tip+' coin in tips.'+(bonus?' Nettle sends you home with the two enormous loaves she was sitting on. “The only way to keep them for you round here.”':' The stragglers get their drinks on the house.'))
  f.shift=null
}
function tick(c,text){
  const s=c.f.shift
  s.left--
  s.cups.forEach((cup,i)=>{
    if(cup&&++cup.age>=6){s.cups[i]=null;text+=' '+mug(i)+' boils over and empties.'}
  })
  c.log(text)
  if(!s.left||s.score===s.orders.length)tally(c)
}
export function barScene(c){
  const f=c.f,s=f.shift
  if(!s)return 'Two mugs on a double stove. Each pour, delivery or stir takes one beat. Both mugs heat each beat, including the pour itself. Serve in any order. A guest’s first good drink each day earns trust. Tips pay 1 coin a head, plus 3 for a full round or 8 for a full feast.\n\nPerfect rounds · '+f.rounds+(f.fridge?' · The cold stone is in.':'')+({house:' · Three extra beats for a keeper of open doors.',bear:' · Two free chills for a winter sleeper.',join:' · Fit an extra mug on your shift.',waste:' · Save the dregs from a thick drink.',clock:' · Wind the stove once for a perfect drink.'}[c.job]||'')
  return s.orders.filter(o=>!o.served).map(({id,want})=>names[id]+' · '+drinks[want][0]+' ('+drinks[want][1]+' '+drinks[want][2]+'–'+(drinks[want][2]+1)+')').join('\n')+
    '\n\n'+s.cups.map((cup,i)=>mug(i)+' · '+label(cup)).join('    ')+'\n'+s.left+' beats left. All mugs heat on every beat. At 6 the drink boils away. Pouring gives age 1. Serve in any order.'
}
export function barActions(c,add){
  const f=c.f,s=f.shift
  if(!s){
    if(c.done('village:housebeer')&&f.villageDay!==c.day)move(add,'account','Collect Ada’s small beer','Two bottles on the Malt End account, once a day.',()=>{
      f.villageDay=c.day;c.give('villageMalt',2);c.log('Nettle makes two little marks in the third column and slips you a bottle for each pocket.')
    })
    move(add,'start',f.feast?'Serve the feast':'Take a shift',f.feast?'Six guests in eighteen beats.':'Four guests in thirteen beats.',()=>fill(c),{hours:3})
    if(!f.feast)move(add,'spread','Lay on a feast','Serve six. The loaves and a full room await you until your next shift.',()=>{
      f.feast=true;c.log('You split the fish open and tuck a fillet into each loaf. The smell brings the cat down from the rafters.')
    },{cost:f.paid?{}:{fish:1,bread:2}})
    if(!f.fridge)move(add,'cold','Fit a cellar stone','Chill drinks twice per shift without spending a beat.',()=>{
      f.fridge=true;c.xp('craft',2);c.log('Under a layer of salt, even a small stone remembers the cold of the sea floor.')
    },{cost:{salt:2,ore:1}})
    if(!f.ale)move(add,'taste','Taste the last of Pim’s stout','His tankard is still half full.',()=>{
      f.ale=true;c.heal(3)
      c.log('A black ring halfway down the mug. You put your tongue to it. Burnt grain, juniper, iron.\n\n“Always left a little for the house,” says Nettle. “Look here.” She tips the mug up and a root as fine as a hair feels its way out of a crack in the shutter and drinks the last drop.')
    })
    if(f.ale&&!f.vine)move(add,'plant','Train the root up the chimney','A house vine bears a flask after each perfect round.',()=>{
      f.vine=true;f.plucked=f.rounds
      c.log('You tie the tendril every few inches. A small green glass bud presses urgently against the shutter. “Next perfect round,” says Nettle, “that’s yours.”')
    },{cost:{rope:1,herb:1},hours:2})
    if(f.vine&&f.rounds>f.plucked)move(add,'pluck','Pick '+(f.rounds-f.plucked)+' cordial','Drink on the road for 5 health each.',()=>{
      const n=f.rounds-f.plucked;f.plucked=f.rounds;c.give('innCordial',n)
      c.log('A quick twist at the neck and the fruit comes away ready corked. You tuck '+n+' little flasks into your bag.')
    })
    return
  }
  s.orders.forEach(({id,want,served})=>{
    if(served)return
    // Serve the oldest match first. A younger refill in the horn must
    // not make an identical drink boil over in the pewter.
    const i=s.cups.reduce((best,x,j)=>x&&index(x)===want&&(best<0||x.age>s.cups[best].age)?j:best,-1)
    if(i>=0)move(add,'serve'+id,'Serve '+names[id],mug(i)+' · '+drinks[want][3]+'.',()=>{
      s.cups[i]=null;s.score++;s.orders.find(o=>o.id===id).served=true
      if(f.served[id]!==c.day){f.served[id]=c.day;bond(c,id)}
      tick(c,serve[id])
    })
  })
  const i=s.cups.indexOf(null)
  if(c.job==='clock'&&!s.wound&&s.cups.some(Boolean))move(add,'wind','Wind the stove clock','Once per shift. Age one drink to match a waiting order at no cost.',()=>{
    const cup=s.cups.find(Boolean),o=s.orders.find(o=>!o.served&&drinks[o.want][1]===cup.base)
    if(!o){c.log('Nobody is waiting for the first mug. You leave the dial where it is.');return}
    s.wound=true;cup.age=drinks[o.want][2];c.log('A little extra time between two ticks. '+label(cup)+'.')
  },{group:'Tools of the trade'})
  if(c.job==='join'&&!s.lined)move(add,'line','Fit a third wooden cup','One more mug for this shift. All will heat together.',()=>{
    s.cups.push(null);s.lined=true;c.log('A shaving from the stove bracket is all it takes to hold an extra wooden cup.')
  },{group:'Tools of the trade'})
  if(c.job==='waste'&&!s.saved&&s.cups.some(x=>x?.age>=4))move(add,'strain','Strain the dregs','Save two loaves’ worth of grain from a thick pot once per shift.',()=>{
    s.cups[s.cups.findIndex(x=>x?.age>=4)]=null;s.saved=true;c.give('bread',2);c.log('The baker’s boy has been waiting for a good thick starter. He brings two loaves straight from the oven in exchange.')
  },{group:'Tools of the trade'})
  if(i>=0)for(const base of ['milk','apple','malt'])move(add,'pour'+base,'Pour '+base,mug(i)+' · '+drinks.filter(d=>d[1]===base).map(d=>d[0]).join(' → '),()=>{
    s.cups[i]={base,age:0};tick(c,'A twist of the tap. The '+base+' begins to heat.')
  })
  if(s.cups.some(Boolean))move(add,'stir','Stir the mugs','Advance a beat.',()=>tick(c,'You keep the spoon scraping the bottom.'))
  s.cups.forEach((x,i)=>{
    if(!x)return
    if(s.ice&&x.age>0)move(add,'ice'+i,'Chill the '+mug(i).toLowerCase(),'Cool by 2, free. '+s.ice+' left.',()=>{
      x.age=Math.max(0,x.age-2);s.ice--;c.log('The stone hisses in the drink.')
    },{group:'Cellar'})
    move(add,'drain'+i,'Empty the '+mug(i).toLowerCase(),'Free.',()=>{s.cups[i]=null;c.log('The slop bucket gets a little heavier.')},{group:'Cellar'})
  })
  move(add,'stop','Finish early','Keep tips from the guests served.',()=>tally(c),{group:'Cellar'})
}

const news=[
  ['village:ada','Ada Soot','Nettle takes down an old wooden drawer she keeps above the door. She has lined it with a bit of flannel. The younger people ask what it’s for. The older people tell them.','net','bread'],
  ['village:union','The shirt makers','For a few minutes there’s a great deal of talk about who earns what. By the end of the evening the potboy has asked for a rise and got it.','lin','cloth'],
  ['village:married','The new household','Someone teaches you the proper way to twist an apple stalk to see how many years you’ll be happy. You keep a thumb on the place where it might break.','oat','herb'],
  ['village:all','The rescue boats','The boatman gives a quite dramatic account of how he held up the roof for two hours with one hand while you rowed. You keep your peace. He buys the table a round.','war','fish'],
  ['core:window','Kit’s saucepan','You balance an iron pan on your head. Beck tells you just where to cut the eye holes. The first time Kit wore it she went straight into the side of his oven.','oat','bread'],
  ['core:home','Rue’s first night back','Kit has made a list of questions in charcoal up both arms. Her mother starts at the left thumb. “Yes, I had a pony. No, she didn’t like me. No, I don’t think she had any brothers.” Late at night you see them at the elbow.','lin','wood'],
  ['core:post','The woodcutters’ mail','There’s been a letter from the grandmother of the woman who launders the sheets. It says a boy called Hubert will ask her to run away with him and she’s to do as she likes. A small boy rises, very pale, at the foot of the table.','net','ink'],
  ['key:house','The thirteenth knight','You toast the smallest village in the kingdom. A mouse on the window ledge runs back and forth with invitations folded to the size of a grain of wheat.','jaw','ore'],
  ['key:wake','The company upstairs','The cook and the old archer insist on dancing the first measure alone. A very long time ago they quarrelled on the last figure. This time he turns early and catches her before she can fall.','war','fish'],
  ['key:ride','The beating of drums','Nettle puts her head to your breast. “You can hear them calling the roll.” The room falls quiet. Faint, fainter yet, the voice of a soldier answering to your name.','reed','oil'],
  ['atlas:finish','The surveyors','Somebody measures the distance between the beer and the privy. The keeper takes a long look at the figures and moves the barrel to the other end of the room.','pet','rope'],
  ['deep:river','The old river','A ferry hand says the river’s back in her old skirts. His wife goes to the door. “Then I want my ring back.” She comes back half an hour later with three.','ros','fish'],
  ['library:founder','Laet’s book','Nettle brings out the two spoons with holes in. “One’s for the absinthe. The other’s for looking at the sun in eclipse.” She wraps both with great care in the same old inventory.','net','ink'],
  ['inn:champion','The Fox Cup','The potboy has made up an enormously insulting song about your prowess. He takes his bow, sees you for the first time and bursts into tears. You sing the second verse yourself.','pet','salt'],
  ['inn:feast','The regulars','You propose the health of those who eat alone. Half the company rise and drink in a silence more companionable than most conversations.','war','herb'],
  ['inn:cover','The passengers','For once the road home is shorter than the groan that goes up at the sight of the bill. Rosamund pays in new wax pennies.','ros','cloth']
]
export const freshNews=c=>news.filter(([id])=>c.done(id)&&!c.f.tales.includes(id))
export function toastScene(c){
  return 'By old agreement the dipper goes first to the teller, then to the one they wish to honour. The listener owes a gift and the next tale. Bring news of your travels for an evening’s welcome.\n\nStories told · '+c.f.tales.length
}
export function toasts(c,add){
  const f=c.f
  for(const [id,label,text,guest,gift] of freshNews(c).slice(0,6))move(add,'toast'+id,'Drink to '+label,'Honour '+names[guest]+' when next you meet. Receive '+gift+'.',()=>{
    f.tales.push(id);bond(c,guest);c.give(gift);c.xp('heart')
    c.log(text+' A gift of '+gift+' comes back to you in the dipper.')
  },{hours:1,group:'Pass the dipper'})
  if(!f.pim)move(add,'pim','Turn Pim’s mug over','An empty place for the dead.',()=>{
    f.pim=true;c.xp('heart')
    c.log('You turn the little mug upside down on the board. It rocks. Then the mug next to it goes over, then the next and the next in a great wave all the way down both sides. The last one falls off and breaks.\n\n“Well,” says Oates, bending for the bits. “He did have a lot of friends.”'+(holds(c,'knBell')?' The supper bell rings once in your pocket.':''))
  },{group:'House customs'})
  if(!f.guestBook)move(add,'guestBook','Put your name in the book','Let the regulars find you on your travels. You can close the book again.',()=>{
    f.guestBook=true;c.log('You copy your name under a number of attempts at the word Pim. Oates shows you how to prick the leaves through with your knife. “Anyone can find you now, if you’ve made friends. Only in camp, mind. When you rest.”')
  },{group:'House customs'})
  else move(add,'closeBook','Blot out your name','Stop camp visits.',()=>{f.guestBook=false;c.log('The little dots run together into a private sea.')},{group:'House customs'})
  if(!f.spoons)move(add,'spoons','Join the spoon dance','Find the house rhythm. The keeper leads.',()=>{
    f.spoons=true;bond(c,'net')
    c.log('Knuckles on wood, two taps of the bowl. You have to slap your neighbour’s hand before the spoons come down. The keeper’s hand is very quick. Halfway round she takes pity on you and changes the tune.'+(holds(c,'voidPip')?' A drop on your collarbone sings the high part. The potboy in the next room lifts his head.':''))
  },{hours:1,group:'House customs'})
  if(knows(c,'champion')&&f.charity!==c.day)move(add,'charity','Fill the Fox Cup for strangers','The village matches your penny with two loaves. Once a day.',()=>{
    f.charity=c.day;c.give('bread',2);c.log('The cup comes back smelling of garlic. One man has put a very small turnip in it. Beck sends you two hare loaves.')
  },{cost:{coin:1},group:'House customs'})
}




