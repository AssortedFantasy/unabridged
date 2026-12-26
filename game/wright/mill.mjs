// The accident and the replacement brake use the same eight positions
// but different mechanics. A physical trial can be repeated without loss.
// Deeds wright:print / testify and brake / split / lease persist forever.
import {active} from './bench.mjs'
import {prove,title,waveText} from './model.mjs'
import {works} from './local.mjs'
import {served,heard} from './orders.mjs'

export const millInit=()=>({taken:false,clues:[],bell:0,pickup:1,latch:true,offset:0,tension:1,stop:false,benefit:0,award:0})
const evidence=[
 ['Examine the treadle','Beneath the worn places on the board there is a little daisy carved with the point of a tool. It is where a boy used to put his good foot. The treadle has been moved a full stride away from it. The bell now rings at tooth 3.'],
 ['Measure the travel','The frame starts with a little jerk the moment the water reaches the wheel. The comb takes three teeth to drop from the top. The delay is set by the pick-up pin. It is still in hole 3.'],
 ['Unpack the bearing','There is supposed to be a brass tongue here. When the dangerous teeth pass the guard the tongue holds the whole train back. You find it folded in a square of cloth underneath. The guard was off.'],
 ['Follow the skid mark','One deep arc in the wood. There are two lighter ones after it. Somebody tried the brake three times. The brake was a stick through the spokes.'],
 ['Read the old labels','In the first year four men to the comb, new sleeves every six weeks. In the next year three men. Then two. Beside the last entry a line in a quite different hand: Find a boy.']
]
const safety=f=>f.replies.mill===2?1:0
const gap=f=>f.latch?Math.max(4,f.pickup):f.pickup
const first=f=>f.bell+gap(f)
const correct=f=>f.bell===2&&f.pickup===3&&!f.latch
// A braking pull is a positive stroke only. It grips at/above tension.
// A return or rest releases the iron immediately. Disk loads and tray
// placements are checked without touching the player's device.
export function brake(f,r){
  if(!r)return null
  const m=prove(r),seq=m.wave.map((_,i)=>m.wave[(i+f.offset)%8])
  const clamp=seq.map(v=>v>=f.tension)
  const targets=[true,true,false,false,true,true,false,false]
  const misses=clamp.reduce((a,x,i)=>a+Number(x!==targets[i]),0)
  const pull=m.pull>=7
  const trueStop=misses<=safety(f)&&pull
  return {ok:trueStop,text:'Motion '+waveText(seq)+'. Brake '+clamp.map(x=>x?'x':'·').join(' ')+' · '+misses+' misses. Pull '+m.pull+'/7.'}
}
function strength(c){
  const f=c.f
  return Number(f.replies.ink===1)+Number(f.replies.mill===1)+Number(f.replies.ore===2)+
    Number(f.clues.includes(3)&&f.clues.includes(4))+Number(c.done('cloth:names')||c.done('cloth:drawer'))+Number(c.rank('heart')>=4)+Number(heard(f)>=4)
}
export function millScene(c){
  const f=c.f,r=active(f)
  if(!f.taken)return 'The mill has been stopped with the water still coming down. A boy in short trousers, his left hand wrapped in a strip of flannel, leans against the flywheel. His father wants an outside mechanic. Fit two letters to earn the family’s confidence.'
  if(!f.proof)return 'Reconstruct the last start. Bell at tooth '+(f.bell+1)+', pick-up delay '+f.pickup+', guard '+(f.latch?'on (at least 4 delay)':'off')+'. First bite at '+(first(f)%8+1)+'. The boy could clear the comb in four teeth. '+f.clues.length+'/5 inspections.'
  if(!f.hearing)return 'On the long table a plaster impression of the boy’s injured hand. The miller has put a piece of sacking over it. The boy has taken it off again. Your evidence and support: '+strength(c)+'/2 for a public hearing.'
  if(!f.stop)return 'Build an independent brake. It grips on positive strokes at least '+f.tension+' long. First beat of your machine here: '+(f.offset+1)+'. Target x x · · x x · ·. '+(safety(f)?'Venn’s second warning covers one miss.':'No misses allowed.')+'\n\n'+(r?title(r)+' · '+brake(f,r).text:'No machine in hand. A steady outward pull followed by a return will do it.')
  if(!f.settlement)return 'The new brake has stood an hour at speed. Per has signed the drawing. Ned wants to know how they will earn their winter pay.'
  return f.lastVisit?'On the doorpost under the tally of days since the last injury, somebody has cut the little shape of a daisy.':'The work has changed. Give it a day, then come back when they have had time to try it.'
}
const hearings={
  print:'The boy wants the case read wherever there is a comb like this one. You print the exact distance from the daisy to the bell, the number of teeth a person can move in and his name in the largest type you can buy. The piece is called A Stride Too Far. His father finds it pasted up at the privy behind a tavern twenty miles away.',
  testify:'One by one they stand under the painted rafters and tell the story in their own words. The boy does his bit walking backwards. When he reaches the daisy he stretches out his good hand for the missing treadle. The men in the first row stand up to catch him.'
}
const endText={
  brake:['Keep both shifts on one guarded shaft','Take the short contract for 18 coin. The crew keeps the night wage.',
    'You hang a starting rope at the head and foot of the bench. When a hand on either rope can stop both shifts, every lunch break is an argument. The cook learns to put the big pot on an hour earlier.',
    'The boy comes off nights with the older men. He has contrived a way of carrying his bread and coffee in one hand. You ask him how the new brake works. “Don’t know,” he says. “I pull the rope. It stops.”'],
  split:['Divide the floor into two shops','Needs two installations at the wheel. The second shop teaches apprentices.',
    'You set up a low wall between the drives. On the near side the younger workers make things nobody will buy. After the first week the miller complains. The second week the first little cart goes rolling down the hill with a full-grown man doubled up on it.',
    'The visitor’s book contains the names of forty people who have each commissioned an apprentice to make an object that does not yet exist. The last of them has asked for a second Thursday. The boy has made him a little wheel of days with an extra gap.'],
  lease:['Take the dangerous comb out of production','Four families settled, two with the emergency fund or damages from a hearing. Lease the bare floor.',
    'There is a good deal more daylight in here than you supposed. In the space where the old comb stood a carrier sets up a row of drying racks. Sailcloth and wool, spread flat like little plots of ground. What used to take half an hour will now take all day.',
    'A woman on her way to work asks if you can see the new vane from the road. You can. On the top of the shed it is making one slow turn after another, keeping the awnings spread to the weather. It takes you a moment to realise that there is nobody else inside.']
}
export function millActions(c,add){
  const f=c.f,r=active(f)
  function a(id,label,hint,run,opt={}){return add(id,label,{hours:0,hint,group:'The tail wheel',...opt},run)}
  if(!f.taken){
    a('father','Speak to Per and Ned','Enter the shuttered room.',()=>{
      f.taken=true;c.log('“He was behind the comb when I started the wheel,” says Per. “He said it was all right to start.”\n\n“I said it was all right to ring the bell.” Ned cannot be more than eleven. “I was just getting clear. He knows I can get clear.”\n\nThe comb catches the fibres coming off the card. It has taken the last two fingers of his left hand. Someone has hung a coat over the teeth.')
    },{disabled:served(f)<2?'Fit machines for two families first.':''})
    return
  }
  if(!f.proof){
    evidence.forEach(([label,text],i)=>a('clue'+i,label+(f.clues.includes(i)?' · seen':''),'',()=>{
      if(!f.clues.includes(i))f.clues.push(i)
      c.log(text)
    },{group:'Inspection',hours:f.clues.includes(i)?0:1}))
    a('bell','Move bell to '+((f.bell+1)%8+1),'Turn by one tooth.',()=>{f.bell=(f.bell+1)%8;c.log('The wire twitches in the groove.')})
    a('pin','Set pick-up to '+(f.pickup%6+1),'Cycle delays 1–6.',()=>{f.pickup=f.pickup%6+1;c.log('The peg goes through the next hole.')})
    a('catch',f.latch?'Remove the guard tongue':'Fit the guard tongue','The guard enforces at least four teeth of delay.',()=>{f.latch=!f.latch;c.log('The old brass tongue is smooth as a spoon.')})
    a('replay','Run the accident in clay','Use an impression of Ned’s hand. No one is on the bench.',()=>{
      if(!correct(f)){
        c.log((gap(f)>=4?'The hand comes clear. ':'The comb cuts the clay. ')+(f.bell!==2?'But the clapper misses the nick in the rail.':f.pickup!==3?'The teeth enter the groove too early or too late.':'The tongue was loose when you came in.'));return
      }
      f.proof=true;c.mark('comb','Reconstructed the last start');c.xp('lore',2)
      c.log('Bell at three. Bite at six. The hand is still on the board. Per takes the clay away from you, presses the two pieces together and runs it again. He does this six times. When he lets go, the clay holds prints of both their hands.')
    },{hours:1,disabled:f.clues.length<3?'Inspect three parts of the room.':''})
    return
  }
  if(!f.hearing){
    a('support','Read the list of witnesses','How to call a hearing.',()=>c.log('Ansel’s signed deposition, Venn’s rubbing, a new weight table from the widows, both optional inspections, Lorn’s sewing hands, Heart 4 and four settled families count one each. Publishing the account instead needs ink or an instrument room here.'))
    for(const k of ['print','testify'])a(k,k==='print'?'Print Ned’s account':'Call a public hearing',k==='print'?'Permanent. The family keeps the names in public view.':'Permanent. Damages pay 12 coin and cover the workshop lease.',()=>{
      f.hearing=k;c.mark(k,k==='print'?'Printed A Stride Too Far':'Called the witnesses')
      c.log(hearings[k])
      if(k==='testify')c.give('coin',12)
      else c.give('wrVellum',3)
      c.log('The new comb is to be turned slowly by a separate governor. Per draws four crosses on the bench, two by two. “There. The teeth must be locked there and there.”')
    },{hours:4,cost:k==='print'&&!works(c,'study')?{ink:1}:{},disabled:k==='testify'&&strength(c)<2?'Need two points of support.':''})
    return
  }
  if(!f.stop){
    a('offset','Advance first beat to '+((f.offset+1)%8+1),'Wraps from 8 to 1.',()=>{f.offset=(f.offset+1)%8;c.log('You set the chain over one tooth.')})
    a('tight','Set threshold to '+(f.tension%5+1),'Cycle 1–5. The spring resists short movements.',()=>{f.tension=f.tension%5+1;c.log('A few turns of the nut bring the lines into register.')})
    a('brakehelp','Let Ned try the handle','A hint from the floor.',()=>c.log('He rocks the treadle twice in each direction. “Let it grip when I push and slip when I pull it back.” A wooden rocker pedal on Wharf tackle will do it.'))
    a('lock','Bolt in the governor','Leaves the machine here permanently.',()=>{
      f.pack.shift();f.stop=true;c.mark('governor','Proved the independent brake');c.xp('craft',3)
      c.log('You put the pressure on all at once. The comb drives down through a sheet of paper and stops before you can get your breath. Ned takes out the sheet and holds it to the light. Four rows of tiny holes, and clear space between.')
    },{hours:3,disabled:r?brake(f,r).ok?'':'Match the crosses and reach pull 7.':'Bring a machine from the Open Bench.'})
    return
  }
  if(!f.settlement){
    for(const [k,[label,hint,story]] of Object.entries(endText)){
      const settle=a(k,label,hint+' Permanent.',()=>{
        f.settlement=k;f.returnAt=c.hour+settle.hours+24;c.mark(k,label);c.log(story)
        if(k==='brake')c.give('coin',18)
        if(k==='split')c.give('wrCoupon',3)
        if(k==='lease')c.give('wrFelt',4)
        c.log('Give them a full day before you come back.')
      },{hours:4,disabled:k==='split'&&(f.yards.wrWheel||[]).length<2?'Build two works at the tail wheel.':k==='lease'&&f.hearing!=='testify'&&heard(f)<(f.replies.saw===2?2:4)?'Win damages or get the families behind you.':''})
    }
    return
  }
  if(!f.lastVisit)a('return','See the floor in use','Come back after the first day.',()=>{
    f.lastVisit=true;c.mark('hand','A working floor at the tail wheel')
    c.give('wrHand');c.log(endText[f.settlement][3])
    c.log('Per gives you the daisy off the old treadle, cut out neatly with a tongue of wood at the bottom for your belt. He has begun to work the early shift. He has not yet learnt how to sleep at night.')
  },{disabled:c.hour<f.returnAt?'Return in '+(f.returnAt-c.hour)+'h.':''})
}
