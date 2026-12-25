import {year,report,slip,pencil,erase} from './common.mjs'

// Five by four. Each patrol loops through its own little string of rooms.
// The action hints simulate patrols with the same function used for collisions.
const floors=[
  {name:'The debtors’ bath',start:'A4',goal:'E1',purse:'C3',friend:'A1',walls:'B2 D3',guards:['C1 D1 D2 C2','A3 B3 B4 A4'],limit:13,par:10,
    intro:'Through the steam you hear a woman asking to borrow a comb. She has unpicked her handcuffs and wants to do her hair before she goes.'},
  {name:'The moving court',start:'C4',goal:'C1',purse:'E2',friend:'A2',walls:'C2 B3 D3',guards:['C3 C4 D4 C4','B1 A1 A2 B2','E1 D1 D2 E2'],limit:13,par:10,
    intro:'Half the court has diplomatic immunity three minutes in every six. A chimney boy rides the flagstaff to tell the judge which law to apply.'},
  {name:'The white laundry',start:'A3',goal:'E4',purse:'B1',friend:'E1',walls:'B2 C3 D2 D4',guards:['A2 A1 B1 A1','D3 E3 E2 E3','B4 C4 B4 B3'],limit:12,par:10,
    intro:'You can smell lye. Among the bundles someone is coughing into the clean sheets, trying very hard to be polite.'}
].map(b=>({...b,walls:b.walls.split(' '),guards:b.guards.map(g=>g.split(' '))}))
const square=(x,y)=>'ABCDE'[x]+y
const at=(p,t)=>p[t%p.length]
const arrows=(b,g)=>b.guards.map(p=>at(p,g.clock)+'→'+at(p,g.clock+1)).join(', ')
export const gaol={
  notes:'Reach the brass stamp, then the gate. Rescue a cellmate and beat par for extra stars. Guards announce their moves. One rope swing and one sleeping draught per paper.',
  start(c) {
    const b=floors[year(c.f)-1]
    c.log('Mr Five holds up the four fingers of his left hand. “One of us got out.” He hauls down a lever. The floor of the classroom opens.\n\n'+b.intro)
    return {kind:'gaol',pos:b.start,time:0,clock:0,rope:true,drug:c.has("scShoes")?2:1,stamp:false,freed:false}
  },
  scene(f,g) {
    const b=floors[year(f)-1], target=g.stamp?'gate '+b.goal:'stamp '+b.purse+' then gate '+b.goal
    const rows=[1,2,3,4].map(y=>[0,1,2,3,4].map(x=>{
      const s=square(x,y)
      return s+(s===g.pos?'◆':b.walls.includes(s)?'■':s===b.goal?'⚑':s===b.friend&&!g.freed?'♡':s===b.purse&&!g.stamp?'★':b.guards.some(p=>at(p,g.clock)===s)?'×':'·')
    }).join('    ')).join('\n')
    return b.name+' • Move '+(g.time+1)+' of '+b.limit+' • Par '+b.par+'\n'+rows+'\n\n◆ You at '+g.pos+'. Need '+target+'. '+(g.freed?'Cellmate free.':'Bonus rescue at '+b.friend+'.')+' ■ walls.\nPatrols '+arrows(b,g)+'. Avoid both ends. A swing clears one square, even a wall. Draughts left '+g.drug+'. Each lets you step unseen and freezes patrols for that move.'
  },
  actions(c,add,g) {
    const f=c.f,b=floors[year(f)-1],x='ABCDE'.indexOf(g.pos[0]),y=Number(g.pos[1])
    function move(dx,dy,mode) {
      if(x+dx<0||x+dx>4||y+dy<1||y+dy>4)return
      const dest=square(x+dx,y+dy)
      if(b.walls.includes(dest))return
      const risky=b.guards.some(p=>[at(p,g.clock),at(p,g.clock+1)].includes(dest))
      if(mode==='dose'&&!g.drug||mode==='swing'&&!g.rope)return
      const action={walk:dest===g.pos?'Hide at ':'Step to ',swing:'Swing to ',dose:'Drug the tea • '}[mode]
      const hint=[dest===b.friend&&!g.freed?'Rescue':dest===b.purse&&!g.stamp?'Stamp':dest===b.goal?'Gate':'',mode==='dose'?'Uses the draught. Patrols stay put.':mode==='swing'?'Uses the rope.':''].filter(Boolean).join(' ')
      add(mode+dest,action+dest,{hours:0,hint,group:{walk:'Floor',dose:'Draught',swing:'Rope'}[mode],disabled:risky&&mode!=='dose'?'Guard in reach':''},()=>{
        pencil(g)
        g.pos=dest; g.time++
        if(mode==='swing')g.rope=false
        if(mode==='dose')g.drug--
        else g.clock++
        c.log(action+dest+'. '+(mode==='dose'?'A small snore.':mode==='swing'?'The tiles are hollow up here.':'The gaolers turn.'))
        if(!g.stamp&&dest===b.purse){g.stamp=true;c.log('You press the brass stamp to your forehead. CLEARED.') }
        if(!g.freed&&dest===b.friend){g.freed=true;c.log('You hear another pair of feet behind you, matching you step for step.') }
        if(dest===b.goal&&g.stamp) {
          report(c,1+Number(g.freed)+Number(g.time<=b.par),'Daylight in '+g.time+' moves. Mr Five has saved you a piece of his orange.'+(g.freed?' Two pieces.':''))
          if(g.freed)slip(c,'laundry','Your cellmate gives you the route from the Canton gallows to the school laundry. The diagram is embroidered on an actual sock.')
        } else if(g.time===b.limit)report(c,0,'A punishing little bell. Five comes to get you with a stepladder.')
      })
    }
    move(0,0,'walk')
    for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){
      move(dx,dy,'walk'); move(dx*2,dy*2,'swing'); move(dx,dy,'dose')
    }
    erase(c,add,g)
  }
}


