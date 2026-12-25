// The thriller has its own clock. Only explicit scene beats move the dancers
// or the cable car. A six-hour network watch can run behind either scene.
import {powers,posts,agents,faces,narrow,ball,raise,strain,fits,cool,flare,tension,clout} from './world.mjs'
import {files,spend} from './social.mjs'

export const story=()=>({
 act:0,mole:-1,tested:[],falseNames:[],response:'',answers:[null,null,null],learned:[],
 dance:null,failed:0,saved:false,roomKey:false,
 run:null,caught:0,pledges:[null,null,null],
 identity:'',returning:false,last:false
})
const names=['Briar','Candle','Snow']
const windows=['Nursery','Gunroom','Linen hall','Orchestra']
const lives=['a pension roll','a brass sounding lead','a tin supper pail']
const dances=[
 {
  place:'Nursery',name:'What did Linn promise?',task:'Turn back the cot sheet',
  desc:'A brass cot large enough to hold a grown man. Under the sheet lie three marble weights, moulded in the shapes of sleeping children.',
  detail:'On the inside of the sheet is a list of names in Linn’s hand. “I will remember every one. No need for you to count them again.” Each name is a child who fell from a crossing.',
  ask:'Tell Linn what became of the children',
  kind:'With a damp thumb you rub out the little ticks beside the names. Linn counts them through once more. “There was a boy I couldn’t find. Blue coat. A stitch undone.”',
  cold:'You tear off the sheet with the names on it. Without the list she has no reason to get up. The weights leave little hollows in the brass.'
 },{
  place:'Gunroom',name:'What did Row measure?',task:'Look down the sight',
  desc:'A chain runs straight out of a gun through the open window. There is a cork mat by the trigger and two white woollen slippers.',
  detail:'Row dropped a lead to the bottom of the common air and found a ceiling. There is one small room hanging upside down under us, held in place by twelve men’s signatures.',
  ask:'Ask to take the next sounding',
  kind:'You let Row feed out a little line while you hold the weight. “They were all signing for a berth on the last boat. I had to tell them there was a last boat.” His wet hand closes on yours.',
  cold:'A twist of the wrist and the lead is loose. He grabs for the chain. A man who believes he is drowning cannot make a sound.'
 },{
  place:'Linen hall',name:'Why did Wick run?',task:'Unfasten the basket',
  desc:'Laundry goes up and down from the window. Once every three loads a line of wet handprints appears along the inside of the sill.',
  detail:'A boy in a blue coat cut a hole in the bottom of a basket. Halfway across, Little Wick put out both hands and pushed him through.',
  ask:'Put both arms through the hole',
  kind:'Little Wick takes you by the wrists and for a moment you know the exact effort it took to let him go. “He said the air would hold him. He made me swear I’d never go after him.”',
  cold:'You cut out the little square of basket with the handprints on it. Through the hole a pair of empty sleeves waves after you.'
 }
]
const lanes=['Bell wire','Washing line','Gun chain']
const heights=['Street of roofs','Pigeon lofts','East light','The empty mile','The far sill']
const verse=[
 'A row of inspectors raise their little notebooks to protect their eyes from the sun. One of them has drawn you already.',
 'As you pass a dovecote you hear an army of little hard feet walking back and forth on the tin.',
 'The light has gone through the glass of a red window. Everyone on this stretch of line is walking through a single long drop of blood.',
 'A small boat sails past upside down. The sailor at the tiller takes off his cap to let the wind cool the top of his head.',
 'A girl with a gap between her teeth opens both sides of the window. The ropes are tied to the legs of her bed.'
]

