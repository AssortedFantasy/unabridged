// The order of sorts in q.script persists. Never rewrite c.name, alias, third
// parties' histories or unrelated charges. These judgments govern this press.
import {act,alias,job} from './common.mjs'
import {throat} from './ballots.mjs'

const labels=[
  ['Your name','Patience’s name','Sugar’s name'],
  ['the speech factory','the case of voices','the election fund'],
  ['the fine','the night shift','a pardon']
]
const players=['You','Patience','Sugar']
const sort=['Names','Property','Sentence']
const initial=['120','102','012']
// Permutations are source indexes for each destination in the new row.
const dies={
  g:['Greed','Exchange the outer estates. Move sentences left.','012','210','120'],
  f:['Fear','Exchange the first two names and the last two sentences.','102','012','021'],
  v:['Vanity','Move names right and property left.','201','120','012'],
  s:['Spite','Exchange the first two sentences and the last two estates.','012','021','102']
}
const step=(b,m)=>b.map((r,i)=>[...dies[m][i+2]].map(d=>r[d]).join(''))
export const outcome=script=>[...script].reduce(step,initial)
const describe=(b,i)=>players[i]+' · '+labels.map((names,j)=>names[b[j][i]]).join(' · ')
const sorted=b=>b[0]==='012'
const witness=c=>c.done('confession:ban')||c.done('confession:petition')||c.done('confession:witness')||c.done('confession:own')
const against=c=>witness(c)||!!c.f.q.done.court||Object.keys(c.f.q.done).length>=4
const actions=c=>4+(c.f.disgrace?1:0)+(c.f.q.cup?1:0)+(c.state.bag.confessionEar?1:0)+(c.done('confession:surety')?1:0)
const number=(c,k)=>Math.min(3,1+Object.keys(c.f.q.bank).filter(x=>!c.f.q.writs[x]&&throat(c,x)[1][0]===k).length)
const remain=(c,k)=>number(c,k)-[...c.f.q.script].filter(x=>x===k).length
const nudge=(c,k)=>step(outcome(c.f.q.script),k)
const itemNames=['disPress','disPocket','disPurse']
const benefits=[
  'Factory · Work a forgery shift for ink and coin, or fit voices to an animal.',
  'Case · An extra point of strain. Patience lends you two new speaking parts.',
  'Fund · 28 coin now. Draw another 5 after each two days by visiting the press.'
]
const costs=[
  'Fine · Deposit 8 coin or earn it by running errands before claiming your property.',
  'Night shift · Work four hours at the press before claiming your property.',
  'Pardon · Claim your property at once.'
]
const effect=['Keep your own name. Seal one royal seizure.',
  'Borrow Patience’s name. One remote hire free and the ferry office opens to you.',
  'Borrow Sugar’s name. A permanent extra strain allowance.']
