// One family at Cross Sticks remembers the year before the loss. A player
// can fill an account book quite differently depending on their own trade.
import {breeds} from './base.mjs'
export function first(c,a){
  const b=breeds[a.breed]
  if(c.past==='field')return 'Without thinking about it you get down and put a finger in the soil. You turn up a white grain just beginning to split. “You were there then,” says Marn. “The autumn without a harvest. What are you going to do this time?”'
  if(c.past==='siege')return 'The first time you put out your hand you have the thumb hooked for a rein, the other hand up to protect your cheek. “Be careful,” says Marn. “That one can tell when you’re afraid.”'
  if(c.past==='mill')return 'Something knocks once in every revolution of the mill. Marn nods when she sees your head turn. “Think what we’ve paid out in bread while he’s been mending it.”'
  if(c.past==='cell')return 'The moment you write your name in the book you see it. The first half dozen pages have been removed and the spine glued back together. “You’re not the first one to look,” Marn says.'
  if(c.state.gear.hand&&c.item(c.state.gear.hand).tags.includes('weapon'))return 'Marn gestures at your hand. “Come to take the field? Here. She’ll give it up to you just as soon as she’s finished eating.”'
  if(c.done('nomad:stud')&&b.kind==='horse')return 'Marn goes perfectly still when she sees the notches in your tally. From now on the keepers will trust you with some very old lines of mares.'
  return '“You have your own mark now,” says Marn. “Remember the first name in your book. When things go wrong you can always work back from there.”'
}
export function keeper(c,add){
  const f=c.f
  const addOne=(id,name,hint,fn,opts={})=>add(id,name,{group:'The keeper',hint,...opts},fn)
  if((c.past==='mill'||c.job==='clock'||c.job==='join')&&!f.clutch)addOne('mill','Listen to the stone','Find the interval. One extra cake and faster mill shifts.',()=>{
    f.clutch=true;c.xp('craft',2)
    c.log('Every fifth knock there’s an echo. You run a bit of washed linen between the teeth. It tears in the same place twice. Three hours later the whole junction comes up in your hand with a little horn button jammed up against the spindle.\n\nMarn gets her sewing basket out and sets it down between you. “That was the morning of my third confinement. Imagine. It’s been catching there ever since.”')
  },{hours:3})
  if(c.past==='field'&&!f.silo)addOne('bury','Put grain under the old hedge','Lay up insurance. Once only, the first short watch unlocks twelve feeds.',()=>{
    f.silo=1
    c.log('You bury the oats by the south-facing bank in a little chest made out of woven reeds, the way you used to do it, marking the place with an old bone. You come by again at dusk to see if anybody has moved it. Twice more in the morning.')
  },{cost:{ranchOats:2}})
  if(c.past==='chart'&&!f.contour)addOne('level','Follow the contour of the chalk','Find the level below which water stands. Ditch the Home ley and Crag.',()=>{
    f.contour=true;f.fields[0].ditch=true;f.fields[2].ditch=true;c.xp('lore')
    c.log('You show her how to draw an equal height on the other side of a chalk valley. Next day a boy is up to his knees in a cut on that side. You see him move his hand, and six or seven seconds later hear him shout that he’s done it.')
  },{hours:2})
  if((c.job==='wolf'||c.done('nomad:four')||c.done('hunt:crown0'))&&!f.hound)addOne('pack','Put the pack through the long acre','Trust a working dog to separate the flock. All four fields gain hurdles.',()=>{
    f.hound=true;for(const p of f.fields)p.fence=true
    c.log('He makes two low sweeps behind the sheep, then a long steady run, eye down. The skin over your ribs contracts. Not once does he look at you and you know for certain he’s heard every word. By the time the keeper gets down here from the top gate you have the pens in place.')
  })
  if(c.fame>=20&&!f.sponsor&&f.homes>0)addOne('sponsor','Stand surety for a household','Pledge your name. The far byre fills up with borrowed bedding and extra stalls.',()=>{
    f.sponsor=true;f.byre=true;c.give('ranchHay',8)
    c.log('A child comes on a tricycle with two bags of clean straw. Behind him the sound of argument. Your name, used twice in succession as a complete answer. The rest of the bedding comes in great armfuls. By dusk the stalls in the far byre stand ready.')
  })
  if(f.letter===2&&(c.past==='cell'||c.job==='oath'||c.job==='barter')&&!f.papers)addOne('spine','Steam open the spine of the book','The original farmer may still be named. Find another way to settle the old account.',()=>{
    f.papers=true;c.xp('lore',2)
    c.log('All six missing leaves are dry to the touch. You go straight to the penultimate line of the last leaf. There has been an entry here in lampblack, now very faint. A right of return for a particular number of children.\n\n“I was one of them,” says Marn. “There were three more. Two, I can tell you exactly where to find.”')
  },{hours:2})
  if(f.papers&&f.letter===3&&!f.settlement)addOne('witness','Call in the children’s title','Permanent. Four founding families take the charter. Gain four sponsored homes and a tithe of eight cream.',()=>{
    f.settlement='charter';f.homes+=4;c.give('ranchCream',8);c.mark('valley','Recovered the children’s title to Cross Sticks')
    c.log('One old man comes from the coast and one from a room directly above the stairs you are sitting on. They look nothing like her. The fourth sends his daughter in an apron made of what used to be sacking for milk churns.\n\n“In that case,” says Marn, “I’d better go first.” And she puts down the same mark with the same hand she used when she was six.')
  })
}
export function friend(c,add,a){
  if(a.met)return
  const x=breeds[a.breed]
  const wet=c.state.gear.feet&&c.item(c.state.gear.feet).tags.includes('waterproof')
  const approach=c.job==='hand'?'Examine the gait':c.job==='bear'?'Sleep in the warm stall':c.job==='ford'&&x.land===1?'Swim the boundary ditch':wet?'Stand in the trough':c.state.gear.hand?null:'Offer your bare palm'
  if(!approach)return
  add('greet',approach,{group:'First meeting',hint:'Build trust once. A trained hand can clear an ailment.'},()=>{
    a.met=true;a.trust=Math.min(6,a.trust+(c.job==='hand'||c.job==='bear'||c.job==='ford'?2:1))
    if(c.job==='hand'){a.ail='';a.shape=6}
    c.log(c.job==='hand'?'You put your fingers over the pulse and wait for the quick movement of the skin to settle. The last time you did this it was a boy and you had to tell him everything you were about to do. You tell '+a.name+' too.':c.job==='bear'?'You take the warm dry place at the back, leaving a space near the door for her to stand in. When you wake, something is leaning all its hot weight on you.':c.job==='ford'&&x.land===1?'There’s a steep place at the far end where the water runs hard at the bank. You put your arm across her neck and let her tow you the last few yards.':wet?'You step right into the drink in your good boots. '+a.name+' takes an enormous interest in this proceeding.':'She gets a good long sniff of the open hand. A bead of sweat in the heel of it makes her want to lick it.')
  })
}
