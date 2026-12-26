import {rows,lampActions,lampScene} from './lamps.mjs'
const streetName=x=>rows[x].shop
const phrase=a=>a.map(streetName).join(' — ')
const wishes=[
  {name:'The long way to school',line:[0,1,4],flag:'school',
   hint:'Open the evening class. Get coaching before trying an hour.',
   text:'The girl with the short sleeves comes to school with half a bun. In the wet flour on her slate she writes her name for the first time. The letters are large enough for you to read.\n\nJOSS.\n\nIlli promises to call the strokes in any hour you bring her.'},
  {name:'Two on the water',line:[5,2,3],flag:'ticket',
   hint:'Set up a crossing to the Sorrel Sea.',
   text:'A paper boat comes down the dark canal carrying both old thieves from the ferry. One holds a little gold chain. The other holds the watch they cut it off. All night they pay out the chain until it reaches the long grass on the horizon. You can follow it from here or from the Sorrel Sea.'},
  {name:'The ladies’ benefit',line:[2,3,0],flag:'buns',
   hint:'Give the ladies a stake in the bakery. Take a picnic once a day.',
   text:'Kit Butter sends up a list of the people in the borough who owe her money. The three women take turns cutting it into little squares. “A mortgage,” they explain, “is a game of cards in which only one player can see the cards.” They deal her in.'},
  {name:'The quiet game',line:[1,5,4],flag:'terrace',
   hint:'Set out a pitch between two chimneys. The Wheel might want to see this.',
   text:'The band gives up its platform to the schoolchildren. Joss puts an oven pipe on a trolley and wheels it along the touchline for a goal. Half the crowd consists of chalk drawings. From above, the other half are scarcely more substantial. You take home a tiny team strip on the head of a pin.'}
]
const around=(s,[a,b,d])=>{
  const i=s.indexOf(b)
  return i>=0&&s.length>=3&&[s[(i+1)%s.length],s[(i+s.length-1)%s.length]].every(x=>a===x||d===x)
}
const day=[0,1,4,5,2,3]
const clockLine=s=>s.length?'Clockwise · '+phrase(s)+(s.length>2?' — back to '+streetName(s[0]):'')+'.':''
function noGaps(s){
  return day.every((x,i)=>around(s,[day[(i+5)%6],x,day[(i+1)%6]]))
}
function reached(f){return wishes.every(w=>f[w.flag])}
export function tankScene(c){
  const f=c.f
  if(f.puzzle)return lampScene(f)
  if(f.streetOpen)return [
    clockLine(f.street),
    'Swap two houses. Neighbours touch across the ends. Each wish needs three touching houses in either order. A finished project survives a move.',
    ...wishes.filter(x=>!f[x.flag]).map(x=>x.name+' · '+phrase(x.line)+(around(f.street,x.line)?' ✓':'')),
    reached(f)&&!f.day?'Link the works with a final circuit · '+phrase(day)+'. Polly Eight has to be off watch.':'',
    f.day?'On Sundays the long hand runs backwards and everybody goes home.':''
  ].filter(Boolean).join('\n\n')
  return [
    f.solved.length?'Hours restored · '+f.solved.length+'/7. Clean plates · '+f.clean.length+'/7.':
      'The old roads came back seven years ago. On one of them came every Sunday that Lorn had worked through, done up in a little box and addressed to the shop. The people inside were still at their posts.',
    'Light the right windows on the last roll of an hour. Other windows don’t matter. Borrow a pattern from your rack or finish without help for a clean plate. After a miss, restart for Illi’s line.',
    f.street.length>=3?'Arrange the little street to put the households in touch.':'Each hour adds a house. Fit three to start a street.',
    !f.polly&&f.street.length>=3?'There’s a sound like a very small pair of iron heels on the rung of the ladder.':''
  ].filter(Boolean).join('\n\n')
}
function streetActions(c,add){
  const f=c.f,s=f.street
  add('tank','Back to the clock',{hours:0},()=>{f.streetOpen=false;f.pick=-1;c.log('The minute hand ticks against your ear.')})
  s.forEach((id,i)=>add('house'+id,f.pick<0?'Lift '+streetName(id):i===f.pick?'Put it back':'Exchange with '+streetName(id),{hours:0,group:'Move houses',
    hint:f.pick>=0&&f.pick!==i?clockLine(s.map((x,j)=>j===i?s[f.pick]:j===f.pick?s[i]:x)):''},()=>{
    if(f.pick<0){f.pick=i;c.log('A little square of bare wood underneath.')}
    else{[s[i],s[f.pick]]=[s[f.pick],s[i]];f.pick=-1;c.log(clockLine(s))}
  }))
  if(f.pick>=0)return
  wishes.forEach(w=>{
    if(!f[w.flag]&&around(s,w.line))add(w.flag,w.name,{hint:w.hint,group:'Neighbours'},()=>{
      f[w.flag]=true
      if(w.flag==='terrace')c.give('mastersStrip')
      c.xp('heart',2);c.log(w.text)
    })
  })
  if(!f.day&&reached(f))add('sundayoff','Strike the seventh day',{hint:'Bring the four works together. Keep the town and its services.',
    disabled:!f.polly?'Restore the last lamp.':!noGaps(s)?'Make the circuit shown above.':''},()=>{
    c.mark('sunday','Gave Lorn back its Sundays')
    f.day=true;c.give('mastersBed')
    if(!f.stock.includes('dawn'))f.stock.push('dawn')
    c.log('Polly stands on the minute hand and lets herself be carried all the way round. The shop cat watches her through the glass.\n\nAt the seventh stroke the tank goes dark. A few last voices, the smell of a wick pinched out. For the first time in seven years the only part of Lorn still at work is the river.\n\nIn the morning there is a little brass bed waiting on your pillow. You can fit Morning at the bench.')
  })
}
export function tankActions(c,add){
  const f=c.f
  add('up','Return to the Smoke Parlour',{hours:0,group:'Ladder',hint:'Keep your place.'},()=>{c.move('mastersSmoke');c.log('A customer looks up from a tray of clay pipes.')})
  if(f.puzzle)return lampActions(c,add)
  if(f.streetOpen)return streetActions(c,add)
  if(f.street.length>=3)add('street','Arrange the little street',{hours:0,hint:clockLine(f.street)},()=>{f.streetOpen=true;c.log('Every house is on a little brass pin.')})
  if(f.ticket)add('steppe','Follow the chain to the Sorrel Sea',{hours:0,hint:'A shortcut to the Wheel. Follow it back from the grass.'},()=>{
    c.move('steppe');c.log('The horizon gives a little jerk, then comes running at you.')
  })
  if(f.buns&&f.picnic!==c.day)add('picnic','Take the ladies’ picnic',{hint:'Two bread and heal 6. Once a day.'},()=>{
    f.picnic=c.day;c.give('bread',2);c.heal(6);c.log('Vast mouthfuls of a very small pie. There are two warm loaves left when you finish.')
  })
  rows.forEach((row,i)=>{
    if(i===6&&f.street.length<3)return
    add('hour'+i,row.title+(f.clean.includes(i)?' · clean':f.solved.includes(i)?' · restored':''),{
      hours:0,group:'Recover an hour',hint:row.order.length+' rolls · '+row.shop+'. '+row.clue
    },()=>{
      f.puzzle={id:i,led:false,plays:[],borrow:'',rack:false}
      c.log(row.opening)
    })
  })
}
