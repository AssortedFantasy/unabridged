// The papers stay after the people die. Missing time changes whose story
// you hear. Finished stories close unless they have an explicit aftercare.
import {age,alive,person,closeness,join,bond,act,menu,oneOf,can,note,record,trades,name,jobName,whereabouts} from './common.mjs'
import {work} from './sim.mjs'
import {river,riverScene} from './water.mjs'
const turn=act('Letters and errands')
const arcs={
  malt:['What the brewer owes','Ada Soot is going to die. There are two accounts of what should happen next.',brew],
  birds:['A place at the table','A wedding, a child and a long absence. Start before Bird turns eighteen.',bird],
  night:['Latch by latch','A little sun marks the one door Tom never latched on his rounds.',latch],
  shirts:['A hundred shirts','The job at the dyers’ yard needs every pair of hands in the lane.',shirts],
  clem:['A good character','A thief asks you to put in a word for a locksmith.',lock],
  water:['The day the Cut rose','Take charge of the boats when the water climbs the lane.',river]
}
export const storyItems={
  villageMalt:{name:'Ada’s small beer',desc:'The brewer made it for the people carrying sacks. Takes the edge off a hard day.',tags:'drink food grain',value:3},
  villageBell:{name:'Night watch rattle',desc:'A wooden tongue beats on an ash frame. A loud noise to make when you need company.',tags:'wood tool',slot:'offhand',traits:{sight:1,guard:1},value:9},
  villageLatch:{name:'Elias’s window catch',desc:'Works equally well from outside. His apprentice has signed the scroll.',tags:'metal tool',slot:'tool',traits:{stealth:2,focus:1},value:10},
  villageShirt:{name:'A hundredth shirt',desc:'Fine blue flannel. No seam on the shoulder where a strap would rub.',tags:'garment wool cloth',slot:'body',traits:{warmth:2,haul:2},value:14},
  villageWhistle:{name:'Bird’s whistle',desc:'The twin of one that hangs inside a stable door.',tags:'wood',slot:'charm',traits:{wild:1,speed:1},value:6},
  villageBoat:{name:'Tarred coracle',desc:'Carries two people or a great many desperate chickens.',slot:'back',tags:'waterproof leather',traits:{sail:2,rain:2,haul:1},value:17}
}
const now=(f,k)=>f.stories[k]||{}
function close(c,r,id,title,text){
  r.done=id;r.hint=text;c.mark(id,title);note(c,text,true)
}
function change(c,r,step,text,hint,skill){
  r.step=step;r.hint=hint
  if(skill)c.xp(skill,2)
  c.log(text)
}
function glad(f,k,n=1){const p=person(f,k);if(p)bond(p,n)}
function link(f,a,b,n){if(person(f,a)&&person(f,b))join(f,a,b,n)}
const until=(p,f)=>p&&p.end-f.day
function brew(c,add,r){
  const f=c.f,a=person(f,1),e=person(f,2),l=person(f,3)
  if(!r.step){
    turn(add,'paper','Open the account in the flour tin','Read both columns.',()=>{
      change(c,r,1,'A round hand has entered every brew, sale and spoilage for forty years. Between the last two pages there’s a little greasy card from the Firkin. Five barrels a year, it says, for as long as this house can put a roof over a stranger.\n\nOn the other side Em Widger has added up the cost of the roof over her own bed. The figures are almost exactly the same.','Find out why Ada gives beer away and what Em will lose.')
    });return
  }
  if(r.step===1){
    if(a&&!r.ada)turn(add,'ada','Sit by Ada’s bed','About '+until(a,f)+' days remain. Learn her version while she can tell it.',()=>{
      r.ada=true;bond(a,2)
      c.log('“One night a girl turned up there with a baby and nothing else but a soaking wet shift. They gave her my old room and put the baby in a drawer.”\n\nAda puts her thumb down hard where the figure for the first barrel stands. “My mother was the girl. I was the one in the drawer.”')
    },{hours:2})
    if(!a&&!r.ada&&!r.card)turn(add,'card','Hold the card up to the light','A note from the back of the funeral account.',()=>{
      r.card=true;c.log('In the corner a little picture shows a baby asleep in a drawer. There is a word under the picture you cannot quite make out, perhaps a name.')
    })
    if(!r.em)turn(add,'em',e?'Ask Em what it costs':'Read Em’s bills','The other side of a gift.',()=>{
      r.em=true;glad(f,2)
      c.log(e?'“I raked the malt in a fever last year, and then Luce raked it when I couldn’t see to stand up. There’s a kind of generosity that’s very much easier on the person with the pen.”':'Em’s bills include a penny for a pair of clogs and two days’ labour from a child. On the next page under illness the same little figures reappear.')
    },{hours:1})
    if(!r.roof)turn(add,'roofbill','Cost the old roof','Use craft + focus 4, two timber, or a favour from the Firkin.',()=>{
      r.roof=true;c.xp('craft',2)
      c.log('Between the purlins a whole family of jackdaws have fitted themselves into the holes. The account is honest. You could, at a pinch, make the repairs last ten years.')
    },{hours:2,cost:c.done('inn:shift')||can(c,'craft','focus')>=4?{}:{wood:2}})
    if(r.em&&(r.ada||r.card))turn(add,'offer','Take the card to the keeper','Write a settlement.',()=>{
      change(c,r,2,'Nettle turns the card over with two fingers as if it were a little fish. “I can’t make them do it. That was the point. Tell me what I should offer.”','Keep the five barrels free, share the cost or cancel the promise. A roof estimate opens a fourth possibility.')
    })
  }
  if(r.step===2&&!r.done){
    turn(add,'giftbeer','Keep the old gift','The inn feeds the lane. Em loses trust. Stores gain 2 food weekly.',()=>{
      glad(f,2,-2);glad(f,1,2);link(f,1,2,-2)
      close(c,r,'barrels','Kept Ada’s five barrels going','The first five go out at dawn, with a handcart in front carrying two bright tin bowls for the strangers. At the bakehouse a small, regular delivery begins. The person raking the malt has to get up an hour earlier.')
    })
    turn(add,'cancelbeer','Return the card','The family keeps the profits. Add 12 common coin.',()=>{
      glad(f,2,2);f.fund=Math.min(500,f.fund+12)
      close(c,r,'widger','Released the Maltings from the gift','Nettle asks for the pencil. She draws a very straight line under the last entry and puts the card in the fire. “That’s it, then.” The next stranger who knocks is given the same bed and the same blanket.')
    })
    turn(add,'sharebeer','Buy half the beer yourself','Pay 6 coin once. A house account at the Firkin lets you bring beer home.',()=>{
      link(f,1,2,4);glad(f,2,2);glad(f,1,2)
      close(c,r,'housebeer','Opened a house account at the Firkin','You draw a third column. Nettle takes your hand and pulls it down the page, showing you exactly how far the money will go. “You’ve bought four good winters. That’s longer than most governments.”')
    },{cost:{coin:6}})
    if(r.roof)turn(add,'coopers','Roof the house and teach the trade','A day’s work. The next generation chooses who gets the beer. Add one weekly malt shift.',()=>{
      link(f,1,2,5);link(f,2,3,3);glad(f,3,3);f.damage[0]=0
      if(l&&age(f,l)<18){l.study='malt';l.lessons=4}
      close(c,r,'cooper','Repaired the old malt house','The last jackdaw leaves by the new opening under the eaves. Under the last page of the account the youngest worker writes “For as long as I think right.” Nobody corrects the handwriting.')
    },{hours:8})
  }
  if(r.done&&a&&r.ada&&!r.farewell)turn(add,'last','Ask if Ada needs anything','A last errand. This does not hasten the end.',()=>{
    r.farewell=true;c.mark('bed','Sat up late with Ada Soot');c.give('villageMalt',2)
    c.log('“Can you lie beside me a little? We used to sleep three to a bed and I don’t like the room I’ve got now.”\n\nYou lie on top of the covers, looking at the shadows of the birds on the ceiling. After a long time she puts the back of her hand against yours. She has two little bottles in the pocket of her nightdress. She gives you both.')
  },{hours:3})
}
function bird(c,add,r){
  const f=c.f,j=person(f,8),h=person(f,10),b=person(f,11)
  if(!r.done&&(!j||!h||!b||age(f,b)>=18)){
    turn(add,'oldbird','Open a box of drawings','Read what became of the girl in the cart shed.',()=>{
      close(c,r,'stud','Learned where Bird went','A neat little plan for a horse yard with a room above it. Under the list of expenses there is one line in another ink. “Paid in full by Bird Hurd.” In the back pocket, a wooden whistle worn smooth at one end.');c.give('villageWhistle')
    });return
  }
  if(!r.step)turn(add,'peg','Ask Bird about the spare chair','The child at Carrier’s Yard has put out a place for someone.',()=>{
    change(c,r,1,'“She sits there,” says Bird. “Mam. Dad says Jo’s got to have it when she comes. There are three other places round this table. They all hold a plate.”\n\nOn the little wooden horse at the place in question someone has tied a twist of red wool.','Hear from Jo and Harry. Bird will talk again if she trusts you.')
  })
  if(r.step===1){
    if(!r.heard)turn(add,'carter','Talk to Harry','Hear what happened to Bird’s mother.',()=>{
      bond(h);r.heard=true
      c.log('“She took a place on the salt road. Meant to send money.” Harry rubs his neck where the collar of his coat has worn off the hair. “I’ve had a letter every month. I told Bird we never heard a thing. I was furious. That’s all the excuse I’ve got.”')
    },{hours:1})
    if(!r.jo)turn(add,'letter','Ask Jo what she knows','The clerk copies every letter sent by the carriers.',()=>{
      bond(j);r.jo=true
      c.log('“I didn’t know there were letters till the other night.” Jo has been trying to scrub a black stain from a finger. “I thought I might be a mother. You can’t have the place of someone who’s still asking to come home.”')
    },{hours:1})
    if(r.heard&&r.jo)turn(add,'pack','Find the letters in the harness room','Harry gives permission. Decide who should read them.',()=>{
      change(c,r,2,'They are tied together with red wool. In the last one a woman has put a little drawing of a horse running, and underneath it another of a horse standing quite still. “She will remember the game,” it says.','Read the letters with Bird at trust 2, leave them with her father or send a message back first.')
    })
  }
  if(r.step===2){
    turn(add,'daughter','Let Bird choose one to read','Bird needs trust 2. Her father will know.',()=>{
      r.honest=true;bond(b,3);join(f,10,11,-2)
      change(c,r,3,'She reads the last one. Then she gets a line of string, pegs every letter on it and begins the whole lot in order. When her father comes in she is standing on a box to reach the newest. She asks him to turn it over.','Give the three of them a place to talk. Jo and Harry’s real relationship matters.')
    },{hours:2,disabled:b.trust<2?'Call on Bird at Carrier’s Yard first':''})
    turn(add,'father','Give Harry the bundle','Keep his confidence. Bird may resent your silence.',()=>{
      bond(h,2);bond(b,-1);join(f,8,10,-2)
      change(c,r,3,'“I’ll tell her,” he says. You see him three times that week with the bundle in his hand. The third time he is coming out of the house alone and his eyes are red.','See what happens at supper.')
    })
    turn(add,'answer','Find an address for a reply','A pen and paper, or the post through the trees.',()=>{
      r.honest=true;bond(b,2);join(f,8,11,3)
      change(c,r,3,'You leave an open envelope by the place with the little horse. At dawn it is sealed, ready to go. On the back in a large careful hand someone has written “Please send more horses.”','See what happens at supper.')
    },{cost:c.done('core:post')?{}:{ink:1},hours:3})
  }
  if(r.step===3)turn(add,'table','Sit down to supper','Keep a place for everyone. The table will remember who was there.',()=>{
    const married=j.mate===10,courting=j.suit===10
    c.give('villageWhistle');join(f,8,11,2)
    const result=married?'Jo wears her wedding ring on a chain so that it won’t scratch the varnish. Harry fetches a fifth chair.':courting?'Harry and Jo sit side by side with a space between them for the child. Halfway through the meal Bird climbs into it.':'Jo comes as a friend. The girl puts a horse by her plate too.'
    close(c,r,married?'five':'chair','Made room for Bird’s mother',result+' '+(r.honest?'At the very end a cart draws up outside and Bird gives a high, clear whistle. A second whistle answers from the lane.':'Bird folds the last letter into a little square and puts it in her shoe. “For the road,” she says.'))
  },{cost:{bread:1},hours:2})
}
function latch(c,add,r){
  const f=c.f,t=person(f,15),daughter=person(f,16)
  if(!r.step)turn(add,'round','Take the watch book','Follow the route on Chapel Row.',()=>{
    change(c,r,1,'One door in the lane is marked with a little sun. The note below reads “Do not shake. If closed, knock. If no answer I have left a hook with my girl.”\n\nThe last two pages are nothing but suns.','Walk the round from 21h until 5h.'+(daughter?' If Rill is still about, ask for the hook.':''))
  })
  if(r.step===1){
    turn(add,'watch','Walk the round','Night work. Wild + sight 2 saves two hours.',()=>{
      r.night=true
      change(c,r,2,t?'The unlatched door is Tom’s own. You kneel to look through the crack and see the pallet just inside, the rattle beside it and a row of little chalk marks where the pallet has moved closer and closer to the door. On the wall are pasted the names of men who went missing in the barley.':
        'The sun is on the door of Tom’s old room. Someone has fitted a bolt. You put your eye to the keyhole. A row of little chalk marks runs along the boards to the place where you are kneeling. You find the same marks in the watch book.','Find out what the marks mean.')
    },{hours:can(c,'wild','sight')>=2?1:3,disabled:c.time>=5&&c.time<21?'Between 21h and 5h':'',group:'The night watch'})
    if(daughter)turn(add,'hook','Borrow Rill’s hook','Rill needs trust 1 or heart 3.',()=>{
      r.hook=true
      change(c,r,2,t?'Rill opens the door from the street and the hook folds the blanket back from the pillow. “This is how we check he’s all right,” she says. “When he was on his feet he’d go half a mile to check on a stranger. He won’t have anybody in to check on him.”':
        'Rill catches the edge of your cuff with the hook. “I could pull the covers up over Dad without waking him. Watch.” She turns her wrist. Your sleeve comes down over your hand. “We found his list under the pillow. I put it in the back of the book.”','Find out what the marks mean.')
    },{disabled:daughter.trust||c.rank('heart')>=3?'':'Talk to Rill on Chapel Row first'})
  }
  if(r.step===2){
    turn(add,'names',t?'Ask Tom about the names':'Unfold Tom’s list','The names of men who went to war.',()=>{
      change(c,r,3,t?'“I kept the door to the field. I counted them in. I was meant to count them out.” Tom turns the book to show you a figure. “Still forty-one short.”':'The list has forty-one names on it, each with a space for the time the soldier came home. All the spaces are blank.','Speak to Pim’s company, set up a watch rota or give the list to the families.')
    })
  }
  if(r.step===3){
    const finished=(id,title,line)=>{
      glad(f,15,3);glad(f,16,2)
      if(t&&!t.extra){t.extra=true;t.end+=28}
      c.give('villageBell');close(c,r,id,title,line)
    }
    if(['key:house','key:wake','key:ride'].some(k=>c.done(k)))turn(add,'roll','Take the roll to the company','Sir Pim’s soldiers can give an account of themselves.',()=>{
      f.flags.company=true
      finished('company','Called the last forty-one names','The first man on the list answers with his mouth full. The next has changed his name. At the end there are two men missing, one who died in his sleep and one who went home to his mother before the war began. You write in the last two answers. The watch is over.')
    },{hours:3})
    turn(add,'nightly','Put the lane on a rota','Add five watch shifts to the common stock, up to twenty.',()=>{
      f.jobs.watch=Math.min(20,(f.jobs.watch||0)+5)
      finished('rota','Established a night watch in the lane','Two names for each night of the week, one at the gate and the other at the far end. You put your own name down first. The latch, for the first time in years, stays down.')
    },{hours:3,cost:{oil:1}})
    turn(add,'families','Write to the forty-one families','A memorial garden by the chapel.',()=>{
      f.made.garden=true;finished('letters','Gave the list to the families','There are thirty-seven replies, one undelivered, two returned unopened and a visit from '+(t?'a sister':'a woman with a name on a scrap of cloth')+' who asks if you can show her where the field used to be. You give her a spade. She plants a little bed of barley by the chapel.')
    },{hours:4,cost:c.done('core:post')?{}:{ink:1}})
  }
}
// A dispute over who bears the cost of spoilage. An order takes working
// shifts or actual yard goods. Player choices alter the next stoppage.
function shirts(c,add,r){
  const f=c.f,d=person(f,4),a=person(f,5)
  if(!r.step)turn(add,'order','Read the contract on the stairs','A hundred flannel shirts for the Watch. Ten bundles. Three days from the first cut.',()=>{
    r.cut=0;r.sewn=0;r.pay=0
    change(c,r,1,'The contract pays a penny a shirt. If a single shoulder rubs, the officer may return the whole order “for suitable alteration at the contractor’s expense”. There are forty little scars on the cutting table where someone has tested the shears.\n\nUnder the contract another piece of paper. “Last time we were up three nights and paid eleven pennies between us.”','Negotiate terms before starting work. After cutting, deliver in three village days or finish for local use.')
  })
  if(r.step===1){
    turn(add,'sign','Accept a penny a shirt','A risky inspection. You can still sell locally.',()=>{
      r.deal='risk';change(c,r,2,'The officer gives you his best smile. “I shall be very particular about the shoulders.”','Make ten bundles. Inspect the seam on the first before delivery or risk rejection.')
    })
    turn(add,'clause','Demand a sample fitting','Guile + speech 4, a legal connection or a 3 coin earnest. Safer terms.',()=>{
      r.deal='safe';change(c,r,2,'You bring him a sample with pins where the seam will go. It takes him three minutes to agree that the sample fits. You have the words witnessed before taking the pins out.','Make ten bundles. Your payment is assured if you deliver on time.')
    },{cost:can(c,'guile','speech')>=4||c.done('bar:admitted')?{}:{coin:3}})
    turn(add,'union','Turn down the order together','Start a work stoppage. Give every dyer a vote on future orders.',()=>{
      link(f,4,5,3);r.strike=0;r.hands=0
      change(c,r,4,'The first morning everyone dresses as usual and stands on the stairs. The second morning the officer hires two women from outside the lane. Someone spits at them. One of the women turns round. She has a baby asleep on her back.','Keep the lane fed and bring in workers from another trade. Two points of support win a common contract.')
    },{hours:3})
  }
  if(r.step===2){
    const cut=(n,kind)=>{
      if(!r.until)r.until=f.day+3
      r.cut+=n;c.xp('craft')
      c.log(kind+' '+r.cut+' of ten cut. Deadline · day '+r.until+'.')
    }
    if(r.cut<10){
      const cloth=oneOf(c,'cloth','textile')[0]||'cloth'
      const n=Math.min(10-r.cut,can(c,'craft','focus')>=5?4:3)
      turn(add,'cut','Cut '+n+' bundles from your cloth','Craft + focus 5 adds one.',()=>cut(n,'You tear the last length against a nail.'),{cost:{[cloth]:1},hours:2})
      turn(add,'yardgoods','Use stock from the cooperative','Four bundles for two dyer shifts.',()=>{
        f.jobs.dyer-=2;cut(Math.min(4,10-r.cut),'Two workers lay the great rolls out.')
      },{hours:1,disabled:f.jobs.dyer>=2?'':'Needs two dyer shifts'})
      turn(add,'scraps','Piece together remnants','Two bundles. Piecework needs special care at inspection.',()=>{
        r.scraps=true;cut(Math.min(2,10-r.cut),'You find a use for every triangular scrap under the table.')
      },{hours:4})
    }
    if(r.cut>r.sewn){
      turn(add,'needle','Sew at the window','Finish up to three cut bundles in the daylight or by lamp.',()=>{
        r.sewn=Math.min(r.cut,r.sewn+3);c.log('Two rows of stitches to take the weight. '+r.sewn+' of ten finished.')
      },{hours:3,cost:c.time>=6&&c.time<18||c.trait('sight')?{}:{oil:1}})
      turn(add,'hurry','Work through the night','Finish all cut bundles. Costs the lane 3 food. The workers lose trust.',()=>{
        f.food-=3;r.sewn=r.cut;glad(f,4,-2);glad(f,5,-1);c.log('Towards morning one of the women asks to be allowed to go home to feed her child. Nobody says a word. You put the kettle on. '+r.sewn+' bundles done.')
      },{hours:6,disabled:f.food<3?'Needs 3 common food':''})
    }
    if(r.sewn&&!r.checked)turn(add,'seam','Check the shoulder seams','Pass a strict inspection. Remnants cost an extra hour.',()=>{
      r.checked=true;c.xp('craft',2);c.log('You put a shirt on inside out and walk a mile in it under a full pack. Where the cloth rubs you draw a line with chalk and put the new seam an inch away.')
    },{hours:r.scraps?3:2})
    if(r.sewn===10){
      const pass=f.day<=r.until&&(r.checked||r.deal==='safe')
      if(f.day<=r.until)turn(add,'deliver','Present the order',pass?'All hundred will be accepted.':'Inspection will fail without a seam check.',()=>{
        if(pass){r.pay=24;change(c,r,3,'The officer tries three, calls for a fourth and then signs. After expenses twenty-four pennies lie on the cutting table. The little pile looks quite out of proportion to the row of sore hands beside it.','Divide the surplus or start a mutual fund.')}
        else{r.until=0;c.log('The officer tries on one shirt, and finding an excuse at the shoulder, returns all hundred. Sell them locally.')}
      })
      turn(add,'sell','Sell the shirts in the lane','No inspection. Add 10 common coin and equip everyone for winter.',()=>{
        r.pay=10;f.made.stove=true;change(c,r,3,'In a week’s time you can tell at a glance which folk have come straight from Malt End. Most of the children are wearing their shirts as dresses.','Divide ten pennies among the hands or put them into the common purse.')
      })
    }
  }
  if(r.step===3){
    turn(add,'split','Divide the surplus equally','Take your share, pay every worker and issue the last shirt.',()=>{
      const workers=adultsWorking(f),share=Math.floor(r.pay/(workers.length+1))
      for(const p of workers){p.money+=share;bond(p)}
      c.give('coin',share);c.give('villageShirt');f.fund=Math.min(500,f.fund+r.pay-share*(workers.length+1));link(f,4,5,2)
      close(c,r,'split','Paid every worker in the shirt yard','One little envelope for each worker. The youngest counts out the pennies twice, folds the envelope and puts it in the coin pocket of the new shirt. Your share is '+share+' coin.')
    })
    turn(add,'fund','Put it all in the common purse','Add '+r.pay+' coin and unlock a common tools vote without debate.',()=>{
      f.fund=Math.min(500,f.fund+r.pay);f.permit.push('shop')
      close(c,r,'fund','Gave the shirt money to the lane','The nail on the wall where the contract hung stands empty for a year. The cooperative buys a long table with a round corner for the person at the end to rest a sore elbow on.')
    })
  }
  if(r.step===4){
    if(!r.strike)turn(add,'feed','Set up a strike kitchen','4 common food or two loaves. One point.',()=>{
      if(f.food>=4)f.food-=4
      r.strike=1;c.log('The two women brought in to break the strike get the first bowls. One of them holds her baby out for you to mind while she eats.')
    },{cost:f.food>=4?{}:{bread:2},hours:2})
    if(!r.hands)turn(add,'others','Bring another trade out','Two workers with trust 2, a travelling guild or a day on the steps. One point.',()=>{
      r.hands=1;c.log('One by one the carts go back into the shed. The last man unharnesses his horse and leads it to the water with a very deliberate air.')
    },{hours:adultsWorking(f).filter(p=>p.trust>=2&&p.trade!=='dyer').length>=2||c.done('guild:roof')?1:12})
    if(r.hands+r.strike>=2)turn(add,'won','Take a seat at negotiations','All trades earn an extra shift each settlement.',()=>{
      close(c,r,'union','Won a common contract for the lane','The officer comes down from his horse. It’s the first time any of you have seen how short he is. By supper there is one price for every worker in the district and the women from outside have joined the lane at table.')
    },{hours:3})
  }
}
const adultsWorking=f=>alive(f).filter(p=>trades[p.trade])
function lock(c,add,r){
  const f=c.f,p=person(f,9),e=person(f,12)
  if(!r.step)turn(add,'charge','Read the deposition','There is a warrant out for Elias Vale.',()=>{
    change(c,r,1,'“The prisoner being found in possession of one silver snuff box and one unmarked key.”\n\nThe key bears the smith’s stamp. Clem Flood has added a line in a large, rather uncertain hand. “He made it for me. I stole the thing. You can’t arrest a person for making a key.” The line is scored through in red.','Gather evidence about Clem and Elias. Two pieces will do. You can find more before making the case.')
    r.proof=[]
  })
  if(r.step===1){
    const proof=(id,title,hint,line,opts={})=>{
      if(!r.proof.includes(id))turn(add,id,title,hint,()=>{
        r.proof.push(id);c.log(line+' '+r.proof.length+' pieces in hand.')
      },opts)
    }
    proof('ward','Feel the wards of the lock','One iron, a locksmith on your side or craft + focus 4.','A false ward behind the first. Any key with the middle tooth out will open it. You could make one out of a nail.',{hours:2,cost:e?.trust>=2||can(c,'craft','focus')>=4?{}:{iron:1}})
    proof('snuff','Examine the contents','A few grains have caught in the hinge.','The box is full of filings from a gold coin. In the bottom under the little looking glass is the mark of the man who checks the weights at market.',{hours:1,disabled:can(c,'lore','sight')<3&&!c.has('knife')?'Lore + sight 3 or a knife':''})
    proof('alibi','Trace the workshop orders','A night over the book or a word from the court.','The box was opened and shut every day at noon. The day in question the smith was in the next county replacing a lock on a cell door.',{hours:c.done('gaol:reform')||c.done('bar:admitted')?1:8})
    if(p)proof('clem','Ask Clem to tell the whole story','Trust 2 or guile + speech 4.','“I was trying to buy my character back. The man at market says if I give him enough off the top of the silver he’ll tell the carriers I’m honest. I thought I’d take the box and do it myself.”',{disabled:p.trust>=2||can(c,'guile','speech')>=4?'':'Clem trust 2 or guile + speech 4',hours:1})
    if(r.proof.length>=2)turn(add,'hear','Choose a line of defence','This closes the investigation.',()=>{
      change(c,r,2,'The clerk lifts his pen. “One paper apiece, one account of the theft. Make sure the two agree.”','Use the evidence in hand to save the smith, expose the trade or protect Clem.')
    })
  }
  if(r.step===2){
    const free=()=>{
      glad(f,9,2);glad(f,12,2);link(f,9,12,7)
      if(p&&age(f,p)<70)work(f,p,'smith',2)
      c.give('villageLatch')
    }
    if(r.proof.includes('alibi'))turn(add,'receipt','File the receipt from the prison','Save the smith. Clem loses work and trust.',()=>{
      if(p&&age(f,p)<70)work(f,p,'none',0)
      glad(f,9,-3);glad(f,12,3);c.give('coin',6)
      close(c,r,'alibi','Cleared Elias Vale with a receipt','The smith’s name is struck from the paper. A little red dot is added to Clem’s. The clerk says it comes off after seven years of good conduct. It is a perfect little circle. You are paid 6 coin for your trouble.')
    })
    if(r.proof.includes('snuff')&&r.proof.includes('clem'))turn(add,'expose','Have the weights man called','Clear both names. The smith takes Clem on.',()=>{
      free();c.xp('lore',3)
      close(c,r,'weights','Broke the traffic in good characters','You lay the box on the table. The weights man looks at it for a long time. Then he puts his own purse on the other side of the balance. It is the last thing he does in office. The next order out of the little forge has two marks on it.')
    })
    if(r.proof.includes('ward'))turn(add,'double','Demonstrate the false ward','Cast doubt on the key. Clear both at the cost of helping the weights man escape notice.',()=>{
      free();c.xp('guile',2)
      close(c,r,'lock','Showed the court a false ward','The clerk tries your key on his own desk. It opens. The judge asks for a private consultation. Halfway down the stairs you see the weights man hurrying out to the coach with an uncommonly large bag.')
    })
    turn(add,'fine','Pay restitution for both','Replace the silver and find Clem honest work.',()=>{
      free()
      close(c,r,'pardon','Bought back two good names','The keeper of the court goes through the book and takes out two slips of paper. It takes rather longer to get the rumour out of the village. In the end it is a run of very dependable locks that does it.')
    },{cost:{coin:8}})
  }
}
export function storyScene(c){
  const f=c.f,k=f.arc
  if(!k)return 'At the back of the desk is a box full of things the clerk couldn’t put a price on. There’s a wet sleeve of paper stuck to the lid.\n\nPeople grow old as you travel. The papers stay here. Catch Ada before her last day and Bird before she turns eighteen to hear them in person.'
  const r=now(f,k)
  return arcs[k][0]+'\n\n'+(r.hint||arcs[k][1])+(k==='water'?riverScene(c,r):'')+(k==='shirts'&&r.step===2?'\nCut '+r.cut+'/10 · Finished '+r.sewn+'/10 · '+(r.until?'Due day '+r.until+'. Today '+f.day+'.':'First cut starts the clock. A failed inspection leaves only a local sale.'):'')
}
export function storyActions(c,add){
  const f=c.f
  if(!f.arc){
    for(const [k,[title,hint]] of Object.entries(arcs)){
      const r=now(f,k)
      turn(add,'read'+k,title+(r.done?' · kept':'') ,r.done?'Read the closing entry.':r.hint||hint,()=>{
        f.arc=k;f.stories[k]??={};c.log(title+'. '+(r.hint||hint))
      })
    }
    return
  }
  const k=f.arc,r=now(f,k)
  if(!r.done||k==='malt')arcs[k][2](c,add,r)
  turn(add,'file','Return to the box','',()=>{f.arc='';c.log('You put the papers back in the order you found them.')})
}

