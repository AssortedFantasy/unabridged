// The short bench opens inside the existing after-work menu. The only clock
// here is a voluntary close of books. Day work can supply a witness once per
// district and round. No incident or outcome is required, and hiding the
// adventure hides the bench and its crossovers too.
import {jobs,options,silent} from './common.mjs'
import {gates} from './gates.mjs'
import {appointment} from './split.mjs'
import {choose,conversation} from './talk.mjs'
import {office,officeText,aftermath} from './office.mjs'

// Crew order also indexes the first-partnership conversations.
const hands=[
  ['Ness','Press and Pans',[0,3],'She can tell your shirt from a hundred others by the way the salt has dried in the back. Has a little bundle tied up for the day they turn her out.'],
  ['Bay','Press and Delve',[0,1],'He used to fire the holes up at the quarry. He can hear you very well if you sit to the left of him. On the other side he gets the shape of the things he thinks you ought to say.'],
  ['Otta','Ferry and Pans',[2,3],'Rope maker. Takes the tow under her arm when she sleeps. Her son is old enough to make a rope and still young enough to think it is a good job.'],
  ['Lud','Delve and Ferry',[1,2],'A former weights clerk. He can get a hundred names on the back of a penny. You cannot check it.'],
  ['Dog Jack','Press and Ferry',[0,2],'He goes to work in the blind part of the morning. On the way back he tries the doors of the houses where he has been told they want a man.'],
  ['Perrin','Delve and Pans',[1,3],'A dead man from the Red Cantons. He wants wages for standing here waiting for you to reach a decision.']
]
const pairLines={
  '05':'Ness takes him to the door of a house he used to live in. “This was all one house,” he says, looking up at the four sets of steps. “It was all one family,” she says.',
  '15':'Perrin gets Bay to take off his boots. “I don’t like to see anybody wear good leather out for the sake of showing me the way.” Bay puts the left boot to his ear. There is water at work in the heel.',
  '25':'Otta hands him the end of a rope and asks him to shut his eyes. She gives it two little tugs. “Husband and me used to say good night like that.” Two little tugs come back long after Perrin has put the rope down.',
  '35':'Lud keeps a column for the day a worker leaves the district. So far he has always put a cross in it for a death. Perrin has a look. “Could you rub those out in pencil?”',
  '45':'Jack introduces the dogs one by one. Two of them remember Perrin well. The third sits down with its chin on his knee and gets a good long account of its mother.',
  '01':'Bay heats his tea on the tin plate Ness uses for pressing collars. He was her first customer. He brings her the same collar at the beginning of every winter and tells her how well it has lasted.',
  '02':'At the second door Otta tells Ness how she once wanted to marry her. At the third they have an argument about the year. They lose half an hour outside the fourth deciding where they would have lived.',
  '03':'Ness turns Lud’s cuffs inside out before they go in. He comes out with a finger of his left hand hooked in a loop of thread she left to remind him to count the women on the wash.',
  '04':'Jack asks Ness if she can take the smell of dog off a coat. She asks him for one of the dogs so she can put it back on in case his employer notices.',
  '12':'He wants Otta to teach him to swim. She makes him take the weight of her head on the palm of one hand. The first time she lets him have it all he drops her.',
  '13':'Bay remembers Lud deducting the price of the powder for the charge that took his hearing. “You were right to take it off. It went off, didn’t it?” Lud goes the whole way with his mouth open.',
  '14':'Bay and Jack take turns saying what the sky looks like over the works. When it comes on to rain Jack goes on ahead and leaves a drawstring bag of warm pennies on the post where Bay will put out a hand for support.',
  '23':'She sits on the end of the desk watching Lud work. He is adding up the difference between what he was paid and what he was worth. It takes until well after dark.',
  '24':'Otta puts Jack’s three dogs in line on the bank. When she goes through the drill with the throwing stick the smallest one is on the far side of the water before the stick.',
  '34':'Lud knows Jack’s proper name. He whispers it into his ear in the passage. Jack has to lean against the wall a while. “I haven’t heard anybody say the whole thing since I was little.”'
}
const schedule=[0,1,3,2,0,1]
const newWeek=()=>({
  day:0,box:7,pledge:[0,0,0,0],signed:[],faced:[],tired:[0,0,0,0,0,0],shift:[],picked:[],witness:[],
  pairs:[],supper:false,warning:false,seat:'',overtime:0,talk:'',vote:'',debts:0,visit:'',duty:null,
  lock:[],public:[],private:[],came:false,crew:5,helpers:[],records:[],window:''
})
const booked=(w,i)=>w.shift.some(p=>p.crew.includes(i))
const tired=(w,i)=>w.tired[i]>=2&&!booked(w,i)
const victory=w=>gates.filter((g,i)=>w.pledge[i]>=g.goal).length
const inspector=w=>schedule[w.day]
const openFor=(f)=>f.enabled&&!f.away&&!f.active
const atGate=c=>gates.findIndex(g=>g.at===c.at)
const relevant=c=>atGate(c)>=0&&(!!c.f.week||c.at==='pass'&&Object.keys(c.f.worked).length>0)
const available=(w,i)=>i<w.crew&&!booked(w,i)&&!tired(w,i)
const title='The short bench'
const place=(c,i)=>c.place(gates[i].at).name
export function eligible(c){
  return openFor(c.f)&&relevant(c)
}
export function entry(c,add){
  if(!eligible(c))return
  const f=c.f
  options(add)('bench',f.week?'Sit down with the shift committee':'Take a seat on the short bench',
    'Optional six-night hiring dispute. Hunger, intimidation and the risk of losing work. No clock runs while you are away.',()=>{
      delete f.open
      if(!f.week){
        f.week=newWeek()
        c.log('A woman has brought a bench for the people waiting. It seats five, if the one on the end will keep one foot planted on the road.\n\n“Ness,” she says. “I expect you’ve noticed. Two people to a place going in. One place to a pair coming out. I have got six nights before they let the contract. If we get three of the four gates together we can buy it. Call our own names. Draw the money ourselves.”\n\nChoose two people at a time. Give each pair a gate or a paid job. Only closing the books moves the dispute forward.')
      }else c.log('You move along to make room for yourself.')
      f.week.visit=c.at
    })
}
export function evidence(c,a){
  const f=c.f,w=f.week
  if(!w||!openFor(f))return
  if(w.visit&&w.visit!==c.at)w.visit=''
  if(a.id===undefined||!Object.hasOwn(jobs,a.id)||jobs[a.id]!==c.at)return
  w.visit=''
  const i=atGate(c)
  if(i<0||gates[i].job!==a.id)return
  if(!w.vote&&!w.witness.includes(i))w.witness.push(i)
  if(w.vote)aftermath(c,w,i)
}
export function committee(c){
  return !!c.f.week&&c.f.week.visit===c.at&&eligible(c)
}
export function summary(c){
  const w=c.f.week
  if(!w||c.f.away)return
  if(w.vote)return w.duty?'The short bench · '+w.duty.hint:w.split?appointment(c,w):
    w.records.length===4&&!w.charter?'Meet the shift committee at the press on High Drovers’ Road.':undefined
  return 'Hiring dispute · '+(w.talk==='poll'?'vote due':'night '+Math.min(w.day+1,6)+'/6')+' · '+victory(w)+'/3 gates. Look round after work at the press, delve, ferry or salt pans.'
}
function line(w,i){
  const g=gates[i]
  return g.name+' '+w.pledge[i]+'/'+g.goal+(w.signed.includes(i)?' signed':i===inspector(w)?' inspected':'')+(w.witness.includes(i)?' + witness':'')
}
export function account(c){
  const w=c.f.week
  if(w.vote)return officeText(c,w)
  if(w.talk)return conversation(c,w)
  const pairs=w.shift.map(p=>p.crew.map(i=>hands[i][0]).join(' + ')+' · '+p.desc)
  const rest=hands.slice(0,w.crew).map(([n],i)=>tired(w,i)?n:'').filter(Boolean)
  const nightly=w.supper?0:3
  return 'Night '+(w.day+1)+'/6 · committee purse '+w.box+'d · supper '+nightly+'d · '+victory(w)+'/3 gates\n'+
    gates.map((g,i)=>line(w,i)).join(' · ')+'\n\n'+
    (pairs.length?pairs.join('\n')+'\n':'')+(rest.length?'Must rest · '+rest.join(', ')+'. ':'')+
    (w.shift.length===2?'Both pairs have work.':w.picked.length===2?'Choose a job for '+w.picked.map(i=>hands[i][0]).join(' and ')+'.':'Choose two people for each job. Anyone left out rests.')+
    '\n'+warning(w)
}
function warning(w){
  const i=inspector(w)
  return w.signed.includes(i)||w.shift.some(s=>s.gate===i)||w.warning?'The inspector can’t cut this sheet.':
    'Inspector at '+gates[i].name+'. Unless you send a pair or publish a full sheet he removes up to 2 pledges.'
}
function pair(w){return [...w.picked].sort((a,b)=>a-b)}
function forecast(w,gate){
  const ids=pair(w),together=w.pairs.includes(ids.join('')),witness=w.witness.includes(gate)
  const specialists=ids.filter(i=>hands[i][2].includes(gate)).length
  const n=1+specialists+Number(!together)+Number(witness)
  return {n,specialists,together,witness}
}
function placePair(c,w,gate,n){
  const crew=pair(w),key=crew.join(''),paid=gate<0
  const desc=paid?'wages +'+n+'d':gates[gate].name+' +'+n
  w.shift.push({crew,gate,n,desc})
  w.picked=[]
  if(paid)w.box+=n
  else {
    w.pledge[gate]=Math.min(gates[gate].goal,w.pledge[gate]+n)
    c.log(gates[gate].rumour+' '+line(w,gate)+'.')
  }
  if(!w.pairs.includes(key)){
    w.pairs.push(key)
    c.log(pairLines[key])
    if(crew.includes(5)&&c.done('necro:wage')&&!w.sawWage){
      w.sawWage=true
      c.log('“How much do you get apiece?” Ness asks him. Perrin takes a penny out of his mouth and sets it on the bench. “We each have it for a day. I had to come here today to show you.”')
    }
  }
  if(paid)c.log('They bring the wages back in a little saucer. The '+(w.crew===6?'six':'five')+' of them do the sum separately. '+n+'d goes in the committee purse.')
}
function deal(c,add,w){
  const pick=options(add,'Pick a pair')
  if(w.shift.length===2)return
  for(let i=0;i<w.crew;i++){
    if(!available(w,i))continue
    const chosen=w.picked.includes(i)
    if(w.picked.length===2&&!chosen)continue
    const [name,trade,,text]=hands[i]
    pick('seat'+i,(chosen?'Stand down ':'Choose ')+name+(w.tired[i]?' · tired':''),trade+'. '+text,()=>{
      if(chosen)w.picked=w.picked.filter(n=>n!==i)
      else w.picked.push(i)
      c.log(chosen?name+' sits down.':name+' takes the end of the bench.')
    })
  }
  if(w.picked.length!==2)return
  const pros=options(add,'Send the pair')
  for(let i=0;i<4;i++)if(!w.signed.includes(i)&&!w.shift.some(s=>s.gate===i)){
    const {n,witness,together,specialists}=forecast(w,i)
    pros('door'+i,gates[i].name+' · ask for '+n+(n===1?' pledge':' pledges'),'One base, '+specialists+' local'+(!together?', one new pair':'')+(witness?', one witness':'')+'. Hold against inspection tonight.',()=>{
      placePair(c,w,i,n)
    })
  }
  if(!w.shift.some(s=>s.gate<0)){
    const pay=6+Number(w.picked.includes(3))+(w.overtime>0?2:0)
    pros('work','Hire out for '+pay+'d','One paid place each night. Supper for all costs 3d.',()=>{
      placePair(c,w,-1,pay)
      if(w.overtime>0)w.overtime--
    })
  }
}
function close(c,w){
  const i=inspector(w),loss=!w.signed.includes(i)&&!w.warning&&!w.shift.some(s=>s.gate===i)?Math.min(2,w.pledge[i]):0
  w.pledge[i]-=loss
  const short=w.box<3&&!w.supper
  if(!w.supper)w.box=Math.max(0,w.box-3)
  if(short)w.debts++
  for(let j=0;j<w.crew;j++)w.tired[j]=booked(w,j)?Math.min(2,w.tired[j]+1+Number(short)):0
  const note=loss?'The inspector puts his finger on '+loss+' names at '+gates[i].name+' and draws a line through each.':w.shift.some(s=>s.gate===i)?'The pair stay by the paper until the inspector goes away.':'The inspector can get nothing out of them.'
  w.shift=[];w.warning=false;w.supper=false;w.picked=[];w.witness=[]
  w.day++;w.talk=['','keys','cart','names','fingers','candles','poll'][w.day]
  c.log(note+'\n\n'+(short?'They shake the crumbs out into their palms. Anybody who worked will have to rest tomorrow.':'A bowl each. The people who have been in all day get the last of the broth.'))
  c.log(conversation(c,w))
}
function desk(c,add,w){
  const pick=options(add,'The night book')
  if((c.done('necro:joint')||c.done('necro:double'))&&!w.warning)
    options(add,'Second signature')('double','Send your other self after the inspector','Cover the inspected gate tonight without using a committee pair.',()=>{
      w.warning=true;c.log('The man with the list spends the afternoon trying to decide which of you he has spoken to.')
    })
  for(let i=0;i<4;i++)if(!w.signed.includes(i)&&w.pledge[i]>=gates[i].goal){
    pick('print'+i,'Publish the '+gates[i].name+' sheet','Keep these pledges safe from inspection. The names become public and those people risk dismissal at the end.',()=>{
      w.signed.push(i)
      c.log('They take the sheet out on a board with two straps on the back. It comes in spotted with rain and marked here and there in a much finer hand than Lud’s.')
    })
  }
  if(!w.supper){
    pick('breadpot','Give the committee a loaf','Cover supper tonight. Keep 3d in the purse.',()=>{w.supper=true;c.log('Ness has the carving of it. She cuts from the centre out so nobody can see another person getting a better slice.')},{cost:{bread:1}})
    if(c.done('necro:townpass'))pick('yard','Eat in the walking barracks','The night yards will feed everyone tonight.',()=>{w.supper=true;c.log('The roof of the long room goes over you. It is a beautiful thing to see all the stars at once and then see the marks of whitewash on a beam.')})
  }
  if(c.done('necro:per')&&w.crew===5)pick('sixth','Offer Perrin half a place','A sixth worker from the Marrow Press. His name goes on the sheet like anyone else’s.',()=>{
    w.crew=6
    c.log('“He’s got his own tools?” Ness asks. There are objections, but this is the only one that makes it to a vote.')
  })
  pick('rules','Read the hiring terms','How to keep three gates together through six nights.',()=>{
    c.log('Choose up to two pairs each night. Send each pair to a different gate or hire one pair out for committee funds. Each new partnership gets one extra pledge on its first job. A specialist gets one more. Do ordinary day work at a gate for an extra witness there tonight.\n\nTwo nights in a row mean a compulsory rest. Anyone left out rests fully. A missed supper exhausts everyone who worked. The inspector removes two pledges at the named gate unless a pair holds it, you publish its full sheet or you buy a warning. A full unpublished sheet counts just the same at the vote.\n\nOnly closing the books ends a night. A working majority needs three full sheets after the sixth inspection. You can ask for another week if it fails.')
  })
  const count=w.shift.length
  pick('shut','Close night '+(w.day+1)+' with '+count+' '+(count===1?'pair':'pairs'),warning(w)+(w.box<3&&!w.supper?' Short of supper. Anyone working will have to rest.':'')+' Unassigned hands rest.',()=>close(c,w),{hours:4,disabled:w.picked.length?'Send the selected hands or stand them down first.':''})
}
export function bench(c,add){
  const w=c.f.week
  if(w.vote)office(c,add,w)
  else if(w.talk)choose(c,add,w,newWeek)
  else {deal(c,add,w);desk(c,add,w)}
  const pick=options(add,title)
  pick('rise','Leave the bench','Keep this place. Return through the after-work menu at one of the four gates.',()=>{w.visit='';c.log('The one on the end gets a little more bench.')})
  pick('off','Put these scenes aside','Pause the hiring dispute and hide every after-work scene. Resume on High Drovers’ Road.',()=>{w.visit='';silent(c)})
}
