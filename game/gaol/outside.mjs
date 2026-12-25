import {start,exit,offer,guard} from './rules.mjs'
import {amnesty,futures} from './friends.mjs'
import {fence} from './trade.mjs'
import {valley} from './balance.mjs'

const reforms=[
  ['pay','Put the second wage on the books','One more eye per shift. Ends a wage strike.','An old man draws his back pay in bone. Seven months. The two of you spend a little while in the afternoon talking about socks.'],
  ['doors','Abolish the permission slips','Only patrols can raise notice on a crossing.','When Voss passes you on the stairs he holds out a hand. He looks at it for quite some time before putting it back in his pocket.'],
  ['count','End the compulsory weighings','No checks at 06 or 18. No free relief from notice either.','The enormous clock in the king’s model prison falls silent at last. Down in the village they sleep in on the first morning and burn a whole kiln of cups.']
]
const laws=f=>Object.keys(f.law).length
export const total=c=>c.f.proofs.length+Number(c.done('heist:trial'))+Number(c.done('bar:charter'))+Number(c.done('silk:union'))
function reform(c,add){
  const f=c.f,act=offer(c,add,'The visiting commission')
  if(!f.spy)return
  if(!f.inquiry){
    act('swear','Take the oath of a visitor',{hours:0,hint:'Open an inquiry with two findings',disabled:total(c)<2?'Need two findings':''},()=>{
      f.inquiry=true
      c.log('The king has sent his least promising cousin. For an hour he hears you without speaking. He has a stammer. The court have never heard him finish a sentence. When the chairman tries to move on the cousin lays a large pearl-handled pistol on the desk.')
      c.log('“We will hear the visitor out.”')
    })
    return
  }
  for(const [k,label,hint,log] of reforms){
    if(f.law[k])continue
    const need=2*(laws(f)+1)
    act('law'+k,label,{hours:2,hint,disabled:total(c)<need?'Need '+need+' findings in all':''},()=>{
      f.law[k]=true;c.log(log)
      if(k==='pay')f.events.strike=false
      c.xp('heart',2)
      if(laws(f)===3){
        f.hot=false;c.give('gaolSeal');c.mark('reform','Won a charter for the Hundredweight')
        c.log('The cousin appoints you to make the next inspection. A seal of your own, entrance through the gate at all hours, the right to sign a return. A fat fee for every appointment. You cut the fee out before he signs.')
      }
    })
  }
}
function outer(c,add){
  const f=c.f,act=offer(c,add,'At the bridge')
  // wanted owns all charges. The voluntary remand records a case number
  // locally so wanted can credit gaol:release even on subsequent sentences.
  const ledger=c.state.flags.wanted
  const charge=ledger?.active&&ledger.cases.find(x=>x.id===ledger.selected)
  if(charge){
    const hours=4+charge.severity*4
    act('surrender','Serve the writ for '+charge.title,{hours:0,hint:hours+' hours’ work. Claim release to close this case. Leaving early keeps it open.'},()=>{
      start(c,'bond')
      f.writ=charge.id;f.term=hours
      c.log('The clerk puts the writ in a small square drawer. “I can give you these hours up here, or if you prefer the view you can work them out on the cliff.”')
    })
  }
  if(!f.bellFree){
    const sold=['heist:sold0','heist:sold1','heist:sold2'].some(k=>c.done(k))
    act('convict',sold?'Plead to handling stolen goods':'Take a potter’s place in irons',{
      hours:0,hint:'Twelve hours of service or find a way out. You keep your pack. Release on bond always available.'},()=>{
      c.log(sold?'The bailiff shows you a page of evidence with no name on it. The goods are quite familiar. You fill in the blank.':'At the road end a family are trying to get the bands round a little old man’s wrists. He has outlived the date of his own recognisance. The bailiff will take a name, any name, so long as he can feed it into the machine.')
      start(c,'bond')
    })
  }
  if(!f.bellFree||!c.has('gaolSeal'))act('spy',f.spy?'Resume the inspection in disguise':'Go in as the King’s secret visitor',{
    hours:0,hint:'Collect evidence to change the rules. Recall yourself freely from inside.'},()=>{
    if(!f.spy)c.log('“We have had enough of model prisons,” says the woman in the little booth. “We know how they will treat a man with a hat.” She holds out her hand for yours. One finger taps the underside of the counter, three short taps. Your signal for recall.')
    else c.log('The hat goes back on its peg.')
    f.spy=true;start(c,'spy')
  })
  if(f.started||c.done('bar:admitted')||c.has('gaolSeal')||c.done('heist:quiet')){
    const pass=f.bellFree||c.done('bar:admitted')||c.has('gaolSeal')||c.done('heist:quiet')
    act('raid',f.bellFree?'Visit the open workshops':'Slip in with the next visitors',{hours:0,
      cost:pass?{}:{bread:1},hint:pass?'Free entry to the dog gate':'Enter the dog gate. If caught serve eight hours or leave on bond.'},()=>{
      start(c,'raid','Gate')
      c.log('Two men in mourning for a third hold the line for you. The youngest of the three is the one they’re here to see.')
    })
  }
  if(f.hot)act('fine','Withdraw your likeness',{cost:{coin:4},hint:'Restore your notice limit to six. Full service also works.'},()=>{
    f.hot=false;c.log('The charcoal portrait goes in the stove. Keeper Voss is collecting likenesses of a different set of malefactors by the following week.')
  })
  if(f.started){
    amnesty(c,add);reform(c,add)
  }
}
export function atBridge(c){
  const f=c.f
  return [guard(c),f.spy?'Visiting commission · '+total(c)+' findings, '+laws(f)+'/3 orders. One order per two findings. '+(f.proofs.length?'Filed evidence of '+f.proofs.join(', ')+'.':'Try a wage shift, the squares in the yard and a bribe.'):'',
    f.bellFree?'The cradle has come to rest on the valley floor. Children swing from the lowest links of chain.':''].filter(Boolean).join(' ')
}
const entries=[
  ['under','dive','Swim back to the cistern','Tank','A black pipe, a few strokes, a barrel of stars. You’re in.'],
  ['mine','mine','Cross the dry culvert','Tank','The miners give you the lamp to carry. From the back they could be prisoners themselves.'],
  ['free','cart','Return inside the washing','Wash','A whistle. Two sharp taps. The driver points a thumb and you slip into the steaming shed.'],
  ['still','death','Sign on as a pallbearer','Sick','You walk back from the black boat with a folded sheet over your arm.'],
  ['sky','kite','Descend on the sky pastures','Shelf','The air smells of rain. You take the short way down.'],
  ['fell','rope','Climb the wall into the Hundredweight','Shelf','The hills are on the move again. You ride one up the wall and step off on a stone half the size of a book.'],
  ['court','army','Fall in with the guard relief','Gate','They know the back of your neck, at least. You get all the way to the guard room.']
]
export function outside(c,add){
  const f=c.f
  if(c.at==='gaolSteps')outer(c,add)
  if(c.at==='gaolHouse'){
    if(f.bridge===2||c.has('gaolOar'))add('punt','Take the punt with a hole in it',{hours:0,hint:'Enter the cistern by boat'},()=>{
      start(c,'raid','Tank');c.log('When the boatman stands up there is a perfectly round circle of light on the floor.')
    })
    if(f.open.door)add('door','Go up through the little door',{hours:0,hint:'Enter the lead room'},()=>{
      start(c,'raid','Belly');c.log('You lift the tablecloth. Nothing in the wide world beyond the little sill but blackness and the slow tumble of a chain.')
    })
    if(f.started){valley(c,add);fence(c,add)}
  }
  if(!f.started)return
  futures(c,add)
  for(const [where,k,label,dest,log] of entries){
    if(where!==c.at||!f.route[k])continue
    const blocked=k==='mine'&&f.water?'The pipe is flooded. Drain from inside.':''
    add('via'+k,label,{hours:0,disabled:blocked,hint:'Go back into the Hundredweight through an old escape route. A search means eight hours’ service.'},()=>{
      start(c,'raid',dest);c.log(log)
    })
  }
}
export function fallback(c,add){
  const f=c.f,act=offer(c,add,'Release')
  const service=f.mode==='bond',spy=f.mode==='spy'
  if(service&&!f.term)act('release','Claim your release',{hours:0,hint:(f.writ?'Discharge the writ you served. ':'')+'Take a Year of good conduct and go alone to the bridge.'},()=>{
    f.crew=[]
    c.give('gaolPay')
    exit(c,'release','Voss gives you an iron pin and an inch of yellow cord. Mark of a debt honoured. Every joint in your body aches where the iron used to sit.')
  })
  else act('out',service?'Ask to be let out on bond':spy?'Give the signal for recall':'Return with the visitors',{hours:0,
    hint:'Leave alone. Keep tools and contacts.'+(service?' A new sentence starts at twelve hours.':'')},()=>{
    f.crew=[]
    exit(c,service?'bond':spy?'recall':'back',service?'The bailiff books you for a return at the pleasure of the court. The court is six hundred years behind on appointments.':spy?'Three knocks in quick succession and they bring you back your hat.':'A cold shuffle in the line for the bridge. The guard opens your packet of sandwiches, takes one and waves you through.')
  })
}



