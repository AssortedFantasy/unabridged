// St Virga’s extracurriculars. school:captain, school:printer.
// Tower bowls is a one-dimensional game. Movement is resolved in single
// ticks so a bank of bowls acts as a train until a gutter swallows the lead.
import {year,pupils,bond,enrolled,slip} from './common.mjs'
import {where} from './social.mjs'
export const clubDefaults=()=>({
  collection:0,wonBowls:[],lostBowls:0,printed:[],readers:2,scandal:0,press:[],cut:[],
  pranked:[],demerits:0,decoy:false
})
const courts=[
  {name:'Laundry chute',bell:8,pits:[11],wind:[0,1,-1],rival:2,colour:'A bowler crouches at each end of a length of guttering. The scoring bell hangs over the eighth tile. Below the bell, a very long drop to the laundry.'},
  {name:'Cistern crossbar',bell:7,pits:[3,10],wind:[-1,-2,1],rival:1,colour:'A glaze of ice has formed on the crossbar. Beneath the thaw holes you can see a good deal of sky reflected in the water.'},
  {name:'The ridgepole',bell:6,pits:[2,5,9],wind:[2,-2,0,1],rival:0,colour:'The school below you is as small as a box of matches. The audience has tied everyone’s hats to the chimney with string.'}
]
const court=f=>courts[year(f)-1]
// Pits take only bowls that stop on them. A shot can push multiple bowls
// and send its target over a pit or the edge. Range measured from 0 or 14.
function roll(lane,side,power,b) {
  const d=side==='x'?1:-1,row=[...lane],start=side==='x'?0:14
  row[start]=side
  let end=start
  for(let j=0;j<power;j++){
    let free=end+d
    while(free>0&&free<14&&row[free]!=='.')free+=d
    // A compressed chain can contain both colours. Move each occupying
    // piece exactly one tile without changing the order of colours.
    for(let k=free;k!==end;k-=d)row[k]=row[k-d]
    row[end]='.';end+=d
    row[0]=row[14]='.'
  }
  for(const q of b.pits)row[q]='.'
  return row.join('')
}
function points(row,b,side) {
  let n=0
  for(let i=1;i<14;i++)if(row[i]===side)n+=Math.max(0,4-Math.abs(i-b.bell))
  return n
}
const split=(r,b)=>points(r,b,'x')+' : '+points(r,b,'o')
function draw(r,b) {
  const cells=[]
  for(let j=1;j<14;j++)cells.push(j+(r[j]==='x'?'●':r[j]==='o'?'○':b.pits.includes(j)?'×':j===b.bell?'♢':'·'))
  return cells.join('  ')
}
const power=(p,w)=>Math.max(1,Math.min(13,p+w))
const available=[3,5,6,7,8,9,11]
function choose(g,b,row) {
  const wind=b.wind[g.round],rating=r=>points(r,b,'o')-points(r,b,'x')
  let best=-Infinity,shot
  for(const p of g.them) {
    const reach=power(p,-wind),after=roll(row,'o',reach,b),value=rating(after)
    if(value>best){best=value;shot={p,after,reach}}
  }
  return shot
}
function rewards(c,b,g) {
  const f=c.f,win=points(g.row,b,'x')>points(g.row,b,'o'),i=b.rival
  if(!win) {
    f.lostBowls++
    c.log(pupils[i]+' slips a foot under the gutter, tips your bowls into a waiting sack and bows. The holder keeps the bell on a draw. You can ask for a rematch.')
  } else if(!f.wonBowls.includes(year(f))) {
    f.wonBowls.push(year(f));if(enrolled(f))f.extra+=2
    c.xp('craft',2);bond(c,i,1)
    c.log('The bell rings all the way to the floor. '+pupils[i]+' catches you as you lean too far over to see it land.'+(enrolled(f)?' Two points for your term.':''))
    if(f.wonBowls.length===3){
      c.mark('captain','Captained the roof team at St Virga’s');c.give('scBell')
      c.log('Malva puts the loop over your head. An old bruise on her chin is the exact shape of the bell.')
    }
    if(year(f)===2)slip(c,'roof','From the roof, a view into the condemned ward. The beds have a cubbyhole under each pillow for a second set of clothes.')
  } else c.log('Another win. The dormitories shake with a roll of distant thunder. It’s the reserves banging their shoes against the wall.')
  f.game=null
}
export const bowls={
  start(c){
    const b=court(c.f);c.log(b.colour+' Your opponent is '+pupils[b.rival]+'.')
    return {kind:'bowls',round:0,row:'.'.repeat(15),us:[...available],them:[...available]}
  },
  scene(f,g) {
    const b=court(f),lead=choose(g,b,g.row)
    return b.name+' • Round '+(g.round+1)+'/'+b.wind.length+' • ● You '+split(lead.after,b)+' '+pupils[b.rival]+' ○\n'+pupils[b.rival]+' leads with weight '+lead.p+' to tile '+(14-lead.reach)+'.\n'+draw(lead.after,b)+'\n\nRoll from 0. Your opponent opens each round from 14, taking the best immediate score. Occupied tiles push each other one step at a time. A bowl stopping in a × gap falls. The ♢ bell at '+b.bell+' scores 4. Lose 1 per tile away, minimum 0. Lead after your last roll to win.\n\nWind adds to your range, subtracts from theirs. Each weight is single use. Wind now '+b.wind[g.round]+' • then '+(b.wind.slice(g.round+1).join(', ')||'end')+'. Their remaining weights • '+g.them.filter(p=>p!==lead.p).join(', ')+'.'
  },
  actions(c,add,g){
    const b=court(c.f),wind=b.wind[g.round]
    for(const p of g.us){
      const reach=power(p,wind),answer=choose(g,b,g.row),after=roll(answer.after,'x',reach,b)
      add('roll'+p,'Weight '+p+' → '+reach,{group:'Tower bowls',hours:0,hint:'After your roll • '+draw(after,b)+' • '+split(after,b)},()=>{
        g.us.splice(g.us.indexOf(p),1);g.them.splice(g.them.indexOf(answer.p),1);g.row=after;g.round++
        c.log(pupils[b.rival]+' plays a '+answer.p+' to tile '+(14-answer.reach)+'. You roll '+reach+'.\n'+draw(g.row,b)+'\n'+split(g.row,b)+'.')
        if(g.round===b.wind.length)rewards(c,b,g)
      })
    }
  }
}

