import {boards,bulbs,name,rack,mark,ring,layout} from './ring.mjs'
import {people} from './people.mjs'
import {challenge} from './smoke.mjs'

const jobs=[
  ['lead','iron','Illi gives you a little ladle. The weight goes in before the glass.'],
  ['fly','oil','You heat a needle and let a spark drop into the oil, then cap the well.'],
  ['pearl','salt','Three dips in brine and a milk white skin forms on the puddle.'],
  ['coach','wood','You whittle an axle and fire a little flange on each side of the ball.'],
  ['cat','gem','You cut a channel through the heart of the gem. Someone looks back.'],
  ['bird','cloth','The linen burns away to leave a little nest of bubbles.']
]
const alternates=[
  ['cat','stoneMalachite','The green rings line up like a target.'],
  ['lead','stoneHematite','You polish the rusty stone until the big lamp appears in it.'],
  ['bird','silkTram','You work a little cradle of silk into the mould.'],
  ['dye','silkOrganzine','The vat blue never washes out. You leave a thumbprint of it on the ceiling.']
]
export function benchScene(f){
  const s=f.work
  const now=f.rack.map((k,i)=>mark(i)+' · '+name(k)+' — '+bulbs[k][1]).join('\n')
  if(s==='grind')return 'Make each pattern once. Fit as many copies as you like. The Stone Register’s ribbon malachite or kidney ore can replace a gem or iron. From Ninth Daughter Mill bring tram silk for a Swallow or blue organzine for a Blue John.'
  if(s==='carve'||s==='field'||s==='number'||s==='invite')return boardScene(f)
  return now+'\n\n'+(s==='rack'?'Choose a pattern for '+mark(f.slot)+'. Duplicates allowed.':'Your turn order repeats twice. Fit new patterns, grind your own or visit the clubs to win their tricks.')+(f.match?' The game in progress keeps its original rack.':'')
}
const control=(c,add,id,label,s,hint='',fn=()=>{})=>add(id,label,{hours:0,hint},()=>{c.f.work=s;fn();c.log(label+'.')})
function fit(c,add){
  const f=c.f
  f.stock.forEach((k,i)=>{
    if(k===f.rack[f.slot])return
    add('fit'+k,'Fit '+name(k),{hours:0,hint:bulbs[k][1],group:i<6?'First tray':'Second tray'},()=>{
      f.rack[f.slot]=k;f.work='main';c.log(name(k)+' goes in the '+mark(f.slot)+' socket.')
    })
  })
}
export function benchActions(c,add){
  const f=c.f
  if(f.work!=='main')control(c,add,'bench','Back to the bench','main')
  if(f.work==='main'){
    for(let i=0;i<3;i++)control(c,add,'set'+i,'Change '+mark(i)+' · '+name(f.rack[i]),'rack','',()=>{f.slot=i})
    control(c,add,'grind','Grind new patterns','grind')
    control(c,add,'carve','Cut a house board','carve','Copy any of the seven tables, change its rules and invite rivals.')
    if(!f.kit)add('kit','Borrow the grinding tools',{hours:0,hint:'Three practice blanks. Make up to three ordinary patterns without materials.'},()=>{
      f.kit=true;f.blanks=3
      c.log('Illi puts three old marbles on the bench. “No one’s won anything with these since my mother was in short skirts. See what you can get out of them.”')
    })
    return
  }
  if(f.work==='rack')return fit(c,add)
  if(f.work==='grind'){
    for(const [k,item,prose] of jobs.concat(alternates)){
      if(f.stock.includes(k)||!c.items[item]||item.startsWith('s')&&item!=='salt'&&!c.state.bag[item])continue
      const free=f.blanks>0&&jobs.some(([a,b])=>a===k&&b===item)
      add('make'+item,'Grind '+name(k)+(free?' · blank '+f.blanks+' left':''),{
        cost:free?{}:{[item]:1},group:jobs.some(x=>x[1]===item)?'Standard patterns':'Local materials',
        hint:bulbs[k][1]+(free?' Uses one practice blank.':'')
      },()=>{
        if(free)f.blanks--
        f.stock.push(k);c.xp('craft',1)
        c.log(prose+' You can now fit '+name(k)+' in any socket.')
      })
    }
    if(jobs.every(([k])=>f.stock.includes(k))&&!f.stamp)add('seal','Stamp the six patterns',{hint:'Complete the bench apprenticeship.'},()=>{
      f.stamp=true;c.mark('glass','Cut six patterns in the smoke parlour');c.give('mastersWheel')
      c.log('The woman at the next wheel has been watching for some time. She takes her foot off the treadle and unhooks a leather sling of little files. “You’ll need these for the fine work.”')
    })
    return
  }
  boardActions(c,add)
}
export function copyBoard(board){
  return {title:'House board',men:[...board.men],fair:[...board.fair],holes:board.holes?[...board.holes]:[],tar:board.tar?[...board.tar]:[],wash:!!board.wash,rule:board.rule}
}
function update(b){
  b.rule=[
    b.holes.length?'Cross once between '+b.holes.join(' and ')+'.':'',
    b.tar.length?'Stop on '+b.tar.join(' or ')+'.':'',
    b.wash?'Rain after the first two fairs.':''
  ].filter(Boolean).join(' ')||'No street tricks.'
}
function boardScene(f){
  const b=f.board
  return b.title+' · '+b.rule+'\n\n'+layout(b)+'. Fairs · '+[0,2,4].map(i=>b.fair.slice(i,i+2).join(' and ')).join(' / ')+'.\n\n'+
    (f.work==='invite'?'Choose a guest for a private game. No purse, records or club tricks. Your rack · '+rack(f.rack)+'.':f.work==='field'?'Choose a pair of windows to move together.':f.work==='number'?'Choose a first window, then a second. '+(f.pin?'First · '+f.pin+'.':''):'Rotate the starting places, move pairs of marks or start over with a different table.')
}
const zones=[['holes',0,'Crossing'],['tar',0,'Paste'],['fair',0,'First fair'],['fair',2,'Second fair'],['fair',4,'Last fair']]
function boardActions(c,add){
  const f=c.f,b=f.board
  if(f.work!=='carve')control(c,add,'homeboard','Back to the board','carve')
  if(f.work==='carve'){
    if(!f.match)control(c,add,'invite','Invite a player','invite','Practice only. No stakes.')
    control(c,add,'rotate','Advance all six starts by one','carve','',()=>{b.men=b.men.map(x=>ring(x+1))})
    control(c,add,'fairs','Move a pair of marks','field')
    control(c,add,'rain',b.wash?'Keep lights after fairs':'Add rain after fairs','carve','',()=>{b.wash=!b.wash;update(b)})
    add('title','Name the board',{hours:0,input:{label:'House board',initial:b.title,limit:32}},answer=>{b.title=answer||'House board';c.log('The name goes on the rim.')})
    boards.forEach((src,i)=>add('press'+i,'Copy '+src.title,{hours:0,hint:'Replace the house board. '+src.rule,group:'New impression'},()=>{
      f.board=copyBoard(src);c.log('A little oil helps the paper take the marks.')
    }))
  }
  if(f.work==='field'){
    zones.forEach(([k,offset,label],i)=>{
      control(c,add,'pair'+i,label+' · '+(b[k].slice(offset,offset+2).join(', ')||'absent'),'number','',()=>{f.field=i;f.pin=0})
      if(k!=='fair'&&b[k].length)control(c,add,'omit'+i,'Remove '+label.toLowerCase(),'carve','',()=>{b[k]=[];update(b)})
    })
  }
  if(f.work==='number'){
    const [k,offset]=zones[f.field], other=k==='tar'?b.holes:k==='holes'?b.tar:[]
    for(let p=1;p<=12;p++){
      add('pin'+p,'Window '+p,{hours:0,group:p<=6?'Near side':'Far side',disabled:p===f.pin?'First mark.':other.includes(p)?'Crossings and paste cannot overlap.':''},()=>{
        if(!f.pin){f.pin=p;c.log('A pin holds the first end of the string.')}
        else{b[k].splice(offset,2,f.pin,p);f.pin=0;update(b);f.work='carve';c.log('You draw a fine line between them.')}
      })
    }
  }
  if(f.work==='invite')people.forEach(p=>{
    if(p.id===8&&!f.polly||p.id>8&&!f.procession.includes(p.id))return
    add('guest'+p.id,'Invite '+p.name,{group:p.id<5?'By the door':'By the window',hint:rack(p.rack)+'. '+p.style},()=>{
      challenge(c,p.id,false,copyBoard(b))
      c.f.match.t.board.title=b.title
    })
  })
}
