// r.mode on old saves can be twin/trade/writ. Keep those outcomes, items,
// paid shifts and lodging. A new parting is between living bodies. :fawn,
// :feral and :fed record the first reunion. :skin is a one-body ending.
// The old room, old work and Det all remain after a migration.
import {cash} from './body.mjs'
import {remembered,memories,scentAdvantages,findFright} from './memory.mjs'
export const wardState=()=>({talk:0,promise:'',trust:0,work:{},mode:'',house:'',paid:0,followed:false})
export const scentState=()=>({past:null,word:'',verse:'',clue:'',act:0,exit:'inn',gift:{},chase:null,scars:0,kept:false,work:'',places:[],milk:false})
export const papers={
  formName:{name:'Second entry',tags:'paper deed',slot:'charm',traits:{heart:1,speech:2},desc:'Two names beside the same house on the roll.'},
  formRight:{name:'Work book',tags:'book paper',slot:'tool',traits:{craft:1,focus:1,haul:2},desc:'Entries from two hands. If the handwriting were less alike people might believe there were two of you.'},
  formOrder:{name:'Order against the sale of bodies',tags:'deed paper',slot:'back',traits:{lore:1,guile:1,speech:2},desc:'In red wax the little broken thumb of the judge.'},
  formFright:{name:'The first fright',tags:'quest',slot:'back',traits:{heart:2,wild:1,sight:3},desc:'A warm body inside the collar, asleep until a child cries out.'},
  formTooth:{name:'First tooth',tags:'quest',slot:'charm',traits:{blade:1,spirit:2,stealth:1},desc:'The one you lost the first time you bit down on a stone. Will open an old wound in the bed.'},
  formGlove:{name:'Discarded hand',tags:'quest',slot:'offhand',traits:{guile:2,focus:2,craft:1},desc:'In this glove you sometimes have the handwriting of a frightened child.'},
  formMare:{name:'Loose skin of the dark',tags:'quest',slot:'body',traits:{stealth:3,guard:1,spirit:2},desc:'Thin enough to let all the little creatures under it breathe. Wear at night in the long ward.'}
}
const touch=[
  'A blossom comes out on your wrist. Det cups a hand round it as if to keep it warm.',
  'You send just one beetle into the other palm. It walks to the end of the little finger and stands up.',
  'You let the door fall almost shut. A line of red light goes out across the two beds and joins them.',
  'A drop of water at the end of Det’s nose. You draw a little circle on the pillow in what remains of you.',
  'In one of the pupils you can see the whole figure of the person you were. From the other looks out a very small nurse in a wet dress.',
  'Det runs a nail along a seam in your wrist. There is a little fossil there, curled up like a sleeper in a cold bed.'
]
const jobs={
  bake:['oven shift','bread','At midday the two of you look at the rolls and know which ones you made, without having to break a single one.'],
  spin:['spinning','cloth','You are winding the thread in opposite directions. Det has quite forgotten about being right-handed.'],
  fish:['fishery','fish','On the steps Det has persuaded a little boy to take a fish home in his pocket. The tail flaps out of a hole.'],
  wood:['woodcutting','wood','Det stands in the gap between two trees and watches how the one leans into the other in the wind. “Does it ever go the other way?”'],
  ore:['ore sorting','ore','Det keeps a little heap of the stones the others won’t accept. At the end of the shift there’s enough nickel in a bad stone to put a silver face on a nail.'],
  'brew:fire':['research','brewDross','When the vapour clears there are two sets of figures in the book, in the same hand but one somewhat larger. Det turns the brass catch of the pen three times.'],
  herb:['gathering','herb','The first time the soft mouth gets torn out of the ground, Det cries. The second time, you pull on the root together.'],
  oil:['pressing','oil','Det’s shadow goes round under the press. In the yellow oil there is a streak of dark as long as an arm.']
}
export function shift(c,a){
  const r=c.f.det,q=c.f.scent
  if(!r.promise||!Object.hasOwn(jobs,a.id))return
  const [trade,id,line]=jobs[a.id]
  if(r.house==='road'&&r.paid!==c.day){
    r.paid=c.day
    c.log('While you finish up, Det puts the extra aside. '+cash(c,{[id]:2,coin:2})+'.')
  }else if(!r.mode&&!r.work[a.id]){
    r.work[a.id]=true;r.trust++;q.work=a.id
    c.log(line+' The little animal will know the smell of your work. Trust lowers its starting alarm by up to three.')
  }
}
export function lead(c){
  const {det:r,scent:q}=c.f
  if(!r.promise)return 'Check the occupied bed in the long ward.'
  if(!r.mode)return 'Det · follow the smell to '+c.place(remembered(c.f).at).name+'. '+(q.clue?'Enter the burrow there.':'To quiet the animal first, try a new trade together, such as baking, fishing or gathering herbs.')
  if(!r.house)return 'Take Det back to the long ward.'
  return r.house==='road'?'Det shares one shift a day. Bake, spin flax, fish, cut wood, sort ore, fire the Marriage Still, gather herbs or press oil.':r.house==='house'?'Call on Det at the inn.':r.house==='grass'?'Find Det beneath the beeches in Hartwood.':'Det keeps supplies in the long ward.'
}
const gait={
  flat:['Flatten','flat',0,-3,'You press your cheek to the ground. Milk, still warm. You can hear a swallow as loud as a bucket going down a well.'],
  step:['One step','step',1,1,'Nostrils at work. Two hands far apart on the earth.'],
  rush:['Run','run',3,3,'The ground chatters against the ends of your fingers. A smoke of lice.'],
  call:['Call','call',1,-1,'A little ear turns towards you. The tips of the teeth disappear.'],
  sleep:['Still','still',0,0,'']
}
function opening(c){
  const {det:r,scent:q}=c.f,x=q.gift
  const near=x.head||0
  return {gap:10-near,alarm:Math.max(0,5-Math.min(3,r.trust)-(x.soft||0)),last:'sleep',calls:1+Number(!!x.echo),rushes:0,turn:0,
    brace:!!x.brace||c.trait('guard')>=2,still:false,history:[],stopped:false}
}
function prediction(d,key){
  const g=gait[key],echo=gait[d.still?'sleep':d.last]
  return {gap:Math.max(0,d.gap-g[2]-echo[2]),alarm:Math.max(0,d.alarm+g[3]+echo[3])}
}
function update(c,d,k){
  const q=c.f.scent
  const {gap,alarm}=prediction(d,k)
  d.gap=gap;d.alarm=alarm;d.turn++;d.history.push(k)
  const prev=d.still?'sleep':d.last
  if(k==='rush')d.rushes++
  if(k==='call')d.calls--
  d.last=k;d.still=false
  c.log((k==='call'?'“'+q.word+'.” ':'')+gait[k][4]+' '+(prev==='sleep'?'Det holds still.':prev==='call'?'Det calls back. “'+q.word+'.”':'Behind you · '+gait[prev][1]+'.'))
  if(alarm>=8){
    if(d.brace){d.brace=false;d.alarm=4;c.log('A hard shoulder against the roof of the tunnel keeps it from collapsing. Alarm falls to four.')}
    else{
      c.hurt(4);d.stopped=true;q.scars++
      c.log('It comes through you, from the back. It takes you a long time to get the taste of your insides out of your mouth. The little animal tries to cover itself with its tail. You can try again, or follow it out into the brush.')
    }
  }else if(gap&&d.turn===7){
    d.stopped=true
    c.log('One sound too many. The two of you hear something outside in the garden. A vast old animal is whistling for her baby. She won’t let you any closer now.')
  }else if(!gap)c.log('White soles to the air. You can see how frightened it is because the place where its heart beats has no hair at all. The heart looks like a tiny clenched hand.')
}
function gift(c){
  const q=c.f.scent
  if(q.gift.tooth&&!c.has('formTooth'))c.give('formTooth')
  if(q.gift.shed&&!c.has('formGlove'))c.give('formGlove')
}
function finish(c,mode,house,text,item,title){
  const {scent:q,det:r}=c.f
  r.mode=mode;r.house=house;q.kept=true
  c.mark(mode,title);c.mark(house,house==='road'?'Travelled with Det':house==='clinic'?'Det kept the bell within reach':house==='grass'?'Let Det take to the woods':'Made room for two at the Fox and Firkin')
  gift(c);if(item)c.give(item)
  c.move(q.exit);c.xp('heart',2)
  c.log(text+'\n\n'+lead(c)+(item?' You receive '+c.item(item).name+'.':'')+' There is something to see under the unoccupied bed in the long ward now.')
}
function chase(c,add){
  const {det:r,scent:q}=c.f,d=q.chase,group='Burrow'
  add('surface','Put your head above ground',{hours:0,group,hint:'Leave for '+c.place(q.exit).name+'. Keep the chase as it stands.'},()=>{
    c.move(q.exit);c.log('The bones come back first. It takes you a moment to remember to stand on two legs.')
  })
  if(!d||d.stopped)add('trail',d?'Go back to the first smell':'Take the warm trail',{group,hint:'Start a seven-beat approach. Alarm 8 can hurt you for 4. A new attempt restores your calls.'},()=>{
    q.chase=opening(c);c.log('There are only two ways to go here. One is the way each hair on your body points. The other is towards the mouth you used to cry for your mother with.')
  })
  if(!d)return
  if(d.stopped||!d.gap||d.gap<=2)add('feral','Let it go through the hedge',{group,hint:'Permanent. Det goes with it to Hartwood. A living skin and a wilder life.'},()=>{
    finish(c,'feral','grass','The white stems bend. The animal jumps and so does Det, backwards, through the torn place. You have a moment to catch the heel of one shoe. You let it go.\n\n“'+q.word+'.” It comes out of the wood in your own voice. You wait one beat and give it back. Det laughs. Far up in the beeches something heavy begins to run from branch to branch.','formMare','Let a wild part of yourself get away')
  })
  if(d.stopped)return
  if(d.gap>0){
    add('signs','Remember the law of two bodies',{group,hours:0},()=>c.log('You both start still. Det repeats your preceding motion. Add the two movements, then add both changes in alarm. Flatten lowers alarm by 3. Step closes 1 and adds 1 alarm, run closes 3 and adds 3. A call closes 1 and lowers alarm by 1. Det echoes it for free. Alarm 8 throws you off and may hurt you. You have seven beats. Approach quietly if you want to pick the little one up.'))
    for(const [k,[title,,step,scare]]of Object.entries(gait))if(k!=='sleep'&&(k!=='call'||d.calls)){
      const forecast=prediction(d,k)
      add('beat'+k,k==='call'?'“'+q.word+'”':title,{group:'Breath',hours:0,hint:'Close '+step+' · alarm '+(scare<0?'':'+' )+scare+'. '+
        (q.gift.knowledge||c.rank('wild')>=4?'Together → '+forecast.gap+' left, '+forecast.alarm+' alarm.':forecast.alarm>=8?'Will panic!':'')},()=>update(c,d,k))
    }
    if(q.gift.still&&d.last!=='sleep'&&!d.still)add('quiet','Stop the next echo',{group,hours:0},()=>{d.still=true;c.log('Det sinks a hand into your shoulder and holds on.')})
  }else{
    if(d.alarm<=3)add('nape','Lift it by the nape',{group,hint:'Carry your fright with you. Det shares road work. Permanent.'},()=>{
      r.trust++
      finish(c,'fawn','road','When you lift it the legs stop working at once. All its weight comes to you. The weight of the blanket you used to pull over your head. The weight of the foot on the stair.\n\n“'+q.word+'.” Det has both hands out. You pass the little body over. Twenty steps later you say it yourself. You walk quite a long way like that.','formFright','Shared the weight of the first fright')
    })
    if(d.alarm>3)add('nurse','Give the animal a finger',{group,hint:'Lose up to 5 health. Help Det keep the bell in the ward. Permanent.'},()=>{
      c.hurt(q.gift.bite?0:5)
      finish(c,'fed','clinic','It bites down hard. You may have cried out. As you feel Det’s arms go round you, you begin to remember a very long time with a tooth growing in your jaw and no way to tell anyone where it hurt.\n\nWhen Marta comes in to see what all the fuss is, Det asks quietly how much a bed costs. “If I take a job here will you let me bring the little one in with me? It’s good at finding the pain.”','formTooth','Put a biter to work in the long ward')
    })
    if(!d.rushes||q.gift.shed||c.job==='hand')add('skin','Let it climb inside you',{group,hint:'You feel what it feels. Det settles above the inn. Permanent.'},()=>{
      finish(c,'skin','house','You open your mouth. The little one recognises it. There is such haste to get inside you it almost puts out one of your eyes.\n\nDet tucks your shirt back in. “I’m taking that room over the inn. If I put a blanket under the bed, do you suppose you’d both come and stay?” You nod. One beat later something inside you nods hard enough to make your head ring.','formGlove','Let an animal wear you')
    })
    add('return','Give it more room',{group,hours:0,hint:'Try another approach before parting.'},()=>{q.chase=null;c.log('You slide backwards on the deep fur. Slowly the little body relaxes.')})
  }
}
export function burrow(c){
  const q=c.f.scent,d=q.chase
  if(!d)return 'In the dark the little animal is the only thing that gives off light. You and Det make one shadow. Det repeats your last motion one beat later. Close the gap in seven beats. Flatten for quiet. Reach it at alarm 3 or lower to carry it away. '+scentAdvantages(q)
  if(d.stopped)return 'Gone to cover. There will be another chance. Or you can let it find its own way in the world.'
  return 'Distance '+d.gap+' · alarm '+d.alarm+'/8 · '+(7-d.turn)+' beats left · '+d.calls+' calls.'+(d.gap?' Det will '+(d.still?'hold still':gait[d.last][0].toLowerCase())+'. '+(d.brace?'One panic protected.':'Alarm 8 costs up to 4 health.'):d.alarm<=3?' The little neck lies still.':' The little teeth are showing.')
}
export function wardScene(c){
  const f=c.f,r=f.det
  if(f.kind<0)return 'One of the beds has a board over it with your name written up in chalk. It has another pillow under the sheet.'
  if(!r.talk)return 'The wash house is quiet. From behind a curtain someone is calling the nurse in the voice you heard in your head for years.'
  return lead(c)+(r.mode?'':' The ground behind the bed has been hollowed out in the shape of a large ear.')
}
export function scentScene(c){
  const {det:r,scent:q}=c.f
  if(!r.promise||r.mode||c.at!==remembered(c.f).at)return
  return q.clue?'Below the smell is a burrow. '+scentAdvantages(q):remembered(c.f).scene
}
function nurse(c,add){
  const f=c.f,r=f.det,q=f.scent
  const p=memories[c.past]||memories['']
  if(!r.talk){
    add('wake','Draw the curtain',{hint:'Speak to the other patient. No changes to your body.'},()=>{
      r.talk=1;c.mark('wake','Found another patient in your bed')
      c.log('The face on the pillow is yours. The patient mouths your name. '+c.name+'. You put a finger to your lips. The raw place is on the other mouth. There is a bell on a table just out of reach. You put the cord in the hand lying open on the sheet.\n\n“Det,” says the patient. “She said it stood for detached and then she went off to find the doctor. I’m not waiting for him. If he comes in here I shall get up and walk right past him.”\n\n'+touch[f.kind]+' '+p.touch)
    })
    return
  }
  function answer(key,word){
    q.past=c.past||'';q.word=word||p.word;r.promise=key;r.trust=key==='kin'?2:1
    c.log((key==='kin'?'“'+q.word+'.” As you speak the word you feel the soft tongue against the back of your teeth in two different places.':'“Oh, so do I,” says Det with such relief it hurts. “I want to meet you. I want somebody to have to introduce us. You can call me out with this. '+q.word+'.”')+
      '\n\nA small movement under the sheet. A second thing, quick as a thought, goes over the end of the bed. Det jumps after it. You both hit the floor at exactly the same time.\n\n'+p.scent+' It has taken with it your first experience of being afraid.')
  }
  add('saykin','Give Det a sound from home',{input:{label:'What would bring you running?',initial:p.word,limit:32},hint:'Your shared call. A little more trust.'},v=>answer('kin',v))
  add('sayapart','Say you need a life of your own',{hint:'Let Det give you a signal.'},()=>answer('apart',p.word))
}
export function ward(c,add){
  const f=c.f,r=f.det,q=f.scent
  if(c.at==='formBurrow')return chase(c,add)
  if(f.kind<0){
    if(c.at==='formWard'&&!r.followed)add('file','Read the bed card',{hours:0},()=>{
      r.followed=true;c.log('Height, weight, two spaces for a thumbprint. On the bottom of the card is a little set of printed instructions. “Do not let the patient see the bed being made up. Take the old things away at once. If the old things object to being taken away, ring the bell.”')
    })
    return
  }
  if(!r.promise){
    if(c.at==='formWard')nurse(c,add)
    return
  }
  if(!r.mode){
    if(c.at===remembered(f).at)findFright(c,add)
    if(c.at==='formWard')add('bed','Put an ear to the empty bed',{hours:0},()=>{
      c.log(remembered(f).scent+' Work at different trades along the way and the little animal will remember your smell. Each new one lowers its first alarm up to a total of three including trust.')
    })
    return
  }
  // A verdict already entered in an earlier save remains binding.
  if(!r.house&&c.at==='formWard')for(const [h,title]of [['road','Walk together'],['house','Live above the inn'],['clinic','Work in the ward']])add('live'+h,title,{hint:'Settle with Det after the hearing.'},()=>{
    r.house=h;c.mark(h,'Found a place for Det');c.log('Marta takes down the board and wipes off the two names. Det puts the bell within easy reach.')
  })
  if(r.paid!==c.day&&((r.house==='house'&&c.at==='inn')||(r.house==='clinic'&&c.at==='formWard')||(r.house==='grass'&&c.at==='woods')))add('callDet','Call on Det',{hint:'Collect today’s share. Better with mutual trust.'},()=>{
    r.paid=c.day
    if(r.house==='grass')c.log('High up in the fork of a tree someone has put a row of little bones to dry. Det lets down a food bag on the end of a long, long rope. '+cash(c,{formMilk:2,brewMolar:3,formLife:1})+'.')
    else c.log((r.house==='house'?'Two pairs of muddy boots under the bed in spite of everything said about wiping your feet. Det has put up a little shelf for your things.':'Det has taken all the prices off the blackboard and written the price of a ride home instead. On the sill something is rooting in a glass of water.')+' '+cash(c,r.house==='house'?{bread:3,cloth:2,coin:r.trust*2}:{brewDross:3,brewOil:1,formLife:r.trust>=4?1:0})+'.')
  })
}