const safe=(f,i)=>fits(f,i)&&f.verified[i]
const moving=f=>!!f.due
const countGood=g=>g.answers.filter(a=>a==='heard').length
const signs=g=>g.pledges.filter(p=>p&&p!=='closed').length
const trace=(f,i)=>agents[i].name+' · '+names[agents[i].side]+' · '+agents[i].kind+' window · '+agents[i].trade
const clue=(f,n)=>{
 const a=agents[f.plot.mole]
 return [
   'The arrest order gives the bath name as '+names[a.side]+'.',
   'An impression on the wet sill. The runner leaned out of a '+a.kind+' window.',
   a.signal
 ][n]
}
export const next=f=>{
 const g=f.plot
 return [
  'Find Dory behind the hot pipes at the Quiet Landing.',
  'Trace a leak at the Quiet Landing. Complete one watch, bring a file or retrieve a memory.',
  'Decide how to handle '+agents[g.mole]?.name+' at the Quiet Landing.',
  'At the Quiet Landing, enter the dance through the open window.',
  'Carry the little room across the common air. Return to the Quiet Landing.',
  'Bring the three delegations to terms at the Quiet Landing.',
  'Place the room in safe hands at the Quiet Landing.',
  g.last?'The fourth guest is home.':'A second knock at the Quiet Landing. Gather all six memories.'
 ][g.act]
}

function leaks(c,add){
 const f=c.f,g=f.plot
 const group='The wet envelope'
 if(g.act===0){
   add('dory','Answer the woman behind the pipes',{group},()=>{
     g.act=1
     c.log('“Dory Reed,” she says. “I ran the baths until yesterday. Yesterday I was doing a wash when a man put his hand out through the surface and gave me this.”')
     c.log('A wet envelope. A picture of this very room without the pipes. On the back someone has written NEXT THURSDAY THEY WILL TRY THE GUNS. TELL MY MOTHER THE ROOM IS GETTING SMALLER.')
     c.log('“I sent it round my six people for a reading. An hour later your three charming colleagues arrested me in the middle of my dinner. Separate vans. Terrible scene. Now tell me which of the six is selling us.”')
   })
   return
 }
 if(g.act===1){
   const needs=[files(f)>0||c.done('bar:admitted'),f.round>0,f.board.some(x=>x.clue)||c.done('heist:quiet')]
   const reasons=['Show any file from the field or your right of audience.','Resolve a watch at the night map.','Recover a field memory or pull off a quiet job with the Left Glove.']
   const hints=['Read the arrest warrant','Question a night runner','Take a cast of the seal']
   hints.forEach((label,n)=>{
     if(g.tested.includes(n))return
     add('trace'+n,label,{group,hint:reasons[n],disabled:needs[n]?undefined:reasons[n]},()=>{
       g.tested.push(n)
       c.log(clue(f,n))
     })
   })
   if(!g.tested.length)return
   agents.forEach((s,i)=>{
     if(g.falseNames.includes(i))return
     add('suspect'+i,'Confront '+s.name,{group:'Question a source',hint:trace(f,i)+'. A false charge costs trust and adds tension.'},()=>{
       if(i!==g.mole){
         g.falseNames.push(i)
         f.people[i].trust=Math.max(0,f.people[i].trust-1)
         flare(f)
         c.log(s.name+' lays out six little receipts on the wet tiles. Someone used a name on the other side of town at the same hour. “I hope you get your own papers in better order.”')
       }else{
         g.act=2
         c.log('Dory sits down on the edge of a bath. '+s.name+' stamps a little water from one shoe. “I gave them a time, an address. I thought if all three got there at once they’d have to talk to each other.”')
         c.log('“They did,” says Dory. “All the way to the cells. About who was going to mend the wheel on the lead van.”')
         c.mark('leak','Found the fourth hand on a wet envelope')
       }
     })
   })
   return
 }
 const i=g.mole,a=f.people[i],s=agents[i]
 const decide=(what,text)=>{
    g.response=what;g.act=3
    c.log(text)
    c.log('An invitation to the same ball on every Thursday since the Reversal. Under the paper in three different hands you find the names of the lives upstairs. “Ask them what they did,” Dory says. “They’ll be where they were that night.”')
 }
 const stop=moving(f)||a.order?'Resolve or recall pending assignments.':undefined
 add('amnesty','Keep the name off the books',{group,disabled:stop,hint:'Gain full trust and cancel any second contract. The lookout at the ball will be alert.'},()=>{
    if(!a.home){a.in=true;a.trust=3;a.owed=-1;a.exposed=false;a.held=-1}
    decide('mercy',s.name+' goes downstairs to warn the other five. Dory gives you the look of a woman counting the people she can afford to lose.')
 })
 add('sellout','Give the name to the three chiefs',{group,disabled:stop,hint:'Three files in hand and a clear first dance. An active source goes to prison.'},()=>{
   if(!a.home){a.in=true;a.held=s.side;a.trust=0}
   f.sides.forEach(side=>side.files++)
   decide('price',a.home?'The chiefs send men to watch a pensioner at breakfast.':'The three vans go out again. This time the drivers know to draw lots.')
 })
 if(c.done('bar:won3')||c.done('heist:trial')||f.foiled>=1)add('plant','Plant a second envelope',{group,disabled:stop,hint:'Use court contacts or a successful diversion. Stand down every patrol for a watch.'},()=>{
   f.rivals.forEach(r=>r.benched=true)
   decide('decoy','The vans are last seen heading down the old coast road in search of a house torn down six years ago. Dory has kept a key.')
 })
}

