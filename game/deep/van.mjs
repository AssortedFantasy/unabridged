// After the families meet, Sol's van stays at its last stop even through a
// seam change. -1 is daylight. The van never follows ordinary player travel.
// deep:van opens one remote cache retrieval per seam at Copper Delve.
const pos=i=>(Math.floor(i/3)+1)+'WCE'[i%3]
export function vanLead(f){
  if(f.bell==='account'&&f.van>=0)return 'Sol’s van at '+pos(f.van)+'. Bring it to 1C.'
}
function daylight(c){
  const f=c.f
  f.van=-1
  c.mark('van','Went back for Sol Vell')
  c.log('Dene is waiting at the Hat with his Sunday clothes. She gives you his work shirt to hold while she counts the pins in his collar. There ought to be three and there are three.')
  if(!f.court){
    f.proof.push('brake slip')
    c.log('The brake slip inside the door gives a date, a shift and the signature of the man who sent him down. One piece of evidence for the inquiry.')
  }
  c.log('“That little van went everywhere,” says Dene. “It can go again.” Nell rigs a line from the mine. Once each seam you can bring one whole cache up without going down for it.')
  c.log('They take the cage together. Halfway up, somebody starts ringing all clear. A hand goes over the clapper. The rest of the way you hear the wheels going round.')
}
export function returnVan(c,add,beat){
  const f=c.f,i=f.at
  if(f.bell!=='account'||f.van!==i)return
  const group='The timekeeper’s van'
  const pull=(id,j,label,noise)=>add(id,label+' · '+pos(j),{
    group,hint:(noise?'Add '+noise+' strain. ':'No strain. ')+(j===1?'Bring Sol home. ':'Leave the van there. ')+'One beat. Beasts still act.'
  },()=>{
    c.log(!noise?'You lift the pawl. A bucket on the other end of the rope fills from the flood. You and the van go up like a pair of corks.':
      i===8?'Half a turn and chock the wheels. Half a turn and chock the wheels.':
      j===1?'Nell reaches down with a boat hook and catches the little loop at the front.':
      'A wheel begins to squeak. Somebody has tied a little can of oil to the axle, in easy reach.')
    beat(c,noise,0,j)
    if(f.at!==j)return
    f.van=j
    if(j===1)daylight(c)
  })
  const noise=f.friend===3||c.trait('haul')>=4?2:4
  if(i%3===2)pull('vanwest',i-1,'Winch the van across',noise)
  if(i>=3)pull('vanup',i-3,'Winch the van up',noise)
  if(f.wet.includes(i))pull('vanwater',1,'Ride the cistern counterweight',0)
}
export function dispatchVan(c,add,cargo){
  const f=c.f
  if(f.van!==-1||f.sent===f.cycle)return
  const stops=f.rooms.flatMap((r,i)=>Object.keys(r.stash).length?[i]:[])
  if(!stops.length)return
  const group='The timekeeper’s van'
  add('van',f.dispatch?'Leave the van here':'Send the van for a cache',{group,hours:0,hint:'Bring up one entire cache per seam. Choose a station.'},()=>{
    f.dispatch=!f.dispatch
    c.log(f.dispatch?'The line forks twenty-one ways. Each lifting hook has a different number of teeth.':'Nell puts the key in her apron.')
  })
  if(f.dispatch)for(const i of stops){
    const r=f.rooms[i]
    add('fetch'+i,'Bring up '+pos(i),{group,hint:cargo(c,r.stash)},()=>{
      for(const [id,n] of Object.entries(r.stash))c.give(id,n)
      r.stash={}
      f.dispatch=false
      f.sent=f.cycle
      c.log('A little white van comes up in the big black cage. Nell sets a brick under the wheel where you used to put your boot.')
    })
  }
}
