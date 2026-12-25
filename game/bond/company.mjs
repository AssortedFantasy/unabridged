// The travelling file. One person on point, plus the Wedding Breakfast relationship
// which exists independently. Each personal story owns its own numbered stages.
export const cast={
 hester:{
  name:'Hester',meet:'inn',work:'Potter',base:{craft:1,fire:1},later:{haul:2,heart:1},
  call:'Offer Hester a place on the road',
  enter:'A solid woman in a man’s good coat is turning a cup over in her hands, feeling for the mark on the base. “They asked me how many of these I could do in a day. I said, before or after I pay somebody to watch the children?” She drinks. “Then I remembered. My youngest is twenty-four.”\n\nShe’s going up to the foundries of the Ninth Borough to see that youngest. “If I do all the mending will you do all the asking of the way? I have a dreadful habit of thanking people before they’ve finished.”',
  back:'She has a new pair of boots. “So the thing to do is to start with a small hill.”',
  stop:'“You take the top half of the bedding. I’m going to sleep in a proper bed tonight.” She takes her money out of one stocking and puts it into the other one for town.',
  rest:'Hester sits on the foot of your bed to pull her stockings on. You wake to the sound of one woman telling herself, very quietly, her plans for the day.',
  hurt:'“Don’t get up just so I’ll feel better.” You discover you’ve been trying to do exactly that.',
  meal:'Hester keeps the plates warm under her apron. There are seconds. There are always seconds.',
  laugh:'You hold hands to cross a ditch. She clears it by a foot and takes you down with her on the far side. Every time you get near a ditch after that she starts to laugh.'
 },
 nico:{
  name:'Nico',meet:'pass',work:'Bridge carpenter',base:{guard:1,might:1},later:{blade:1,dig:2},
  call:'Answer Nico’s sign for company',
  enter:'The man hammering in the loose markers along the road taps his ear and waits for you to get round in front of him before he speaks. “This one still works. One of the young fellows threw a stone at me to get my attention. I nearly pitched him over the edge.”\n\nHe has a roll of good tools. Two of everything except an adze. “I’ve got a little business over by the keep. You could send me back here after. I won’t be hurt.”',
  back:'When the heel of your boot lands on the floor you see his whole face change. He knows the way you walk.',
  stop:'Nico knots the ends of his belt round a bundle, tightens it with one jerk and walks off without looking back. Half an hour later he comes running after you for his good pencil.',
  rest:'He sleeps on his good ear. As you come down hard off the last step his eyes open at once.',
  hurt:'Nico puts your hand to his lips. “Wake up. I was in enough trouble before I met you.” His chin’s trembling so hard you can feel it in your wrist.',
  meal:'He shows you how they used to eat in the trenches. His back to yours and a steady pressure to let you know he’s all right.',
  laugh:'On the side he can’t hear on, a brown wren lands on his shoulder. You try to tell him with your hands. He looks round just in time to get a beakful of thistledown in his nose.'
 },
 lua:{
  name:'Lua',meet:'quay',work:'Interpreter',base:{guile:1,stealth:1},later:{luck:1,sail:2},
  call:'Hire Lua as an interpreter',
  enter:'They have three brass rings in one ear and two different voices for the two languages spoken on the ferry. On the near bank they sound young and a little out of breath. On the far bank they’re a person of considerable means, with a summer house.\n\n“I can do you a much better price if you’re prepared to get married. No? Well then. I can always use a witness. My name’s Lua. I’ll show you how to get along in the city.”',
  back:'“Where’ve you been? Sit. Everyone here’s under the impression that we own a boat.”',
  stop:'Lua gives you an address to write to. “Leave the name off the envelope. He’ll know who.”',
  rest:'Lua leaves two short hairs across the latch and sleeps lightly enough to tell you how many times the wind tried the door.',
  hurt:'“I’ve told them you’ve had one of your turns.” In the voice they use at the quay, the young voice. “I suppose I’ve told them a good many things. Don’t answer any questions till we get straight.”',
  meal:'It’s customary in Lua’s part of the world to leave something on the plate for the last person to leave the table. You both sit for a long time.',
  laugh:'Lua translates the long and deeply serious conference taking place among the sparrows on a wall. “That’s my bit. No it isn’t. Yes it is. You will find on reading the lease that the matter is perfectly clear.”'
 },
 sen:{
  name:'Sen',meet:'green',work:'Lecturer in anatomy',base:{lore:1,focus:1},later:{sight:2,spirit:1},
  call:'Take the chair beside Dr Sen',
  enter:'The old doctor is selling the contents of a very fine leather case. All that remains in the little green slots is a pair of gold spectacles and a tooth as long as the top joint of your thumb. “Did you ever consider a career in the medical line? Good. I can’t tell you what a relief it is to meet somebody I have no prospect of teaching.”\n\nShe makes you a present of the empty case. “My last class. Two years out in the field. I should like to visit them and I’m told that in the present state of the roads one is a fool to travel alone.”',
  back:'Dr Sen has made an arrangement with a boy who will deliver her lectures in her absence. “He does me very well. The little cough, everything.”',
  stop:'Traffic stops for the doctor as she makes her dignified way across the road with her two big sticks.',
  rest:'A brief rumbling snore, followed by an interval in which you fear the worst. Then another. Sen would be furious if she knew how often you lean over to look.',
  hurt:'“You’ve done very well indeed,” says the doctor, one hand on the back of your neck. Her voice is so cheerful that you realise with a chill how close a thing it was.',
  meal:'“I once saw the great Doctor Heron eat a hard-boiled egg with the shell on. That was in his declining years.” She watches with lively interest as you divide the food.',
  laugh:'She finds all her own teeth lined up beside your breakfast. Her spectacles were left to soak in the tumbler. “I’m just glad it was you,” she says, patting her hair. “There are people I should have had to kill.”'
 },
 sella:{
  name:'Sella',work:'Costumier',base:{guile:1,speech:1},later:{craft:1,stealth:1},
  enter:'“An engagement!” Sella takes your hand. “No, the theatrical kind. You’ll have to pay me in experiences. Let’s have a dreadful one straight away and get it over with.”',
  back:'The touring trunk closes with a crack like the pistol at the start of a race.',
  stop:'“I’ll take my tea in the back,” she says, giving up her place at the front with a great show of reluctance.',
  rest:'The pin marks on the pads of Sella’s fingers show up soft and white in sleep.',
  hurt:'Sella gets your things off without cutting away a stitch. Her hands begin to shake when she gets to the last fastening.',
  meal:'Sella turns half of hers into a little theatre in which a pair of lovers are consumed by jealous giants.',
  laugh:'At a turn of the road you both bow to the same horse. As if rehearsed, it bows back.'
 },
 moth:{
  name:'Moth',work:'Gardener',base:{wild:1,sight:1},later:{heart:1,warmth:2},
  enter:'“I’ll take the front,” says Moth. “I quite like a good look at things before anybody tells me what they are.” He takes a very short piece of charcoal out of the nice little hollow behind his ear.',
  back:'Moth runs a thumb over the stub of his pencil and the whole world is suddenly available to sit for him again.',
  stop:'“Go on ahead.” He finds a good fence to sit on.',
  rest:'Moth holds your sleeve to shade his eyes till the sun passes behind a tree. You pretend to be asleep.',
  hurt:'A man’s voice is coming at you from a very long way away. It’s Moth telling you about his beans. The ones he planted the day he met you are bearing now.',
  meal:'A name for everything on the plate, in dialect, and the name of the person who grew it if he knows.',
  laugh:'Moth looks over his shoulder so often that you finally ask him what’s back there. “Your face when I tell you you’ve had a leaf stuck to the top of your head since breakfast.”'
 },
 joa:{
  name:'Joa',work:'Appraiser',base:{lore:1,sail:2},later:{guile:1,haul:1},
  enter:'“I’m to be responsible for the money, am I?” Joa turns the purse upside down. “Well, I’ve started with less.”',
  back:'Joa squares the straps of the pack. “An equal share in the plunder.”',
  stop:'“For the avoidance of doubt, all treasure discovered in my absence remains subject to division.”',
  rest:'In the small hours Joa puts out a hand for the dog and then remembers.',
  hurt:'Joa arranges your hands, looks at the effect and quickly disarranges them again.',
  meal:'“Save that for me,” says Joa. They come back with a salt cellar on legs and a little knife for the rind.',
  laugh:'You play guessing games with the livestock in the fields. Joa can put a value on each one to the penny but has the hardest time in the world telling a goat from a sheep.'
 },
 linn:{
  name:'Linn',work:'Marshal',base:{blade:1,guard:1},later:{might:2,speed:1},
  enter:'Marshal Linn of Pike comes out of the forest in a good shirt with a clean collar. Tied onto the back of her saddle in a velvet bag she has a supply of clean collars for the rest of the campaign. She has been looking forward to this for years.',
  back:'The marshal falls into step just a hair behind your left heel.',
  stop:'You receive a salute that makes you feel quite undeserving of your rank.',
  rest:'She goes to bed in stockings and a baldric. It squeaks all night.',
  hurt:'“I was here,” says Linn. For a minute or two it seems to be the only thing she can say.',
  meal:'“I have never in my life had this hot before.” She looks down into the dish as if it’s performed some very clever manoeuvre.',
  laugh:'You pretend to inspect her kit. She stands very straight, with the beginnings of a formidable moustache drawn on in soot.'
 },
 lace:{
  name:'Lace',work:'Orchard keeper',base:{heart:1,speech:2},later:{wild:1,luck:1},
  enter:'She tells the pickers to help themselves if there should be a frost. “My first holiday since the old man went. I intend to make quite a scandal of myself.”',
  back:'“I know what they say about me.” She gets up behind you. “That I travel well.”',
  stop:'Lace retreats with a book and a long, comfortable sigh.',
  rest:'A hand reaches out from under the quilt. You put the first warm cup of the morning into it.',
  hurt:'Lace kisses you so hard on the bridge of your nose that you open your eyes in self-defence.',
  meal:'Lace enlivens supper with a succession of tales of men she nearly married. One of them is astonishingly familiar.',
  laugh:'Lace has promised to be on her best behaviour. She makes it to the first stile before pinning a tail of grass on you.'
 },
 viol:{
  name:'Viol',work:'Banker',base:{guile:1,luck:1},later:{lore:1,focus:2},
  enter:'Viol pays off his carriage at the edge of the wood. “I feel absolutely ruined,” he says, with a smile so large it quite spoils his reputation for severity.',
  back:'He keeps the door of the carriage open with one excellent boot. “You’ll never guess what I heard.”',
  stop:'A little bow from the waist, an extravagant kiss on both cheeks.',
  rest:'“I say, are we robbed?” The voice from beneath the covers sounds almost hopeful.',
  hurt:'A cold weight between your hands. His watch. “Just until I get back,” he says. “I’m going to get us some help.” He lets go of it very slowly.',
  meal:'When he thinks you aren’t looking he fingers a very small hole in the purse. Out comes a penny you haven’t seen before. “Something sweet with that?”',
  laugh:'The two of you take turns inventing coats of arms for the most distinguished of the passing carts. The dung cart is far and away the best.'
 },
 tuesday:{
  name:'Tuesday',work:'Deputy',base:{stealth:2,focus:1},later:{lore:1,spirit:2},
  enter:'“If the doctor asks, tell him I went round to fetch a pint of milk.” Your old face is in there somewhere, under an interesting collection of new ones. This time the two of you have separate shadows.',
  back:'“If you’ll have a little patience I can get us into a great deal of trouble.”',
  stop:'They pull a perfectly ordinary face and lose themselves in the crowd.',
  rest:'You both wake up having dreamed the same thing. Neither can remember what it was.',
  hurt:'“You’ve got to look after yourself now.” Tuesday holds out a hand, palm uppermost. It is perfectly, terribly unmarked.',
  meal:'You’re going to get a spoonful of soup in the eye if Tuesday doesn’t stop trying to feed you at the same time.',
  laugh:'For the first time you get the giggles without Tuesday immediately following suit. They get them later. It’s a shock to hear how different the sound is.'
 }
}
export const names=Object.keys(cast)
export const fromHall={S:'sella',M:'moth',J:'joa'}
export const fromGlass={Pike:'linn',Fig:'lace',Veil:'viol'}
export const halls=['inn','free','court','high','sun','still','sky','vine','ink','steppe','quay','market','green','pass','pairHall','miStair']
export const ranks=(c)=>({heart:c.rank('heart'),guile:c.rank('guile'),lore:c.rank('lore'),craft:c.rank('craft')})
export function allowed(c,k){
  const {pair,mirror}=c.state.flags
  if(cast[k].meet)return true
  if(Object.values(fromHall).includes(k))return !!pair?.away&&fromHall[pair.away]===k&&!pair.split
  if(k==='tuesday')return mirror?.twist==='citizen'
  return !!mirror?.end&&fromGlass[mirror.vows?.hand]===k
}
export const traits=o=>Object.entries(o).map(([k,v])=>'+'+v+' '+k).join(', ')
export const worth=(c,k)=>!!c.state.bag[k]
export function owned(c,tag,backup){
  const ids=c.tagged(tag).filter(k=>k!=='key'&&k!=='coin'&&!c.wears(k))
  return ids.includes(backup)?backup:ids.find(k=>c.items[k].value>0&&c.items[k].value<=6)||backup
}
export function friend(f,k=f.active){return f.roster[k]}
export function affection(p,n=1){
  p.trust=Math.max(0,Math.min(12,p.trust+n))
}
export const label=(p)=>p.trust>=9?'devoted':p.trust>=5?'close':p.trust>=2?'friendly':'guarded'
export const init=()=>({roster:{},reserve:3,active:'',page:'',combinations:{}})
export const newRecord=()=>({trust:1,met:{},answered:{},saw:{},memory:{},story:0,stops:[],days:0})
export const name=c=>cast[c.f.active].name
// A scene is a sequence of stages. Reuse conversation tools and talent gates with any crew.
export function chapter(c,add,title){
  const f=c.f,p=friend(f)
  return function choose(id,line,text,next,options={}){
    const {test,require='',stat='',n=0,mark,give,trust=1,hours=1,cost={},hint='',xp,run,once,when=true}=options
    if(!when||once&&p[id])return
    const gate=test!==undefined?!test&&require:stat&&c.rank(stat)<n?stat[0].toUpperCase()+stat.slice(1)+' '+n+' required.':''
    add(id,line,{group:title,hours,cost,hint,disabled:gate||''},()=>{
      p[id]=(p[id]||0)+1
      if(next!==null)p.story=next
      affection(p,trust)
      c.log(typeof text==='string'?text:text())
      if(xp)c.xp(xp,2)
      if(give)for(const [k,v] of Object.entries(give))c.give(k,v)
      if(mark){p.ending=id;c.mark(id,mark)}
      run?.()
    })
  }
}
