// A visit belongs to one identifiable animal. The population behind it can
// change at midnight. Capturing, marking or photographing never re-rolls it.
import {animals,local,all,lands,habitats,niche,stage,outsider,level,forms,clocks,senses,defences,active,rng,clip,size} from './life.mjs'
import {weather} from '../weather/climate.mjs'
import {intention,projected,expect,counter,together} from './motion.mjs'
import {earNote,playOnTrail} from './ear.mjs'

const notes={
  v:['A movement in the open. Two bright points turn towards the clearing.','The eyes settle on something just over your shoulder.'],
  s:['A little intake of breath. An old scent mark has been touched up with fresh oil.','The nose comes up and turns slowly into the wind.'],
  h:['Two sounds very close together, then a long listening silence.','It has begun to listen between the beats of your breathing.'],
  q:['The surface trembles. One fallen stem has moved across another.','The animal has stopped in the middle of a step to feel the ground.']
}
const reactions={
  b:'An explosion of movement, then the grass running in waves a long way off.',
  c:'You can still see the shape you were looking at. You wait. After a time you realise you are watching a shadow.',
  l:'You follow a little flash of bright colour until it disappears behind a stone. When you look back the other way the place is empty.',
  r:'The animal closes up with a noise like a purse being snapped shut. There is a long wait before anything dares move in the clearing.',
  w:'The call goes from one end of the clearing to the other. In less than a breath every living thing has turned to look at you.',
  j:'It starts with one voice. Then the air fills with them. You go back by the shortest way with both arms over your ears.',
  f:'A short hard rush straight at you. You jump. The whole length of the body passes under your feet and vanishes into cover.'
}
const acts=['feeding','tending young','working a boundary','washing','at rest','in flight','hunting','escaping a hunter','displaying','building']
const pose=[
  'A quick mouthful, a long look round, then back to the same bite.',
  'A much smaller head comes up behind it. For a moment there are two identical profiles, one the size of a thumbprint.',
  'It pauses where a trail crosses its own and lays a dark mark on the ground.',
  'A sudden flick sends a fine shower of water up into the light. Each bead is gone before you can count to two.',
  'The ribs lift very gently. A small thing on the ground next to it lifts and falls in time.',
  'For one instant all the weight is off the ground.',
  'Long pause. Sudden contraction. You blink in time to see the end of a tail.',
  'The shadow goes over the ground the wrong way. There is a little race for the nearest cover.',
  'The dull colours of the back fold out of sight. You can see only the bright hidden surface underneath.',
  'Out comes a little grain of earth. Then a second, deposited precisely on top of the first.'
]
const speed=[1,1,1,2,0,3,3,3,1,1]
const markings=['a white nick at the left eye','a patch of bare skin at the neck','a dark saddle on the back','a fleck of red on the right side','a broken stripe across the forehead','a double spot at the tail','a little crescent scar']
export const markOf=a=>markings[a.serial%markings.length]
export const ledger=(f,id)=>f.book[id]||{}
export const number=(f,field)=>Object.values(f.book).filter(r=>r[field]).length
const few=(n,m)=>Math.max(0,Math.min(n,m))
const factor=(c,key)=>Math.floor(c.trait(key))
const vision=c=>few(factor(c,'sight')+Number(c.rank('wild')>=4),2)
const surface=(f,a)=>f.land[a.home]
const stock=(f,a)=>surface(f,a).pop[a.i]
export const present=(c,a)=>{
  const l=c.f.land[c.f.range]
  return stock(c.f,a)>0&&(a.home===c.f.range||outsider(c,c.f.range)?.id===a.id)&&!!l
}
const detail=(f,a)=>a.name+' · '+a.guild+' · '+clocks[a.clock]+'. '+senses[a.sense]+' · '+defences[a.defence]+'.'
const status=(f,a)=>{
  const o=ledger(f,a.id)
  return [o.study?'study':'',o.draw?'drawing '+o.draw:'',o.plate?'photo '+o.plate:'',o.tag?'marked':'',o.family?'family observed':''].filter(Boolean).join(' / ')||'no records'
}
function lifeStory(f,a){
  const b=ledger(f,a.id)
  const signs=acts.filter((_,i)=>b.acts&(1<<i))
  const colours=forms.filter((_,i)=>b.forms&(1<<i))
  const ties=Object.keys(f.relations).filter(k=>k.split('.').includes(a.id)).map(k=>{
    const id=k.split('.').find(x=>x!==a.id)
    return animals[id].name+' ('+f.relations[k]+')'
  })
  return [b.sold?b.sold:'',b.tag?b.name+' · marked on day '+b.first+'. '+(b.away?'With the keepers. ':'')+(b.notes||[]).join(' '):'',signs.length?'Observed · '+signs.join(', ')+'. Forms · '+colours.join(', ')+'.':'',ties.length?'Seen together · '+ties.join(', ')+'.':''].filter(Boolean).join('\n')
}
export function fieldScene(c){
  const f=c.f,k=f.range,l=f.land[k],a=animals[f.target],w=weather(c,k)
  if(f.track)return trackScene(c,a)+earNote(c,a)
  if(a){
    const book=ledger(f,a.id),p=stock(f,a),where=surface(f,a)
    const diet=a.prey.map(i=>local[a.home][i].name).join(', ')||a.food
    return [detail(f,a),'Stock '+p+'/9 · '+forms[where.form[a.i]]+' · '+(a.home===k?'habitat fit '+niche(a,l)+'/6':'visiting from '+habitats[a.home][0])+'. Diet · '+diet+'.',
      status(f,a)+'. '+(book.study?a.note:'Study it up close to learn its habits.'),lifeStory(f,a),
      !p?'Look for recovery in the habitat ledger. A refuge or a corridor can bring animals back.':active(a,c.hour)?'Active now.':'Off its usual hours. Tracks will be older but a sleeping animal is easier to draw.'
    ].filter(Boolean).join('\n\n')
  }
  return habitats[k][0]+' · '+w.kind+' '+w.temp+'° · wind '+w.direction+w.wind+'. '+stage(l)+' · '+level(l)+'/16 local species.\n\n'+habitats[k][3]+'\n\n'+l.last
}
const visible=(c,a)=>a.name+' · '+stock(c.f,a)+'/9'+(active(a,c.hour)?' · active':'')
export function field(c,add){
  const f=c.f,k=f.range,a=animals[f.target]
  if(f.track)return tracking(c,add,a)
  if(!a){
    const page=f.leaf
    for(let j=0;j<4;j++)if(page!==j)add('leaf'+j,['Small lives','Ground and water','Hunters and neighbours','Large and travelling'][j],{group:'Search elsewhere',hours:0,hint:local[k].slice(j*4,j*4+4).map(q=>q.name).join(', ')},()=>{
      f.leaf=j;c.log('You turn to plates '+(j*4+1)+'–'+(j*4+4)+' of the local list.')
    })
    for(const who of [...local[k].slice(page*4,page*4+4),outsider(c,k)].filter(Boolean)){
      add('find'+who.id,visible(c,who),{group:who.home===k?'Local list':'Travelling through',hint:status(f,who),hours:0},()=>{
        f.target=who.id;c.log(detail(f,who))
      })
    }
    if(f.tags[k]&&!f.book[f.tags[k]].away)add('marked','Look for '+f.book[f.tags[k]].name,{group:'Records',hours:0},()=>{
      f.target=f.tags[k];c.log('You recognise the bend in the trail.')
    })
    return
  }
  add('list','Back to the local list',{hours:0,group:'Field book'},()=>{f.target='';c.log('You reset your bearings on the nearest landmark.')})
  if(!present(c,a)){
    if(!stock(f,a)&&a.home===k){
      const lock=f.land[k].care||c.rank('wild')>=3||f.land[k].refuge
      add('restore','Arrange a release from the reserve',{group:'Reintroduction',hours:4,cost:{coin:4},disabled:lock?'':'Care 1, a refuge or wild 3 needed.',hint:'Return two family groups to this habitat.'},()=>{
        f.land[k].pop[a.i]=2;c.log('Two wicker carriers in the cart. The first door comes open. You put an old blanket over your head to give them a few minutes free of you.')
        c.xp('heart',2);c.mark('return','Restored a lost population')
      })
    }
    return
  }
  const record=ledger(f,a.id),named=record.tag&&!record.away
  const cooldown=(f.spooked[a.id]||0)-c.hour
  function trail(id,label,marked){
    const range=Math.max(2,5-vision(c)-Number(marked)-Number(!!f.land[k].works.hide)+Number(!active(a,c.hour)))
    add(id,label,{group:'Tracking',hours:1+Math.max(0,cooldown),hint:(cooldown>0?'Wait '+cooldown+'h for the trail to settle. ':'')+'Start at range '+range+'. Study or draw from '+far(c)+' or closer.'},()=>{
      const x=surface(f,a),form=x.form[a.i]
      f.track={range,alert:0,turn:0,form,cover:!!f.land[k].works.hide,wind:false,marked}
      c.log(notes[a.sense][0]+' '+(marked?'You recognise '+record.name+' by the fleck of paint.':'You have the trail.'))
    })
  }
  trail('follow',named?'Follow '+record.name:'Follow the sign',!!named)
  if(named&&stock(f,a)>2)trail('other','Follow an unmarked '+a.name,false)
  if(!active(a,c.hour)){
    let n=1
    while(n<24&&!active(a,c.hour+n))n++
    add('hours','Wait for its active hours',{group:'Tracking',scheduled:true,hours:n,hint:'Time passes everywhere. Weather and abundance may change.'},()=>{
      c.log('You doze with your chin on your knees. Something close by goes on eating.')
    })
  }
}
const ceiling=(c,a)=>5+Number(c.f.track.form===2)-Number(c.f.track.form===1)+Number(!!c.f.land[c.f.range].refuge)
const far=c=>2+Number(vision(c)===2)
function behaviour(c,a){
  const f=c.f,t=f.track,l=surface(f,a),w=weather(c,f.range),mood=rng(c.state.seed,a.serial*509+c.hour*3+t.turn,12)
  if(t.alert>=ceiling(c,a)-1)return 5
  if(!active(a,c.hour))return 4
  if(w.storm&&t.form!==3)return 4
  const focus=intention(c,a)
  if(focus)return focus.act[3]
  if(mood===1||mood===2){
    if(a.prey.some(i=>l.pop[i]))return 6
    if(local[a.home].some(b=>b.prey.includes(a.i)&&l.pop[b.i]))return 7
  }
  if(w.season==='spring'&&mood<5||t.form===2&&mood===5)return 1
  if(mood===6||a.i===14&&mood<4)return 9
  if(mood===8||mood===9&&w.season==='autumn')return 8
  if(w.wet||mood===3)return 3
  return mood===10?2:0
}
function light(c,a){
  const t=c.f.track,w=weather(c,c.f.range)
  const night=c.time<6||c.time>=19||c.f.range==='under'
  return clip((night?1:5)+Number(w.snow)+Number(t.form===4)-Number(w.fog||w.rain)-Number(c.f.land[c.f.range].cover>=7),7)
}
const lens=['Near','Middle','Far']
const settings=['Long','Quick','Instant']
function plate(c,a){
  const f=c.f,t=f.track,b=f.camera,m=behaviour(c,a)
  const lightIn=light(c,a)+b.lamp*3-b.speed*2
  const blur=Math.max(0,speed[m]-b.speed-Number(c.trait('focus')>=2))
  const miss=Math.abs(b.lens-Math.floor(Math.min(5,t.range)/2))
  const quality=clip(6-Math.abs(lightIn-3)-blur*2-miss*2+Number(c.rank('craft')>=3||c.job==='glass')+Number(t.range===0),6)
  return {quality,lightIn,blur,miss,m}
}
function trackScene(c,a){
  const f=c.f,t=f.track,w=weather(c,f.range),p=plate(c,a),b=f.camera
  const bits=[a.name+(t.marked?' · '+f.book[a.id].name:'')+' · '+forms[t.form]+' · '+acts[p.m]+'. '+senses[a.sense]+' · '+defences[a.defence]+'.',
    'Range '+t.range+' · alarm '+t.alert+'/'+ceiling(c,a)+' · watch '+(t.turn+1)+'/14. '+w.kind+' · wind '+w.direction+w.wind+'. '+(t.wind?'Downwind. ':'')+(t.cover?'Hidden. ':'')+(t.alert>=3?notes[a.sense][1]:'')]
  if(expect(c,a))bits.push(expect(c,a))
  if(!present(c,a))bits.push('The trail has gone cold. Try the local list again.')
  else if(f.frame){
    bits.push(settings[b.speed]+' · '+lens[b.lens]+' · '+(b.lamp?'lamp lit':'ambient')+'. Aim at exposure 3. Now '+p.lightIn+' · blur '+p.blur+' · focus error '+p.miss+'. Projected photo '+p.quality+'/6. Each faster step cuts light by 2. Lamp adds 3.')
  }else bits.push('At range '+far(c)+' study or draw. Alarm at the limit ends the meeting. Hiding or circling can lower alarm. '+status(f,a)+'.')
  return bits.join('\n\n')
}
function release(f){f.track=null;f.frame=false}
function remember(c,a,key,n,act){
  const f=c.f,t=f.track,id=a.id,b=f.book[id]??={}
  const before=b[key]||0
  b[key]=Math.max(before,n)
  b.forms=(b.forms||0)|(1<<t.form);b.acts=(b.acts||0)|(1<<act)
  if(key==='plate'&&n>=before){b.motion=acts[act];b.light=weather(c,f.range).kind;b.form=t.form}
  if(!before)c.xp(key==='study'?'lore':key==='tag'?'wild':'craft',2)
  if(size(f.book)===1&&c.mark('first','Made a first wildlife record'))c.give('wildsPaper',2)
  if(key==='study'&&!before){
    const total=number(f,'study')
    if(total===8){c.mark('naturalist','Studied eight species at close quarters');c.give('wildsHat')}
    if(total===64){c.mark('quarter','Bound the first sixty-four field notes');c.give('wildsFine')}
    if(total===all.length){c.mark('atlas','Described the living habits of all 256 animals');c.give('wildsAtlas')}
  }
  if(key==='plate'&&n===6&&c.mark('portrait','Made a six-point portrait from life'))c.give('wildsPlate',3)
  if(local[a.home].every(q=>f.book[q.id]?.study)&&c.mark('list'+a.home,'Completed the field notes of '+habitats[a.home][0])){
    f.land[a.home].care=clip(f.land[a.home].care+1,5)
    c.log('The last page goes into the local volume. You can now tell the council what lives here. One care.')
  }
}
function beat(c,a,newRange,alert,why,extra={},move=''){
  const f=c.f,t=f.track
  const outcome=projected(c,a,newRange,alert,move,extra)
  Object.assign(t,{range:clip(outcome.range,7),alert:clip(outcome.alert),cover:false,turn:t.turn+1},extra)
  c.log(why+(outcome.notice?' '+outcome.notice:''))
  if(t.alert>=ceiling(c,a)){
    c.log(reactions[a.defence])
    if(a.defence==='f'||a.defence==='j'){
      c.hurt(a.defence==='f'?3:1)
      c.log('You scramble back with a few fresh cuts.')
    }
    f.spooked[a.id]=c.hour+4
    release(f)
  }else if(t.turn>=14){
    c.log('After a long watch the trail doubles back into the cover. Your good records are safe in the field book.')
    release(f)
  }
}
function exposureHint(c,a,noise){
  const t=c.f.track,next=projected(c,a,t.range,t.alert+noise,'')
  return 'After their move · range '+next.range+', alarm '+next.alert+'. '+(next.alert>=ceiling(c,a)?'They react!':'')
}
function film(c,add,a){
  const f=c.f,b=f.camera,t=f.track,p=plate(c,a)
  const set=(id,key,value,title,desc)=>add(id,title,{hours:0,hint:desc,group:'Camera'},()=>{
    b[key]=value;c.log('A little click under the black cloth. '+title+'.')
  })
  for(const [i,n] of settings.entries())if(i!==b.speed)set('speed'+i,'speed',i,n+' exposure','Light −'+(i*2)+', stops motion '+i+'.')
  for(const [i,n] of lens.entries())if(i!==b.lens)set('lens'+i,'lens',i,n+' focus','Range '+(i*2)+'–'+(i*2+1)+'.')
  set('lamp','lamp',1-b.lamp,b.lamp?'Shade the lamp':'Light the lamp','Adds 3 light and 2 alarm to a photograph.')
  add('photo','Expose plate · '+p.quality+'/6',{group:'Camera',cost:{wildsPlate:1},disabled:p.quality?'':'Adjust the image first.',hint:'Record '+acts[p.m]+'. '+exposureHint(c,a,1+2*b.lamp)},()=>{
    remember(c,a,'plate',p.quality,p.m);f.frame=false
    beat(c,a,t.range,t.alert+1+b.lamp*2,'In the bath the negative comes up pale first where you thought it would be dark. '+pose[p.m]+' '+p.quality+'/6.')
  })
  add('fold','Fold the camera',{group:'Camera',hours:0},()=>{f.frame=false;c.log('The bellows settle into the box.')})
}
const caution=(c,a)=>{
  const f=c.f,t=f.track,w=weather(c,f.range)
  return (a.sense==='h'?Number(w.wind<3):a.sense==='s'?Number(!t.wind):a.sense==='v'?Number(!w.fog&&light(c,a)>=3):Number(w.wet))
}
function tracking(c,add,a){
  const f=c.f,t=f.track,r=t.range,y=t.alert
  add('leave','Break off the trail',{group:'Field book',hours:0},()=>{
    release(f);c.log('You take the long way round to give the place time to settle.')
  })
  if(!present(c,a))return
  if(f.frame)return film(c,add,a)
  playOnTrail(c,add,a,beat)
  if(t.listening)return
  const bonus=Number(c.trait('stealth')>=1)+Number(c.rank('wild')>=3)
  const d=caution(c,a)
  const move=(id,title,step,noise,text,extra={},opts={})=>{
    const base=Math.max(0,y+noise),dist=Math.max(0,r-step)
    const {range:end,alert}=projected(c,a,dist,base,id,extra)
    add(id,title,{group:'On the trail',hint:'Range '+end+' · alarm '+alert+'. '+(alert>=ceiling(c,a)?'They react!':extra.cover?'Conceals your next step.':''),...opts},()=>{
      beat(c,a,dist,base,text,extra,id)
    })
  }
  if(r){
    move('creep','Creep one length',1,t.cover?0:Math.max(0,1+d-bonus),'You move only when the head turns away.')
    move('rush','Close three lengths',3,Math.max(1,4+d-Number(t.cover)*2-bonus),'The last step comes down on a stick. It snaps like a shot.')
    if(!t.wind)move('down','Circle downwind',1,a.sense==='s'?-1:1,'You make a wide loop and come up with the wind in your face.',{wind:true})
    if(!t.lured){
      const food=a.food==='leaf'||a.food==='pollen'?'herb':a.food==='live'||a.food==='carrion'?'fish':'bread'
      const decoy=c.wears('wildsDecoy')||a.i===15&&c.trait('speech')>=2
      move('bait',decoy?'Work the decoy':'Lay a little bait',2,0,'The animal stops twice on the way. Each time you hold your breath until its nose goes down.',{lured:true},{cost:decoy?{}:{[food]:1}})
    }
  }
  if(y||!t.cover)move('hide','Wait under cover',0,-3,'A long interval, measured in the sound of little things chewing.',{cover:true})
  move('watch','Watch for a different pose',0,-1,pose[behaviour(c,a)])
  counter(c,add,a,beat)
  together(c,add,a,release)
  const close=r<=far(c),m=behaviour(c,a),b=ledger(f,a.id)
  if(close){
    if(!b.study||!(b.forms&(1<<t.form))||!(b.acts&(1<<m))){
      add('study','Study '+acts[m],{group:'Record',hint:'No alarm. Learn the species and this behaviour.'},()=>{
        remember(c,a,'study',1,m)
        beat(c,a,r,Math.max(0,y-1),a.note+' '+pose[m],{cover:true})
      })
    }
    const q=clip(4-r+Number(!!b.study)+Number(c.rank('lore')>=2)+Number(c.trait('focus')>=1||c.job==='folio')+Number(m===4)-Number(speed[m]===3),6)
    add('draw','Draw from life · '+Math.max(1,q)+'/6',{group:'Record',hint:exposureHint(c,a,1)+' Closer is better. Notes and stillness help.'},()=>{
      remember(c,a,'draw',Math.max(1,q),m)
      beat(c,a,r,y+1,'You lay in the line of the spine first, then go back for '+markOf(a)+'. '+Math.max(1,q)+'/6. '+pose[m])
    })
  }
  if(c.has('wildsCamera')&&r<=5)add('frame','Frame a photograph',{group:'Record',hours:0,hint:'Choose exposure and focus without advancing time.'},()=>{
    f.frame=true;c.log('You take the little cap off the ground glass.')
  })
  if(r<=1&&b.study)handling(c,add,a,m)
}
function handling(c,add,a,m){
  const f=c.f,l=surface(f,a),b=ledger(f,a.id),t=f.track
  if(!b.tag)add('tag','Mark and release',{group:'Field work',input:{label:'Field name',initial:a.name,limit:28},hint:'Shortens future searches. Your last mark in a district can be found from the local list.'},(answer)=>{
    remember(c,a,'tag',1,m);f.tags[a.home]=a.id;b.name=answer||a.name
    b.first=c.day;b.last=c.day;b.population=l.pop[a.i];b.lastSeason=weather(c,a.home).season;b.notes=[]
    c.log('A dot of bright case paint where it will hardly show. '+b.name+' goes back exactly where you found it. Next time you will know the trail.')
    release(f)
  })
  else if(t.marked&&(b.last||0)<c.day)add('sight','Report '+b.name+' again',{group:'Field work',hint:'Compare numbers and behaviour without taking a catch. A report in a new season can establish a family.'},()=>{
    const p=l.pop[a.i],s=weather(c,a.home).season,young=m===1||s!==b.lastSeason&&p>=3
    let text=p>b.population?'A long line of prints from the same kind of animal. There were fewer of them the last time.':p<b.population?'You can walk the whole trail now before you cross a second trail.':'The same little turn just before the last patch of cover. You could almost do it with your eyes shut.'
    if(young){
      text='There is a youngster at the edge of your view. Every time '+b.name+' moves, the smaller animal stops, watches and tries the movement on a smaller scale.'
      b.family=true
      if(c.mark('generation','Recognised the young of a marked animal'))c.give('wildsPlate',4)
    }
    const record='Day '+c.day+' · '+acts[m]+' · stock '+p+(young?' · with young':'')+'.'
    b.notes=[record,...(b.notes||[])].slice(0,3);b.last=c.day;b.population=p;b.lastSeason=s
    remember(c,a,'study',1,m)
    c.log(text+' '+record)
    c.xp('lore',2);release(f)
  })
  if(!b.shed)add('shed','Collect a trace',{group:'Field work',hint:'Gain '+c.item(a.drop).name+' and a museum specimen. '+exposureHint(c,a,1)},()=>{
    remember(c,a,'shed',1,m);c.give(a.drop)
    beat(c,a,t.range,t.alert+1,'You wrap what was left at the edge of the trail in a little square of paper and write the place on the fold.')
  })
  if(a.home!==f.range)return
  const protectedNow=l.refuge?'Inside a refuge.':''
  if(!f.carrier&&f.parkOpen){
    const calm=c.rank('heart')+c.trait('speech')>=3||t.alert<=1
    add('catch','Bring a pair to the park',{group:'Field work',disabled:protectedNow||(!calm?'Wait for alarm 1 or lower.':stock(f,a)<3?'Need at least 3 stock.':''),
      hint:'Lose two wild stock. '+(t.marked?b.name+' will travel with a mate. ':'')+'Rehouse or release before collecting more.'},()=>{
      l.pop[a.i]-=2;f.carrier={id:a.id,form:t.form,n:2}
      if(t.marked){b.away=true;f.carrier.named=b.name}
      c.log('The keeper kneels by the small travelling crate with a screen of branches until the breathing inside slows. Bring the pair to the park in Hartwood.')
      release(f)
    })
  }
  const money=2+a.size+(stock(f,a)<=3?3:0)
  const mother=t.marked&&a.id==='fen11'&&!f.orphaned&&['river','search','choice','time'].includes(f.story.mother)
  add('trap',t.marked?'Sell '+b.name+' to the dealers':'Sell a catch to the dealers',{group:'Field work',disabled:protectedNow,hint:(mother?'Arlet’s otters will lose their mother. ':t.marked?'Permanently ends this marked animal’s record. ':'')+money+' coin and '+c.item(a.drop).name+'. Lose up to 2 stock. Raise pressure. Can cause local extinction.'},()=>{
    l.hunt=clip(l.hunt+2,5);l.pop[a.i]=clip(l.pop[a.i]-2)
    f.sales++;c.give('coin',money);c.give(a.drop)
    c.log('The buyer turns the animal over twice and offers '+money+' coin. There is a soft wet sound from inside the bag. You find a second trace in the jaws of the trap.')
    if(t.marked){
      b.sold=b.name+' · marked day '+b.first+', sold day '+c.day+'.'
      if(mother){
        f.orphaned=b.name
        if(f.story.mother==='time')f.story.mother='choice'
        c.log('You remember the little prints beside hers on the sill. Arlet will need help raising the young.')
      }
      delete b.tag
      if(f.tags[a.home]===a.id)delete f.tags[a.home]
      c.log('The man with the scales scrapes off the spot of paint with his thumbnail. You write a final line in the book. '+b.sold)
    }
    if(!l.pop[a.i]){c.log('You come back to check the trail in the morning. No second set of tracks.');f.lost++}
    release(f)
  })
}
