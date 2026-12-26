import {weather} from '../weather/climate.mjs'
import {styles} from './common.mjs'
import {relay} from './ferry.mjs'
import {stops,stopNames,schools,keepers,chartered,usable,recruits,where,trail} from './houses.mjs'
import {remember,settleIn} from './shift.mjs'

const around=d=>[...trail(0,d===1?7:1,d),0]
export const runs=[
  {
    name:'A room with a window',path:trail(0,5,-1),time:11,voice:3,cargo:2,start:'Jayet is going to her brother on Brackenford Green. She has been keeping a room in town since he sold the old house. On her knee is a framed picture bundled in bed linen.',
    place:7,q:'At the wall she asks you to lift her up a little. She wants to see the farm. A man with a sack is coming down the field towards you.',
    asks:[
      ['Wait for him at the wall',2,2,'The sack contains the curtains from her old room. He thought she might like to have them. She opens it just far enough to touch a fold of the cloth.'],
      ['Show her from the road',0,0,'The windows have been changed. She directs your attention to a fault in the guttering she has been asking to have fixed for years.']
    ],
    lines:['At the lip of the kettle you can hear the village smith counting his blows. Jayet counts with him.','Two brown birds walk the length of the wall keeping up with you.','A smell of apple wood comes through the trees. She begins to give directions before you are out of the wood.'],
    on:'Her brother is outside, holding her coat for her. She takes your hands one at a time and puts them in his.',
    late:'He waited until dark. He has had to leave a neighbour in charge of the key. Jayet gives instructions about the best way to light the stove.',
    close:'The picture is her own work. When the wrapping comes off she asks you where it should hang in the new room.'},
  {
    name:'The examination',path:trail(0,3,1),time:12,voice:4,cargo:3,start:'A man who hauled coal until his back gave way is being examined on the other side of the ice. The mine pays a small weekly sum to men unable to work. Every year he has to travel to prove he can’t.',
    place:1,q:'A clerk is waiting at the foot of the waterfall. He will sign to say your passenger got this far, provided he sees him walk to the door.',
    asks:[
      ['Have the clerk sit in the chair',1,2,'Halfway to the door you set him down rather hard. He signs leaning against the wall.'],
      ['Let the passenger decide',0,1,'He wants to walk. He would like one shoulder to lean on and nobody watching when he sits down.']
    ],
    lines:['The man knows the turns in the road by the layers of rock exposed in the cliffs.','The ice nestles against the carriage frame. Both men at the poles look up together when the first piece cracks.','He asks if the doctor will see his hands. You tell him to take off his mittens.'],
    on:'Your seats in the waiting room are side by side. On the wall, a drawing of a well man carrying a symmetrical load.',
    late:'The doctor has gone. You spend the evening in a penside room with the man, who will be first in line tomorrow.',
    close:'The paper is good for four years. The man puts it into his mitt and asks you to tell the others at the pit where the doctor lives.'},
  {
    name:'Two people going home',path:trail(0,4,-1),time:14,voice:5,cargo:3,start:'The porter and the passenger used to be married. The porter has hired you to take his place. He will come along too until somebody says otherwise.',
    place:6,q:'In the wood the woman says otherwise. Her hand grips your sleeve above the elbow. The man is ahead of you, helping get the cart through a drift of leaves.',
    asks:[
      ['Tell him she is ready to go on alone',2,3,'He comes back for the blue bag tied under the seat and the awl he lent you. Then he walks back the way you came.'],
      ['Leave him a message at the fork',0,1,'You leave the bag with the keeper and take a shorter road. The sound of his whistle follows you a good way into the trees.']
    ],
    lines:['The man has a story for each turn in the road. You can tell from the passenger’s expression which ones will take a long time.','At a low crossing he offers to take the weight. The people on the handles don’t let go.','Once the sun reaches you the woman wants to go with the top open.','The market is closing and the booths are being carried one piece at a time into the alleys.'],
    on:'Her sister has kept the shop open. She has already made up the room at the back.',
    late:'The shop is shut. She sits in the window recess and taps a little rhythm on the glass. A light comes on upstairs.',
    close:'The woman asks if you would tell the porter that she reached home safely and to write the very same thing to him after a month.'},
  {
    name:'A child’s height on the wall',path:trail(0,5,1),time:17,voice:6,cargo:3,start:'Three generations on the move. The grandmother rides. The father walks alongside, holding a plank of wood across his back. The two children take turns running ahead and hiding.',
    place:2,q:'The plank has all their heights on it, back to when the grandmother was small. The wind up here is catching it broadside. The grandmother asks you to cut it down.',
    asks:[
      ['Copy every mark onto a length of tape',2,3,'The letters are the hardest part. The girl on your right knows all but one of the names. The grandmother puts her thumb on the last one.'],
      ['Make the plank a carrying pole',1,1,'You put the tall end to the front. The boy runs beside it, trying to touch the place where his father stopped growing.']
    ],
    lines:['The plank catches on the first lintel.','The children stop every few yards to try to pull their shadows off the ice.','On the leeward side the snow stops abruptly. The little girl ducks under the blanket by her grandmother’s feet.','You can see the whole flat valley and the river bending like an elbow round the town.','A lane opens up among the carts. At the other end somebody is holding up a sign with the family name on it.'],
    on:'The family moves into the kitchen while the last lodger finishes packing. You help put up the shelf.',
    late:'A boy in the yard runs upstairs to get a lamp. You find a mattress for the old woman and a second for the children.',
    close:'The smallest child stands on a folded newspaper at the new door, trying to add a quarter of an inch before the next mark.'},
  {
    name:'Walking the measure',path:around(1),time:24,voice:7,cargo:4,start:'The district pays by the mile. Their mile is a mark on the map. Your passengers would like to show the commissioners what a mile looks like when the road goes up and down. One junior commissioner agrees to make the journey in the chair.',
    place:3,q:'The commissioner wants to walk into the market. The people there know him. He wants you to put a sack of grain in his place so it looks as though the rate still applies.',
    asks:[
      ['Hand him one end of the poles',1,3,'He takes the front. You teach him to put his shoulder to the weight without digging his heel in on the downhill side.'],
      ['Make him sign for the empty stretch',0,0,'In the market he walks two paces behind the chair. The older stallholders tip their hats to him as they go by.']
    ],
    lines:['The district map is folded to the first half mile.','The wind has lifted the corner of the paper twice. The man sits on it.','An inch of new snow has fallen on the handles since you left.','At the market gate the road lifts for a few feet. The commissioner draws the rise very carefully on his map.','A line of customers at the well contributes several new bends to the road.','The lee of the trees. At last a level stretch.','There is a sheep path here that people with two good legs can take. The chair will have to go round.','At the end of the ridge is the bench where you set out. For a while you look for a mark on the road to show the place.'],
    on:'You close the circuit just as the messenger comes to collect his report. The dispatch is sealed in your presence.',
    late:'The messenger has gone. The commissioner adds the cost of the night to the bill.',
    close:'He crosses out the mileage column and writes hours, then sends you a copy to keep on the wall.'},
  {
    name:'The empty place',path:around(-1),time:29,voice:9,cargo:5,start:'You lower yourself into the straps. It is surprisingly hard to let go of the armrests. Your former student knows that the road is different when it is going backwards underneath you.',
    place:4,q:'At the market a woman asks how you are getting on. The carrier begins to answer for you. You recognise the words. You used to use them yourself.',
    asks:[
      ['Ask for the chair to be turned towards her',2,3,'You sit level with the little brass bell at the stall. She sets down a cup. For a while the traffic goes round you.'],
      ['Speak over the carrier',0,1,'The woman bends to hear you. By the time you reach the corner you have run out of breath twice.']
    ],
    lines:['Behind the light of the kettle is the dark shape of a person adjusting a strap.','The edge of the wall comes into view and disappears with every step.','Through the blanket you can feel the warmth of the hand on the pole.','A dog runs beside you. The carrier has to slow down to let it through.','You can see the undersides of the tables. Somebody has carved a whole row of little houses there.','Each time the path turns you see the valley you have just left as if for the first time.','Ice knocks softly against ice. Somebody whistles the tune your teacher used when you had to walk in time.','The last turn takes all the breath you have. You can see the worn place on the bench where your hands used to be.'],
    on:'You are set down on the old bench with an hour of daylight to spare.',
    late:'A lantern comes round the corner, held at knee height so it lights the last few steps.',
    close:'“I asked,” says the carrier. “Do you remember? I asked you every time we stopped.” You do remember.'}
]
const slope=[0,2,2,1,0,0,1,1]
const climate=(c,i)=>weather(c,stops[i])
const climateText=w=>w.kind+' '+w.temp+'° • wind '+w.wind+' '+w.direction
const styleText=k=>['Bear together','Run the easy ground','Let the passenger set the pace'][k]
const take=(l,j)=>l.work.path[l.work.index+j]
const limits=(c,g,p)=>8+Number(c.rank('blade')>=4||c.trait('might')>1)+Number(g.heavy)+Number(p.lesson===0)+3*Number(g.runner===2&&p.life===1)
function prediction(c,k){
  const f=c.f,l=f.line,g=l.work,p=l.staff[g.runner],i=take(l,0),j=take(l,1)
  const w=climate(c,j),rain=Number(w.wet&&c.trait('rain')<1),chill=Number(w.frost&&c.trait('warmth')<2&&!(g.runner===3&&p.life===1))
  const rise=Math.max(0,slope[j]-slope[i]),wind=Number(w.wind>=4),stone=Number(j===2||j===7)
  const steady=p.lesson===0||p.skill[0]>=3,quick=p.lesson===1||p.skill[1]>=3,kind=p.lesson===2||p.skill[2]>=3
  const burden=Number(g.boxes>0&&c.trait('haul')<2)
  let time=[3,1,4][k]+Number(rise===2&&k!==1)+Number(w.fog&&!(g.runner===3&&p.life===1)&&c.trait('sight')<1&&c.rank('wild')<4)
  let fatigue=[
    Math.max(0,rise+burden+rain-Number(steady)-Number(g.last===2)),
    2+rise+rain+wind+stone+burden-Number(quick)-Number(c.trait('speed')>=2),
    0
  ][k]+chill
  let belief=[1,0,2][k]+Number(k===2&&kind)+Number(k===2&&c.rank('heart')>=5)
  if(k===1&&g.last===1)belief--
  if(k===0&&g.last===0)fatigue++
  if(k===2&&g.last===2)time++
  if(k===1&&g.last===0)fatigue--
  const uses=Number(k!==1)+Number(w.heat&&k===1)
  if(g.stores<uses)fatigue+=2
  const school=l.found[j]
  return {time,fatigue:Math.max(0,fatigue),belief,uses,at:j,school,
    strain:Math.max(0,g.strain+Math.max(0,fatigue)-(school===0?3:0)),left:g.left-time+(school===2?2:0),
    stores:Math.max(0,g.stores-uses)+(school===1?2:0)}
}
function depart(c,i){
  const l=c.f.line,p=l.staff[l.lead],a=runs[i],steps=a.path.length-1
  const fast=3*Number(l.lead===1&&p.life===1)+Number(p.lesson===1)*2+Number(c.rank('wild')>=4)+Number(c.done('guild:roads'))
  const stock=Math.min(2,l.stores)
  l.stores-=stock
  l.opened=-1;l.mode=''
  l.work={id:i,runner:l.lead,path:a.path.slice(),index:0,strain:0,left:a.time+fast,belief:Math.min(2,p.care)+2*Number(l.lead===0&&p.life===0)+2*Number(l.end===3),
    stores:stock+2+2*Number(freeMeals(c))+2*Number(l.lead===0&&p.life===1)+Number(c.f.rule==='pot')+Number(c.done('school:teacher')),last:-1,heavy:c.trait('guard')>=2,rested:[],met:-1,
    boxes:a.cargo-Number(l.lead===2&&p.life===0),used:[],shelter:false,side:0,pathlog:[],acting:0}
  c.move('red')
  c.log(a.start+'\n\n'+schools[l.lead].name+' will take the front for '+steps+' stages. Use the carrier actions to move the passenger. A separate journey of your own leaves the chair exactly here.')
}
function peak(a,g){return g.belief>=a.voice&&g.left>=0}
function freeMeals(c){return c.f.rota?.plan===1}
function finish(c) {
  const f=c.f,l=f.line,g=l.work,a=runs[g.id],p=l.staff[g.runner],good=peak(a,g),timely=g.left>=0
  c.log((timely?a.on:a.late)+(g.belief>=a.voice?' '+a.close:' The passenger thanks you for the lift. You have had very little conversation.'))
  const first=!l.report.some(q=>q.id===g.id)
  if(first||!p.served.includes(g.id)){
    p.served.push(g.id);p.care+=Number(g.belief>=a.voice)
    const k=g.pathlog.reduce((aa,b)=>g.pathlog.filter(v=>v===b).length>g.pathlog.filter(v=>v===aa).length?b:aa,g.pathlog[0])
    if(p.skill[k]<5)p.skill[k]++
    c.xp(['blade','wild','heart'][k],good?3:1)
    c.log(schools[g.runner].name+' has taken a whole journey. '+styles[k]+' '+p.skill[k]+'.')
  }
  if(first)c.mark('stage'+g.id,'Kept the road for '+a.name)
  if(good)c.mark('care'+g.id,'Kept faith and time on '+a.name)
  if(g.id===4&&good)c.mark('hour','Won an hourly wage on the carrier road')
  const pay=2+2*Number(l.end===2)+Number(good)*3+Number(c.done('monk:hour'))*2-Number(f.rota?.plan===0)
  if(g.id!==5){c.give('coin',pay);l.stores+=good?3:1;c.log('Your share of the fare is '+pay+' coin. The rest goes into stores.')}
  const row={id:g.id,runner:g.runner,good,timely,heard:g.belief>=a.voice,decision:g.met}
  remember(c,row)
  const old=l.report.findIndex(q=>q.id===g.id&&q.runner===g.runner)
  if(old===-1)l.report.push(row)
  else if(good||!l.report[old].good)l.report[old]=row
  l.opened=-1;l.mode='';l.work=null
  if(g.id===5){
    l.passage=row;l.chapter=3
    c.log('They are waiting for you inside the building at the long bench. It is time to decide what to leave behind.')
  } else if(p.served.length>=2&&p.life<0)c.log(schools[g.runner].name+' wants to talk about the future. Meet at the long bench.')
}
function abandon(c){
  const l=c.f.line,g=l.work
  l.work=null;l.opened=-1
  c.log('You ask a passing team for relief. They have a runner to spare. There is a weight in your elbows for hours afterwards, as if the chair were still there. Come back to the long bench to begin again.')
}
const atScene=(l,g)=>g.path[g.index]===runs[g.id].place&&g.met<0
const stageMessage=(g,a)=>'Time '+g.left+' • Heard '+g.belief+'/'+a.voice+' • Stores '+g.stores
export function tripView(c){
  const l=c.f.line,g=l.work
  if(!g||where(c)!==take(l,0))return
  const a=runs[g.id],p=l.staff[g.runner],j=take(l,1)
  const text=atScene(l,g)?a.q:'Next • '+stopNames[j]+' • '+climateText(climate(c,j))+(l.found[j]===-1?'':' • '+keepers[l.found[j]][0])+'\n\nReach the last stop before time drops below zero and listen enough to earn full pay. A late chair can still finish. Rest before exceeding the strain limit. No stores adds two strain to moves that need them. A different route on your own leaves the passenger behind.'
  return a.name+' • '+schools[g.runner].name+' • Stage '+(g.index+1)+'/'+(g.path.length-1)+'\nStrain '+g.strain+'/'+limits(c,g,p)+' • '+stageMessage(g,a)+'\n\n'+text
}
function pause(c,g,p,add){
  const l=c.f.line,i=take(l,0),built=l.found[i]!==-1
  settleIn(c,add,g)
  if(c.f.rota?.plan===0&&!g.volunteer)add('homehelp','Send for a paid visitor',{hours:0,group:'Roadside',hint:'Once per trip. Clear all strain and gain one time.'},()=>{
    g.volunteer=true;g.strain=0;g.left++
    c.log('A visitor steps in for the next stretch without waking the passenger. You walk alongside, keeping your hands out of the way.')
  })
  const delay=built||g.runner===1&&p.life===0?1:Math.max(2,4-Number(c.rank('craft')>=3)-Number(c.trait('warmth')>=1))
  if(g.strain)add('pause','Set down the chair',{hours:delay,group:'Roadside',hint:'Clear all strain. Lose '+delay+' time. Houses and warm equipment help.'},()=>{
    g.strain=0;g.left-=delay;g.last=-1
    c.log(built?'Someone slides a folded sack under the handles. You lie on your backs looking up at the rafters.':'You find a little lee at the side of the road. Both handles go down at once and the earth takes the weight.')
  })
  if(!g.rested.includes(i)){
    const meal=usable(c,['food','grain','herb'])[0]
    if(meal)add('share','Share '+c.item(meal).name,{hours:1,group:'Roadside',cost:{[meal]:1},hint:'One time for three stores, one listening and two less strain. Once per stop.'},()=>{
      g.stores+=3;g.belief++;g.left--;g.strain=Math.max(0,g.strain-2);g.rested.push(i)
      c.log('The meal is passed round hand to hand, beginning at the back of the line.')
    })
    if(g.boxes>0&&(c.rank('guile')+c.trait('speech')>=3||g.runner===3&&p.life===0))add('freight','Send a box on ahead',{hours:0,group:'Roadside',hint:'One less burden. Uses your stop here. Take off the last box for easier movements.'},()=>{
      g.boxes--;g.rested.push(i);c.log('A cart from town takes the box as far as the next change of horses. You tie a plain red string round it so the loaders know to send it on.')
    })
  }
  if(!g.shelter&&c.has('mkBook'))relay(c,add,g)
  if(!g.shelter&&c.has('mkBook'))add('schoolaid','Send to the ferry for relief',{hours:0,group:'Roadside',hint:'Once per journey. End strain, gain two stores.'},()=>{
    g.strain=0;g.stores+=2;g.shelter=true;c.log('The first person to arrive has got up from the supper table without finishing. She is still chewing as she takes the pole.')
  })
}
export function trip(c,add){
  const l=c.f.line,g=l.work
  if(!g||where(c)!==take(l,0))return
  const p=l.staff[g.runner],a=runs[g.id]
  if(atScene(l,g)){
    a.asks.forEach(([label,h,bel,line],j)=>add('roadreply'+j,label,{hours:h,group:'On the way',hint:'Use '+h+' time. Hear '+bel+'.'},()=>{
      g.met=j;g.left-=h;g.belief+=bel;c.log(line)
    }))
  } else {
    styles.forEach((s,k)=>{
      const t=prediction(c,k)
      add('move'+k,styleText(k)+' • '+s,{group:'Carry to '+stopNames[t.at],hours:t.time,
        hint:'Arrive • Strain '+t.strain+', time '+t.left+', heard '+Math.max(0,g.belief+t.belief)+', stores '+t.stores+'.',
        disabled:t.strain>limits(c,g,p)?'Too much strain. Rest first or choose another pace.':''},()=>{
        g.strain=t.strain;g.stores=t.stores;g.left=t.left;g.belief=Math.max(0,g.belief+t.belief);g.last=k;g.index++;g.pathlog.push(k);l.opened=-1
        c.move(stops[t.at]);c.log(a.lines[g.index-1]+(t.school!==-1?' You stop at the '+keepers[t.school][0].toLowerCase()+'.':''))
        if(g.index===g.path.length-1)finish(c)
      })
    })
    pause(c,g,p,add)
  }
  add('relief','Hand the passenger over',{group:'Roadside',hours:1,hint:'End the journey early. Return to the bench to restart.'},()=>abandon(c))
}
export const varied=l=>new Set(l.report.filter(r=>r.id<4).map(r=>r.id)).size
export function departures(c,add){
  const l=c.f.line
  if(l.work)return
  if(l.chapter===2){
    add('lastroad','Sit in the passenger’s place',{group:'The last journey',hours:1,hint:'Travel the full circuit as a passenger. Your chosen carrier leads.'},()=>depart(c,5))
    return
  }
  if(l.lead===-1){
    c.f.line.staff.forEach((p,i)=>{
      if(p.lesson>=0)add('runner'+i,'Take '+schools[i].name,{group:'At the poles',hours:0},()=>{l.lead=i;c.log('The runner signs for the handles.')})
    })
    return
  }
  for(const [i,a] of runs.entries()){
    if(i===5)continue
    const rider=l.staff[l.lead],done=rider.served.includes(i)
    add('runtrip'+i,(done?'Repeat • ':'')+a.name,{group:'Departures',hours:1,hint:a.path.map(n=>stopNames[n]).join(' → ')+'. '+a.voice+' listening for full pay.',disabled:i===4&&varied(l)<2?'Serve two different passengers first.':''},()=>depart(c,i))
  }
}
export function tripNote(l){
  if(!l.work)return ''
  const g=l.work
  return 'Chair waiting in '+stopNames[g.path[g.index]]+' for '+runs[g.id].name+'.'
}
