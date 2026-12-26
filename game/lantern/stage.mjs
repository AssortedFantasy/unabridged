import {square,level,terms,controls,play,optics,echoAt} from './optics.mjs'
import {weather} from './hulls.mjs'

export function floor(b,lux){
  const rows=[]
  for(let y=0;y<5;y++){
    const cells=[]
    for(let p=y*5;p<y*5+5;p++){
      const t=b.tiles[p], icon=t==='#'?'■':!lux[p]?'−':lux[p]===1?'+':'×'
      const prop=t==='.'?'':t==='#'?'':t==='+'?'☼':t
      cells.push(square(p)+icon+prop+(p===b.pos?'@':'')+(p===echoAt(b)?'*':''))
    }
    rows.push(cells.join('   '))
  }
  return rows.join('\n')
}

const manual=[
  'Walk one square. In light you can ride a beam to its end, including round mirrors. In shade you can skip across an unbroken band of light into the first shade beyond. Only the landing square counts.',
  'A lamp shines in four straight lines to the wall or edge. A mirror bends a line through a right angle. Two different lamps on one square make crosslight. This counts as light too. Stack lamps if you like.',
  'Turn a mirror or switch a lamp from anywhere. Set your hand lamp underfoot and recall it from anywhere. U lamps flick on or off with the tide. The tide turns after your step. Losing the light on water costs one thread and sends you back to the door.',
  'Then each hunter takes one step along a shortest path to you. Hounds need a continuous path of shade, shears of light. They prefer north, east, south, then west. A hit costs one thread and sends the hunter back to its den.',
  'Last, collect anything under your feet if the light is right. You may set or switch a lamp to collect without moving. Bring everything required back to the door by the last beat. Only your choices here spend beats. If your thread breaks you lose just this attempt.'
]
export function view(b,board,help){
  if(help)return manual.join('\n\n')
  const {lux}=optics(b)
  const status=[
    board.name+' · '+(b.limit-b.beat)+' beats left · '+b.thread+' thread',
    'You @ '+square(b.pos)+' in '+level(lux[b.pos])+' · door '+square(b.home)+' · lamp '+(b.lamp<0?'in hand':square(b.lamp)),
    b.goals.length?'Find '+b.goals.map(([p,k,i])=>{
      const goal=board.goals[i]
      return goal[2]+' '+square(p)+' in '+terms[k]+(goal[4]?' with double at '+goal[4]:'')
    }).join(' · '):b.bailiff<0?'Return to '+square(b.home)+'.':'Trap the bailiff twice.',
    b.bailiff>=0?'Bailiff '+square(b.bailiff)+' · bottled '+(b.cages.map(square).join(', ')||'none'):'',
    b.weather?weather[b.weather][1]+' Next in '+(weather[b.weather][2]-b.clock%weather[b.weather][2])+' beats.':'',
    board.lace&&!b.lace?'Optional lace '+board.lace[0]+' in '+terms[board.lace[1]]:'',
    b.foes.map(([p,,day])=>(day?'Shears ':'Hound ')+square(p)+((!!lux[p]===day)?'':' asleep')).join(' · '),
    b.echo.length?(b.negative?'Black':'Bright')+' double * '+square(echoAt(b))+' → '+square(echoAt(b,b.clock+Number(!b.still)))+' · '+b.echo.map((p,i)=>i===Math.min(b.clock+b.offset,b.echo.length-1)?'['+square(p)+']':square(p)).join(' '):'',
    [b.period?'Tide in '+(b.period-b.clock%b.period):'',b.still?'Frozen for '+b.still:'',b.free?'Instant switches '+b.free+(b.quick?' · armed':''):'',b.ink>=0?'Black sun '+square(b.ink):''].filter(Boolean).join(' · ')
  ]
  const key=['− shade   + light   × crosslight   ■ stone','O/o lamp on/off',
    b.period?'U/u tidal lamp on/off':'',b.tiles.includes('~')?'~ water':'',
    /[\/\\]/.test(b.tiles)?'/ \\ mirrors':'',b.tiles.includes('+')?'☼ fixed lamp':'']
  return status.filter(Boolean).join('\n')+'\n\n'+floor(b,lux)+'\n'+key.filter(Boolean).join(' · ')+'\n\n'+board.tip
}

export function stageActions(c,add,board,finish){
  const f=c.f,b=f.run
  add('help',f.help?'Back to the floor':'Read the light rules',{hours:0,group:f.help?'Instructions':'Safety line'},()=>{
    f.help=!f.help;c.log(f.help?'Vale turns the slide over.':'The little town sharpens into focus.')
  })
  if(f.help)return
  if(b.free&&/[Oo\/\\]/.test(b.tiles))add('quick',b.quick?'Disarm shutter':'Arm instant shutter',{hours:0,group:'Lamps and mirrors',hint:'When armed, your next lamp switch or mirror turn spends no beat.'},()=>{
    b.quick=!b.quick;c.log(b.quick?'You catch a sliver of time under the shutter.':'You let the shutter fall.')
  })
  const current=optics(b).lux
  for(const m of controls(b)){
    const result=play(b,m,board)
    const {b:next,events,lost,won,collected,lux,shade,instant}=result
    const group=m.to!=null?'Footwork':m.tile!=null?'Lamps and mirrors':'In hand'
    const label=m.label+(m.to!=null?' to '+square(m.to):'')
    const hint=[instant?'No beat':'',level(shade),...events]
    if(m.id==='shift')hint.push('Once per trip. The tide keeps its place.')
    if(won&&b.stage==='hand'&&!f.home)hint.push(echoAt(next)===b.home?'Settle together permanently':'Settle apart permanently')
    if(!won&&!lost){
      if(m.to==null){
        const changed=[]
        for(let p=0;p<25;p++)if(level(lux[p])!==level(current[p]))changed.push(square(p)+['−','+','×'][Math.min(2,lux[p])])
        if(changed.length)hint.push(changed.join(' '))
      }
      const moved=next.foes.map(([p,,day],i)=>p===b.foes[i][0]?'':(day?'Shears':'Hound')+' to '+square(p)).filter(Boolean)
      if(moved.length)hint.push(moved.join(', '))
    }
    add(m.id,label,{group,hours:!instant&&next.beat%4===0?1:0,hint:hint.filter(Boolean).join(' · ')},()=>{
      c.log(label+'. '+events.join(' · '))
      for(const i of collected)c.log(board.goals[i][3])
      if(lost||won)finish(c,board,next,won)
      else f.run=next
    })
  }
  add('pull','Pull out',{group:'Safety line',hours:0,hint:b.stage==='fleet'?(f.fleet.bell?'End this voyage. The pilot saves cargo from earlier decks.':'Abandon this voyage and its unlanded cargo.'):'Leave this attempt behind. Keep all earlier gains.'},()=>{
    finish(c,board,b,false)
  })
}
