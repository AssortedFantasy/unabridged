import {together} from './lift.mjs'
// Each household opens in its own district. Hospital, market and gaol
// witnesses can be brought in any order. No countdown on the emergencies.
export const childFree=f=>['cups','village','wings'].includes(f.children)

export function supplies(c,add,here){
  const f=c.f,group='Lend a hand'
  if(here('H')&&!f.doctor&&(!f.mother||!f.children))add('surgeon','Ask for the hospice cart',{group,hint:'Take the surgeon to the prison or smuggle the heirs. One trip.'},()=>{
    f.doctor='ready';c.log('The surgeon takes off her white cap and stuffs it in her mouth to show you how quiet she can be.')
  })
  if(here('M')&&!f.ferry&&(!f.mother||!f.children||!f.union))add('ferry','Claim the market’s one free passage',{group,hint:'One passenger, for an escape, a visit or a marriage.'},()=>{
    f.ferry='ready';c.log('“Mind you,” says the winchman, “one arrival. If your passenger would like to go round a few times first, be my guest.”')
  })
}
export function nursery(c,add){
  const f=c.f,group='The nursery'
  if(f.children)return
  if(!f.metKids){
    add('kids','Meet the next hostages',{group,hours:0},()=>{
      f.metKids=true;c.log('Pip of Latch is up to her elbows in a pail of cherry jam. Nim of Kestel has both feet in another. “We have to give one another away,” says Pip. “I was hoping if he went in a pie they’d have to share him round.”\n\nNim wants to live with his aunt. Pip wants to go anywhere her father isn’t.'+(f.warden?' Outside a platoon of mounted guards has orders to take both children at dusk.':' Two new harnesses have been delivered.'))
    });return
  }
  if(f.warden){
    add('buy','Buy the platoon a feast',{group,cost:{coin:6},hint:'Leave them with the pie.'},()=>{
      f.warden=false;c.log('Twelve men with hungry faces sit down on the grass. Not one dismounts facing the door.')
    })
    if(f.doctor==='ready'||f.ferry==='ready'||c.state.bag.gaolGap||c.done('gaol:escape'))add('decoy','Slip two bundles past the guard',{group,hint:c.done('gaol:escape')||c.state.bag.gaolGap?'Use a Hundredweight escape route.':f.doctor==='ready'?'Use the hospice cart.':'Use the free passage.'},()=>{
      if(!c.done('gaol:escape')&&!c.state.bag.gaolGap)f[f.doctor==='ready'?'doctor':'ferry']='spent'
      f.warden=false;c.log('The guards let through a bundle of old clothes. Nobody thinks to stop the new clothes walking out under their own power.')
    })
  }
  if(!f.warden){
    add('aunt','Send both to Nim’s aunt',{group,hint:'Break the exchange. Kestel −1. Friendship +1.'},()=>{
      f.children='village';f.ties++;f.K=Math.max(0,f.K-1)
      c.mark('free','Ended the trade in royal children')
      c.log('Nim’s aunt runs a house for elderly horses. So far as his father can tell from her reports, he is in excellent condition and has a fine set of teeth.')
    })
    if(c.done('gaol:house')||c.done('gaol:descent'))add('cups','Send the pair to Broken Cups',{group,hint:'The Hundredweight household can hide them. Keep both courts on side. Friendship +1.'},()=>{
      f.children='cups';f.ties++;c.mark('wardsAtCups','Gave Pip and Nim a place at Broken Cups')
      c.mark('free','Ended the trade in royal children')
      c.log('The first letter from beneath the bridge is stuck together with jam. There is a little row of gold teeth down the fold, prints left by the rim of a repaired cup.')
    })
    if(f.ties>=3&&f.E>=2&&f.B>=2)add('apprentice','Let the pilots take them as apprentices',{group,hint:'Preserve the flying school. The pilots take responsibility for both children.'},()=>{
      f.children='wings'
      c.give('hostagesLure')
      c.mark('free','Ended the trade in royal children')
      c.log('Eren cuts the long golden cord in two. The children will fly from the cliff on separate lines like kites, as high as they want and no higher. Bay shows them how to come down in a hurry.')
    })
  }
  add('exchange','Sign the next exchange',{group,hint:'Permanently bind the children. Both courts +2. Pilots −1 trust each.'},()=>{
    f.children='bound';f.K+=2;f.L+=2;f.B--;f.E--
    c.log('They stick to each other at the door. It takes three maids and a kettle of hot water to separate them. The two harnesses go out together in one cart.')
    c.mark('renew','Renewed the exchange')
  })
}
export function prison(c,add){
  const f=c.f,group='The warm cell'
  if(f.mother)return
  if(!f.metQueen){
    add('prison','Meet the prisoner',{group,hours:0},()=>{
      f.metQueen=true
      c.log('The prisoner, a woman of forty with grey feathers for eyelashes, has her hands buried to the wrists in a pillow. With each beat of the swan’s heart they open and close.\n\n“Mother,” says Eren. “They held a funeral.”\n\n“For quite the wrong bit of me,” the woman says.'+(f.silenced?' Before she can explain, a bright thread draws her lips together. The loom has her.':' She has been pumping the swan’s worn heart for twelve years. She wants to stop.'))
    });return
  }
  if(f.silenced){
    add('unpick','Unpick the thread in Pava’s lips',{group,hours:f.handle||c.rank('craft')>=3||c.state.bag.gaolFile?1:5,hint:'Latch −1 backing without the brass handle or a Drawplate file.'},()=>{
      if(!f.handle&&!c.state.bag.gaolFile)f.L=Math.max(0,f.L-1)
      f.silenced=false;c.log('“Better,” says Pava hoarsely. A length of white silk trails from one ear. “I am wearing out. If you want me, I need someone else to pump this heart.”')
    })
  }else{
    const able=together(f,'P','H')||f.doctor==='ready'
    if(able||f.song||c.done('gaol:lead')||c.state.bag.gaolBrake)add('pace','Teach the heart to keep time',{group,hours:3,hint:(f.song?'Use the long call.':c.done('gaol:lead')||c.state.bag.gaolBrake?'Use the Hundredweight’s clock.':together(f,'P','H')?'Use the hospice.':'Spend the surgeon’s trip.')+' Free Pava. Eren +2.'},()=>{
      f.mother='well';f.E+=2
      if(!f.song&&!c.done('gaol:lead')&&!c.state.bag.gaolBrake&&!together(f,'P','H'))f.doctor='spent'
      c.mark('pava','Gave the great swan back her heart')
      c.log('You match her beat. Slow it by the smallest fraction. Something takes up the time between beats. Again. Again.\n\nPava pulls one hand out and very delicately touches her daughter’s face with one finger, as if testing a hot iron. When she is quite sure, she brings up the other hand.')
    })
    add('shift','Establish a prisoners’ rota',{group,hint:'Put the other prisoners to work at the heart. Free Pava. Kestel +1.'},()=>{
      f.mother='debt';f.K++;c.log('There are thirty-two debtors in the prison. You give them neat white coats, half a loaf each and the next man’s name. Pava steps out into the sunlight. She will know which one has died by the change in the beat.')
    })
  }
  add('sleep','Seal the cell into the royal tomb',{group,hint:'Leave Pava on watch. Eren −1. Latch +2.'},()=>{
    f.mother='tomb';f.L+=2;f.E--;c.log('Nine masons seal the room. On your way out you see the youngest boring a little hole at mouth height. “We might want to ask her something,” he says.')
  })
}
export function forge(c,add){
  const f=c.f,group='The horse guard'
  if(f.union)return
  if(!f.metSol){
    add('sol','Look for Sol at the anvil',{group,hours:0},()=>{
      f.metSol=true
      c.log((f.ring?'The two husbands are having an almighty row.':'Sol has put the wedding ring in the scrap tray.')+' Bay has been ordered home to Latch. Under the old law a hostage’s guard must surrender him in person, then serve another twelve years. Sol is the last man to sign the duty book.\n\n“I thought,” says Sol, very quietly, “that it meant I would get to keep you.”')
    });return
  }
  if(f.ring||f.ferry==='ready'||f.debriefB||c.done('gaol:house')||c.done('gaol:served'))add('pair','Enter the pair as one household',{group,hint:'End the guard duty. Bay +2. '+(f.ring||f.debriefB||c.done('gaol:house')||c.done('gaol:served')?'Their papers stand.':'Spend the free passage to fetch a witness.')},()=>{
    if(!f.ring&&!f.debriefB&&!c.done('gaol:house')&&!c.done('gaol:served'))f.ferry='spent'
    f.union='home';f.B+=2;c.mark('home','Made Sol and Bay a household')
    c.log((f.ring?'You produce the ring.':'Sol melts down three crowns and makes the ring again.')+' A household can be taxed. The revenue officer arrives well before the marshal, crosses out the word guard and puts down the date for the next collection.')
  })
  add('captain','Promote Sol out of the guard',{group,hint:'The men must part. Kestel +2. '+(f.lance?'Bay knows why.':'Bay −1.')},()=>{
    f.union='officer';f.K+=2;if(!f.lance)f.B--
    c.log('On his first morning as an officer Sol beats the bugler out of bed and saddles every horse in the troop. Bay had taught him to sleep late. He is trying to forget.')
  })
  add('runaways','Smuggle both men out of service',{group,hours:c.rank('guile')>=3?1:4,hint:'Bay +1. Lose all Kestel backing. Bay gives up his claim.'},()=>{
    f.union='out';f.K=0;f.B++;c.log('The horse guard goes out after them. At the first bend it becomes the escort of two itinerant farriers. Sol has a surprising number of friends among the men and an absolute majority among the horses.')
  })
}
export function ruling(f){
  return [f.children?'Heirs · '+({cups:'Broken Cups',village:'at the farm',bound:'exchanged',wings:'flying school'})[f.children]:'',f.mother?'Pava · '+({tomb:'sealed away',debt:'released on prison labour',well:'free'})[f.mother]:'',f.union?'Bay and Sol · '+({out:'outlaws',home:'household',officer:'parted'})[f.union]:''].filter(Boolean).join(' · ')
}



