import {begin,finish,fail,titles,names,keys} from './common.mjs'

// Footwork changes momentum. The wind changes position.
const stairs=[
  {title:'Two empty pails',wind:[0,1,-1,-1,0,1],marks:[0,0,1,0,-1,0],goal:0,
   story:'“Why walk the steps with empty pails?” The abbot looks at his hands as if you’d asked him a very difficult question. “Mostly on account of the holes.”',
   end:'The pails are hanging perfectly still. You can see through the holes to the meadow half a mile below.'},
  {title:'A bowl of bitter tea',wind:[1,1,-2,0,1,0,1,-1],marks:[0,1,0,-1,0,-1,0,0],goal:1,
   story:'Mallow rests a bowl in the hollow of your collarbone. “There’s a man at the top who hasn’t had a decent cup in eleven years.”',
   end:'A man in an old green cloak takes a mouthful, makes a face and hands the bowl back. Mallow puts his hands on his hips. “There’s no pleasing my brother.”'},
  {title:'The copper coffin',wind:[-1,0,2,0,-1,-1,2,-2,1,1],marks:[-1,0,1,0,0,-1,1,0,-1,0],goal:0,
   story:'The coffin weighs no more than a second coat. In the narrowest part of the stair a breath of wind gets under the lid and nearly takes you over the side.',
   end:'There is a narrow bed of grass cut to the exact size of the coffin. The abbot fits it in and lies down inside. His breathing slows to the pace of the clouds. The whole hillside seems to settle an inch lower.'}
]
const signed=n=>n>0?'+'+n:String(n)
const arrow=n=>n<0?'←'+(-n):n>0?'→'+n:'·'
const jobs=[['left','Lean left',-1],['even','Hold your lean',0],['right','Lean right',1],['stop','Plant both heels',null]]
function chartStep(b,g){
  const ahead=b.wind.map((n,i)=>arrow(n)+(b.marks[i]<0?' L':b.marks[i]>0?' R':'')).slice(g.path.length)
  return 'Tread '+(g.path.length+1)+'/'+b.wind.length+' • Position '+signed(g.x)+' • Lean '+signed(g.v)+' • Heel stops '+g.stops+'\nWind and gates • '+ahead.join(' / ')+'\n\nStay between −2 and +2. Add your new lean and the wind to your position. Lean persists, limited to ±2. Both heels reset it to zero. L requires a negative landing, R a positive one. Finish at '+signed(b.goal)+'.'
}
function chooseStep(c,add,b,g){
  const j=g.path.length
  for(const [id,label,d] of jobs){
    if(d===null&&!g.stops)continue
    const v=d===null?0:Math.max(-2,Math.min(2,g.v+d)),x=g.x+v+b.wind[j],mark=b.marks[j]
    const risk=Math.abs(x)>2?'Off the edge.':mark*x<=0&&mark?'Miss the gate.':j===b.wind.length-1&&x!==b.goal?'Miss the landing.':''
    add(id,label,{hours:0,group:'Footwork',hint:'Lean '+signed(v)+', land at '+signed(x)+'. '+risk},()=>{
      if(risk)return fail(c,risk+' A guide rope catches you by the belt. Mallow pays out enough slack for you to walk back down.')
      g.path.push([g.x,g.v,g.stops])
      g.x=x;g.v=v;if(d===null)g.stops--
      if(g.path.length===b.wind.length)return finish(c,0,g.n,b.end)
      c.log('You land at '+signed(x)+'. '+(v?'Your body would like to go on.':'The little bone at the back of your heel meets the stone.'))
    })
  }
}

const baths=[
  {title:'The common tub',size:[8,5,3],goal:[4,4,0],start:[8,0,0],max:10,
   story:'“They’re married,” says Hett. “They hate each other. They’re entitled to the same amount of water.” Behind a screen two people have begun to undress with great mutual indignation.',
   end:'Two splashes, almost at the same time. Hett has you put your cheek to the partition. On the other side someone has begun to sing.'},
  {title:'The winter sluices',size:[10,7,3],goal:[5,5,0],start:[10,0,0],max:11,
   story:'Ice forms in the channels as you watch. Hett has put the two wettest shepherds in charge of keeping each other awake.',
   end:'You take off your boots and sit between the shepherds. Someone lends you a clean pair of feet, or at any rate that’s what it feels like.'},
  {title:'Four directions',size:[11,7,4,3],goal:[2,2,4,3],start:[11,0,0,0],max:9,blocked:['02','20','13','31'],
   story:'The floor plan under the baths is a diagram of a human heart. “See how those four rooms are joined? A long time ago we were going to make a fifth.”',
   end:'For a moment the water is still in all four chambers. Then something below the floor gives one enormous beat. Hett lets out the thin, furious cry of a woman who has just laid eyes on someone she thought was dead.'}
]
const bathNames=['Hill','Goat','Sun','Ear']
const volumes=xs=>xs.map((n,i)=>bathNames[i]+' '+n).join(' / ')
function chartBath(b,g){
  return 'Flow '+(g.path.length+1)+'/'+b.max+'\nNow • '+g.line.map((n,i)=>bathNames[i]+' '+n+'/'+b.size[i]).join(' • ')+'\nGoal • '+volumes(b.goal)+'\n\nRun water from one bath to another until the source empties or the receiving bath fills.'+(b.blocked?' Only neighbouring baths connect. Ear and Hill share a wall.':'')+' Undo a flow to try another arrangement.'
}
function chooseBath(c,add,b,g) {
  for(const [i,n] of g.line.entries())for(const [j,used] of g.line.entries()){
    const q=Math.min(n,b.size[j]-used)
    if(i===j||!q||b.blocked?.includes(String(i)+j))continue
    const next=g.line.slice()
    next[i]-=q;next[j]+=q
    add('run'+i+j,bathNames[i]+' → '+bathNames[j]+' ('+q+')',{hours:0,group:'Sluices',hint:volumes(next)},()=>{
      c.log('A cough of steam. '+volumes(next)+'.')
      update(c,b,g,next,'Hett sticks a finger in the water. “Cold.”')
    })
  }
}