function stakes(b,vacate){
  return [effect[b[0][0]],benefits[b[1][0]],costs[vacate?2:b[2][0]],
    vacate?'No sentences. Pay out the factory workers.':b[2][1]==='2'?'Patience goes free.':b[2][1]==='1'?'Patience works the press.':'Patience owes the factory.',
    b[0][1]==='1'?'She can take a life of her own.':'Somebody will have to introduce her again.'].join(' ')
}
const disgrace={
  church:'An answer to a saint, years ago. “I delivered your letter. She had her feet back on the ground by the time she got to the end of it.”',
  horse:'A private in a regiment you made up. “I slept against the flank of the horse. You put in a claim for two blankets on my behalf.”',
  widow:'A Thursday funeral. “Years of crying for your employer, and in all that time he never once thought to invite me to the wedding.”'
}
const profession={
  palm:'A hand half in another man’s pocket. “I was the one who made him look the other way.”',
  barter:'A little row of investors with their savings in their hats. “I was the one who stood in front and pretended to have been paid.”',
  salt:'A room in the back of a carrier’s cart where something alive was sleeping between layers of silk. “Yours, I think. It used to want the light left on.”',
  cell:'A whipping in the public square, the crowd repeating the name as the clerk reads it out.'
}
const interlude={
  0:'“There’s a sort of man never feels quite right about a crime till he’s got somebody else to do it for him. I was a good living for a girl. Then they wanted me doing the resolutions on Saturday too.”',
  1:'“You’re probably wondering what I am. On paper I’m a public meeting of one person, adjourned until my name comes back. Outside there’s a woman making tea for the pressmen. I’d like to be her.”',
  2:'“I do love the words This House. Sometimes I can hear the mice moving about in the upper rooms of it.”'
}
const showing=(c,q)=>outcome(q.script||'').map((r,i)=>sort[i]+' · '+[...r].map(d=>labels[i][d]).join(' / ')).join('\n')
function report(c,q){
  const b=outcome(q.script)
  return 'Left to right · You / Patience / Sugar\n'+showing(c,q)+'\n\n'+
    'Stamp '+q.script.length+'/'+actions(c)+'. '+[...q.script].map(k=>dies[k][0]).join(' → ')+
    '\nEvery voice in good standing gives one more stamp of its vice, up to three. To abolish sentences restore all names, take the factory and put the fine on Sugar. Otherwise print any distribution as it stands. Only the press recognises these names.\n\n'+
    stakes(b,false)
}
const personal=[
  'You sign your name. It’s some time since you’ve had it back and you make a bit of a mess of it. The man standing next to you looks interested enough in your handwriting to make you think he might like to have a go.',
  'You sign Patience’s name. Your hand goes on to put a little drawing of a beetle at the end. “I do hope that’s not compulsory,” you say. She looks at you in surprise.',
  'You sign Alderman Sugar. A gold chain settles on your shoulders. “You can expect to get round-shouldered quite young,” says the former owner sympathetically.'
]
function judgment(c,vacate){
  const f=c.f,q=f.q,b=outcome(q.script)
  q.destiny=vacate?'vacated':'printed';q.view='sugarAfter'
  q.name=Number(b[0][0]);q.house=Number(b[1][0]);q.term=vacate?2:Number(b[2][0])
  q.herName=Number(b[0][1]);q.herTerm=vacate?2:Number(b[2][1]);q.hisTerm=vacate?2:Number(b[2][2])
  if(q.name===0)q.seals++
  if(q.name===1)q.first=true
  if(q.name===2)q.loud=true
  c.mark('print','Divided three lives in the alderman’s press')
  if(sorted(b))c.mark('names','Returned three proper names')
  if(vacate){
    c.mark('abolish','Struck out the price of a public word')
    c.log('You lift out the strip of type at the bottom of the forme. The young men at the handles recognise what you’re doing. Each holds out a cap and you pay him his last week’s wages out of the pressman’s drawer.')
  }
  c.log(personal[q.name]+'\n\n'+(q.herName===1?'Patience signs very slowly. The moment she takes the pen off the page she is a woman standing in front of you with a tea tray in her hands.':'Patience goes on saying the name you have given her over and over in quite a little voice. She is trying to get used to it.'))
  if(q.hisTerm===1)c.log('The new night man sends out for his slippers and a comfortable cushion for the seat of his chair.')
  else if(q.hisTerm===0)c.log('Sugar goes round to his committee rooms with a collecting tin marked RELIEF OF AN OLD DISTRESSED OFFICER.')
  else c.log('The alderman’s coach is at the door before the ink is dry. He has left his nose behind.')
  c.xp('lore',3)
}
function die(c,add){
  const q=c.f.q,b=outcome(q.script),a=act(c,add,'The three registers')
  for(const [k,[title,hint]] of Object.entries(dies)){
    const n=remain(c,k)
    a('stamp'+k,title+' · '+Math.max(0,n),hint+' '+describe(nudge(c,k),0)+'.',()=>{
      q.script+=k
      c.log('The little metal letters take a walk of their own. '+describe(outcome(q.script),0)+'.')
    },{hours:0,disabled:q.script.length>=actions(c)?'The ink has set. Undo a stamp.':n<=0?'No stamps. Recruit another '+title.toLowerCase()+' voice or undo.':''})
  }
  if(q.script){
    a('undo','Undo one stamp','Keep the rest of the forme.',()=>{q.script=q.script.slice(0,-1);c.log('A click of small heels on iron.')},{hours:0})
    a('blank','Reset all three registers','Restore all stamps.',()=>{q.script='';c.log('You lift the bar at the foot of the press and the type settles back into place.')},{hours:0})
  }
  add('ratify','Print these three lives',{group:'Final impression',hours:1,hint:'Permanent. '+stakes(b,false)},()=>judgment(c,false))
  if(c.done('confession:proxy')){
    add('qproxy','Print a fourth signature',{group:'Final impression',hours:1,
      hint:'Permanent. Keep the names and properties shown. Move your penalties and Patience’s onto a newly printed company.'},()=>{
      judgment(c,false);q.term=2;q.herTerm=2;q.company=true
      c.mark('straw','Made a company to serve a sentence')
      c.log('The director is a perfectly decent man with a cardboard waistcoat. He has no objection to working nights as long as you keep him clear of the wet.')
    })
  }
  add('quash','Lift out the sentences and print',{group:'Final impression',hours:1,hint:'Permanent. '+stakes(b,true),
    disabled:!sorted(b)?'First put all names on their original owners.':b[1][0]!=='0'||b[2][2]!=='0'?'Only the factory owner can strike out the alderman’s fine.':!against(c)?'Need the doll’s hearing, four local bills or a witness or finding from Long Laundry.':''},()=>judgment(c,true))
}
function release(c){
  const f=c.f,q=f.q
  q.paid=true;c.give(itemNames[q.house])
  if(!q.house)c.log('Somewhere deep in the factory a sheet of hot paper comes out with a much better picture of your face than you could possibly have afforded.')
  else if(q.house===1){
    q.bank.buyer='hire';q.bank.brat='hire'
    c.log('Patience makes you up a little case for every day of the week. On Sundays all the mouths in it agree with one another.')
  }else{
    c.give('coin',28);q.last=c.hour
    c.log('Twenty-eight coin, every one with a little eye on it to show that somebody is keeping watch over the public purse.')
  }
  c.mark('estate','Claimed a fortune from stolen votes')
}
function extra(c,add){
  const f=c.f,q=f.q
  const money=act(c,add,'The estate')
  if(c.done('confession:proxy')&&!q.company&&q.destiny!=='vacated'){
    money('qtransfer','Transfer the remaining sentences','Print a fourth signature. Transfer any unpaid penalties to a paper company. Collect its first dividend.',()=>{
      q.company=true;q.herTerm=2;q.term=2;c.give('coin',8)
      c.mark('straw','Made a company to serve a sentence')
      c.log('Patience writes the name of the company on a little envelope. It puts eight coin inside itself and follows her home.')
    })
  }
  if(c.done('confession:surety')&&Object.keys(q.writs).length){
    money('qsurety','Ask Patience to speak for you','Hire all the complaining voices without charge.',()=>{
      for(const k of Object.keys(q.writs))q.bank[k]='hire'
      q.writs={}
      c.log('“Ladies and gentlemen,” she begins, “I am the only person here to have known this operator by every name.” It’s true and it carries considerable weight.')
    })
  }
  if(!q.paid){
    if(q.term===0){
      money('qfine','Pay off the press','Claim the estate.',()=>release(c),{cost:{coin:8}})
      money('qwork','Work off the fine','Eight hours’ delivery work. Claim the estate.',()=>{
        c.log('You deliver thirty-two letters, all addressed to the same house. Every time you knock, a different man in a dressing gown opens the door.')
        release(c)
      },{hours:8})
    }else money('qclaim',q.term===1?'Serve the night shift':'Sign for the estate',benefits[q.house],()=>release(c),{hours:q.term===1?4:0})
  }else if(!q.house){
    money('qpress','Print an edition of the truth','Take three ink and four coin.',()=>{
      c.give('ink',3);c.give('coin',4)
      c.log('By midnight the truth of the matter covers every blank wall in the district. At six in the morning the paste is still wet and you can go round and use the other side.')
    },{hours:4})
    if(f.cargo.length)money('qcreature','Teach the cargo your voice','Grow all live contraband by two and learn a free lift from the resulting confusion.',()=>{
      for(const a of f.cargo)a.size=Math.min(5,a.size+2)
      f.training.palm=(f.training.palm||0)+1
      c.log('“Driver,” says the parcel, “you may stop the cart.” You are three streets away before the carrier thinks to look behind him.')
    },{hours:3,cost:{ink:1}})
  }else if(q.house===2){
    money('qfund','Draw on the election fund','Five coin every 48 hours at the press.',()=>{
      q.last=c.hour;c.give('coin',5);c.log('No need to sign. The signature was on the paper when you came in.')
    },{hours:0,disabled:c.hour<q.last+48?'Next call in '+(q.last+48-c.hour)+'h.':''})
  }
  if(!q.home){
    const office=act(c,add,'Patience')
    if(q.herName!==1&&!q.intro){
      office('qintro','Find her a new name','Introduce her to the pressmen. Give her a life outside the case.',name=>{
        q.intro=name||'Comfort'
        c.log('The woman with the tea tray looks down at the row of cups as you introduce her. “I’m '+q.intro+',” she says to the little boy waiting for his father. “What’s yours?”')
      },{hours:1,input:{label:'A name she can keep',initial:'Comfort',limit:32}})
      return
    }
    if(q.herTerm!==2&&!q.returned){
      office('qhelp','Buy out her sentence','Pay 5 coin or trade the use of an Inspector’s ribbon. Keep the ribbon.',()=>{
        q.returned=true
        c.log('She goes out and stands with her back to the factory and her arms open as far as they’ll go. “It’s a little wider than I expected. Outside.”')
      },{cost:c.state.bag.confessionRibbon?{}:{coin:5}})
      office('qshare','Take her place after dark','Give the time instead.',()=>{
        q.returned=true;c.log('At two in the morning you go round to the little tea cupboard and discover that she has left you the makings of a very nice supper.')
      },{hours:6})
    }else{
      office('qhome','Buy all her opinions','A seat in your case, an honest nomination and an opening at every remaining meeting place.',()=>{
        q.home='case'
        for(const x of ['quay','mine','woods','spire','court'])if(!q.done[x])f.angle[x]=true
        c.give('disBadge')
        c.log('“I don’t mind speaking on your behalf if it’s understood I can speak on mine at the same time.” The next day you receive a very friendly letter from a man you’ve never seen, accepting an invitation to stay in your house for the summer.')
        c.mark('independent','Became a partner of Patience')
      })
      office('qgo','Walk Patience to the corner','Free her from public service. She takes every complaint away with her.',()=>{
        q.home='street'
        for(const k of Object.keys(q.writs))q.bank[k]='hire'
        q.writs={}
        c.log('You leave her at a corner with four streets to choose from. Before you’ve gone a hundred yards she is back at your elbow. “Which way to the country?” You turn her round and she goes.')
        c.mark('away','Saw Patience off on a private errand')
      })
    }
  }
}
export function sugarLine(c){
  const f=c.f,q=f.q
  if(q.destiny)return 'The press of the Ninth Borough\n\n'+showing(c,q)+(q.destiny==='vacated'?'\nAll sentences struck out.':q.company?'\nYour penalties and Patience’s now belong to the company.':'')+
    '\n\n'+(q.paid?'Property delivered. ':benefits[q.house]+' '+costs[q.term]+' ')+(q.home?'Patience is her own woman.':'The tea tray is still warm.')
  if(q.view==='sugarHear')return 'Three rows of lead type on the press. Names, property and punishment. In the place where your name ought to be you see the word PATIENCE.\n\nShe offers to play you the first words you ever spoke to one another. You do not remember having been introduced.'
  return report(c,q)
}
export function sugar(c,add){
  const f=c.f,q=f.q
  if(!q.view){
    add('qsugar',q.destiny?'Visit the alderman’s press':'Challenge your own signature',{hours:0,group:'Alderman Sugar',
      hint:q.destiny?'See Patience and settle your estate.':'You are the recorded speaker in the case against you.'},()=>{
      if(q.destiny){q.view='sugarAfter';c.log('The printers have left a sheet over the new plate to keep the dust off.');return}
      if(q.listened){q.view='sugarPrint';c.log('The letters are just where you left them.');return}
      q.view='sugarHear'
      c.log('Alderman Sugar has got up a prosecution of the notorious impostor '+alias(c)+'. Proposing the motion, '+alias(c)+'. Seconding it, '+alias(c)+'.\n\n“Did you think you could put down your voice on every surface in the country,” he asks, “and nobody would ever pick it up?”')
    })
  }else if(q.destiny)extra(c,add)
  else if(q.view==='sugarHear'){
    add('qremember','Let Patience do the talking',{group:'The first meeting',hours:0,hint:'Hear your part in her story.'},()=>{
      q.listened=true;q.script='';q.view='sugarPrint'
      c.log((disgrace[f.disgrace]||profession[job(c)])+'\n\n'+interlude[0]+'\n\n'+interlude[1]+'\n\n'+interlude[2])
    })
  }else die(c,add)
}
