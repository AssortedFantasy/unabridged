import {species,hearts,moves} from './book.mjs'
import {studs,list,pet,tag,note,row,addPet,show,party,fatigue,describeMove} from './life.mjs'
import {fixtures} from './league.mjs'
import {start} from './bout.mjs'

// In the pattern rooms legal ownership physically closes a creature's dreams.
// A settlement affects subsequent licenses, the three patients and the copies
// sleeping behind the partition. The home loft never loses a familiar.
const ward='mothWard'
export const rooms={
  [ward]:{name:'The Pattern Rooms',links:['mothHouse'],
    desc:'A warm tide of red silk moves under the translucent floorboards. On a rail over the reception desk a row of tiny hands patiently unlaces the same boot over and over.'}
}
fixtures.patent={id:'patent',name:'Run the night shift',division:-1,back:'office',fee:0,
  condition:()=>'',story:'',prize:'The last runner slips its collar over your wrist before it goes to sleep. A little iron key is sewn into the buckle. The lock on the blue room gives a click.',
  loss:'The night watch wakes. You duck under the press and lie on the bare boards until the sound of the boots goes away. Try another shift when you’re ready.',
  rounds:[
    {name:'The night patrol',rule:'debt',notes:[1,5,0],
      intro:'Three pairs of eyes blink together. Each of your opponents wears the same number on a red disc.',
      team:[[2,'May',2,2,'s29'],[20,'June',2,5,'s25']]},
    {name:'The private collection',rule:'hush',notes:[5,4,1],
      intro:'The wall rolls back. Every copy ever made in the rooms is watching you through the glass.',
      team:[[23,'Tuesday',3,0,'s34'],[4,'Friday',3,2,'s7'],[11,'Saturday',3,1,'s0']]}
  ]}
