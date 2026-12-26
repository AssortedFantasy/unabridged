// The person on each end of a hornray's call hears it immediately. A
// spoken answer can be seventy years late. Three calls occupy bits 0..2.
// :visit, :son or :half settle the family's home, independently of Lark.
// Rill's :chair charter or local construction unlocks passage to ring 12.
import {begin,lanes} from './field.mjs'
export const family=()=>({asked:'',heard:0,chair:false,reunion:'',bellName:''})
export function cast(c,rig){
  const f=c.f,r=f.r=begin(c,rig)
  if(rig==='herder'&&f.school)r.shell++
  if(f.home)r.belly=8
  r.coal=c.wears('hungerTongs')||c.done('hunger:hearth')
  if(r.coal)c.log('A live coal from Rill. It will save the last roots once this fall.')
  r.escort=f.guideRay;r.reef=f.reef;r.drove=f.drove
  if(f.reunion==='son')r.cats++
  if(c.wears('hungerPulley')){r.root=6;r.shell++}
  if(f.reunion==='half')r.shell++
  r.reserve=f.supply
  f.supply=''
  f.falls++
  return r
}
const questions=[
  ['Who shut the gate?','“I did. It was the first thing I saw when the lane began to tilt. I didn’t wait for her to follow. A boy that age ought to be able to hold a gate.” He is blushing so deeply you can see it in the tops of his ears.','“I did.” Gilly says it so softly you think she is repeating his answer. “I counted him through, and I shut it after him. He’s been standing on the wrong side of that gate all these years.”'],
  ['What did you have for tea?','He starts to laugh, which puts him out of breath. “You remember the little puddings she used to make? Spotted with jam at both ends? When they offered me a plate of live stars I ate them because I thought she’d done it specially.”','“I put them on the sill to cool. I still had the cloth in my hand when I got to the edge.” She opens her fist for you to see.'],
  ['Is there anyone to look after you?','“I married the cooper. He lived till the summer we had all that trouble with the sheep.” Pip goes to the door and calls. A very tall woman comes in carrying a drowsy boy. “My grandchild. And hers.”','Gilly puts her fingers on her throat and works her jaw. “I have a great-great-grandson. My father’s going to be perfectly horrible about this.”']
]
const bit=i=>1<<i
export function lineStatus(c){
  const f=c.f,r=f.r
  if(f.reunion==='visit')return 'Gilly gardens on Goodwife. She feeds every racing crew.'
  if(f.reunion==='son')return 'Pip keeps stoats at the Shears. All rafts start with an extra stoat.'
  if(f.reunion==='half')return 'The family share the chair. All rafts start with an extra shell.'
  if(r?.guest==='pip')return 'Going up · get Pip through nine rings. Double hunger. At supper he uses a shell for heat or takes a root.'
  if(r?.guest==='gilly')return 'Gilly aboard · get her to 12. She eats a snail each supper or takes four fullness. If short, take 7 damage.'
  if(f.heard===7)return 'Three voices answered. Bring Pip up without Lark, take Gilly down from the Shears or try the Rill bells.'
  if(!f.asked)return f.pip?'Tell Gilly about her son at the rim.':''
  const missing=lanes.filter((_,i)=>!((f.heard|r?.calls)&bit(i)))
  return missing.length?'Call Pip before ring 12 · '+missing.join(', ')+'. One shell or snail each. Bring the calls to town.':'Bring the calls to town at 12.'
}
export function wireJob(c,job){
  const f=c.f,r=f.r
  if(r.guest||!f.asked||f.heard===7||r.ring>=12)return
  if((f.heard|r.calls)&bit(r.lane))return
  const free=c.wears('hungerBells')
  if(!free&&!r.shell&&!r.herd)return
  const bill=free?'The carrier’s bells ring for free.':r.shell?'Use one shell.':'Use one snail.'
  job('callPip',questions[r.lane][0],bill+' Carry the call to 12.',()=>{
    r.calls=(r.calls||0)|bit(r.lane)
    if(!free)r.shell?r.shell--:r.herd--
    c.log('You put your lips where Gilly had hers on the mouth of the horn. “'+questions[r.lane][0]+'” No echo. A warm breath against your cheek.')
  })
}
function answers(c,bits){
  const f=c.f
  for(let i=0;i<3;i++){
    if((bits&bit(i))&&!(f.heard&bit(i))){
      f.heard|=bit(i)
      c.log(questions[i][0]+'\n\n'+questions[i][1]+'\n\nThe answering horn at the Shears. '+questions[i][2])
    }
  }
  if(f.heard===7){
    c.mark('voices','Spoke across seventy years')
    c.log('For a little while they breathe in time. “So it is him,” Gilly says. “Can either one of us get to the other?”')
  }
}
export function reachTown(c){
  const f=c.f,r=f.r
  if(r.guest==='gilly'){
    r.guest=''
    finish(c,'visit')
  }
  if(r.calls){answers(c,r.calls);r.calls=0}
}
export function finish(c,id){
  const f=c.f
  f.reunion=id
  c.xp('heart',4)
  if(id==='visit'){
    c.mark(id,'Took Gilly to the town in the pit')
    c.log('She walks straight past him. You have to catch her by the sleeve. He takes off his glasses, looks frightened for a moment, and all at once he might be nine.\n\nYears later there will still be a mark where she planted her spade that day. She has brought down enough grass seed in her skirt to sow an acre. Every race now starts with full clover and two extra roots.')
  }else if(id==='son'){
    c.mark(id,'Brought Pip back to Kettle Country')
    c.log('His face is quite blue when the old wicket comes in sight. “Don’t shut it,” he says, “don’t shut it,” over and over till you get him through. Gilly puts one hand on his jaw and the colour comes back.\n\nHe takes the old kennel for his stoats. Each pasture has a hunter now, even the ones with the calves on them.')
  }else{
    c.mark(id,'Brought a whole family to the middle of the wire')
    c.log('Ora counts out the weight of two crowded baskets in half-loaves and stands under the wire to see them meet. There is a moment when each of them is waiting for the other to step across. Then the sleepy boy rolls straight out of his mother’s arms into Gilly’s.\n\nThey’ll keep both houses. You find a polished shell in every basket from then on.')
  }
}
export function homeTalk(c,add){
  const f=c.f,rail=c.done('hunger:chair')
  if(f.pip&&!f.asked)for(const [key,label,text] of [
    ['age','Tell Gilly how old Pip is','She sits down very quickly, as if a chair had been pulled out from under her. “Then he’s the age my father would have been.” You can see her trying to fit the face she remembers into his.'],
    ['boy','Start with what Pip remembered','“He was sick on the grass before I sent him down there. Did he tell you that?” She can still hear the boy’s high voice complaining. You ease her into the news that he has spent a lifetime down there.']
  ])add('news'+key,label,{hours:0,hint:'Open a speaking line between the Shears and the town.'},()=>{
    f.asked=key
    c.log(text+'\n\nShe takes down the long horn from the gate. “They use these to call the men in. Three notes, one for each wind. I’d like to ask him some questions.” Ask one from each lane as a job before ring 12. Bring the calls to town.')
  })
  if(f.heard===7&&!f.reunion){
    add('visit','Take Gilly to live with Pip',{hint:'Reach 12 with a hungry passenger. Permanent if successful. Future races start with full clover and +2 roots.'},()=>{
      const r=cast(c,'herder')
      r.guest='gilly';r.found=true
      c.move('hungerpitFall')
      c.log('Gilly bundles the garden into the skirt of her smock. “I’ll need something to do.” A snail for her every supper or four fullness. Get her to the town at 12.')
    })
    if(c.done('hunger:line')&&rail)add('middle','Meet midway in Ora’s baskets',{hint:'Permanent. Keep both homes and gain one shell every fall.'},()=>finish(c,'half'))
    if(!rail&&!f.chair)add('buildChair','Splice a wicker chair to the horn line',{cost:{rope:1,hungerpitHorn:1},hint:'Permanent direct passage to Goodwife. Or test a chair with Ora at Rill.'},()=>{
      f.chair=true
      c.log('You have to let it go down and up twice before you can trust it to carry a single egg. The second time it comes up with a little face on it.')
    })
  }
  if(f.awake)add('nurse','Join Goodwife’s nursery at ring 24',{hint:'Begin in the deep stream. Borrow a fresh raft. No catch until you sail.'},()=>{
    const r=cast(c,'raft')
    r.ring=24;r.chair=true;r.judged=true;r.nurseryBoat=true
    r.gold=1;r.herd=3;r.shell+=2;r.grass=8;r.cats=Math.max(1,r.cats)
    c.move('hungerpitBack')
    c.log('The nursery pilots pull you into their ranks. Goodwife is spawning. A thousand little rays are peeling off her back like leaves.')
  })
  if(rail||f.chair||f.reunion)add('ride','Ride straight to Goodwife',{hint:'Start in town at 12. A root raft and a fresh reserve if packed.'},()=>{
    const r=cast(c,'raft')
    r.ring=12;r.chair=true
    c.move('hungerpitBack')
    c.log(rail?'The chair has a name carved into the back of it in Ora’s hand. It is very small for something that can carry so much.':'The chair rings all the way down. Someone has brought a whole party of children to meet it.')
  })
}
export function townTalk(c,add){
  const f=c.f,r=f.r
  if(c.done('hunger:chair')&&f.asked&&f.heard!==7)add('bothBells','Carry all three calls on the Rill wire',{hint:'The tested chair carries both halves of the conversation.'},()=>answers(c,7))
  if(f.heard===7&&!f.reunion&&r.ring===12&&!r.cow)add('son','Take Pip up to the Shears',{hint:'Nine rings back up. Double hunger. Success settles him permanently at the rim and adds a stoat to every raft.'},()=>{
    r.chair=false;r.guest='pip';r.ring=0;r.task='';r.lane=1;r.cow=false;r.found=true;r.race=false
    c.move('hungerpitFall')
    c.log('“I’d like her to see me as I am.” He puts on his best suit and you make a place for him by the roots. Up you go. He needs a shell to burn every supper or he takes a root. '+(f.home||f.dairy?'':'Any cow on the raft will wait for the next fall.'))
  })
}
