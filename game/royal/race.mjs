// The two roads have the same length. Shares of each beat are conserved.
// Hounds advance before a catch is tested. Landing on a scent matters,
// passing over one does not. The same transition drives play and forecasts.
export const courses=[
 {name:'The hawking lawn',pace:[4,4,5,3,4,4],trail:[[2,6,9],[3,7,10]],water:[[3,8],[4,9]],gift:[5,7],rule:'Two paces per hound each beat.'},
 {name:'The old war',pace:[5,3,4,5,3,4],trail:[[1,4,8,11],[2,5,7,9]],water:[[5,10],[3,8]],gift:[7,4],rule:'Two paces per hound. A rider who stands still brings her hound two closer.'},
 {name:'The road that divides',pace:[3,5,5,3,5,3],trail:[[3,4,7,10],[1,6,8,11]],water:[[2,9],[4,7]],gift:[8,5],rule:'Two paces per hound, three for the hound behind the leading rider.'}
]
export const riders=['Dara','Rin']
export function initial(f){
 return {beat:0,at:[0,0],hounds:[1,2].map(i=>f.depo[i]==='open'?-5:-4),kept:[false,false],used:[],caught:false}
}
export function trot(leg,b,share,aid=''){
 const course=courses[leg],pace=course.pace[b.beat]
 const t={beat:b.beat+1,at:[b.at[0]+share,b.at[1]+pace-share],hounds:[...b.hounds],kept:[...b.kept],used:aid?[...b.used,aid]:b.used,caught:false}
 for(let i=0;i<2;i++){
   const p=t.at[i],moved=p>b.at[i]
   const bonus=leg===1&&!moved?2:leg===2&&p>t.at[1-i]?1:0
   if(p===course.gift[i])t.kept[i]=true
   t.hounds[i]+=2+bonus
   if(aid==='bread'&&p<=t.at[1-i])t.hounds[i]-=3
   if(moved&&course.trail[i].includes(p)&&aid!=='cloak')t.hounds[i]+=2
   if(moved&&course.water[i].includes(p))t.hounds[i]-=2
 }
 if(aid==='horn')t.hounds.reverse()
 if(aid==='rook')t.hounds=t.hounds.map(n=>n-2)
 t.caught=t.at.some((p,i)=>t.hounds[i]>=p)
 return t
}
const aids={
 bread:['Malk’s bait','Put the hound of the slower rider back three. A tie feeds both.'],
 cloak:['Edra’s down','Leave no red scent this beat.'],
 horn:['Trumpet of office','Exchange the two hounds after moving.'],
 rook:['Noll’s whole flock','Send both hounds back two.']
}
function available(c){
 const f=c.f
 return Object.keys(aids).filter(k=>k==='bread'?f.depo[4]==='private':k==='cloak'?f.depo[3]==='private':k==='rook'?c.done('hall:thirteen'):true)
}
const current=r=>r.turns.at(-1)
const nows=(t,i)=>riders[i]+' '+t.at[i]+' · '+(t.at[i]-t.hounds[i])+' ahead'+(t.kept[i]?' · token':'')
const span=a=>a.join(', ')
export function runText(c){
 const r=c.f.ride,b=current(r),m=courses[r.leg]
 const over=b.caught?'Caught. Undo the beat or return to the last inn.':b.beat===6?'Both through. Rest at the inn or undo to fetch a missed token.':'Split '+m.pace[b.beat]+' paces. Remaining beats · '+m.pace.slice(b.beat).join(' / ')+'.'
 return m.name+' · '+(r.leg+1)+'/3\n'+over+'\n\n'+riders.map((_,i)=>nows(b,i)+'\nRed '+span(m.trail[i])+' · water '+span(m.water[i])+(b.kept[i]?'':' · token '+m.gift[i])).join('\n\n')+'\n\nBoth must reach 12. '+m.rule+' Land on red to bring a hound two closer, water to put it two back. Passing over or standing on a mark does nothing. Keep a positive lead. Each aid works once per leg.'+(r.aid?'\nNext beat · '+aids[r.aid][0]+'.':'')
}
const tokenText=[
 ['Her first court sword was only a stick of elder with a lump on the end. Dara breaks off a brown berry and hands it to her lover. “It’s been in my room for sixteen years and the thing’s gone and put out roots.”','Rin fishes a stone pear out of the pool. “The sort you put on top of a letter to stop it flying away. All that time I thought you’d never written. She had them in a pile under this.”'],
 ['A little copper dog. There are teeth marks in the head. Dara wore it in her mouth the night they dipped her in the live armoury. “I wanted something to bite on that would bite me back.”','A white flag with an enormous rusty stain. Rin takes a corner and makes a little fist. “I was sent to get them to come over. They said if I wanted the flag I’d have to pull it out myself.”'],
 ['A little box of screws for mending a door. “It was never going to be a palace. White steps up the side of a fish shop. I could manage the rent if I took pupils.”','The receipt for a set of knives and two blue cups. Rin folds the paper up very small. “I’d already put the things in the kitchen. I can’t tell you how sure I was you’d come.”']
]
function shelter(c){
 const f=c.f,r=f.ride,b=current(r)
 r.tokens.push(...b.kept)
 for(let i=0;i<2;i++)if(b.kept[i])c.log(tokenText[r.leg][i])
 r.leg++;r.aid='';r.turns=[initial(f)]
 c.xp('wild',1)
 if(r.leg===1)c.log('The first inn is a hedge. Ten grey hares come out with a bowl of hot milk. The marshal and the princess share a room the size of a pocket.')
 if(r.leg===2)c.log('The second inn is the shell of a war elephant. In the courtyard where the heart once beat, Rin asks Dara to lay her head in her lap. All night she picks the last of the silver scales out of her lover’s hair.')
 if(r.leg===3)c.log('The last inn is an empty house with white steps up the side of a fish shop. In the kitchen, two blue cups. They are still on the draining board where she left them.')
}
export function ride(c,add){
 const f=c.f,r=f.ride,b=current(r),m=courses[r.leg]
 if(!b.caught&&b.beat<6){
   const p=m.pace[b.beat]
   for(let j=0;j<=p;j++){
     const t=trot(r.leg,b,j,r.aid)
     if(t.at.some(x=>x>12))continue
     add('pace'+j,'Dara '+j+' · Rin '+(p-j)+(t.caught?' · caught':''),{hours:0,group:'Ride',hint:t.caught?'A hound will catch the riders. You may undo.':nows(t,0)+'. '+nows(t,1)+'.'},()=>{
       r.turns.push(t);r.aid=''
       const calls=t.kept.map((v,i)=>v&&!b.kept[i]?riders[i]+' swings down from the saddle for her token.':'').filter(Boolean)
       c.log(t.caught?'The white hound stands up on two legs. It holds out the clothes you thought you had left behind.':calls.join(' ')||(t.at[0]===t.at[1]?'For a few steps they ride hand in hand.':'One little wedge of daylight between the two riders.'))
     })
   }
   for(const key of available(c))if(!b.used.includes(key))add('aid'+key,(r.aid===key?'Put away ':'Ready ')+aids[key][0],{hours:0,hint:aids[key][1]+' Replaces any other aid for this beat.',group:'At the saddle'},()=>{
     r.aid=r.aid===key?'':key;c.log(r.aid?'The two riders nod.':'The road stretches before you.')
   })
 }
 if(!b.caught&&b.beat===6)add('shelter','Ride into shelter',{hint:'Keep '+b.kept.filter(Boolean).length+'/2 tokens and close this leg.'},()=>shelter(c))
 if(b.beat){
   add('reins','Undo the last beat',{group:'Bridle',hours:0},()=>{r.turns.pop();r.aid='';c.log('The road doubles back on itself.')})
   add('restart','Go back to the last halt',{group:'Bridle',hours:0,hint:'Restart this leg.'},()=>{r.turns=[initial(f)];r.aid='';c.log('The hostler has the two horses by their bridles.')})
 }
}
