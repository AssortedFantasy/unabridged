// A surface crossing of lock i also moves the little boat one square in direction i.
// The map is fixed. Only dislodged stone, toggles, finds and air persist between moves.
const flights=[
  {
    name:'The voice test',map:['##X#','#.P#','#S.#','####'],air:5,
    start:'Sedge rolls up the matting. Underneath is a little launching well with a brass heron floating in it. “The old workings ring like a glass when you strike the right note. Strike A and he swims north. B east. C south. D west. He brought back a tooth once. I want him to bring back a name.”',
    finish:'The heron comes up coughing black water. Inside his beak is a match safe and a scratched piece of shell. Sedge rubs soot on it.\n\nPell. The man who sang scales. A woman touches Sedge’s arm, asks if she wants to sit down. “No,” she says. “Get me a longer table.”'
  },
  {
    name:'Dinner for twelve',map:['..P.X','.##+.','S>..#','..*.?'],air:16,
    start:'On the match safe is a list of meal orders. No onion for Jem. Something soft for Mun. Six pints for the choir. All twelve of those people had a stone put up to them in the chapel yard. Load up the heron’s panniers, press the star treadle to open the grating and find their kitchen.',
    finish:'The heron comes home with twelve clean plates on his back, one chipped. In exchange you have a list of songs and a long wet letter.\n\nThe twelve bought their own deaths from a man in a blue coat. A stone in the yard settles the debts of a whole family. He was to let them out on the other side of the hill. Instead he put a canal there.',
    extra:'Jem has printed the names of the children on the hem of a napkin. Six children born underground.'
  },
  {
    name:'The water door',map:['?.#X.','..o..','.#.#.','S..P#'],air:18,
    start:'The new workings smell of coal smoke. There must be a dry way out. Send the heron to Pell for a tin of dye, then through a crack above the gate. Push the loose stone if you need to. Keep watch on the upper banks for green water.',
    finish:'Green water trickles out of a long row of iron staples along the towpath. The bank is a wooden wall with turf laid on it. A strong crew could open it to the air.\n\nPell speaks to Sedge through the gap. They talk for most of an afternoon about their old dog. Towards dark he asks her to bring the man in blue.',
    extra:'The heron pecks up a blue enamel button. A number on the back identifies the man as a lock foreman. Sedge pays for a search of the rolls.'
  },
  {
    name:'Crossing the shift',map:['..*#X','S#..+','v#o#.','..P.?'],air:19,
    start:'At night they move the children out of the coal gallery. One last trip for the heron. Carry a line to the crossing, pick up Mun’s end at P, then run from there to the staple door. The star lifts the bar.',
    finish:'Mun comes hand over hand along the line, blowing bubbles out of her nose. She is carrying a cat in a lidded pie dish. Under the lid the cat is dry. “Which way,” she asks, “to the offices of the company?”',
    extra:'A little boy gives you a lead model of the whole false bank, complete with a secret stair for the man in blue.'
  }
]
const directions=['north','east','south','west']
const chars={S:'well',X:'exit',P:'landing','?':'side room','+':'grating','*':'treadle','>':'east drift',v:'south drift'}
const at=(map,x,y)=>map[y]?.[x]||'#'
const point=(x,y)=>'row '+(y+1)+', column '+(x+1)
const locate=(map,ch)=>map.flatMap((row,y)=>Array.from(row,(g,x)=>g===ch?[{x,y}]:[])).flat()[0]
function start(f,air){
  const m=flights[f.level],p=locate(m.map,'S')
  f.dive={...p,stone:locate(m.map,'o')||null,air,open:false,visited:false,extra:false,hush:false}
}
function picture(f){
  const d=f.dive,m=flights[f.level]
  const rows=m.map.map((row,y)=>Array.from(row,(g,x)=>{
    if(d?.x===x&&d.y===y)return '@'
    if(d?.stone?.x===x&&d.stone.y===y)return 'o'
    if(d&&(g==='o'||(g==='+'&&d.open)||(g==='P'&&d.visited)||(g==='?'&&d.extra)))return '.'
    return g
  }).join(' ')).map((row,i)=>(i+1)+' · '+row).join('\n')
  return rows
}
export function diveNote(f){
  const d=f.dive
  if(!d)return ''
  return flights[f.level].name+' · '+d.air+' beats left · '+point(d.x,d.y)+' · '+(d.visited?'reach X':'call at P then X')+(d.extra?' · side room found':'')+(d.hush?' · next beat muted':'')+'\n'+picture(f)+(d.chart?'\nSoundings · '+d.chart.split('').join(' ')+' (lowercase means mute).':'')+'\nA north · B east · C south · D west. Rows run west to east from the top down. @ boat · # wall.'
}
export function deepScene(f){
  if(f.level>=flights.length)return 'Mun has brought the company’s witness to the towpath. The man with the blue coat is sixteen. His father died last spring. “All I got was the coat,” he says. Mun checks the cuffs. His arms stop four inches short.\n\n'+council(f)
  const m=flights[f.level]
  return m.start+'\n\n'+(f.dive?diveNote(f):picture(f)+' · '+m.air+' beats base')+'\n\nA crossing spends one beat even on a wall or mute. Wait and pump freely. S start · P visit · X finish · # wall · . water · ? side room · * opens + · o push one square into open water · arrows (> or v) drift one extra square. Salvage returns on finishing. Repeat a failed trip for free from any surface wharf.'
}
function pulse(f,i){
  const d={...f.dive},map=flights[f.level].map
  d.air--
  let note=d.hush?'Muted':directions[i]
  const go=j=>{
    const dx=[0,1,0,-1][j],dy=[-1,0,1,0][j],x=d.x+dx,y=d.y+dy,g=at(map,x,y)
    if(g==='#'||g==='+'&&!d.open){note+=' · blocked';return false}
    if(d.stone?.x===x&&d.stone.y===y){
      const behind=at(map,x+dx,y+dy)
      if(!['.','o','S'].includes(behind)){note+=' · stone wedged';return false}
      d.stone={x:x+dx,y:y+dy};note+=' · move stone'
    }
    d.x=x;d.y=y
    if(g==='*')d.open=true
    if(g==='P')d.visited=true
    if(g==='?')d.extra=true
    if(chars[g])note+=' · '+chars[g]
    return true
  }
  if(!d.hush&&go(i)){
    const a=at(map,d.x,d.y)
    if(a==='>'||a==='v')go(a==='>'?1:2)
  }
  d.hush=false
  const win=d.visited&&at(map,d.x,d.y)==='X'
  return {d,win,note:note+' → '+point(d.x,d.y)+(win?' · home':!d.air?' · out of breath':'')}
}
export function echo(c,i,preview=false){
  const f=c.f
  if(!f.dive)return ''
  const {d,win,note}=pulse(f,i)
  if(d.chart)d.chart=d.chart[0]===(f.dive.hush?'abcd':'ABCD')[i]?d.chart.slice(1):''
  if(preview)return note
  f.dive=d
  c.log('Heron · '+note+'.')
  if(win){
    const m=flights[f.level]
    f.level++;f.dive=null;c.xp('lore',2)
    c.log(m.finish)
    if(d.extra){
      c.log(m.extra)
      f.found.push(f.level)
      f.purse+=5
      c.log('A subscriber pays five slips for the find.')
    }
    if(f.level===4)c.mark('cross','Ran a lifeline to the workers below the Rise')
  }else if(!d.air){
    f.dive=null
    c.log('The bellows sink flat. Sedge hauls the heron home by his ankle. All the surface trades stand. Launch again under the boards.')
  }
}
// Only run at the player's request. Each crossing is one beat. The first
// visit to any complete board state has the most air left. No pumps or
// cargo simulation is needed since pumping does not advance the dive.
function sounding(f,extra){
  const queue=[[f.dive,f.port,'']],seen=new Set()
  for(let n=0;n<queue.length;n++){
    const [at,p,path]=queue[n]
    const key=[p,at.x,at.y,at.stone?.x,at.stone?.y,+at.open,+at.visited,+at.extra].join('/')
    if(seen.has(key))continue
    seen.add(key)
    for(const i of [p,(p+3)%4])for(const hush of [false,true]){
      const {d,win}=pulse({level:f.level,dive:{...at,hush}},i)
      const next=path+(hush?'abcd':'ABCD')[i]
      if(win){if(!extra||d.extra)return next}
      else if(d.air)queue.push([d,i===p?(p+1)%4:i,next])
    }
  }
  return ''
}
function chart(c,add){
  const f=c.f
  for(const full of [false,true]){
    if(full&&(!f.level||f.dive.extra))continue
    add(full?'allNotes':'notesHome',full?'Plot via the side room':'Plot the quickest route',{hours:0,hint:'Reveal a complete sequence from here. Includes muted crossings.'},()=>{
      const path=sounding(f,full)
      f.dive.chart=path
      if(path){
        f.dive.hush=path[0]===path[0].toLowerCase()
        f.page='helm';c.log('Sedge taps out a course on the boards. First crossing '+(f.dive.hush?'muted':'clear')+'. Set the felt yourself for later beats. Pump whenever needed.')
      }else c.log('No such course within the remaining air. '+(full?'Try the short way or relaunch.':'Haul in the heron and try a fresh dive.'))
    })
  }
}
export function mute(c,add){
  const d=c.f.dive
  if(d)add('mute',d.hush?'Take out the felt':'Mute the next crossing',{group:'Lock flight',hours:0,hint:'The heron stays put. One beat still passes.'},()=>{
    d.hush=!d.hush;c.log(d.hush?'Sedge pads the sounding tube.':'The tube is clear.')
  })
}
function council(f){
  if(f.verdict)return f.verdict==='open'?'The bank stands open. There are clean steps down to the kitchens.':'An ordinary gate, behind the tool shed. You have to know to ask.'
  return 'All eighteen can come out if you open the bank. The clerk will see them and revive twelve family debts. A private way needs a map of the stairs or a cable at the bow. Settle the notes yourself first to give them both daylight and a clean book.'
}
export function deep(c,add){
  const f=c.f
  if(f.level===4){
    if(f.verdict)return
    if(!f.paid){
      const price=f.found.includes(3)?9:24
      add('notes','Buy and burn the debts · '+price+' slips',{hint:'A foreman’s button reduces the price.',disabled:f.purse<price?'See Accounts.':''},()=>{
        f.purse-=price;f.paid=true;c.log('Every name has been written twice. First by a man who did not expect the debt to be paid. Then, firmly, by the child of the debtor.')
      })
    }
    const stair=f.found.includes(4),cable=f.deck[0]==='rope'
    for(const k of ['open','stair']){
      const pub=k==='open'
      add(k,pub?'Strip the bank in daylight':'Cut a private stair',{hours:4,
        disabled:!pub&&!stair&&!cable?'Bring a cable at the bow.':'',
        hint:'Permanent. '+(pub?(f.paid?'The families owe nothing.':'Debts return. You can pay them later.')+' The new waterway powers all tail wheels.':(stair?'Use the lead map.':'Spend the cable.')+' Keep the secret. Open a private landing for trade.')},()=>{
        f.verdict=k;f.page="helm";c.mark(k,pub?'Broke the false bank in daylight':'Smuggled a whole shift off the dead roll')
        if(pub){
          f.wheels.fill(true)
          c.log('With the first blow the grass peels up in a long mat. Pell comes out blinking and finds his old name chalked on the lintel of a pub. One by one they give their names to the clerk. '+(f.paid?'He turns the page.':'He has to send for fresh ink.'))
        }else{
          if(!stair)f.deck.shift()
          c.log('They bring the smallest ones out first, with pillows over their heads against the stars. By morning the kitchens are empty. On market days Sedge lets the hawkers bring their bins up the stair.')
        }
        c.give('canalHeron');c.xp('heart',3)
      })
    }
    return
  }
  if(f.dive)chart(c,add)
  if(!f.dive){
    const bonus=(f.pacts.includes(2)?4:0)+Math.min(3,Math.max(c.trait('sail'),Math.floor(c.rank('lore')/2)))
    add('launch','Launch · '+(flights[f.level].air+bonus)+' beats',{hint:'Gain up to three extra beats from sailing gear or one per two Lore. Begin from any wharf.'},()=>{
      start(f,flights[f.level].air+bonus);f.page='helm';c.log('The bird sinks with barely a ripple. Every crossing now sends a pulse.')
    })
  }else add('haul','Haul in the heron',{hours:0,hint:'Abandon this dive. Relaunch for free.'},()=>{
    f.dive=null;c.log('The heron folds his long neck and settles back into the well.')
  })
}