const placards={
  charter:'The copies can slip their numbers. Keep the right to breed. Grafts use silk from the old seals and cost nothing.',
  guild:'The Guild keeps its presses. It pays 8 coin a stamp. A petition at the desk will free any individual copy for two dust.',
  strike:'The silk workers run the rooms. No new patents. All seals are void. The old press can turn pillow dust into lunar silk.'
}
const patients={
  lunch:{
    name:'The lunch bell',
    request:'A nurse brings out a small white bell on a red cord. At the sound of it all the hands above the desk stop work and open their palms. “The children in the blue room can’t feed themselves yet. I asked for one extra pair.”',
    kind:32,
    help:'Bring a steady Tortoise or a Moss heart to tend the nursery.',
    test:p=>row(p)===2||note(p)===2,
    tender:'Your runner spends the hour following a nurse from cot to cot. At each stop a hand is taken down from the rail and shown how to hold a spoon. At the last cot the hand stays with its child.',
    stamp:'The foreman presses his new seal into a block of warm silk. In a moment the rail is crowded with small, grasping fingers. By the end of lunch the children have eaten everything on their plates.',
    future:['One of the hands has learned to clap. A second one is trying to keep time.','At noon the hands go on lifting spoons long after the soup is finished.']
  },
  key:{
    name:'The only key',
    request:'A key on the shelf is breathing. The brass teeth are worn down on one side. Six months ago it was a dream of getting away. The Makers put a copy in every door. None of the doors will let anyone out.',
    kind:10,
    help:'A Kite or a Glass heart can find the first door. They need one lunar silk.',
    test:p=>row(p)===1||note(p)===4,
    tender:'With the thread about your wrist you follow your runner past a hundred almost identical doors. At the first, a wind draws out the thread to its full length. You open the window. The key flies home.',
    stamp:'“A dream of getting in,” says the foreman, and his pink knife turns the key inside out. The locks open. A dozen very small creatures crowd in from the street and make for the first warm place they can find.',
    future:['There is a small brass nest on the sill.','The keys have learned to let themselves in whenever they like.']
  },
  scar:{
    name:'The seam in the air',
    request:'There is a line of dark stitches between the examination room and the press. On one side a red animal is trying to bite its tail. On the other a tail is looking for a quiet place to sleep. “Two perfectly good products,” says the clerk.',
    kind:29,
    help:'An experienced runner of rank 2 or more can follow both scents at once.',
    test:p=>p.rank>=2,
    tender:'You put the two halves on opposite sides of a blanket with your runner between. In the morning they have made up a little dance and left the blanket very much the worse for wear.',
    stamp:'The press produces a matching tail and a matching animal. The first pair look at one another through the seam for a long time. Then they walk away with their new partners.',
    future:['Every so often the animal turns a somersault to make the tail laugh.','Sometimes you see four shadows dancing at the seam.']
  }
}
const heard=f=>Object.keys(f.cases)
const workers=f=>heard(f).filter(id=>f.cases[id]==='tender')
const active=f=>f.ring?.id==='patent'
const allowed=f=>!f.ring&&!['partner','pair','quilt','turn'].includes(f.page)
const models=f=>studs(f).filter(p=>!p.stamped&&!p.model)
const openers=f=>Object.values(f.pets).filter(p=>p.generation>=2||p.model)
function freeAll(f){for(const p of Object.values(f.pets))p.stamped=false}
function enact(c,id) {
  const f=c.f
  f.statute=id;f.lab='desk'
  if(id!=='guild')freeAll(f)
  c.mark('statute','Got through the blue door')
  c.mark(id,{charter:'Made a hole in every seal',guild:'Kept the presses open',strike:'Handed the pattern rooms to the workers'}[id])
  c.give('mothHour')
  c.log({
    charter:'The smallest hand on the rail reaches through a gap in the partition. You give it a needle. By morning there is one little hole in the middle of the seal on the stamping head. It will put a hole in every number it ever makes.\n\nOn your way out you see a wrist go through a hole the size of a pinprick, then an elbow, a shoulder and the rest of a small, determined body. Behind it in a heap on the floor lies the number.',
    guild:'You give the next shift the key. A six o’clock whistle, a thump as the weight drops. The first order is for twenty little voices to keep a man company while he dies. The foreman offers you a share of the night money. He knows exactly how much to offer.',
    strike:'You shut off the feed. Kit and the other women take the stamps out to the loading dock and drop them over the side. The purple light in the deep silk goes out stamp by stamp.\n\nFor the first time you can see what lies under the floor. A room the size of the city, packed with empty cots. Kit lies down where she stands and sleeps fourteen hours.'
  }[id]+'\n\n'+placards[id])
}
export function patentScene(c) {
  if(c.at!==ward)return
  const f=c.f,p=pet(f,f.model)
  if(active(f))return 'Your team is holding the night patrol in the bedside ring. Return to Moth House to play or concede.'
  if(!allowed(f))return 'Finish your current meeting, or return to Mo’s main room before visiting the press.'
  if(!f.signed)return 'A woman in an apron unbuttons a flap of red silk at her wrist. A small, bright eye looks out. “Kit. Copyist, third class. This is the supervisor.” The eye regards you without interest. “If you’re here to earn money, the desk is that way. If you’re here to spend it, I can make almost anything.”'
  if(f.lab==='models')return 'License a familiar as a pattern. Earn '+(f.statute==='guild'?8:5)+' coin and lunar silk once. '+(f.statute==='charter'?'Your runner signs independently.':'The model cannot breed until released. A copy sleeps behind the partition.')
  if(f.lab==='graft')return 'Give one runner a fourth move from an entirely different heart. This replaces their copied lesson. '+(f.statute==='charter'?'The silk comes free from discarded numbers.':'One lunar silk. No change to inherited traits.')
  if(f.lab==='art')return tag(p)+'. Choose a transplanted heart art. Your runner can pass the lesson to its young.'
  if(f.lab==='seal')return 'A patent prevents its bearer from breeding. Pay for a release or find a way to break the seals. The creature keeps its old name.'
  if(f.lab==='issue')return patients[f.patient].request+'\n\n'+patients[f.patient].help
  if(f.lab==='cases')return 'Kit takes a key from inside her apron. “They’re all supposed to go through the press. If you can manage without it, I won’t say anything.”\n\n'+
    (heard(f).map(id=>patients[id].future[Number(f.cases[id]==='stamp')]).join(' ')||'Three requests from behind the partition.')
  if(f.lab==='office')return 'Under the blue lamp are beds in rows of six. One perfect copy in each. “In the morning they’ll be sold by the dozen,” says Kit. “It’s the only way I know to make a living. We have until the shift changes.”\n\n'+
    (f.challenge?'You have the key.':openers(f).length?'The oldest patterns open the lock. A second generation familiar or a licensed model can let you in.':'Beat the sleeping patrol, use an old household skill or bring a second generation familiar or a licensed model to open the door.')+
    ' '+workers(f).length+' of three patients helped without a stamp.'
  if(f.lab==='copies')return 'The copies from the three cases are ready to leave. They take a piece of their first home with them. Choose one at a time. The rest may stay in the blue room.'
  return (f.statute?placards[f.statute]:'Kit has sewn the supervisor into a small velvet bag. “That should give us a little time.”')+
    ' '+heard(f).length+'/3 requests settled.'+(f.statute&&f.rescued.length===3?' The beds behind the partition are empty.':'')
}
export function patent(c,add){
  const f=c.f
  if(c.at!==ward||!allowed(f))return
  function nav(id,label,page,fn,hint='',disabled=''){
    add(id,label,{hours:0,group:'Pattern rooms',hint,disabled},()=>{
      f.lab=page;f.leaf=0;fn?.();c.log(label+'.')
    })
  }
  if(!f.signed){
    add('kit','Meet the copyist',{hours:1,disabled:!f.serial?'Adopt a familiar at Moth House':''},()=>{
      f.signed=true
      c.log('Kit sneaks you a lump of fine red silk that beats between your fingers. “Houses a whole dream, that much. We get it by the yard.” She slips a register under the desk with six names crossed out in the same careful hand.')
      c.give('mothSilk')
    });return
  }
  if(f.lab==='desk'){
    nav('cases','See the waiting list','cases')
    if(!f.statute)nav('office','Open the partition','office',null,'Get into the blue room.',heard(f).length===3?'':'Resolve three requests')
    else if(f.rescued.length<3)nav('copies','Visit the blue room','copies')
    if(f.statute!=='strike')nav('models','License a pattern','models',null,'A model earns coin and silk. A patent can prevent breeding.')
    if(Object.values(f.pets).some(p=>p.stamped))nav('seal','Petition for release','seal')
    nav('graft','Fit a heart art','graft')
    if(f.statute==='strike')add('press','Press a length of silk',{hours:2,cost:{mothDust:2}},()=>{
      c.give('mothSilk');c.log('A line of hands passes you a length of red silk, warm to the touch.')
    })
    return
  }
  if(f.lab==='models'){
    list(c,add,models(f).reverse(),q=>{
      add('stamp'+q.id,'License '+tag(q),{hours:2,group:'Models',hint:f.statute==='charter'?'Keep the right to breed.':'Seals the quilt for this runner. Pay at the desk for release.'},()=>{
        q.model=true;q.stamped=f.statute!=='charter';c.give('coin',f.statute==='guild'?8:5);c.give('mothSilk');f.lab='desk'
        c.log('The press gives a little cough. Behind the partition something calls out in a perfectly familiar voice. '+(q.stamped?'A red number appears on '+q.name+'’s heel.':'A second signature, pressed in warm wax.'))
      })
    })
  }
  if(f.lab==='graft')list(c,add,studs(f).reverse(),q=>nav('base'+q.id,tag(q),'art',()=>{f.model=q.id}))
  if(f.lab==='art'){
    const p=pet(f,f.model)
    if(p&&!p.away)for(const [i,name]of hearts.entries())if(i!==note(p)&&p.lesson!=='a'+i)
      add('art'+i,name+' · '+moves['a'+i].name,{group:'Grafts',cost:f.statute==='charter'?{}:{mothSilk:1},hours:2,hint:describeMove('a'+i)},()=>{
        p.lesson='a'+i;c.xp('craft',2);f.lab='desk'
        c.log('Kit folds a paper pattern over the sleeping heart. “Count the beats.” When you reach the seventh a little door swings open in the paper. '+p.name+' walks out the same size as before.')
      })
  }
  if(f.lab==='seal')list(c,add,Object.values(f.pets).filter(p=>p.stamped),q=>{
    add('unlock'+q.id,'Release '+q.name,{cost:f.statute==='guild'?{mothDust:2}:{coin:7},hours:1,group:'Petitions'},()=>{
      q.stamped=false;f.lab='desk';c.log('The number peels away in your hand. Alone on a strip of white paper it looks terribly small.')
    })
  })
  if(f.lab==='cases')for(const [id,q]of Object.entries(patients))if(!f.cases[id])
    nav('case'+id,q.name,'issue',()=>{f.patient=id},q.help)
  if(f.lab==='issue'){
    const id=f.patient,q=patients[id],helper=studs(f).find(p=>q.test(p)&&!fatigue(c,p))
    const decide=method=>{
      if(method==='tender'){c.give('mothDust',2);c.xp('heart',2)}
      else{c.give('coin',6);c.give('mothSilk');c.xp('craft',2)}
      f.cases[id]=method;f.lab='cases'
      c.log(q[method]+' '+q.future[Number(method==='stamp')])
      if(heard(f).length===3)c.log('Kit points you towards the partition. The supervisor is wide awake in the bag.')
    }
    add('tender',helper?'Ask '+helper.name+' to help':'Work without a stamp',{hours:3,disabled:helper?'':'Need an awake helper in the loft',
      cost:id==='key'?{mothSilk:1}:{},hint:'Gain two dust. Two such cases let the workers run the rooms.'},()=>decide('tender'))
    add('print','Authorize the press',{hours:1,hint:'Earn 6 coin and one silk. The new copy will bear a patent.'},()=>decide('stamp'))
    nav('cases','Other patients','cases')
  }
  if(f.lab==='office'){
    const can=f.challenge||openers(f).length
    if(!f.challenge)add('appeal','Challenge the sleeping patrol',{hours:2,hint:'Two heats in the bedside ring. Win the key.',disabled:party(f).some(p=>fatigue(c,p))?'Rest your team':''},()=>{
      f.lab='office';show(f,'office');c.move('mothHouse');start(c,fixtures.patent)
    })
    if(!can){
      const entry={
        palm:['Lift the foreman’s key','It weighs about as much as a silver crown. You substitute one of the buttons on the back of his coat. He scratches the pocket in his sleep.'],
        join:['Take out the hinge pins','The bottom pin is a tight fit. The top one has been out so often that you can feel a hollow where previous fingers have worked. Kit looks away.'],
        house:['Turn down the beds','You challenge the watchman to find a clean sheet in the whole building. Halfway through his explanation he unlocks the door to show you the linen supply.'],
        salt:['Use the empty delivery cart','You know the spare space above the rear axle where children ride the borders. The smell of the old sacking hasn’t changed.'],
        glass:['Find the false door','A reflection on the blue paint is just a little too bright. In the servant entrance to the left the light goes through a crack in the jamb. The door is hanging open.']
      }[c.job]
      if(entry)add('tradeDoor',entry[0],{hours:1},()=>{f.challenge=true;c.log(entry[1])})
    }
    for(const [id,label]of [['charter','Pierce the stamping head'],['guild','Let the next shift in'],['strike','Cut off the silk feed']]){
      const disabled=!can?'Open the door first':id==='strike'&&workers(f).length<2?'Help two cases without the press':''
      add('statute'+id,label,{hours:4,disabled,hint:placards[id]},()=>enact(c,id))
    }
  }
  if(f.lab==='copies')for(const [id,q]of Object.entries(patients))if(!f.rescued.includes(id)){
    const sealed=f.statute==='guild'&&f.cases[id]==='stamp'
    add('adopt'+id,'Offer a bed to '+species[q.kind].name,{hours:1,group:'Blue room',
      hint:sealed?'Patent prevents breeding until released.':'One of the blue room residents. Extra heart art.'},()=>{
      addPet(c,q.kind,f.cases[id]==='stamp'?3:1,{origin:'The blue room',lesson:'a'+((q.kind+2)%6),stamped:sealed,model:true})
      f.rescued.push(id);c.xp('heart')
      if(f.rescued.length===3){
        c.mark('partition','Emptied the blue room')
        c.log('Kit takes the last small bed apart. Behind the headboard the supervisor’s eye is studying a picture book. “See?” she says. “Even that one wants to know how it ends.” She takes it home in her pocket.')
        f.lab='desk'
      }
    })
  }
  nav('desk','Back to Kit','desk')
}
