// The Away Coach runs on its own clock. Only a successful journey changes
// f.fans, the last three supporters exported to Nine Shutters. f.forks
// keys 1..6 are the permanent road choices (1 or 2). No required imports
// from ball. Guest permissions depend on actual results, never consume gear.
import {names,ids,trust,bond,here,away} from './common.mjs'
import {drinks,typical} from './service.mjs'
import {roads} from './coachRoads.mjs'
import {raceLine,raceTurn,raceMenu,raceTools,raceEnd} from './signRace.mjs'

const roster={
  net:['Nettle',5,'+4 steam'],oat:['Oates',1,'+2 guards'],lin:['Linnet',7,'+1 beat'],jaw:['Jaw',2,'Repair 2 frame'],
  ros:['Rosamund',0,'Save the next spoiled mug'],reed:['Reed',4,'+2 steam and 2 tips'],war:['Warril',8,'Ignore all remaining gates'],pet:['Petrich',3,'Bridge all remaining holes'],
  lolo:['Lolo',6,'+1 beat and 1 guard'],vey:['Vey',3,'Ignore remaining gates and holes'],dott:['Dott',8,'+4 steam and 1 beat'],
  bram:['Bram',5,'Repair 2 frame and gain 2 steam'],cress:['Cress',2,'Take 3 tips and 2 guards'],bess:['Bess Salt',4,'+2 beats']
}
const face=k=>names[k]||roster[k][0]
const drink=k=>drinks[typical[k]??roster[k][1]]
const order=k=>{const [name,base,heat]=drink(k);return name+' · '+base+' '+heat+'–'+(heat+1)}
const sigils={'|':'gate','x':'hole','+':'lay-by','*':'house'}
const story=(f,k)=>f.forks[k]
const course=s=>{
  const d=s.course===7?s.daily:roads[s.course]
  return s.override?{...d,map:s.override}:d
}
const storyWon=f=>[1,2,3,4].filter(k=>story(f,k)).length
const familiar=(c,k)=>here(c).includes(k)||trust(c,k)>=2&&!away(c,k)
const clock=s=>s.at+'/'+course(s).length+' miles · '+s.left+' beats · '+s.steam+' steam · '+s.frame+' frame · '+s.guard+' guards'
const heat=(base,age)=>drinks.find(d=>d[1]===base&&Math.abs(d[2]-age)<=1&&d[2]<=age)?.[0]||'spoilt'
const cups=s=>s.mugs.map((m,i)=>'AB'[i]+' · '+(m?heat(m.base,m.age)+' ('+m.age+')':'empty')).join('   ')
const roll=s=>s.team.map(k=>face(k)+(s.served.includes(k)?' ✓':' · '+order(k))).join('\n')
const line=(d,at=0)=>Object.keys(d.map).map(Number).concat(d.stop||0).filter(k=>k>at).sort((a,b)=>a-b).map(n=>n+' '+(n===d.stop?'stop':sigils[d.map[n]])).join(' · ')
const option=(add,group)=>(id,label,hint,fn,opts={})=>add('bus'+id,label,{group,hours:0,hint,...opts},fn)

export const coachState=()=>({bus:null,team:[],fans:[],forks:{},trips:0,roadBest:0,coachWins:[],cabinet:false,signs:[],freed:[]})

