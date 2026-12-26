// Public: ballWash off spire. ball:crown (top of ladder), :plate (pairs
// champions), :house (all friendships), :keeper (three defences).
// ballLaces give speed, ballPlate focus & speech. Optional loans in people.mjs.
import {names,tricks,forms} from './ball/hand.mjs'
import {start,matchScene,matchActions} from './ball/match.mjs'
import {people,peopleActions,peopleScene,errands,favourJournal,homecoming} from './ball/people.mjs'
import {tests} from './ball/replay.mjs'
import {liftActions,liftScene} from './ball/line.mjs'
import {canHost,standScene,standActions,payStand} from './ball/stand.mjs'
import {schoolState,schoolScene,schoolActions,graduate} from './ball/school.mjs'

const title='Nine Shutters'
const place='ballWash'
const tag=i=>i===6?'You':people[i].name
const ladder=f=>f.order.map((i,n)=>(n+1)+'. '+tag(i)).join('   ')
const rank=f=>f.order.indexOf(6)
const defender=f=>f.order[1+f.defended%6]
const court=f=>rank(f)?people[f.order[rank(f)-1]].form:f.home
const row=f=>f.cup.draw[f.cup.round]
function report(c,g,won){
  const f=c.f,r=rank(f),i=f.order.indexOf(g.id)
  if(!r){
    if(won){
      f.defended++
      c.log('You hold the balcony. '+f.defended+' consecutive defences. Another challenger is putting on a glove.')
      if(f.defended===3){
        c.mark('keeper','Three knocks at the door')
        c.give('gem')
        c.log('Three holders of the old title come to dinner. One slips a garnet into your pudding.')
      }
    }else{
      f.defended=0
      f.order[i]=6;f.order[0]=g.id
      c.log(tag(g.id)+' takes the balcony. Your new rank is '+(i+1)+'.')
    }
  }else if(won){
    f.order[i]=6;f.order[r]=g.id
    if(!i){
      if(!c.done('ball:crown')){
        c.give('coin',10);c.mark('crown','A room with a view')
        c.log('They open the door at the top of the laundry. The view is of every one of the twelve towers, including the one you are standing on. On the pillow lie ten pennies, a little sash and the list of those who will be coming for your room.')
      }else c.log('Your old key still turns in the lock. The balcony is yours again.')
    }else c.log('You climb to place '+(i+1)+'.')
  }else c.log('You stay at '+(r+1)+'.')
  // One background fixture between neighbours who sat this one out.
  const candidates=f.order.slice(1).map((_,k)=>k).filter(k=>![6,g.id].includes(f.order[k])&&![6,g.id].includes(f.order[k+1]))
  if(candidates.length){
    const n=c.pick(candidates),a=f.order[n],b=f.order[n+1]
    const upset=c.rand(6)+people[b].depth>=3+people[a].depth
    if(upset){f.order[n]=b;f.order[n+1]=a}
    c.log(tag(b)+(upset?' passes ':' falls to ')+tag(a)+' on the other court. '+ladder(f))
  }
}
function finish(c,fold){
  const f=c.f,g=f.match,p=people[g.id],won=!fold&&g.us>g.them
  f.match=null
  if(g.kind==='exam')return graduate(c,won)
  if(!fold){
    f.played++
    const pay=won?(g.kind==='friendly'?2:4):1
    f[won?'w':'l'][g.id]++
    f.best=Math.max(f.best,g.longest-1)
    f.aces+=g.aces;f.traps+=g.traps
    c.give('coin',pay)
    c.xp(won?'guile':'heart',1)
    c.log((won?p.win:p.loss)+' '+g.us+'–'+g.them+'. '+pay+' coin.'+(f.w[g.id]+f.l[g.id]===1?' Meet '+p.name+' at the supper table.':''))
    if(f.played===1)c.mark('hand','A first game of Nine Shutters')
    if(f.played===1)c.log('The fifth shutter comes down a fraction late. Behind it you see a floor sink and another rise. Lolo nods at a trap in the bench. “Used to be a lift here. I know where to find the brake.”')
  }else c.log('You lay the glove flat on the sill and give up the match.')
  if(g.kind==='rank')report(c,g,won)
  if(g.kind==='crowd'&&won)payStand(c,g)
  if(g.kind==='cup'){
    if(!won){
      f.cup=null
      c.log('Out of the Plate. Your partner stays to wash dishes. Choose another pair when you like.')
    }else if(++f.cup.round===3){
      const partner=f.cup.partner
      if(!f.champs.includes(partner))f.champs.push(partner)
      f.plates++;f.cup=null;c.give('coin',12)
      if(!c.done('ball:plate')){c.give('ballPlate');c.mark('plate','Founders’ Plate')}
      c.log('You and '+tag(partner)+' carry a huge tin plate around the yard. The crew at every window fling something down on it. A hot potato, a heel of bread. Twelve coins. By the time you get back to the door there’s a meal there for everyone.')
    }else c.log('Through to '+['','the semi-final','the final'][f.cup.round]+'. '+tag(row(f))+' awaits.')
  }
}

