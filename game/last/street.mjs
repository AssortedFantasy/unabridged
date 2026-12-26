import {people,gifts,roads} from './roads.mjs'
import {localStories,voices} from './voices.mjs'
import {rehearsal} from './drums.mjs'
import {open} from './walk.mjs'

// A street is chartered in the ordinary world only once its two residents
// have crossed. The pair can be ferried separately or travel in one inn.
export const yards={
 reed:['wren','inn','The two drums','They divided a sheet of music and agreed they could each do anything they liked to their own half. At the first rehearsal the red band played a funeral and the green one played a wedding. The mourners stayed to dance.',
  'Drill with the captains','blade','bread',2,'When Wren puts a hand on your shoulder to turn you round, you feel the whole formation turn with you.'],
 lock:['dora','market','The iron nursery','Dora has bought the locksmith a very small ring. Inside is a key to an iron suit in which a child has been sitting for eighty years. They have set a date to open it. On the calendar the date has no year.',
  'Cut a hollow key','craft','iron',1,'The lock turns like a tongue in a mouth. Something in the dark behind it whistles back.'],
 veil:['nun','vine','The cloister of farce','Petal mimes a swarm of bees for twenty minutes without once moving his feet. The bees do an excellent impression of Petal going into his dressing room after the show.',
  'Stand in for a saint','heart','cloth',2,'You grant an extra day of life to every man in the audience. A little goes a long way when you share it out.'],
 saw:['nell','quay','The dental pier','They pulled a rotten tusk from the quay. Since then the whole town has been moving out to sea. On clear nights you can see the cottages nodding along the jaw.',
  'Fish the gaps between the teeth','wild','fish',3,'A very old fish comes up with a note in its mouth, thanking you for all your hard work.'],
 bear:['tull','court','The school of judgement','Jurors learn to conduct a trial entirely by scent. Tull brings the condemned a clean shirt every day, whether they need it or not. The bear objects that it interferes with the evidence.',
  'Give evidence from the box','lore','ink',2,'By the time you have finished giving evidence the bear has begun to build a nest under the bench.'],
 aunt:['ape','red','The mud mint','The new coinage comes out of the oven once a fortnight. Saving is discouraged. The first man to put his wages under his mattress woke a rich man in a bed full of mice.',
  'Spend the hot money','guile','coin',10,'You have to blow on it before you can put it in your pocket.'],
 blue:['iris','glass','The blue ball','Once a month the empty dress begins to revolve under the glass bulbs. Its partner is a young man who died of a chill in the winter of the first revolt. For most of the dance you can only see his breath.',
  'Turn the lamps down low','heart','oil',2,'For once you see the man clearly, and for a moment he is surprised to find that he has grown old.'],
 tub:['paper','still','The zinc navy','The boys are taking Lady Paper to war. Every evening she gives them the order to return to port. The enemy complain that she is wasting their time. She agrees.',
  'Rescue a sinking letter','lore','ink',3,'On the other side of the paper a man is announcing the birth of a son. You wait for the ink to dry.'],
 wit:['goat','fell','A cure for good sense','When a story is too sad the goat eats the end of it. Tobit has found that his patients are prepared to put up with a good deal if they can see the goat getting hungry.',
  'Tell the goat a true story','heart','herb',3,'There is a small twitching of the beard. You begin to suspect that it knows the ending.'],
 page:['queen','free','The unprinted crown','The last queen and the page write a history of the wars with room left over for an answer from everyone who died. There is a lot of white paper in it. Small birds use it as a place to land.',
  'Copy a reply in a dead hand','lore','gem',1,'She swaps a last stone from her crown for a copy of the reply.'],
 south:['north','high','The fixed point','They meet here at noon and lose one another again before teatime. They do it deliberately. One day you see a little blue line coming out of the boy’s pocket, going away for miles. On the other end of it is a mitten.',
  'Follow the line','wild','rope',2,'On your way home it is very pleasant to be able to find the way by touch.'],
 bones:['grass','ruin','Orra’s allotment','In one half of the garden the dead come up in spring. In the other half, a single living country has taken root. The garden gates do not meet in the middle. The gap admits a mouse, or a very small ambassador.',
  'Weed the border','craft','salt',3,'You sign a little treaty in the palm of your own hand. By nightfall there are three embassies on your thumb.']
}
export function streets(f){return Object.keys(yards).filter(k=>f.saved[k]&&f.saved[yards[k][0]])}
const who=k=>people[k][0]
export function local(c,add){
 const f=c.f
 for(const k of streets(f)){
   const [mate,at,title,text,job,skill,item,n,result]=yards[k]
   if(c.at!==at)continue
   const group=title
   if(f.door!==at){
     add('visit'+k,'Visit '+title,{group,hours:0,hint:who(k)+' and '+who(mate)+' have settled here.'},()=>{
       f.door=at;c.log(text)
       if(!f.visit[k]){
         f.visit[k]=title;c.xp(skill,2)
         const [label,hint]=voices[localStories[k]]
         c.log('A story to take back to the arch · '+label+'. '+hint)
       }
     })
     continue
   }
   if(k==='reed'){
     rehearsal(c,add)
     if(f.drums)return
   }
   add('leave'+k,'Leave '+title,{hours:0,group},()=>{f.door=''})
   const amount=n+Number(!!f.pairs[k])
   add('work'+k,job,{group,hours:2,disabled:f.work[k]===c.day?'Come back tomorrow':'',hint:amount+' '+c.item(item).name+' and '+skill+' practice.'+(f.pairs[k]?' Includes one extra for the shared ticket.':' Ask either friend on the long street to cross together for one extra.')},()=>{
     f.work[k]=c.day;c.give(item,amount);c.xp(skill,2);c.log(result)
   })
   if(!f.walk)for(const j of [k,mate])if(f.guide!==j)add('sign'+j,'Take '+who(j)+' as guide',{group,hours:0,hint:'On the last road · '+gifts[people[j][2]]},()=>{
     f.guide=j;c.log(who(j)+' puts a hand on the inn sign. It is warm to the touch.')
   })
 }
}
export function streetMenu(c,add){
 const f=c.f,group='The long street'
 add('back','Back to the arch',{group,hours:0},()=>{f.menu=''})
 const keys=Object.keys(f.saved),i=f.page
 for(const k of keys.slice(i,i+6)){
   const [title,,gift,mate]=people[k],yard=yards[k]||yards[mate]
   const hint=(f.saved[mate]?yard[2]+' · '+c.place(yard[1]).name+(f.pairs[k]?' · shared ticket':' · can cross together'):'Still waiting for '+who(mate))+'. '+gifts[gift]+'.'
   add('talk'+k,title+(k===f.guide?' · your guide':''),{group,hours:0,hint},()=>{
     f.menu='guest';f.guest=k
     c.log(people[k][6]+'\n\n'+(f.saved[mate]?yard[3]:title+' asks whether you could look out for '+who(mate)+' next time.'))
   })
 }
 if(keys.length>6)add('more','More neighbours · '+(i/6+1)+' / '+Math.ceil(keys.length/6),{group,hours:0},()=>{f.page=i+6<keys.length?i+6:0})
 if(f.guide)add('alone','Let your guide go',{group,hours:0},()=>{f.guide=''})
}
export function chooseGuest(c,add){
 const f=c.f,k=f.guest,[title,,gift,mate]=people[k],group=title
 add('lane','Continue down the street',{hours:0,group},()=>{f.menu='street'})
 add('ask','Invite '+title+' to guide you',{group,hours:0,hint:gifts[gift]+'. The guide sits on the roof and takes no seats.'},()=>{
  f.guide=k;f.menu='';c.log(title+' will ride on the roof.')
 })
 if(f.saved[mate]){
   if(!f.pairs[k]){
     const i=f.saved[k]-1,road=roads[i],stop=road.stops.find(s=>s.who===mate)
     add('rejoin','Cross again with '+title+' and '+who(mate),{group,hours:0,
       hint:road.title+'. '+title+' guides this trip. Pick up '+who(mate)+' at '+stop.name+' to earn a shared ticket and better pay. Both keep their home.'},()=>open(c,i,k))
   }
   const [,,name]=yards[k]||yards[mate],at=(yards[k]||yards[mate])[1]
   add('address','Call at '+name,{group,hours:1,hint:'Follow the new street to '+c.place(at).name+'.'},()=>{
     f.menu='';c.move(at);c.log('At the foot of the street you find the old road again.')
   })
 }
}
