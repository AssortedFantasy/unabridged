// The hedge knight. key:house / key:wake / key:ride. knStep, knFold, knSteel, knBell.
// key:homeward retraces Pim’s last march. It earns a safe crossing
// without collecting supplies. After the ending the boots remember one public doorstep. Reading Pim’s
// letter lets the brass key open the way back, once per walk home.
import {story} from '../story.mjs'
const landmarks=['inn','green','woods','market','quay','coast','fen','pass','mine','ruin']
export default story('key','The brass key',String.raw`
>knLoft|The room under the eaves|A slope of white plaster. A ewer, a sprig of dried rosemary and a little square bed.
>knMarch|The Hundred Acre War|High overhead the floorboards run from one end of the sky to the other.
>knTent|The hours tent|Men in the moss-green and the red of the two armies sit on the floor sharing a pipe. There are thirteen cuts in the tent wall and a different summer shows through each.
+knStep|Seven-league boots|They know their way home. Go back to the inn from any of the ten old landmarks in one hour.
+knFold|Tent of the field|At an old landmark, heal 6 instantly. The lavender renews in eight hours. Use a herb for each extra dressing.
+knSteel|Long Petal|A blade so thin that you can read through it.
+knBell|Supper bell|The people who fought in the barley will answer if you ring.
@inn
turn !sword !up 0h|Examine the brass key|The teeth spell out a word in the old way. HOME. The shaft has three little hollows in it, a pair of boot prints, a spray of barley and a long thin wound.\n\nYou hear steel on wood upstairs. The door to the knight’s room has begun to splinter.
broken up !sword !turn 0h =turn|Examine the brass key|The teeth spell HOME. A pair of boot prints, a spray of barley and a long thin wound. A splinter of the broken door fits neatly into that last hollow.
readkey sword !turn 0h =turn|Read the teeth of the key|HOME. A pair of boot prints, a spray of barley and a long thin wound. You run the blade of Long Petal along the wound. A perfect fit.
ask 0h|Ask the innkeeper about the knight|“I knew him as Sir Pim. Paid seven years in advance for the room. Always took his meals upstairs. Sometimes I had to bring him as many as forty suppers.”\n\nShe holds out a greasy book. Under the date of his last supper, in many different hands, someone has been practising a signature.
up !sword >knLoft 0h|Follow the sword upstairs|It is taking the stairs in little bounds, like a salmon working its way upstream. You get there just as it hurls itself point first at the lock. The door flies open.
return* up !sword >knLoft 0h|Go back to the sword upstairs|The broken door is still swinging on one hinge.
room* sword >knLoft 0h|Visit the knight’s room|The key turns over in your pocket.
@knLoft
: !sword|Under the sheet the shape of a man is quite unmistakable. The sword is trying to cut him out of the bed.
: wake|The bed has been stripped. Somebody has come up from the kitchen and made a broom of the barley left behind.
: house|A mouse has pulled the last of the straw into the hollow in the mattress. On the sill stands a single, exquisitely small stone boot.
: ride|You sit on the empty bed. A voice in your chest says “Dusty up here.” Five hundred people sneeze.
letter ended 0h|Lift the sprig of rosemary|A note folded into a tent. A single hand has written the same two words five hundred times. The first line wavers. By the last the writing is bold enough for a proclamation.\n\nYours, Pim.\n\nYou fold the note round the key. The two little footprints in the brass now point in opposite directions.|Teach the key to retrace a walk home in the boots.
pin !sword =sword +knSteel ~blade:2 +hurt:2|Pin the sword with your boot|A sharp kiss on your ankle and you have it. You slash the sheet. Hundreds of little men in green and red tumble out of the shape of the knight. They flee into a crack in the floor.|Lose 2 health.
hush !sword =sword +knSteel ~heart:2|Sing a lullaby to the sword|You remember a verse about beating a sword into a ploughshare. It falls asleep, still quivering. Under the sheet about five hundred men no longer than your thumb give a tremendous cheer.
: sword !inside|Some tiny soldiers have stayed behind. They lift a floorboard and motion for you to follow.
: inside !ended !ready|The loose board rocks when you tread on it. Barley rustles below.
: inside !ended ready|The hem of the cloak has caught in the crack. A little warm air comes up from the hours tent.
talk sword !ended !parley 0h|Hear the two small captains|“Pim,” they say together. Each points at the other. They roll up their sleeves to show you the knight’s arms tattooed on their arms.\n\n“A whole war hid inside him when the roads came back. Now we have to find somewhere else to go.”|Learn what became of Sir Pim.
inside* sword !ended >knMarch|Slip through the floor|The grain of the wood parts like stalks of corn. Somewhere high up a door shuts with a noise like the end of days.
down* >inn 0h|Go downstairs|The fire smells of apples.
@green
prints !boots 0h|Inspect the little parade of footprints|The knight’s boots have tried every dance in the county while waiting for a partner. A girl points out where they’re hiding. “Couldn’t stand still for the funeral.” They jiggle behind the well.
dance prints !boots =boots +knStep ~heart +hurt:1|Dance until the boots give in|Heel, toe, back and away. You go once around the well and seven times around the parish. Your feet are raw but you come home shod.|Lose 1 health. Unlock a quick way home.
bait prints !boots -bread =boots +knStep ~guile|Lay a trail of crumbs|Behind the sparrows come the boots, tiptoeing elaborately. They let you in for the price of a heel of bread.|Unlock a quick way home.
: sword !cloak|A red thread from Sir Pim’s cloak runs along the lane into Hartwood.
@woods
red !cloak 0h|Trace a red thread into the trees|An old woman is having a nap inside the knight’s cloak. The wind tries to lift it and it tucks her in again. On her other side sleeps a wounded wolf.
trade red !cloak -cloth =cloak +knFold ~craft:2|Sew a blanket in its place|You make two pockets to warm the wolf’s feet. The cloak comes up on your shoulders like a cat.|Gain a shelter that heals wounds.
sit red !cloak 5h =cloak +knFold ~wild:2|Sit with them until they wake|The woman and the wolf begin to talk, each in the other’s language. You hear your name. The woman gives you the cloak. “Look after them,” says the wolf.|Gain a shelter that heals wounds.
@knMarch
: !ready|The barley stands at shoulder height. Amid a great many flags the battle goes on, so slowly that a bee has made a home in the eye of a passing arrow.
: ready|Nothing left of the field but the holes in the earth where the roots used to be. A single bee goes from one to the next. The hours tent stands on a little island of cloth.
: !parley !eye|A scout waves furiously at you from the far end of a violent, almost stationary volley. You could cross safely with a rope or Sir Pim’s cloak. The bee has found a third way. She is trying to put the key in the arrow.
rush !parley =parley +hurt:4 ~blade:2 >knTent|Run between the arrows|You have time to watch the point of an arrow go in at one side of your hand and come out at the other. The scout pulls you through the last few feet.|Lose 4 health.
bridge !parley &+rope =parley >knTent ~craft:2|String a rope above the volley|You lash the rope between two pikes that happen to be in flight. You are halfway across when the archers begin taking bets.
duck !parley &+knFold =parley >knTent ~guile:2|Wear both armies’ colours|You turn the cloak to show a red lining, a green back. The volley opens in front of you like the teeth of a comb.
tent* parley >knTent 0h|Cross to the hours tent|The bent head of a barley stalk marks the way in.
trail* >knLoft 0h|Climb back up the straw|The roof of the world is surprisingly dusty.
@knTent
out* >knMarch 0h|Leave the tent|A bee bears down on you like a small yellow sun.
terms 0h|Ask what the war was for|An old archer laughs and takes you out behind the tent. She points to a little heap of cannonballs. “The last two abbots of St Orra’s each wanted to be remembered as the man who rid the country of those. Here we are.”\n\nA cannonball hatches as you watch. Something with six small legs sprints away.
share !bell -bread +knBell =bell ~heart:2|Divide a loaf among the soldiers|The grain in a single slice is enough for a standing army. The archer takes the bell off the cook’s belt and gives it to you. “Ring when it’s time to go.”
story terms !bell 0h =bell +knBell ~lore|Tell them about the Reversal|You draw the roads in the dirt in the order they came back. The men are quiet for a long while. A cook unbuckles his bell. “Could you show us?” 
: bell !ready !boots !cloak|The captains need the boots from Brackenford Green and the cloak from Hartwood.
: bell !ready boots !cloak|The boots are pacing the length of the tent. The captains still need the cloak from Hartwood.
: bell !ready !boots cloak|The captains spread the cloak. “Now if we could only persuade the boots to come in from Brackenford Green.”
: bell !ready boots cloak|The captains put one boot at each end of the field and show you how to tuck the hem of the cloak under the horizon.
: bell !ready|“Or try the thirteenth stone knight at Saint Orra’s Keep,” says the cook. “I hear he’s a hand short.”
: ready|The captains perch on the rolled cloth. In the quiet you can hear the cook fixing the clapper in the bell. “Where shall we go, Sir Pim?”
roll bell &+knFold &+knStep =ready ~craft:3|Roll the field up in the cloak|With each turn of the cloth another furlong gives up its battle. At last you can hold the war in one hand. The boots paw the ground. The armies have elected you Sir Pim for the day.
@ruin
saint bell !ended 0h|Look into the stone knight’s hand|In the stone palm, a little stone farm. Behind the farm, two hundred and forty empty cottages. Under the cottages, the clean imprint of a key. The thirteenth knight lets a stone tear fall.
house saint !ended =ended ~lore:5|Give the soldiers the stone village|The key turns and the cottages take on colour. You ring the supper bell. A file of men comes down the handle and over your thumb into the lane. The archers begin putting up a stockade against mice. By the time they get the gate hung a mouse is holding it for them. Two more are being fitted for saddles.\n\nA man in his smallclothes appears beside you. “They’ve been standing on my heart for seven years,” says Sir Pim. He draws a long delighted breath, and dissolves.|Settle the armies here permanently. The mouse riders forage for ore and herbs in return for bread. Keep your gear.|A country in the hand
@knTent
wake ready !ended =ended >inn +coin:20 ~heart:5|Ring them home to Brackenford|Suddenly the inn is full of naked strangers. Someone finds tablecloths. Someone rolls out a barrel. In the general confusion an old archer kisses the cook.\n\nThe last man out is so faint you can see through him. He presses twenty pennies into your hand, tries to say something and, with some relief, falls apart into a cloud of barley chaff.|Bring both armies back to full size. They will stay at the inn and pay you in bread and coin for fish.|Forty suppers
ride ready !ended =ended >green ~blade:5|Take the war into your own heart|The armies settle into the space between two beats. There is a little scuffling before everyone is comfortable. You are standing on the green and a girl with a saucepan on her head has just called you Sir Pim.\n\nWhen you laugh, half a thousand people laugh with you.|Become the next Sir Pim and gain a company of scouts.|The hundred acre heart
@inn
: wake|In the kitchen the archers are getting through the potatoes at a prodigious rate.
cook* wake -fish +bread:4 +coin:3 2h|Help the old company cook|They pay in loaves and small change. One of the officers puts half a fish in his pocket, out of habit.
: ended !wake|The innkeeper keeps the spare key to the empty room on a cord round her neck. Sometimes it moves when you pass.
: ended !letter|“Something for you upstairs,” says the innkeeper. “Under the rosemary.”
@ruin
mice* house -bread +ore:3 +herb:2|Send the mouse riders to forage|They come home with a small fortune in iron and a great deal of news about the private lives of birds.
? ready|Choose a home for the armies at the hours tent or Saint Orra’s Keep.
? bell boots cloak|Roll up the field in the hours tent or visit Saint Orra’s Keep with the bell.
? bell boots|Find a cloak in Hartwood and return to the hours tent, or visit Saint Orra’s Keep with the bell.
? bell cloak|Find boots on the green and return to the hours tent, or visit Saint Orra’s Keep with the bell.
? bell|Find boots on the green and a cloak in Hartwood. Bring them to the hours tent, or visit Saint Orra’s Keep with the bell.
? parley|Talk to the soldiers in the hours tent. Bring bread or ask about the war.
? sword|Slip through the floor upstairs at the inn. Look for the bee in the barley, bring a rope or find the cloak in Hartwood.
? boots !sword|Follow the sword upstairs at the Fox and Firkin. The boots know the way back to the inn.
? !sword|The knight’s sword went upstairs at the Fox and Firkin. His boots went out to the green.
%house up pin talk inside rush terms story out trail down @green @market @pass @ruin saint house mice
%wake turn ask @green prints bait @woods red sit @green home up hush inside duck share roll wake room letter down|Forty suppers and a signature|wake letter @inn
%ride @green prints dance @market buy:cloth buy:rope @green @woods red trade home up pin inside bridge share roll ride forage
%retrace up down broken return hush inside rush terms story out trail down @green prints dance @market @pass @ruin saint house home room letter down retrace mice|Come back for the sword, then for the cavalry|house letter @ruin +ore:3
%folded @green prints bait @woods red sit home up hush inside duck terms story roll out trail down room inside tent ride home room letter down @green @market home @green @woods home retrace|Leave with the field rolled up and replace a return journey|ride @woods
%homeward up hush inside eye traceBoot traceSteel trail down room inside traceBoot traceGrain terms story out trail down @green @market @pass @ruin saint house|Get lost in the volley and find Pim’s way back|#key:homeward house
%backwards turn up pin inside eye traceSteel traceBoot traceGrain terms story|Turn the key in the arrow|#key:homeward bell @knTent
%dressing @green prints dance @woods red sit @green @market buy:herb home up pin inside rush out trail down mend dress|A second dressing from the market|cloak !+herb @inn
%lavender @green prints dance @woods red sit home up pin inside rush out trail down mend wait wait wait wait wait wait wait wait mend|Eight hours to renew the lavender|cloak @inn
`,{
 guide:{at:'inn',text:'Find Sir Pim’s wayward possessions and learn what became of the hedge knight.'},
 enrich:{
   knStep:{slot:'feet',tags:'boots leather',traits:{speed:3,wild:1}},
   knFold:{slot:'back',tags:'cloak cloth',traits:{warmth:2,rain:2,guard:1}},
   knSteel:{slot:'hand',tags:'blade sword steel',traits:{blade:2,might:1}},
   knBell:{slot:'charm',tags:'bell brass',traits:{heart:1,speech:1}}
 },
 journal(c){
   const f=c.f
   if(!f.ended&&f.bell&&c.at==='ruin')return f.saint?'Give the armies the stone village here or return to the hours tent for another home.':'Look into the stone knight’s hand. You can still return to the hours tent.'
   if(c.at==='knMarch'&&!f.parley)return f.eye?'Read the bee’s account of the march. Press the three hollows on the brass key in reverse order.':'Cross the volley to the hours tent. Try the brass key, a rope or the knight’s cloak to avoid injury.'
   if(c.at==='knLoft'&&!f.sword)return 'Free the knight from the sheet. You can pin the sword or sing it to sleep.'
   if(!f.ended)return
   const news=f.house?'Feed the mouse cavalry bread at Saint Orra’s Keep for supplies.':
     f.wake?'The old company cooks at the Fox and Firkin. Bring fish to help.':'Your scouts will forage at the ten old landmarks.'
   if(!f.letter)return news+' Look under the rosemary in the knight’s room.'
   if(!f.boots)return news+' Find the boots on Brackenford Green to teach the key the way back.'
   if(f.doorstep&&landmarks.includes(f.doorstep))return news+' Turn the brass key at the Fox and Firkin to return to '+c.place(f.doorstep).name+'.'
   return news+' Walk home in the boots to set the brass key’s return trip.'
 },
 scene(c){
   const f=c.f
   if(c.at==='knMarch'&&!f.parley&&f.eye){
     const part=['',' The long thin wound is warm.',' The wound and the footprints are warm.'][f.trace]
     return 'In the eye of the arrow the bee has written out the last march in grains of yellow pollen.\n\n“First I cut across the barley. On the bare ground beyond it I found two sets of prints. Followed them to a man lying in the road. The sword was sticking straight up out of him. There was just enough of the afternoon left to close the wound.”\n\nHOME. Press the three hollows in reverse order.'+part
   }
   if(c.at==='knTent'&&f.homeward&&!f.bell)return 'The bee has come in through the slit in your sleeve. She rattles against the bell on the cook’s belt. Under the clapper you find a dab of wax and a tiny comb.'
 },
 actions(c,add){
   if(c.at==='knMarch'&&!c.f.parley){
     const f=c.f,group='The brass key'
     if(!f.eye)add('eye','Fit the key to the eye of the arrow',{group,hours:0,hint:'Try the bee’s route. No injury or equipment required.'},()=>{
       f.eye=true;f.trace=0;f.turn=1
       c.log('You lay the brass shaft against the wood. The bee feels her way along its teeth. HOME. She noses your thumb into one of the three hollows. You feel the tramp of a great many feet through the ball of it.')
     })
     else for(const [i,[id,label,line]] of [
       ['Steel','The long thin wound','Crouched over the knight you see a bee stitching the edges of his wound together with a thread of honey. Under the last stitch two hundred men go by on horseback.'],
       ['Boot','The boot prints','You put one foot back, then the other. Two captains move backwards ahead of you carrying a man between them. Now they are as big as you are. Now you are as small as they are.'],
       ['Grain','The spray of barley','You part the last stems. The bee has shut the wound. In the world outside it, an arrow goes by. In this one, the knight sits up with a start and orders supper for a field full of men.']
     ].entries())add('trace'+id,label,{group,hours:0,hint:'A wrong turn resets the key. The other crossings stay open.'},()=>{
       if(f.trace!==i){
         f.trace=0
         c.log('The arrow turns on its point. You’re back where you started. The bee walks backwards over the last line of her account.')
         return
       }
       c.log(line)
       if(++f.trace===3){
         f.parley=1;f.homeward=true
         c.move('knTent');c.xp('lore',2);c.mark('homeward','Followed the bee through Sir Pim’s last march')
         c.log('Someone pulls the flap of the hours tent aside to let you in. The volley is behind you.')
       }
     })
   }
   if(!landmarks.includes(c.at))return
   if(c.f.boots&&c.at!=='inn') add('home','Walk home in the boots',{group:'Travel',hint:'Return to the Fox and Firkin.'+(c.f.letter?' Set the key’s return trip to '+c.place(c.at).name+'.':'')},()=>{
     if(c.f.ended)c.f.doorstep=c.at
     c.move('inn'); c.log('One enormous stride and you’re back at the inn.')
   })
   const back=c.f.doorstep
   if(c.at==='inn'&&c.f.letter&&back&&landmarks.includes(back)){
     const name=c.place(back).name
     add('retrace','Turn the brass key · '+name,{group:'Travel',hint:'Go back once to the place you left in the boots.'},()=>{
       delete c.f.doorstep
       c.move(back)
       c.log('For an instant you see the inn from outside and yourself inside it, about to step out. The door shuts behind you. '+name+'.')
     })
   }
   if(c.has('knFold')&&c.hp<c.maxHp){
     if(c.f.lavender>c.hour)add('dress','Dress a wound under the cloak',{group:'Essentials',hours:0,cost:{herb:1},hint:'Heal 6 health. The cloak can heal for free in '+(c.f.lavender-c.hour)+'h.'},()=>{
       c.heal(6);c.log('You bruise the leaves between two folds. A green stain creeps up the cloth to the very spot where it hurts.')
     })
     else add('mend','Shelter under the cloak',{group:'Essentials',hours:0,hint:'Heal 6 health. Free once every eight hours.'},()=>{
       c.f.lavender=c.hour+8;c.heal(6);c.log('The old cloth smells faintly of lavender. Your wounds knit beneath it. Give the flowers eight hours to grow back, or tuck a fresh herb in the lining.')
     })
   }
   if(c.f.ride) add('forage','Send out your scouts',{group:'Essentials',hours:2,hint:'Gather three supplies. They may bring duplicates.'},()=>{
     const loot=Array.from({length:3},()=>c.pick(['salt','herb','fish','ore','wood','ink','oil']))
     loot.forEach(k=>c.give(k)); c.log('Your scouts bring back '+loot.join(', ')+'.')
   })
 }
})