function scene(c){
  if(c.at==='ballLift')return liftScene(c)
  if(c.at!==place)return
  const f=c.f
  if(f.match)return matchScene(f)
  if(f.page==='people')return peopleScene(c)
  if(f.page==='stand')return standScene(c)
  if(f.page==='school')return schoolScene(f)
  if(f.page==='glove')return 'One trick per point. '+names[f.skill]+' fitted. New tricks come with new friends.'
  if(f.page==='ladder')return ladder(f)+'\n\n'+(rank(f)?'Beat someone to take their place. A loss costs only the entry, if any. Each ladder game also sets off a challenge on a neighbouring wall.':'The room is yours. Hold it against three challengers in a row. Lose and you trade places. Defences · '+f.defended+'.')
  if(f.page==='cup')return f.cup?'You & '+tag(f.cup.partner)+' · '+f.cup.draw.map((i,n)=>(n<f.cup.round?'✓ ':'')+tag(i)).join(' → '):'Win three straight, playing all returns. Your partner lends their trick on rival serves. No speed or warm-up advantage. The opposition look a stroke further ahead.'
  if(f.page==='friendly')return 'First to two. Play for supper or try a new wall. The more dots, the further ahead they see.'
  if(!f.started)return 'A board snaps shut. A little red ball drops into your hand. “Nine windows,” says the woman at the wash tub. “Hit an open one. Put it out of my reach or leave me nowhere to hit it back.”'
  return 'Rank '+(rank(f)+1)+'/7 · '+names[f.skill]+(f.wind?' · warmed up':'')+' · '+f.played+' played · '+f.traps+' traps · '+f.aces+' short wins · best rally won '+f.best+' strokes · '+f.plates+' Plates.'
}
function actions(c,add){
  const f=c.f
  if(c.at==='ballLift')return liftActions(c,add)
  if(c.at!==place){errands(c,add);return}
  if(f.match)return matchActions(c,add,finish)
  function menu(id,label,hint=''){
    add(id,label,{hours:0,hint},()=>{f.started=true;f.page=id;f.who=-1;c.log(label+'.')})
  }
  function play(id,label,i,kind,form,goal,cost={},partner=-1){
    add(id,label,{cost,hint:forms[form][0]+' · '+forms[form][1]+' '+names[i]+'. First to '+goal+'.'},()=>{f.started=true;start(c,i,kind,form,goal,partner)})
  }
  if(f.page==='bench'){
    if(f.played)add('lift','Open the lift shaft',{hours:0,hint:'Restore the landings using both gloves. Run a pair of passenger cars.'},()=>{c.move('ballLift');c.log('Two square cages hang level with the gallery. You try the brake. One dips an inch and the other rises.')})
    if(canHost(c))add('stand','Play for the away end',{group:'Firkin board',hours:0,hint:'Six requests from a travelling stand. Call on three supporters for help.'},()=>{f.page='stand';f.started=true;c.log(standScene(c))})
    if(f.played)add('school','Teach the evening class',{group:'Firkin board',hours:0,hint:'Train three self-playing pupils with beads on a board.'},()=>{f.page='school';c.log('Six little chalk lines and a handful of bone beads.')})
    play('quick','Play Lolo on the wash court',0,'friendly',0,2)
    menu('friendly','Choose a rival','Free games with all six residents.')
    menu('ladder','Challenge ladder',ladder(f))
    menu('people','Supper table','Meet the players and learn their tricks.')
    if(f.friends.length)menu('cup','Founders’ Plate','Take a partner into the knockout.')
    menu('glove','Glove box',names[f.skill]+' · '+tricks[f.skill])
    if(!f.wind&&!c.trait('speed')&&!c.state.bag.knStep)add('warm','Run the stairs',{hint:'Start every point of the next match outside the Plate with 4 breath instead of 3. Free with speed or Seven-league boots.'},()=>{f.wind=true;f.started=true;c.log('The boy who carries the coal beats you by a flight. The heat stays in your legs.')})
    return
  }
  if(f.page==='people')peopleActions(c,add)
  if(f.page==='stand')standActions(c,add,start)
  if(f.page==='school')schoolActions(c,add,start)
  if(f.page==='friendly'){
    people.forEach((p,i)=>play('face'+i,p.name+' '+('•'.repeat(1+p.depth)),i,'friendly',p.form,2))
  }
  if(f.page==='glove')names.forEach((name,i)=>{
    if(!i||f.friends.includes(i))add('wear'+i,name,{hours:0,hint:tricks[i],disabled:f.skill===i?'Fitted':''},()=>{f.skill=i;c.log('You slip on the '+name+' glove. '+tricks[i])})
  })
  if(f.page==='ladder'){
    const r=rank(f)
    if(r){
      const foe=f.order[r-1]
      play('rank','Challenge '+tag(foe),foe,'rank',court(f),2)
      if(r>1){
        const j=f.order[r-2]
        play('jump','Jump two places · '+tag(j),j,'rank',people[j].form,3,{coin:2})
      }
    }else{
      const foe=defender(f)
      play('hold','Defend against '+tag(foe),foe,'rank',court(f),3)
      forms.forEach(([name,hint],n)=>{if(n!==f.home)add('wall'+n,'Move to '+name,{hours:0,group:'Home wall',hint},()=>{f.home=n;c.log(name+'. '+hint)})})
    }
  }
  if(f.page==='cup'){
    if(f.cup){
      play('round','Play '+tag(row(f)),row(f),'cup',f.cup.round===2?6:people[row(f)].form,3,{},f.cup.partner)
      add('exit','Withdraw from this Plate',{hours:0},()=>{f.cup=null;c.log('Your partner takes a place on the supper crew.')})
    }else for(const i of f.friends)add('pair'+i,'Pair with '+tag(i)+(f.champs.includes(i)?' ★':''),{hours:0,hint:names[i]+' · '+tricks[i]},()=>{
      const pool=[0,1,2,3,4,5].filter(k=>k!==i)
      f.cup={partner:i,round:0,draw:Array.from({length:3},()=>pool.splice(c.rand(pool.length),1)[0])}
      c.log(tag(i)+' sews the two of you into the same colours. '+f.cup.draw.map(tag).join(' → ')+'.')
    })
  }
  menu('bench','Back to the bench')
}
export default {
  id:'ball',title,needs:['inn'],
  guide:{at:'spire',text:'Take a glove at the Nine Shutters laundry and play handball up the side of a tenement.'},
  places:{ballWash:{name:'Nine Shutters',links:['spire'],desc:'Laundry lines run across a deep shaft between the towers. Nine green shutters in a row face a narrow wooden gallery.'},
    ballLift:{name:'The laundry lift',links:[],desc:'A gauge, a brake and two wicker cars. Between them a very long drop.'}},
  items:{
    ballBoard:{name:'Four-name slate',desc:'A chalkboard full of short, sharp angles.',slot:'tool',tags:'stone award',traits:{focus:2,heart:2},value:16},
    ballRibbon:{name:'Away end ribbon',desc:'Tie it to the reins of the Firkin coach to change the road.',tags:'cloth award',slot:'charm',traits:{luck:1},value:9},
    ballFlag:{name:'Six-strip flag',desc:'A cheer in two cities.',slot:'back',tags:'cloth award',traits:{speech:2,heart:2},value:20},
    ballKey:{name:'Square landing key',desc:'Fits the wicket of a rope lift.',tags:'metal tool',slot:'tool',traits:{craft:1,haul:1},value:8},
    ballTicket:{name:'Firkin away ticket',desc:'A punched ticket for the away coach at the Firkin Taproom.',tags:'paper',value:5},
    ballBell:{name:'Flood bell',desc:'A bell that sounds below water.',tags:'brass tool',slot:'charm',traits:{sail:2,sight:1},value:12},
    ballPlate:{name:'Founders’ Plate',desc:'A mirror on one side, a supper dish on the other.',tags:'metal award',slot:'offhand',traits:{focus:2,speech:1},value:17},
    ballLaces:{name:'Red gallery laces',desc:'A little pinch of dog hair worked into the cord. They strain joyfully at the knot.',tags:'cloth award',slot:'feet',traits:{speed:2,heart:1},value:13}
  },
  init:()=>({...schoolState(),page:'bench',who:-1,started:false,match:null,skill:0,friends:[],w:Array(6).fill(0),l:Array(6).fill(0),played:0,wind:false,order:[3,5,4,1,2,0,6],defended:0,home:6,plates:0,cup:null,champs:[],best:0,aces:0,traps:0,
    stops:[5],puzzle:null,mate:0,locks:false,run:null,fares:0,record:0,crew:-1,wagers:[],addresses:[],parcels:[]}),
  scene,actions,
  after(c,action,previous){
    if(c.at===place&&previous.at!==place&&c.f.parcels.length)homecoming(c)
  },
  journal(c){
    const f=c.f
    const leads=favourJournal(c)
    if(f.run||f.puzzle)return ('A '+(f.run?'shift':'lock')+' waits in the laundry lift at Twelve Towers. '+leads).trim()
    if(f.match)return ('Return to Nine Shutters, Twelve Towers. '+(f.match.name||tag(f.match.id))+' · '+f.match.us+'–'+f.match.them+'. '+leads).trim()
    if(leads)return leads
    if(f.started)return 'Nine Shutters · rank '+(rank(f)+1)+' · '+f.friends.length+' friends'+(f.cup?' · next in the Plate, '+tag(row(f)):'')+'.'
  },
  tests
}
