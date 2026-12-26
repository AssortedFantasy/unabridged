import {award,known} from './tackle.mjs'
import {bank,open,restored,where} from './river.mjs'

export const names=['The abandoned watch','Cross the wet ladder','Missing on the loop','Fish and flour','The bottom post','Floating orchards','The black channel','Pole number ten','The missing star']
export const hooks=[
  'Send the last school day downstream.',
  'Ewe, yearling, ram and lamb on the wrong side of a waterfall.',
  'A bride passes the same boat every hour.',
  'Work the levers. Help fish past the wheel.',
  'Find out where all the uncollected letters go.',
  'Grow a scrumper or send apples into the fen.',
  'Fish the drowned tributary. Raise a bed from the river mud.',
  'Send orders to a channel on no chart.',
  'Sound a watch at sea. Get inside a Mourning sail.'
]
const spent=(f,n)=>f.watch?f.watch.start+n:0
function clock(c,add,i){
  const f=c.f,w=f.watch
  if(i===0&&!f.borer)add('screw','Buy the ice screw',{hours:0,cost:{coin:5},hint:'New technique. Fish for seasonal residents year round.'},()=>{
    f.borer=true;c.log('The last watchman turns it twice and the surface of the ice comes away in an unbroken spiral. Inside it a summer afternoon goes on and on.')
  })
  if(f.clock){
    if(f.book.ring&&!f.bellClass&&i===0)add('dismiss','Ring the bell for home time',{hint:'You heard the First round. Cut the class loose.'},()=>{
      f.bellClass=true;c.give('coin',10);c.mark('class','The children of Needle School went home')
      c.log('You play back the scrape of the ring fish against the side of the net. A schoolroom slides into place across the ice. For a while you stand in the doorway listening to a man get the names of all the children wrong. Down below, older men and women are stopping in their tracks.\n\nThe youngest by far is the last watchman. Behind the teacher, with a paper crown on, is his little sister. She goes to him slowly. The others run.')
    })
    else add('toll','Strike the watch',{hours:0,hint:f.bellClass?'A penny in the well for every lost day.':'Land a First round at the Eye to ring the bell.'},()=>{
      c.log(f.bellClass?'You still hear the occasional shriek, far off in the pass. Just children, coming home the long way.':'The hammer goes down into the ice. Somebody on the other side drums a little roll in answer.')
    })
    return
  }
  if(i===0&&!w)add('startclock','Set a school bell afloat',{hint:'Meet it at the Orr at Sea. It takes three hours a bank. You have 24h.'},()=>{
    f.watch={start:c.hour}
    c.log('“There used to be a school here,” says the watchman. “Orr Water Board. We’d ring them out at the Eye at the same time as the ones at sea. Then one day we lost a minute on the way down. The whole building went, and the children in it.”\n\nHe lowers a school bell into the water, mouth down. “Send a signal up the moment it reaches the tongue. We have to get the clocks at the two ends to agree.”')
  })
  if(!w&&i===8)add('learnclock','Read the plate on the lighter',{hours:0},()=>c.log('“SIGNAL VESSEL. In case of doubt, set your watch to the incoming bell.” You find instructions for the last watchman to float it from the Needle’s Eye.'))
  if(!w)return
  const left=spent(f,24)-c.hour
  if(i===8&&left>=0)add('chime','Bring the watches together',{hours:left,hint:'Wait '+left+'h and signal the Eye.'},()=>{
    delete f.watch;f.clock=true
    c.mark('source','Made the source of the Orr agree with the sea')
    c.log('There’s nothing between the first glint of bronze and your hand on the signal chain. All the hair on the back of your neck goes up together. For a minute the whole Orr is still. Then the little sea fish start climbing the hill of water again.\n\nA smell of school dinners reaches you over eight leagues of open water. The lighterman pays out his anchor chain and it comes to rest on the roof of the school.')
    award(c,'minute','You take the minute out of the teeth of the windlass and straighten it. Go back for a First round at the Eye.')
  })
  add('recall','Recall the bell',{hours:0,hint:'Restart at the Eye.'},()=>{delete f.watch;c.log('A dog runs out with the news. Back home they heave on a thin line kept coiled especially for this purpose.')})
}
const ewes=['Pip','Young Rose','Commander','Old Rose']
const pace=[1,2,4,7]
function flock(c,add){
  const f=c.f,b=f.flock
  if(known(f,'staff')){
    if(f.milk!==c.day)add('milk','Help with the milking',{hint:'Daily. Feed a fish on curds for +12% length on the next cast within 12h.'},()=>{
      f.broth=c.hour+12;f.milk=c.day
      c.log('Old Rose stands very still while you milk her, except that she eats most of your cuff. You take the first spoonful to curdle in your pocket.')
    })
    return
  }
  if(!b){
    add('light','Light the sheep lantern',{hours:0,hint:'Get four sheep across in 15 measures of oil. The lantern must come back with a sheep.'},()=>{
      f.flock={far:[],oil:15,other:false}
      c.log('The shepherd has a hand over each eye. “I told her not to come back for me.”\n\nOld Rose went back. Her daughter went back with her. The ram came over to see what all the fuss was about, and now there are four sheep on the wrong side of the falls. The shepherd’s already over.\n\n“Send them one or two at a time. It’s a long way round the falls and the lantern goes on the slower one.”')
    })
    return
  }
  const list=ewes.map((_,j)=>j).filter(j=>b.other===b.far.includes(j))
  for(const j of list)for(const n of list.filter(k=>k>=j)){
    const move=j===n?[j]:[j,n],cost=pace[n]
    add('hoof'+j+n,(b.other?'Return ':'Cross ')+move.map(k=>ewes[k]).join(' & '),{hours:0,group:j===n?'One sheep':'Two sheep',hint:'Burn '+cost+' oil.',disabled:b.oil<cost?'Lantern too low':''},()=>{
      b.oil-=cost
      b.far=b.other?b.far.filter(k=>!move.includes(k)):[...b.far,...move]
      b.other=!b.other
      c.log(move.includes(2)?'Commander lowers his head to charge the lantern. One good shake and he’s got it on his horn.':move.includes(3)?'Old Rose takes each rung separately, testing it, waiting for the little shudder in it to finish.':'The light swings out over the void. A few white hairs blow back.')
      if(b.far.length===4){
        delete f.flock
        award(c,'staff','The shepherd’s hands come apart. You take the crook from him and block Old Rose just as she’s about to make for the ladder again.')
        c.mark('flock','Led four sheep across the Hanging Pastures')
      }
    })
  }
  add('reset','Fetch everyone back',{hint:'Start again with fresh oil.'},()=>{delete f.flock;c.log('“Here now, Rose.” Both heads go up. The lantern makes its slow zigzag back.')})
  add('oil','Top up the lantern',{hours:0,cost:{oil:1},hint:'Add 4 measures.'},()=>{b.oil+=4;c.log('The whole underside of the fall lights up.')})
}
function loop(c,add){
  const f=c.f,b=f.loop
  if(f.bride){
    if(f.book.widow&&!f.feast)add('wedding','Divide the necklace',{hint:'Take the Black Widow’s chain to the wedding.'},()=>{
      f.feast=true;c.give('gem',2);c.give('bread',3);c.xp('heart',3)
      c.log('The bride takes it out of the box with a pair of tongs. “It was to keep me safe from drowning,” she says. They put a single pearl on a thread round the wrist of each guest, until there are two left for you. Both the men come. To your surprise they get on splendidly.')
    })
    if(!f.book.widow)add('veil','Ask about the drowned bride',{hours:0},()=>c.log('“Who ever told you I drowned? Went overboard, yes. The tide took my necklace. Watch the black shapes under the surface around sunrise and sunset. One of them had a bit of luck that night.”'))
    return
  }
  if(!b){
    add('loop','Take the pilot skiff',{hint:'Meet both boats and return before fog closes the loop.'},()=>{
      f.loop={n:0,you:0,bride:5,groom:10,aboard:false,met:false}
      c.log('A man in a good jacket stands on the bank with a coat over one arm, watching his wife come round the loop for the fifth time. “If she goes round again she’ll be back at the wedding. I won’t be here to meet her.”\n\nOut in the middle a man is rowing after her. He has the same jacket on, several years newer. The boatmen tell you to get her clear of the loop before that one catches up.\n\nTake her aboard first, then bring the boats together and come back to buoy zero. Twelve buoys, numbered 0 to 11. Eight strokes before fog.')
    })
    return
  }
  const wife=(b.bride+2)%12,man=(b.groom+1)%12
  for(let k=0;k<=4;k++){
    const next=(b.you+k)%12
    add('stroke'+k,['Anchor','Drift','Scull','Row','Sprint'][k]+' → '+next,{hours:0,hint:(next===wife&&!b.aboard?'Pick up the bride. ':next===man&&b.aboard?'Meet the groom. ':'')+(k===4?'Spend 1 health.':''),disabled:k===4&&c.hp<2?'Too tired':''},()=>{
      if(k===4)c.hurt(1)
      Object.assign(b,{you:next,n:b.n+1,bride:wife,groom:man})
      if(!b.aboard&&next===wife){
        b.aboard=true
        c.log('You take her hand before the two boats separate. “Have you got him yet? Poor old Tolly. He couldn’t even row the first time round.”')
      }else if(!b.met&&b.aboard&&next===man){
        b.met=true
        c.log('The groom has been rowing in silence all this time. He sees her and starts to cry. “Don’t make me go back,” he says to you. “All that to do again.”\n\nShe tells him he can come with her to the bank, at least. To see how well it turned out.')
      }else c.log(k?'You put the next post behind you. More and more of them have Sunday clothes on now, waving and throwing rice.':'You hook an elbow round the post. A little wake curls past.')
      if(next===0&&b.met){
        f.bride=true;delete f.loop;c.mark('loop','Gave Tolly the rest of his life off')
        award(c,'ferry','The older man takes them both to dinner. In his place at the water’s edge he leaves a rod with a joint at each end, so that two people on either side of a river might use it together.')
      }else if(b.n===8){
        delete f.loop;c.log('You run up onto a green bank in the fog. It’s the morning of the same day. You can take another run at it.')
      }
    })
  }
  add('leave','Beach the skiff',{hours:0,hint:'Start over.'},()=>{delete f.loop;c.log('It’s easy as anything to get out of the loop if you have nobody waiting for you.')})
}
// The six-hour test run at Fluke Mill. Each head of water can be stored,
// milled or let down at a usable drop. Too much at once wrecks the redd.
const flow=[3,1,4,1,2,3]
function wheel(c,add){
  const f=c.f,b=f.wheel
  if(!f.gate&&!b)add('wheel','Take the mill keys',{hours:0,hint:'In six hours mill 7 sacks and get 6 shoals up. Permanent rights to the gates.'},()=>{
    f.wheel={n:0,pool:0,meal:0,run:0}
    c.log('Dot and Eda are supposed to have been sworn enemies since the day they married the same man. It’s a surprise to find them together in the mill house in their stocking feet, doing the books.\n\n“He’s gone for good this time. I can pay the men on seven sacks,” says Dot. Eda needs six shoals above the wheel to keep her fishing rights. “And then we’ll have the law on our side and we can run the mill how we like.”\n\nEach hour adds water. Choose the wheel speed. Store up to two extra heads or spill up to two to let fish through. A spill of three or more washes them all down.')
  })
  if(b){
    const head=flow[b.n]+b.pool
    for(let mill=0;mill<=Math.min(3,head);mill++)for(let pool=0;pool<=Math.min(2,head-mill);pool++){
      const waste=head-mill-pool
      add('grind'+mill+pool,'Grind '+mill+' · store '+pool,{group:pool===0?'Drain pond':pool===1?'Hold one':'Hold two',hint:waste>2?'Spill '+waste+'. Lose all shoals.':'Pass '+waste+' shoals.'},()=>{
        b.n++;b.pool=pool;b.meal+=mill;b.run=waste>2?0:b.run+waste
        c.log(waste>2?'The ladder goes under in a rush of water. All the salmon tumble helplessly back down the chute.':waste===2?'In the drops thrown off by the first great silver back a second fish is already coming up.':mill?'The millstone lifts its voice as the first grains pass under it.':'The water makes an uneasy bed for the next hour’s work.')
        if(b.n===6){
          if(b.meal>=7&&b.run>=6){
            f.gate='stair';c.give('bread',4);c.mark('mill','Won joint title to Fluke Mill');c.xp('craft',3)
            c.log('They initial your workings together, Eda with her great red thumb. By the time the two bailiffs turn up you’re doing a brisk trade in hot bread on the stairs. One of them buys a loaf and puts it away inside his coat. “Don’t expect he’ll much like this,” he says, and gives you a wink.\n\nThe stairs stand open for Crown salmon and the seasonal runs. You can change the gates here.')
          }else c.log('Only '+b.run+' shoals and '+b.meal+' sacks. “We get a hearing every tide,” says Eda. “One of these days we’ll catch both bailiffs in a good mood.”')
          delete f.wheel
        }
      })
    }
    add('quitwheel','Stop the wheel',{hours:0,hint:'Start over.'},()=>{delete f.wheel;c.log('The water runs out of the buckets.')})
  }
  if(f.gate){
    for(const [id,label,hint,text] of [
      ['stair','Open the permanent steps','Fish always pass.','The first salmon pauses in the spray. Under its great jaw something minute and silver crawls up the steps.'],
      ['pond','Raise the pond','Gentle water at the mill, even in flood. Close the steps. Daily bread.','Eda takes the day off. Along the mile of new shore the crows come down to work.'],
      ['race','Run full bore','Fish pass. Pole straight to the Mouths.','The boats on the pond make a longing movement towards the lip. Dot puts up a notice that children under ten must be tied down.']
    ])if(f.gate!==id)add(id,label,{hint},()=>{f.gate=id;f.lift=0;c.log(text)})
    if(f.gate==='pond'&&f.bread!==c.day)add('bread','Grind a baking',{hint:'Three bread once a day.'},()=>{f.bread=c.day;c.give('bread',3);c.log('Dot gives you the three smallest loaves of the batch. The others are the size of doors.')})
    if(f.gate==='race')add('ride','Run the mill race',{hint:'Reach the Nine Mouths in an hour.'},()=>{c.move('angSalt');c.log('All the ferry hands take off their hats and jump.')})
  }
  if(!open(c)){
    const lift=add('lift','Work the fish lift',{group:'Mill hands',hint:'Open migration and Crown salmon for 12h after work.'},()=>{
      f.lift=c.hour+lift.hours+12;c.xp('wild')
      c.log('You wade under the lip in boots up to your chest and lay a trough across the weir. There’s a period of intense silence before the first wet footfall on the boards.')
    })
  }
  if(f.book.queen&&f.gate&&!f.king)add('suit','Stand witness for the Crown',{hint:'The old miller has brought a suit against the marriage.'},()=>{
    f.king=true;c.xp('guile',2);c.give('coin',8)
    c.log('He has had a lawyer up from Lorn to tell the wives that in law there can be only one of them. But one, it turns out, suffices. They bring the suit to the king under whose seal the mill is held, and you show them where he lies in a patch of clean gravel.\n\nHis answer fills the bailiff’s boots. The old miller leaves the country.')
  })
}
const letters=[
  ['A little twist of oily paper bound with a hair. “I enclose the key to the back stairs. Tell them to take the stones off my cloak. Next time I shall marry the two of you separately.”','Mill',3,'The answer is written on the back of a flour sack. It’s just a number, the settlement, enough zeroes to run off the edge.'],
  ['“Mother has gone up again. They let her take her little one. I hope this reaches you before she gets to the top.” Full of wool and addressed to Commander.','Fold',1,'There’s a set of deep impressions in the leather. A ram has had a thoughtful chew on it.'],
  ['“Pay them for another hat. I want you to be able to see the place from the shore.” A dark watermark like the legs of an octopus.','Mouths',7,'You’re paid for your trouble with a set of knitting needles. Together they point out to sea.']
]
function post(c,add){
  const f=c.f
  if(!f.letters) add('sack','Cut open the bottom sack',{hint:'Sort the undeliverable mail. Send two loads to find the Letter Eater.'},()=>{
    f.letters=true;c.log('Under the table is a wet sack. It came down the morning the roads came back. Periodically someone dips a hand in up to the elbow and takes out whatever’s still dry.\n\n“A letter stays dry as long as the person it was meant for still wants to hear from you,” Ebi tells you. “Mine has to be in there somewhere. Think you’d know who wants these?”')
  })
  else if(f.post<3){
    const [,right,i,answer]=letters[f.post]
    for(const j of [[1,3,7],[2,3,1],[7,4,6]][f.post])add('send'+j,'Send to '+where(j),{},()=>{
      if(j!==i){c.log('The post dog comes back with the seal intact. “It’s a real place,” says Ebi. “Take a look at the banks on the river chart.”');return}
      f.post++;c.give('coin',3);c.xp('lore')
      c.log(answer+' The post dog fetches your three pennies one at a time.'+(f.post===2?'\n\nEbi probes the bottom with a long spoon and comes up with a dry scale. “Oh dear. That’s a Letter Eater. They nose up against the tide poles. Get one to open up. Somewhere it’s got a note from my daughter.”':''))
    })
    if(c.done('core:post'))add('stamp','Send through Rue’s office',{hours:0,hint:'Guaranteed delivery to '+right+'.'},()=>{
      f.post++;c.give('coin',3);c.log(answer+' The post dog comes in with three coin for you. Rue knows a good way to get at the lost letters. Try the Letter Eater at the Nine Mouths.')
    })
  }
  if(f.book.mail&&!f.pocket)add('letter','Read the letter to Ebi',{hint:'The Letter Eater yielded a sealed green envelope.'},()=>{
    f.pocket=true
    c.log('“Dear Dad, I told them to put out another pole but they say I have to get married first. I suppose what they want is a big boy to carry it. I’ve ordered a hat and a pole and a spool of wool from the post. Get one for yourself too. It’s pretty nice down here.”\n\nIt’s signed Elm. “She was so proud when they gave her the seventh mouth,” Ebi says. “Only the night she got there, there were ten.”\n\nHe gives you the needles. “Take these down to the Nine Mouths and make us another hat.”')
  })
  if(f.star&&!f.home)add('home','Bring the post to Penny’s Chair',{hint:'Tell Ebi about Elm.'},()=>{
    f.home=true;c.mark('post','Established a postal route across the missing mouth')
    c.give('coin',12);c.xp('heart',3)
    c.log('You come up to the Chair with an envelope and find it empty. There’s just a row of feet sticking out of the water, waggling in the current. Then Ebi comes up with the old men on either side like two outriders. “She’s in the post,” he shouts. “Go fetch the table.”\n\nShe comes bursting up through it before you can, a woman twenty years older than the one in the picture but with just the same gap in her teeth as Ebi. The whole place smells of warm wool.')
  })
  if(f.home&&f.wage!==c.day)add('round','Work Elm’s round',{hours:2,hint:'Daily. Travel to the Nine Mouths for 6 coin and an ink.'},()=>{
    f.wage=c.day;c.give('coin',6);c.give('ink');c.move('angSalt')
    c.log('People lean out of windows with bundles. At the ninth pole you find your pay in a mustard pot tied to the dog’s collar.')
  })
  if(f.post>=2&&!f.book.mail)add('paper','Ask Ebi what eats a letter',{hours:0},()=>c.log('“Try a Letter Eater at the Nine Mouths. It goes for a shadow but you can catch it on dough. Roll the bait flat and feed the line in very slowly.”'))
  if(f.pocket&&!f.star)add('news','Ask after Elm',{hours:0},()=>c.log('“Put out another pole at the Nine Mouths. Our Elm would never leave her post. There’s some way back for her through there, I just know it.”'))
}
function willow(c,add){
  const f=c.f
  if(!f.orchard)add('orchard','Float a pair of saplings',{cost:c.done('core:home')?{}:{wood:1,herb:1},hint:'Open Scrumper here. Harvest apples or send a raft downriver.'},()=>{
    f.orchard=true;f.apples=c.hour+5;c.xp('wild')
    c.log('Here among the drowned orchards there is a woman called Pau who keeps the varieties straight. She has kept the last two whips of Blacknight wrapped in a wet shift through seven summers. The moment they go on a raft they start to root. The first leaves have an acrid smell of old apples.')
  })
  if(f.orchard){
    const wait=f.apples-c.hour
    for(const [id,label,hint] of [
      ['cider','Squeeze a windfall','Apple cider. Heal 6 and gain two herbs.'],
      ['ship','Send apples into the fen','Follow to the Cut after 3 hours.'],
      ['gift','Graft a living rod','Make a self-mending Willow fibre line.']
    ]){
      if(id==='gift'&&known(f,'root')||id==='ship'&&f.raft)continue
      add(id,label,{hint,disabled:wait>0?'Apples in '+wait+'h':id==='gift'&&!f.book.apple?'First fish up a Scrumper':''},()=>{
        f.apples=c.hour+(f.saved?7:13)
        if(id==='ship'){
          f.raft=c.hour+3;c.log('The first cargo for Candlemakers’ Cut. Pau knots the wet sleeves into a sail. “Take them to my sister. First big teeth marks you see in them, that’s her.”')
        }else if(id==='cider'){
          c.heal(6);c.give('herb',2);c.log('The juice turns to wine as it leaves the skin. Pau makes you lie down till some grass grows through your hair.')
        }else award(c,'root','Pau lays the little strip of bark with the Scrumper’s tooth prints in it alongside a young willow. In the night a runner puts out from one to the other and winds itself round and round your spool.')
      })
    }
  }
}
function cut(c,add){
  const f=c.f
  if(f.raft){
    const left=f.raft-c.hour
    add('unload','Unload Pau’s apples',{hint:'Pick two oil and four coin out of the raft.',disabled:left>0?'Arrives in '+left+'h':''},()=>{
      f.raft=0;c.give('oil',2);c.give('coin',4)
      c.log('Pau’s sister has two front teeth missing. There is a similar gap in the pattern she takes out of each apple. “I expect she’s been preserving these especially for me,” she says, and sets the cores aside to start a new garden. Under the raft are bladders of oil and four coins.')
    })
  }
  if(!restored(c)&&!f.pipe)add('sound','Sound for the lost branch',{hint:'Prime the siphon or restore the deep tributary beneath the Delve.'},()=>{
    f.pipe=[0,0]
    c.log('A slow chanting rises through the mud. The reed cutters have driven pipes down to the lost Orr, but each time they try to draw the water up something in the dark sucks it back. The taller pipe holds five buckets, the shorter three. A mark at four shows the level of the lost river.\n\n“Set the water exactly to the mark,” a little girl tells you. “That’s how the Drowned vicar did it.”')
  })
  if(!restored(c)&&f.pipe){
    const p=f.pipe
    for(let i=0;i<2;i++)for(let j=0;j<3;j++){
      const cap=i?3:5,other=1-i,n=Math.min(p[i],8-cap-p[other])
      if(j===0&&p[i]===cap||j===1&&!p[i]||j===2&&!n)continue
      add('pipe'+i+j,['Fill ','Drain ','Pour from '][j]+(i?'short':'tall')+' pipe',{hours:j===0?1:0,hint:j===2?'Move '+n+' to the other.':''},()=>{
        if(j===2){p[i]-=n;p[other]+=n}
        else p[i]=j===0?cap:0
        if(p[0]!==4){c.log('The children take turns holding the rod straight for you. Tall '+p[0]+'/5, short '+p[1]+'/3. Aim for four in the tall pipe.');return}
        f.siphon=true;c.xp('lore',2);c.mark('siphon','Found the level of the buried water')
        c.log('There is a noise of feet scuffling in the congregation. The water goes black in the cut, but it holds at four. A man or something like one has come to the bottom of the pipe, and given the first note for singing. Try the Drowned vicar on shadow or lamp leech.')
      })
    }
  }else if(!f.book.vicar)add('chant','Listen to the hymn',{hours:0,hint:'The branch is running. Try a shadow or lamp leech here.'},()=>{
    c.log(c.done('deep:river')?'The lower river is full of life again. You recognise the sound of the wheels on the line, and the gasping of a big creature washed all the way up to Fluke Mill.':'There are little bones in the black water. They gather in solution round your ankles, making a joint here, a hinge there, little white fingers looking for a hand.')
  })
  if(f.book.vicar&&!f.hymn)add('hymn','Take the second part',{hint:'Sing with the Drowned vicar. Receive the oil of the buried lamp.'},()=>{
    f.hymn=true;c.give('oil',3);c.give('ink',2);c.xp('heart',2)
    c.log('You fill the gap in the hymn where a second voice would go, a gap measured in years for the people down below. It is an enormous relief when they take it up again themselves. They light a lamp in the pipe for you, black flame running from a white wick.')
  })
}
function salt(c,add){
  const f=c.f
  if(!f.ink)add('ink','Make moon ink',{cost:f.hymn?{}:{ink:1,oil:1},hint:'Mark your line to find a Mourning sail at night out at sea.'},()=>{
    f.ink=true;c.xp('craft')
    c.log('Take one slice of moon reflected in the salt pool. Float it off on a film of oil. Add ink drop by drop until it disappears. Use to write your name on the line, running away from you.\n\nThe tide keeper dries the spools on her knee. “They’re very vain. Don’t expect a Mourning sail to come all the way in here to find out who you are. Go out to the Tongue. After dark. Shadow or bell.”')
  })
  if(!f.pocket)add('ten','Ask about the tenth pole',{hours:0,hint:'Sort the bottom post at Penny’s Chair.'},()=>{
    c.log('“Nice girl. We lost track of her about seven years ago. Her father’s got himself tied up in the post office over it. At the Chair. You know where I mean?”')
  })
  else if(!f.hat)add('hat','Knit a cap for Elm',{cost:{cloth:1},hint:'Use Ebi’s needles. Find the tenth channel.'},()=>{
    f.hat=true;c.log('The needles go away from you of their own accord. The tide goes out, a great belly of water slipping off the shore. When it comes back the tenth pole is standing there with a hat on. On the other side, a small wavering figure salutes.\n\nShe raises a black card with a pinhole through the middle. You can see right through it to a star inside a Mourning sail. That’s how you’ll light a passage. Find one out at sea.')
  })
  if(f.hat&&f.star&&!f.home)add('see','Look through the cap',{hours:0},()=>c.log('Where the little white star goes, other small lights are coming out. Lamps carried by people setting out on the road. Get back to Penny’s Chair for the first delivery.'))
}
function sea(c,add){
  const f=c.f
  if(!f.book.sail)add('look','Look through the telescope',{hours:0,hint:'Find moon ink at the Nine Mouths, then fish after dark.'},()=>{
    c.log('The captain shows you a piece missing from the sky. The shape of a black fin. Down at the waterline the same piece in reverse. “The inside of that thing is the oldest chart we have of the sands. Don’t let it feel your weight or it’ll take you out of the world.”')
  })
  else if(!known(f,'dark'))add('spar','Round off the black spar',{hint:'Use the cast-off wing of the Mourning sail.'},()=>{
    award(c,'dark','When you try to trim the broken rib you find the knife goes right through it. What comes off in your hand looks like a long piece of smoked glass. Down its length the stars of the river mouth are just starting to appear.')
    c.mark('sail','Drew a rod from a night sky')
  })
  else if(!f.star){
    if(!f.hat)add('missing','Look for the missing star',{hours:0},()=>c.log('A red hat keeps coming across the field of the lens. The post from Penny’s Chair is carried by a dog in just such a hat.'))
    else{
      const p=f.stars||[0,0,0,0]
      for(let i=0;i<4;i++){
        const q=p.map((x,j)=>j===i||j===(i+1)%4?(x+1)%3:x)
        add('face'+i,'Turn '+['north','east','south','west'][i]+' glass',{hours:0,hint:'Moves it and the next clockwise. Gives '+q.join(' ')+'. Aim for 1 2 0 2.'},()=>{
          f.stars=q
          if(q.join('')!=='1202'){c.log('Light rolls along the inside of the spar. '+q.join(' ')+'.');return}
          f.star=true;c.give('angMoon');c.xp('lore',3)
          c.log('The four points touch. A fifth falls out of the rod into the palm of your hand, where it gives off a light you can see through your fingers. A door opens at sea. There’s a shuffling noise as something gets itself the right way round to enter it.\n\nHurry home to Penny’s Chair. The post is coming through.')
        })
      }
    }
  }
}
export function people(c,add){
  const i=bank(c),f=c.f
  if(i===0||i===8)clock(c,add,i)
  if(i>0)[null,flock,loop,wheel,post,willow,cut,salt,sea][i](c,add)
  if(!f.beds[i])add('bed','Set a brush shelter',{group:'Fish husbandry',cost:{wood:1},hint:'Permanent. Here, +3% size and shoals settle 6h faster after harvest.'},()=>{
    f.beds[i]=true;c.xp('wild')
    c.log('You drive branches into the shallows, crossing them in a loose pattern of diamonds the right size for fish to get through. By the time you finish, there are fry in the bits you’ve just done.')
    if(Object.keys(f.beds).length===9){c.mark('beds','Set nursery beds the length of the Orr');c.give('gem',2);c.log('The lightermen bring two hard diamonds up for you, the colour of the shallows.')}
  })
}
export function detail(c){
  const f=c.f,i=bank(c),b=f.flock,r=f.loop,w=f.wheel
  if(i===1&&b)return 'Oil '+b.oil+'/15 · Lantern on '+(b.other?'far':'near')+' side. Far bank · '+(b.far.map(k=>ewes[k]).join(', ')||'none')+'. Each trip costs the slower time. Pip 1, Young Rose 2, Commander 4, Old Rose 7. Cross all four.'
  if(i===2&&r)return 'Stroke '+(r.n+1)+'/8 · You at '+r.you+'. '+(!r.aboard?'Bride heading for '+(r.bride+2)%12:!r.met?'Meet groom at '+(r.groom+1)%12:'Both aboard. Return to buoy 0')+'. After buoy 11 comes 0.'
  if(i===3&&w)return 'Available '+(flow[w.n]+w.pool)+' · later inflows '+(flow.slice(w.n+1).join(', ')||'none')+'. Need '+w.meal+'/7 sacks and '+w.run+'/6 shoals. Water left after grinding and storing passes fish. Spill over 2 loses all shoals.'
  if(i===4&&f.letters&&f.post<3)return letters[f.post][0]
  if(i===6&&f.pipe&&!restored(c))return 'Tall '+f.pipe[0]+'/5 · short '+f.pipe[1]+'/3. Get four in the tall pipe.'
  if(i===8&&f.hat&&known(f,'dark')&&!f.star)return 'Star glasses, clockwise from north · '+(f.stars||[0,0,0,0]).join(' ')+'. Each cycles 0→1→2→0. Match Elm’s card · 1 2 0 2.'
  return hooks[i]
}

