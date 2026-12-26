import {jobs,jobOf,partners,ship,exchange,preview,waves,advance} from './float.mjs'

export const fresh=()=>({crew:'fia',page:'',won:{},run:null,tape:[],setting:'',regattas:0,solved:false})
export const items={
  listsOilskins:{name:'Double sleeves',slot:'body',traits:{sail:1,rain:2,guard:1},tags:'cloth waterproof',desc:'Oilskins stitched from a right-hand coat and a left-hand one.'},
  listsFoil:{name:'Reed foil',slot:'hand',traits:{focus:2,blade:1,speed:2},tags:'weapon blade reed',desc:'The length of the shore you stood on as a child. Wear it in a single bout for Two banks, a guard against blades and blows.'},
}
const group='Floating boards'
const names=['Near','Far']
const total=p=>['yard','shirts','lamps'].filter(k=>p.won[k]).length
const signs=n=>n>0?'+'+n:String(n)
const line=(e,seq)=>seq.map(k=>e.moves[k][0]).join(' → ')
const know=c=>Object.keys(c.f.reach.won).length>0
const canEnter=(c,id)=>id==='lesson'||(id==='return'?total(c.f.reach)===3:c.f.reach.won.lesson||c.f.won.fia)
const mate=(c,e)=>partners(c,e)[c.f.reach.crew]||partners(c,e).fia
const tally=r=>{
  const m=jobOf(r)
  const special=r.id==='shirts'?' · Doubles '+r.pairs+'/2':r.id==='yard'?' · Ground '+advance(r)+'/6':
    r.id==='return'?' · Ripostes '+r.answered.map((x,i)=>x?names[i]:'–').join(' / '):''
  return 'Touches '+r.hits+'–'+r.loss+' (lose at '+m.limit+')'+special
}
function verdict(r){
  if(!r.result)return ''
  return {overboard:'Overboard',out:'Too many touches conceded',late:'Out of time',win:'Win'}[r.result]
}
const boardState=d=>'distance '+d.range+', ground '+signs(d.ground)+', breath '+d.air+'–'+d.wind
const directions='Both boards use the yard rules. After each exchange the tide adds to ground. At +4 you send a rival over, bank four ground and restart at 0 with distance 2. At −4 either of you going overboard ends the attempt unless a rescue remains. Conceding the limit loses even if you reach your goal.\n\nChange boards before attacking. Both spend one breath unless you have quick feet. Your partner repeats the drill, breathing instead when too tired. Spend a call to change just this exchange. Check the hints for results after the tide. Leaving pauses the attempt.'
function show(e,r){
  const m=jobOf(r),{boards,me,foes,move,want}=preview(e,r),wave=waves(r)
  return [m.name+' · Exchange '+(r.i+1)+'/'+m.turns+' · '+tally(r),
    m.goal,
    ...boards.map((d,i)=>names[i]+' · '+(i===me?'You':r.crew.name+' uses '+e.moves[move][0]+(want!==move?' (tired)':''))+' vs '+e.circuit[d.id].name+' · '+e.moves[foes[i]][0]+' · tide '+signs(wave[i])+'\n'+boardState(d)),
    'Calls '+r.calls+(r.crew.sign?' · '+r.crew.name+' knows '+e.moves[r.crew.sign][0]:'')+' · Rail rescues '+r.rail+(r.quick?' · Quick feet':'')+' · −4 on either board is overboard.',
    r.help?'\n'+directions+'\nDrill · '+line(e,r.crew.pattern)+'\nTides near / far · '+m.weather.join(' / '):''
  ].filter(Boolean).join('\n')
}
export function scene(c,e){
  const p=c.f.reach
  if(p.run)return show(e,p.run)
  if(p.page==='crew')return 'Choose a partner. Yard teachers join after a lesson. A pupil or guard can follow the drill you write at the yard. The Cutwater skater follows your latest performance.'
  const chosen=mate(c,e)
  return ['Partner · '+chosen.name+' · '+line(e,chosen.pattern),
    !know(c)?'Fia Two-Fathers wants a second on the moving water. Start with a dry crossing. Any loss costs only time. For cargo work without a sword, take the path to the four locks.':
    total(p)<3?'Find the window, shirts and lamps in the old flood. '+total(p)+'/3 recovered.':
    !p.won.return?'Both fathers have come to make the crossing.':'The old flood is over. There are two names on the door of the boathouse.',
    p.won.return&&!c.done('doubles:door')?'The other girl was last seen under the millpond at Cutwater Ice Club in the Pale Reach.':'',
    p.won.return&&c.done('doubles:door')&&!p.met?'Someone is tapping on the underside of the boat.':''
  ].filter(Boolean).join('\n')
}
const marks={lesson:'scull',yard:'frame',shirts:'cuffs',lamps:'lamps',return:'twins'}
function end(c,r){
  const p=c.f.reach,m=jobOf(r)
  p.run=null
  if(r.result!=='win'){
    c.log(verdict(r)+'. '+(r.result==='overboard'?'The river is just deep enough to make a sitting duck of you.':'Aunt Punt hooks the boards back to the bank.')+' Set out again at any time.')
    return
  }
  p.tape=r.history
  if(r.race){
    p.regattas++;c.give('coin',5);c.xp('blade',1)
    c.log('Another pair of names on the damp roll of honour. Five coin from the race committee.')
    if(p.regattas===3){c.mark('regatta','Won three races on the old channel');c.give('gem');c.log('Three wins. The committee give you the red stone they were using to keep the paper flat.')}
    return
  }
  if(p.won[r.id]){c.log('You run through the old crossing again. The marks of your feet are still visible on the planks.');return}
  p.won[r.id]=true;c.mark(marks[r.id],m.name+' on the old channel')
  c.log(m.end);c.xp('blade',2)
  if(r.id==='lesson'){
    c.log('Fia chalks a line down an alder board. On the left she writes the strokes of the near fencer, on the right those of the far. “Take it up to Cutwater Ice Club in the Pale Reach. They can skate either half.”')
  }else if(r.id==='return'){
    c.give('listsFoil');c.give('coin',12)
    c.log((r.answered.every(Boolean)?'Both fathers return the old salute.':'Your chalk has marked the same place on both men.')+' Fia looks down at her feet, bare of any shadow. “There were two of us. So who have I been standing on?”\n\nThe fathers have made a foil out of river grass for you. They also hand you two purses of six coin, each perfectly certain the other has forgotten to pay.')
    if(c.done('doubles:door'))c.log('You know that girl. She was holding a door above a burning street. There is a tapping on the side of the boat.')
    else c.log('The last slide shows a girl with a sword bracing a door against a fire. On the far side of the glass, a millpond. The skaters up at Cutwater in the Pale Reach might know the place.')
  }else{
    c.give('coin',4)
    if(r.id==='shirts')c.give('listsOilskins')
    c.log('Four coin in salvage pay.'+(r.id==='shirts'?' The laundress throws in a set of oilskins.':''))
  }
}
function fight(c,add,e,r){
  const {boards,me,mate:side,move}=preview(e,r)
  const field=names[me]+' board · your move'
  for(const k of [...e.basic,...(c.f.school?[e.circuit[c.f.school].move]:[])]){
    const [name,cost,,,,,,hint]=e.moves[k],z=exchange(e,r,k)
    add('float'+k,name+' ('+signs(-cost)+')',{group:field,hours:0,disabled:boards[me].air<cost?'Need '+cost+' breath.':'',
      hint:hint+' '+tally(z)+' · Ground '+z.boards.map(x=>x.ground).join(' / ')+' · Your breath '+z.boards[me].air+(z.result?' · '+verdict(z):'')},()=>{
      c.f.reach.run=z
      c.log(name+' with '+e.moves[move][0]+'. '+tally(z)+'.'+(z.rails>r.rails?' A rival goes over. Four ground banked.':'')+(z.rail<r.rail?' A hook catches your belt before you hit the water.':''))
      if(z.result)end(c,z)
    })
  }
  const support='On the other board'
  add('change',r.cross?'Cancel change':'Change boards',{hours:0,group:support,
    disabled:!r.quick&&!r.cross&&r.boards.some(x=>!x.air)?'Both need breath.':'',
    hint:r.quick?'Free. Preview before committing.':'Costs both one breath on attack. Preview freely.'},()=>{
    r.cross=!r.cross;c.log(r.cross?'You signal a crossing.':'You hold your side.')
    if(r.order&&preview(e,r).want!==preview(e,r).move){r.order='';c.log('Too tired for the call now. You take it back.')}
  })
  if(r.calls)for(const k of ['cut','butt','heave','turn','rest',...(r.crew.sign?[r.crew.sign]:[])]){
    const [name,cost,,,,,,hint]=e.moves[k]
    if(r.order===k)continue
    add('call'+k,'Call for '+name,{hours:0,group:support,disabled:boards[side].air<cost?'Partner needs '+cost+' breath.':'',hint:hint+' Spend a call when you attack.'},()=>{
      r.order=k;c.log(k===r.crew.sign?iceSigns[k]:'You show your partner the sign for '+name+'.')
    })
  }
  if(r.order)add('uncall','Return to the drill',{hours:0,group:support},()=>{r.order='';c.log('The sign passes.')})
  add('pairRules',r.help?'Fold the bill':'Show rules and tide table',{hours:0,group},()=>{r.help=!r.help;c.log('The bill is printed on sailcloth.')})
  add('pull','Pull in the boards',{hours:0,group,hint:'Concede this attempt only.'},()=>{c.f.reach.run=null;c.log('Back to the bank with both planks.')})
}
const iceSigns={
  arch:'“I’m the light end,” says Sedge. She takes two steps back for the jump.',
  coil:'A bowline drops neatly about a wrist. There is no slack in Sedge’s end.',
  toll:'Jory watches the other blade in the water. “I can see him start to think about it.”',
  staff:'Jory lays his bell against the shaft. A long, low note goes up the river.',
  mill:'Tal flicks the blade round. “Midge taught me this one. You can tell her I said so.”',
  slip:'“Watch the first crack,” Tal calls. “That’s all the room you need.”'
}
function enter(c,e,id,race){
  const f=c.f,p=f.reach,crew=mate(c,e)
  const calls=1+Number(c.rank('heart')>=3)+Number(c.done('lists:boats'))
  const quick=c.trait('speed')>=2||p.crew==='ice'
  const rail=Number(f.shadow==='bound')+Number(p.crew==='oar')
  p.run=ship(e,id,crew,calls,quick,rail,race)
  c.log(jobOf(p.run).start)
}
function race(c,e){
  const i=c.f.reach.regattas
  const ids=['bea','amos','kit','vale','kel','nettle','fia','duke']
  const a=ids[i%8],b=ids[(i+3+Math.floor(i/8)%4)%8]
  const target=5+i%3
  return {name:'Weir race '+(i+1),foes:[a,b],offsets:[Math.floor(i/8)%5,i%4],turns:7,limit:6,
    goal:'Score '+target+' touches across the boards.',target,
    weather:i%2?['0--0+00','0+00-0-']:['0+00-0-','0--0+00'],
    start:e.circuit[a].name+' and '+e.circuit[b].name+' take the downstream end. The race committee opens one gate of the weir.'}
}
export function actions(c,add,e){
  const f=c.f,p=f.reach
  if(p.run)return fight(c,add,e,p.run)
  if(p.page==='crew'){
    for(const [k,v] of Object.entries(partners(c,e)))add('crew'+k,'Take '+v.name,{hours:0,group:v.pattern.length>6?'Long drills':'Partners',hint:v.blurb+' '+line(e,v.pattern)+'.'},()=>{
      p.crew=k;p.page='';c.log(v.name+' steps up. '+line(e,v.pattern)+'.')
    })
    add('leaveCrew','Keep current partner',{hours:0},()=>{p.page='';c.log('You leave the crews as they are.')})
    return
  }
  add('crew','Choose your second',{hours:0,group,hint:'Select a drill, a teacher, a skater or a local hand.'},()=>{
    p.page='crew';c.log('The crews put their names down on the back of an old gates bill.')
  })
  for(const [id,m] of Object.entries(jobs))if(canEnter(c,id))add('pair'+id,(p.won[id]?'Repeat ':'Try ')+m.name,{group:p.won[id]?'Rehearse':group,hint:m.goal+' '+m.turns+' exchanges, lose at '+m.limit+' conceded.'},()=>enter(c,e,id))
  if(p.won.return){
    const m=race(c,e)
    add('pairRace','Enter '+m.name,{group,hint:m.foes.map(k=>e.circuit[k].name).join(' and ')+'. '+m.goal+' Win 5 coin.'},()=>enter(c,e,'race',m))
    if(c.done('doubles:door')&&!p.met)add('tapping','Answer the tapping',{group:'The two sisters',hint:'Introduce Fia to the girl from the burning door.'},()=>{
      p.met=true;c.mark('sisters','Gave two sisters the use of a single boat')
      c.log('Fia leans out over the water. A flat young woman climbs aboard, shakes the weed out of her hair and sits down at the other oar. They turn their cuffs back at exactly the same instant.\n\n“Have you got a name?”\n\n“Had yours. I thought I might try May.”\n\nThe father on the far bank holds one hand up to his mouth. As the boat goes by he tries the name very quietly, to himself.')
      c.log('The sisters will take you between the boathouse and Cutwater. There is a way through on the old water.')
    })
    if(p.met&&c.items.doublesBoots)add('north','Row north with May',{group:'The two sisters',hint:'Follow the old channel straight to Cutwater Ice Club.'},()=>{
      c.move('doublesClub');c.log('The current turns white and suddenly there are people going past on skates. You have arrived in the last inch of open water.')
    })
  }
}
export function note(c){
  const p=c.f.reach
  if(p.run)return 'Floating boards off the fencing yard · '+jobOf(p.run).name+', exchange '+(p.run.i+1)+'.'
  if(know(c)&&!p.won.return)return 'At the boathouse, '+(total(p)===3?'make the crossing of the fathers.':'recover three traces of the flood. '+total(p)+'/3.')
  return ''
}
