import {patients} from './patients.mjs'
import {familyScene,familyActions} from './return.mjs'

const group='The follow-up'
const begin={
 table:'Perrin kept me a little while at the stile.\n\n“If she comes out with a bag on her arm she means to take it all back. If she comes with the basket she means to stay.”\n\nShe was carrying both. I was to see to the division of the orchard. There were three rights, to the gate, to the crop and to the ground beneath the trees. They need not go together.',
 river:'A coat with two holes cut at the knees lay in the bottom of the boat. Maud put it on and gave me the oars. “All right, then. Let’s see how many you can get aboard before she notices.”\n\nAcross the water Oriel had her hands over her eyes. One hand was transparent.',
 gate:'Daw had got down on his knees outside the little door to the guardroom. “Open,” he said into the keyhole, “it was a mistake.” Very gently she pulled the key out on the other side and handed it through to me.\n\nThe sentries had been given a question to ask of everybody coming in. They could no longer remember the answer.',
 cup:'The woman under the lamp offered to show me her ankles. “You can hear them now, when I run. They used to make no sound at all.” Cress wanted to know if it would be possible to live with her wife again without either of them giving up any more time.',
 home:'In the year that I began to be afraid of losing the sound of my own voice, I went to the sea again.'
}
const names=['Beata','Perrin','the pickers']
const rents=['the gate','the plums','the ground']
const price=['can open the house','can feed the household','can decide to sell']
const skiff=[
 ['A singer in mourning',2,'She has only one song. She tells me it will be enough.'],
 ['A man with a little girl',3,'They have got the same jacket on between the two of them. There is a third hand in the lining.'],
 ['A hound left on the bank',1,'His collar bears a little brass plate saying Please do not give me anything, my master is sure to come back.'],
 ['A man carrying a small boat',4,'“There was a time,” he said, very apologetically, “when I did this for a living.”']
]
function onWater(r){
 const weight=()=>r.board.reduce((v,i)=>v+skiff[i][1],0)
 const boat=r.board.includes(3)
 return {boat,load:weight(),limit:5+Number(r.tie)+(boat&&r.floated?3:0)}
}
const call=[
 ['“Who is that at the door?”','A friend.','The relief.',1],
 ['“From whose room do you come?”','The room where nobody sleeps.','The man who signed the order.',0],
 ['“May a dead man go off duty?”','He has already left.','When another takes his place.',1]
]
const speech=[
 'I heard the voices of the men waiting to be sent home.',
 'The old king, said Fenne, slept through battles. The sentry never slept.',
 'There was always somebody else. It was part of the drill to see him coming before you began to unfasten your belt.'
]
const vkey=c=>c.f.clinic.visit
const patient=c=>c.f.clinic.cases[vkey(c)]
const arrived=r=>r.tie?'You heard the private agreement.':'You heard separate voices.'
function desc(c,k,r){
 if(k==='table')return 'Gate, plums, ground · '+r.deed.map(i=>names[i]).join(' / ')+(r.deed.length<3?'. Assign '+rents[r.deed.length]+'. Whoever holds it '+price[r.deed.length]+'.':'. The division is still in pencil.')+' '+arrived(r)
 if(k==='river'){
   const v=onWater(r)
   return 'Load '+v.load+'/'+v.limit+' · '+(r.board.map(i=>skiff[i][0]).join(', ')||'empty boat')+'. '+(v.boat&&!r.floated?'Lower the second boat to add 3 capacity. ':'')+arrived(r)
 }
 if(k==='gate')return r.part===3?'The sentry has given up the key. Someone must hold it. '+arrived(r):'The challenge at the door · '+(r.part+1)+'/3\n\n'+call[r.part][0]+' '+(r.ear?r.ear:'Listen at the keyhole to learn the drill.')
 if(k==='cup')return 'Cress will take the box into the room under the stairs. '+arrived(r)
 return familyScene(c,r)
}
export function consultationScene(c){
 const r=patient(c),k=vkey(c)
 return patients[k].title+' · '+desc(c,k,r)
}
export function rounds(c,add){
 const g=c.f.clinic
 for(const [k,r] of Object.entries(g.cases)){
   if(r.out||patients[k].place!==c.at)continue
   add('follow'+k,({table:'The invitation to the picking',river:'Oriel’s last crossing',gate:'The sentry at the gate',cup:'Two women at the baths',home:'A letter on the shingle'})[k],{group,hint:'Finish '+patients[k].title+'.',hours:0},()=>{
     g.visit=k;c.f.menu='case'
     if(!r.started){
       r.started=true
       if(k==='river')r.board=[]
       if(k==='table')r.deed=[]
       c.log(begin[k])
     }else c.log(desc(c,k,r))
   })
 }
 if(g.cases.table?.out&&c.at==='vine'&&(g.nextPick||0)<=c.hour){
   const [gate,fruit,land]=g.cases.table.deed
   const coins=[3,5,1][fruit],bread=[2,1,3][fruit]
   add('pick','Call at the plum orchard',{group,hint:coins+' coin, '+bread+' bread.'+(gate===2?' The pickers give you a spare latch key.':'')+' Every three days.',hours:2},()=>{
     c.give('coin',coins);c.give('bread',bread);if(gate===2)c.give('vowLatch')
     g.nextPick=c.hour+72
     c.log(['Beata was on the roof with a little pot of tar.','Perrin had turned the path into a procession of people bringing dishes to the oven.','There was a large placard over the door saying NOT FOR SALE.'][land]+' I got paid for the morning’s work. All the way home I was working the last piece of fruit loose from my teeth.')
   })
 }
 if(g.cases.river?.out&&['still','quay'].includes(c.at)){
   const dest=c.at==='still'?'quay':'still',r=g.cases.river
   add('cross','Cross to '+c.place(dest).name+' with Maud',{hours:r.board.includes(3)?1:3,group,hint:'One passage per day. Take the twins’ old way through the reeds.',disabled:g.nextCross>c.hour?'Return in '+(g.nextCross-c.hour)+'h.':''},()=>{
     g.nextCross=c.hour+24;c.move(dest)
     c.log('I had only time to turn the collar of my coat up and we were in another country.')
   })
 }
 if(g.cases.gate?.out&&c.at==='court'&&(g.nextBell||0)<=c.hour){
   add('nightguard','Take a turn on the wall',{hours:3,group,hint:'5 coin and a keepsake for your relief. Every two days.'},()=>{
     g.nextBell=c.hour+48;c.give('coin',5);c.give(g.cases.gate.choice)
     c.log('On the walk home I kept turning my head to look up at the next figure, already well into the business of walking up and down.')
   })
 }
}
export function consultation(c,add){
 const k=vkey(c),r=patient(c),f=c.f,g=f.clinic
 const finish=(out,line)=>{
   r.out=out;f.menu='open';g.visit=''
   c.log(line);c.mark('round'+k,out);c.xp('heart',2)
   if(Object.values(g.cases).filter(r=>r.out).length===2){
     c.give('vowCase')
     c.log('I found the instrument waiting in my room, all packed up for travelling. A card said, “For the next patient. I have an idea who it may be.”')
   }
 }
 if(k==='table'){
   const j=r.deed.length
   if(j<3)names.forEach((name,i)=>{
     if(i===2&&!r.tie&&j===2)return
     add('assign'+i,'Give '+rents[j]+' to '+name,{group,hours:0,hint:j===1?['Three coin and two bread at harvest.','Five coin and one bread.','One coin and three bread.'][i]:j===0?(i===2?'The pickers can lend you a spare key.':'A private house.'):'Control of any sale.'},()=>{
       r.deed.push(i)
       c.log(['Beata made a little blue mark on the paper.','He looked at the mark. He had a little difficulty getting the cork out of his ink.','The pickers made their marks one at a time. It took a surprisingly long while.'][i])
     })
   })
   if(j)add('backLine','Rub out the last line',{group,hours:0},()=>{
     r.deed.pop();c.log('It was a hot afternoon. I was in no hurry to finish.')
   })
   if(j===3){
     const [gate,fruit,land]=r.deed
     const winner=r.deed.every(i=>i===gate)
     add('deed','Have them sign the agreement',{group,hint:(land===2?'The workers keep the land. ':land===gate?'The land and gate stay together. ':'Any sale requires two signatures. ')+(winner?'One household controls everything.':'A divided inheritance.')},()=>{
       if(land===2){c.give('vowBoots');c.mark('orchard','Put the plum orchard in the hands of its pickers')}
       if(land!==gate)c.give('vowSeal')
       if(land===gate&&land!==2)c.give('coin',5)
       if(gate===2)c.give('vowLatch')
       finish('Divided the rights to the orchard',
         (winner?['When I got up to go Beata opened the gate for me with her own key. Perrin put the basket away.','Perrin had got the place. I never saw a man so terrified of a little woman in my life.','I have to this day a little bundle of papers on which two dozen people have taken the trouble to record an opinion on the subject of blackbirds.'][gate]:'She put her basket down alongside his. It seemed there were two kinds of property and she meant to retain the use of both.')+
         '\n\n'+(fruit===2?'For an entire summer there was no charge for a plum within a mile of the place.':'I came away with my mouth so full I was unable to tell them what I thought of the arrangement.'))
     })
   }
 }else if(k==='river'){
   const v=onWater(r)
   skiff.forEach(([name,n,line],i)=>{
     if(r.board.includes(i))return
     add('ferry'+i,'Bring aboard · '+name,{group,hours:0,hint:n+' load. '+(i===3?'Can float the second boat once aboard.':''),disabled:v.load+n>v.limit?'Too heavy. Take someone else off.':''},()=>{
       r.board.push(i);c.log(line)
     })
   })
   if(v.boat&&!r.floated)add('float','Lower the second boat',{group,hint:'Add 3 capacity. Rely on the former pilot.'},()=>{
     r.floated=true;c.log('He knelt, still in the boat, and began to put up his small mast. We were going to have an excellent wind.')
   })
   if(r.board.length)add('shore','Bring everybody back to the bank',{group,hours:0},()=>{
     r.board=[];r.floated=false;c.log('We were some time getting the wet people dry and the dry ones wet again.')
   })
   if(r.board.length)add('passage','Cross before Oriel opens her eyes',{group,hint:'The others stay here. A singer brings lace, the family a spare key, the hound a pearl ring. The boatman speeds later passages.'},()=>{
     const has=i=>r.board.includes(i)
     if(has(0))c.give('vowLace',2)
     if(has(1))c.give('vowLatch',2)
     if(has(2))c.give('vowBird')
     if(has(3))c.mark('pilot','Hired another boat for the sisters of Stillwater')
     finish('Kept one sister on either bank',
       (has(1)?'The third hand belonged to a woman whose face I had been trying to remember for a great many years. They let her out of the jacket on the other side.':'The child stood very still. As the boat pulled away I was just able to see a third hand coming out of the lining to stroke her hair.')+
       '\n\n'+(has(2)?'The dog sat down at Oriel’s feet. She took a little pearl out of his collar and passed it through her hand into mine.':'It took the dog a minute to discover what we were about. He made a splendid running jump from the bank into the boat of the next ferryman.')+
       '\n\nMaud will take me from Orr Ferry to Stillwater by the hidden landing. Oriel will see me safely back.')
   })
 }else if(k==='gate'){
   if(r.part<3){
     const j=r.part
     if(!r.ear)add('listenDoor','Listen at the keyhole',{group,hours:r.tie||c.rank('lore')>=4?0:1},()=>{
       r.ear=speech[j];c.log(speech[j])
     })
     for(let i=0;i<2;i++)add('drill'+i,call[j][1+i],{group,hours:0},()=>{
       r.ear=''
       if(i===call[j][3]){
         r.part++;c.log('One of the bars came away. “Quite right,” she called through the hole. “Ask him another.”')
       }else{
         r.ear=speech[j]
         c.log('“You should know better,” she said. '+speech[j])
       }
     })
   }else{
     const who=['Give Daw the key','Hang it up for the next sentry','Have Fenne turn it from the inside']
     for(let i=0;i<3;i++){
       if(i===2&&!r.tie&&!f.release)continue
       const id=['vowLint','vowLatch','vowSeal'][i]
       add('retain'+i,who[i],{group,hint:'Earn '+c.item(id).name+' on each shift.'+(i===2?' A refuge for people who need a barred door.':'')},()=>{
         r.choice=id;c.give(id)
         if(i===2)f.sanctuary=true
         finish(['A clergyman on the wall','The next sentry','The key on the inside'][i],[
           'Daw gave a little squeak of pleasure. To anybody who has never done it, it is a very fine thing to take the night watch. At seven I came up to relieve him. I have never seen anything like the gratitude of that man.',
           'Every four hours the next man takes the key off the nail. It does not make a day shorter but there is at least a little movement of anticipation at the end of it.',
           'It seemed to everybody that a door capable of keeping a king out might be made to admit a woman with a bag. She had her first guest that same evening.'
         ][i])
       })
     }
   }
 }else if(k==='cup'){
   add('immerse','Put the box into the warm water',{group,hours:r.tie?1:4,hint:'Cress can keep a separate pulse. A new choice at Cuplight if Dot has yet to decide.'},()=>{
     c.mark('cress','Gave Cress the sound of her own heart')
     c.give('vowBird')
     finish('The warm bath','Nothing happened for some time. I was beginning to think of what I could tell Evelin about the box when Cress raised an arm out of the bath.\n\n“Two,” she said. “I’ve got the two of them. Mine here. Hers over there on the seat.”')
   })
   if(r.tie)add('clock','Wind the two voices into the clock',{group,hint:'The women can open both sides of another window on every run. The bath stays closed.'},()=>{
     c.mark('clockpair','Set the time by two hearts')
     finish('The double striking clock','It has the most curious effect on the household. At every stroke of the hour a number of people who profess no affection whatever for one another have taken to coming out on the landing to find out who is still awake.')
   })
 }else familyActions(c,r,add,finish)
}