const rings=[
  {title:'A debt at the ford',start:[2,1,2],goal:[0,2,3],turn:[[1,1,0],[0,1,1],[0,0,1]],max:6,
   rows:[['The ferryman','The tide','The widow','The fox'],['pays','forgives','carries','collects'],['the debt','his shadow','her shoes','the creditor']],
   story:'“A man took a loan to buy a boat. His creditor came to the river, looking for his money. The man had none to give. Yet the creditor arrived dry.”',
   clue:'Who had a boat? What did he do for the man who held the note?',
   end:'Flint reads the sentence aloud. “The other answer, of course, is that the river froze. A pity we didn’t have room for it on the brass.”'},
  {title:'The sick room',start:[0,0,3],goal:[3,2,0],turn:[[1,0,-1],[1,1,0],[0,-1,1]],max:7,
   rows:[['A healer','A name','A fever','A witness'],['buys','brings','shares','forgets'],['the silence','the blame','the roof','the bowl']],
   story:'“For ten days a dying woman asked everyone who came to her bed to tell her what lay beyond it. On the last day she asked one of them to stay.”',
   clue:'Choose the one who simply saw. Split between them the thing left when there are no answers.',
   end:'“My mother,” Flint says. She polishes the circle with a piece of scrap leather. You stay.'},
  {title:'The fifth chamber',start:[2,2,1],goal:[2,0,1],turn:[[1,1,-1],[1,-1,0],[0,1,1]],max:7,
   rows:[['An apprentice','The earth','An order','A promise'],['keeps','turns','swallows','opens'],['its word','a prisoner','a door','its heat']],
   story:'“Our founder gave himself to the hill to stop a flood of boiling water. His disciples made a house over him. In the oldest account the subject of the sentence is still plural.”',
   clue:'Choose the brotherhood, then the verb that also means to preserve. What is a man who cannot leave?',
   end:'The brass splits down the middle. Underneath, in a hand as neat as stitching, somebody has written PLEASE TURN ME OVER.'}
]
const words=(b,a)=>a.map((v,i)=>b.rows[i][v]).join(' ')+'.'
function chartRing(b,g){
  return 'Turn '+(g.path.length+1)+'/'+b.max+' • '+words(b,g.line)+'\n\n'+b.story+' '+b.clue+'\n\n'+b.rows.map((r,i)=>['Outer','Middle','Inner'][i]+' • '+r.join(' / ')).join('\n')+'\n\nTurn a ring one step. Linked rings may follow or reverse. The sentence reads from the outside in. Match the gloss before the brass cools.'
}
function chooseRing(c,add,b,g) {
  b.turn.forEach((a,i)=>{
    for(const sign of [1,-1]){
      const next=g.line.map((n,j)=>(n+a[j]*sign+4)%4)
      add((sign===1?'cw':'cc')+i,['Outer','Middle','Inner'][i]+(sign===1?' ↻':' ↺'),{hours:0,group:'The brass wheel',hint:words(b,next)+' '+a.map(v=>arrow(v*sign)).join(' ')},()=>{
        c.log(words(b,next))
        update(c,b,g,next,'The pins shrink in their sockets and everything comes loose at once.')
      })
    }
  })
}
function update(c,b,g,line,error){
  g.path.push(g.line);g.line=line
  if(line.every((n,i)=>b.goal[i]===n))return finish(c,g.i,g.n,b.end)
  if(g.path.length===b.max)fail(c,error)
}
const lessons=[stairs,baths,rings]
const descriptions=['Walk a stair in a crosswind. Control your persistent lean.','Share hot water between unmarked baths.','Recover a sentence from three linked rings.']
export const grounds=['mkSteps','mkBath','mkWheel']
export function startTraining(c,i,n) {
  const b=lessons[i][n]
  begin(c,'lesson',{i,n,path:[],x:0,v:0,stops:2,line:b.start?.slice()||[]})
  c.log(b.story)
}
export function training(c,add,i){
  const f=c.f
  lessons[i].forEach((b,n)=>{
    if(f.depth[i]<n)return
    add(keys[i]+n,(n<f.depth[i]?'Repeat • ':'Learn • ')+b.title,{group:n<f.depth[i]?'Rehearse':names[i],hours:2,hint:descriptions[i]},()=>startTraining(c,i,n))
  })
}
export function lessonScene(g) {
  const b=lessons[g.i][g.n]
  return titles[g.i]+' • '+b.title+'\n'+[chartStep,chartBath,chartRing][g.i](b,g)
}
export function chooseLesson(c,add,g) {
  const b=lessons[g.i][g.n]
  ;[chooseStep,chooseBath,chooseRing][g.i](c,add,b,g)
  if(g.path.length)add('back','Undo the last move',{hours:0,group:'Rehearse'},()=>{
    const old=g.path.pop()
    if(!g.i){g.x=old[0];g.v=old[1];g.stops=old[2]}else g.line=old
    c.log('You take the teacher’s hand. “Once more from here.”')
  })
}


