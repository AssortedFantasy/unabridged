import {folk,roads,peopleIn} from './saltwich.mjs'

const loc=i=>'ABCD'[i>>2]+(i%4+1)
const offsets=[-4,1,4,-1],ways=['North','East','South','West']
const beside=(i,j)=>j>=0&&j<16&&Math.abs((i>>2)-(j>>2))+Math.abs(i%4-j%4)===1
const recovered=(q,i)=>q.trunks.includes(i)||q.dive?.hold.includes(i)
const chart=(q)=>roads.map(r=>
  'ABCD'[r.i]+(r.i%2?' ← ':' → ')+[0,1,2,3].map(x=>{
    const i=4*r.i+x
    return (i===q.dive?.at?'●':q.dive?.line.includes(i)?'✓':'')+(x+1)+' '+folk[i].name+(recovered(q,i)?'':'*')
  }).join(' / ')).join('\n')
const chambers=[
  'Six sunshades open and shut in the tide. The entrance to a chapel has been cut into the side of a bathing hut.',
  'Letters slip out of a bag in the wake of a silver herring. The ink is holding up remarkably well.',
  'The big wheel turns slowly in the stream. The fish that go through come out with very sharp fins.',
  'A sand giant is lying on the seabed with one great cheek turned towards the light.',
  'A warm current. Down in a hole in the rock the water shimmers over a bed of coals.',
  'The colour has washed out of the flags. The nearest shoal of fish is red. The next one is green.',
  'A great open umbrella floats just out of reach overhead, trailing a fine thread of silver bubbles.',
  'There is a little heart beating away inside a glass jar. It makes ripples in the sand.',
  'The stone foot of the walk has gone. The ropes run straight up into the sky.',
  'When you pull a string in the wall an entire set drops away to expose the painted face of an underwater moon.',
  'Five oysters line up at a post. A very small crab is puffing itself up to give the signal.',
  'There’s a hand in the rope. It hangs on to you until you squeeze it back.',
  'The great window of the light has blown inwards. At the bottom of the bowl, looking out, are two little stone women.',
  'A feather duster works through a pile of yellowing bills. The water here is thick with pennies.',
  'A last ribbon of smoke unwinds from the chimney and turns into a single black eel.',
  'The lantern burns steadily. Every fish in the place is asleep in its shadow.'
]
const aid=(q,k)=>Math.min(3,Math.ceil(q.done.filter(i=>q.orders[i]===k&&!q.away.includes(i)).length/2))
function kit(c){
  const f=c.f,q=f.chair
  return {
    air:9+aid(q,'P')+q.tools.filter(k=>k==='pump').length*5+Number(c.done('pair:swim'))*2+Math.min(3,c.trait('sail'))+(c.has('pairTide')?2:0)+Number(c.done('cousins:launch'))*2,
    tools:1+aid(q,'W')+Number(c.rank('craft')>=4)+Number(q.tools.includes('brace'))*2,
    hold:2+aid(q,'H')+Number(c.trait('haul')>0)+Number(q.tools.includes('basket'))*2
  }
}
const supplies=k=>k.air+' air · '+k.hold+' spaces · '+k.tools+' levers'
export function diveDoor(c,add){
  add('chairsDive','Go to the diving tender',{hours:1,group:'Under Saltwich',hint:'Find lost trunks or run a line between the sixteen houses.'},()=>{
    c.move('pairBelow')
    c.log('In the dark off the end of the table, a door stands ajar above the water. The boat is knocking against the sill.')
  })
}
function mark(q){
  const v=q.dive?.line||[]
  if(new Set(v).size!==v.length)return 'The line has crossed itself. Surface to try again.'
  if(v[0]!==0)return 'Start the line at A1.'
  if(v.includes(1)&&(!v.includes(4)||v.indexOf(1)<v.indexOf(4)))return 'King came before March. Surface to try again.'
  if(v.includes(8)&&(!v.includes(15)||v.indexOf(8)<v.indexOf(15)))return 'Badger came before Adair. Surface to try again.'
  if(v.includes(12)&&v.length<16)return 'The lamp came too soon. Surface to try again.'
  return ''
}
function traced(q){
  const v=q.dive.line
  return !mark(q)&&v.length===16&&v[15]===12
}
function order(q){
  return q.chapel?'Your line leads all the way to the glassworks.':
    'Secret of the stone brides · Swim from A1 to D1 through all sixteen doors in a single dive. Never enter the same house twice. March before King, Adair before Badger.'
}
const moving=(d,dir)=>dir===3&&!(d.at>>2&1)||dir===1&&(d.at>>2&1)?2:1
export function diveScene(c){
  const q=c.f.chair,d=q.dive
  if(!d)return [
    'Diving tender · '+supplies(kit(c))+'. '+q.trunks.length+'/16 trunks ashore. '+q.goodwill+' introductions.',
    chart(q),
    'Asterisk means a trunk. Move one square for 1 air, or 2 against the current arrow. Use one lever or 2 air to lift a trunk. Surface anywhere, even at zero. The shore crew renews your supplies.',
    order(q),q.chapel&&!q.vows?'Two little women at the bottom of the lamp are waiting to speak to you.':'',
    q.vows?last(q):''
  ].filter(Boolean).join('\n\n')
  return [loc(d.at)+' · '+folk[d.at].name+' · '+chambers[d.at],
    d.air+' air · '+d.hold.length+'/'+d.capacity+' trunks · '+d.tools+' levers.',
    chart(q),'● Here · ✓ Line · * Trunk · arrows show the current.',
    q.chapel?'':mark(q)||(traced(q)?'All sixteen on one thread. Tie it off.':order(q))
  ].filter(Boolean).join('\n\n')
}
function rig(c,add){
  const q=c.f.chair
  for(const [key,label,hint,res] of [
    ['pump','Fit a pump','Five more air each dive. Up to three pumps.','iron'],
    ['basket','Weave a basket','Carry two more trunks per dive.','rope'],
    ['brace','Fit a brace','Two extra levers per dive.','wood']
  ]){
    if(q.tools.filter(t=>t===key).length>=(key==='pump'?3:1))continue
    const finish=()=>{
      q.tools.push(key)
      c.xp('craft')
      c.log('The tender settles a little lower in the water. '+supplies(kit(c))+'.')
    }
    add('rig'+key,label+' by hand',{group:'Boatwork',hours:3,hint},finish)
    if(c.has(res))add('buy'+key,label+' with '+c.item(res).name,{group:'Boatwork',cost:{[res]:1},hint},finish)
  }
  if(q.goodwill&&!q.tools.includes('brace'))add('rigPal','Ask for a second pair of hands',{group:'Boatwork',hint:'One introduction for a brace and a basket, if missing.'},()=>{
    q.goodwill--;q.tools.push('brace')
    if(!q.tools.includes('basket'))q.tools.push('basket')
    c.log('The crew come back with a basket of woven reeds and a good long brace to hold it steady.')
  })
}
function rise(c){
  const q=c.f.chair,h=q.dive.hold
  q.trunks.push(...h)
  c.log('You climb over the side of the tender. '+(h.length?'Recovered · '+peopleIn(h)+'. Return to the register to open these trunks.':'The captain offers you a little cup of ginger.'))
  if(h.length)c.xp('wild',Math.min(3,h.length))
  q.dive=null
}
function last(q){
  return q.vows==='return'?'The first two chair passengers have come home. A wicker chair will now take you from the porter’s steps to the coast and back.':
    'The brides have a view of the whole sea again. Their lamp will light the way through any storm.'
}
function chapel(c,add){
  const q=c.f.chair
  if(!q.chapel||q.vows)return
  add('oldBrides','Hear the first wedding',{hours:0,hint:'Read the inscription before deciding.'},()=>{
    q.read=true
    c.log('“We will be here for each other.” Two women made the promise at the opening of the lamp. When they were long dead somebody cut them out of the stone and put them up on the roof of a hall. Every time the chairs come for a stranger, the brides go home to watch the sea.\n\n“Up on the roof our shadows are taking the weight. We’d like to go back, if you can find us seats. Or, if you’ll look after the shadows, we might stay.”')
  })
  if(q.read)for(const [id,label,hint] of [
    ['return','Make room for two more','Permanent · open a chair route to Shingle Bay.'],
    ['light','Take care of the shadows','Permanent · keep the lamp of the brides.']
  ])add('vows'+id,label,{hours:2,hint},()=>{
    q.vows=id
    c.mark('vows',id==='return'?'Brought the stone brides back to the hall':'Gave the stone brides a second honeymoon')
    if(id==='light')c.give('pairLamp')
    c.log((id==='return'?'It takes three porters to carry each one home. The shadows peel themselves off the roof and come down to meet them.':'A painter comes at dawn to darken the shadows. At dusk you look west. A tiny light blinks on and off, twice.')+' '+last(q))
  })
}
export function diveActions(c,add){
  const q=c.f.chair,d=q.dive
  if(!d){
    add('chairsShore','Return to the register',{hours:0},()=>c.move('pairSteps'))
    chapel(c,add)
    for(let i=0;i<4;i++)add('dive'+i,'Dive at '+loc(i)+' · '+folk[i].name,{group:'Over the side',hours:1,hint:supplies(kit(c))},()=>{
      const {air,tools,hold}=kit(c)
      q.dive={at:i,line:[i],capacity:hold,tools,air,hold:[]}
      c.log('The first thing you notice is how ordinary the houses look. The second is the fish.')
    })
    rig(c,add)
    return
  }
  if(!q.chapel&&traced(q))add('tieLine','Tie the line to the lamp',{hours:0,hint:'Open the chapel and return to the tender.'},()=>{
    q.chapel=true;c.mark('line','Threaded all sixteen houses of Saltwich')
    c.xp('lore',4)
    c.log('The line pulls tight and every door in the town bangs once, together. Two little figures in the bowl of the lamp stand up. One of them has a stone glass in her hand.')
    rise(c)
  })
  if(!recovered(q,d.at)){
    const cost=d.tools>0?0:2
    add('raise','Raise '+folk[d.at].name+'’s trunk',{hours:0,hint:cost?'Use 2 air.':'Use one lever.',disabled:d.hold.length===d.capacity?'Basket full':d.air<cost?'Short of air':''},()=>{
      d.hold.push(d.at);d.air-=cost
      if(!cost)d.tools--
      c.log('Under the mud you feel the familiar outline of '+folk[d.at].trunk+'.')
    })
  }
  for(const [dir,off] of offsets.entries()){
    const to=d.at+off
    if(!beside(d.at,to))continue
    const cost=moving(d,dir)
    add('swim'+dir,ways[dir]+' to '+loc(to)+' · '+folk[to].name,{hours:0,group:'Under water',hint:cost+' air.'+(d.line.includes(to)?' Already visited.':'')+(recovered(q,to)?'':' Trunk.'),disabled:d.air<cost?'Short of air':''},()=>{
      d.at=to;d.line.push(to);d.air-=cost
    })
  }
  add('surface','Surface with the basket',{hours:0,hint:'Keep trunks. A new dive starts a new line.'},()=>rise(c))
}
