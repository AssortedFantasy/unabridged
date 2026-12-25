// One commission per landing. Ordinary freight still sells by origin.
// sail:yards is the full circuit, f.yards holds the ports granting quick refits.
const projects={
  E3:['D2','E5','A ward for the drowned','The fever ward has a dry roof by the weekend. On the first night a girl walks its length on the beds, testing every quilt for the one she came in with.'],
  D2:['B1','A5','The flying school','They blacken one side of each brass strip over the fire. You can see the little wings turn against the cliff from three miles out.'],
  B1:['C4','E5','A landing under the tower','The new ferry has a tiled roof. Mat comes down to ride it all the way round the rock. He has lived here forty years without seeing the other side.'],
  A3:['D2','A5','Cots for the newborn','The cradle swings on brass pins. A boy with a mallet hits it as hard as a breaking sea. The doll inside sleeps through it.'],
  C4:['E3','A3','The orchard wedding','The two families argue until dark about which fruit to press first. Meanwhile the children have started on both. At the turning tide the two long tables float quietly together.'],
  E5:['E3','C4','The fruit barge','A boy in a paper cap starts a pie business above the warmest of the pipes. It takes three boats to bring the kiln hands out to lunch.'],
  A5:['B1','A3','Ink for the inn','They cook the soot with the juice of green pears. When the shutters come down the names in the guest book shine just bright enough to read.']
}
export function commissions(c,add,ports) {
  const f=c.f,open=Object.keys(projects).filter(p=>!f.yards?.includes(p))
  if(f.delivered.length<2||!open.length)return
  const goods=p=>ports[p][2]+' from '+p
  const order=p=>p+' · '+projects[p][2]+' — '+goods(projects[p][0])+' and '+goods(projects[p][1])
  add('orders','Read the shipyard orders',{group:'Freight',hours:0,
    hint:'Bring two different express lots together. Earn 20 coin and two-hour refits at the receiving port.'},()=>{
    c.log('Both lots must still be express. Keep them aboard until you can deliver together. Each yard pays once.\n'+open.map(order).join('\n'))
  })
  if(!open.includes(f.p))return
  const [a,b,title,line]=projects[f.p]
  // Spend the nearest expiry from each origin, preserving later loads.
  const take=k=>f.hold.filter(x=>x.from===k&&x.due>=c.hour).sort((x,y)=>x.due-y.due)[0]
  const left=take(a),right=take(b)
  add('supply','Supply '+title.toLowerCase()+' · 20 coin',{group:'Freight',hours:0,
    hint:'One fresh lot each of '+goods(a)+' and '+goods(b)+'. Future refits here take two hours.',
    disabled:left&&right?'':'Need express '+[!left&&goods(a),!right&&goods(b)].filter(Boolean).join(' and ')},()=>{
    f.hold=f.hold.filter(x=>x!==left&&x!==right)
    f.yards??=[]
    f.yards.push(f.p)
    c.give('coin',20)
    c.log(line+' The yard gives your boat the first place on the slip from now on.')
    if(f.yards.length===Object.keys(projects).length)c.mark('yards','Supplied all seven yards of the Pear Sea')
  })
}
