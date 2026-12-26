import {keys,nameOf} from './people.mjs'
import {passages,fragments} from './windows.mjs'
import {year} from './saturdays.mjs'

// A crossing lives entirely on this clock. Trips elsewhere do not spend bells.
// The calendar is immutable after waking. Each slot defaults to a guaranteed opening.
const moods=['W','C','D','R','W','R']
function opening(row,side,i){
 const part=row.split(' / ')[side]
 const fav=moods[(i+side*2)%6]
 const index=part.indexOf(fav)
 return index>=0?index+1:(i+side*2)%4+1
}
const inHand=d=>d.bundle.concat(d.kept)
const remaining=d=>d.limit-d.used
const hand=d=>(d.used+d.offset+3)%4+1
const floor=i=>i?'year '+year[i-1]:'the landing'
const label=id=>passages[Math.floor(id/2)][1+id%2][0]
const count=(d,side)=>d.kept.filter(i=>i%2===side).length
const sideText=['shared','private']
const beats=(n,unit='bell')=>n+' '+unit+(n===1?'':'s')
const available=c=>keys.filter(k=>c.f.people[k].awake)
const stage=c=>c.f.dot
const pulse=c=>Number(c.done('vow:duet'))+Number(c.done('vow:clockpair'))
function clock(c,i,s){
 const d=stage(c)
 return opening(c.f.people[d.runner].trial.notes[i],s,i)
}
function itinerary(c){
 const d=stage(c),got=inHand(d)
 return passages.map(([name,a,b],i)=>{
   const door=s=>got.includes(i*2+s)?'✓':(s?'private ':'shared ')+clock(c,i,s)
   return (i+1===d.at?'Here · ':'')+(i+1)+' · '+name+' · '+door(0)+' / '+door(1)
 }).join('\n')
}
const paid=(c,d)=>Math.max(0,c.f.people[d.runner].trial.arrears-d.covered)
const storyReady=d=>d.kept.length>=5&&d.kept.some(i=>i>=10)&&count(d,0)&&count(d,1)
export function runnerScene(c){
 const d=stage(c)
 if(!d)return 'In the cupboard under the stairs are twenty pairs of very light shoes, all for the same foot.'
 if(d.read!==null)return label(d.read)+' · '+sideText[d.read%2]+'\n\n“'+passages[Math.floor(d.read/2)][1+d.read%2][1]+'”\n\n'+fragments[d.read]
 if(d.ending&&d.at===null){
   return 'Dot and Cress · '+d.ending+'. You’ve brought back '+d.kept.length+'/12 memories. '+(d.kept.length<12?'You can still run the stairs for them.':'There’s room in the cupboard for your shoes now.')
 }
 if(d.at!==null){
   return nameOf(d.runner)+'’s stairs · '+floor(d.at)+' · evening '+hand(d)+' · '+beats(remaining(d))+' left · carrying '+(d.bundle.map(label).join(', ')||'nothing')+'.\n\n'+itinerary(c)+'\n\nMove one floor or wait to advance one evening, 1 to 4 and round again. Open a window at its number for free. Come back to the landing before the bells run out. You can make more trips.'
 }
 return 'Dot’s day off · '+count(d,0)+' shared, '+count(d,1)+' private memories at home. To find Cress, bring back five different windows, including one of each kind and one from the sixth floor. You can bring all twelve.\n\n'+(storyReady(d)?'Cress is waiting under the blue light.':'At each floor the two sides open in the evenings you made upstairs. Each journey uses one person’s stairs. Come down in time to keep what you find.')
}
function step(c,n){
 const d=stage(c)
 d.at+=n;d.used++
 c.log('Evening '+hand(d)+' at '+floor(d.at)+'. '+beats(remaining(d))+' left.')
}
function walk(c,add){
 const d=stage(c),i=d.at-1,p=d.runner
 if(i>=0){
   const ready=[0,1].filter(s=>!inHand(d).includes(2*i+s))
   for(const s of ready){
     const id=2*i+s,now=clock(c,i,s)===hand(d)
     const onFloor=d.bundle.includes(2*i+1-s)
     const linked=d.twin===id
     const together=!linked&&d.echo&&((!now||onFloor)&&clock(c,i,1-s)===hand(d)||onFloor&&now)
     if(onFloor&&!together&&!linked)continue
     const force=!now&&!together&&!linked&&d.pass
     if(!now&&!force&&!together&&!linked)continue
     add('pane'+s,(force?'Use the key for ':together?'Sound the second voice for ':'Open ')+label(id),{hours:0,hint:sideText[s]+' memory. '+(together?'Use your one duet.':force?'One shortcut per run.':'')},()=>{
       if(force)d.pass=false
       if(together){d.echo--;if(!onFloor)d.twin=2*i+1-s}
       d.bundle.push(id)
       c.log('Dot at the window. “'+passages[i][1+s][1]+'”')
     })
   }
 }
 if(!d.at&&d.bundle.length)add('deposit','Bring the memories home',{hint:'End the run. Keep all '+d.bundle.length+'.'},()=>{
   const snippets=d.bundle.map(id=>fragments[id])
   d.kept.push(...d.bundle);d.at=null;d.bundle=[]
   c.xp('wild',1)
   c.log('A woman under the blue cup is mending the rips in a pair of stockings. “I’m Cress. Now show me what she said.”\n\n'+snippets.join('\n\n'))
   if(d.kept.length===12){c.give('affairsBuckle');c.mark('album','Brought every year of Dot’s life home')}
 })
 if(remaining(d)>0){
   const move=(id,text,n)=>add(id,text,{hours:0,hint:floor(d.at+n)+' · evening '+(hand(d)%4+1)+' · '+beats(remaining(d)-1)+' left.'},()=>step(c,n))
   if(d.at<6)move('up','Run up',1)
   if(d.at)move('down','Run down',-1)
   move('hold','Wait one bell',0)
   if(d.stride&&d.at<=4)add('leap','Take the outside stair',{hours:0,hint:'Climb two floors on one bell. '+d.stride+' left.'},()=>{
     d.stride--;step(c,2)
   })
   if(p==='l'&&d.bridge&&d.at>=2)add('slide','Slide down Liv’s rail',{hours:0,hint:'Return straight to the landing on one bell. Once.'},()=>{
     d.bridge=false;step(c,-d.at)
   })
 }
 if(p==='p'&&d.turn)add('fast','Signal a change of pace',{hours:0,hint:'Advance one evening without spending a bell. '+d.turn+' left.'},()=>{
   d.turn--;d.offset++;c.log('Pip snaps their fingers. Evening '+hand(d)+'.')
 })
 add('drop','Abandon this run',{hours:0,hint:'Lose only the windows you’re carrying.'},()=>{
   d.at=null;d.bundle=[];c.log('You let your eyes close. Somebody has got a wet cloth on your forehead.')
 })
}
function begin(c,k){
 const d=stage(c)
 d.runner=k
 const r=c.f.people[k]
 const bills=paid(c,d)
 d.at=0;d.offset=0;d.used=0;d.bundle=[];d.bridge=true
 d.limit=15-Math.min(3,bills)+(k==='c'?3:0)+(c.trait('speed')>=2?1:0)+(d.bake?2:0)
 d.stride=1+Number(!!r.travel)+Number(!!r.photo)
 d.pass=!!d.key||c.done('vow:open')
 d.turn=4;d.echo=pulse(c);d.twin=-1
 d.bake=false;d.key=false
 c.log('Each floor is a Saturday. The first time '+nameOf(k)+' made room for the work of that year opens the shared window. Your own evenings open the other side. Watch the numbers. Only one memory per floor per run.'+(d.echo?' Evelin’s duet can open both windows at one floor.':''))
}
function ending(c,id,what,text){
 const d=stage(c)
 d.ending=what
 c.log(text)
 c.mark(id,what)
 c.give('affairsBadge')
 d.next=c.hour
}
function resolve(c,add){
 const d=stage(c)
 add('track','Enter Dot in the city race',{hint:'Dot races for herself. Run exhibition races together afterwards.'},()=>{
   ending(c,'run','Dot’s return to racing','When the bell rings there are two people in the city who know exactly how long it takes Dot to tie a shoelace. One of them has to lean back against a wall. The other takes the stairs in four long sweeping curves and comes in an easy third. “Third!” she says to the woman at the wall. They go arm in arm for a drink.')
 })
 if(count(d,0)>=4)add('repairCup','Put two wicks in the blue lamp',{hint:'With four shared memories they can keep time together. Return for a paired lesson.'},()=>{
   ending(c,'light','Two lights in one cup','There is a world of difference between two wicks burning in the same dish of oil and one wick split in two. At the first stroke of midnight you hear a woman laughing behind the door. At the twelfth she is still at it. “All that for a perfectly ordinary night,” Cress says, and goes back to bed.')
 })
 if(count(d,1)>=4)add('sever','Give each woman her own key',{hint:'Four private memories let them travel separately. Receive letters with enclosures.'},()=>{
   ending(c,'keys','Keys to different cities','The two women will have a lifetime in common. They’ve decided to spend some of it separately. Cress leaves with the clock. Dot has fitted it with a second hand taken from the blue lamp. At every hour on the hour it stops to let her catch her breath.')
 })
 if(c.done('vow:cress'))add('slow','Break the gold bubble in the bath',{hint:'Cress has learnt to keep her own pulse. They open the baths to other divided households.'},()=>{
   ending(c,'bath','The women of the warm bath','“I did think,” Dot says, “that every time I ran I could get some of the distance back.” Cress leans close to see the little fragment of gold float away on the water. “Oh, love. You should have seen the state you used to come home in.”')
 })
}
function home(c,add){
 const d=stage(c)
 if(d.ending){
   if(d.next<=c.hour){
     const pos=['run','light','keys','bath'].findIndex(id=>c.done('affairs:'+id))
     add('call', ['Run an exhibition mile','Learn to make a lamp','Collect the foreign post','Take the waters'][pos],{hours:2,hint:['Earn 6 coin.','Get 2 oil and practise Craft.','Receive 1 ink and 3 coin.','Recover all health and get 1 herb.'][pos]+' Every 24 hours.'},()=>{
       if(pos===0)c.give('coin',6)
       else if(pos===1){c.give('oil',2);c.xp('craft',2)}
       else if(pos===2){c.give('ink');c.give('coin',3)}
       else {c.heal(c.maxHp);c.give('herb')}
       d.next=c.hour+24
       c.log(['Dot shows you how to take a corner without giving up an inch. You come home with the rail burn to prove it.','One good wick and one a little short. It makes a flame like a swallow’s tail.','The postmark is a running shoe. “We mean to be home for the race.”','The women put you in a tub of water up to your chin and leave you to your own devices.'][pos])
     })
   }
   if(d.kept.length===12)return
 }
 if(!d.ending&&storyReady(d))resolve(c,add)
 for(const k of available(c)){
   const t=c.f.people[k].trial
   add('course'+k,'Run '+nameOf(k)+'’s stairs',{hours:0,group:'The six windows',hint:({c:'3 extra bells.',p:'Four free changes of evening.',l:'Slide straight home.'})[k]+' '+t.arrears+' shortfalls, '+d.covered+' shifts covered.'},()=>begin(c,k))
 }
 if(!d.bake)add('picnic','Pack sandwiches',{group:'The six windows',cost:{bread:1},hint:'Two more bells on the next run.'},()=>{
   d.bake=true;c.log('Dot cuts the sandwiches to fit your pockets.')
 })
 if(!d.key&&c.state.bag.vowLatch)add('key','Borrow a spare latch key',{cost:{vowLatch:1},group:'The six windows',hint:'Open any one window out of turn next run.'},()=>{
   d.key=true;c.log('A spare key from a house you had no business in. It ought to fit.')
 })
 if(available(c).some(k=>c.f.people[k].trial.arrears>d.covered))add('cover','Take Dot’s shift',{hours:3,group:'The six windows',hint:'Reduce outstanding shortfalls on all stairs by two. Each shortfall costs a bell, up to three.'},()=>{
   d.covered+=2;c.log('There’s more to the work than the bucket suggests. You turn a mattress. You get a man to swallow. You open and close a blind.')
 })
}
export function runnerActions(c,add){
 const f=c.f,d=f.dot
 if(!d){
   add('bucket','Offer to carry the bucket',{},()=>{
     f.dot={at:null,runner:'',read:null,bundle:[],kept:[],covered:0,ending:'',shelf:0}
     c.mark('dot','Took Dot’s bucket on the seventh stair')
     c.log('It slips between your fingers. The water that runs out is full of lighted windows.\n\n“Somebody has to live the years you only remember. I cover the shortfalls. My wife’s in there somewhere too. If you can bring enough of me home we could have a word. It’s forty years since we had a word.”')
   })
   return
 }
 if(d.at!==null){walk(c,add);return}
 if(d.read!==null){
   add('put','Put the memory back',{hours:0},()=>{d.read=null;c.log('You replace it very carefully in the cupboard.')})
   return
 }
 if(d.shelf){
   const slots=d.kept.slice((d.shelf-1)*6,d.shelf*6)
   slots.forEach(i=>add('read'+i,label(i),{hours:0,hint:sideText[i%2]},()=>{d.read=i;c.log('You hold the object up to the light.') }))
   if(d.kept.length>6)add('shelf','Look on the other shelf',{hours:0},()=>{d.shelf=3-d.shelf;c.log('You slide back the glass.')})
   add('shut','Close the cupboard',{hours:0},()=>{d.shelf=0;c.log('A key turns in a lock.')})
   return
 }
 home(c,add)
 if(d.kept.length)add('album','Look through the memories',{hours:0},()=>{d.shelf=1;c.log('Each memory can be held in one hand.')})
}
