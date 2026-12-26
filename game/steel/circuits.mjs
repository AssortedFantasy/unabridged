// Optional field exercises alongside a real trail. No new roads or global
// controls. A patrol never replaces Give battle, a boss, or a pending call.
export const circuits={
  far:{
    title:'The wrong bank',people:[['Lighterman',4,10,6]],
    rules:'Take the boatman across the foe to pace 7. The river pulls loose patients left each beat.',
    intro:'A barge has come loose from the bank. The lighterman is buried to the elbows in a pile of wet grain. “You want me over there,” he says, nodding at the far shore. “Over here I’m already dead.”',
    end:'The boatman gets the barge round by standing up on his good leg and using the other one for a rudder. From the far shore he waves a patched red mitten.'
  },
  watch:{
    title:'The lying-in field',people:[['Luce',4,12,3]],
    rules:'Hold the litter on pace 4 for two beats in a row without losing HP. Use Cover or a quilt. Carrying alone is not enough.',
    intro:'There is a little brass button in the middle of the fighting ground. The midwife tells you this is the door to her house. “Hold her steady right there. Give me two good knocks and I’ll pull her through.”',
    end:'The midwife’s house opens at your feet. For just a moment a woman looks up through the door with two small dark heads asleep on her breast. One head turns to listen to the fighting.'
  },
  divide:{
    title:'Opposite orders',people:[['Cadet',1,9,6],['Deserter',5,10,0]],
    rules:'Take the cadet to pace 7 and the deserter to 1. Both lose two extra strength whenever they end a beat within one pace of each other.',
    intro:'The two are brothers and in the same regiment. Their commandant gave them opposite orders to see which one would follow. Now neither can go home by the same road as the other.',
    end:'Two gates open. At the last possible moment each man turns his coat inside out. They walk out of the wrong gates, arm in arm with the men who came to arrest their brothers.'
  }
}
export function circuitsMenu(c,add){
  const w=c.f.cart,group='Field certificates'
  if(w.patients<3)return
  for(const [k,d] of Object.entries(circuits)){
    if(k===w.patrol)continue
    add('set'+k,d.title+(w.proofs?.[k]?' · earned':''),{group,hours:0,hint:d.rules+' Choose a regular trail. Rescue everyone before beating an enemy with at least 18 life.'},()=>{
      w.patrol=k
      c.log('Inspect a trail anywhere with Look for trouble, then choose Bring the cart. '+d.rules+' These fights use your real health. Take the stretcher out or win after getting everyone to safety.')
    })
  }
  if(w.patrol)add('offduty','Put the field roll away',{group,hours:0},()=>{
    w.patrol='';c.log('You leave the field roll hanging by the door. Ordinary stretcher calls are still on the board.')
  })
}
export function grade(c,b){
  const r=b.rescue,w=c.f.cart
  if(!r.a.every(p=>p.safe)){
    c.log('A white flare goes up. The cart takes the burden from your hands. No certificate this time.');return
  }
  if(b.max<18){c.log('Good practice. For a certificate, face an enemy with at least 18 life.');return}
  if(w.proofs?.[r.k]){c.log('Another safe crossing goes in the book.');return}
  w.proofs||={}
  w.proofs[r.k]=b.id
  c.mark('field'+r.k,'Field certificate · '+circuits[r.k].title)
  c.xp('heart',3);c.give('coin',9)
  c.log(circuits[r.k].end+' Nine coins and a field certificate.')
  if(Object.keys(w.proofs).length===3){
    c.give('steelCoach');c.mark('carriage','Took the white cart up and down the road')
    c.log('The girl from the Ward backs a white pony into the shafts and lifts you into the driver’s seat. “Go on then. You never know where they’ll want you next.” Wear the white cart to carry two patients and outflank the enemy on ordinary calls.')
  }
}
