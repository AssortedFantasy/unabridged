// A clan’s ship can carry people as well as trade goods. A name survives
// across voyages, even if the household that originally bore it has gone.
// The surety travels only by an explicit choice. A lost voyage loses the
// gear and the payment. Political effects on arrival depend on the shore.
import {clans,favor,panel,plot} from './common.mjs'
import {afloat,familyOf,guideOutcome} from './banner.mjs'

function redemption(c,add) {
  const f=c.f,t=f.trip
  const buyers=f.map.map(x=>x.family).concat(afloat(f)).filter(x=>x?.guide?.kind==='sold'&&x.guide.where===t.target&&x.n!==t.soldGuide)
  for(const x of buyers)panel(add,'Family passage')('free'+x.n,'Bring the guide from '+x.name+' home',
    'Trade one load of cloves for safe conduct. Restore one clan regard. '+(afloat(f).includes(x)?'Reunite the family at Three Stools.':'End the household’s refusal and clear grievances.'),()=>{
      t.cargo.splice(t.cargo.indexOf('cloves'),1)
      x.guide.kind='home';x.grief=0;x.refuse=false;x.rate='free'
      favor(f,x.house,1)
      c.mark('redemption','Exchanged a cargo for a sailor’s freedom')
      c.log('The clerk opens the bag of cloves with his thumbnail. The sailor reads the slip twice, as slowly as a person sounding out a prayer. At the water’s edge he asks for a seat in a different boat.'+(afloat(f).includes(x)?' His family are waiting off Three Stools. Find them an unlisted stilt house through the Bridge Roll.':''))
    },t.cargo.includes('cloves')?'':'Bring cloves from a clove boat.')
}
export function passenger(c,add) {
  const f=c.f,t=f.trip
  if(!t) {
    if(f.hold.length||f.passenger)return
    if(f.origin==='boat'||c.job==='salt'||c.done('reef:privateer')||c.done('fen:rack')) {
      panel(add,'Night trade')('night','Take the night freight','Use a cargo space. The toll guards know the boat. Take the payroll to market for 20 coins or sell it to the fleet.',()=>{
        f.passenger={kind:'night',stopped:false}
        c.log('A man comes out of the pilot house with a bag in each hand. One bag is distinctly heavier. The pilot takes it and holds it against your chest until you put out both hands. “Wages. Before you ask. Wages from the dredgers.”')
      })
    }
    const held=f.map.flatMap((h,i)=>h.family?.rate==='press'&&!h.family.refuse?[i]:[])
    for(const i of held){
      const family=f.map[i].family
      panel(add,'Ship sureties')('send'+i,'Take '+family.name+' aboard','Remove the surety from '+plot(i)+' and its two-crew bonus next tide. Gain a guide and two extra crew on the next voyage. One hold space.',()=>{
        family.rate='free'
        f.passenger={kind:'kin',name:family.name,house:family.house,n:family.n,stopped:false}
        c.log('A woman on the bridge starts to count out loud as the oars strike. The voice carries much farther than you like. The sailor from '+family.name+' does not turn round.')
      })
    }
    return
  }
  if(t.step===5&&!t.battle)redemption(c,add)
  const p=t.rider
  if(!p||t.battle)return
  function disembark(){
    if(p.kind==='kin')t.crew-=2
    t.rider=null
    t.cap++
  }
  if(p.kind==='night') {
    if(t.event==='patrol'&&!p.stopped){
      const act=panel(add,'Night freight')
      act('forfeit','Offer the payroll to the patrol','Pass the toll. Keep six coins. The dredgers lose their pay.',()=>{
        c.give('coin',6)
        c.log('The watch officer tests a coin from the top and one from the bottom. He unties a short string of six and throws it aboard. Neither side takes a receipt.')
        disembark()
        t.step++;t.event=''
      })
      if(c.job==='salt'||c.job==='palm'||c.trait('stealth')>=3)act('soft','Ride the blind side','Bypass the toll with the money intact. Lose one wind.',()=>{
        t.wind--;t.step++;t.event=''
        c.log('You keep the boat close to the noise of the ferry. The pilot lies along the boards with his cheek against the bag and his eyes shut.')
      },!t.wind?'Need one wind.':'')
    }
    if(t.step===5&&!t.battle) {
      panel(add,'Night freight')('fleetpay','Split the payroll among the crews','Ten coins and three renown. The pay cannot go back.',()=>{
        disembark()
        f.honor+=3;c.give('coin',10)
        c.mark('payroll','Split the dredgers’ pay among the pirates')
        c.log('The first row takes an equal share. The second takes half as much. The men in the last row go away with a promise. You keep ten coins and the best of their good opinion.')
      })
    }
  } else if(t.step===5&&!t.battle&&t.target<3) {
    const same=p.house===t.target
    panel(add,'Family passage')('ransom',same?'Name the ransom':'Offer a living pilot',
      same?'Take 14 coins. Lose one regard. Two grievances and no further surety.':'Take ten coins. Lose three regard at home including the refusal, gain one here. Four grievances and no further surety.',()=>{
        c.give('coin',same?14:10)
        favor(f,p.house,same?-1:-2)
        if(!same)favor(f,t.target,1)
        guideOutcome(c,p,same?'ransom':'sold',t.target)
        if(!same)t.soldGuide=p.n
        c.mark('ransom','Traded a household surety for silver')
        c.log((same?'The family hand over a shallow dish of silver. You can see one woman’s wedding band in the bottom. They ask for the dish back.':'The buyers ask how often the pilot sleeps and whether the north channel can be taken through the fog. No one asks a name.')+' A place falls empty in the boat.')
        disembark()
      })
    panel(add,'Family passage')('plant','Leave an observer ashore','This household gives no more sureties. Later voyages to this harbour get two extra wind.',()=>{
      if(!f.informants)f.informants=[]
      f.informants[t.target]=true
      // Keep the sparse lookup JSON round-trip stable.
      f.informants=Array.from({length:3},(_,i)=>!!f.informants[i])
      guideOutcome(c,p,'watch',t.target)
      disembark()
      c.log('You give '+p.name+' the name of a lodging house. Leave a rag in the right-hand window for the high passage and the left for the shallow one. The daily rate is three meals. Two if the window stays shut.')
    },f.informants?.[t.target]?'An observer is already posted here.':'')
  }
}
export function waiting(c,add) {
  const f=c.f
  if(!f.passenger||f.trip)return
  panel(add,'Next departure')('putoff','Put the passenger or freight ashore','Cancel the private passage. No payment.',()=>{
    f.passenger=null
    c.log('Nothing has been loaded yet. The pilot looks down at the water and says he will come back tomorrow.')
  })
}
// Also used to preview the chosen hull. Only begin() clears the booking.
export function embark(f,t) {
  if(f.passenger) {
    t.rider=f.passenger
    t.cap--
    if(t.rider.kind==='kin'){t.crew+=2;t.map=true}
  }
  if(f.informants?.[t.target])t.wind+=2
  return t
}
export function goldRun(c,success) {
  const f=c.f,t=f.trip,p=t.rider
  if(!p)return
  if(p.kind==='night') {
    if(!success)c.log('The heavy bag goes over the rail first. The landing steps are empty in the morning.')
    else {
      const take=c.job==='barter'||c.job==='salt'?24:20
      c.give('coin',take)
      c.mark('payroll','Took the dredgers’ payroll across the white line')
      c.log('The sack goes down under a pile of palm leaves. At the market a man with a crooked back gives you '+take+' coins for the lot. They need only the buttons off the uniforms to draw the next pay too.')
    }
  } else {
    const x=familyOf(f,p.n)
    if(!success) {
      favor(f,p.house,-1)
      guideOutcome(c,p,'missing',t.target)
      c.log('The sailor from '+p.name+' reaches a different shore. No word comes back over the bridge. The '+clans[p.house]+' lose one regard.')
    } else {
      if(x){
        x.grief=0
        if(x.refuse){
          x.refuse=false;x.rate='free'
          c.log('They take down the barricade plank by plank. By the time the boat ties up the bridge is open again, on free terms.')
        }
      }
      favor(f,p.house,1)
      c.log('A brother wades to the waist to meet '+p.name+'. The family have their sailor back. The '+clans[p.house]+' gain one regard.')
    }
  }
}
export function passengerText(f) {
  const p=f.trip?.rider||f.passenger
  if(!p)return ''
  return '\n\n'+(p.kind==='night'?'Payroll aboard. Friendly colours will not get the sack past the toll.':'Surety from '+p.name+' · '+clans[p.house]+'. Make terms at landfall or bring the sailor home.')+
    (!f.trip?' One hold space already reserved.':'')
}
