// The old Antler Diet action ids survive in saves and routes. Tonight the only
// decision on the table is which way to carry a bed with a man still in it.
import {keys,houses,actor,like,gain,feud,count} from './shared.mjs'

const pieces=[
 [
  ['Leave the gate to the toll keeper','One family through. The toll keeper keeps the coins.','The woman in the booth counts you and Tuesday as one. She has a point.'],
  ['Run the gate open on its own chain','An open road for all, even the king’s dogs.','Mother Otter will put the end of the chain in a boat and let the river do the work.']
 ],[
  ['Leave the pay list locked away','The palace can still buy the dead. Families stay hidden.','“Some people worked very hard to get in there,” Viol says. “I ought to know. I sold them the places.”'],
  ['Nail the pay list to the gate','Expose buyers and families. Someone in Veil must get the bolt out.','Lace gets her own hammer. One of the names near the bottom is hers. She wants the whole sheet up where the neighbours can see it.']
 ],[
  ['Put Rian back in the royal bed','Leave him to face his father in the morning.','“Ask him not to put his boots on the cover,” Rian says. “My father. You won’t be able to wake him once he’s lying down.”'],
  ['Get the two of you into the bed','Decoys for Rian. Someone else has to marry the princess.','“Make a space in the middle,” says Rian. “My father always gets in the middle. He has a good deal of trouble turning over.”'],
  ['Put the whole bed in the river','No one gets the capital. Each door to its own people.','“The whole thing?” says Mother Otter. “It’s worth half the treasury. Hand us a dry saw.”']
 ]
]
const deals={
 Pike:['Give Linn the road through the orchard','She catches Lace’s eldest at the first stile and makes him carry her horse’s shit across the orchard on his little shovel. She stands at the gate and times him.','Pike supplies the uniforms. Fig loses the road.'],
 Fig:['Let Lace empty the stables','In ten minutes there’s a recruiting sergeant in stockinged feet pleading for the price of a single ride and an orchard full of little boys up on the hussars’ horses, whooping like demons.','Fresh horses. Pike goes barefoot.'],
 Veil:['Pledge the funeral boats to Viol','He changes the padlock on the river. For half an hour a dead man hangs horizontally six feet out over the water waiting for his widow to find a penny.','Get the key. Reed pays interest.'],
 Reed:['Drop the banks’ records overboard','The river smells of the sweet water that comes off a grindstone. A boat floats through a cloud of soft white addresses, the ink clinging to its sides.','A boatman will come. Viol loses the debts.']
}
const threaten={
 Pike:'“Show it to my husband. Show it to every man in his regiment and have them sing it at his birthday.” Linn snatches at the little paper nevertheless. She misses on the first try.',
 Fig:'“I used to think you had the nicest eyes of anyone in this house.” Lace folds the report up. “I suppose there’s a reason why they’re set so close together.”',
 Veil:'“Yes, I did.” His lips are holding a smile. “I did it to your friend, I did it to your friend’s brother and I should do it to you at once if I thought I could get the same price this year.”',
 Reed:'She works her string round your wrist with one jerk. The imprint lasts all the way to supper. “Mind you come and collect. I have the coin in the river under a stone as big as your head.”'
}
const parts={Pike:'a guard’s coat',Fig:'the orchard ponies',Veil:'a key to the back stairs',Reed:'a passage by boat'}
function motives(c){
 const f=c.f
 if(f.tue)return {
  Pike:f.solo.miLodge?'Linn remembers you.':'',
  Fig:f.solo.miFruit?'You know the hands.':'',
  Veil:'You could pick his lock in your sleep.',
  Reed:f.proof.boots?'She knows your boots.':''
 }
 const gear=c.state.gear
 return {
   Pike:c.past==='siege'?'You know the relief password.':c.job==='ward'?'A shield bearer goes where the body goes.':c.done('host:peace')?'Half the watch owes you a life.':c.wears('knife')?'The bone handle marks you for a butcher.':'',
   Fig:c.past==='field'||c.job==='field'?'They know the calluses.':c.job==='wolf'?'Anything you want, for the outrider.':c.done('plot:fair')?'They have seen your work.':c.count('coin')<=2?'They think you belong in the kitchen.':'',
   Reed:['ford','salt'].includes(c.job)||c.done('sail:charted')?'You know the inshore marks.':c.past==='court'?'They need a voice for the wake.':c.past==='mill'?'Someone has to make the gate run backwards.':'',
   Veil:c.job==='palm'||c.done('heist:quiet')?'You know the lock.':c.past==='cell'?'The man inside used to know you.':c.count('coin')>=50?'Money counts as ID here.':gear.body&&c.items[gear.body].tags.includes('silk')?'In silk you can walk straight upstairs.':''
 }
}
function plan(c){
 const f=c.f,causes=motives(c)
 const help=Object.fromEntries(keys.map(k=>[k,
   f.debts[k]?'Dirty work.':f.kept[k]===actor(f)?'Coming for love.':causes[k]|| (f.letters[k]&&like(f,k)>0?'You have an invitation.':'')]))
 for(const [a,b] of [['Pike','Fig'],['Veil','Reed']]){
   if(feud(f,a)&&help[a]&&help[b]){
     if(f.debts[b]&&!f.debts[a]||f.kept[b]===actor(f)&&!f.debts[a])help[a]=''
     else help[b]=''
   }
 }
 const route=(help.Pike||help.Fig)&&(help.Reed||help.Veil)
 return {help,route,crew:keys.filter(k=>help[k])}
}
export function councilScene(c){
 const f=c.f
 if(!f.session||f.crowned||c.at!=='miStair')return
 const {help,route}=plan(c)
 return ['The king rides with his bedchamber staff to see the prince put down like a lame dog. He’s never known the way in. You have until you show him. Decide who’ll be in the bed by then.',
   'Tonight · '+pieces.map((p,i)=>p[f.draft[i]][0]).join(' · ')+'.',
   'For a quiet escape use a coat or ponies, and a key or a boat. Your hands have '+(keys.filter(k=>help[k]).map(k=>parts[k]).join(', ')||'nothing yet')+'. '+(route?'You can move out.':'Borrow the other face, seek the houses or make a bargain.')+' A feud keeps rivals off the same job.'].join('\n\n')
}
function price(c,method){
 if(method==='force')return c.past==='siege'||c.job==='ward'?'obedience':c.count('coin')>=40?'pillage':'shots'
 if(method==='break')return c.f.tue?'first':c.past==='cell'||c.job==='oath'?'name':'last'
 if(c.f.tue)return c.f.will<0?'skips':'inside'
 if(c.fame>=20||c.done('lists:champion'))return 'fame'
 if(c.past==='court'||c.job==='house')return 'royal'
 if(c.past==='chart'||c.job==='glass')return 'map'
 if(c.job==='palm'||c.job==='salt')return 'cut'
 return 'inside'
}
const scene={
 obedience:'The first two come at you in the dark. You find you remember how to make that noise in the back of your throat. The one men will obey before they can see who’s making it. You have them get the old man up on a table. He weighs remarkably little without the royal bed under him. One of them asks where to put him. “In the fucking linen,” you say. Nobody asks again.',
 pillage:'You take for granted that the soldiers will go to the king’s rooms. They know exactly how much you have in your purse. At the first sick horrible instant you think they’ve come for you. Then they go by in a great wind of stale bodies and silver fittings, straight for the coin chest you pointed out to them. They leave a hunting coat on the floor with both arms still buttoned up in it.',
 shots:'The muskets go off in a room with no windows. A hundred people fall together. Nobody’s hit. In the rush to get up again a man’s hand goes under the foot of the bed. You can hear him asking you quite politely to get it out even after you’ve got the bed on the road.',
 first:'I go in the first boat. They all know me. There’s even a little stir in the back as I go past, a pulling in of knees, a space where I used to sit. “We won’t be stopping here,” I tell the one beside me. He was my father once. He goes to get us a blanket. He doesn’t look back.',
 name:'They ask for your true name to be entered among the list of those arriving at the palace for the laying out. You give them the old professional answer. “My mother will be here presently. Ask her.” They put you down as dead in her place. You never thought to use the trick on this side of the grave.',
 last:'In their long good clothes the dead come through the windows of the palace to pay their respects. The pallbearers take the bed right past them on the way in. What should be the face of the king looks up from the pillow, but you’ve given them a mirror and they each see the one person they are certain ought to be there.',
 inside:'They carry the bed as far as the turn in the stairs where it sticks. There’s quite a lot of being careful about the paint on the walls, then somebody says “Bollocks to it” and takes a running jump at the headboard. It goes through and out into the night with the squeal of a pig in a butcher’s hands.',
 skips:'For about a minute it occurs to me I have money, my own feet, the bloody bed out in the drive and absolutely no need to go down there and fetch you. I go quite a long way with the money. Then I buy a bag of nuts and go back for you after all. I keep the change.',
 fame:'A woman screams your name the instant the little gate swings open. You almost call the whole thing off. Then the infantry come round the corner four deep, trying to see you, and leave the road behind them empty all the way to the river. You stand under the lamp and sign things for the best part of the night. By the time they feel the broken lock the bed is away.',
 royal:'One of the king’s men takes your arm at the elbow where the important blood goes through. “They’ve been waiting for you for half an hour.” You go in and give him the bedtime song. You’ve given it to brides, grooms, men who haven’t the strength to stand. The old man mouths every word as they take the bed from under him.',
 map:'The old man has had a diagram of the palace tattooed on the insides of his eyelids so that he can get safely to a pot in the dark. You turn the diagram over in your head. Three doors that won’t have a guard on them. One that will take the bed without scratching.',
 cut:'They turn out every carriage twice. They turn the beds out too. The one place it never occurs to them to look is where you would have put the first of your exports, back in the days before the roads came home. In the very hands of the man doing the searching.'
}
const prize={inside:9,royal:15,map:12,skips:2,cut:18,fame:0}
function lift(c,method){
 const f=c.f,{crew}=plan(c),[r,s,g]=f.draft
 f.crowned=method;f.speaker=actor(f);f.cabinet=crew
 const how=price(c,method)
 f.nightWork=how
 c.log(scene[how]+'\n\n'+[
   'At three in the morning you put Rian back in his own room, on his own pillows. “He’ll come by again,” he says. “He turns up at all hours. I shall have to keep the chamber pot about my person.” For many months the kingdom is run from that bed.',
   'You and Tuesday get in at opposite ends, in matching nightshirts. The king’s daughters want a look at both before anybody marries anybody else. It becomes quite the fashion to sleep with your feet on the pillow. When somebody wakes the king up to ask which of the two of you he meant to name as heir, he puts the pillow over his head.',
   'The thing sinks stern first. The foundations of the palace follow it down. When there’s nothing left but the rooms the servants used to sleep in they send a boy down for a hatchet and knock the walls out between the rooms. It’s a parliament of the hungry. A whole ox a day turns on the spit.'
 ][g])
 c.log((r?'The first thing through the empty toll house is a cart, laden with beds, pots and children. The soldier on duty stands to attention with tears in his eyes. He’s gone six years without seeing his people.':'You leave the old woman in her little booth with her spoon held out. On the far side of the river they start digging a way underneath.')+'\n\n'+(s?(crew.includes('Veil')||method!=='vote'?'At first light there’s a man reading from the great list in a voice you can hear three streets over.':'Without the bank’s key you get as far as putting up the index. It’s enough for a woman to find her husband and for a man to come looking for his runaway wife.'):'Tuesday sees the light go out in the strongroom. “We’ll be for sale again in the morning, then.”'))
 if(s&&method==='vote'&&!crew.includes('Veil'))f.indexOnly=true
 c.mark(['prince','twins','parliament'][g],['Put Rian back in bed','Kept the old king guessing','Drowned the royal bed'][g])
 if(method==='vote'){c.mark('pact','Stole the king’s bed without firing a shot');if(prize[how])c.give('coin',prize[how])}
 if(how==='obedience'||how==='map')c.give('rope')
 if(how==='fame')c.give('cloth',3)
 if(how==='pillage')c.give('iron',2)
 if(crew.length===4)c.mark('union','Got four enemies into the same bedroom')
 c.give('miSeal');c.xp(method==='force'?'blade':'guile',3)
 c.log('From a fold of the bed linen you shake out the king’s private seal. Under the lowest stair a red hand is rattling a spoon against your ankle. Six fingers.')
}
export function council(c,add){
 const f=c.f
 if(!f.session||f.crowned||c.at!=='miStair')return
 const group='A bed in the road'
 for(const [i,options] of pieces.entries())for(const [n,[label,hint,line]] of options.entries())if(f.draft[i]!==n)
   add('law'+i+n,label,{group,hours:0,hint},()=>{
     f.draft[i]=n;c.log(line)
   })
 const {help,route}=plan(c)
 add('audit','See who’s coming with you',{group,hours:0},()=>{
   c.log(keys.map(k=>k+' · '+parts[k]+'. '+(help[k]||'Nothing doing.')).join('\n')+'\n\nA personal invitation on friendly terms, a night with a lover or a useful profession can get you in. A bribe or a threat works too. Pike and Fig won’t ride together, nor Reed and Veil. Resolve a feud by leaving a ring at each end after you’ve got both letters.')
 })
 for(const k of keys){
   if(f.debts[k])continue
   const p=houses[k],group='Bedfellows'
   if(f.debts[p.rival]!=='grant')add('give'+k,deals[k][0],{group,hint:deals[k][2]+' Costs two standing with '+p.rival+'.'},()=>{
     f.debts[k]='grant';gain(c,p.rival,-2);c.log(deals[k][1])
   })
   if(f.secrets[k])add('force'+k,'Blackmail '+p.name,{group,hint:'Use their secret to get '+parts[k]+'. They’ll remember.'},()=>{
     f.debts[k]='force';delete f.secrets[k];c.log(threaten[k])
   })
 }
 const fee=prize[price(c,'vote')]
 add('pass','Smuggle the bed out',{group:'The king is coming',hours:3,hint:'Finish the trysts and errands first. '+(fee?fee+' coin.':'Your fame attracts a crowd. Cloth instead of money.')+(f.draft[1]&&!help.Veil?' Only the index gets out.':''),disabled:route?'':'Get a coat or ponies AND a key or boat.'},()=>lift(c,'vote'))
 if(f.letters.Pike||f.fell)add('swords','Send in the troops',{group:'The king is coming',hint:'Quick and dirty. Closes house errands and trysts.'},()=>lift(c,'force'))
 if(f.letters.Reed||count(f)>=2||f.tue)add('hands','Let in a funeral procession',{group:'The king is coming',hint:'Let the dead distract the king. Tuesday can always do this. Closes house errands and trysts.'},()=>lift(c,'break'))
}
