import {attack} from './fight.mjs'
import {afloat,cheer,dayAtSea,defence as def,escortName,fleet,grantPort,market,pay,place,ports,portName,ready,repair,seaWarning,start,t,territory,walk,wanted} from './sea.mjs'
const offices={
  hall:['Meeting hall',4,'Recover 1 mood every second sea turn.'],
  quay:['Free quay',3,'An extra mark of revenue each sea turn.'],
  wall:['Fortress',5,'Raise defence by 2.']
}
const tariffs={
  open:['Free trade','Earn 2 marks each sea turn.'],
  levy:['Levy a tenth','Earn 4 marks but lose 1 mood per sea turn. At zero mood you lose the port and its treasury.'],
  feast:['Public kitchens','No base revenue. Gain 1 mood each turn, up to 5.']
}
const city=f=>f.gov[f.port]
function status(g){
  return (g.kind==='occupied'?'Military':g.kind==='elected'?'Elected':'Chartered')+' · Mood '+g.mood+'/5 · Treasury '+g.bank+'/18 · Defence '+def(g)+'/3 · '+tariffs[g.rule][0]+(g.works?' · '+offices[g.works][0]:'')+'.'
}
function board(f){
  return ports.map(([name],i)=>name+' · '+(f.gov[i]?status(f.gov[i]):f.gates[i]?'Open gates':'Crown port')+(f.spy[i].ally?' · Inside agent':'')).join('\n')
}
const local=[
  ['The names office','Under the chalk on the cliff are other names, a whole town of them, from the judge to the night-soil men. There is a blind woman up a ladder singing the names into a jar.'],
  ['The river mouth','Something catches on your boot. A sword blade, turned brown and light as the wing of a dead leaf. Upstream the sky over a factory chimney is dark with birds.'],
  ['The fifty roofs','A little girl stands in the steam with a handful of broken shells. One by one she lets them fall into a bucket between her feet. Behind her a man with the skin of his face peeling in strips is trying to take the bucket away.'],
  ['The high bell','On the steps of the Admiralty building a naval pensioner plays the fiddle for pennies. You put a coin in his cap. He turns it over, inspects the date and gives it back with a little shake of the head.']
]
function approach(f,i){
  if(i===2&&f.local[i]==='strike')return 'Fifty long roofs, and not a thread of steam between them. A line of washing stretches from the first chimney to the last.'
  if(i===2&&f.local[i]==='days')return 'The boilers go out one by one at the evening bell. A hundred people sit on the harbour wall swinging their bare feet over the water.'
  return ports[i][4]
}
function arrival(c,i){
  const f=c.f; f.port=i; c.move('tideHarbour')
  c.log('You leave the guns run in and the washing up to dry. '+approach(f,i))
}
function chart(c,add){
  const f=c.f
  for(const [i,[name,place]] of ports.entries()){
    add('port'+i,'Sail to '+name,{group:'Coast',hours:i+2,hint:place+'. A visit under truce costs no sea turns.'},()=>arrival(c,i))
    if(f.gov[i])market(c,add,'office'+i,'Govern '+name,()=>{
      f.port=i;f.remote=true;c.move('tideHouse')
      c.log('A boat goes off to '+name+' with your instructions. The last governor used to use a pigeon. After the pigeon voted against him he had it put in the soup.')
    },{group:'Dispatches',hint:status(f.gov[i])})
  }
  if(f.threat!=null) {
    const target=f.gov[f.threat]
    if(target.garrison<3)for(const [i,g] of f.gov.entries())if(i!==f.threat&&g?.garrison){
      add('relief'+i,'Send a company from '+portName(i)+' to '+portName(f.threat),{group:'Defence',hours:4,hint:'One sea turn. Before mood changes, defence at '+portName(i)+' falls to '+(def(g)-1)+' and '+portName(f.threat)+' rises to '+(def(target)+1)+'.'},()=>{
        g.garrison--
        target.garrison++
        c.log('At '+portName(i)+' the last man off the quay has to run. The women in the stern sheets pull him aboard by the straps of his pack.')
        dayAtSea(c)
      })
    }
    attack(c,add,'defend','Intercept the Crown at '+portName(f.threat),'reply',{soft:f.gov[f.threat]?def(f.gov[f.threat]):0},'A victory lets you keep the port. Retreat forces immediate resolution.','','Defence')
    add('withdraw','Call off the Crown attack',{group:'Defence',hint:'Trade a paroled captain’s favour. Reduce pursuit by 2.',disabled:!f.favors.length?'Release a captured ship first':''},()=>{
      f.favors.pop(); f.threat=null;wanted(f,-2)
      c.log('The captain swears you were seen two days ago all the way down the coast. By nightfall the horizon is clear.')
    })
  }
  add('patrol','Patrol your waters',{hours:8,group:'Dispatches',hint:'Advance one sea turn, gain 1 mark and repair 1 hull.'},()=>{
    pay(f,1);repair(f,1)
    c.log(c.pick([
      'You see a family, three generations in one open boat, trying to find a place to bury a dog. You lend them a rock, a shovel and your best reader.',
      'The herring boats have been tied together for a feast. You count nineteen couples dancing on one deck. A twentieth is dancing in a skiff that has come adrift.',
      'A sick lighthouse keeper signals from his balcony. You sail round and round the rock until the surgeon is finished making him comfortable.',
      'A race between two houseboats. One loses its dining room on the last bend. You throw out a line and tow it to shore.'
    ]))
    dayAtSea(c)
    if(territory(f)===4)c.mark('league','Held all four harbours of the Knife Tide')
  })
  if(f.heat>0)add('hide','Lie low in fog',{hours:10,group:'Dispatches',hint:'Reduce pursuit by 2. Does not stop an attack already underway.'},()=>{
    wanted(f,-2); c.log('With the guns covered and the long mast down you pass for a mussel boat. By dusk you’ve taken a respectable catch.')
    c.give('fish')
  })
  walk(c,add,'deck','Back to the quarterdeck','tideDeck','An oily canvas cover goes over the chart.')
}
function govern(c,add){
  const f=c.f,g=city(f),name=portName(f.port)
  if(!g){
    walk(c,add,'officeOut','Return to the chartroom','tideMap','You close the file.')
    return
  }
  const group='Government of '+name
  if(g.bank)add('dues','Draw '+g.bank+' marks',{group},()=>{
    pay(f,g.bank);g.bank=0; c.log('The money comes out in a tool chest. Below the last layer is a very old saw and the penny a joiner left in it for luck.')
  })
  for(const [id,[label,hint]] of Object.entries(tariffs))if(g.rule!==id)market(c,add,id,label,()=>{
    g.rule=id
    c.log({open:'They hang the old brass balance above the gate. The first trader through it is a very small boy selling handfuls of tar.',levy:'For a long time a crowd watches the tax man set out his spoons. Nobody offers to help.',feast:'When the lid comes off the first pot an old fellow on the quay lifts his cap. The children at the front can barely hold their bowls still.'}[id])
  },{group,hint})
  if(g.garrison<3)add('soldiers','Hire a defence company',{group,hint:'Spend 2 marks for 1 defence. Holding off the Crown without your fleet costs one company if present.',disabled:f.chest<2?'Need 2 marks':''},()=>{
    pay(f,-2);g.garrison++
    c.log('A platoon of dockhands marches across the square, each man in step with the fellow immediately behind him.')
  })
  if(g.mood<5)add('fair','Fund a fair',{group,hint:'Trade 2 marks for 2 mood.',disabled:f.chest<2?'Need 2 marks':''},()=>{
    pay(f,-2); g.mood=Math.min(5,g.mood+2)
    c.log('Late in the afternoon the baker comes down the hill in a helmet made of pastry. It takes your men three attempts to unhorse him.')
  })
  for(const [id,[title,n,hint]] of Object.entries(offices))if(g.works!==id)add('build'+id,'Build '+title+' · '+n+' marks',{group:'Public works',hours:6,hint:hint+(g.works?' Replaces '+offices[g.works][0]+'.':''),disabled:f.chest<n?'Need '+n+' marks':''},()=>{
    pay(f,-n);g.works=id
    c.log('At the laying of the first stone a pair of local boys walks across the wet mortar. At the opening the same two boys return to see if their tracks are still there.')
  })
  add('charter','Give up the port',{group,hint:'Return the treasury and the garrison to the town. Lose control and reduce pursuit by 3.'},()=>{
    f.gov[f.port]=null;wanted(f,-3)
    if(f.threat===f.port)f.threat=null
    c.log('The governor hands over the great key. The smith is there to take it. “We’ll have forks for the school out of this,” she says.')
    c.move('tideMap')
  })
  walk(c,add,'officeOut',f.remote?'Return to the chartroom':'Step outside',f.remote?'tideMap':'tideHarbour','You sign the ledger and drop a pinch of sand on the ink.')
}
function harbour(c,add) {
  const f=c.f,i=f.port,[name,,strength,type]=ports[i],spy=f.spy[i]
  const g=city(f)
  if(g)market(c,add,'office','Enter the port office',()=>{
    f.remote=false; c.move('tideHouse'); c.log('A little queue of petitioners moves aside to let you in.')
  })
  else {
    const soft=spy.damage+(spy.ally?2:0)
    attack(c,add,'siege','Force the channel at '+name,'fort',{port:i,power:strength,soft,name:name+' battery',type,range:2},(11+strength-soft)+' hull. Board for elections or destroy and occupy. Gain 1 pursuit.','','Take the port')
    const settle=(id,label,hint,disabled,fn)=>add(id,label,{hint,disabled,group:'Take the port'},()=>{
      fn();grantPort(c,i,'elected');c.xp('guile',2)
    })
    if(f.gates[i])settle('accept','Accept the surrender','No cost.','',()=>{f.gates[i]=false})
    if(spy.ally)settle('ballot','Win the harbour vote','Your local ally needs a second. Provide one favour or 4 marks.',f.favors.length||f.chest>=4?'':'Find a favour or 4 marks',()=>{
      if(f.favors.length)f.favors.pop()
      else pay(f,-4)
      c.log('The vote is taken on the stones of the beach. One pebble for the Crown, one for the sea. Your pile makes a small white mountain.')
    })
    if(f.exiles)settle('return','Restore the exiled council','Two favours buy an elected port.',f.favors.length>=2?'':'Parole two captains',()=>{
      f.favors.splice(-2,2)
      c.log('In a little procession they come down to the pier. The oldest carries the rusty money box of the last free council. The youngest carries a picture of a town she has never seen.')
    })
    if(f.letter)add('grant','Call in your commission',{group:'Take the port',hint:'Earn two bounties with a letter of marque. Spend both to claim a royal charter.',disabled:f.services<2?'Need two bounties':''},()=>{
      f.services-=2;grantPort(c,i,'chartered');c.mark('patent','Claimed a port under letters of marque')
      c.log('The letter is cut in two, the halves pasted side by side on the harbour notice board. A young man who had just finished whitewashing it asks for a transfer.')
    })
  }
  const [label,desc]=local[i]
  walk(c,add,'streets',label,'tideStreet',f.local[i]?'You take the familiar path up from the quay.':desc)
  walk(c,add,'chart','Return to the chartroom','tideMap','Petty calls the last boat out of the harbour.')
}
export default {
  init:()=>({port:0,spy:ports.map(()=>({damage:0,ally:false}))}),
  places:{
    tideMap:place('The chartroom','A wide white sheet of vellum made from the hide of a single ox. The four harbours are inked on it in black and red. There is plenty of room for more, especially on the pale underside.'),
    tideHouse:place('The office of the port',c=>'A desk, a folding chair and a stack of documents relating to '+portName(c.f.port)+'. Above them, a plate engraved with the duties of a good governor. The plate is turned to the wall.'),
    tideHarbour:place('Under a flag of truce',c=>portName(c.f.port)+' · '+approach(c.f,c.f.port)),
    tideStreet:place('Ashore',c=>c.f.local[c.f.port]?local[c.f.port][0]:local[c.f.port].join(' · '))
  },
  scene(c){
    const f=c.f
    if(c.at==='tideMap')return fleet(f)+' Sea turn '+f.watch+'. '+seaWarning(f)+'\n\n'+board(f)+'\n\nPatrols, relief companies and concluded battles advance sea turns. At pursuit 4 the Crown targets your weakest port, then the richest in a tie. Defence 3 holds unaided.'
    if(c.at==='tideHarbour')return (city(f)?status(city(f)):'Crown port. '+fleet(f))+' Favours '+f.favors.length+' · Bounties '+f.services+'.'
    if(c.at==='tideHouse'&&city(f))return status(city(f))+' Chest '+f.chest+' marks. Defence 3 repels a squadron. Mood 4+ gives 1 defence. Riots at mood 0 cost the port.'
  },
  actions(c,add){
    if(c.at==='tideDeck')walk(c,add,'map','Visit and govern ports','tideMap','You unroll the coast.')
    if(c.at==='tideMap')chart(c,add)
    if(c.at==='tideHarbour')harbour(c,add)
    if(c.at==='tideHouse')govern(c,add)
    if(c.at==='tideStreet')walk(c,add,'harbour','Return to the harbour','tideHarbour','A warm smell of tar. The ship is where you left her.')
  },
  tests:[
    {name:'chalk republic',steps:[start,t('council toddy up map port0 siege in chain in chain board elect office levy buildquay officeOut chart patrol patrol office0 dues feast soldiers officeOut patrol office0 fair open buildhall officeOut patrol')],check:c=>c.f.gov[0].works==='hall'},
    {name:'armoury and riot',steps:[start,t('map port1 siege in gun load gun load brace gun sack accept office levy officeOut chart patrol patrol patrol patrol')],check:c=>!c.f.gov[1]&&c.has('iron',2)},
    {name:'petition from exile',steps:[start,t('council toddy lawexiles up cruise dispatch chain in in board parole dispatch chain in in board parole back map port2 return office charter')],check:c=>!c.f.gov[2]&&!c.f.favors.length}
  ]
}
