import {person,holder,people,keys,nameOf,responsive,pairLove,sweet} from './people.mjs'
const talks={
 c:[
  ['Caz takes you to his boxing club. They have put a bowl of lilies where the punch bag used to hang. “My husband. A year today. I’d quite forgotten.”',
   ['Get in the ring with him','Two left hooks and a jab. The lilies go over. For a moment he looks absolutely scandalised. Then he starts laughing.',1,1],
   ['Ask what he was like','“Very unsound in the wind. Very pleased with his feet. I can’t think of a day went by he didn’t tell me a joke.”',0,2]],
  ['The baths want him back on nights. “I said I’d ask you first.”',
   ['Tell him you’d hate it','“I’d hate it too. We’d get a good bed out of it though.” You work it out. The bed would be empty five nights a week.',2,0],
   ['Offer to get up for breakfast together','“You can’t do it. Nobody can.” But he comes round at four with a ham and an alarm clock to see.',1,1]],
  ['A girl comes in with three empty pots for him to fill. All that’s left is the soup you were going to share.',
   ['Send him to sit down and cook another batch','You put an onion in his hand. “All right, then. Just the one.” You have to lean on his shoulders to keep him on the chair.',1,1],
   ['Take the girl out to eat','Back from the stalls you find two full bowls cooling in the yard. The girl gives him a bag of hot nuts.',0,2]]
 ],
 l:[
  ['Liv takes out eight little plaster studies of your head. “Would you pick yourself out of a crowd?”',
   ['Pick the ugliest one','“Don’t flatter yourself. That’s me at twenty.” When you object she gets a mirror and shows you the nose.',1,1],
   ['Ask to see the back of each','There you are. A little hollow you’ve felt a hundred times under your thumb. “It’s the best part of you,” she says.',0,2]],
  ['“I want to carve the founders of this city as they looked the moment before they died.” She shows you a drawing of a man in a bath.',
   ['Tell her who the founders left out','She gets another sheet. “Tell me their names.” You spend the evening putting in the woman with the towels and the boy with the bucket.',2,0],
   ['Get in the bath to model','She leaves to give you privacy. You call her back. You’ve only taken off your socks.',1,1]],
  ['A pupil has signed Liv’s name to a figure of great beauty. The seal on its sale is wet.',
   ['Take it round and show the pupil’s mother','She confirms that Liv has never in her life been able to carve a convincing pear. The daughter gets a telling off and an order for six.',1,1],
   ['Ask whether she’s jealous','“Sick with it.” She buys the figure and puts it where she can see it from her bed.',0,2]]
 ],
 p:[
  ['The Pink is running a column of predictions for the season. “I’ve tipped a crippled mare, a retired champion and a dog that’s afraid of grass. Pick one.”',
   ['Back the dog on the cinder track','The dog comes in backwards in a blaze of sparks. You walk Pip home on the winnings, by way of three different dance halls.',1,1],
   ['Find out why the mare is running','She’s a walking advertisement for an ointment. The pair of you follow her all afternoon. There’s a book in it.',0,2]],
  ['Pip knows a club where you can bet on the length of a kiss. “Two minutes is about the limit, I believe.”',
   ['Bet on a pair of snails','At the end of the third hour you sell your interest and leave the snails to it. Pip’s makeup has run all the way to their collar.',2,0],
   ['Sit counting the moments between kisses','“That’s the interesting bit.” Pip borrows your figures for a long piece on the decline of anticipation in the modern game.',1,1]],
  ['An old flame is writing to Pip again. The address on the envelope is an instruction to the bearer to look for the loudest person in the room.',
   ['Help them write back in kind','You settle on “To the bearer’s third-best friend, at his usual table.” It reaches him at once.',1,1],
   ['Sit on the letter until they ask for it','They never do. “I only wanted somebody to know.”',0,2]]
 ]
}
const visits={
 c:['quay','Orr Ferry','The ferryman has a new baby. Caz shows you how to get a bird, a fish and a rabbit out of the same very clean napkin.','You hold the baby while Caz feeds the ferryman with a spoon.'],
 l:['ruin','Saint Orra’s Keep','On the underside of an arch a mason has scratched the marks she made for herself alone. Liv moves your hand along them. The span of the woman’s fingers exactly matches yours.','You climb to the top to see where she sat to eat. A perfect oval of grass grows there.'],
 p:['coast','Shingle Bay','You draw a course in the shingle for the sandhoppers. Pip gives you odds of a hundred to one against the survival of the meeting.','When the tide comes in you’ve collected a crowd of thirty and a promise of a cup from the mayor.']
}
export const destination=k=>visits[k][1]
export function outing(c,add){
 const k=c.f.trip
 if(!k||c.at!==visits[k][0])return
 const r=c.f.people[k],p=people[k]
 add('out','Meet '+p.name+' at '+destination(k),{hours:2,hint:'Stay here after the outing. Return to Cuplight in Lorn when you like.'},()=>{
   r.travel=true;c.f.trip=''
   responsive(c,r,2,2,visits[k][2]+' '+visits[k][3])
   c.heal(5);c.xp('heart',2)
 })
}
const others=(c,k)=>keys.filter(j=>j!==k&&sweet(c.f.people[j]))
export function courtScene(c){
 const k=c.f.focus,p=person(c),r=holder(c)
 if(r.talking)return talks[k][r.talking-1][0]
 if(r.promise)return '“Six Saturdays upstairs,” says '+p.name+'. “We’ll remember what happens in between. We keep our ages here. One life each, no second go with the same person.”\n\nWhat would you want to do with thirty-one years? Choose a private ambition. '+p.name+' wants '+p.dream+'.'
 return p.interest+' Ease '+r.ease+' · spark '+r.spark+'. '+(r.kind?(sweet(r)?'You’re courting.':'You’re close friends.'):'Two ease for friendship. Two ease and two spark for courtship.')+(r.kind?' Upstairs, the Last Room offers a trial of living together. You can always come out between Saturdays.':'')
}
export function courtActions(c,add,start){
 const k=c.f.focus,p=person(c),r=holder(c),f=c.f
 if(r.talking){
   const i=r.talking-1
   talks[k][i].slice(1).forEach(([label,text,s,e],j)=>add('reply'+j,label,{hours:0},()=>{
     responsive(c,r,s,e,text)
     r.dates.push(j);r.talking=0
   }))
   return
 }
 if(r.promise){
   for(const [id,label] of [['boat','Captain a ship'],['music','Write an opera'],['clinic','Learn medicine']])add(id,label,{hint:'Starts your one life together upstairs.'},()=>start(c,id))
   add('later','Talk it over another time',{hours:0},()=>{r.promise=false;c.log('You leave the door ajar.')})
   return
 }
 if(r.dates.length<3)add('walk',({c:['Visit the boxing club','Walk Caz home','Stop for soup'],l:['Visit her studio','Look at a new drawing','Attend a sale'],p:['Read the racing column','Try a private club','Collect the post']})[k][r.dates.length],{},()=>{
   r.talking=r.dates.length+1;c.log(talks[k][r.dates.length][0])
 })
 if(!r.travel&&!f.trip)add('invite','Arrange to meet at '+destination(k),{hours:0,hint:'Optional outing. Walk there on your own schedule. Adds two spark and two ease.'},()=>{
   f.trip=k;c.log('“Meet you at '+destination(k)+'. Take your time.”')
 })
 if(f.trip===k)add('cancel','Call off the outing',{hours:0},()=>{f.trip='';c.log('There’s always another day.')})
 if(!r.play&&c.done('stage:house'))add('balcony','Borrow the empty theatre in Lorn',{hint:'A favour earned at the Borrowed Ladder. Two spark and two ease.'},()=>{
   r.play=true
   responsive(c,r,2,2,({c:'Caz sits with his feet up on the royal box and does an imitation of the Queen eating a pear.',l:'Liv tries out a sequence of tragic poses on a revolving stage. You take a turn. “I’ve seen worse,” she concedes.',p:'Pip shows you where they used to hide to watch rehearsals. It’s a good deal cosier with two.'})[k])
 })
 if(!r.kind){
   const other=others(c,k),lock=other.length&&(k==='c'||other.includes('c'))
   add('court','Ask to be sweethearts',{hours:0,disabled:lock?'Caz wants exclusivity at Cuplight.':r.ease<2||r.spark<2?'Spend time together for two ease and two spark.':'',hint:'Court openly here. '+(other.length?'Include '+nameOf(other[0])+' in the conversation.':'')},()=>{
     r.kind='love'
     c.log((pairLove(c)?'You tell '+p.name+' about '+pairLove(c)+' on the road. “I’m glad I know.”\n\n':'')+(other.length?'The three of you sit in the back yard until it is quite clear who would like to be invited to breakfast and who would really prefer to have the morning off.\n\n':'')+p.motto+' '+p.name+' takes your hand.')
     c.mark('love'+k,'Began courting '+p.name+' of Cuplight')
   })
   add('friends','Ask to be close friends',{hours:0,disabled:r.ease<2?'Spend time together for two ease.':'',hint:'A lifelong friendship. You can still share the Last Room. Closes courtship here with '+p.name+'.'},()=>{
     r.kind='friend';c.log(p.friend)
   })
 }else{
   if(sweet(r)&&!r.kiss)add('kiss','Ask for a kiss',{hours:0},()=>{r.kiss=true;c.log(p.kiss)})
   add('promise','Discuss a trial in the Last Room',{hours:0,hint:'Live through six Saturdays in a possible future.'},()=>{
     r.promise=true;c.log('The room is paid for. On the bedside table is a contact print of two very old people. The faces haven’t come out.')
   })
   if(sweet(r))add('cool','End the courtship as friends',{hours:1,hint:'Permanent. Frees you to court somebody else.'},()=>{
     r.kind='friend';c.log('It takes some time to find the right distance to sit from each other. '+p.friend)
   })
 }
}