const articles=[
  [
    ['The list of catering offences',2,1,3,'A little cartoon in the margin shows a mouse with his hands up, demanding to see a solicitor.'],
    ['How to write home for money',1,0,2,'The trick is to enclose a letter from someone else’s parent.'],
    ['Who really owns our teeth?',4,3,5,'An article about the anatomy teacher’s claim on the remains of everyone who ever sat his paper.']
  ],[
    ['The frozen beds petition',2,1,3,'The ice on the blankets leaves blue flowers on the surface of the paper.'],
    ['Odds on the silver thimble',3,2,4,'Odo is running at twenty to one. He buys the entire first bundle.'],
    ['Dear Aunt Virga',1,-1,2,'“How do I let an unwanted admirer down gently?” “By rope. Never by the ankles.”']
  ],[
    ['The timetable of executions',4,3,6,'In the fine print, a note that the hour given is the hour of departure.'],
    ['Our class in twenty years',2,0,3,'Kit has drawn everybody with the most wonderful eyebrows.'],
    ['Directions out of town',3,1,4,'A centrefold map with a series of paths that are only visible from the back.']
  ]
]
const issue=f=>articles[year(f)-1]
const chosen=f=>f.cut.map(i=>issue(f)[i])
const total=(f,i)=>chosen(f).reduce((t,a)=>t+a[i],0)
function newsScene(f){
  if(f.printed.includes(year(f)))return 'The latest number is out. '+f.readers+' readers. Faculty suspicion '+f.scandal+'/4.\n\n'+f.press.join('\n\n')
  return 'The Gimlet • '+f.readers+' readers • Faculty suspicion '+f.scandal+'/4\n\nSet up to five columns. Each story brings readers and changes suspicion. At 5 or more the dean seizes the entire issue and you lose a term point. Publish safely for one point. Reach ten readers to open the letters page.\n\nIn type • '+(chosen(f).map(a=>a[0]).join(', ')||'empty')+' • '+total(f,1)+'/5 columns. Projected suspicion '+Math.max(0,f.scandal+total(f,2))+'.'
}
function news(c,add){
  const f=c.f
  if(f.printed.includes(year(f)))return
  issue(f).forEach(([title,width,risk,gain],i)=>{
    const present=f.cut.includes(i)
    add('set'+i,(present?'Lift • ':'Set • ')+title,{hours:0,group:'The Gimlet',hint:width+' columns. Readers +'+gain+'. Suspicion '+(risk>0?'+':'')+risk+'.',disabled:!present&&total(f,1)+width>5?'Too long. Lift another piece first.':''},()=>{
      if(present)f.cut.splice(f.cut.indexOf(i),1)
      else f.cut.push(i)
      c.log(present?'The type falls in a heap on the floor.':issue(f)[i][4])
    })
  })
  if(f.scandal>0)add('soothe','Print a flattering portrait of the dean',{hours:2,group:'The Gimlet',cost:{ink:1},hint:'Remove 2 suspicion.'},()=>{
    f.scandal=Math.max(0,f.scandal-2);c.log('You err on the side of too much hair.')
  })
  if(!f.cut.length)return
  add('publish','Run the press',{group:'The Gimlet',hours:2,hint:'One issue per term. Suspicion carries over.'},()=>{
    f.printed.push(year(f));f.scandal=Math.max(0,f.scandal+total(f,2))
    f.press.push('No. '+year(f)+' • '+chosen(f).map(a=>a[0]).join(' / ')+(f.scandal>=5?' • Suppressed':''))
    if(f.scandal>=5){
      f.extra--;f.scandal=1
      c.log('The dean has every issue removed before breakfast. At lunch you find the soup served over shredded paper. Lose a term point.')
    } else {
      f.extra++;f.readers+=total(f,3);c.xp('lore',2)
      c.log('Before the ink has dried a copy is being read aloud to the whole of the wet stair. One term point.')
      if(f.readers>=10){
        slip(c,'letter','A reader’s letter, signed in a bold round hand. “My name is Sim. I am eleven. When you hang my father on Friday can you please put the back door where I can find it this time?”')
        if(c.mark('printer','Kept a free press at St Virga’s')){c.give('scType');c.log('The printers give you an iron alphabet. You can set small jobs at Cloth Market.')}
      }
    }
    f.cut=[]
  })
}

