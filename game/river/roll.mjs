import {books,voices} from './libretto.mjs'
import {name,signed,titles} from './song.mjs'
import {trace,houses,note} from './echo.mjs'
import {stars,gifts} from './stars.mjs'

// Six scutes in circular order, one for each pilot. Crown and its two
// neighbours are dry, belly and its two neighbours wet. Household #g is
// offered on the return through book g. The only committed roster is f.town.
export const loads=[
  ['The first eggs','The sky full of wood smoke. The cattle all the way down to the water. Under them the first glittering cloud of eggs, minute globes as clear as the inside of an eye. Carry some with you. Give the old cow one more chance at a large family.',
    'A few thousand cool little lamps under the water. As you go by they turn, each with one eye fixed on you.',
    'The eggs go on gliding down the river in their thousands, heading for the open sea.'],
  ['Tenement','The floors of these houses were laid with holes in the boards to pass up the dinner through. Now, through each small square, a different family is looking down into the water. They have brought the deeds.',
    'The middle floor of a five-storey building lands on you. About half a minute later there is a shout for hot water from an upper window.',
    'A window shuts and the houses settle gently back on their piles. Two children put their legs out of the hole in the floor.'],
  ['Oyster ground','All the unsold medicine runs off the quay into the soft beds of the river where an old community of shellfish have been keeping themselves to themselves. One of them is big enough to swallow the lamp.',
    'Little white mouths go opening and shutting on your side. For the first time in a century the water runs clear as far down as the bed of the Min.',
    'A few fathoms of sandy bottom rise, turn slowly over and go back to sleep in the mud.'],
  ['Field kitchen','A man on a stretcher, a woman on a stretcher, a trestle table for four hundred, a six-piece band, a gramophone worked by a dog. A smell of onions. The whole wedding party of the war.',
    'A voice on your back asks if there are any more for the first sitting. You hear a sound you have not heard on this passage before. The rattle of good china.',
    'The cooks light the same two fires on the same two banks and stretch a great long white table between.'],
  ['Cold spring','A girl in a bathing suit, quite bald, comes riding up through the floor of the old road on a column of white bubbles. Behind her a troop of women of all ages, carrying between them the source of the Min in a length of pipe.',
    'They open the stopcock. All the little creatures in your wake stand very still with their mouths open in the fresh cold stream.',
    'The swimmers send the water back under the glass. There will be green grass in every crack by morning.'],
  ['Night watch','A small light shines through old bone. Men with black lanterns, walking the edge of the upper jaw, getting the last of the young out of the way of the breakers. They see you. One by one they raise their lights.',
    'The bell of the night watch goes up. At the end of a long watch a man who has been at sea for the whole of his life undresses very slowly, top to toe, before crawling into bed.',
    'The lamp recedes. Someone will always be here to put it out and light it again.']
]
export const indexes=[0,1,2,3,4,5]
const wrap=i=>(i+6)%6
const distance=(a,b)=>Math.min(wrap(a-b),wrap(b-a))
const role=['all-weather berth','−1 turn cost at crown','remember anywhere wet','cover one at belly']
const trade=(f,i)=>f.history[i].heir%4
const voice=(f,i)=>name(f.history[i].heir)
const water=(crown,i)=>distance(i,crown)>=2
const wantsWater=g=>g%2===0
const medium=g=>wantsWater(g)?'wet':'dry'
const deck=(f,r)=>r.board.map((h,i)=>r.berth===i?r.g:h)
const canKeep=(f,h,i,a)=>trade(f,i)===0||wantsWater(h)===water(a,i)
const price=(f,r,a,reverse)=>{
  const d=f.history[r.g].port
  const dist=distance(wrap(r.crown+d),a)
  return Math.max(0,(reverse?Math.min(dist,distance(wrap(r.crown-d),a)):dist)-Number(trade(f,a)===1))
}
const supply=f=>3+f.history.reduce((n,h)=>n+h.knots,0)+Number(f.net)*2
const draft=(c,r,a)=>{
  const f=c.f,keel=wrap(a+3),board=deck(f,r)
  const cost=price(f,r,a,c.done('after:sounding'))
  const ash=trade(f,keel)===3
  const exposed=indexes.filter(i=>board[i]>=0&&!canKeep(f,board[i],i,a))
  const unprotected=exposed.slice(Number(ash))
  const tied=r.cover?Math.min(Math.max(0,r.knots-cost),unprotected.length):0
  const gone=unprotected.slice(tied)
  const memory=keel===r.g||(trade(f,r.g)===2&&water(a,r.g))
  return {board,keel,cost,exposed,tied,gone,memory}
}
const report=(c,r,a)=>{
  const p=draft(c,r,a)
  const loss=p.gone.map(i=>loads[p.board[i]][0])
  return 'Roll '+p.cost+' · Cover '+p.tied+(p.memory?' · Memory':'')+(loss.length?' · Ashore: '+loss.join(', '):'')
}
export function startRun(f){
  const crown=2
  f.run={g:5,crown,aim:wrap(crown+f.history[5].port),knots:supply(f),board:indexes.map(()=>-1),berth:-1,cover:true,mem:[],swap:-1,help:false}
}
export function onFish(c){
  const f=c.f,r=f.run
  if(r.help)return 'You are the last child of a fish as big as a town. The Min is taking you back through the six times your mother came home. Bring the waiting households along or let them settle on shore. Each passage is a rehearsal until you wake.\n\nYour coat is six plates in a ring. Pick the plate to wear at the top. The crown and its two neighbours will be dry. The opposite three will be wet. Choose a free berth for the new household. Move old ones for one knot a swap.\n\nThe port you chose in each year rolls you left, level or right. Every step away from that roll costs a knot. Cover spends one more per household in the wrong half, in plate order. Otherwise they go ashore. Change the roll or berth freely before swimming.\n\nPut the pilot of this year at the belly to remember their life. Little pilots need only get wet. Your last roll becomes the plan of the new town. A dry house on an all-weather plate can live underwater.'+
    (c.done('after:sounding')?'\n\nThe Aul pilots can reverse any current for you. The cheapest way is used automatically.':'')
  if(r.g<0)return accounts(f,r)+'\n\nThe great length of you uncoils in the sea. Somewhere in the new silence is a little knock. Twice against the wood, and a third time towards morning.\n\nWake to settle these households for good, or go back for another run. Those ashore keep their own homes.'
  const g=r.g,p=draft(c,r,r.aim),d=f.history[g].port
  const listing=indexes.map(i=>{
    const spot=i===r.aim?'Crown':i===p.keel?'Belly':water(r.aim,i)?'Wet':'Dry'
    const h=p.board[i],l=h>=0?loads[h][0]+' ('+medium(h)+')':'—'
    const note=p.gone.includes(i)?' → shore':p.exposed.includes(i)?' · covered':''
    return (i+1)+' '+voice(f,i)+' · '+spot+' · '+l+note+' · '+role[trade(f,i)]
  })
  return 'Year '+g*28+' · '+books[g].title+' · '+titles[d+1]+' rolls '+signed(d)+' from plate '+(r.crown+1)+'. '+r.knots+' knots.\n\n'+
    loads[g][0]+' · Needs '+medium(g)+'. '+loads[g][1]+(g===5?' '+trace(f.history[g],g):'')+'\n'+
    'They can teach you the '+gifts[g][0].toLowerCase()+' for a kite. Bring them or find them later at '+c.place(stars[g][0]).name+'.\n\n'+listing.join('\n')+'\n\n'+
    'Recall '+voice(f,g)+' at '+(trade(f,g)===2?'any wet plate':'the belly')+'. '+report(c,r,r.aim)+'.\n'+
    (r.swap>=0?'Choose a second plate for the swap.':r.berth<0?'Set the crown, then choose a berth. With no berth this group stays ashore.':'Ready to swim. Check the roll and any losses first.')
}
export function accounts(f,r){
  const afloat=r.board.filter(i=>i>=0).map(h=>loads[h][0])
  const land=indexes.filter(h=>!r.board.includes(h)).map(h=>loads[h][0])
  return 'Afloat · '+(afloat.join(', ')||'open water')+'\nAshore · '+(land.join(', ')||'none')+'\nRemembered · '+(r.mem.map(i=>voice(f,i)).join(', ')||'none')
}
function swim(c){
  const f=c.f,r=f.run,g=r.g,p=draft(c,r,r.aim)
  r.knots-=p.cost+p.tied
  r.board=p.board;r.crown=r.aim
  const text=[]
  for(const i of p.gone){
    const h=r.board[i]
    text.push(loads[h][0]+' · '+loads[h][3])
    r.board[i]=-1
  }
  if(r.berth<0||r.board.includes(g))text.push(loads[g][r.berth<0?3:2])
  if(p.memory){
    r.mem.push(g);text.push(voices[f.history[g].heir][6]+note(f.history[g]))
  }
  r.g--;r.berth=-1;r.cover=true;r.swap=-1
  if(r.g>=0)r.aim=wrap(r.crown+f.history[r.g].port)
  c.log(text.join('\n\n'))
}
export function sailing(c,add){
  const f=c.f,r=f.run
  const zero=(id,label,hint,effect,group='The return',disabled='')=>add(id,label,{group,hours:0,hint,disabled},effect)
  if(r.help){zero('learn','Back to the Min','',()=>{r.help=false;c.log('Put your back to the light.')});return}
  if(r.g<0){
    add('wake','Wake on the new shore',{hint:'Settle this version of the town permanently. Keep every memory recovered on this run.'},()=>{
      f.town={board:r.board,crown:r.crown,mem:r.mem}
      f.run=null
      c.mark('born','Brought a second navy into the world')
      c.give('riverScale');c.xp('wild',3)
      if(r.board.every(h=>h>=0))c.mark('full','Found room aboard for six households')
      if(r.mem.length===6){c.mark('choir','Remembered all six pilots');c.give('riverEar')}
      c.move('riverTown')
      c.log('The fist opens. In it, where a child might have kept a tiny fish, is the tender pink hole made by a fingernail. The old woman turns her hand over and offers it to you.\n\n“Nan Ash,” she says. “You’ll have to help me up.”\n\nOutside, on the back of an animal the length of a street, a child in a shift is trying very hard to get a kite up.')
    })
  }else if(r.swap>=0){
    const a=r.swap
    for(const i of indexes)if(i!==a&&i!==r.berth)zero('to'+i,'Trade places with '+(i+1)+' '+voice(f,i),r.board[i]<0?'Empty berth. One knot.':loads[r.board[i]][0]+'. One knot.',()=>{
      const b=r.board[i];r.board[i]=r.board[a];r.board[a]=b;r.knots--;r.swap=-1
      c.log('A long walk round the world on a tightrope. One knot used.')
    })
    zero('cancel','Keep their places','',()=>{r.swap=-1;c.log('They let the rope go slack.')})
    return
  }else{
    const p=draft(c,r,r.aim)
    add('swim','Swim past '+titles[f.history[r.g].port+1]+(r.berth<0?' · Leave '+loads[r.g][0]:' · Berth '+(r.berth+1)),{group:'Passage',hint:report(c,r,r.aim),disabled:p.cost>r.knots?'Choose a cheaper roll.':''},()=>swim(c))
    for(const i of indexes)if(i!==r.aim){
      const k=price(f,r,i,c.done('after:sounding'))
      zero('aim'+i,'Crown '+(i+1)+' '+voice(f,i),report(c,r,i),()=>{
        r.aim=i;c.log('You will show plate '+(i+1)+' to the sky.')
      },'Roll the fish',r.knots<k?'Not enough knots.':'')
    }
    for(const i of indexes)if(r.board[i]<0&&r.berth!==i){
      zero('aboard'+i,'Berth '+(i+1)+' '+voice(f,i),canKeep(f,r.g,i,r.aim)?'Safe in this roll.':'Needs cover in this roll.',()=>{
        r.berth=i;c.log(loads[r.g][0]+' gets a line on plate '+(i+1)+'.')
      },'Board '+loads[r.g][0])
    }
    if(r.berth>=0)zero('shore','Leave them ashore','Clear the proposed berth.',()=>{r.berth=-1;c.log('They pull the line back in.')},'Board '+loads[r.g][0])
    if(r.knots)for(const i of indexes)if(r.board[i]>=0)zero('move'+i,'Move '+loads[r.board[i]][0],'Swap with another plate for one knot.',()=>{r.swap=i;c.log('Another berth for '+loads[r.board[i]][0]+'.')},'Old berths')
    if(houses(f)===4&&r.g<5)for(const d of [1,-1])zero('town'+d,'Shift all berths '+signed(d),'Four pilot houses. Shift every home one plate for free, keeping their order.',()=>{
      r.board=indexes.map(i=>r.board[wrap(i-d)])
      if(r.berth>=0)r.berth=wrap(r.berth+d)
      c.log('At the four corners the lines go taut. A whole street steps sideways, as neatly as a company of dancers.')
    },'Lift the town')
    zero('cover',r.cover?'Let exposed homes go ashore':'Cover exposed homes','Cover spends a knot apiece, in plate order. Ash pilots at the belly protect the first free.',()=>{
      r.cover=!r.cover;c.log(r.cover?'The ropes are out.':'You will save your knots.')
    },'Passage')
    zero('learn','How to swim','Rolls, cover and remembering.',()=>{r.help=true;c.log('In the dark a great eye opens.')})
  }
  if(r.g<5||r.knots!==supply(f))zero('again','Rehearse the return again','Undo the whole swim. Keep the six crossings and restore all knots.',()=>{
    startRun(f);c.log('The hand closes. The long body of the river draws in for another breath.')
  })
}
