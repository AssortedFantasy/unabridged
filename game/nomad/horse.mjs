import {join,law,custom,signed} from './camp.mjs'
import {name} from './land.mjs'
const given=['Acorn','Little Tin','Bitter Pear','Dock','Matchbox','Little King','Rattle','Vinegar','Sunday','Hearth Ash','Black Tip','The General','Madder','Sandlark','Birdcatcher','Little Axe','Chestnut Soup','Smoke','Parchment','Red Knee','Lad','Rumour','Oar','Carp']
const coats=['blue roan','sorrel','sooty bay','silver dun','spotted black','buttermilk']
const traits=['pace','turn','lung']
const fathers=[
  ['Hush','the quiet stud at the ford',[1,3,2],'He turns to look at his own track the way a dog turns to catch its tail.'],
  ['Red Road','the courier on the ridge',[3,2,1],'A blue line is tattooed round his hock for every year he carried the post.'],
  ['Barrel','the heavy hunter of the plains',[2,1,3],'People come out from the city expecting to see a monster and find a fat little chestnut with a pink nose.'],
  ['Gone Again','the yellow stallion of the horse kingdoms',[3,3,3],'Half the space behind him is full of foals the same colour as he is.']
]
const blood=h=>join(traits.map((t,i)=>t+' '+h.base[i]+'+'+h.lessons[i]))
export function newHorse(id,label,base,coat,story,wild=false){
  return {id,label,base,coat,story,age:0,lessons:[0,0,0],trust:wild?0:2,spook:0,wins:[],line:1}
}
export const first=()=>newHorse(0,'Pip',[2,2,2],0,'A bit of a mare with two white eyebrows. You have been sharing the same sunburn since you were eight.')
export const mount=f=>f.string[0]
const stat=(h,i)=>h.base[i]+h.lessons[i]
const wind=f=>5+stat(mount(f),2)+Number(law(f,1))*2+Number(!!f.flags.bow)
function retire(c,h,early=false){
  c.f.retired.push(h.label+(h.wins.length?' ('+h.wins.join(', ')+')':''))
  c.log(early?'Four saddle pegs, five bridles. '+h.label+' goes to the retired herd. The keeper hangs her bridle on a nail by the door.':'The bit hangs too low in '+h.label+'’s mouth these days. She goes out to the retired herd, following the sheep at her own speed.')
}
function addHorse(c,h){
  const f=c.f
  if(f.string.length>=4)retire(c,f.string.pop(),true)
  f.string.unshift(h)
}
const room=(f,foal)=>f.string.length>=4&&(!foal||f.string.every(h=>h.age<3))?' This will retire '+f.string.at(-1).label+' early.':''
export function changeHorses(c){
  const f=c.f
  for(const h of f.string){ h.age++; h.spook=0 }
  // A retiring mare can still foal. Free her peg before making room.
  const dam=mount(f)
  for(const h of f.string)if(h.age>=4)retire(c,h)
  f.string=f.string.filter(h=>h.age<4)
  if(f.sire>=0){
    const [father,,stats]=fathers[f.sire]
    const base=dam.base.map((n,i)=>Math.min(4,Math.max(1,(c.rand(2)?n:stats[i])+(c.rand(4)===0?1:0))))
    const id=++f.serial
    const foal=newHorse(id,given[(id-1)%given.length],base,c.rand(6),'By '+father+' out of '+dam.label+'. '+(dam.wins.length?'The old prizes hang above her stall.':'A white streak runs along the lash line.'))
    foal.line=dam.line+1; foal.trust=Math.min(4,Math.ceil(dam.trust/2))
    const best=dam.lessons.indexOf(Math.max(...dam.lessons))
    if(dam.lessons[best])foal.lessons[best]=1
    f.sire=-1
    c.log('When next you see the two together '+foal.label+' is almost as tall as '+dam.label+'. She has learned to steal your hat. She takes the lead rein now.')
    addHorse(c,foal)
    if(foal.line>=4&&!f.flags.line){
      f.flags.line=true; c.mark('stud','Rode the fourth mare of a line'); c.give('nomadStud')
      c.log('Four whorls cut into the end of a stick. The grooms will take your word on a horse anywhere on the steppe.')
    }
  }
  if(!f.string.length){
    const id=++f.serial
    addHorse(c,newHorse(id,given[(id-1)%given.length],[2,1,2],id%6,'A loan from the retired herd keeper. She leads on the left foot.'))
    c.log('The retired herd keeper sends you '+mount(f).label+', saddled and ready.')
  }
}
function record(h){
  return h.label+', '+coats[h.coat]+'. '+blood(h)+' · trust '+h.trust+'/5 · nerves '+h.spook+'/4. Retires in '+(4-h.age)+' crossings. '+h.story
}
export function horseText(f){
  const h=mount(f)
  return record(h)+'\n\n'+(f.sire>=0?'Expect a foal by '+fathers[f.sire][0]+'. Lead mare fixed until the next crossing. ':'')+
    'Each trait takes 3 lessons. At 4 nerves you must walk before training. Foals inherit one lesson in the strongest discipline. A new mare takes a vacant peg or retires the last of four on the string.'+
    (h.wins.length?'\nPrizes · '+h.wins.join(', '):'')
}
export function horses(c,add){
  const f=c.f,h=mount(f)
  const group='Schooling'
  add('walk','Walk the mare loose',{group,hours:2,disabled:h.trust===5&&!h.spook?'At ease':'',hint:'−3 nerves and +1 trust. Trust helps in the sun game and hunts.'},()=>{
    const first=h.trust===0
    h.spook=Math.max(0,h.spook-3); h.trust=Math.min(5,h.trust+1)
    c.log(first?'It takes more time for her to stop than for you to find her. After a while her chin comes over your shoulder and you feel how heavy her head is.':c.pick(['She steps into your tracks, and stops when you stop.','You get as far as the cook tent before she makes it clear what she thinks the walk is for.','She yawns so wide you can see the blue edges of her tongue.']))
  })
  if(h.trust<5)add('apple','Share the end of a loaf',{group,cost:{bread:1},hint:'+2 trust and settle all nerves.'},()=>{
    h.trust=Math.min(5,h.trust+2); h.spook=0; c.log('A wet velvet lip searches your palm for crumbs.')
  })
  for(let i=0;i<3;i++){
    const jump=h.base[i]===1?2:1
    add('train'+i,['Gallop the furlong','Weave between poles','Carry sacks uphill'][i],{group,hours:2,hint:'+1 '+traits[i]+', +'+jump+' nerves.',disabled:!h.trust?'Earn her trust first':h.spook>=4?'Walk her loose':h.lessons[i]>=3?'Fully trained':''},()=>{
      h.lessons[i]++; h.spook=Math.min(4,h.spook+jump)
      c.xp('wild')
      c.log([
        'She lengthens the stride. Someone on the far bank sees you coming and takes off a hat in time for you to see the pale ring beneath.',
        'Under your hands her weight gathers and shifts to the new shoulder. You can feel it with your eyes shut.',
        'Up the steep side, down by the winding path, up the steep side again. The sacks smell of oats.'
      ][i])
      if(h.lessons.every(n=>n===3)&&!h.master){
        h.master=true; c.xp('heart',2); c.mark('school','Trained a mare in all three disciplines')
        c.log('For the last pass you leave the bridle on the fence.')
      }
    })
  }
  if(f.sire<0){
    f.string.slice(1).forEach((other,i)=>add('lead'+i,'Saddle '+other.label,{group:'Remounts',hours:0,hint:record(other)},()=>{
      f.string.splice(i+1,1); f.string.unshift(other); c.log('You change the pad to fit the new back.')
    }))
    if(h.trust>=2)fathers.forEach(([sire,desc,stats,text],i)=>{
      if(i===3&&!c.done('road:bride')&&!f.flags.wild)return
      add('sire'+i,'Pair with '+sire,{group:'Stud book',hours:2,disabled:f.milk<1?'Bring 1 milk':'',hint:'1 milk for '+desc+'. Pace, turn, lung · '+stats.join(', ')+'. Foal leads next crossing.'+room(f,true)},()=>{
        f.sire=i; f.milk--; c.log(text)
      })
    })
  }
}
const courseNames=['reed flat','short turn','red hill','clear mile','steep turn','last straight']
const games=['race','sun','hunt','roundup']
const labels=['Race the Six Posts','Play for the sun','Hunt a sand stag','Cut out a wild filly']
const hints=[
  'Six stages. Beat the course mark to earn coins. Pace on the straight, turn at corners, lung uphill.',
  'Carry a gilded ball across the opposing goal in five plays. Choose a line against the other rider.',
  'Approach against the wind and loose once. Bring back meat and a hide or mark the stag for the wardens.',
  'Guide a wild filly through three gates of brush. A successful catch puts her on the saddle string.'
]
export const gameText=(f,c)=>record(mount(f))+'\n\n'+(wind(f)+Math.min(2,c.trait('speed')))+' wind for each contest. Prize money once per game per crossing. A horse may enter every game.'
export function contests(c,add){
  const f=c.f,h=mount(f)
  games.forEach((k,i)=>{
    add('enter'+i,labels[i],{group:'The riding ground',hint:hints[i]+(k==='roundup'?room(f,false):''),disabled:!h.trust?'Walk the mare first':k==='roundup'&&f.sire>=0?'Expecting a foal':k==='roundup'&&f.sport.includes(k)?'Filly already caught':''},()=>{
      f.page='play'
      f.play={k,step:0,wind:wind(f)+Math.min(2,c.trait('speed')),score:0,rival:c.rand(3),heat:0,dist:9,sign:c.rand(3),goals:0,focus:0,alert:0}
      if(k==='race'){
        f.play.mark=18+Math.min(6,f.races)+Number(f.at===1)*2
        c.log('The post riders have hung their coats on the turning stakes. A small boy holds the end of a very long red thread between his teeth.')
      }
      if(k==='sun'){
        f.play.mark=[12,18,21,23][Math.min(f.suns,3)]
        c.log(f.suns?'There are children playing you on the field. One has tied two white rags to her mare’s ears. Every time she makes a turn another rider is waiting for her. The old man waves you on. They have moved the door back to '+f.play.mark+' lengths.':'Three dozen riders fill a strip of ground between two door frames. An old man tosses up the ball, yellow as a second sun.')
      }
      if(k==='hunt')c.log('Out of the grass ahead a rack of antlers rises like two hands outspread. The stag is looking away.')
      if(k==='roundup')c.log('You and the others fan out across the plain. A young mare breaks out, trying for the creek. You have three chances to turn her in.')
    })
  })
}
function finish(c,success,text){
  const f=c.f,h=mount(f),k=f.play.k
  const first=!f.sport.includes(k)
  if(success){
    const badge=['Six Posts','sun','stag','roundup'][games.indexOf(k)]
    if(!h.wins.includes(badge))h.wins.push(badge)
    if(h.wins.length===4&&!f.flags.four){
      f.flags.four=true; c.mark('four','Won all four mounted trials with one mare'); c.give('nomadSun')
      c.log('A harness of little gold discs, one for each test. Other riders begin to call the sound of them the hour of losing.')
    }
    if(first){
      f.sport.push(k); c.xp(k==='hunt'?'blade':k==='sun'?'guile':'wild',2)
      if(k==='race'||k==='sun'){ c.give('coin',7); text+=' Seven coins in the purse.' }
      if(k==='race')f.races++
      if(k==='sun'&&++f.suns===4){
        c.mark('longsun','Carried the sun through the long gate')
        c.log('The child on the mare with the white ears hands you a little bronze sun from the bridle. There is a new rule. When your household plays, the children will walk the mares loose for you.')
      }
      if(k==='roundup'){
        const id=++f.serial
        const wild=newHorse(id,given[(id-1)%given.length],traits.map((_,i)=>1+c.rand(3)+Number(i===f.at%3)),c.rand(6),'Born at '+name(f.at)+'. Still jumps at the rustle of a coat.',true)
        addHorse(c,wild); text+=' The children name her '+wild.label+'. Walk her before riding.'
      }
    }
    if(k==='race')c.mark('race','Broke the mark at the Six Posts')
    if(k==='sun'){
      c.mark('sun','Carried the sun across the line')
      if(f.suns>=4)for(const mare of f.string)mare.spook=0
    }
  }
  f.play=null; f.page='games'; c.log(text)
}
const plans=[
  {label:'Save breath',spend:0},
  {label:'Ride the line',spend:1},
  {label:'Break away',spend:3}
]
const layout=[0,1,2,0,1,0]
function gains(f){
  const p=f.play, terrain=layout[p.step], n=stat(mount(f),terrain)
  return [1,Math.max(1,n-p.heat),Math.max(1,n+3-p.heat)]
}
const sides=['near','middle','far']
const tells=['Their champion shades the near side.','The centre is packed.','The far gate has two riders on it.']
const windWords=['from the stag','across the trail','toward the stag']
const huntSkill=c=>Math.min(3,Math.floor((c.rank('wild')+c.rank('blade'))/2))
const aim=c=>{
  const p=c.f.play
  return 4+huntSkill(c)+p.focus+Math.floor(mount(c.f).trust/2)-p.dist-p.sign
}
function edge(f,i){
  const p=f.play,h=mount(f)
  const open=(p.rival+1)%3
  if(p.k==='roundup'){
    return [stat(h,1)+2,stat(h,0)+2,h.trust][i]+Number(law(f,2))+(p.rival===i?2:0)
  }
  const ride=[stat(h,1),stat(h,0),h.trust][i]
  const cover=p.cover===i?4:0
  return Math.max(-2,ride+(p.rival===i?-5:open===i?1:0)-1-cover+(p.returnTo===i?2:0))
}
export function playing(c){
  const f=c.f,p=f.play
  const lead=mount(f).label+' · '+p.wind+' wind. '
  if(p.k==='race')return lead+'Post '+(p.step+1)+'/6, '+courseNames[p.step]+' ('+traits[layout[p.step]]+'). '+p.score+'/'+p.mark+' points. '+p.heat+' heat subtracts from the next effort. A break adds 2 heat, any other play cools by 1.'
  if(p.k==='sun')return lead+'Play '+(p.step+1)+'/5 · '+p.score+'/'+p.mark+' lengths. '+tells[p.rival]+
    (p.cover!=null?' A second rider tracks your last line ('+sides[p.cover]+', −4).':f.suns?' Repeat a line and a second rider will block you.':'')+
    (p.returnTo!=null?' Return pass on the '+sides[p.returnTo]+' line (+2).':'')+
    (f.suns>=4?' A win settles all your mares.':'')
  if(p.k==='roundup')return lead+'Turn '+(p.step+1)+'/3 · '+p.score+'/2 gates won. '+['She swerves toward you.','She stretches out along the creek.','She calls for her dam.'][p.rival]+' Match 6 to win a gate.'
  return lead+'Stag '+p.dist+' lengths away. Wind '+windWords[p.sign]+'. Alarm '+p.alert+'/5 · focus '+p.focus+'/4. '+(aim(c)>=0?'Clean shot.':'Need '+(-aim(c))+' more aim.')+' Mark him from 2 lengths or less.'
}
function race(c,add){
  const f=c.f,p=f.play,points=gains(f)
  plans.forEach(({label,spend},i)=>add('pace'+i,label+' · +'+points[i],{hours:0,hint:spend+' wind.'+(i===2?' Add 2 heat.':' Cool by 1.'),disabled:spend>p.wind?'Short of wind':''},()=>{
    p.wind-=spend; p.score+=points[i]; p.step++
    p.heat=Math.max(0,p.heat+(i===2?2:-1))
    c.log(['You give her the rein. Her breathing settles under you.','You hold a knee to the saddle and watch the red thread.','The drum of four feet becomes a single rolling sound.'][i])
    if(p.step===6){
      const win=p.score>=p.mark
      finish(c,win,p.score+' against '+p.mark+'. '+(win?'The thread falls against your chest. In the sudden quiet you hear a boy laughing.':'As you come up to the post a rival reaches down a hand to take yours.'))
    }
  }))
}
function ball(c,add){
  const f=c.f,p=f.play
  for(let i=0;i<3;i++){
    const n=edge(f,i)
    add('line'+i,'Take the '+sides[i]+' line · '+signed(n),{hours:0,disabled:p.wind<1?'Need 1 wind':'',hint:'1 wind. Test '+['turn','pace','trust'][i]+'. Gain lengths toward the door.'},()=>{
      p.wind--; p.score=Math.max(0,p.score+n); p.step++; p.rival=f.suns?c.rand(3):(p.rival+1+c.rand(2))%3
      if(f.suns)p.cover=i
      p.returnTo=null
      c.log(n>0?['You lift the ball and come inside the defender’s knee.','You tuck the ball in close and call on your mare.','You drop flat on her neck and let her pick the gap.'][i]:'Your wrist rings like a bell. Somebody has hit you very hard with the flat of a hand.')
      if(p.score>=p.mark||p.step===5||!p.wind)finish(c,p.score>=p.mark,p.score>=p.mark?'The door is wide open. You put the sun through and the men and women on the far side roll you off your horse into a bed of hands.':!p.wind?'The mare stops for breath. The other side walks the ball away.':'The old man sounds a little pipe. You have to prise your fingers off the ball.')
    })
  }
  if(p.wind>=4)add('pass','Call for a pass',{hours:0,hint:'3 wind. Keep this play. Draw the defence away and gain 2 extra lengths on the '+sides[p.rival]+' line. Leave wind to ride.'},()=>{
    p.returnTo=p.rival;p.cover=null
    p.wind-=3;p.rival=(p.rival+1)%3; c.log('The ball goes away high over the field and comes back close under your arm. The defence has moved.')
  })
}
function roundup(c,add){
  const f=c.f,p=f.play
  for(const [i,label] of ['Wheel across','Run abreast','Call her close'].entries()){
    const n=edge(f,i)
    add('gate'+i,label+' · '+n+'/6',{hours:0,hint:'Uses '+['turn','pace','trust'][i]+'. Match her movement for a bonus.'},()=>{
      if(n>=6)p.score++
      p.step++; p.rival=c.rand(3)
      c.log(n>=6?'She turns just in time. A rider closes the gap behind her.':'She breaks away and for a moment you lose sight of her in the grass.')
      if(p.step===3)finish(c,p.score>=2,p.score>=2?'The filly goes under the last bough with her head down, into the place laid out for her.':'At the last gate she glances back once, then lays both ears flat and goes.')
    })
  }
  if(p.wind>=4)add('shift','Turn the line of riders',{hours:0,hint:'Spend 4 wind. Change her response to the next in order, swerve, run, call.'},()=>{
    p.wind-=4; p.rival=(p.rival+1)%3; c.log('You raise a hand. The riders swing like a long arm gathering in grain.')
  })
}
function stalk(c,add){
  const f=c.f,p=f.play,h=mount(f)
  const sneak=stat(h,1)>=4?2:1
  for(const [id,label,spend,advance,noise,focus] of [
    ['creep','Follow the hollows',1,sneak,p.sign===2?1:0,0],
    ['run','Rush him',2,stat(h,0)+1,2,0],
    ['aim','Steady the bow',1,0,p.sign===2?1:0,2]
  ])add(id,label,{hours:0,disabled:p.wind<spend?'Short of wind':'',hint:join([spend+' wind',advance+' closer',noise+' alarm',focus?'+'+focus+' aim':''])+'. Wind turns one step.'},()=>{
    p.wind-=spend;p.dist=Math.max(1,p.dist-advance); p.alert+=noise
    p.focus=Math.min(4,p.focus+focus); p.sign=(p.sign+1)%3
    if(p.alert>=5)finish(c,false,'The antlers fold back. In one bound the stag is out of sight.')
    else c.log(['There is no sound but his breathing and yours.','A little flurry of flies off his shoulder.','His head comes up and you see a patch of white on his throat.'][Math.min(2,p.alert)])
  })
  add('loose','Loose an arrow',{hint:'A clean shot gives 3 bread and 1 cloth once per crossing. A miss ends the hunt.'},()=>{
    if(aim(c)>=0&&!f.sport.includes('hunt')){c.give('bread',3); c.give('cloth'); custom(f,1)}
    finish(c,aim(c)>=0,aim(c)>=0?'You keep your mare still until the stag lies down. At camp they put the liver on the coals and sew the hide up with salt inside.':'The arrow strikes the ground with a puff of dust. Only the shadow of the stag passes over it.')
  })
  add('tag','Tie a tracking thread',{disabled:p.dist>2?'Come within 2 lengths':'',hint:'Spare the stag. Follow him to a new spring.'},()=>{
    if(!f.sport.includes('hunt'))custom(f,2)
    if(!f.wells.includes(f.at)&&f.at!==12){ f.wells.push(f.at); f.fields[f.at]+=3 }
    finish(c,true,'One loop over the tip of the antler. By morning the thread is caught in a bramble at the mouth of a spring.')
  })
}
export function play(c,add){
  const p=c.f.play
  const field={race,roundup,sun:ball,hunt:stalk}
  field[p.k](c,add)
  add('quit','Withdraw from the field',{hours:0},()=>finish(c,false,'You turn your head for home and the mare knows before you touch the rein.'))
}
