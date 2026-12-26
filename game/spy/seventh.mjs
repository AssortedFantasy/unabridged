import {agents,posts,ok} from './world.mjs'
import {doors,mate} from './fold.mjs'

// Bring the unpaid understudy out of chrome:shadow. Even someone who
// pensioned off all six sources can meet them again on the model.
const testimony=[
 '“It was a hanging.” Pell takes his weight on a wire with just his teeth for a few seconds. “Now, they’d put a very fine wire through the rope. She taught me how the night before. There wasn’t one on hers.”',
 '“A drowning. They were going to throw me into the harbour in a sack.” Gannet makes a fold in a napkin. “See? I go in here. My foot catches a little tag of string. She goes in the other side.”',
 'Hob undoes a stud under his ear and opens his chest to show you a clean rectangular space. “I had to give them a heart. She swapped me hers for the duration. Nobody said how long.”',
 'Ibis has kept the little clay volcano. Once a year, on the anniversary, she fills it with boiling treacle and drops a rose into the crater.',
 'Vetch draws a floor plan on the tabletop. “Never liked a room with just one door. We got her down from the scaffold all right. The way out was locked.”',
 'A mechanical pigeon lands on the sill and holds very still. “It was supposed to come for me. It’s been nesting on her grave. Haven’t had the heart to take its eyes out.”'
]
export function meeting(c,add){
 const f=c.f,h=f.crease,group='The seventh portrait'
 if(!c.done('chrome:shadow')||h.run)return
 if(!h.supper){
   add('supper','Give the understudy her soup',{group},()=>{
     h.supper=true;c.log('The soup goes into her as real things do into a dream. “Rose,” she says, after the second plate. “You might as well call me Rose.”\n\nShe’s legally dead six times. Bring her proof of life from any three sources. Join their numbered drop to any other roof on the model. They can sign through the skylight, even in retirement. A prisoner must come home first.')
   })
   return
 }
 if(h.life)return
 const roof=doors(h.work).roof
 agents.forEach((s,i)=>{
   if(h.signed.includes(i)||h.signed.length>=3)return
   const a=f.people[i]
   add('meetRose'+i,s.name+' · '+(i+1)+' '+posts[i].name,{group,hours:0,
    disabled:!a.in&&!a.home?'Recruit this source.':a.held>=0?'Bring them out of custody.':mate(roof,i)<0?'Touch this roof to another on the press.':'',
    hint:'Hear about the death. Improve trust by one.'},()=>{
     h.signed.push(i);a.trust=Math.min(3,a.trust+1);c.log(testimony[i]+'\n\n'+s.name+' signs the back of the photograph. '+h.signed.length+' of 3 witnesses.')
   })
 })
 if(h.signed.length>=3){
   add('living','Issue a birth certificate',{group,hint:'Permanent. Rose clears suspicion for all three covers. Her certificate lets you change your face in the field.'},()=>{
     h.life='living';f.doubt.fill(0)
     c.mark('living','Registered Rose as a live birth')
     c.log('A clerk weighs Rose, takes her left footprint and gives her a packet of little woollen things. Her properly witnessed certificate supplies the date of birth for any number of additional lives. You can change your borrowed face at any of the six drops.')
   })
   add('troupe','Form a company of substitutes',{group,hint:'Permanent. At the Night Map cast a double to turn an arrest into one danger each watch.'},()=>{
     h.life='troupe'
     c.mark('troupe','A seventh member of the spy ring')
     c.log('Rose sets up a theatre in an empty courtroom, with tremendous acoustics and a long sloping stage left over from the trials. Six people put on a bald wig and a pair of thick spectacles. They take turns playing her part for a change.')
   })
 }else if(c.state.flags.chrome?.films?.shadow?.star&&!h.book){
   add('mole','Show the mole’s little book',{group,hint:'The records count as one of the three witnesses.'},()=>{
     h.signed.push(-1);h.book=true;c.log('Rose flicks through the book twice. The third time she holds out a hand to catch the little animal. He licks her finger and returns, bitterly, to his job.')
   })
 }
}
export function castDouble(c,add){
 const f=c.f
 if(f.crease.life!=='troupe'||f.due||f.map!==-1)return
 f.people.forEach((a,i)=>{
   if(!ok(a)||!a.order)return
   add('doubleRole'+i,(i===f.crease.role?'Withdraw double for ':'Double for ')+agents[i].name,{group:'Rose’s company',hours:0,hint:'One actor per watch. An arrest becomes one danger, so the order still goes ahead.'},()=>{
     f.crease.role=f.crease.role===i?-1:i
     c.log(f.crease.role===-1?'The cast takes a break.':'The company rehearses '+agents[i].name+'’s walk. Check the forecast again.')
   })
 })
}
