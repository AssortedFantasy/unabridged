import {calling,action,names,recollect} from './hearth.mjs'

// These are reactions to things actually done out in the world. Each detail
// is heard once. Omit an echo entirely if its shift is already available.
const acts={
  'hungerpit:soup':['root','You pull the meat out on a pin. A bare patch in the garden wall, and the sharp cool smell of ivy. You made Bet swear she would never tell Will what was in the pot.'],
  'hungerpit:lark':['bed','Four of you asleep under the warm side of a cow. In the night it was the smell of her milk that kept waking you up.'],
  bake:['crust','Beck puts the lame one on the floor to cool. You know that if you lift it now there will be a second loaf, flat and very black, in the imprint it leaves.'],
  spin:['hem','You’ve spun the thread thick at one end again. They used to pay you for it that way. A welt in a skirt was a place to keep things.'],
  wood:['root','You look underneath the stump before you lift it. Even now, with the axe in your hand and your dinner paid for, you have to look.'],
  herb:['herbs','There is a dark strip of ditch water under the nails of your left hand. You see Bet’s hand in the same place for a moment.'],
  salt:['tide','Your heel cuts the edge of a buried channel and little silver fry begin to pour through it. In Rill you could feed a whole house out of a hole like that.'],
  ore:['ash','You have sorted the black stones into fuel and everything else. The overseer tips both piles back together and shows you the red streak in the ore again.'],
  fish:['tide','The hook goes into your thumb. You keep fishing for some time with your thumb in your mouth before you remember you can afford to stop.'],
  oil:['ash','When they take the cake off the press and throw it down for the sheep, your mouth fills so quickly you have to turn your head to spit.'],
  smelt:['ash','At this heat you could do a side of mutton in a minute. There’s a part of your mind that goes on pricing the heat in meat.'],
  'sell:bread':['price','You have sold bread out of your own hand. For a little while you can’t bring yourself to look at the penny.'],
  'buy:bread':['price','You turn the loaf over to take the weight of it. The woman watches your eyes and puts another piece on the scales.'],
  'sell:knife':['tooth','When the knife leaves your hand your tongue goes straight to the broken tooth. A sudden certainty that you’ll never get another.'],
  'eat:bread':['tooth','You take an extra swallow to clear your mouth of the taste of straw. There was no straw in the bread.'],
  'eat:fish':['tide','You keep picking at the head long after the others have cleared their plates. There are two good little pieces of meat behind the eyes.'],
  'feast:eat':['crust','For a second you want to take your plate round the back, out of sight. Someone in this house is bound to want some.'],
  'march:seed':['hook','You split a husk twice with the nail of your thumb. The grain inside is good. You’d know the bad stuff in the dark.'],
  'march:well':['bed','You bend and drink a second time. There is a way to lie down with your belly full of water so that you can sleep a long time before the ache comes back.'],
  'march:gatherOats':['hook','For a few seconds you can see every bird in the field. Your good hand has closed on the grain. You will break a wing before you give any of it up.'],
  'march:take':['root','You put the offal to one side even before you take the meat. The dogs are long dead, but you remember their spot in the yard.'],
  'rat:rise':['tooth','A stiff piece of wax has found its way into your mouth. You have been chewing it, quite angrily, with the good teeth.'],
  'go:feastHouse':['crust','There is too much good food in this house. You feel the edge of a sharp rage that has no business here.'],
  'go:plotYard':['hook','You see the scattered grain before you see the house, and the places it will wash down to in the rain.'],
  'go:grSteps':['bed','Faces at the windows. A little hand comes up to wipe the mist off one of them. You remember a winter spent breathing the same air over and over again.'],
}
const bread={
  field:'You slit the side of the loaf. Good flour. You bend for the pale crumbs on the ground before you have swallowed your mouthful.',
  bear:'You put the whole heel in at once. You could sleep a day on that alone. You know exactly how it feels to try.',
  ford:'You break off a little piece and see how long it floats. A chain of little rings crosses the water. You could have a night’s fishing here.',
}
const sleep={
  field:'In your sleep you are running a hook in under the roots of the fallen crop. It catches on something and won’t come loose. When you wake your good hand is full of sheet.',
  bear:'You wake with a hand over your mouth to hold the warmth in. You know how small a space four people can sleep in, given good reason.',
  ford:'An oar knocks under your bed all night. You get down to see what it’s caught in. The floor is dry.',
}
export function ordinary(c,a,previous) {
  const f=c.f,id=a.id
  if (f.house.week>=7) return
  // Only a successful shot leaves offal. An escaped animal or a field
  // drawing can instead disclose the old run before the seventh supper.
  if(id==='march:take'||id==='march:record'){
    const quarry=previous.flags.march.hunt.game
    const meat=quarry==='fish'?'fish':'marchHaunch'
    if(id==='march:record'||c.count(meat)<=(previous.bag[meat]||0)){
      if(!f.run&&['deer','hare','fox','goat'].includes(quarry)&&!(f.house.week===6&&f.house.decided)){
        f.run=true
        c.log('You see where it went. A place under the hedge worn smooth by many feet. You used to climb over the hedge at Rill, until the last week when you learnt another way. You remember what the hare did on the seventh night.')
      }
      return
    }
  }
  let pair=acts[id]
  const j=calling(c)
  if (id==='rest') pair=[j==='field'?'hook':j==='ford'?'tide':'bed',sleep[j]||'You have taken your shoes to bed with you. You find one of them under your head when you wake. There was always someone waiting to take them.']
  if (id==='bake'&&j) pair=[j==='field'?'crust':j==='ford'?'tide':'bed',bread[j]]
  if (id==='path:use'&&j) pair={
    field:['hook','You know how to take the low stems by the throat and lift them into the hook. For a moment you are in the last good field at Rill.'],
    bear:['bed','The first loaf goes down so quickly it frightens you. You force yourself to eat the second in little pieces.'],
    ford:['tide','The line pulls and you take a turn round your wrist. There is always a moment with a heavy net when you are afraid it’s a person.'],
  }[j]
  if (id.startsWith('march:eat')) pair=['tooth','You take a little out of your mouth with your fingers in case you want some more later. You stare at it, sitting in the palm of your hand.']
  if (!pair||f.heard.includes(id)) return
  f.heard.push(id)
  recollect(c,pair[0],pair[1])
}

