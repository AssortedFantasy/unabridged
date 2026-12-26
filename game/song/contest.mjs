// One encounter per port, plus the woman on the far side. Each stanza
// corresponds to a sign. The reply is chosen before the insult is finished.
import {circles,signs,towns} from './tales.mjs'
import {trained,projection} from '../speech/voice.mjs'
const rivals = [
  {
    name:'Juice', rank:'the cook of the muster house', goal:8, ban:0,
    intro:'Juice holds an onion under one arm and cuts it open with a thumbnail. The knife he wears between his teeth is for appearances. At the first smell of the onion everyone in front of him begins to weep.',
    leads:['You’re hungry, friend. I can see it from here.','A question for our guest.','I smell something turning.','One more helping before you go.'],
    attacks:[
      'You came for a taste of my cooking. Who told you we were feeding strays?”',
      'When did they start paying shore lice a share of the catch?”',
      'If I gave you the heel of a loaf you’d have to wait for it to go soft. Where do you keep your teeth?”',
      'You’ve sucked the egg and now you’re back to see if the shell has laid another.”'
    ],
    retorts:[
      'Juice gave me a bowl of his broth. I went home and made a good soup of the bowl.',
      'Oh, the boats put out in a hurry when Juice is seen coming aboard with his pot.',
      'You keep a knife in your teeth to persuade the poor beasts they died of a wound.',
      'Hold one of his eggs to your ear. You can hear the hen saying how sorry she is.'
    ],
    secret:'The cook spent the winter feeding his old father from the officers’ table. The officers have been issued a warrant for whoever ate the ham.',
    dirt:'The old man smells of cloves and honey. Tell me, Juice, what part of a pig is that?',
    cruel:'Two little flashes of red cloth behind the kitchen. Juice sets off at a run. The onion rolls off the edge of the steps.',
    decent:'He takes the knife out of his mouth. “My father once fed me through the gap in the stocks. You’re welcome at our fire any day.”',
    prize:'Juice fills your water skin for the reef. One extra paddle every voyage.',
    repair:'Buy the ham outright',cost:{coin:6},
    pardon:'The old man is entertaining all the other prisoners with an account of an excellent meal. You walk home on either side of him. Juice holds up a cloth to keep the sun off his head.'
  },{
    name:'Little Copper',rank:'the wedding assessor',goal:9,ban:2,
    intro:'Little Copper has weighed so many little silver rings in his fingers that he can tell how long you’ve been married by the wear on the inside of one. He rubs your knuckle and raises one eyebrow.',
    leads:['Have I seen this one’s papers?','Now to the property.','I put it to the families.','My finding, in full.'],
    attacks:[
      'No dowry. A pot with a hole under it. A little flake of salt where there ought to be a house.”',
      'They say you bring a whole boat. Who’s got the other end of the plank?”',
      'By that mark on your neck I’d say you’re promised already. I hope the dog was a good catch.”',
      'Bride on a half shell. Suitable for frying. Take away at once.”'
    ],
    retorts:[
      'Copper can tell you the weight of a wedding. His own came to less than the price of the cake.',
      'When he took his first wife rowing he kept the blade in its wrapper. In case he had to take it back.',
      'You can tell by the dents in his forehead exactly how many times a good woman has turned him down.',
      'There’s a little red comb on the assessor’s head. Now we know who’s been laying the wedding tax.'
    ],
    secret:'Two grandmothers have been together for forty years without paying the bed tax. Copper has been passing them off as the same woman on the strength of a skirt they share.',
    dirt:'How many old women does it take to fill up your book? One to put on the skirt and one to step out of it.',
    cruel:'The old women refuse to be parted. Copper sits down in the doorway between them, counting out the contents of his purse.',
    decent:'“There’s a difference,” says Copper, “between what a thing weighs and whether you can carry it.” He takes you to meet two very distinguished old women.',
    prize:'Copper teaches you to read the ring finger. One more free look in every flyting.',
    repair:'Pay the last year’s bed tax',cost:{coin:4,cloth:1},
    pardon:'The assessor obligingly moves the date of marriage to last year. They use the cloth to make two skirts, one long and one short. You’re invited to the wedding.'
  },{
    name:'Red Heel',rank:'the shipyard poet',goal:9,ban:1,
    intro:'Red Heel has the small feet of somebody who grew up wearing the same pair of shoes. He sits on a plank that shakes constantly as the saw works through it. His hands hold two black knots of hair which appear to be attached to the head of his little sister.',
    leads:['Look what they’ve sent me for my trouble.','Now I can see what we’ve got here.','Somebody write down the damage.','Here’s what I’ll put on the bill.'],
    attacks:[
      'A tongue like a spoon. Wide at the tip and just as much use upside down.”',
      'A rudder of rotten pine, full of little white worms. Has it come to work or to fish?”',
      'Another apprentice with just enough skin on the back to make me a pair of gloves.”',
      'The egg that wouldn’t hatch and in the end the hen just picked up her skirts and left.”'
    ],
    retorts:[
      'Red spent his wages on a fine painted bowl. Turn it upside down and that’s where he lives.',
      'He built me a boat with two bows. She goes like the wind in both directions at once.',
      'He said he knew how to use a saw. I asked him to swear it with both hands up. That was the end of that.',
      'Inside that great head is a small yellow bird walking round and round looking for some way out.'
    ],
    secret:'The caulkers have a language of their own for bad work. When they saw the new bows of the expedition boats they called Red’s whole family to the yard. His father was the foreman. He had never learnt to read a line.',
    dirt:'So that’s why the forty went round in a circle! Your father was holding the chart by the wrong end.',
    cruel:'Even the little sister knows what you mean. Her head turns sharply. Long before her brother lets go, one of the knots has come undone.',
    decent:'He slides a cedar block out of a shaving basket. One face bears an impression of a blue sash, the other half an officer’s signature, carefully reversed. “This was going to go on a piece of work my father made. I think you could do better with it.”',
    prize:'Take a stolen printer’s block. Use ink to reach two circles at once.',
    repair:'Replace the broken bows',cost:{wood:2,rope:1},
    pardon:'For a whole afternoon you hold the plank steady while the old man works it down to a line with a tool the size of your little finger. In the end you have to admit you can’t even see the join.'
  },{
    name:'Captain Sil',rank:'the youngest daughter of the fleet',goal:10,ban:2,
    intro:'Her braids have gone to the barber. On the bare skin behind her ears you see the white beginnings of little wings. Two boys sit ready with a brush and a pot of oil to smooth them down.',
    leads:['Put your hand on your heart and repeat after me.','Louder, recruit.','Eyes front for the next article.','Now swear the last and most important thing.'],
    attacks:[
      'I undertake to serve at every table and to lick every plate from the rim to the middle.”',
      'I solemnly promise, when called upon to pull, to go and do something disgusting over the side.”',
      'I shall remember to fall face down in the surf. It saves the fleet a shroud.”',
      'I shall report to the quartermaster any unusual swelling in the region of my head.”'
    ],
    retorts:[
      'Captain Sil keeps a very tight table. Nobody can reach their knife to cut her throat.',
      'They put her at the head of the fleet. Then they saw the bird droppings and moved her to the rear.',
      'She’s been under fire and she’s got a fine blister to prove it. Stand back from the stove next time, Captain.',
      'All through cadet school she was top of the class for sitting very still on a big round stone.'
    ],
    secret:'A captain in the sighting service grows wings when she has seen a ship and failed to report it. Sil’s mother flew away before the boy at the brush was born.',
    dirt:'Pin the wings down with your pretty blue sash. Is it your mother’s ship that sails so quietly past in the night?',
    cruel:'The boys put the brush down. An officer steps forward to take Sil’s arm and for one mad moment she is aloft, her face stretched in a look of absolute pleasure. They fetch her back with a net.',
    decent:'“When I was ten I could give a bearing on a black hull at midnight. That morning I was almost nineteen. I saw the wives come back to the weather side of the reef. Nobody else did. I have made sure of it every day since.”',
    prize:'Sil teaches you the last bearing. Land directly on the inner shore from the comb of rocks.',
    repair:'Cut the captain out of her net',cost:{oil:1,knife:1},
    pardon:'A knife wedged under the sill, a smear of oil across one shoulder and she is out. You find her three days later, asleep in a little house the boys have built out of old brushes.'
  },{
    name:'Plait',rank:'the girl born on an empty boat',goal:11,ban:1,
    intro:'She has taken off her working clothes and put on a pair of sea boots with the toes turned up like the prows of little ships. To your surprise she holds a hand out for balance. The youngest person on the island has never had to walk very far.',
    leads:['Tell me if it’s true what I’ve heard about people from the outside.','And is this true too?','Wait. Somebody told me a better one.','This one I thought of all by myself.'],
    attacks:[
      'That they have teeth in the back of the head to eat what they won’t share with the neighbours.”',
      'That they walk on their hands when they come to a puddle because they think their arms are oars.”',
      'That they cut the tongue in two at birth so a fellow can lie with both sides of his mouth.”',
      'That they buy their children by the dozen, the little ones at the bottom under the straw.”'
    ],
    retorts:[
      'It’s true about the teeth. We had to grow a new set when we bit into one of your mother’s cakes.',
      'It’s true about the puddles. A person ought to know when she’s approaching your bit of the world.',
      'It’s true about the tongue. A fork is the only thing to eat your soup with.',
      'It’s true about the children. Only we have the sense to take them out of the box before they’re grown.'
    ],
    secret:'Every night she scrapes a little farther through the bottom of a boat so her mother can’t take it to sea. The other wives are making a new boat in their spare hours, a plank at a time.',
    dirt:'We had a girl like you in my town once. The bottom fell out of her boat and her mother went off in a better one.',
    cruel:'Her mother takes one look at the soles of her feet and fetches a bucket of warm water. From each heel she picks a long thin splinter. Nobody speaks to you for a long while.',
    decent:'“If I ever went to your country I’d tell everybody you’re a very good liar.” She sticks one of the high prows out. Under the boot a bark picture of a house, the sort with a roof that goes up to a point. “Is this right?”',
    prize:'Plait will speak for you at the well and show you the way back to her house.',
    repair:'Make a pair of lasting shoes',cost:{cloth:1,salt:1},
    pardon:'Every day she walks a little further. One day she goes all the way round the island and comes home wearing the shoes on her hands. “Look. I’m a foreigner.”'
  }
]
const where=['songSteps','songFloat','songSlip','songLamp','songCleft']
const group='Flyting'
const board='Name and shame'
const rankOf = c=>where.indexOf(c.at)
const cases = [
  'A bowl of hot food feeds the rower. Bowl beats oar.',
  'An oar rubs a callus over the scar. Oar beats scar.',
  'A scar shows what came out of the shell. Scar beats egg.',
  'An egg fills an empty bowl. Egg beats bowl.'
]
function open(c,p) {
  const f=c.f,r=rivals[p],deck=[0,1,2,3],cards=[]
  while(deck.length) cards.push(deck.splice(c.rand(deck.length),1)[0])
  const first=c.rand(2)
  f.match={p,cards,first,read:false,looks:1+Number(c.rank('guile')>=3)+Number(f.friends[1]),pts:0,hand:[0,1,2,3],used:false}
  c.log(r.intro+'\n\nWin '+r.goal+' cheers in four exchanges. You must start speaking before the insult is finished. '+cases.join(' '))
}
const cardNo = m=>4-m.hand.length
export function faces(m) {
  const j=cardNo(m)
  if(m.read||j%2===1) return [m.cards[j]]
  const pair=m.cards.slice(j,j+2)
  return (m.first+j/2)%2?pair:pair.reverse()
}
const score = (a,b)=>a===b?2:(a+1)%4===b?3:(b+1)%4===a?0:1
function reward(c,p) {
  const f=c.f
  f.friends[p]=true
  if(p===2) c.give('songBlock')
  c.log(rivals[p].prize)
  if(f.friends.every(Boolean)){
    c.mark('mend','Made peace with all five rivals')
    c.give('songRope')
    c.log('Five knots on a piece of rope that has been spliced by five pairs of hands. You can always find a welcome at the end of it. One turn takes you to any post.')
  }
}
function finish(c,m) {
  const f=c.f,r=rivals[m.p],p=m.p
  f.match=null
  if(m.pts<r.goal) {
    if(p<4) f.black[p]=r.ban
    c.xp('guile')
    c.log(m.pts+' cheers. '+r.name+' takes your place on the float. '+(p<4?'The '+circles[r.ban].toLowerCase()+' will be harder to sway until you win a rematch.':'You can try again.')+'\n\nA little boy squats down beside you. “I know what you should’ve said about the '+signs[m.cards[0]]+'.” He cups a hand to your ear. It would have brought the house down.')
    return
  }
  c.xp('guile',2)
  if(p<4) f.black[p]=null
  const first=c.mark('duel'+p,'Took '+r.name+' in four exchanges')
  c.log(m.pts+' cheers! The judges lift your foot and put it down in the winner’s footprint. They could have found a bigger winner last time.')
  if(first){
    c.give('coin',m.used?10:5)
    f.exposed[p]=m.used
    const consequence=p===4&&f.boats[1].status!==0?'Plait sits down and takes off her boots. In the sole of each foot, half buried in the skin, a long splinter from her mother’s boat. She turns her back and starts the slow work of getting them out.':r.cruel
    c.log((m.used?'The office pays ten coin for the information. ':'Five coin from the collection. ')+(m.used?consequence:r.decent))
    if(!m.used) reward(c,p)
    if(rivals.every((_,i)=>c.done('song:duel'+i))){
      c.mark('crown','Last tongue standing in the Pith Sea')
      c.log('Five little dents along the edge of a silver tongue. Each of the judges has had a bite to make sure. They hang it from your belt.\n\nOn the way down to the water you hear a small child doing both sides of your first bout. You stop to listen. The child gives you a much better ending.')
      c.give('songTongue')
    }
  } else c.give('coin',2)
}
const cheers=[
  ['It comes out wrong. Somebody makes the noise of a duck in trouble.',
    'A single cheer from under the float.',
    'Two good cheers. The second rises out of the first.',
    'Three cheers. On the third a boy falls into the water and has to be handed up by the hair.'],
  ['The judges politely wait for the rest of it.',
    'One woman thinks it over and gives you a cheer.',
    'Two cheers, one in a very high voice indeed.',
    'Three cheers. You can feel the third through the soles of your feet.'],
  ['A man down the front offers to lend you a better one.',
    'A cheer from the little ones. One of them asks what it means.',
    'Two cheers. The judges take a moment to separate them.',
    'The old women lead off. Three cheers in wonderfully good time.'],
  ['Quite a long silence before they start counting.',
    'One last cheer. You hear a ring strike the bottom of the collection bowl.',
    'Two cheers, a breath apart. The judges put their heads together.',
    'Three cheers. The last one keeps going until a judge has to stand up.']
]
function play(c,m,i) {
  const r=rivals[m.p],j=cardNo(m),k=m.cards[j],n=score(i,k)
  m.pts+=n
  m.hand.splice(m.hand.indexOf(i),1)
  m.read=false
  c.log(r.name+' · “'+r.leads[j]+' '+r.attacks[k]+'\n\nYou · “'+r.retorts[i]+'”\n\n'+cheers[j][n])
  if(!m.hand.length) finish(c,m)
}

