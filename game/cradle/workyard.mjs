// Three trades with physical machinery. Each trial only changes its own
// small JSON state. The sponsor and the crew disagree about what to do next.
const colors=['bare','red','gold']
const target=[1,0,2,1,1]
export const paint={
  title:'The lost red lion',
  issue:'The demolition gang comes at dawn. They have an order for every building on Chalk Lane except the Red Lion. There hasn’t been a Red Lion here in forty years, but the specifications for its painted front have survived.',
  advice:'From bare boards wash 1, then 2 twice, then 4. The fifth board wraps round to the first.',
  start:()=>({boards:[0,0,0,0,0],left:5}),
  view:s=>'The inspector’s sketch · '+target.map(x=>colors[x]).join(' / ')+'\nYour boards · '+s.boards.map(x=>colors[x]).join(' / ')+'\n'+s.left+' washes. Each glaze hits a board and its right neighbour together. Bare → red → gold → bare. Board 5 also hits 1.',
  play(s,act,finish){
    for(const [j,x] of s.boards.entries()){
      const k=(j+1)%5
      act('glaze'+j,'Glaze '+(j+1)+' and '+(k+1),colors[(x+1)%3]+' and '+colors[(s.boards[k]+1)%3],()=>{
        s.boards[j]=(x+1)%3
        s.boards[k]=(s.boards[k]+1)%3
        s.left--
        if(s.boards.every((x,i)=>x===target[i]))return finish('In the morning the inspector pauses at number six, salutes the lion and waves the gang on.')
        return 'The wet paint shivers. Under the boards somebody has started to roar.'
      },!s.left?'No washes left. Start afresh.':'')
    }
  },
  end:'Under the boards you find the old licence to serve. It has no expiry date. The six families in the house come out on the landing in their nightshirts.',
  choices:[
    ['Open the old public house','The bar is in the hall and the house rules are set by the six families. The last of the demolition gang comes in at noon for his lunch.','bread',2],
    ['Open a school of sign writing','An enormous lion climbs the stairs once a week. The apprentices trace the hairs on its tail. Every house on the street has a sign now.','ink',1]
  ]
}
const crew=['Tack','Ash','Fern','Miller']
const times=[1,2,5,9]
const list=(s,bank)=>crew.map((n,i)=>s.far[i]===bank?n+' '+times[i]:'').filter(Boolean).join(', ')||'nobody'
export const bridge={
  title:'One last crossing',
  issue:'A new bridge, still in its wrappings. A thick mist is coming down from the head of the pass. The four people who built the bridge seem to have left their lanterns on the wrong bank. There’s one light left.',
  advice:'Send Tack and Ash, return Tack. Send the two slowest, return Ash. Finish with the two fast ones.',
  start:()=>({far:[0,0,0,0],lit:0,left:17}),
  view:s=>'Near · '+list(s,0)+'\nFar · '+list(s,1)+'\nLamp on '+(s.lit?'far':'near')+' bank · '+s.left+' minutes. Carry the lamp with one or two people. A pair goes at the slower pace. Get all four across.',
  play(s,act,finish){
    const here=[0,1,2,3].filter(i=>s.far[i]===s.lit)
    const cross=(group)=>{
      const mins=Math.max(...group.map(i=>times[i]))
      act('carry'+group.join(''),(s.lit?'Bring back ':'Send ')+group.map(i=>crew[i]).join(' & '),mins+' minutes.',()=>{
        s.left-=mins;s.lit=1-s.lit
        for(const i of group)s.far[i]=s.lit
        if(s.far.every(x=>x))return finish('Miller puts a hand to the stone of the last pier. It’s his first crossing of a bridge he has spent his entire working life building.')
        return 'The lamp swings back into sight. '+s.left+' minutes of oil.'
      },mins>s.left?'Not enough oil.':'',group.length===1?'One person':'Two people')
    }
    here.forEach((j,i)=>{cross([j]);for(const k of here.slice(i+1))cross([j,k])})
  },
  end:'The last question is who should keep the key to the toll bar. An old man with a handcart is waiting in the mist to see what you decide.',
  choices:[
    ['Give the key to the builders','They put up a little tent and make tea. Everyone carrying something for the bridge gets over free. The old man goes off and comes back with a stone.','wood',2],
    ['Drop it over the parapet','Ash lifts the bar and Tack throws the key. The old man crossing with the handcart breaks into a run on the other side.','iron',1]
  ]
}
const sizes=[8,5,3],tanks=['Head','Mill','Tail']
export const lock={
  title:'High and dry',
  issue:'Two boats with exactly the same draught have grounded on opposite sides of the mill. The old lock keeper has taken all the gauges with him in a fit of pique. You can still see when a chamber is full.',
  advice:'From the start open Head to Mill, Mill to Tail, Tail to Head, Mill to Tail, Head to Mill, Mill to Tail, Tail to Head.',
  start:()=>({water:[8,0,0],left:8}),
  view:s=>s.water.map((x,i)=>tanks[i]+' '+x+'/'+sizes[i]).join(' · ')+'\n'+s.left+' pulls before the tide. Move four measures into the Mill, leave four at Head. Valves run until the source empties or the destination fills.',
  play(s,act,finish){
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      const amount=Math.min(s.water[i],sizes[j]-s.water[j])
      if(!amount||i===j)continue
      act('valve'+i+j,tanks[i]+' to '+tanks[j],amount+' measures.',()=>{
        s.water[i]-=amount;s.water[j]+=amount;s.left--
        if(s.water[0]===4&&s.water[1]===4)return finish('The boats rise level with one another. The two crews have been bickering through the bolts for hours. They discover they’re neighbours.')
        return 'A wet line moves up the stones. '+s.left+' pulls.'
      },!s.left?'Tide is out. Rehearse again.':'')
    }
  },
  end:'One boat carries a fine new lock office, built to order. The other carries the old lock keeper’s entire house. There’s room on the bank for one of them.',
  choices:[
    ['Offer him the new office for his house','The office gets towed to the middle of the reach. The old man works from his kitchen. You can tell the gate he’s holding open by which chimney is smoking.','fish',2],
    ['Put his old house over the locks','The roof goes up on stilts. The keeper takes the gauges out of his trunk and puts them back without being asked.','rope',1]
  ]
}
