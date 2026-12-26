import {boards,bulbs,mark,stroke,name,shoot,layout,lights,newTable,rollValues} from './ring.mjs'

// One miniature hour per board. Each note is a possible solution, also
// used by the on-demand coach. Alternatives count just the same.
export const rows=[
  {
    title:'The morning loaves',shop:'Bakery',board:0,types:'clay clay clay clay clay clay',order:'AC',note:[2,-2],
    amber:[2,8],blue:[4,6],dark:[],stop:{},
    opening:'On the stroke of six, Kit Butter lifts a board from the oven. She hasn’t put it down since the Reversal. She can stand the heat. She can’t stand the prospect of another Sunday without feeding anybody.',
    clue:'Try two steps up with A. It should touch c, turning the second step blue.',
    end:'She tips an entire week’s wages in rolls into the canal. They float. Dozens of children come to the banks with long forks.'
  },
  {
    title:'School in the yard',shop:'School',board:2,types:'wick fly clay lead clay pearl',order:'BAC',note:[-2,3,-3],
    amber:[1,4,8,12],blue:[5],dark:[6],stop:{2:7},
    opening:'In the playground stands a sheet of window glass. Somebody’s drawn children on it. In the right light they fall across the stones and join in the games.',
    clue:'Only a rolling b can make a blue 5. Give it the last step of C. A carries its own light.',
    end:'The bell rings. Twenty children and six long shadows run out. The master cleans the glass until all that’s left is a chalky, five-fingered print.'
  },
  {
    title:'A boat for two',shop:'Ferry',board:1,types:'coach bird clay top clay clay',order:'ACB',note:[2,-3,4],
    amber:[3,6,7,9],blue:[12],dark:[8],stop:{0:9,1:10},
    opening:'It was pouring when they left the shore. One of them has been asking a question for the last seven years and the other has had plenty of time to think it over. They need a break in the weather.',
    clue:'Get to 9 via the crossing, then give c one step. B jumps occupied streets, even two at a time.',
    end:'“Yes,” comes the voice out of the tank. “I did take it. And I’d do it again if I could once get my hands on a good pair of scissors.” They row out laughing.'
  },
  {
    title:'The bathing machine',shop:'Baths',board:4,types:'bird smoke gilt lead clay fly',order:'BACB',note:[-3,4,2,-1],
    amber:[6,8,11,12],blue:[],dark:[1,9],stop:{0:4,1:7,2:5},
    opening:'The wheels of the ladies’ bathing machine have sunk into the mud. Inside are three old women, a deck of cards and all the money in the borough. A small delegation of creditors stands on the shore.',
    clue:'Use B to push A back to 5. The opposite of 5 is 11. Try putting Gold leaf there, then send A home.',
    end:'The hut rolls to land trailing a length of green weed. Three old women, now in full court dress, go out through the back.'
  },
  {
    title:'The hour on the belt',shop:'Mill',board:3,types:'cat clay coach lead top wick',order:'CABA',note:[4,1,4,-2],
    amber:[1,2,6,11],blue:[9],dark:[3,10],stop:{0:1,1:7,2:11},
    opening:'At the mill a girl reaches out to catch a sleeve in the teeth of the drive. Every Sunday the wheel takes a little more cloth. Stop it before it reaches the cuff.',
    clue:'Play a full stroke with C to send A forward a step. The Cat’s eye jumps across on one, even if someone is waiting there.',
    end:'The girl sits down. For some time the room is very quiet. Then her mother takes a pair of shears from the hook and goes round cutting the sleeves off everybody’s good shirts.'
  },
  {
    title:'The hanging orchestra',shop:'Stage',board:6,types:'clay gilt dye clay bird top',order:'ABCA',note:[-4,2,-3,3],
    amber:[2,3,6,7],blue:[1,10,11],dark:[4],stop:{1:8,2:3},
    opening:'The orchestra plays on a rocking platform. When the note is just right the whole band can fly. They’ve been holding a tremendous long note for fear of what will happen when it ends.',
    clue:'Borrow the blue Swallow to reach 11 on the first shot. On the third roll Blue John keeps the run amber all the way through a collision.',
    end:'They come down at the far end of the pit on a soft hill of overcoats. Only the triangle player is still up there, spinning on his wire.'
  },
  {
    title:'The last lamp',shop:'Polly’s post',board:5,types:'fly smoke dawn pearl bird clay',order:'CABCB',
    note:[3,-4,2,-1,3],amber:[2,4,5,6,8],blue:[7,11],dark:[1],stop:{0:4,2:6,4:7},
    opening:'The watchwoman has been walking the same twelve streets for the best part of a decade. She’s due her day off. Bring the lamps up on her way home and she says she’ll show you what goes on under the clock.',
    clue:'Start by pushing a against c. Go back four with Spark. Morning can light the house beside it, as long as it’s dark.',
    end:'A lamp in a fist the size of a pea. The watchwoman climbs up the overflow and lifts it to your eye. “Polly Eight. That’s my post. Now, who’s got a chair for a working girl?”'
  }
]
export const target=row=>[
  row.amber.length?'Amber '+row.amber.join(', '):'',
  row.blue.length?'blue '+row.blue.join(', '):'',
  row.dark.length?'dark '+row.dark.join(', '):'',
  ...Object.entries(row.stop).map(([i,p])=>mark(i)+' at '+p)
].filter(Boolean).join(' · ')
export function missed(t,row){
  const out=[]
  for(const [colour,k] of ['dark','amber','blue'].entries())for(const p of row[k])if(t.w[p]!==colour)out.push(k+' '+p)
  for(const [i,p] of Object.entries(row.stop))if(t.men[i]!==p)out.push(mark(i)+' at '+p)
  return out
}
export function tryRoll(row,t,j,r,borrow){
  const i='ABC'.indexOf(row.order[j]),types=[...t.types]
  if(borrow)types[i]=borrow
  const reply=shoot({...t,types},i,r)
  reply.t.types=t.types
  return reply
}
export function readBack(row,plays){
  let t=newTable(boards[row.board],row.types.split(' '))
  for(const [j,[r,k]] of plays.entries())t=tryRoll(row,t,j,r,k).t
  return t
}
const part=(row,t)=>'To finish · '+target(row)+'.\n\n'+layout(t)+'. '+lights(t)+' Still needed · '+(missed(t,row).join(', ')||'nothing')+'.'
export function lampScene(f){
  const puzzle=f.puzzle,row=rows[puzzle.id],t=readBack(row,puzzle.plays)
  const j=puzzle.plays.length, guy=row.order[j], i='ABC'.indexOf(guy)
  if(puzzle.rack)return 'Six bulbs · '+t.types.map((k,i)=>mark(i)+' '+name(k)+' — '+bulbs[k][1]).join('\n')+'\n\nYou control capital letters. A collision hands the steps left to the ball you hit. Each step lights the moving ball’s colour. 12 leads back to 1. There is no rain and no scoring here.'
  return [
    row.title+' · '+puzzle.plays.map(([r,k],x)=>row.order[x]+stroke(r)+(k?'*':'')).join(' ')+(guy?' / left '+row.order.slice(j).split('').join(' '):' · out of rolls. Undo or start again.'),
    part(row,t),
    guy?'Flick '+guy+' · '+name(puzzle.borrow||t.types[i])+'. '+bulbs[puzzle.borrow||t.types[i]][1]+' '+(t.board.wash?t.board.rule.split('Rain')[0]+'No rain.':t.board.rule):row.clue
  ].join('\n\n')
}
function complete(c,puzzle,row){
  const f=c.f,id=puzzle.id
  const first=!f.solved.includes(id)
  const unassisted=!puzzle.led&&!puzzle.plays.some(([r,k])=>k)
  if(first){
    f.solved.push(id)
    if(id!==6)f.street.push(id)
    c.xp('lore',2);c.give('coin',3)
    if(id===6){
      f.polly=true;c.mark('watch','Brought the little watchwoman up for air');c.give('mastersLamp')
    }
  }
  if(unassisted&&!f.clean.includes(id)){
    f.clean.push(id)
    if(f.clean.length===rows.length){
      c.give('mastersHour');c.mark('folio','Rebuilt seven hours by hand')
      c.log('Illi cuts a tiny sliver off the glass that covered the city. It keeps the warmth of all seven hours.')
    }
  }
  c.log((first?row.end+' Three coin. '+(id===6?'Polly leaves you her lamp. Meet her at the Smoke Parlour.':row.shop+' joins the little street. '):'The clock turns a whole hour without catching.')+(unassisted?' A clean plate.':''))
  f.puzzle=null
}
function flick(c,puzzle,row,r,led=false){
  const k=puzzle.borrow
  puzzle.plays.push([r,k])
  puzzle.borrow=''
  if(led)puzzle.led=true
  const t=readBack(row,puzzle.plays)
  c.log(row.order[puzzle.plays.length-1]+stroke(r)+(k?' with '+name(k):'')+'. '+lights(t))
  if(puzzle.plays.length===row.order.length){
    if(!missed(t,row).length)complete(c,puzzle,row)
    else{
      c.f.tried[puzzle.id]=true
      c.log('One of the lamps gutters. Illi can call you through her line from the start. Undo as many shots as you like.')
    }
  }
}
export function lampActions(c,add){
  const f=c.f,p=f.puzzle,row=rows[p.id],j=p.plays.length,t=readBack(row,p.plays)
  if(p.rack){
    add('lower','Put the glass down',{hours:0},()=>{p.rack=false;c.log('Your hand returns to the rail.')})
    return
  }
  if(j<row.order.length){
    for(const r of rollValues){
      const next=tryRoll(row,t,j,r,p.borrow),diff=missed(next.t,row)
      add('flick'+r,'Roll '+row.order[j]+' '+stroke(r),{group:'Clockwork',hours:0,
        hint:next.trail+' · '+(diff.length?'Need '+diff.join(', '):j===row.order.length-1?'Completes the hour.':'All in place, hold until the end.')},()=>flick(c,p,row,r))
    }
    if(!p.plays.some(([r,k])=>k)){
      for(const k of new Set(f.rack))if(k!==p.borrow&&k!==t.types['ABC'.indexOf(row.order[j])])
        add('loan'+k,'Borrow '+name(k),{hours:0,group:'Replace one shooter for one roll',hint:bulbs[k][1]+' Costs a clean plate.'},()=>{p.borrow=k;c.log('Illi holds the original up to the light.')})
      if(p.borrow)add('original','Put back the original',{hours:0},()=>{p.borrow='';c.log('You put your own glass away.')})
    }
  }
  const learn=f.tried[p.id]||c.rank('lore')>=3||f.school
  const prefix=p.plays.every(([r,k],i)=>!k&&r===row.note[i])
  if(learn&&prefix&&j<row.order.length&&!p.borrow)add('coach','Take Illi’s next shot · '+row.order[j]+stroke(row.note[j]),{hours:0,group:'Help',hint:'No clean plate on a guided attempt. All street rewards still apply.'},()=>flick(c,p,row,row.note[j],true))
  else if(!learn)add('tip','Ask for a clue',{hours:0,group:'Help',hint:'After a missed hour Illi can show the whole line.'},()=>c.log(row.clue))
  add('lens','Check the six bulbs',{hours:0,group:'Help'},()=>{p.rack=true;c.log('A little pair of lenses swings down.')})
  if(j){
    add('undo','Take back one roll',{hours:0,group:'Clock'},()=>{p.plays.pop();p.borrow='';if(!p.plays.length)p.led=false;c.log('A back tooth clicks.')})
    add('wind','Start this hour again',{hours:0,group:'Clock',hint:learn?'Start fresh or follow Illi.':''},()=>{p.plays=[];p.borrow='';p.led=false;c.log(row.opening)})
  }
  add('quit','Put the hour aside',{hours:0,group:'Clock',hint:'Discard this attempt. Walking away instead keeps it.'},()=>{f.puzzle=null;c.log('The clock comes to a stop.')})
}