const after=[
  null,
  {
    dead:['inn','The woman who took Bet’s comb is staying in the room over yours. The comb lies on the window ledge in plain view. A single long white hair winds through three of the teeth.'],
    across:['still','Bet is down at the fair water tap, wringing out the washing. The first time you speak she nods for you to go ahead and use the tap. When you say your name a second time she flings the shirt away from her.'],
    out:['market','Your mother has her hands in the flour again. She stands at the back of Nan’s stall feeling the meal between her fingers. She can tell a grubby stone from a good one without looking.'],
    separated:['pass','At the bad turn you see a woman trudging up the hill with her shoes on a string round her neck. You know who it is by the way she holds her skirts up on one side, though neither of you will admit that you stopped to stare.'],
  },
  {
    dead:['woods','A tree has grown in right over the fork of the iron crutch Nell used. You sat beside her in the shade here the year the crutch was new. You don’t know who brought it back and put it in the tree.'],
    across:['quay','Nell is the woman they lift up out of the ferry and onto the high stool at the steps. She makes her living keeping count of the sacks that go through the boat. She will not take her eyes off them when you speak.'],
    out:['free','There is a long bench under the awning. Nell is stretched out at the far end of it with her leg bared to the knee. Somebody is painting red berries on the stiff white leather of her boot.'],
    separated:['mine','She has got work putting the day’s wage in little strips of linen, with a red thread round each for the men who can’t stay the whole shift. She knots one fast round your finger. It hurts. She wants it to.'],
  },
  {
    dead:['green','There is a little heap of things down at the hedge where the traders turn out the pockets of old coats. You find Will’s front-door key on a string of plaited hair. One of the teeth is filed just as you did it for him.'],
    across:['coast','A man in a dry old boatshed is trying to do up his shirt buttons with a hand that doesn’t open right. He used to ask you to do it for him. He will not ask you now.'],
    out:['vine','A man is standing halfway up a vine ladder, dropping the white grapes into his open shirt. When he looks down you can see the milk tooth he never lost. You had forgotten about that tooth. It finishes you.'],
    separated:['ruin','Will kneels at the foot of the wall, blackening another man’s boots. The whole time you speak he goes on with the little brush, working the grease into the split round the heel.'],
  },
]
export const where=(f,i)=>after[i][f.house.where[i]]
export function kin(c) {
  const f=c.f
  return [1,2,3].find(i=>!f.parted[i]&&where(f,i)[0]===c.at)
}
function response(f,i) {
  const h=f.house
  if (f.end==='master') return [
    '','“Put that hand in your pocket,” Bet says. “I can see what you’ve got on your finger.”',
    'Nell takes one look at the signet and begins to laugh. She has to put her hand on her leg to stop it shaking.',
    '“He always did like you,” Will says. “I used to pray every night he’d come and take you.”',
  ][i]
  if (i===1&&h.acts.includes('names')) return 'She asks what you can remember about the three names. Her memory of the third is different from yours.'
  if (i===2&&h.acts.includes('inside')) return '“All that flour,” she says. “Tell me again how much you put in your own mouth.”'
  // A relative evacuated before the sixth supper had no bowl to turn down.
  const missed=h.nights.filter((n,w)=>(w<5||h.where[i]!=='across')&&n.food[i]===0&&n.life[i]>0).length
  if (missed>=2) return '“Do you remember how you used to turn the bowls down? There are days when I can’t get the sound out of my head.”'
  if (h.where[i]==='across') return [
    '','“I kept trying to call back to tell you about the key. You heard me, didn’t you?”',
    '“I had my leg stuck straight up. The woman on the door said she could use it for a mast.” Nell puts her head back and laughs.',
    '“For years I thought you pushed me because I ate too much.” He does up the last button. “I could have swum back.”',
  ][i]
  if (i===3&&h.vow==='alone') return '“We took your tracks up as far as the mill. You had one sole with a hole in it. We lost it in the water.”'
  if (i===3&&h.vow==='run') return '“When I got through the hedge the hare was still there. Sitting up on its back legs. I thought it was going to count us.”'
  if (f.end==='river') return '“Tell me about the man you killed. Did he know why?”'
  return ['','“You’re very thin,” she says, just as she used to say it before there was reason to be thin.',
    '“Do you eat enough?” she asks. The question is so naked you look about to see who else has heard.',
    h.acts.includes('horse')?'“You had a piece of horse in your hat,” he says. “I used to think about it at night.”':
      h.acts.includes('drag')?'“Brisk,” he says. “God knows why I can remember what they called the horse. What was the name of the lad?”':
        '“We ate cake that week,” he says. You don’t tell him what paid for it.'][i]
}
function memoryAtDeath(h,i){
  const n=h.nights.find(n=>!n.life[i])
  if(!n||n.food[i])return ''
  const home=n.left?'After supper you still had '+n.left+' dry '+(n.left===1?'meal':'meals')+' in the house.':''
  const outside=n.outside?'You remember the tap on the shutter. Someone across the lane ate that night.':''
  if(!home&&!outside)return ''
  return ['','Bet’s bowl stayed upside down.','You can hear Nell turning her spoon over on the bare table.','Will ran his finger round the empty bowl, looking for the crack.'][i]+' '+[home,outside].filter(Boolean).join(' ')
}
export function lastText(c) {
  const f=c.f,i=kin(c)
  if (i) return [where(f,i)[1],f.house.where[i]==='dead'?memoryAtDeath(f.house,i):response(f,i)].filter(Boolean).join('\n\n')
  if (f.parted.filter(Boolean).length===3) return f.word?
    'For a long time after that you go on hearing it in your own voice. “'+f.word+'”':
    'It’s time to eat. The next person who asks where you come from is waiting for you to finish.'
  return [
    'What remains of Rill',
    ...[1,2,3].filter(k=>!f.parted[k]).map(k=>names[k]+' · '+c.place(where(f,k)[0]).name+(f.house.where[k]==='dead'?' · something left behind':'')),
    f.end==='master'&&!f.collection&&'Your first order is waiting in the Red Cantons.',
  ].filter(Boolean).join('\n')
}
export function last(c,add) {
  const f=c.f,i=kin(c)
  if (i) {
    const meet=action(add,names[i])
    const settle=(key,label,hint,text,options={})=>meet(key,label,hint,()=>{
      f.parted[i]=key
      c.log(text)
      if (key==='carry') c.give(['','hungerComb','hungerBrace','hungerKey'][i])
      if (key==='feed') c.xp('heart',4)
      if (key==='truth') c.xp('lore',4)
    },options)
    if (f.house.where[i]==='dead') {
      settle('carry','Take it with you','Keep the last thing of '+names[i]+'’s. Permanent.',[
        '', 'You take the comb without knocking. That night you put it through your own hair until you draw blood.',
        'You saw through the fork on both sides. There are years of growth between the two pieces of iron. You leave the wood in.',
        'The woman charges you a penny. You buy it out of her hand before she has time to look at you.',
      ][i],{cost:i===3?{coin:1}:{}})
      settle('leave','Leave it for someone else','Walk on. Permanent.','You put your hands in your pockets so that if you want to change your mind you will have to get them out again first. It proves just enough.')
    } else {
      settle('feed','Order two plates','Two loaves. Share the one meal. +4 Heart XP. Permanent.',[
        '', '“Slowly,” she says. A moment later you have to say it to her. It takes the better part of an hour to get through the two loaves.',
        'She has got very good at doing things one-handed. She butters your bread for you while she eats her own. It is the last thing she does for you.',
        'He takes his half of yours and gives you your half of his. You eat in silence. Then you clean your knives and put them away.',
      ][i],{cost:{bread:2},hours:1})
      settle('truth','Tell the worst part','Recall the empty bowls. +4 Lore XP. Permanent.',[
        '', 'Your mother gets up in the middle of it and goes out. You run after her, and for a hundred yards or so you are walking very fast together, mouths open, not a word coming out.',
        'Nell won’t let you leave any of it out. Afterwards she asks you to help her down. She puts her full weight on your arm for just a second and then she is off.',
        '“That’s funny,” Will says. “I’ve known that all my life.” You go on to the end, although you believe him.',
      ][i])
      settle('deny','Deny you know them','Take the road alone. Permanent.','It takes two attempts. Then you see it take hold in the other person’s face. You have the most terrible feeling of relief.')
    }
    return
  }
  if (!f.word && f.parted.filter(Boolean).length===3) {
    add('word','Answer the stranger',{group:'The place you come from',hours:0,hint:'Give any answer. It stays with you.',input:{label:'Where do you come from?',initial:'Rill',limit:48}},answer=>{
      f.word=answer||'I forget.'
      c.mark('word','Answered the question at the end of the road')
      c.log('“'+f.word+'”\n\nThe man puts his fork down. He has something to say about the weather there. You let him talk. You would like to finish your food while it’s hot.')
    })
  }
}
export function order(c,add) {
  const f=c.f
  if (f.end!=='master'||c.at!=='vine'||f.collection) return
  const order=action(add,'The captain’s first order')
  order('collect','Take the family’s grain','The grey house. Eight bread, twelve coin. Your mark on the back of his ring.',()=>{
    f.collection='took'
    c.give('bread',8);c.give('coin',12)
    c.mark('collect','Emptied the grey house')
    c.log('A woman follows you down the road with the open sack in her hand, asking you to put back enough for the youngest one. Even after the wagon turns out of sight you can hear the hard slap of her shoes coming down the road after it.')
  })
  order('instead','Put in your own sacks','Supply four loaves. Leave the grey house alone and keep the signet.',()=>{
    f.collection='paid'
    c.mark('instead','Paid Rusk out of your own bread')
    c.log('The clerk raises an eyebrow at the quality of the bread. He has an onion with it for his dinner. You know perfectly well there’ll be another order in the morning.')
  },{cost:{bread:4}})
}