export function face(c) {
  const m=c.f.match,p=rankOf(c)
  if(!m||m.p!==p) return
  const r=rivals[p]
  return r.name+' · '+(1+cardNo(m))+'/4 · '+m.pts+'/'+r.goal+' cheers · '+m.looks+(m.looks===1?' look':' looks')+' left\n\n“'+r.leads[cardNo(m)]+'”\n\nComing next · '+faces(m).map(k=>signs[k]).join(' or ')+'. Each side uses each sign once. Beat a sign for 3, match it for 2, miss by two for 1 or lose for 0.\nBowl beats oar beats scar beats egg beats bowl.'
}

export function flyte(c,add) {
  const p=rankOf(c),f=c.f,m=f.match,r=rivals[p]
  if(m) {
    if(p===m.p) {
      const opts=faces(m)
      if(!m.returned&&m.hand.length<4&&m.hand.length>1&&(trained(c,2)||c.rank('guile')>=4||c.done('heist:returned2'))){
        add('turn','Cut in with a question',{group:'Right of reply',hours:0,hint:'Move the last planned insult up to the present and reveal it. Once in each contest.'},()=>{
          const j=cardNo(m)
          m.cards.splice(j,0,m.cards.pop())
          m.returned=true
          m.read=true
          c.log('“Is this going anywhere? Give us the end of it so we can find our way home.” '+r.name+' narrows both eyes. You have to ask a second time. The crowd helps.')
        })
      }
      if(!m.encore&&cardNo(m)>1&&(projection(c)>0||trained(c,0)||c.done('stage:house')))add('echo','Give the back row a turn',{group:'Right of reply',hours:0,hint:'The crowd supplies an extra cheer. Once each contest.'},()=>{
        m.pts++
        m.encore=true
        c.log('“Give the people in the back a chance.” You put the flat of your hand to your ear. A good honest roar from the last row. One cheer.')
      })
      m.hand.forEach(i=>add('jab'+i,'Answer with the '+signs[i],{group,hours:0,
        hint:opts.map(k=>'Against '+signs[k]+' +'+score(i,k)).join(', ')+'. “'+r.retorts[i]+'”'},()=>play(c,m,i)))
      if(opts.length>1) add('look','Watch the lips',{group,hours:0,hint:'Find the next sign before committing to an answer.',disabled:m.looks?'':'Out of looks.'},()=>{
        m.read=true
        m.looks--
        c.log('The lower lip shoots out, the tongue curls back. You have it. '+signs[m.cards[cardNo(m)]]+'.')
      })
      if(!m.used&&!c.done('song:duel'+p)&&f.secret[p]&&cardNo(m)===3) add('spite','Expose '+r.name,{group,hours:0,
        hint:r.dirt+' Four extra cheers and extra coin for a win. Lose their friendship until you make amends.',
        disabled:m.pts+4+score(m.hand[0],m.cards[3])<r.goal?'Even the scandal won’t win it.':''},()=>{
          m.pts+=4
          m.used=true
          c.log('You cut in. “'+r.dirt+'” Four cheers from the men with purses at their belts.')
          play(c,m,m.hand[0])
        })
    }
    add('yield','Leave the ring',{group,hours:0,hint:'Drop the contest without penalty.'},()=>{
      f.match=null
      c.log('You raise two fingers. They carry on in your absence, arguing both sides of the case.')
    })
    return
  }
  if(!r) return
  if(f.exposed[p]){
    add('pardon',r.repair,{group:board,cost:r.cost,hint:r.prize+' Restore the friendship to challenge again.'},()=>{
      f.exposed[p]=false
      c.log(r.pardon)
      reward(c,p)
    })
    return
  }
  add('flyte',(c.done('song:duel'+p)?'Challenge again · ':'Trade insults with ')+r.name,{group,hours:2,
    hint:r.rank+'. Win '+r.goal+' cheers in four exchanges.'+(p<4?' A win helps all your poems here.':'')},()=>open(c,p))
  if(!c.done('song:duel'+p)) add('pry',(f.secret[p]?'Recall the gossip about ':'Ask round about ')+r.name,
    {group:board,hours:f.secret[p]?0:1,hint:'Learn a dirty trick to play on the last exchange.'},()=>{
      f.secret[p]=true
      c.log(p===4&&f.boats[1].status!==0?'Every night Plait scraped a little farther through the bottom of her mother’s boat so she couldn’t take it to sea. The other wives made a new boat in their spare hours, a plank at a time. It sailed without her.':r.secret)
    })
}
export const duelTown = p=>towns[p]||'the inner shore'
