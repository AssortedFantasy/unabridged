// The lodging-house toy. Slide whole lines in either axis, backwards and
// forwards through the same 4×4 streets. A correct emptying is the proof.
import {moveName,lineCells} from './board.mjs'
const lessons=[
  {name:'Three rooms',b:'0000100200300000',doors:[5,15,2],way:'48f2f5'},
  {name:'The Lent house',b:'0610407200000350',doors:[4,11,14,9,6,1,2],way:'f1702c661b216392eb4'}
]
const memories=[
  'The kitchen. “I burned my hand when I was five.” Seven palms turn up. Each has the same white leaf in it.',
  'The alley door. Here the boy from the shop used to ask Mina for her button money. “When I refused him he asked for a kiss.” Six of them go red. One looks out into the street for a moment.',
  'The washhouse. Only two of them remember the fires. One remembers a yellow blanket going in through a window and the other remembers getting under it.',
  'The blue stairs run right up to the bath. At this door two women start to speak and stop. One takes the other’s hand. “We can leave that one where it is.”',
  'Up on the roof you could dry a whole wardrobe. A sheet, a sock, a pennant of surrender. Mina the champion once tried to sail the house away by hanging out everything she owned.',
  'A small sound comes from the sewing room. The mother with her great scissors cutting up the father’s good coat for his funeral, so none of them would have to move his arms.',
  'The parlour. On the table stands a little lodging house, its roof lifting to show a smaller one inside. “How many of us were there that day?” Two remember coming downstairs and meeting themselves halfway.'
]
const dir=m=>moveName(m%8,m<8?1:2)
function slide(board,m){
  const cells=lineCells(m%8,m<8?1:2),b=board.split('')
  const out=Number(b[cells[3]])
  for(let i=3;i>0;i--)b[cells[i]]=b[cells[i-1]]
  b[cells[0]]='0'
  return {board:b.join(''),out}
}
function state(h){
  let b=lessons[h.stage].b
  for(const m of h.path)b=slide(b,parseInt(m,16)).board
  return b
}
export function houseScene(c){
  const h=c.f.house,lesson=lessons[h.stage],b=state(h)
  const grid=[0,4,8,12].map((j,i)=>String(i+1)+'  '+Array.from(b.slice(j,j+4),k=>'·①②③④⑤⑥⑦'[k]).join(' ')).join('\n')
  const targets=lesson.doors.map((m,i)=>b.includes(String(i+1))?(i+1)+' exits '+dir(m):'').filter(Boolean)
  return lesson.name+' · '+h.path.length+(h.path.length===1?' slide':' slides')+(h.stage&&c.f.best?' · best '+c.f.best:'')+
    '\n   A  B  C  D\n'+grid+'\n'+(targets.join(' · ')||'Everyone out.')+
    '\nSlide any row or column one place, including the gaps. Only the right door will open. Repeats allowed. Undo freely.'
}
export function beginHouse(c,add){
  const f=c.f
  if(!f.heard)return
  add('toy',f.house?'Resume the sliding house':'Lift the roof off Mina’s house',{hours:0,group:'On the landing',
    hint:'Solo puzzle. Send the occupants through the right doors. No stake.'},()=>{
    f.house??={stage:f.trained?1:0,path:''}
    f.playHouse=true
    c.log(f.trained?'The seven remember this house differently. Move the rooms until each woman reaches a door she knows.':
      'Under the champion’s bed is a model of the house she grew up in. As you slide the little rooms about, three cousins in yellow appear at the windows. “First, get them out before supper.”')
  })
}
export function houseActions(c,add){
  const f=c.f,h=f.house,b=state(h),data=lessons[h.stage]
  if(!/[1-7]/.test(b)){
    if(!h.stage)add('all','Set out the seven women',{hours:0},()=>{
      f.trained=true
      f.house={stage:1,path:''}
      c.log('The cousins go in to supper. No one has taken the roof off the big house for fifteen years. “Each of us was there, once,” says a voice behind you.')
    })
    else add('closeHouse','Put the roof back',{hours:0,hint:'Keep your record of '+h.path.length+' slides. Nineteen or fewer earns the house key.'},()=>{
      f.best=Math.min(f.best||Infinity,h.path.length)
      f.playHouse=false;f.house=null
      if(!c.done('draughts:house')){
        c.mark('house','Found seven ways out of the Lent house')
        c.give('coin',9);c.xp('lore',3)
        c.log('A woman lifts the model. On its underside, under a piece of baize, is the only surviving photograph of the family. There are seven little girls in the picture. “I did tell him we were sisters,” says one of them. “We’d been using the mattress on our own for years before Gideon came.”')
      }else c.log('A great many voices are coming up the stairs. In a minute they will all want to play it again.')
      if(f.best<=19&&!c.done('draughts:latch')){
        c.mark('latch','Emptied the Lent house in nineteen slides or fewer')
        c.give('draughtsLatch')
        c.log('A small brass latchkey falls out. “The bedroom’s yours while you’re here. Come in by the washhouse if you’re late.”')
      }
    })
  }else if(h.path.length<64){
    for(let m=0;m<16;m++){
      const {board,out}=slide(b,m)
      if(board===b)continue
      const wrong=out&&data.doors[out-1]!==m
      add('slide'+m,dir(m)+(out&&!wrong?' · let '+out+' out':''),{
        group:m<8?'Slide a row':'Slide a column',hours:0,disabled:wrong?'Needs '+dir(data.doors[out-1]):'',
        hint:out&&!wrong?'Door '+out:lineCells(m%8,m<8?1:2).map(i=>board[i]==='0'?'·':board[i]).join(' ')+' from entry to exit'
      },()=>{
        h.path+=m.toString(16)
        c.log(dir(m)+(out?' · '+(h.stage?memories[out-1]:'A cousin runs out into the yard.'):''))
        if(h.path.length===64)c.log('No more room on the slate. Undo a slide or start again.')
      })
    }
  }
  if(h.path){
    add('lift','Undo one slide',{hours:0},()=>{h.path=h.path.slice(0,-1);c.log('Back one.')})
    add('resetHouse','Put everyone back',{hours:0},()=>{h.path='';c.log('All home again.')})
  }
  if(/[1-7]/.test(b))add('point','Read a pencilled hint',{hours:0,hint:'One known solution, starting from the original layout.'},()=>{
    let i=0
    while(i<h.path.length&&data.way[i]===h.path[i])i++
    const how=h.path.length-i
    c.log((how?'Undo '+how+' to return to the pencil line. ':'')+'The next arrow is '+dir(parseInt(data.way[i],16))+'.')
  })
  add('cover','Leave the house set',{hours:0},()=>{f.playHouse=false;c.log('You lay a cloth very gently over the roof.')})
}
