import {raw,count,give,goods,list,eyes,offer,panel,day,at,proof,friend} from './rules.mjs'

// Materials, earnings and speculation form a closed economy until a player
// secures a fence. No shared inventory is ever confiscated on entry.
const shifts={
  Yard:['reed','Break up the old baskets','wild','The man on the horse takes only the rims. They break well along the grain.'],
  Mess:['tallow','Skim the broth','heart','Each ladleful goes into the big pot with the tap. Some sticks to your wrist.'],
  Mill:['wire','Draw the third gauge','craft','A fall of bright metal onto the flagstones. You rake up the fines with your toes.'],
  Wash:['linen','Turn the mangles','blade','Two go round, two pull. The long handles try to break your arms at every turn.'],
  Book:['paper','Rule the account books','lore','Count out twenties, warm the ink, watch the hand if it starts to shake.'],
  Sick:['poppy','Roll the pills','guile','A pill for the gentleman, one for his horse. Bigger one for the gentleman.']
}
const patterns={
  shop:[
    ['saw',{wire:2},'Saw through grates or fit a roof brake.'],
    ['line',{linen:2},'Climb, suspend a load or sound the cistern.'],
    ['hook',{wire:1,reed:1},'Snag a chain, open a hatch or hang a line.'],
    ['float',{reed:1,tallow:1},'Carry air below water.'],
    ['lamp',{tallow:1,wire:1},'Find the flue under the gallery and read its marks.'],
    ['skin',{reed:2,linen:1},'A substitute for one weighing. Pack it in your bunk.'],
    ['kite',{linen:3,reed:2},'Catch a current from the pastures.']
  ],
  desk:[
    ['drug',{poppy:1,tallow:1},'Put a guard to sleep or feign death.'],
    ['shroud',{linen:2,paper:1},'A numbered sheet for the burial boats.'],
    ['coat',{linen:2,wire:1},'A turnkey’s grey. Conceals movement by day.'],
    ['key',{wax:1,wire:1},'Reusable on the service doors. Take a print in the yard.'],
    ['blank',{paper:1,tallow:1},'Letterhead. You still need a signature.'],
    ['pass',{blank:1,wax:1},'One exit through the dog gate.'],
    ['mould',{wire:1,tallow:2,paper:1},'Cast a substitute for a lead prisoner.']
  ]
}
const imports={
  iron:['wire',3],ore:['wire',1],oil:['tallow',2],cloth:['linen',2],herb:['poppy',1],wood:['reed',2],ink:['paper',2],
  rope:['line',1],salt:['tallow',1],fish:['reed',1]
}
const exports={saw:'iron',line:'rope',drug:'herb',kite:'cloth',lamp:'oil',blank:'ink'}
const shiftsOpen=(c)=>day(c)||c.f.events.late
function service(c,h){
  const f=c.f
  f.term=Math.max(0,f.term-h)
  f.work=(f.work||0)+h
  f.heat=Math.max(0,f.heat-1)
}
export function duty(c,add){
  const f=c.f,here=at(c),job=shifts[here]
  const act=offer(c,add,'Work detail')
  if(job){
    const [item,name,skill,log]=job
    const extra=(c.rank(skill)>=3?1:0)+Number(f.events.tool===item)
    const pay=1+Number(!!f.law.pay)+(f.events.strike?-1:0)
    act('work',name,{hours:2,disabled:shiftsOpen(c)?'':'Day shift only (06–17)',
      hint:[(2+extra)+' '+goods[item],eyes(pay),'−1 notice',f.term?'−2 service':''].filter(Boolean).join(', ')},()=>{
      service(c,2);c.xp(skill);give(f,item,2+extra);f.cash+=pay
      c.log(log)
      if(!f.law.pay)proof(c,'the second wage book')
      if(f.work>=6&&!f.events.late){
        f.events.late=true
        c.log('The night foreman offers you a place on the late gang. You can work any hour now. Mind the weighing.')
      }
    })
    act('swipe','Lift a whole parcel',{heat:2, hint:'4 '+goods[item]+', any hour'},()=>{
      give(f,item,4);c.xp('guile');c.log('The old wheeze. One pair of hands reaches out of your sleeves, the other tucks it away.')
    })
  }
  if(here==='Cell'){
    act('piece','Do piece work in bed',{hours:4,hint:eyes(f.law.pay?4:2)+' · −1 notice · −4 service'},()=>{
      service(c,4);if(f.work>=6)f.events.late=true;f.cash+=f.law.pay?4:2;c.log('Turn a stocking heel, hem a cap. The four dark hours before the wind gets up belong to you.')
    })
    if(f.work>=4&&!f.events.late)act('late','Cover a father’s shift',{hours:2,hint:'Late work and 2 service'},()=>{
      service(c,2);f.events.late=true;c.log('He goes as far as the dog gate and holds up a taper. Way below, the answer. You’re on the all-hours list.')
    })
    act('pack','Set a double in your bed',{hours:0,need:{skin:1},hint:'Covers one absence at the bell'},()=>{
      f.cover++;c.log('One of the mattresses is full of sand. The men look away when you weigh it out.')
    })
  }
}
function shelf(f,k,day){
  const i=raw.indexOf(k),turn=(i+day)%6
  const base=[1,2,3,5,3,2][turn]
  const stock=f.stock[k]?.day===day?f.stock[k].n:[7,5,3,2,3,5][turn]
  const price=Math.min(7,Math.max(1,base+(stock<=1?1:stock>5?-1:0)))
  const sell=Math.max(1,price-1)
  return {stock,price,sell}
}
const goodsName=k=>goods[k][0].toUpperCase()+goods[k].slice(1)
const deal=(c,k,n)=>{c.f.stock[k]={day:c.day,n:shelf(c.f,k,c.day).stock+n}}
// Wholesale orders are fixed until midnight. A parcel needs different
// materials on different days, yielding better margins than retail trade.
function order(day){
  const k=day%raw.length
  return [
    ['The goldsmiths',{wire:3,poppy:1},'The goldsmiths can sleep through a hanging but the sound of coins chinking wakes them.'],
    ['The twins in solitary',{paper:4,tallow:1},'Two letters in two different hands. Each reads “Good night.”'],
    ['The deep gang',{reed:2,wire:2},'All the cages have to be lifted together if the canaries are to survive.'],
    ['The third ward',{linen:2,poppy:2},'A bucket comes back with the smell of hot water and blood.'],
    ['The amateur theatricals',{tallow:3,linen:2},'When the lights go up on The Taking of Ibis Gate, an audience of five faints with delight.'],
    ['The ferry boys',{paper:3,reed:2},'A kite with a black pennant floats out over the valley.']
  ][k]
}
export function market(c,add){
  const f=c.f,act=offer(c,add,'Eye market')
  if(f.menu==='market'){
    for(const k of raw){
      const {stock,price,sell}=shelf(f,k,c.day)
      act('buy'+k,'Buy '+goods[k]+' · '+stock+' left',{hours:0,price,disabled:!stock?'Sold out':'',hint:'Buy back at '+eyes(sell)},()=>{
        deal(c,k,-1);give(f,k);c.log('You take the '+goods[k]+'. The hands that make change are so like yours that it is as if you are dealing with yourself.')
      })
      if(count(f,k))act('sell'+k,'Sell '+goods[k]+' for '+eyes(sell),{hours:0,need:{[k]:1},group:'At the receiving end',disabled:stock>=8?'No more room today':''},()=>{
        deal(c,k,1);f.cash+=sell;c.log('The bundle goes over the wall in a child’s shoe.')
      })
    }
    const [who,need,log]=order(c.day)
    if(!f.events.forgive&&f.order!==c.day)act('parcel',who+' · take 13 eyes',{group:'Wholesale',need},()=>{
      f.order=c.day;f.sales=(f.sales||0)+1;f.cash+=13;c.log(log)
      if(f.sales===2){
        c.mark('factor','Named a factor in bone');c.give('gaolEye')
        c.log('A ring so big you could use it to serve a brace of quail. Your pass to the counting club. You can now cash out at Broken Cups.')
      }
    })
    panel(c,add,'club','Borrow or corner the market','Wholesale','An eye today, two tomorrow')
  }
  if(f.menu==='club'){
    if(!f.debt&&!f.events.forgive)act('borrow','Borrow eight eyes',{hint:'Repay 10. Two more fall due after 24h. Credit frozen until paid.',hours:0},()=>{
      f.debt=10;f.due=c.hour+24;f.cash+=8;c.log('No signature. The keeper memorises your ears, turning your head this way and that.')
    })
    else if(f.debt){
      act('settle','Clear your debt',{hours:0,price:f.debt},()=>{
        f.due=0;f.debt=0;c.log('“If you ever want to owe anyone anything, remember us.”')
      })
      if(!f.events.forgive)act('expose','Sell out the counting club',{hint:'Cancel debt. End borrowing and wholesale fencing. Learn a secret of the wardens.'},()=>{
        f.events.forgive=true;f.debt=0;f.due=0
        c.log('They put boots through the wicker partitions. You turn over the pages for them and at last find it too, Keeper Voss in a list of subscribers. Eyes by the gross. His wife signs for him.')
        proof(c,'Voss’s shares')
      })
    }
    if(f.events.forgive)return
    for(const k of raw){
      const {stock,price}=shelf(f,k,c.day)
      const n=Math.min(3,stock)
      act('corner'+k,'Reserve '+n+' '+goods[k]+' at today’s price',{price:n*price,disabled:!n?'Sold out':'',hint:'No price rise on the last unit. Tomorrow’s opening bid '+eyes(shelf({stock:{}},k,c.day+1).sell)},()=>{
        deal(c,k,-n);give(f,k,n);c.log('A little war in the market. Your men in the queues come back with '+n+' '+goods[k]+'.')
      })
    }
  }
}
export function trades(c,add){
  const f=c.f
  if(f.menu==='inside'){
    panel(c,add,'parcelwork','Commission gear or split supplies','Make','Take prison work outside. Adapt other materials worth up to 12 coin.')
    panel(c,add,'shop','Rigging and metalwork','Make')
    panel(c,add,'desk','Forgery, medicine and dress','Make')
    panel(c,add,'import','Break down outside goods','Make','Rope, cloth, oil, ore, iron, herb, wood, ink, salt and fish')
    panel(c,add,'market','Trade in eyes','Deal','Restock at midnight. The club offers credit.')
    panel(c,add,'corrupt','Buy time or a favour','Deal','Misdirect the guards. Recruit an accomplice.')
    panel(c,add,'notes','Review escape plans','Plans')
    panel(c,add,'roster','Look for your friends','Plans')
    return
  }
  if(f.menu==='parcelwork')yardwork(c,add)
  if(f.menu in patterns){
    const act=offer(c,add,'Make')
    for(const [k,need,hint] of patterns[f.menu]){
      act('make'+k,'Make a '+goods[k],{need,hint},()=>{
        give(f,k);c.xp('craft');c.log('Your hands come out from under the blanket. You have a '+goods[k]+'.')
      })
    }
  }
  if(f.menu==='import'){
    const act=offer(c,add,'Adapt supplies')
    for(const [k,[item,n]] of Object.entries(imports))if(c.has(k)){
      act('strip'+k,c.item(k).name+' → '+n+' '+goods[item],{hours:0,cost:{[k]:1}},()=>{
        give(f,item,n);c.log('You make short work of it. The scraps go into your sleeves.')
      })
    }
    if(!f.events.spoon&&c.has('knife'))act('spoon','Shape a wire saw with your knife',{hours:1,hint:'Once. Keep your knife.'},()=>{
      give(f,'saw');f.events.spoon=true;c.log('Two loops of clipping wire from a pair of shears. A nick in the blade, a row of little teeth formed by drawing the wire across it backwards.')
    })
    if(!f.events.key&&c.has('key'))act('brass','Offer the little brass key to a locksmith',{hint:'Trade a look for a free impression. Once.'},()=>{
      give(f,'wax');f.events.key=true;c.log('The old man shuts himself in a box with your key. When he returns he is trembling. “I don’t ever want to see that thing again.”')
    })
  }
  if(f.menu==='market'||f.menu==='club')market(c,add)
  if(f.menu==='corrupt')corrupt(c,add)
}
export function marketScene(c){
  const f=c.f
  if(['market','club'].includes(f.menu)){
    const [who,need]=order(c.day+1)
    return 'Eyes pass up one drainpipe, parcels down the other. Prices respond to stock. Midnight brings a new consignment and a new order. Tomorrow '+who.toLowerCase()+' will want '+list(need)+'.'+(f.debt?' You owe '+eyes(f.debt)+(f.due>c.hour?' (+2 in '+(f.due-c.hour)+'h).':'.'):'')
  }
  if(f.menu==='import')return 'A visitor smuggles goods between two loaves. Your pack stays yours. Transform supplies here if you wish.'
  if(f.menu==='corrupt')return 'A red kerchief buys blind hours for the crew, checks included. The favour begins immediately. Buying again extends it.'
  if(f.menu==='inside')return 'Bags go everywhere. Tools last unless spent in an action. Night work opens after six hours of service. The bell checks you even at work.'
}
function corrupt(c,add){
  const f=c.f,act=offer(c,add,'Favours')
  const pay=friend(f,'M')?3:5
  const cover=(hours)=>{
    f.safe=Math.max(c.hour,f.safe)+hours;f.heat=0
    c.log('You see a little tongue of red in every guard’s pocket. For '+(f.safe-c.hour)+' hours the tally and the patrols are yours.')
  }
  act('hide','Buy off Voss for six hours',{price:pay,hours:0,hint:'Clear notice and cover the bells'},()=>{
    cover(6);proof(c,'the price of a false return')
  })
  if(c.has('coin'))act('silver','Send a silver coin to the kitchen',{cost:{coin:1},hours:0,hint:'2 eyes'},()=>{
    f.cash+=2;c.log('A glint of silver curls away into the dark. A bone rattle comes back.')
  })
  act('dope','Spike the warders’ tea',{need:{drug:1},hours:0,hint:'4 blind hours. Clear notice.'},()=>cover(4))
  if(f.bridge<2)act('fix','Pay the bridge men to admit boats',{price:7,hint:'Set up a permanent way back into the prison from Broken Cups'},()=>{
    f.bridge=2;proof(c,'the blind river stair')
    c.log('“Come up in a punt,” says the long man. “Go to Broken Cups and ask them for the punt with the hole in it. It’s just in the seat.”')
  })
  if(!f.law.pay&&f.term)act('excuse','Buy off four hours of service',{price:3,hours:0},()=>{
    f.term=Math.max(0,f.term-4);c.log('The deputy in the tally room crosses a four to a nine and then thinks better of his commission.')
  })
  if(f.heat)act('decoy','Empty the chamber pots',{hours:1,hint:'−2 notice'},()=>{
    f.heat=Math.max(0,f.heat-2);c.log('No one thinks of stopping you.')
  })
  if(c.has('gem')&&!f.events.ring)act('ring','Endow a guardian of the night',{hours:0,cost:{gem:1},hint:'24 blind hours. Once.'},()=>{
    f.events.ring=true;cover(24)
  })
}
export function fence(c,add){
  const f=c.f,act=offer(c,add,'The fence')
  if(!c.has('gaolEye')||f.events.forgive)return
  act('cash','Change eyes for 5 coin',{price:12,disabled:f.debt?'Settle with the club first':''},()=>{
    c.give('coin',5);c.log('A neat little stack on the palm. Funny how much heavier the money is outside.')
  })
  for(const [k,item] of Object.entries(exports))if(count(f,k))act('out'+k,'Strip a '+goods[k]+' for '+c.item(item).name.toLowerCase(),{need:{[k]:1}},()=>{
    c.give(item);c.log('She grinds off the little mark of the hound.')
  })
}