function generated(c){
  const length=19+c.rand(5),map={}
  for(let i=2;i<length;i+=2)map[i]=c.pick(['|','x','+','*'])
  return {name:'The rolling road',map,length,beats:Math.ceil(length/2)-1,min:3,
    open:'At every crossroads the sign licks the air, sniffs a little, and takes a different turning. The first one home sets the price of beer for a week.'}
}
function begin(c,k,duel=false){
  const f=c.f,daily=k===7?generated(c):null,d=daily||roads[k]
  const known=d.deed&&c.done('inn:'+d.deed)
  f.bus={course:k,daily,at:0,left:d.beats+(story(f,3)===2?1:0),
    steam:4+(story(f,1)===2?2:0),frame:3+(story(f,2)===2?1:0),guard:(story(f,1)===1?1:0)+(known?1:0),
    team:f.team.slice(),served:[],mugs:[null,null],tips:0,prepared:false,story:false,decision:story(f,k)||0,
    chill:f.fridge?2:0,rinse:story(f,4)===1,pass:!!c.state.bag.ballTicket,ribbons:c.state.bag.ballFlag?2:c.state.bag.ballRibbon?1:0,
    gate:false,hole:false,save:false,price:story(f,4)===2?1:2,lay:story(f,2)===1,fee:story(f,3)===1?4:2}
  if(!duel)c.log(d.open+(known?' '+d.secret+' One extra guard.':'')+' '+line(d)+'.')
}
function bonus(s,k){
  if(k==='net'||k==='dott')s.steam+=4
  if(k==='lin'||k==='lolo'||k==='dott')s.left++
  if(k==='jaw')s.frame+=2
  if(k==='oat'||k==='lolo')s.guard+=k==='oat'?2:1
  if(k==='ros')s.save=true
  if(k==='reed'){s.steam+=2;s.tips+=2}
  if(k==='war'||k==='vey')s.gate=true
  if(k==='pet'||k==='vey')s.hole=true
  if(k==='bram'){s.steam+=2;s.frame+=2}
  if(k==='cress'){s.tips+=3;s.guard+=2}
  if(k==='bess')s.left+=2
}
// All driving previews and commits use this one transition.
export function drive(s,stride){
  const d=course(s),t={...s,served:s.served.slice(),mugs:s.mugs.map(m=>m&&{...m}),prepared:false}
  const log=[]
  t.steam+=stride===1?2:stride===3?-s.price:0
  t.at=Math.min(d.length,s.at+stride)
  t.left--
  for(let i=0;i<2;i++){
    const m=t.mugs[i]
    if(!m)continue
    m.age+=3-stride
    if(m.age>=6){
      if(t.save){m.age=5;t.save=false;log.push('The wax holds.')}
      else {log.push('Mug '+'AB'[i]+' boils dry.');t.mugs[i]=null;continue}
    }
    const id=t.team.find(k=>!t.served.includes(k)&&drink(k)[1]===m.base&&Math.floor(m.age/2)*2===drink(k)[2])
    if(id){
      t.served.push(id);t.mugs[i]=null;t.steam++;bonus(t,id)
      log.push(face(id)+' served. '+roster[id][2]+'.')
    }
  }
  for(let i=s.at+1;i<=t.at;i++){
    const tile=d.map[i],land=i===t.at
    if(tile==='|'&&!land&&!t.gate||tile==='x'&&land&&!t.hole){
      const loss=t.guard?'guard':'frame'
      t[loss]--
      log.push('Lost a '+loss+' at '+i+'.')
    }
    if(tile==='+'&&land){t.steam+=2;t.frame++;if(t.lay)t.guard++;log.push('Lay-by.')}
    if(tile==='*'&&land){t.tips+=t.fee;log.push('House pays '+t.fee+'.')}
  }
  if(t.at===d.stop)t.story=true
  if(t.race)log.push(raceTurn(t,d))
  return {t,log:log.join(' ')}
}
function resolve(c){
  const f=c.f,s=f.bus,d=course(s)
  if(s.frame>0&&s.left>0&&s.at<d.length&&(!s.race||s.race.at<d.length||s.race.frame<=0))return
  f.bus=null
  const won=s.at===d.length&&s.frame>0&&s.served.length>=d.min
  if(s.race)return raceEnd(c,s,won)
  if(!won){
    c.log((!s.frame?'The frame comes apart on the stones.':s.at<d.length?'The last bell sounds before you draw in.':'The house arrives with too many empty stomachs.')+' You unload in silence. The ostler has a spare coach whenever you like.')
    return
  }
  const pay=2+s.served.length+s.tips+(s.course===7?s.left+2:0)
  f.fans=s.team.slice();f.trips++
  f.coachWins=[...new Set([...f.coachWins,s.course])]
  if(s.course===7)f.roadBest=Math.max(f.roadBest,pay)
  c.give('coin',pay);c.xp('heart',2)
  c.mark('coach','The Fox and Firkin on wheels')
  c.log((d.close||'The coach pulls up exactly in front of the door. You step out of one public house and straight into another.')+' '+pay+' coin. Your last three riders can back you at Nine Shutters in Twelve Towers.')
  for(const k of s.served)if(ids.includes(k)&&trust(c,k)<2)bond(c,k)
  if(d.stop&&!story(f,s.course)){
    f.forks[s.course]=s.decision
    c.log(d.choices[s.decision-1][3])
    if(s.course===5){
      c.mark('wheels','A door in every village')
      c.give('innSign')
      c.log('Equip the Sign of the running fox to call '+(s.decision===1?'the travelling kitchen':'a passing bed')+' once a day.')
    }
    if(s.course===6)c.mark('stands','Both ends of the stand')
  }
  if(s.course===7&&pay>=10)c.mark('fare','Set the price of beer')
}
function fork(c,add){
  const s=c.f.bus,d=course(s)
  d.choices.forEach(([name,hint,text],i)=>{
    if(s.decision&&s.decision!==i+1)return
    const fee=['','fs','sf','ft','st','ft','st'][s.course][i]
    const frame=fee==='f'?1:0,steam=fee==='s'?2:0,beat=fee==='t'?1:0
    add('buschoice'+i,name,{group:'At mile '+d.stop,hours:0,hint:hint+' Locked in on success.',
      disabled:s.steam<steam?'Need '+steam+' steam':frame>=s.frame?'Need a spare frame':beat>=s.left?'No spare beat':''},()=>{
      s.steam-=steam;s.frame-=frame;s.left-=beat;s.story=false;s.decision=i+1
      c.log(text)
    })
  })
}
function run(c,add){
  const s=c.f.bus,d=course(s)
  raceTools(c,add)
  if(s.story)fork(c,add)
  else{
    const serve=option(add,'Stove · one before moving')
    if(!s.prepared){
      const i=s.mugs.indexOf(null)
      if(i!==-1)for(const base of ['milk','apple','malt']){
        if(!s.team.some(k=>!s.served.includes(k)&&drink(k)[1]===base))continue
        serve('pour'+base,'Pour '+base+' in '+'AB'[i],'Starts at 0. Walking heats 2, trotting 1, galloping 0.',()=>{
          s.mugs[i]={base,age:0};s.prepared=true;c.log(cups(s))
        })
      }
      s.mugs.forEach((m,j)=>{
        if(!m)return
        serve('stir'+j,'Stir '+'AB'[j],'Add 1 heat before driving.',()=>{m.age++;s.prepared=true;c.log(cups(s))})
        serve('drain'+j,'Empty '+'AB'[j],'Uses this turn’s stove action.',()=>{s.mugs[j]=null;s.prepared=true;c.log(cups(s))})
        if(s.chill&&m.age)serve('cold'+j,'Chill '+'AB'[j],'Remove 2 heat. Free · '+s.chill+' left.',()=>{s.chill--;m.age=Math.max(0,m.age-2);c.log(cups(s))})
      })
      if(s.rinse&&s.mugs.some(Boolean))serve('wash','Wash both cups','Clear the stove for free once per journey.',()=>{s.mugs=[null,null];s.rinse=false;c.log('The old oar washes the mugs over the side.')})
    }
    const move=option(add,'Reins')
    if(s.ribbons){
      const tie=option(add,'Ribbon · '+s.ribbons+' left')
      for(let i=1;i<=3;i++){
        const n=s.at+i
        if(n>=d.length||d.stop===n||d.map[n]==='+')continue
        tie('tie'+i,'Open a lay-by at '+n,'Replace '+(sigils[d.map[n]]||'open road')+' this journey. Free.',()=>{
          s.override={...d.map,[n]:'+'};s.ribbons--;c.log('You tie the ribbon to a milepost. The supporters throw up a tent and begin to boil tea.')
        })
      }
    }
    for(let step=1;step<=3;step++){
      const {t,log}=drive(s,step)
      const disabled=step===3&&s.steam<s.price?'Need '+s.price+' steam':s.at<d.stop&&t.at>d.stop?'Must stop at '+d.stop:''
      move('pace'+step,['','Walk','Trot','Gallop'][step]+' to '+t.at+' · heat +'+(3-step),log+' '+clock(t)+' · '+cups(t),()=>{
        c.f.bus=t;c.log('Mile '+t.at+'. '+(log||cups(t)));resolve(c)
      },{disabled})
    }
  }
  if(s.pass)add('buspass','Show your away ticket',{group:'Roadside',hours:0,hint:'Once per journey, restore 1 frame, 2 steam and 1 beat. Keep the ticket.'},()=>{
    s.pass=false;s.frame++;s.steam+=2;s.left++;c.log('A pair of supporters give you a running push. One stays to mend a damaged spoke.')
  })
  add('busquit','Turn the coach back',{hours:0,group:'Roadside',hint:'Abandon this run without pay or permanent choices.'},()=>{c.f.bus=null;c.log('You turn the fox on the sign to face the other way. The horses follow.')})
}
export function coachScene(c){
  const f=c.f,s=f.bus
  if(!s)return 'Take three riders. A seat is available to anyone present, or a friend with trust 2. Out on the road, serve them from the two mugs of a travelling stove.\n\nSeats · '+(f.team.map(face).join(', ')||'empty')+'   |   '+f.trips+' homecomings · '+storyWon(f)+'/4 family roads · rolling record '+f.roadBest+'.'
  const d=course(s)
  return [d.name+' · '+clock(s),raceLine(s),s.story?d.scene:line(d,s.at),roll(s)+'\n'+cups(s)+' · serve '+d.min+' to finish',
    s.story?'The choice sticks only if you finish this journey.':'One optional stove action, then move. Walk +2 steam, gallop −'+s.price+'. Automatic service gives 1 steam and the rider’s help. Stop at gates, skip holes or lose a guard or frame. Lay-by +2 steam and 1 frame. House pays tips.'].filter(Boolean).join('\n\n')
}
export function coachActions(c,add){
  const f=c.f
  if(f.bus)return run(c,add)
  const board=option(add,'Three seats')
  for(const k of f.team)board('off'+k,'Remove '+face(k),order(k),()=>{f.team.splice(f.team.indexOf(k),1);c.log(face(k)+' steps down.')})
  if(f.team.length<3){
    const pool=ids.filter(k=>familiar(c,k))
    if(c.done('ball:hand'))pool.push('lolo')
    if(c.done('ball:open'))pool.push('vey')
    if(c.done('ball:plate'))pool.push('dott')
    ;['bram','cress','bess'].forEach((k,i)=>{if(c.done('ball:honours'+i))pool.push(k)})
    for(const k of pool)if(!f.team.includes(k))board('seat'+k,'Seat '+face(k),order(k)+' · '+roster[k][2],()=>{
      f.team.push(k);c.log(face(k)+' takes the seat. '+order(k)+'. '+roster[k][2]+'.')
    },{group:ids.includes(k)?'Regulars':'Nine Shutters'})
  }else{
    const choose=option(add,'Departures')
    if(f.trips)board('race',f.cabinet?'Return to regular roads':'Enter the sign races',f.cabinet?'Leave the race office.':'Stake two coins to chase another public house. Three wins open the Last House.',()=>{
      f.cabinet=!f.cabinet;c.log(f.cabinet?'The rival starts with the painted fox. Land on the same mile to swap it. Serve your riders and finish with the sign before or alongside them. You can also free the fox for a favour.':'Nettle folds the racing sheet and slips it into her apron.')
    })
    if(f.cabinet){
      if(!f.team.some(i=>away(c,i)))raceMenu(c,add,begin)
      return
    }
    roads.forEach((d,k)=>{
      if(k&&!f.trips)return
      if(k===5&&storyWon(f)<2||k===6&&!c.done('ball:hand')&&!c.state.bag.ballTicket)return
      const absent=d.pair&&!d.pair.some(id=>f.team.includes(id))
      const reward=story(f,k)?' · '+d.choices[story(f,k)-1][0]:''
      choose('road'+k,d.name+reward,d.length+' miles · '+d.beats+' base beats · serve '+d.min+'. '+line(d),()=>begin(c,k),
        {hours:3,disabled:absent?'Seat '+d.pair.map(face).join(' or '):f.team.some(i=>away(c,i))?'A rider is away':''})
    })
    if(f.trips)choose('road7','The rolling road','A fresh route each time. Serve all three. Bonus for beats left.',()=>begin(c,7),{hours:3,disabled:f.team.some(i=>away(c,i))?'A rider is away':''})
  }
}
export function coachRest(c,add){
  if(!c.done('inn:wheels')||!c.wears('innSign')||c.f.bedDay===c.day)return
  if(story(c.f,5)===1)add('tablecloth','Spread the travelling kitchen',{group:'Essentials',hours:1,hint:'Once a day, make two loaves.'},()=>{c.f.bedDay=c.day;c.give('bread',2);c.log('A little fire burns without scorching the cloth. You lift the loaves off it with the corners.')})
  else if(c.hp<c.maxHp)add('coachBed','Lie down in the passing coach',{group:'Essentials',hours:2,hint:'Once a day, heal fully.'},()=>{c.f.bedDay=c.day;c.heal(c.maxHp);c.log('You lie down to the clop of feet. When you wake, the coach is just turning back into the same street.')})
}
