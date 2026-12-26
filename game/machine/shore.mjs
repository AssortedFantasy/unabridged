const endings=[
  ['watch','Take turns at the drain','Four rescued strips. Two sky pegs per flight, even without the clip.',
    f=>f.saved.length>=4,
    'Sen volunteers the first shift. The old woman has to be coaxed to lift her arm out. Under the water it is still a girl’s arm. It always will be.\n\nShifts last an hour. The little towns with no clocks use a dropping bead of amber glass, with its own gravity. On market days the queue of people who want to put their hand through the sky goes all round the hospital.',
    'The woman on duty has a small bundle in the crook of her free arm. Brin brings her a hot drink. “There’s another of us on the way,” she says.'],
  ['seam','Sew the drain shut','Fly the long needle. One more hull point on every flight.',
    f=>f.chart.includes(3),
    'You row a loop of suture around the drain. Together the two Brins draw it tight as a purse. For a while the sky looks like the inside of an old woman’s mouth. Then the stars smooth themselves out.\n\nThe hospital is sealed. No new worlds admitted. The Brins walk home in their bare feet to see how many patients they’ve got.',
    'A row of little bright knots on the water. Boatmen tie up to them to fish. The hospital sends its regrets and an empty bottle of cough medicine.'],
  ['tide','Teach the drain to breathe','Photograph the orrery and collect the black snow. Reverse any flight wind.',
    f=>f.chart.includes(2)&&f.chart.includes(4),
    'The towns lie down and stretch out and spell BREATHE IN. The wet instructions on the walls run down and collect in the mouth of the drain. For the first time since the making of the machine the water goes backwards.\n\nAll round the edge of the Lantern Sea people rush out with buckets to save the stranded stars. The old nurse walks up the beach with her shoes round her neck.',
    'The tide is far out. A whole new crop of planets has appeared on the mudflats, each with a fine white root. Brin is teaching the neighbours to weed between them.']
]
export function shoreScene(f){
  if(f.end)return endings.find(e=>e[0]===f.end)[5]+' The postal pilot is in the loft.'
  if(f.chart.includes(5))return 'Brin has heard her own voice come up out of the drain. Talk to her before choosing a permanent repair.'
  if(f.saved.length>=2)return f.saved.length+' strips clear. The drying loft is open. Sen wants you on board.'
  return f.saved.length?'Find a second crew at the wringer, then visit the drying loft.':'“That hem there. If you’d be so good.” Inside, someone taps on glass.'
}
export function shore(c,add){
  const f=c.f
  if(f.chart.includes(6)&&c.state.flags.engineer)add('cross','Walk the silver strap to Clover',{hint:'Arrive at the buckle works.'},()=>{
    c.move('engineerBuckle');c.log('It takes a little practice to walk along an edge with no width. Follow the rivets.')
  })
  if(f.saved.includes(4))add('six','Ask Six about the hands',{hours:0},()=>{
    c.log('“A nurse has a hundred and eleven permitted movements. That leaves her free to do whatever she likes with her face.” Grandmother Six lowers her voice. “When your friend hangs up a sheet she always gives it one little pat. One hundred and twelve.”')
  })
  if(!f.chart.includes(5))return
  if(!f.end){
    add('brin','Tell Brin who is on duty',{hours:0},()=>{
      f.told=true
      c.log('“I knew that already. You can hear her breathing in the plughole.” Brin goes on folding for a while. “You haven’t said how old she looks.”\n\nYou tell her. It takes a while. When you finish, she picks up the top sheet to put it away and every sheet in the pile comes up with it, frozen solid.\n\n“I’ll go now,” she says. “But if you can possibly think of another way before I get to the water, I’d like to hear it.”')
    })
    if(f.told)for(const [id,label,hint,ready,story] of endings)add(id,label,{hours:3,hint:hint+' Permanent. Opens postal flights.',disabled:ready(f)?'':'More work needed.'},()=>{
      f.end=id;c.mark(id,label);c.mark('relief','At last a change of shift')
      c.xp('heart',3);c.give('machineTin');c.log(story+'\n\nA ring of tin lies on the wet stone. Sen has found a job carrying letters. She says you can have the boat.')
    })
  }else if(!f.breakfast)add('breakfast','Buy breakfast for both Brins',{hours:1,cost:{bread:2}},()=>{
    f.breakfast=true
    c.log('They pull the same faces at the crust. Then the younger one opens a jar of hard yellow mustard and the older one looks on, scandalised.\n\n“Can’t stand the stuff,” says the old one.\n\nIt is the beginning of a long and deeply satisfying search for differences.')
    c.give('machineApron');c.mark('breakfast','The two Brins disagree about mustard')
  })
}