const placeName=d=>windows[d.at]
const move=(pos,dir)=>(pos+dir+4)%4
const plan=d=>d.blind?[]:[move(d.guard,1),...(d.last>=0&&d.beat>1?[d.last]:[])]
const entered=(c)=>{
 const f=c.f,g=f.plot
 g.dance={at:3,guard:2,beat:0,last:-1,alarm:0,blind:g.response==='price',hid:false,free:false}
 c.move(ball)
 c.log('You step over a sill into a ballroom the size of a village green. The dance is a square, the fiddles are very good. All the guests are as old as the oldest Thursday in the room.')
}
const out=(c,why)=>{
 const g=c.f.plot
 g.dance=null
 c.move(narrow)
 c.log(why)
}
function beat(c,at,act,extra=0){
 const f=c.f,g=f.plot,d=g.dance
 const hit=plan(d).includes(at)
 const previous=d.at
 d.at=at
 d.guard=move(d.guard,1)
 d.last=previous
 d.beat++
 d.blind=false
 d.alarm+=(hit?1:0)+extra
 c.log(act+(hit?' A white glove goes up across the room. +1 alarm.':''))
 if(d.alarm>=4||d.beat>=9){
   g.failed++
   strain(c)
   out(c,'The violins stop. A crowd of smiling men escorts you back through the window. Everything you have learned will keep until next Thursday.')
 }
}
export function danceScene(c){
 const g=c.f.plot,d=g.dance
 if(!d)return
 const watch=[...new Set(plan(d))].map(n=>windows[n]).join(' and ')
 return [placeName(d)+' · '+(d.at===3?'Four fiddlers with their feet in little bowls of water. On the music stand someone has written KEEP PLAYING UNTIL THE TIDE TURNS.':dances[d.at].desc),
   'Beat '+d.beat+'/9 · Alarm '+d.alarm+'/4. Finish in '+(watch||'any room safely this beat')+(watch?' for +1 alarm. The second lookout checks where you stood a beat ago.':'.')+' At either limit you leave. Discoveries carry over.',
   'Stories heard or seized · '+g.answers.filter(Boolean).length+'/3. '+(g.roomKey?'You have the key.':'Take the key from the orchestra once you have all three stories.'),
   d.at<3&&g.learned.includes(d.at)?dances[d.at].detail:''].filter(Boolean).join('\n\n')
}
export function dance(c,add){
 const f=c.f,g=f.plot,d=g.dance,i=d.at,group='The long Thursday'
 for(const n of [move(i,1),move(i,-1)])add('step'+n,'Dance to '+windows[n],{group,hint:plan(d).includes(n)?'Watched.':'Clear.'},()=>beat(c,n,'The crowd opens for half a turn. You come out in the '+windows[n].toLowerCase()+'.'))
 if(!d.blind&&!d.free)add('veil','Borrow a partner’s fan',{group,hours:0,hint:'Hide from both lookouts for one beat, once per entry.'},()=>{
   d.blind=true;d.free=true
   c.log('You turn the fan edge-on. In the painted surface you see your partner still dancing with you.')
 })
 if(!d.blind&&files(f))add('tip','Pass a file to the lookout',{group,hours:0,hint:'Burn one file to hide this beat.'},()=>{
   spend(f,1);d.blind=true
   c.log('The lookout turns aside to find a better light.')
 })
 if(i<3&&!g.answers[i]){
   const x=dances[i]
   if(!g.learned.includes(i))add('study',x.task,{group,hint:'Learn how to approach this life gently.'},()=>{
     g.learned.push(i)
     beat(c,i,x.detail)
   })
   if(g.learned.includes(i)||safe(f,i))add('hear',x.ask,{group,hint:'Hear the story. Keep the life intact.'},()=>{
     if(!g.learned.includes(i))c.log(x.detail)
     g.answers[i]='heard'
     beat(c,i,x.kind)
   })
   add('seize','Take '+lives[i],{group,hint:'Get this story in one beat, +1 alarm. This person will remain trapped in the dance.'},()=>{
     g.answers[i]='torn'
     beat(c,i,x.detail+' '+x.cold,1)
   })
 }
 if(i===3){
   if(!g.saved)add('fourth','Catch the fourth tune',{group,hint:'A clue for later. Costs one beat.'},()=>{
     g.saved=true
     beat(c,i,'The first three tunes are dances. The fourth is a mother calling her child down from a high place. You know each interval. You have sung this tune yourself in a room not yet built.')
   })
   if(g.answers.filter(Boolean).length===3)add('key','Lift the little room',{group,hours:0},()=>{
     g.act=4;g.roomKey=true
     c.mark('dance','Got to the end of the long Thursday')
     out(c,'The fiddlers stop. Under the music is a key as thin as an eyelash. You turn it in the surface of the water. A small square of air lifts out, and there inside it is a man of about thirty in a boy’s blue coat.')
     c.log('“Dory!” he cries at once. “It’s me, Ben. How old are you now?” Your handler goes down hard on the stairs. “I don’t know. I’ve had that part out.”')
   })
 }
 add('leave','Slip out through a window',{group,hours:0,hint:'Save the stories and come back on beat zero.'},()=>out(c,'On the other side of the window the violins fall silent.'))
}