// Optional exports and imports. Only unambiguously expendable inputs appear in
// the parcel list. Players name the actual item spent, including its appraisal.
const stores=[
  ['poppy',['medicine','herb'],2],['linen',['cloth','textile','linen','wool','silk'],3],
  ['paper',['paper'],3],['tallow',['wax','oil','resin'],3],['wire',['copper','steel','bronze','iron'],3],['reed',['reed','bark','wood','stick'],3]
]
function yardwork(c,add){
  const f=c.f,act=offer(c,add,'Leave with it')
  for(const [k,need,skill,trait,rating] of [
    ['gaolCane',{reed:4,linen:1},'heart','speech',2],
    ['gaolFile',{wire:3,saw:1},'craft','focus',3],
    ['gaolBoots',{reed:2,coat:1},'guile','stealth',3],
    ['gaolPaper',{paper:1,pass:1},'lore','focus',2]
  ]){
    const item=c.item(k),rank=c.rank(skill)+c.trait(trait)
    act('export'+k,'Commission '+item.name,{need,price:rank>=rating?0:4,hint:item.desc+' '+skill+' + '+trait+' '+rating+' waives the fee.'},()=>{
      c.give(k);c.xp(skill)
      c.log('“Hold still while I sew this in.” You turn your back. The visitor’s parcel you came with feels considerably heavier on its way out.')
    })
  }
  const room=offer(c,add,'Split outside supplies')
  const options=Object.keys(c.state.bag).flatMap(k=>{
    const item=c.item(k)
    if(imports[k]||item.slot||item.tags.some(t=>['proof','pass','title','badge','key'].includes(t))||!item.value||item.value>12)return []
    const opt=stores.find(([,tags])=>item.tags.some(t=>tags.includes(t)))
    return opt?[[k,...opt]]:[]
  })
  const page=Math.min(Math.floor((options.length-1)/6),f.splitPage||0)
  for(const [k,item,,n] of options.slice(page*6,page*6+6)){
    room('split'+k,'Break down '+c.item(k).name+' for '+n+' '+goods[item],{cost:{[k]:1},hours:0,hint:'Appraised at '+c.item(k).value+' coin. Spends one.'},()=>{
      give(f,item,n)
      c.log('No telltale mark left on the pieces. You stow them in your shirt.')
    })
  }
  if(options.length>6)room('cycle','Other parcels',{hours:0},()=>{
    f.splitPage=(page+1)%Math.ceil(options.length/6);c.log('Someone makes a space on the table.')
  })
}