// Pranks use the real shift schedule in social.mjs. A partner on the
// opposite stair can smuggle a prop in, except when part of the prank.

const rigs=[
  ['Chalk','A ghost on a blackboard','chalkdust',{},'Chapel loft','Belfry','Anatomy theatre'],
  ['Soap','A slide to the chapel','suds',{oil:1},'Scullery','Stables','Joinery'],
  ['Ink','A counterfeit love letter','purple fingers',{ink:1},'Letter office','Under the pear tree','Sorting room']
]
function prankScene(c) {
  const f=c.f
  if(f.pranked.includes(year(f)))return 'The term’s prank is written in code on the privy wall. Demerits '+f.demerits+'.'
  const spots=pupils.map((p,i)=>p+' • '+where(c,i)).join(' / ')
  return 'One prank per term. A good prank costs the target 2 points and 1 friendship. Get caught and it costs you 2 points instead. A decoy or a partner on the opposite stair can hide a misplaced prop.\n\n'+spots+'\n\n'+(f.focus===''?'Pick a target, then the prop.':pupils[Number(f.focus)]+' is at '+where(c,Number(f.focus))+'.'+(f.decoy?' Your decoy is ready.':''))
}
function prank(c,add) {
  const f=c.f
  if(f.pranked.includes(year(f)))return
  if(f.focus===''){
    pupils.forEach((p,i)=>add('target'+i,'Prank '+p,{hours:0,group:'The cupboard',hint:where(c,i)},()=>{
      f.focus=String(i);c.log('You check the watch rota. The teachers will be patrolling in pairs.')
    }))
    return
  }
  const i=Number(f.focus),room=where(c,i),other=f.partner>=0&&(f.partner<2)!==(f.house==='Dry')&&f.partner!==i&&f.bond[f.partner]>=2
  const h=c.time<6||c.time>=22?(30-c.time)%24:4-(c.time-6)%4
  add('shift','Wait for the next shift',{hours:h,scheduled:true,group:'Lookout'},()=>c.log('There’s a little lull between one set of footsteps and the next.'))
  if(!f.decoy)add('decoy','Stuff a dummy prefect',{cost:{cloth:1},hours:1,group:'Lookout',hint:'Cover for any room this term.'},()=>{
    f.decoy=true;c.log('It has an unfortunate likeness to the real thing.')
  })
  if(room==='Asleep')return
  rigs.forEach(([label,plan,trace,cost,...places],j)=>{
    const fit=places.includes(room),safe=fit||f.decoy||other
    add('rig'+j,label+' • '+plan,{group:'The cupboard',cost,hint:places.join(', ')+'. '+(fit?'Perfect here.':safe?'Covered by '+(f.decoy?'the decoy.':pupils[f.partner]+'.'):'You will leave '+trace+'.')},()=>{
      f.pranked.push(year(f));f.decoy=false
      c.log([
        'When the board swings round the ghost turns out to be the dean in his nightshirt. Someone at the back tries to exorcise him.',
        'There is a cry of surprise, a few bars of a hymn and a noise like an entire congregation being blown down a flight of steps.',
        'The letter is addressed to a statue of St Virga. At lunch, in a hand nobody recognises, an answer arrives.'
      ][j])
      if(!safe){
        f.demerits++;f.extra-=2
        c.log('The prefect spots the '+trace+'. Two points off and a week’s potato duty. The advantage of peeling potatoes downstairs is that you can hear everything.')
        slip(c,'potato','The dean can be heard ordering a new scaffold. The joiner quotes a price for a breakaway trapdoor.')
      } else {
        f.bonus[i]-=2;bond(c,i,-1);c.xp('guile')
        c.log(pupils[i]+' takes the blame. Two points off their score.')
      }
      f.focus=''
    })
  })
}
export function clubScene(c){
  const f=c.f
  if(f.room==='press')return newsScene(f)
  if(f.room==='prank')return prankScene(c)
  if(f.room==='clubs')return 'Bowls on the roof. A printing press in a disused confessional. Inside a big oak cupboard, the school’s entire supply of practical jokes.\n\nBowls victories '+f.wonBowls.length+'/3 • Issues '+f.printed.length+'/3 • Demerits '+f.demerits
}
export function clubs(c,add) {
  const f=c.f
  if(f.room==='press')return news(c,add)
  if(f.room==='prank')return prank(c,add)
  if(f.room!=='clubs')return
  add('bowls','Tower bowls • '+court(f).name,{group:'Roof team',hours:2,hint:'Knock the other player’s bowls down the gutter. Two points for the first win each term.'},()=>{
    f.game=bowls.start(c)
  })
  if(!enrolled(f))return
  for(const [k,label] of [['press','Edit The Gimlet'],['prank','Plan a prank']])add(k,label,{hours:0,group:'After hours'},()=>{
    f.room=k;f.focus='';c.log(k==='press'?'The printer’s devil sticks out a small forked tongue.':'The cupboard will hold three at a squeeze.')
  })
}