// Each hunter covers a lane by a different rule. The names and projections
// are public. Weather and the initial search move with every new attempt.
function marks(f){
 const g=f.plot,r=g.run
 return [
   r.last<0?0:r.last,
   (r.step+g.caught+1)%3,
   r.used.indexOf(Math.max(...r.used))
 ].map((n,k)=>f.rivals[k].benched||r.ignore===k||r.excused===k?-1:n)
}
const weather=g=>(g.run.step*2+g.caught+2)%3
const exposure=(f,n)=>Math.max(0,marks(f).filter(x=>x===n).length+Number(n===weather(f.plot))-Number(f.plot.run.brace))
function wireScene(f){
 const g=f.plot,r=g.run
 return [heights[r.step]+' · '+r.line+' lengths of rope · '+r.life+'/4 panes intact. Cross five spans. Reaching zero panes sends you back to the landing.',
    powers.map((p,k)=>p.rival+' → '+(marks(f)[k]<0?'off duty':lanes[marks(f)[k]])).join('\n'),
    'Crake covers the previous lane. Vale moves one lane right each span. Six watches your favourite, leftmost on a tie. A gust on '+lanes[weather(g)]+' breaks an extra pane.',
    'Each watcher on your lane costs one pane. Every change of lane costs one rope. Current lane · '+(r.last<0?'free choice':lanes[r.last])+'.']
    .join('\n\n')
}
function crossing(c,add){
 const f=c.f,g=f.plot,r=g.run,group='The crossing'
 if(!r){
   add('launch','Set out on the wires',{group,hint:'Five crossings. Two free changes of lane. Each intact life at the ball adds a change.'},()=>{
     g.run={step:0,last:-1,used:[0,0,0],line:2+countGood(g),life:4,ignore:-1,brace:false,excused:-1}
     c.log('Ben’s room is no bigger than a hand lamp. You can see his breath fogging the panes. “Don’t get the light behind you,” Dory says. “They have orders to shoot anything with a shadow.”')
   })
   return
 }
 for(const [n,l] of lanes.entries()){
   const loss=exposure(f,n),change=r.last>=0&&r.last!==n
   add('lane'+n,l+' · Lose '+loss+' panes',{group,hint:change?'Costs one change of lane.':'No rope needed.',disabled:change&&r.line===0?'No changes left.':undefined},()=>{
     if(change)r.line--
     r.last=n;r.step++;r.used[n]++;r.ignore=-1;r.brace=false
     r.life-=loss
     c.log(verse[r.step-1]+(loss?' Glass splinters into the room. Ben puts an arm over his eyes.':' Ben taps the glass to show he’s all right.'))
     if(r.life<=0){
       g.run=null;g.caught++;flare(f)
       c.log('You catch the safety line with one elbow. The frame is empty when Dory hauls it up. She finds Ben under the table in the wet envelope. He has aged a little more.')
     }else if(r.step===5){
       g.act=5;g.run=null
       c.mark('wire','Carried an inhabited room across the sky')
       if(r.life===4)c.mark('glass','Made the crossing without cracking a pane')
       c.log('Ben turns the key on his side. Suddenly there is a room all around you. A dining table. Three empty chairs. Dory sitting in the fourth with the buttons of a blue coat in her hand.')
       c.log('“I made a safe place for us to meet as children,” Ben says. “The room was neutral ground. The chiefs swore to keep the guns off any house with a child inside.” He takes the buttons. “Then the room grew to fill the air. The signature had to stay a child.”')
       c.log('Dory puts her hand through his hair. “I was his little sister. I was eight. They kept asking me to remember him younger. I paid people to remember for me. Linn. Row. The messenger. Then I forgot who I’d paid.”')
     }
   })
 }
 if(!r.brace)add('brace','Wrap the glass in linen',{group,cost:{cloth:1},hours:0,hint:'Prevent one lost pane this span.'},()=>{
   r.brace=true
   c.log('You leave a little space for Ben to see the roofs.')
 })
 if(r.ignore<0&&files(f))powers.forEach((p,k)=>{
   if(marks(f)[k]>=0)add('signal'+k,'Draw off '+p.rival,{group:'Signals',hours:0,hint:'Spend a file of any colour. Clear the hunter this span.'},()=>{
     r.ignore=k;spend(f,1)
     c.log('A letter spins down through the air, turning just slowly enough to read.')
   })
 })
 if(r.excused<0&&safe(f,f.face))add('recall','Call in '+faces[f.face].name+'’s favour',{group,hours:0,hint:'A recognised life calls off its own hunter for the whole crossing. +2 suspicion.'},()=>{
   r.excused=f.face
   strain(c,2)
   c.log('You give the recognition sign. One marksman swings his barrel aside.')
 })
 add('tie','Splice in another rope',{group,cost:{rope:1},hours:0,hint:'Add two lane changes.'},()=>{
   r.line+=2
   c.log('A good long tail to the knot. The blind end whips at your heels.')
 })
 add('abort','Reel the room back in',{group,hours:0,hint:'Restart the crossing at no cost.'},()=>{
   g.run=null
   c.log('Dory turns the capstan with both hands. Beneath you the porters shout encouragement.')
 })
}

