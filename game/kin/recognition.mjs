import {appearance,nickname} from '../core/street.mjs'

// A visitor may arrive in a different calling from the one they grew up
// in. Each household decides which experience it can use on this visit.
const welcome={
  mill:['corePeg','The clerk catches you looking at the runners. “Had the devil’s own job getting those under her. Have you driven one before?” There’s a loose pin three fingers from the door of the bag. He pays you with the spares.'],
  cell:['coreWax','A familiar hand in the appointments book. The man who copied out your sentence in such a beautiful round script has left instructions about the confidentiality of others. You peel his seal off with a thumbnail.'],
  court:['coreHare','The clerk tries to give you a note. You give him back the same note a fifth higher. Delighted, he fetches the loaf he had laid by for the best singer at the year’s end.'],
  field:['coreRusk','The first thing you do with the bag is look inside for bread. “And you’ll always find some,” says the clerk. “Don’t leave the house you visit any hungrier than you found it.” He doesn’t say whether he means the household or the doctor.'],
  chart:['corePaper','Inside the flap is a pocket that would exactly fit a good map of the district. A blank sheet sticks out. The clerk has seen the look on your face. He steps back to let you at it.'],
  siege:['coreTow','The bag has a long brown stain on one side. You know that colour. “Tea,” says the clerk. “I was sitting on a fence trying to pour it between my knees. Have something to wipe it with.”'],
}
const trust=[
  [['court'],['house','hand','folio'],'The word gets round the school before you can take your coat off. Here is somebody who listens for a living. Els throws the door wide and every person in the school begins to talk at once.'],
  [['mill'],['join','clock','ward'],'Pett points at the right side of the line. You step to the left as the coil comes spinning past. A grin from the far end of the shed. “Thank God we don’t have to pick this one up off the floor.”'],
  [['field'],['wolf','ford','bear','field'],'There’s a pause before the bend when every hand moves to the same side of the barge. You’re there before anybody thinks to warn you. From now on they will pass you a plate without asking.'],
  [['cell'],['barter','palm','salt','waste'],'On the landing the apprentice looks into your bag for a warrant. Plum laughs out loud. “Them? With a warrant? Go on down and tell your father he can come out from under the table.”'],
  [['chart','siege'],['oath','edge','oracle','glass'],'The players are at full stretch. A field, an army, a cart overturned. They take you into the play without breaking stride. You point out one or two places where death would have been more likely. They add another corpse.'],
]
const tools=[
  ['Read the annual register','Set Bloom in its final place, moving the displaced tile back.'],
  ['Rig a return pulley','Fit the last tile without disturbing the middle if possible.'],
  ['Throw the line across','Put the third tile in its proper berth.'],
  ['Pull a mirror proof','Put the second tile back in the correct slot.'],
  ['Call for a change of scenery','Choose the first remaining mistake and put its tile right.'],
]
export function pastSupplies(c) {
  const parcel=welcome[c.past]
  if (!parcel) return
  const [k,line]=parcel
  c.give(k)
  c.log(line+' You keep '+c.item(k).name.toLowerCase()+'.')
}
export function doorstep(c,q,i) {
  if (i===5) return
  const [pasts,jobs,line]=trust[i]
  if (pasts.includes(c.past)||jobs.includes(c.job)) {
    q.craft=i+1
    c.log(line+' You can call on this experience to place a ribbon tile.')
    return
  }
  const f=c.state.flags.core.supper
  if (f.won && ((i===1&&f.seat==='kiss')||(i===2&&f.seat==='tun')||(i===0&&f.seat==='mouth'))) {
    const lines=[
      'Three children lean out of the skylight to see if it’s true your jaw unhinges sideways. Els offers them a demonstration on her own time if they will kindly get off the roof.',
      '“Is it true?” asks Pett. “You can be out by teatime? And you can keep the good bed?” Behind her, Cas gives you a look that could drive a nail through stone.',
      '“'+nickname(c)+'!” Half the washing comes down at once. Every sailor wants to know where to put a tap so that the pump will bring up beer.',
    ]
    c.log(lines[i]+' Your helpers have already started laying out the seasons.')
    q.extra++
    q.neighbour=true
    return
  }
  if (appearance(c)==='known') {
    c.log('Someone at the back of the house is calling out “'+c.name+'!” A second voice says, “You can have a look afterwards.” The household can raise an extra subscription on the strength of a signed account.')
    q.donor=true
  }
}
export function correction(c,add,q,i,end,ribbon) {
  if (!q.craft||q.paidHand||!tools[i]) return
  const changed=[...q.strip]
  let j=[0,3,2,1,-1][i]
  if (j<0||changed[j]===end[j]) j=changed.findIndex((v,k)=>v!==end[k])
  if (j<0) return
  const x=changed.indexOf(end[j])
  ;[changed[j],changed[x]]=[changed[x],changed[j]]
  const next=changed.join('')
  add('fit',tools[i][0],{group:'Collaboration',hours:0,hint:'Once per case, fix a tile without using a move. '+ribbon(next)+'.'},()=>{
    q.paidHand=true
    q.strip=next
    q.history=[]
    q.hint=''
    c.log('For a moment everyone is speaking the same language. '+ribbon(next)+'.')
  })
}
