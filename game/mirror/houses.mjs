import {tryst} from './intimate.mjs'
import {atHouse,keys,actor,other,people,houses,like,gain,sum,clue,count,talk,feud} from './shared.mjs'

function letter(c,k,n=2){
  const f=c.f
  gain(c,k,n)
  f.letters[k]=actor(f)
  c.log(houses[k].name+' hands '+people[actor(f)]+' the letter of '+k+'. '+Object.keys(f.letters).length+' of four letters. Two will open the masquerade on the stair.')
}
const dispatch=[
  ['cut','Cut high','A cavalryman’s cut from ear to hip. Beat the thrust.','She turns the flat of the sabre towards you. Hard work coming at that from above.'],
  ['thrust','Thrust low','In under the guard. Beat the parry.','The point drops to your knee and comes up again.'],
  ['parry','Parry and bind','Stop her cut and take the wrist.','Her right shoulder lifts an inch beneath her coat.']
]
function pike(c,add){
  const f=c.f,group='An education in arms'
  if(!f.salute){
    talk(c,add,'salute',f.tue?'Present my compliments to the marshal':'Ask Linn about the hunt',
      f.tue?'She has a picture of me hanging in the place of honour over the stove. Me in the uniform of a junior target, with my little tin breastplate on and a bow of orange ribbon round my neck. How charming to be remembered.\n\n“You used to be a fair hand with a sabre, Tuesday.” She offers me my choice of a pair. “Shall we see what the new face can do?”':
      '“My fault,” says Linn. “I put a broadhead in the quiver full of blunts. You’ll want to know how I came to do it. Trouble is, I’ve told that story so many times that it’s worked its way down to three words. My fault. There. Two.” She takes two sabres off the wall. “Two touches out of three for the truth?”',{group})
    return
  }
  if(!f.letters.Pike){
    if(!f.fence){
      add('sal','Accept the challenge',{group,hint:'First to two touches. No injuries. Win Pike’s letter.'},()=>{
        f.fence={you:0,her:0,play:c.rand(3),who:actor(f)}
        c.log('She turns the hourglass over with her foot. “Know the three signs? Point bobbing for a thrust, shoulder up for a cut, flat of the blade for a parry. If we’re very quick we can get a whole war in before the sand’s down.”')
      })
      if(!f.tue&&c.rank('blade')>=3)talk(c,add,'expert','Correct the angle of her guard','She looks down the length of her own arm. “Oh, very good. Haven’t seen that since I was in the service of your king.” She salutes you gravely.',{group,hint:'Blade 3. Claim the letter without a bout.'},()=>letter(c,'Pike'))
      if(f.lost)talk(c,add,'help','Carry the marshal’s bruised arm','“Two funerals last week and now this.” Bandaging her wrist in the tight cuffs of her uniform is a fiddle. She waves at the stack of papers on her desk. “Go on, then. You’ve done your bit.”',{group},()=>letter(c,'Pike',1))
    }else{
      const {play}=f.fence
      for(const [i,[id,label,hint]] of dispatch.entries()){
        add(id,label,{group,hours:0,hint},()=>{
          const a=f.fence
          if(a.who!==actor(f)){a.who=actor(f);a.you++;c.log('The grip goes from one hand to the other faster than a thought. She’s still looking at the blade when you tag her with the pommel.')}
          else if(play===i){c.log('Two identical moves. The blades run up each other with a little growl.')}
          else if((i+1)%3===play){a.you++;c.log(['You take the button off her collar.','The guard rings like a bell. A touch just underneath it.','Her cut breaks on your blade and slides away. You have her by the wrist.'][i])}
          else {a.her++;c.log('The prick of the button through your shirt. A touch to Linn.')}
          if(a.you===2||a.her===2){
            delete f.fence
            if(a.you===2){c.log('Linn puts the blade down. “I never put that arrow in the quiver at all. He did. Wanted to see the look on his father’s face when he came home in a box. Drunk as a lord, both of us.”');c.xp('blade',3);letter(c,'Pike')}
            else{f.lost=true;c.log('Linn wins. She puts a hand over her sword arm, wincing. “Another go?”')}
          }else a.play=c.rand(3)
        })
      }
    }
  }
  if(f.letters.Pike&&!f.proof.shaft){
    if(f.other==='miBank')talk(c,add,'find','Have the other ring turn off the credit','The doctor puts a hand inside his coat, frowns at the silent little mechanism in there and trots off for an explanation. You find a shaft of ash in the waste basket with the head sawn neatly off.',{group},()=>{
      clue(c,'shaft','Under the flight someone has written RIAN in a neat round hand. A second name, FRIDAY, has been scribbled out.')
      f.secrets.Pike=1
    })
    else if(f.tue)talk(c,add,'ghost','Slip into the bed as Rian’s old shadow','I know how to get into this particular bed. I was inoculated in it, groomed in it, tried on half a dozen royal diseases in it. There’s a loose board under the bolster. The prince used to put his books down there when his father came in.',{group},()=>{
      clue(c,'shaft','I take out the bit of arrow Linn broke off in him. It bears his own name. Friday’s has been scraped away.')
      f.secrets.Pike=1
    })
  }
}
function fig(c,add){
  const f=c.f,group='The empty baskets'
  if(!f.lace){
    talk(c,add,'lace','Share Lace’s fruit','“Speak up,” says the beautiful woman with a finger up to the second knuckle in a fig. “If you know a way out of here for my fruit, tell me before I eat much more of it. I’ve shat on the way to the closet twice.”\n\nWhat about?\n\n“The blockade, of course. I have five hundred baskets of green fruit. Marshal Linn has planted one soldier on the road for every ripe fig in my orchard. The first load to leave will be taxed at a penny a pound, payable in fresh blood. How do I get the bastards out of my way?”',{group})
    return
  }
  if(!f.policy){
    for(const [id,label,hint,text] of [
      ['float','Send the fruit by river','Take the baskets to the Reeds.','“A naval campaign.” Lace tosses you the fig. “It’s only got a very small maggot in it. Fly my flag at the masthead.”'],
      ['strike','Carry empty baskets to the barricade','March on Pike. Risk the feud.','“Glorious. We used to go on marches when my husband was alive. He was very good at starting a chant and then pretending it was nothing to do with him.”'],
      ['tithe','Pay the price in blood','Lose 5 health. Win the gratitude of Pike.','You roll your sleeve up. You can give quite a lot when there’s two of you. The floor of the little hut is going up and down by the time the last basket rolls through.']
    ])talk(c,add,id,label,text,{group,hint,disabled:id==='tithe'&&c.hp<=5?'Need more than 5 health.':''},()=>{
      f.policy=id
      if(id==='tithe'){c.hurt(5);f.lifted=1;gain(c,'Pike',2)}
    })
    return
  }
  if(f.lifted&&!f.letters.Fig)talk(c,add,'vote','Collect from Lace',()=>f.tithe?'“With your own blood?” Lace takes your arm in her hands. “Oh, my love, I can’t ever tell anybody what you paid. The bastards will put up the price.” She pulls the knot tight on the bandage with her teeth.':f.tue?'“My little Tuesday.” She puts one finger into each dimple. “When I was nursing the twins I’d express a bit more and send it down for you boys. You were well grown by then, but the pickets were beginning to take your rations.” She’s sorry now she’s said it. I’ve had her hand off my face as if it were a wasp.':'Lace wipes the inside of the fruit cart with her apron, climbs up and stands on one wheel and lets fly an immense sticky missile in the direction of the barracks. The Pikes come out at speed. It was a wasps’ nest. She kisses her two youngest grandchildren in turn. “What a very good idea. Did you think of it all by yourselves?”',{group},()=>{
    letter(c,'Fig',f.tithe?1:3)
    c.give('bread',2)
    clue(c,'petition','A petition signed by all the tenants asks for Friday’s release. It is dated a week BEFORE the hunt.')
    if(!f.tue)f.secrets.Fig=1
  })
  if(f.proof.petition&&!f.secrets.Fig&&!f.tue)talk(c,add,'seal','Ask who started the petition','Lace lends you the block on which she drafts the orchard laws. Friday’s name is there in the soft wood, pressed deep, as if someone couldn’t get the point out.',{group},()=>{f.secrets.Fig=1})
}
function baskets(c,add){
  const f=c.f,group='The empty baskets'
  if(f.lifted||!f.policy)return
  if(f.float&&c.at==='miBar'){
    const sail=(id,label,opts,line,n=1)=>talk(c,add,id,label,line+' The fruit gets through. Report to Lace in the orchard.',{group,...opts},()=>{
      gain(c,'Reed',n);f.lifted=1;c.xp('wild',2)
    })
    sail('cloth','Sew a flag of truce',{cost:{cloth:1}},'Lace’s green drawers, flown high above a square of linen, bring out half a dozen fishing boats to see the fun.')
    if(f.other==='miFruit')sail('chain','String a pulley between the two rings',{},'Down they come from the orchard in a beautiful slow shower of leaves and fruit.',2)
    sail('fake','Hide a basket in every coffin',{hint:'Offends Reed.'},'They catch the first one because the occupant asks for a little cream. By then the rest are well away.',-1)
  }
  if(f.strike&&c.at==='miLodge'){
    const end=()=>{f.lifted=1;c.xp('heart',2);c.log('The road is open. Report to Lace.')}
    talk(c,add,'rush','Tip out your baskets on the soldiers','An awful lot of nothing at once. The men duck, the people cheer. A little blood spilt on the brambles. Linn’s best horse goes through a hedge and comes out a Republican.',{group,hint:'Pike −2. Fig +1.'},()=>{gain(c,'Pike',-2);gain(c,'Fig',1);end()})
    if(f.tue||f.letters.Pike)talk(c,add,'drill','Teach the pickets to march with you','“Left! Left!” The marshal comes out just in time to see her boots go by on the feet of an old man she had flogged for poaching. He makes her a very pretty present of them at the end of the road.',{group,hint:'A bloodless drill. Pike +1.'},()=>{gain(c,'Pike',1);end()})
  }
}
function veil(c,add){
  const f=c.f,group='The body market'
  if(!f.bank) {
    talk(c,add,'bank',f.tue?'Introduce an old face to Viol':'Take a number at the counter',
      (f.tue?'He knows me first thing, of course. There are some tricks you never get out of. The way you roll a cigarette.':'The man who puts your number up has a little triangular face and a mouth far too large for it. He asks you to roll him a cigarette. You get it wrong somehow. “Ah,” he says, “the other one.”')+
      '\n\nViol, chairman of Veil, the great mutual society, has insured every hunting coat at court against death. In the absence of a corpse he can neither pay out nor collect. “Help me find out who bought the last policy on our friend Friday. I could probably get you into the ball. It’s either that or the river for me, darling, and the river’s ever so high.”',{group})
    return
  }
  if(f.letters.Veil)return
  if(!f.numbers)talk(c,add,'numbers','Reconstruct three transactions','The deeds are kept behind black silk. One buyer each from Pike, Fig and Reed. Three purchases, a hound, a man and an injury, for one, two and four crowns in some order. “The hound cost twice as much as the man,” says the clerk. “The man cost twice as much as the injury. Linn won’t feed an animal she didn’t breed herself.”',{group})
  if(!f.numbers)return
  if(!f.sale&&!f.tue)talk(c,add,'sale','Read the entries held up to the lamp','“Reed,” you read aloud. “One gold crown, paid at once. Also two florins in recognition of a special service.”\n\n“Keep your voice down. There’s a man in that cupboard who can’t go home until he’s got something on me.”',{group,hours:0})
  if(!f.till&&f.tue)talk(c,add,'till','Listen to the sound of the coins','All coins remember dropping into a box. I ask the littlest one to tell me what she saw on the way in. The hem of a black gown. Bare feet. A ferry ticket. She saw the river, too, black as a line of ink.',{group,hours:0})
  if(!f.blame){
    for(const k of ['Fig','Pike','Reed'])if(!f['wrong'+k])add('blame'+k,'Name '+k+' as buyer of the man',{group,hours:0,hint:'A false accusation costs 1 standing.'},()=>{
      if(k==='Pike'){
        f.blame=k
        c.log('“There.” He draws a very long breath down through his teeth. “Linn bought Friday. Lady Lace bought his dog. Mother Otter bought his injury.” He counts out two cigarettes and pushes one across to you. “Whatever that means.”')
        clue(c,'money','Reed paid to have the injury taken OUT of Friday. She had been putting the money aside for years.')
        f.secrets.Reed=1
      }else{
        f['wrong'+k]=1
        gain(c,k,-1)
        c.log(k==='Fig'?'Lace sends over a little dog in a collar with the receipt attached. Viol lets you keep the collar.':'A letter from Mother Otter with one entry copied out in a very firm hand. “To one injury sustained or to be sustained in the act of performing the duties of a prince.”')
      }
    })
    if(f.wrongFig&&f.wrongReed)talk(c,add,'bribe','Pay off the cupboard spy','He crawls out with his little pinched legs and gives you a very warm handshake. “Two crowns Pike paid me for the man. Two more to forget the purchaser.”',{group,cost:{coin:2}},()=>{f.blame='Pike';clue(c,'money','Linn bought Friday. Mother Otter bought the arrow out of him.');f.secrets.Reed=1})
  }else{
    if(!f.session)talk(c,add,'underwrite','Insure both rings against imprisonment','“Who would lock the two of you up?” Viol asks. From his cupboard the spy says, “It’s on the programme.”\n\nThere’s a space for every partner who might raise the alarm. Viol adds a clause about two independent witnesses, takes your premium and, very unwisely, lets you sign twice.',{
      group,cost:{coin:2},hint:'Veil letter. Raise the alarm as both people and keep the doors locked to make a claim against a dance partner.',
      disabled:!f.sale||!f.till?'Read the entries as yourself and listen to the coins as Tuesday.':f.other!==c.at?'Bring both rings to Viol.':''
    },()=>letter(c,'Veil',1))
    talk(c,add,'burn','Hold the policy to the lamp','The words go first, curling up at the corners like the legs of a burning spider. “It’s gone?” says Viol. “Oh, darling, say it again.”',{group,hint:'Protect the bank. Veil +3.'},()=>{letter(c,'Veil',3);c.xp('guile',2)})
    talk(c,add,'steal','Give the cupboard spy a copy','The spy kisses the paper tenderly. “My old age at last.” Viol draws his chair up close to the lamp, suddenly chilly.',{group,hint:'Leverage over Veil. Little goodwill.'},()=>{letter(c,'Veil',0);f.secrets.Veil=1;c.give('coin',4)})
  }
}
function reed(c,add){
  const f=c.f,group='The fourth mourner'
  if(!f.otter){
    talk(c,add,'otter','Go aboard the little black ship','An elderly person folded up among three oars unfolds to a very creditable height. She has a string round her left ankle. The far end of the string disappears straight up into the dark.\n\n“You’re late,” says Mother Otter. “We need a fourth to carry the empty coffin. We’re going to bury an injury. Been paying for it out of my own pocket since the boy was born.”\n\nWhich boy? She only points up at the coffin. Someone is kicking the lid.',{group})
    return
  }
  if(!f.letters.Reed){
    if(!f.string)talk(c,add,'string','Help lower the coffin','There’s a clear sharp tap from inside. She lays her hand on the lid. “Not a word to it. There’s no one inside. That’s the sound an arrow makes against a rib.”\n\nAnother tap. And another. Then, at a rather mocking interval, a little run of thirty or forty. Mother Otter is looking over the side.',{group})
    else{
      talk(c,add,'sink','Drop it over the side','It takes the four of you to get the lid under. The tapping goes on till it’s lost to view. “Funny thing,” Mother Otter says, rubbing her ankle. “I’ve been on this river eighty years and I’ve never yet had one stay down.”',{group,hint:'Earn 3 standing. Lose the chance to hear the voice.'},()=>letter(c,'Reed',3))
      talk(c,add,'open','Put your ear to the lid','“One of us in each of them,” says a small voice. “One in each of you.” It giggles. “One in each of me.”\n\nMother Otter wraps the box in a stout fishing net and sets it to float behind the ship at a safe distance. “If you were paid by the funeral you’d think twice before doing that again.”',{group,hint:'Earn evidence, little goodwill.'},()=>{letter(c,'Reed',1);clue(c,'flesh','Something alive in an empty coffin. There’s enough of Friday in every person who shared his work to make a whole one.');f.secrets.Reed=1})
    }
  }
  if(f.letters.Reed&&f.tue&&!f.proof.boots)talk(c,add,'shoes','Look among the things that float up','I fish out a pair of black boots the size of my hand. I know them. Friday was already six feet tall when he came through the nursery but he’d saved these from his first life. I had a silver bell from mine. I used to hear it at night and think it was him calling.',{group},()=>{
    clue(c,'boots','Something written on the soles in reverse. The little passage under the stairs. Tell Tuesday to come from the other side.')
  })
}
const affaires={
 Pike:{
  label:'Carry Linn’s gloves into the wood',
  hand:'She is forty and almost white about the temples. When she takes off her gloves the hands are pink and wrinkled like the hands of a woman who has been at the wash all day. “I thought you might offer me your arm,” she says. “In fact I told them you would.” From the long grass comes a discreet chink of money changing hands.',
  tue:'“Tell me,” I ask her, “what would you have paid to have me instead of my brother?” She won’t be drawn. I make a gallant offer of my arm. “You,” she says at last, “I’d have wanted to keep.”',
  kiss:'Linn looks into both your eyes in turn. “Wholly of your own free will?” Yes. She unbuckles her sword, lays it down at the foot of a beech and comes back for a kiss. When you stop for breath the beech is in fruit. For years to come little red marks will appear on the nuts from here.',
  affair:'“I want an hour completely to myself with nobody, absolutely nobody, needing me to be anywhere or do anything. Come and have it with me.” On a fallen log you sit side by side. Her chin lowers till it rests on her breast. You watch the sun go down.',
  part:'She lays her sword between you. “Pity. I liked walking out with you.”'
 },
 Fig:{
  label:'Invite Lace to a picnic for two',
  hand:'Lace sends her youngest grandchild off with a penny and a pointed stick. “That’ll keep him. Where were we?” She loosens the string of her bodice. A plain gold ring hangs on the end. “I buried my husband in his boots, in his best hat, with his horse in full harness and I still keep hoping to run into him somewhere.”',
  tue:'She knows me. I was here when they caught my brother. “He climbed the tree over my bedroom window and there he stayed,” she says, “like a very cross, very large pear. You two used to do everything together. I’ve had to take my bath with the curtains drawn for the last fifteen years.”',
  kiss:'She smells of a summer house when it’s opened up after a long winter. A dry, delicious smell. You kiss her on the lower lip. “Half measures,” she says. “I think what you’re looking for is a little more like this.”',
  affair:'She takes you to her bed in the tree, no wider than a bench and imperceptibly sprung. You fall asleep with all four ankles caught in the tassels. In the morning one of the little boys comes by in his bare feet and hangs a pot of coffee on the nearest branch.',
  part:'Lace unties the green ribbon you gave her. “Will you be offended if I use this on the cat?”'
 },
 Veil:{
  label:'Offer to show Viol a card trick',
  hand:'“How do I know you aren’t the one I used to see?” Viol turns your hand over and reads it carefully. “Ah. A life line.” He follows it from the thumb down to the beat at the wrist. “Somebody has been charging you a very ruinous rate of interest on your little capital.”',
  tue:'“You haven’t changed a bit,” I lie. The first time I came up here he’d just had his thirtieth birthday. I made him a present of a crooked pack. To this day when he wants the king all he has to do is shake the pack and hold the other hand out. He holds out both now.',
  kiss:'One kiss and a second for luck. He takes the watch off the chain across his stomach and lays it face down on the table like a losing hand. “We have all the time in the world, darling. I’ve just bought it.”',
  affair:'You go together to take out a joint policy against the extinction of the sun. Now when the day comes he’ll have something to remember you by. Back in his room he shows you how to slip a card under somebody’s shirt without their noticing. It takes a great deal of practice.',
  part:'Viol is a civilised man. He sends a bowl of violets and his regrets and a very small pair of scissors to cut the knot.'
 }
}
function flirt(c,add,k){
  const f=c.f,a=actor(f),p=affaires[k],n=houses[k].name
  if(!p||!f.letters[k]||f.crowned)return
  const group='A private arrangement'
  if(f.kiss[k]){
    if(a!==f.kiss[k])return
    if(!f.kept[k]&&f.dances.some(x=>x.k===k&&x.face===a))talk(c,add,'tryst'+k,'Keep your appointment with '+n,()=>tryst(c,k,p.affair),{group,hint:'After your dance. Gain 2 standing and a personal accomplice.'},()=>{f.kept[k]=a;gain(c,k,2);c.xp('heart',2)})
    add('part'+k,'End it with '+n,{group,hint:'Lose your accomplice and 2 standing. Permanent.'},()=>{
      f['part'+k]=1
      delete f.kiss[k]
      delete f.kept[k]
      gain(c,k,-2)
      c.log(p.part)
    })
    return
  }
  if(f['part'+k])return
  const id='walk'+k+a
  if(!f[id]){
    talk(c,add,id,p.label,p[a],{group,hint:'A private conversation. Gain 1 standing.'},()=>gain(c,k,1))
    return
  }
  const rival=keys.find(x=>f.kiss[x]===a)
  if(!rival) talk(c,add,'kiss'+k,'Ask '+n+' for a kiss',p.kiss,{group,hint:'Court as '+people[a]+'. Dance together at the masquerade for a rendezvous.',disabled:like(f,k)<2?'Need 2 personal standing.':''},()=>{
    f.kiss[k]=a;gain(c,k,1)
  })
}
function feuds(c,add,k){
  const f=c.f,group='Blood and water'
  if(f.crowned||!feud(f,k)||!f.letters[k]||!f.letters[houses[k].rival])return
  if(k==='Fig'||k==='Pike'){
    if(f.other===houses[k].seat)return
    if(f.other===houses[houses[k].rival].seat)talk(c,add,'peaceFig','Put Lace through to Linn','One ring goes on a lady’s finger. One on the hand of a soldier. They go on talking for so long that in the end you leave them to it.\n\n“We served together,” says Lace when you get back. “I had the impression she had been paid for the thing they did to my son. She had the same impression of me.”\n\nThe next day every post on the orchard road is painted green. To get by you must recite the name of a boy who died frightened at the head of a troop of horse, trying to remember his orders.',{group,hint:'Reconcile Pike and Fig. They can work the same job. Both sides gain 1 standing.'},()=>{
      for(const n of ['Pike','Fig'])gain(c,n,1)
      c.mark('peaceFig','Drew the pickets in from the orchards')
    })
  }else{
    if(f.other===houses[houses[k].rival].seat)talk(c,add,'peaceReed','Give the two rings as surety','Mother Otter draws a wet ring round a name on the pay list. “Your mother,” she says. “He charged her for passage to the other side. I had already carried her for nothing.”\n\nViol opens the cash box. A long line of very old people come in out of the night, each with a grievance in the form of a tiny silver coin. By morning they are all smiling. The rings come back together, threaded on a fishing line.',{group,hint:'Reconcile Reed and Veil. They can work the same job. Costs some credit with Viol.'},()=>{
      gain(c,'Veil',-1)
      gain(c,'Reed',2)
      c.mark('peaceReed','Made peace between the ferries and the bank')
    })
  }
}
export function embassies(c,add){
  const f=c.f,k=atHouse(c.at)
  if(!f.bond||!k||f.ball||f.crowned)return
  baskets(c,add)
  ;({Pike:pike,Fig:fig,Veil:veil,Reed:reed})[k](c,add)
  flirt(c,add,k)
  feuds(c,add,k)
}
export function houseScene(c){
  const f=c.f,k=atHouse(c.at)
  if(!k||!f.bond||f.ball||f.crowned)return
  const lines=[]
  if(f.fence&&k==='Pike')lines.push('You '+f.fence.you+' · Linn '+f.fence.her+'. '+dispatch[[2,1,0][f.fence.play]][3]+(actor(f)!==f.fence.who?' A change of hands will catch her off guard.':''))
  if(k==='Pike'&&f.letters.Pike&&!f.proof.shaft)lines.push('Tuesday knows the way into Rian’s room. Or keep his doctor busy with the other ring at Veil House.')
  if(k==='Veil'&&f.numbers&&!f.blame)lines.push('The hound cost twice the man, the man twice the injury. One, two and four crowns. Pike didn’t buy the hound. '+(f.sale||f.till?'Reed paid one.':'Read the entries or listen to the coins as Tuesday.'))
  if(k==='Fig'&&f.policy&&!f.lifted)lines.push(f.strike?'Join the march at the Lodge of Pike.':'Take your fleet to the Reeds. One of you might like to stay here with the baskets.')
  if(f.letters[k]&&feud(f,k))lines.push('Win both letters and put one of you in each house to end the feud with '+houses[k].rival+'.')
  return lines.join('\n')
}