const price=[
 'Give Crake the right to read every pension letter for a year. Lose 2 standing with Pots.',
 'Let Vale put a gunboat over the baths. Tension rises by 3.',
 'Give Six the lists of all three services. Burn your entire stock of files.'
]
const comments=[
 'A week later Crake sends Dory a recipe from a soldier’s last letter home. On the back he has written, “He was twenty-three.”',
 'There is a great shadow on the bathhouse wall. At night the crew lower their socks down on strings for a wash.',
 'Six puts the lists on a board in the street. A man comes up with a brush and paints out his daughter’s name in a thick black hand.'
]
function meet(c,add){
 const f=c.f,g=f.plot
 const record=(i,type)=>{
   const p=powers[i]
   g.pledges[i]=type
   if(type==='closed'){
     c.log(p.breach)
     flare(f,2)
   }else{
     c.log(p.treaty)
     if(type==='paid')c.log(comments[i])
     else cool(f,1)
   }
   if(g.pledges.every(Boolean)){
     g.act=6
     c.log('The last seal sets. Ben takes off his coat. Inside it you find the signatures of the dancers. Each has promised a little part of a life as surety. “There has to be someone in here,” he says. “Unless you can find me another kind of promise.”')
   }
 }
 powers.forEach((p,i)=>{
    if(g.pledges[i])return
    const s=f.sides[i]
    const proof=s.rep>=4||s.law||clout(f,i)>=3||s.files>=2||i===0&&c.done('bar:law5')||i===1&&c.done('heist:mercy')||i===2&&c.done('bar:law6')
    const alt=['notice before force','seven divided breaths','the right to down tools'][i]
    const group=p.short+' delegation'
    add('push'+i,'Demand terms from '+p.rival,{group,disabled:proof?undefined:'Need 4 standing, 3 districts, 2 matching files, a charter or '+alt+'.',hint:p.treaty+' No concessions.'},()=>{
      record(i,'pressed')
    })
    add('pay'+i,'Meet '+p.rival+'’s price',{group,hint:price[i]},()=>{
      if(i===0)raise(c,2,-2)
      if(i===1)flare(f,3)
      if(i===2)spend(f,files(f))
      record(i,'paid')
    })
    add('walk'+i,'Break with '+p.rival,{group,hint:p.breach+' Tension rises by 2.'},()=>record(i,'closed'))
 })
}
const signatures=g=>powers.map((p,i)=>p.short+' · '+({paid:'concession',closed:'walked out',pressed:'agreed'})[g.pledges[i]]).join(', ')
function seal(c,add){
 const f=c.f,g=f.plot,group='Surety'
 const finish=(what,text)=>{
   g.identity=what;g.act=7
   c.mark(what,{child:'Kept the child in the room',people:'Turned a memory into a public treaty',choir:'Shared the duty of remembering',trade:'Gave up a borrowed life'}[what])
   c.log(text)
   const n=signs(g)
   if(n===3){
     c.mark('accord','Won the signatures of all three services')
     c.give('spyBlue')
     c.log('A blue coat hangs on the door. All three chiefs have left their mark inside it. On any crossing from now on the wearer can claim safe passage for a packet.')
   }else if(n===0)c.log('The guns begin to answer one another at night. By morning people are already telling children it’s only the thunder.')
   else c.log('The first quiet morning lasts until someone on an unsigned roof takes a potshot at a bird. A very great many people shout at him to shut up.')
   c.xp('heart',3)
   c.log('When the guests have gone there is a soft knock from inside the table. Once, twice, three times, a long pause. Again.')
 }
 add('public','Give the room a street number',{group,disabled:signs(g)<3||!f.sides.some(s=>s.law)?'Requires three signatures and a district charter.':undefined,hint:'Let the people living below be witnesses. No hostage. Tension falls to zero.'},()=>{
   f.alert=0
   finish('people','You call the porters up to the window and ask who lives at Number One, Common Air. “We do,” says the first voice. A few more take it up. The room grows. In the morning there is a new street wide enough for two carts to pass and half a dozen children running along it late for school.')
 })
 add('share','Pass the room from hand to hand',{group,disabled:countGood(g)<2?'Keep two dancers intact.':undefined,hint:'The surviving dancers take turns. Ben goes free.'},()=>{
   finish('choir','An old woman with peppermints gets the first Sunday off. There is a small dispute about whose turn it is to buy coal. Ben stands on the bottom step staring at his hands, still young enough to do most of what he wants.')
 })
 if(f.lost<0)add('trade','Sign away '+faces[f.face].name,{group,hint:'Give the room this borrowed life forever. Ben and the other dancers go free. Lose access to this cover.'},()=>{
   const old=f.face
   f.lost=old;f.face=(old+1)%3;f.challenged=false;f.graft=-1
   finish('trade','You put '+faces[old].name+'’s hand against the glass from the inside and close the sash. On the way down a stranger calls out to you. For a terrible moment you can’t remember what your name was before any of this.')
 })
 add('child','Ask Ben to stay',{group,hint:'Retain every cover. The guns have a permanent restraint. Dory goes in with him.'},()=>{
   finish('child','“Only until she’s finished telling me about the school,” he says. Dory has come with a good quantity of books under her arm. Through the window you see her take off her shoes and put her feet up on her little brother’s chair.')
 })
}

