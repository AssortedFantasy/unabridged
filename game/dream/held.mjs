import {names,top,spell} from './thread.mjs'

// An exchange has one owner, but the extra law follows down through
// every nested layer. Coming back the other way can put it out of reach.
const days={
  siege:['g','the morning the drum stopped','An end to the noise, you’d thought, and then the other head of the drum moved outwards. There were living people in the dark behind the skin. When you leaned in very close you could feel the pressure of a mouth.','“I keep seeing him having a go at the inside of it with his nails. Was he ever out?”'],
  court:['G','the weight of a woman’s voice','The bride was so shy you had to stand against her to feel the word come up through the bones of her arm. She moved her mouth at the wrong moment and you had to hold an ordinary little word like “and” for the length of a whole life. In this account of it she floats out of her dress and lodges in the beams above you.','“I said I did. When I came to tell somebody what I’d agreed to all I could think of was the name of a flower.”'],
  mill:['t','a hand fast in a vice','It was the easiest thing in the world, once you had the screw to turn cleanly, to make the old man a grip for the work. Now the whole of your trade is in that one screw. Back it off a little further and there’s a damp end of an arm in the jaws. You look at it till the ends of the fingers have finished growing.','“I counted seven on one side and three on the other. I thought I could square it if I got them all into gloves.”'],
  chart:['D','the town in the comma','Someone has put all the copies of your atlas edge to edge over the holes in the roof. The rain falls out of a hill it would have taken a lifetime to reach. You turn a page and your own street, on which a man is shutting up a shop, is joined onto the back of that hill. You are on both sides of the join.','“Can you get back there? I’ve left a thing I want in the window of a shop that’s shut.”'],
  cell:['d','the inside of the stranger’s coat','It is very hot in there. Much hotter than you remember. At first you think the blows have stopped, then you hear the wheezing of a man with a bad lung. He’s round the other side of the coat leaning his whole weight on it. As long as he holds the line of that wall you will never have to look out again.','“You’ve no right. I was quite content to have forgotten the heat. It wasn’t even my back.”'],
  field:['R','the last of the standing crop','There’s a person under the highest part of the field trying to hold the grain up on a fork. The crop has gone over in all sorts of directions and a long way down underneath it the water is still rising. You stay to see how long the person can go on doing it.','“I was in such a temper with that fool. All that good time to get away on the road before anybody else got to it.”']
}
const touch={
  R:'Lin has been in your place all the way through it. Only when you hear her shout for Sal do you realise she thought she would be under there for good.',
  G:'The girl is in it. The woman with the kite has seen it all happen to her and cannot for the life of her remember where she’d been herself at that age.',
  T:'In the place where you expected to find yourself you see Bram at the age of ten holding a cold spoon to his cheek. A man is watching to make sure he doesn’t take it off.',
  D:'Noon goes on doing the very last thing he did again and again until you take him by the shoulders and turn him in another direction.'
}
export function lend(c,add){
  const f=c.f,n=top(f)
  if(!days[c.past]||f.loan||f.returned||f.hand||n.id==='X')return
  const [law,day,story]=days[c.past]
  add('lend','Lend '+names[n.id]+' a day of your life',{hours:0,group:'The exchange',hint:'Give them '+day+'. Keep “'+spell(law)+'” in their layer and deeper. Only one sleeper can take it. They’ll remember.'},()=>{
    f.loan={past:c.past,id:n.id}
    n.borrowed=law
    c.log(story+'\n\n'+touch[n.id]+'\n\nYou can go over it together when you wake up.')
  })
}
export function incoming(f,n) {
  if(f.loan?.id===n.id)n.borrowed=days[f.loan.past][0]
}
export function visit(c,add) {
  const f=c.f
  if(!f.loan||f.nights.length||f.returned)return
  const {id,past}=f.loan
  if(!f.echo)return add('echo','Ask '+names[id]+' what they saw',{hours:0,group:'The exchange'},()=>{
    f.echo=true
    c.log(names[id]+' keeps well out of reach. '+days[past][3]+'\n\n“Have I got this now? For the rest of my nights?”')
  })
  add('returnDay','Take the day back',{hours:1,group:'The exchange',hint:'End the extra law permanently. Take one of their images out into daylight.'},()=>{
    f.returned=true;delete f.loan
    const item={R:'dmDrop',G:'dmWing',T:'dmIvory',D:'dmHinge'}[id]
    c.give(item)
    c.log('You let '+names[id]+' search among the things in the room for something to put between the two memories, yours and theirs. They choose the '+c.item(item).name.toLowerCase()+'. Now there is a short blank place at the end of that day where you sense something has been done to you.')
  })
  if(!f.kept)add('keepDay','Tell them to use it',{hours:0,group:'The exchange',hint:'Keep the law. They may enter your room in a later dream.'},()=>{
    f.kept=true
    c.log('“I have a use for it already,” says '+names[id]+'. “You’ll see.”')
  })
}
export function guest(c,add){
  const f=c.f,n=top(f)
  if(!f.kept||!f.loan||f.nights.length<2||n.borrowed||f.nights.some(k=>k.id===f.loan.id))return
  const {past,id}=f.loan
  add('breakIn','Let '+names[id]+' in through your room',{hours:0,group:'The exchange',hint:'Use their law here without adding a layer. It will leave when you wake.'},()=>{
    n.borrowed=days[past][0]
    c.log(names[id]+' steps down off a bed that you have good reason to know hasn’t stood in that position for years. The light is coming in on the wrong side of it. “Now you know how it is to have someone going through your things.”')
  })
}
