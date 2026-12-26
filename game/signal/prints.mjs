// The sand plays a fugitive's last quarter hour. The mastiff follows
// strongest scent globally, breaking shortest-road ties by printed order.
const roads={
  Pier:['Laundry','Arch'],
  Laundry:['Pier','Baths','Foundry'],
  Arch:['Pier','Foundry','Yard'],
  Baths:['Laundry','Yard'],
  Foundry:['Laundry','Arch','Court'],
  Yard:['Arch','Baths','Court'],
  Court:['Yard','Foundry']
}
const route=['Court','Foundry','Arch','Laundry','Baths','Yard','Court','Foundry','Laundry','Pier','Arch','Yard','Court']
const aimed=s=>route[s.t]
const fresh=()=>({t:0,at:'Pier',dog:'Foundry',smell:{},wash:false,held:false,proof:false,over:''})
function step(at,to){
  const seen=new Set([at]),queue=[[at,at]]
  for(const [here,first] of queue){
    if(here===to)return first
    for(const there of roads[here]){
      if(seen.has(there))continue
      seen.add(there);queue.push([there,here===at?there:first])
    }
  }
}
function hunt(s){
  let target=s.at,strength=s.wash?0:2
  for(const [room,n] of Object.entries(s.smell))if(n>strength){
    target=room;strength=n
  }
  return strength?step(s.dog,target):s.dog
}
function act(s,what){
  const copy={...s,smell:{...s.smell}}
  if(roads[s.at].includes(what))copy.at=what
  if(what==='soap')copy.wash=true
  if(what==='seal')copy.proof=true
  if(what==='drag')copy.smell[copy.at]=7
  copy.t++
  if(!copy.held){
    copy.dog=hunt(copy)
    if(copy.dog===aimed(copy))copy.held=true
    else if(copy.dog===copy.at)copy.over='dog'
    else if(copy.at===aimed(copy))copy.over='gun'
  }
  for(const k in copy.smell)if(--copy.smell[k]<=0)delete copy.smell[k]
  if(!copy.over&&copy.at==='Court')copy.over='court'
  if(!copy.over&&copy.t>=12)copy.over='tide'
  return copy
}
const outcomes={gun:'The gun goes off.',dog:'The dog catches you.',tide:'The tide returns.',court:'Reach sanctuary.'}
function predict(s,what){
  const p=act(s,what)
  return (p.held?'Gunman pinned.':'Dog to '+p.dog+' · Gunman to '+aimed(p)+'.')+' '+(outcomes[p.over]||'')
}
export function printScene(c){
  const f=c.f,s=f.sand
  if(f.ends.print)return f.ends.print==='trial'?'The mastiff is a public hero. In a little curtained booth a solicitor takes depositions from the dead.':'An uneven line of prints runs from the pier to a door with no number on it. At sunset the keeper sets out a bowl of water.'
  if(!s)return 'The postman and the wardress recognise the smell. A man in a prison coat walking up from the pier. His tracks have been printed on the sand every day since the Reversal. Follow inside his footsteps to change where they end.'
  if(s.over==='court')return 'Sanctuary. The man turns around in his own tracks. He has Pim’s face and a different mouth. “I should have told you my brother had a twin.”'+(s.held?' The gunman is in custody.':' The gunman is still at large.')+(s.proof?' You have the firing order.':'')
  if(s.over)return outcomes[s.over]+' Take the walk again. You know where they will be.'
  return ['Beat '+s.t+'/12 · You at '+s.at+' · scent '+(s.wash?0:2)+' · '+(s.proof?'order secured':'order at Foundry')+'. Reach Court.',
    s.held?'Dog holding the gunman.':'Dog at '+s.dog+'. Gunman at '+aimed(s)+', then '+route.slice(s.t+1).join(' → ')+'.',
    'Smears · '+(Object.entries(s.smell).map(([k,n])=>k+' '+n).join(', ')||'none')+'.',
    'After your move the dog takes one road toward the strongest smell. You win ties. Smears fade one per beat. The dog pins the gunman if they finish together, even on top of you. Otherwise avoid both. Wash in the Baths.',
    Object.entries(roads).map(([k,v])=>k+' → '+v.join(', ')).join('\n')].join('\n\n')
}
export function prints(c,add){
  const f=c.f,s=f.sand,group='The man in the sand'
  if(f.ends.print){
    if(f.rent!==c.day)add('pension',f.ends.print==='trial'?'Sell the next instalment':'Collect a parcel from the house',{group,hint:'Once a day.'},()=>{
      f.rent=c.day
      if(f.ends.print==='trial'){
        c.give('ink',2);c.log('The engraver pays in ink. A tiny dog in the margin of every page.')
      }else{
        c.give('cloth');c.give('bread',2);c.log('Clean linen around a pair of warm loaves. A thumbnail has made a little moon in each.')
      }
    })
    return
  }
  add('walk',s?'Walk in fresh tracks':'Put your feet in his prints',{group,hint:'Restart at the pier. Only your steps advance events.'},()=>{
    f.sand=fresh()
    c.log('You turn your collar up against the wind. On your left wrist a faded stamp. They will let you in if you can get to the court alive.')
  })
  if(!s)return
  if(s.over==='court'){
    add('shelter','Give the witness another name',{group,hint:'Permanent. A safe house with daily bread and cloth.'},()=>{
      f.ends.print='house';c.mark('house','Opened a safe house on the Lettered Coast')
      c.log('“I could be anybody?” You hand him a book of common names. He turns to page one and stops.\n\nThe house of Aaron still takes people in. There is always a bowl of water by the door, in case their dogs get there first.')
    })
    add('depose','Bring the gunman to trial',{group,hint:'Permanent. A serial worth two ink each day.',disabled:s.held&&s.proof?'':'Pin the gunman with the dog and get the order from the Foundry.'},()=>{
      f.ends.print='trial';c.mark('trial','Made sand give evidence')
      c.log('“Look where he was pointing it.” The order is to shoot out the speaker over the door before anybody can give the alarm. Quince’s handwriting. She knew the prison was listening.\n\nThe court sends for a second witness. '+(f.ears.includes('cells')?'From a jar in your bag, a woman clears her throat.':'The judge puts a wire through to Sleet Four.'))
    })
    return
  }
  if(s.over)return
  function move(id,title,desc){
    const extra=id==='seal'&&c.state.bag.pressType
    add('sand'+id,title,{group:'Footsteps',hours:0,hint:extra?'Golden alphabet copies the order without spending a beat.':predict(s,id)},()=>{
      if(extra){s.proof=true;c.log('You stamp the paper on the inside of your coat.');return}
      const p=f.sand=act(s,id)
      c.log(desc+(p.held&&!s.held?' An enormous brindled animal leaps out of the sand and takes the man squarely in the chest.':'')+(p.over?' '+outcomes[p.over]:''))
    })
  }
  for(const where of roads[s.at])move(where,'Run to '+where,'Each step at '+where+' fits you like a shoe.')
  if(!s.held){
    move('drag','Smear the wall · strength 7','You rub the oil on your collar into the wall.')
    if(!s.wash&&(s.at==='Baths'||(s.at==='Laundry'&&f.ears.includes('post'))))move('soap','Wash off your scent','A cake of green soap takes even the smell of the wind off your skin.')
    move('hold','Stand still','You listen for the scrape of a boot.')
  }
  if(!s.proof&&(s.at==='Foundry'||(s.at==='Arch'&&f.ears.includes('cells'))))move('seal','Copy the firing order','“That’s my hand,” says a voice through a grille.')
}