export function plotScene(c){
 const f=c.f,g=f.plot
 if(c.at===ball)return danceScene(c)
 if(c.at!==narrow)return
 if(g.run)return wireScene(f)
 const content=[next(f)]
 if(g.act===1){
    content.push('The warrant names a pair. The window separates them. A seal can settle it outright.',g.tested.map(n=>clue(f,n)).join('\n'))
 }
 if(g.act===3)content.push('The nursery, gunroom, linen hall and orchestra form a ring. Begin at the orchestra. Hear the three stories, return and take the key. A recognised cover can skip its search. '+g.answers.filter(Boolean).length+'/3 stories.')
 if(g.act===5)content.push(tension(f)+'. Each agreement is final. Demand terms with influence, pay the price, or walk away. Three signatures and one district charter can release everyone.')
 if(g.act>=6)content.push(signatures(g)+'. '+countGood(g)+' lives intact.')
 return content.filter(Boolean).join('\n\n')
}
export function plot(c,add){
 const f=c.f,g=f.plot
 if(c.at===ball)return dance(c,add)
 if(c.at!==narrow)return
 if(g.act<=2)return leaks(c,add)
 if(g.act===3)add('ball','Step into the long Thursday',{hours:0},()=>entered(c))
 if(g.act===4)return crossing(c,add)
 if(g.act===5)return meet(c,add)
 if(g.act===6)return seal(c,add)
 if(g.act===7&&!g.last){
   if(!g.returning)add('knock','Put an ear to the table',{disabled:f.board.every(x=>x.clue)?undefined:'Recover a memory at all six drops.'},()=>{
      g.returning=true
      c.log('Cherry. Sand. Iron. Pencil. Red sponge. Oil. You lay all six pieces of a childhood out on the table. Underneath it a girl of about eight is curled up with her hands over her ears. “I’m waiting till my brother comes out,” she says.')
      c.log('Dory has paid to lose a memory. Somewhere the memory has spent the better part of a lifetime waiting to be picked up. The girl has her hair and the gap between her teeth.')
   })
   else{
     add('sing','Sing the fourth tune',{disabled:g.saved||c.done('heist:returned2')?undefined:'Know the orchestra’s fourth tune or have Kett’s help.'},()=>{
       g.last=true
       c.mark('fourth','Sang the fourth guest home')
       c.log('For the length of one verse both Dories are in the room. The older one stoops, the younger stands on a chair. At the end of the verse they are exactly the same height. In the silence you hear an elderly woman call out, “Mum?”')
       c.give('spyCherry')
     })
     add('room','Offer her a room of her own',{},()=>{
       g.last=true
       c.mark('separate','Gave a forgotten child a future')
       c.log('You give her a proper door with a bolt on the inside. She takes a room in the baths and begins to grow older on the following morning. Every birthday there is a row over how many candles to put in the cake.')
       c.give('spyCherry')
     })
   }
 }
}
