// One voluntary apprenticeship at a time. Other adventures' actual XP grants count.
// No external module id or location is needed in the save. Snapshot the place name
// so a later change to an optional road cannot strand a partially completed career.
import {people,nameOf} from './people.mjs'
import {ambitions} from './trial.mjs'
const courses={
 c:{
   pitch:'“Why did nobody ever tell me I could open the place before I had the money? I need a good supplier. I need some friends who know what to do with their hands.”',
   lessons:[
     ['wild','coast','Choose fish for the first supper','Caz taught you a little trick with the gills. The three freshest fish on the beach are still in the sea. You sit on the sand with a line out until a man comes up and offers you a share in the catch.'],
     ['heart','free','Interview a kitchen boy','The boy is fifty-two. When he moves his hands the people in the room get out of each other’s way as if by magic. You put him in charge.']
   ],
   before:'The new kitchen is in the old bath laundry. The men have come uphill to change after work for so many years that they come in taking off their shirts.',
   share:'His name goes up in chalk. At the end of the week he rubs it out and puts the next cook’s name there.',
   private:'Caz bolts the door, still holding a spoon in his teeth. “For the very great satisfaction of opening it myself in the morning.”'
 },
 l:{
   pitch:'“I’ve had a pupil sitting on my bucket for a week. I think if I could find a piece of work simple enough to set her going I might get to sit down.”',
   lessons:[
     ['craft','ruin','Take a rubbing from a plinth','A letter at the foot of the column is begun four times and finished once. You lift the whole lesson in a piece of cloth rubbed with charcoal.'],
     ['lore','court','Find a pupil in the archives','The clerk is copying the capital letters out of a book of executions. What you take at first to be a large and graceful flourish is the mark put through a name when the order is rescinded.']
   ],
   before:'On the first day of school the gate is too heavy for any of the pupils to open. Liv gives them the morning to come up with a solution.',
   share:'By noon the gate is off its hinges and spread across a dozen little knees. They are carving their names on the back of it.',
   private:'At one she lowers a little basket of tools over the wall. They take it apart and build a ladder.'
 },
 p:{
   pitch:'“I want you to come out with me and look for the part of the story nobody thought worth telling. Then I’ll know how much paper to buy.”',
   lessons:[
     ['guile','quay','Talk your way into the betting tent','In the quiet part of the tent you find the man who lays the opening odds. He has never in his life seen the horses. “You see, it’s the people outside I have the pleasure of betting against.”'],
     ['wild','fell','Follow a greyhound at exercise','A piebald dog takes you clean across a hill and stops at a hole in a wall. She’s been nursing a litter of orphaned foxes.']
   ],
   before:'The first issue of the Pink as a free paper has an extra fold. Pip shows you how to get a very serviceable hat out of it.',
   share:'The hats march through the town. You can pick out an entire party of candidates for municipal office by the fact that none of them are wearing one.',
   private:'“Last night I put in exactly what I wanted to put in. And I took out something perfectly true because the person it was true of had asked me nicely.”'
 },
 boat:{
   pitch:'There’s a boat for sale under the ferry. That was how it was advertised, with a small correction in a later hand. When the tide goes out you can see the top of the mast.',
   lessons:[
     ['craft','quay','Raise a sunken hull','An empty barrel under each end, a line round the mast. When she comes up she’s got the name of a ship that went down with all hands in the open sea.'],
     ['wild','coast','Read the gulls from the beach','One of the birds flies straight out and then makes a swerve where no obstacle can be seen. You mark the place where the wind changes. Three hours later the first rock shows.']
   ],
   before:'You write your name in the book. The hand looks very small there, under the name of the last master.',
   share:'You send out the boat with half the town aboard to see what she will carry. From a distance she has the appearance of a small floating church.',
   private:'You look through the glass at the place on the water where the sails of an arriving ship would first begin to show. You have an odd feeling you will see yourself coming the other way.'
 },
 music:{
   pitch:'You’ve spent years waiting for a theatre with the right shape of arch. Your own room has an arch over the door. Two people would make an audience.',
   lessons:[
     ['lore','court','Borrow the plot of a famous case','There’s a page missing between the murder and the trial. You set out to write one and by the end of the afternoon have managed to exonerate everybody except yourself.'],
     ['heart','free','Ask the neighbours to be the chorus','You make a row of marks on the back of your hand, one for each person who says yes before you’ve had time to mention money. You get well up your arm.']
   ],
   before:'The opening night. You put your ear to the door and listen to the noise of a roomful of people taking their places in the dark.',
   share:'When the heroine comes to the last word it is already being passed up from the back of the room. The audience sends her away with a very good idea for a second ending.',
   private:'Afterwards you go about for a long time in the streets looking up at open windows until at last you hear it, a little bit of the third act, coming back down again.'
 },
 clinic:{
   pitch:'A row of small rooms opening on to the street. Somebody has chalked a little picture of a hand on one of the doors. You could begin there.',
   lessons:[
     ['wild','woods','Learn the names on a healer’s walk','An elderly man shows you the place in the wood where the sick people come to meet him in the spring. He tells you their names first, then those of the trees.'],
     ['heart','still','Sit with a mourner until morning','It takes her a long time to say what she came to say. The man who left was a brutal man. She is glad that he has gone. She has never been so lonely in her life.']
   ],
   before:'After all the rehearsals the first person who comes through the door only wants directions to the public baths.',
   share:'You put a little map up on the wall. It is very popular. A woman comes in to ask if you would mind showing her how to read it.',
   private:'You leave the door open. At four a man walks in holding his own hand as if it were detachable. You make a place for him.'
 }
}
const title=id=>people[id]?.dream||ambitions[id][0]
const pending=a=>courses[a.id].lessons.filter(([s])=>!a.done[s])
// Fishing on the very quay where you meant to study hulls should not strand the other lesson.
const route=(c,a,site)=>Object.values(a.done).includes(c.place(site).name)?'vine':site
const full=a=>!pending(a).length
export function notice(c){
 const a=c.f.work
 if(!a)return ''
 const next=pending(a).map(([s,k])=>s+' at '+c.place(route(c,a,k)).name).join(' and ')
 return 'Working towards '+title(a.id)+' with '+nameOf(a.k)+'. '+(full(a)?'Return to Cuplight.':'Gain experience in different places. Try '+next+'.')
}
export function abroad(c,add){
 const a=c.f.work
 if(!a)return
 for(const [skill,site,label,line] of pending(a))if(c.at===route(c,a,site))add('learn',c.at===site?label:'Study '+skill+' at the press house',{group:'The waking years',hours:2,hint:'Learn '+skill+' towards '+title(a.id)+'.'},()=>{
   c.xp(skill,2);c.log(c.at===site?line:'At the evening class for the people who work in the vineyards you discover that half the room are saving up for a second career. The woman next to you has been a captain twice over.')
 })
}
export function learn(c,action,prev){
 const a=c.f.work
 if(!a||c.at==='affairsStair'||c.at!==prev.at||full(a)||Object.values(a.done).includes(c.place(c.at).name))return
 const next=pending(a).find(([s])=>c.state.xp[s]>(prev.xp[s]||0))
 if(!next)return
 a.done[next[0]]=c.place(c.at).name
 c.log(nameOf(a.k)+' makes a note of what you’ve learnt. '+notice(c))
}
export function launch(c,r,id){
 const prize=people[id]?.gift||ambitions[id][3]
 if(people[id])r.built=true
 else r.found=true
 c.give(prize)
 c.mark('built'+id,'Made a real beginning on '+title(id))
}
export function work(c,add){
 const k=c.f.focus,r=c.f.people[k],a=c.f.work,t=r.trial
 const group='The waking years'
 if(a&&a.k!==k)return
 if(!a){
   for(const id of [k,t.goal]){
     if(id===k?r.built||t.theirs>=7:r.found||t.mine>=7)continue
     add('work'+id,'Start '+title(id)+' for real',{group,hours:0,hint:'Practise '+courses[id].lessons.map(([s])=>s).join(' and ')+' in different places. No deadline.'},()=>{
       c.f.work={k,id,done:{}}
       c.log(courses[id].pitch+'\n\n'+notice(c))
     })
   }
   return
 }
 if(!full(a)){
   add('stopStudy','Leave the project for now',{group,hours:0,hint:'Forget these two lessons. You can start again.'},()=>{
     c.f.work=null;c.log('You take down the little card in the window. You know where to put it back.')
   })
   return
 }
 for(const publicWork of [true,false])add(publicWork?'public':'private',publicWork?'Open to the whole street':'Begin privately',{group,hint:'Finish '+title(a.id)+' and get the keepsake. '+(publicWork?'Pay the first workers 4 coin for a public opening. Receive a permanent share of supplies.':'Keep the first 6 coin.') ,cost:publicWork?{coin:4}:{}},()=>{
   const project=courses[a.id]
   launch(c,r,a.id)
   if(publicWork){
     const slot=people[a.id]?k:t.goal
     r.community={...r.community,[slot]:true}
   }else c.give('coin',6)
   c.log(project.before+' '+(publicWork?project.share:project.private))
   c.f.work=null
 })
}
export function dividend(c,r,add){
 if(!r.community||r.harvest>c.hour)return
 const stock={c:'bread',l:'ore',p:'ink',boat:'fish',music:'cloth',clinic:'herb'}
 const resources=Object.keys(r.community).map(id=>stock[id])
 add('share','Collect your share',{group:'The waking years',hours:1,hint:'Two of each every 48 hours · '+resources.map(id=>c.item(id).name).join(', ')+'.'},()=>{
   for(const item of resources)c.give(item,2)
   r.harvest=c.hour+48
   c.log('At the back door a parcel with your name written on it in a hand you know.')
 })
}
