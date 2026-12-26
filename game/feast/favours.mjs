// One live letter in the desk. Guest indices follow guests in feast.mjs.
// A signature is added at supply time, so two guests can trade on the
// landing before either checks out. A closed circuit earns feast:round.
const favours=[
  {1:'Nessa sends a little bottle of oil for the rowlocks. “Tell him I can hear him coming home on the water. I live three streets back.”',
   4:'Nessa taps a tiny keg of ink. It comes out purple and smells of new wine. Tove charges a penny to anyone who wants to lick the stamp.'},
  {2:'A rope comes in through the window, wet for the last two fathoms. Alix knots a loop in it and throws it over the wall. There’s a small shout of delight on the other side.',
   5:'Orris sends an old anchor. The iron has a bellied mark like a thumbprint. Jules puts a thumb to it. A perfect fit.'},
  {3:'“White cloth for Mim? A flag of truce, then.” Alix sends the one from her first surrender. The dentist hangs it over the chair.',
   6:'Alix sends the knife she uses for opening letters. Sar has to turn sideways in the passage to get it into the room.'},
  {4:'Mim makes ink from the soot of a hundred little mirrors smoked over candles. Tove signs a pass so black you can read it from the far bank.',
   7:'A soft loaf comes for Bette. “See what you can do with the new ones,” Mim has written. The queen eats both heels first.'},
  {1:'Tove sends the oil out of the toll lamp. For one dark night everybody gets across for nothing. Orris spends it rowing.',
   6:'Tove lends the little knife she uses for lifting counterfeit seals. Under the top bark of the vine, Sar finds a second, older name for this inn.'},
  {0:'Jules has saved every wooden cradle in which a bell was tried and found wanting. Nessa cuts the first stave and the room fills with a beautiful low note.',
   7:'A loaf baked in the heat of a great casting comes to Bette, one bite taken out. “I abolished the tasters,” she says. She bites into the very same place.'},
  {5:'Sar sends the iron hoops of a vine that has died standing up. Jules climbs inside the biggest. “Measure me once round the waist. I want to see if we were the same age.”',
   7:'Sar sends a vine bread full of holes. The queen holds it over the map of her former dominions. Every place she can see she has been.'},
  {0:'Bette writes to the palace. A dismantled throne arrives for Nessa. “I know that wood,” says the cooper. “My father made that seat. He was never paid.”',
   4:'Bette sends the last of the royal blue ink. Tove makes a new line in the toll book. Under the name of the queen, in the space for the fare, she writes PAID IN FULL.'},
]
const next=a=>Object.keys(favours[a.at(-1)]).map(Number).filter(i=>i===a[0]||!a.includes(i))
const path=(a,guests,sep=' → ')=>a.map(i=>guests[i][0]).join(sep)
const waiting=(a,guests)=>next(a).map(i=>guests[i][0]+(i===a[0]?' (close the circle)':'')).join(' or ')||'no new hands. Settle the letter at the desk'

export function letterScene(f,guests) {
  const a=f.letter
  return a?.length?'Letter of credit · '+path(a,guests)+'. Next, '+waiting(a,guests)+'.':''
}

export function sign(c,b,guests) {
  const f=c.f,a=f.letter??=[]
  b.extra=true
  c.xp('heart')
  if (a.length) {
    c.log(guests[b.i][0]+' takes the parcel. The letter in your pocket stays folded.')
    return
  }
  a.push(b.i)
  c.log(guests[b.i][0]+' slides a hand out from behind the door. “A kindness to a stranger. I shall remember.” A thumb presses the seal on a letter of credit. “When one of these two comes to stay, give them this. I’ll see they get what they need.”\n\n'+letterScene(f,guests))
}

export function letters(c,add,guests,lodge) {
  const f=c.f,a=f.letter||[],group='Letter of credit'
  const keys=c.done('feast:eight')
  if (f.guest<0 && f.linger<0 && f.beds.some(b=>!b)) {
    for (const i of keys?guests.keys():a.length?next(a):[]) {
      if (f.beds.some(b=>b?.i===i)||!keys&&f.calls[i]<2) continue
      const name=guests[i][0]
      add('reserve'+i,keys?'Leave a key for '+name:'Send a cold supper up to '+name,
        {group:keys?'Spare keys':group,hours:0,cost:keys?{}:{feastLunch:1},
         hint:'Book a room for 12 hours without a dinner order.'},()=>lodge(i))
    }
  }
  if (!a.length) return
  const last=a.at(-1),sender=guests[last][0]
  // supper:carver follows the lost pension at the Last Court. He can
  // carry one letter off route, even when both contacts have signed.
  const direct=next(a)
  const courier=c.done('supper:carver') && !f.sentByHand && a.length>=3
  for (const i of guests.keys()) {
    const [name,,,need,reward]=guests[i],close=i===a[0]
    const b=f.beds.find(b=>b?.i===i)
    if (!b || b.extra) continue
    const detour=!direct.includes(i)
    if (detour && (!courier || !close&&a.includes(i))) continue
    add('pledge'+i,detour?'Hire the royal carver to bring '+name+' '+need:'Ask '+sender+' to send '+name+' '+need,{group,hours:0,cost:detour?{feastLunch:1}:{},
      hint:'At checkout, +7 coin and 2 × '+c.item(reward).name+'. '+(close?
        'Close the circle. All '+a.length+' signers will pay 4 extra coin on future stays (once per signer).':
        'Pass the letter on to '+waiting([...a,i],guests)+'.')},()=>{
      b.extra=true
      c.xp('heart')
      if (detour) {
        f.sentByHand=true
        c.log('The carver cuts the lunch exactly in half. “My boy does the last mile.” The parcel comes in at a dead run, a very small hand still fastened to the string. “My dad did the rest.”')
      } else c.log(favours[last][i])
      if (!close) {a.push(i);return}
      f.members=[...new Set([...(f.members||[]),...a])]
      f.letter=[]
      f.sentByHand=false
      c.mark('round','Brought a letter of credit all the way home')
      c.log('“All that way round, and look who’s paying my bill.” '+name+' signs across the old signature. The signers agree to put four coins a night into the house purse whenever they stay.')
      if (a.length===8 && c.mark('eight','Carried a letter through all eight hands')) {
        c.log('Wick takes the letter to the engraver. The new sign over the inn shows eight wrists, every hand doing up the next person’s cuff. Under it hangs a little box for spare keys. “They can all let themselves in now.” Leave a key for anyone to book a bed without a meal.')
      }
    })
  }
  add('ledger','Read the address book',{group,hours:0,hint:'A name may repeat only to close the circle.'+(courier?' Hire the royal carver for one apron lunch to reach any other eligible lodger. Once per letter.':'')},()=>{
    c.log(guests.map(([name],i)=>name+' → '+path(Object.keys(favours[i]),guests,' or ')).join('\n')+
      '\n\nHouse contributors · '+(f.members?.map(i=>guests[i][0]).join(', ')||'none yet')+'.')
  })
  add('settle','Cash in the letter with '+sender,{group,hours:0,
    hint:'End the chain. Receive '+a.length+' × '+c.item(guests[last][4]).name+'. Supply another guest yourself to start again.'},()=>{
    c.give(guests[last][4],a.length)
    f.letter=[]
    f.sentByHand=false
    c.log('The letter comes back wrapped around a parcel. A broad red stroke goes through every name.')
  })
}
