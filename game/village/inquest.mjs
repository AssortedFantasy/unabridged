// Testimony about the first coach, taken on the second. All six sites are
// reachable with a bare coach. Skills, living references and old records let
// the player work through the private facts as well as the public sequence.
import {act,person,bond,note} from './common.mjs'
const ask=act('The unnamed passenger')
const evidence=[
  ['Orr Ferry','Water','The horse turned back','The ferrywoman has a horseshoe with a length of wet rope twisted through it. “The horse came back between the chapel bells and the man with the printed slips. I heard him ask how much it would cost to carry such a load of paper across.”',
   'The horse came back before the handbills.','A toll receipt for one passenger, aged zero, travelling without a body. Paid in time off.','lore'],
  ['Shingle Bay','Steps','The handbills went out','At the end of the causeway a boy is still pasting up notices. He only knows the word REWARD. “We were putting these up when the lamplighter came to do the red one.”',
   'Handbills before the red lamp.','At the bottom of the bill, very faintly, is the word REWARD again, with a different price. Somebody was prepared to outbid the company for the same passenger.','guile'],
  ['Candle Fen','Shroud','The red lamp was lit','A long pole stands in the mud. The red oil on the surface of the Cut stretches under a wheel track. It could only have come from the broken glass of the lamp.',
   'Red lamp before the wheel went in.','The red lantern was carried out into the water and set there by a woman in the livery of the works. She marked the shallow place.','wild'],
  ['Hartwood','Cook','The wheel went in','A wheelwright shows you two pieces of oak. The axle split where it hit a submerged gate. Cuts made with the driver’s little knife run across the break.',
   'Wheel in before the driver cut the axle.','The wood is full of little tally marks. They are grouped in sevens with the last day of each week cut right out. A year’s worth of Sundays.','craft'],
  ['Red Cantons','Writer','The axle was cut','A vintner was fishing his barrels out of the river. “The big book was sealed shut right up until the driver got that axle off. He used one half to prop it open.”',
   'Cut axle before the big book opened.','The book was a payroll. Every day crossed out was a day worked for nothing on the company roads. The last entry is in the driver’s own hand.','heart'],
  ['Yearwood','','The big book opened','A piece of marbled paper has come loose from the binding. It is covered in dates, each a week after the last. They all say SUNDAY.',
   'The big book held a sequence of Sundays.','Under a pane of glass two little clock hands turn very slowly backwards. The driver was on the Sunday shift for eighteen years.','lore']
]
const labels=i=>evidence[i][2]
const inq=c=>c.f.coach.inquest
const lit=c=>c.f.coach.won
const ready=(c,i)=>{
  const k=evidence[i][1]
  return k?lit(c)[k]>0:c.done('legacy:bottom')
}
export function clueOnRoad(c,add){
  const d=c.f.coach,i=d.trip.n-1,q=inq(c)
  if(i<0||!q||q.taken.includes(i))return
  ask(add,'caseRoad','Look for traces of the first coach','Take a deposition at '+evidence[i][0]+'. It survives even if you cancel the run.',()=>collect(c,i))
}
function collect(c,i){
  const q=inq(c)
  q.taken.push(i)
  c.log(evidence[i][3]+'\n\n'+evidence[i][4])
}
export function findCase(c,add){
  const q=inq(c)
  if(!Object.keys(lit(c)).length)return
  if(!q)ask(add,'caseStart','Count the tickets from the wreck','The clerk has six fares and only five passengers.',()=>{
    c.f.coach.inquest={taken:[],under:[],order:[],found:false,page:'desk',result:''}
    c.log('On the sixth ticket somebody has punched a hole for every Sunday for the last eighteen years. The driver of the second coach takes a long look at it.\n\n“Go on,” he says at last. “I expect you’d like to know who I had in there with me.”')
  })
  else if(!q.page)ask(add,'caseRead',q.result?'Read the finding':'Investigate the sixth fare','Collect traces at the six stops and reconstruct the accident.',()=>{q.page='desk';c.log('The ticket is pinned to a board above the desk.')})
}
export function onCase(c){return !!inq(c)?.page}
const publicText=q=>q.taken.map(i=>evidence[i][0]+' · '+evidence[i][4]).join('\n')
const reveals=q=>q.under.map(i=>evidence[i][5]).join('\n')
const ending={
  keep:'The lane gets a Sunday of its own. Every weekly settlement, adults with under four coin receive two from the recovered pay.',
  road:'There will be a Sunday train. A working horse gets to stop and rest at every change. The relay adds three miles to every run.',
  sleep:'The stolen days go home in a bag. Every weekly settlement takes two days off each illness and each period of mourning.'
}
export function caseScene(c){
  const q=inq(c)
  if(q.result)return ending[q.result]+'\n\n'+(q.dedication||'The sixth fare has been returned.')+'\n\n'+reveals(q)
  if(q.page==='line')return 'Number the events from earliest to latest. The sworn accounts are on your left.\n\n'+publicText(q)+'\n\n'+(q.order.map((i,n)=>(n+1)+'. '+labels(i)).join('\n')||'No events placed.')
  if(q.page==='under')return 'There are erasures on the back of each statement. Use a skill, a local reference or two hours with the clerk to recover a line.\n\n'+(reveals(q)||'None read.')
  if(q.found)return '“The company takes the seventh day out of the pay book. I made the run every Sunday for eighteen years. The clock ends up heavier than the coach.”\n\nThe driver opens his coat. Through his ribs you can see the bench on the other side of the office. “This is the bit of me that got away. What am I to do with the rest?”\n\n'+q.under.length+'/6 private facts recovered. The lane, the road and the people who once worked on it all have a claim.'
  return 'The sixth fare · '+q.taken.length+'/6 traces. Drive to every stop on the coach round and look for traces there. A commission can bring a statement back by post.\n\n'+(publicText(q)||'The ticket is thick as a stack of cards. The hole through it smells of wet oak.')
}
const verdicts=[
  ['keep','Divide the back pay','The driver gives you the book. A little wave of blue ink wells up through each of the neat round holes. You call the clerk in and the two of you do sums until the sun comes up.'],
  ['road','Put the day on the timetable','On the very next circuit you stop at a gate you have never seen before. All the horses on the line are grazing in a deep meadow. When you start again the passengers are exactly where you left them.'],
  ['sleep','Give the day to the tired','A Sunday morning settles on the roofs. You can hear one cockerel trying to wake the whole street. Then somebody goes out and puts a tea towel over his head.']
]
function judgement(c,add,q){
  for(const [k,s,t] of verdicts)ask(add,'case'+k,s,ending[k]+' Final.',()=>{
    q.result=k
    c.mark(k+'Sunday','Returned the stolen Sundays')
    note(c,t,true)
    if(q.under.length===6){
      c.give('villageSeventh')
      c.log('The punch comes away in your hand. On the first Monday of every week the date on it still says yesterday.')
    }
  },{disabled:k==='sleep'&&q.under.length<4?'Find four private facts':''})
}
function sequence(c,add,q){
  for(const i of [4,1,5,2,0,3])if(!q.order.includes(i))ask(add,'caseEvent'+i,labels(i),'Place next.',()=>{
    q.order.push(i);c.log('You put down a pin at '+evidence[i][0]+'.')
  })
  if(q.order.length)ask(add,'caseBack','Lift the last pin','',()=>{q.order.pop();c.log('You loosen the thread.')})
  if(q.order.length===6)ask(add,'caseTest','Read the sequence to the driver','An error lets you lift and replace pins.',()=>{
    const bad=[0,1,2,3,4].find(i=>q.order.indexOf(i)>q.order.indexOf(i+1))
    if(bad!=null){c.log('“That bit again?” '+evidence[bad][4]);return}
    q.found=true;q.page='desk';c.xp('lore',3);c.mark('wreck','Named the missing passenger')
    c.log('“Yes. I got the axle loose just in time. I let the book out. And all the Sundays in it.”\n\nThe sixth passenger was eighteen years of unpaid work.')
  })
}
function search(c,add,q){
  for(const i of q.taken)if(!q.under.includes(i)){
    const [site,k,,,,text,skill]=evidence[i]
    const j=c.f.mile.list[k]
    const signer=j?.refs.map(r=>person(c.f,r?.id)).find(p=>p&&p.trust>=1)
    const fast=signer||c.rank(skill)>=3||ready(c,i)
    ask(add,'caseLook'+i,site+' · '+(signer?'ask '+signer.name:fast?'read the erasure':'hire the clerk'),skill+' 3, a trusted signer or the returning commission saves two hours.',()=>{
      if(signer)bond(signer)
      q.under.push(i);c.log(text)
    },{hours:fast?0:2})
  }
}
export function inquiry(c,add){
  const q=inq(c)
  ask(add,'caseOffice','Back to the coach office','Save these papers.',()=>{q.page='';c.log('You take down the waybill.')})
  if(q.result){
    if(!q.dedication)ask(add,'caseInscription','Dedicate the new coach','Name it in the rate book.',s=>{
      q.dedication=s||'Sunday Morning'
      note(c,'The coach is to be known as '+q.dedication+'.',true)
    },{input:{label:'Name for the coach',initial:'Sunday Morning',limit:38}})
    return
  }
  if(q.page!=='desk'){
    ask(add,'caseDesk','Return to the evidence','',()=>{q.page='desk';c.log('You set the big book on the bench.')})
    if(q.page==='line')sequence(c,add,q)
    if(q.page==='under')search(c,add,q)
    return
  }
  for(let i=0;i<6;i++)if(!q.taken.includes(i)&&ready(c,i))ask(add,'casePost'+i,'Call for the '+evidence[i][0]+' papers','Get the statement by post.',()=>collect(c,i))
  if(q.taken.length>q.under.length)ask(add,'casePrivate','Study the erasures','Four open another settlement. Recover all six before the verdict to keep the punch.',()=>{q.page='under';c.log('You put a light behind the page.')})
  if(q.found)judgement(c,add,q)
  else if(q.taken.length===6)ask(add,'caseLine','Reconstruct the accident','Arrange the six events.',()=>{q.page='line';c.log('You take up a handful of pins.')})
}
