// A counting of households. Indices here also identify senders on the post rounds,
// customers in the fitting room, and the voters on the glass floor.
export const citizens = [
  ['Min','starcher',8,'Min Ives hangs boiled shirts on the rails of the public stair. The cuffs snap at passing ankles. “Coming up in the world, are you? Mind you wipe your feet on the way down.”'],
  ['Gus','former prince',10,'A man cleans the handles of rented swords. He bears a strong resemblance to the boy in the history books with a foot on a lion. “It was a very small lion. Sick, I think.”'],
  ['Chack','basket cooper',13,'Chack is cutting holes in one side of a water basket. She has a dispute with her brother across the alley and means to give him a very damp evening.'],
  ['Iola','night schoolmistress',15,'The children of the sawyers have gone home, leaving their teacher a bag of sticks. Iola makes them into long division on the floor. “Mind the decimal place. It bites.”'],
  ['Button','professional heir',19,'Button wears an old dog on a piece of ribbon. He holds out his free hand, palm up. “Many people with no close family like to give me a trial week.”'],
  ['Teal','usher at the baths',21,'Teal has been on his feet since yesterday. He sleeps every other blink. You can tell by the way the corners of his mouth go up.'],
  ['Vell','fool to the Exchange',25,'Vell sits in a wardrobe emptying a purse of buttons, first into one pocket, then the other. She has three more jokes to make before bed and an empty house in which to try them.'],
  ['Aunt Crow','land agent',30,'“Chick,” she calls you, the same name she gives her debtors and every one of the thirty tame magpies that line the rail. Each has the use of a little silver desk.'],
  ['Joss','courier of hot meals',35,'Joss cuts the crust from a sandwich with a surveyor’s chain. She reads the result into a brass mouthpiece. “Four inches, sir. They’ve taken the hill road again.”'],
  ['Pim','licensed rainmaker',39,'Pim sits in a watering can on four gold wheels, a red beard flowing from the spout. He presses a finger to his lips. Under a dock leaf a cloud the size of your thumbnail is learning to thunder.'],
  ['Doctor Eel','architect of shadows',47,'A small woman in a great black coat has put her whole head into a dollhouse. “One more chimney and my sisters will have no summer at all. Will you hold the sun?”'],
  ['Osric','collector of principal',56,'In an attic without a roof a man polishes a pair of scales. He takes your reflection off the left pan. With a rag he rubs the impression of your body warmth from the other.']
]
export const names = citizens.map(x=>x[0])
export const rivals = [1,4,7]
export const streets = [
 ['maskWell','The Rag Well','Half the washing of Twelve Towers hangs in this ravine. Water falls from the eaves into the mouths of plaster hens. A rack of long poles stands by a list of wages written in soap.'],
 ['maskWalk','The Rope Walk','A broad band of knotted rope winds round the towers at the height of a grown tree. Hawkers sell their wares through holes in the pavement. Below, boys on stilts catch what falls.'],
 ['maskApron','Apron Exchange','The great hall smells of cardamom and damp money. Clerks walk briskly in little circles, dragging sticks through the sand to keep the day’s accounts.'],
 ['maskDoves','Tin Doves','The playhouses grow out sideways on scaffolds. Small tin birds dip their beaks into the ink of the evening reviews and paint the faces of the crowds below.'],
 ['maskMirror','The Long Mirror','A hundred French windows open onto an orchard of singularly thin pear trees. At the far end of the avenue you see yourself arriving home a little late for everything.'],
 ['maskMile','A Square Mile of Air','The twelve towers end in a single lawn, the grass poking through from the wrong side. Under a white umbrella the Elector measures out a square of empty blue. A committee sits on it.']
]
export const places = Object.fromEntries(streets.map(([id,name,desc])=>[id,{name,desc,links:[]}]))
export const districts = streets.map(x=>x[1])
export const floor = c => streets.findIndex(x=>x[0]===c.at)
export const gates = [0,9,22,42,68,99]
export const rent = [2,3,4,5,6,8]
export const tenants = (f,n)=>f.order.slice(n*2,n*2+2)
export const home = (f,i)=>Math.floor(f.order.indexOf(i)/2)
export const guilds = ['Porter','Tailor','Surety']
export const weather = [
 ['Windfall','Top three streets earn 5 extra from the sale of wind to the mills.', [0,0,0,5,5,5]],
 ['Sea fog','A run on rope and laundry. Bottom two streets earn 7 extra.',[7,7,0,0,0,0]],
 ['The king’s visit','Dressmakers and theatres earn 6 extra. The palace gets the bill.',[0,0,6,6,0,-8]],
 ['Leaking mains','The poor sell water uphill. Bottom half +4, top half −3.',[4,4,4,-3,-3,-3]],
 ['Procession','The bells are deafening. Everyone pays 3 for their silence.',[-3,-3,-3,-3,-3,-3]],
 ['Dividends','Annual accounts open. Every household earns 3 from abroad.',[3,3,3,3,3,3]],
 ['The eclipse','A triple shadow. The Mirror earns 10. The Mile loses 12.',[0,0,0,0,10,-12]],
 ['Street fair','Each of the four middle streets earns 4 from passing trade.',[0,4,4,4,4,0]]
]
export const seq = (n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const zeros = n=>seq(n,()=>0)
export const init = ()=>({
  joined:false, menu:'', focus:0, shift:0, season:0, sky:0, peak:0, cash:0, debt:0, spends:[],
  pockets:citizens.map(x=>x[2]), order:seq(12,i=>i), trust:zeros(12), paths:zeros(12), asked:zeros(12),
  tips:zeros(12), cases:zeros(12), proof:zeros(12),
  deeds:seq(6,()=>-1), mode:zeros(6), improvements:zeros(6), list:0, paid:0, auction:null,
  cover:seq(12,()=>null), rescued:0, loans:zeros(12), places:zeros(6), accounts:[],
  permits:zeros(3), mastery:zeros(3), records:zeros(3), wins:0,
  job:null, washed:0, styles:[], press:0, saloon:null,
  laws:zeros(6), motion:-1, proxies:zeros(12), ballot:0, reign:0,
  vault:null, ending:'', round:0, invited:[], fare:0, rifts:zeros(3)
})
export const sum = list=>list.reduce((a,b)=>a+b,0)
export const friends = f=>f.trust.filter(x=>x>=3).length
export const owned = f=>f.deeds.filter(x=>x===12).length
export const worth = f=>f.cash + 4*friends(f) + 8*sum(f.permits) + 6*owned(f) + sum(f.spends)
export const price = (f,d)=>f.places[d]?0:f.laws[0]?Math.min(3,rent[d]):Math.max(0,rent[d]+f.mode[d]+f.improvements[d])
export const standing = f=>gates.filter(x=>x<=worth(f)).length-1
export const badge = (f,i)=>names[i]+' ('+f.pockets[i]+'f, '+f.trust[i]+' trust)'
export const open = (f,menu,focus=0)=>{f.menu=menu; f.focus=focus}
export const free = {hours:0}
export const show = (f,add,key,label,menu,hint='',focus=0,group='Street directory')=>
  add(key,label,{...free,group,hint},()=>open(f,menu,focus))
export const deny = (f,x)=>f.cash<x?'Need '+x+' faces':''
export const pay = (f,x,who=-1)=>{
  if(x<=0) return
  f.cash-=x
  f.spends=[x,...f.spends].slice(0,3)
  if(who>=0) f.pockets[who]+=x
}
// A stack of receipts still pays the bank separately on each one.
export function income(c,x,count=1) {
  const f=c.f, levy=Math.min(count*Math.ceil(x/2),f.debt)
  f.cash+=count*x-levy
  if (levy) {f.debt-=levy; c.log('The bank takes '+levy+' faces toward your note. Balance '+f.debt+'.')}
}
export function charge(f,x) {
  const paid=Math.min(f.cash,x)
  f.cash-=paid
  f.debt+=x-paid
}
export function liking(c,i,n) {
  const f=c.f, was=f.trust[i]
  f.trust[i]=Math.max(-3,Math.min(6,was+n))
  if(was<3 && f.trust[i]>=3) {
    c.log(names[i]+' signs your sleeve. The signature is worth four faces in the lift.')
    if(friends(f)>=6) c.mark('circle','Six names in your cuff')
  }
  if(was>=3 && f.trust[i]<3) c.log(names[i]+' washes the signature from your cuff.')
}
export const outlook = f=>weather[f.sky]
export const ready = f=>f.shift>=4?'Close the rent book first':''
export function worked(c) {
  const f=c.f
  f.shift++
  f.job=null
  open(f,'')
  if (f.shift===4) c.log('Four shifts. The rent book is ready to close. Finish any business you want counted this quarter.')
}
export const rankOrder = f=>[...f.order].sort((a,b)=>f.pockets[a]-f.pockets[b])
export const wages = (f,p,d)=>3+(p*7+f.season*3)%6+outlook(f)[2][d]+(f.laws[1]&&d<3?3:0)+(f.paths[p]===1?2:0)
// The public purse moves money between the two ends of the lift before
// wages are paid. Use the same pairs for the rent book and settlement.
const purse=(f,k)=>f.laws[5]?Math.min(4,f.pockets[f.order[10+k]]):0
export function forecast(f,i) {
  const d=home(f,i),k=f.order.indexOf(i)%2
  const transfer=d===0?purse(f,k):d===5?-purse(f,k):0
  return Math.max(0,f.pockets[i]+transfer+wages(f,i,d)-price(f,d))
}
export const nextFloor = (f,i)=>{
  const estimates=f.pockets.map((_,k)=>forecast(f,k))
  return home({...f,order:rankOrder({...f,pockets:estimates})},i)
}
export const last = (f,s)=>f.accounts=[s,...f.accounts].slice(0,4)

// A quarter lasts four paid shifts, not a number of real days. A player can
// walk away midway and come back without losing an investment.
export function settle(c) {
  const f=c.f, before=f.order.slice(), report=[]
  let yieldDue=0, claims=0, collected=0, delinquent=0
  const transfer=zeros(12)
  if(f.laws[5]) for(let k=0;k<2;k++) {
    const amount=purse(f,k)
    f.pockets[before[10+k]]-=amount
    f.pockets[before[k]]+=amount
    if(amount) report.push(names[before[10+k]]+' → '+names[before[k]]+' '+amount+'f')
  }
  for(const i of before) {
    const d=home(f,i), demand=price(f,d)
    const funds=Math.max(0,f.pockets[i]+wages(f,i,d))
    const paid=Math.min(demand,funds)
    f.pockets[i]=funds-paid
    if(f.deeds[d]===12) {
      yieldDue+=paid
      if(paid<demand) delinquent++
      if(f.mode[d]<0 && !f.laws[0]) liking(c,i,1)
      if(f.mode[d]>0 && !f.laws[0]) liking(c,i,-1)
    } else if(f.deeds[d]>=0) transfer[f.deeds[d]]+=paid
  }
  for(let i=0;i<12;i++) {
    f.pockets[i]+=transfer[i]
    if(f.loans[i]) {
      const x=Math.min(f.loans[i],f.pockets[i])
      collected+=x; f.loans[i]-=x; f.pockets[i]-=x
      if(f.loans[i]>0) liking(c,i,-1)
    }
  }
  f.order=rankOrder(f)
  const changes=[]
  for(const i of before) {
    const was=Math.floor(before.indexOf(i)/2), now=home(f,i)
    if(now!==was) changes.push(names[i]+' '+(now>was?'↑':'↓')+now)
    const policy=f.cover[i]
    if(policy) {
      if(now<policy.floor) {
        claims+=policy.benefit
        f.pockets[i]+=policy.benefit
        liking(c,i,1)
        f.rescued++
        report.push(names[i]+' draws '+policy.benefit)
      } else f.records[2]++
      f.cover[i]=null
    }
  }
  if (yieldDue+collected) income(c,yieldDue+collected)
  if(f.laws[3]) claims=Math.ceil(claims/2)
  if (claims) charge(f,claims)
  if (yieldDue) { report.push('rent +'+yieldDue); f.paid+=yieldDue }
  if (delinquent) report.push(delinquent+' empty purses')
  if (collected) report.push('notes +'+collected)
  if (claims) report.push('claims −'+claims)
  if(changes.length) report.push(changes.join(', '))
  f.season++; f.shift=0; f.sky=(f.sky+1+c.rand(3))%weather.length
  f.invited=[]; f.proxies=zeros(12)
  const news='Quarter '+f.season+' · '+(report.join(' · ')||'Nobody moves tonight.')
  last(f,news)
  c.log('Porters tip every household into a sack, bed and all, and carry it to its new address. '+news+' Next quarter: '+outlook(f)[1])
  if (f.season===1) c.mark('quarter','Saw the city moved by night')
  if (f.paid>=80) c.mark('rent','Lived off the labour of the towers')
  if (f.rescued>=4) c.mark('falls','Caught four falling households')
  open(f,'')
}

export const optional = (c,key)=>Object.hasOwn(c.state.bag,key) && c.state.bag[key]>0
