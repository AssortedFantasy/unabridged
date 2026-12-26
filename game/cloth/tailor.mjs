import {book,row,brief,wardrobe,consume,id,hand,taste,study,picks,pager,describe,extra,display,spare} from './book.mjs'
import {customFee,paidOrder} from './stairs.mjs'
import {network} from './market.mjs'
import {request,inUse,afterWear} from './wear.mjs'

// Measurements track ease at the shoulder, side and hem. Each pinning
// operation changes two edges. There is always an exact fit in three pins
// from the base pattern, regardless of character build.
const pins=[
  ['Gusset under arm',[1,1,0]],
  ['Take in armhole',[-1,-1,0]],
  ['Move seam forwards',[1,0,-1]],
  ['Move seam back',[-1,0,1]],
  ['Drop the side panel',[0,1,1]],
  ['Raise the side panel',[0,-1,-1]]
]
const dims=['reach','ease','length']
const numbers=t=>t.map((x,i)=>dims[i]+' '+(x>0?'+':'')+x).join(' · ')
const sum=(a,b)=>a.map((n,i)=>n+b[i])
const same=(a,b)=>a.every((n,i)=>n===b[i])
const jobs=[
  ['quay','Mara, ferry hand','Tunic','coast',[2,1,-1],
    '“Every time the ferry hits the stones I have to throw both arms up. The men’s shirts lift above my belt. One day a hook is going to catch there.”',
    'Mara springs on to the landing and makes you watch her catch the rope. The shirt stays in place. When her brother asks why it cost so much she puts him in the old one and makes him try.',
    'Mara knows a fast route from the lower wharf. At the ferry, ask to go to Lorn with the packet.'],
  ['fell','Ruth Pell, drover','Shirt','travel',[1,2,1],
    '“They cut mine the same as Mam’s. She rides with her knees tight together. I spend half my life one leg over a gate.”',
    'Ruth straddles a hurdle. You can hear a lamb crying and the steady crunch of her boot on the straw. “Again,” she says, and you think something has given way. She is talking to the dog.',
    'Madra keeps a free stall for the rest of your business on the fell. Buy into the grazing without the four coins.'],
  ['fenRafts','Aunt Ibb, boat builder','Cape','coast',[1,0,-1],
    '“I spend the day sitting in the wet. The old one wicks water up my back. See that dark line? That’s the height of the thwart.”',
    'Ibb floats the cape in a barrel of water before she tries it on. She sits down inside a coracle and makes a paddling motion with both hands. There is a soft sound where the cloth passes over the bench. It lies flat.',
    'Ibb will help tow the town at the Lashings without a coracle.'],
  ['free','Sister Dene, infirmarian','Gown','plain',[0,-1,-1],
    '“The hem on the last one dragged each time he was lifted. It costs nothing to tell a man to lift his feet when you know perfectly well he cannot.”',
    'Dene comes down the stairs carrying a pair of worn shoes with their laces neatly tucked inside. She says the gown came in time and asks whether a second patient may have it now.',
    'Dene sends a written order to the Ninth Daughter. It counts for the infirmary’s first two bolts.'],
  ['high','Tim, chair porter','Coat','hill',[0,2,2],
    '“Take the measure with the chair on my back. I always lose an inch of sleeve when the rider is in.”',
    'You climb into the chair yourself for the trial. Through a small window in the hood you can see the back of Tim’s head and the first grey hairs in his plait. He goes straight up without stopping.',
    'A porter’s knot gives all your carrying slings one extra haul.'],
  ['court','Margit, translator','Robe','formal',[-1,1,2],
    '“I am supposed to stand just behind the witness. They know exactly how much I understand by the way I twist the cloth in my hands.”',
    'The folds are long enough now to hide her hands from the bench. A case involving three villages takes most of the afternoon. You hear her say one sentence five times before the magistrate writes it down.',
    'Margit teaches you to carry your voice. One speech when wearing a reading robe.'],
  ['jade','Ban Ko, harbour cook','Apron','work',[-1,-2,-1],
    '“Half my money goes to this landlord. I can’t afford to go up in smoke because the old fellow laid the hearth too high.”',
    'Ban lifts a boiling tub off the fire with the help of her son. When she turns sideways by the stove there is a clear hand’s breadth between her hip and the firebox.',
    'Ban will feed two more families with every shipment of bread over the Builders’ Bridge.'],
  ['vine','Lale, fruit packer','Dress','feast',[2,2,0],
    '“There was to be a wedding. They’re still going to have the feast. People came from too far away to send home hungry. Can you make it so it doesn’t look like a wedding dress?”',
    'She comes back through the door before you have finished packing. “Can you dance?” Her father takes the other hand and the three of you go round the little enclosed garden until someone comes to fetch him.',
    'Lale adds a lace insertion to your packet. Suppliers at the yard sell a little below the marked price.']
]
const titles=['ferry','ruth','ibb','dene','porter','margit','ban','lale']
export function tailorInit() {
  return {job:-1,made:[],seat:false,pins:[],advice:false,joined:false,board:0,measure:false,tradeEnd:'',labelPage:0,alter:''}
}
const limits=c=>3+Math.min(3,Math.floor(hand(c)/3))+Number(c.f.advice)
const dimsNow=f=>f.pins.reduce((n,i)=>sum(n,pins[i][1]),[0,0,0])
export const details=(c,n)=>{
  const [t,name,k,style]=jobs[n]
  return name+' · '+book[k].name+' at '+c.place(t).name+' · accepted in any cloth. To set a local example, use '+request(k)+'.'
}
function sign(c,i) {
  const f=c.f,[t,name,k]=jobs[i]
  f.job=i;f.pins=[];f.seat=false;f.advice=false
  c.log(name+' has sent a list of measurements and a little picture of the way the cloth should lie. Cut a '+book[k].name.toLowerCase()+' and take it to '+c.place(t).name+'. The fitting is there.')
}
function deliver(c) {
  const f=c.f,j=f.job,[t,name,k,style,target,ask,text,reward]=jobs[j]
  const r=wardrobe(c,true).find(x=>x.k===k)
  const pay=book[k].price+6+(f.tradeEnd==='names'?4:0)+2*r.grade+Number(r.fast)*2+Number(taste(c)>=5)*2-customFee(c)
  paidOrder(c)
  consume(c,r)
  f.made.push(j)
  network(c,t,2)
  c.give('coin',pay)
  if(j===7)c.give('clothLace')
  if(!f.measure){c.give('clothMeasure');f.measure=true}
  c.xp('heart',2);c.xp('craft')
  c.mark(titles[j],'Fitted '+name)
  f.job=-1;f.seat=false;f.pins=[]
  c.log(text+' The fee is '+pay+' coins. '+reward+(f.made.length===1?' A knotted measure comes back with the next packet.':'')+inUse(c,t,r))
  if(f.made.length===8)c.mark('custom','Fitted every name in the road book')
}
const showJob=(c,f)=>f.job>=0&&jobs[f.job][0]===c.at
export function tailorScene(c) {
  const f=c.f
  if(showJob(c,f)) {
    const j=f.job
    return details(c,j)+' '+jobs[j][5]+(f.seat?'\n\nRequested — '+numbers(jobs[j][4])+'.\n\nPinned — '+numbers(dimsNow(f))+' · pins '+f.pins.length+'/'+limits(c)+'.':'')
  }
  if(c.at==='clothTailor') {
    if(f.alter) {
      const r=wardrobe(c).find(r=>r.k===f.alter)
      return r?display(c,r)+'. '+(book[r.k].slot?'Additional traits — '+(describe(extra(r))||'none')+'.':''):'That piece has gone. Return to the rack.'
    }
    return (f.job>=0?'On order — '+details(c,f.job):'The post comes in twice a week with requests for made-to-measure work.')+' '+f.made.length+'/8 fittings delivered.'+
      (f.made.length>=3&&!f.tradeEnd?' The sisters are waiting to settle their accounts with you.':'')
  }
}
function customers(c,add) {
  const f=c.f,j=f.job,[t,name,k,style,want,ask]=jobs[j]
  const r=wardrobe(c,true).find(x=>x.k===k)
  const gap=!r?'Cut a '+book[k].name.toLowerCase()+' in the yard.':!r.hand?'Needs a hand-cut piece.':c.wears(id(k))&&!spare(c,id(k))?'Take off the piece before delivering.':''
  const act=row(add,'Fitting for '+name)
  if(!f.seat) {
    act('measure','Begin the fitting',r?brief(r):ask,()=>{
      f.seat=true
      c.log(ask+' Pin both edges of the pattern until all three measures agree. Unpick or start again freely. No cloth is spent until delivery.')
    },gap)
    return
  }
  const dims=dimsNow(f)
  if(same(dims,want))act('deliver','Hand over the '+book[k].name.toLowerCase(),(r?brief(r)+'. ':'')+'Receive the fee and introduction.',()=>deliver(c),gap)
  else {
    pins.forEach(([label,change],i)=>act('adjust'+i,label,numbers(change)+'. Result — '+numbers(sum(dims,change))+'.',()=>{
      f.pins.push(i)
      c.log('A line of pins stands in for a seam. '+numbers(dimsNow(f))+'.')
    },f.pins.length>=limits(c)?'Unpin or ask for help.':'',0))
    if(!f.advice)row(add,'Second fitting')('advice','Ask where the cloth pulls','One more pin and a fitting hint.',()=>{
      f.advice=true
      c.log('Start from zero. '+[
        'Let out under the arm, then move the seam forwards.',
        'Drop the side panel and add an underarm gusset.',
        'Try the forward seam by itself.',
        'Raise the side panel once.',
        'Drop the side panel twice.',
        'Move the seam back. Drop the side panel.',
        'Narrow the armhole and raise the side panel.',
        'Cut two matching gussets under the arms.'
      ][j])
    },'',taste(c)>=3?0:1)
  }
  if(f.pins.length)row(add,'Second fitting')('zero','Take all pins out','Try again from zero.',()=>{
    f.pins=[];c.log('You smooth the cloth from the shoulder down and ask for one more turn.')
  },'',0)
  row(add,'Second fitting')('later','Pack up for now','Keep the pinned measurements.',()=>{
    f.seat=false;c.log('You trace round the pins with a dark tack before packing the piece.')
  },'',0)
}
function cases(c,add) {
  const f=c.f,act=row(add,'Road orders')
  if(f.job<0) {
    jobs.forEach(([t,name,k,,target,ask],i)=>{
      if(!f.made.includes(i))act('client'+i,name,book[k].name+' · '+c.place(t).name+'. '+ask,()=>sign(c,i),'',0)
    })
  } else act('return','Return the order to the book','Release the fitting and take another job. Keep any cloth.',()=>{
    f.job=-1;f.pins=[];f.seat=false
    c.log('You put the paper back on the peg. The customer may still be looking if you return.')
  },'',0)
  if(f.made.length>=3&&!f.tradeEnd) {
    const vote=row(add,'Sisters’ accounts')
    if(!f.joined)vote('accounts','Sit in on the accounts','Three pieces have come back with a second maker’s mark.',()=>{
      f.joined=true
      c.log('The sisters made the clothes. Their husbands signed for the money. On three pieces someone has gone back in and embroidered a second set of initials.\n\n“The money reaches us,” the cutter says. “That’s never been the argument. It’s his name in the book. If I leave him I can’t show I’ve done a day’s work.”\n\nOne sister wants to put the full names into print. The other has an address she cannot afford to let her husband find. She wants the books held here, under lock.')
    })
    else {
      const publicCost=c.done('silk:board')||study(c)>=5?{}:{ink:2}
      vote('names','Print a list of consenting makers','Public credit for those who sign. Regular commissions gain four coins.',()=>{
        f.tradeEnd='names'
        c.mark('names','Printed the names of the needlewomen')
        c.log('Nine women sign. Three send a cross. One declines. At the bottom of the page, in type large enough to read from the street, you put the name of the yard as the address for all thirteen. The first letter to come back is a bill.')
      },'',3,publicCost)
      vote('drawer','Keep a sealed register','Confidential proof of work. Shared tools award one extra grade at the cutting table.',()=>{
        f.tradeEnd='drawer'
        c.mark('drawer','Established a private register of work')
        c.log('One key for each woman and a second kept at the infirmary. A new seamstress asks for a copy of the oldest entry. It is the first time she has seen her own mother’s writing.')
      },'',2,{wood:2})
    }
  }
}
function labels(c,add) {
  const f=c.f,act=row(add,'Labels and alterations')
  const list=wardrobe(c)
  if(f.alter) {
    const k=f.alter,key=id(k),r=list.find(x=>x.k===k)
    act('closelabel','Return to the labels','',()=>{
      f.alter='';c.log('You put the cloth back on its hook.')
    },'',0)
    if(!r)return
    const copies=f.labels[key]
    if(copies?.length>1)act('cycle','Bring the next copy forward','Change the copy worn, sold or fitted. '+brief(copies[1]),()=>{
      copies.push(copies.shift())
      c.log('You put the front copy behind the others. '+brief(copies[0])+'.')
    },'',0)
    if(!r.hand)return
    if(!c.wears(key))act('rag','Unpick the piece','Recover two bundles of cuttings'+(r.edge==='plain'?'.':' and binding tape.'),()=>{
      consume(c,r)
      c.give('clothRag',2)
      if(r.edge!=='plain')c.give('clothTape')
      f.alter=''
      c.log('You slip the knife into a side seam. Once the stitches are broken you can see where the wear stops and the good cloth starts.')
    })
    if(r.grade<4)act('redo','Remake the seams','Use waxed thread. Raise the grade by one.',()=>{
      r.grade++;c.xp('craft')
      c.log('The new stitch goes back through the last hole before it moves on. You do the tricky part round the arm by daylight. Grade '+r.grade+'.')
    },hand(c)<r.grade+1?'Need Craft and focus '+(r.grade+1)+'.':'',2,{clothThread:1})
    if(r.edge!=='plain')act('plain','Strip the trim','Keep the base cloth and grade. Lose the finish bonus.',()=>{
      r.edge='plain'
      c.log('The old braid comes away in short stiff lengths, too brittle to reuse.')
    })
    if(r.edge!=='wax'&&c.tagged('wax').length&&book[k].slot) {
      const wax=c.tagged('wax').find(k=>!c.item(k).slot)
      if(wax)act('proof','Wax the outside','Replace any existing edge with proofing. Rain +1.',()=>{
        r.edge='wax';c.log('You run a warm stone down the fold to work the wax into the needle holes.')
      },'',1,{[wax]:1})
    }
    return
  }
  const p=picks(list,f.labelPage)
  for(const r of p.entries)act('label'+r.k,'Inspect '+book[r.k].name.toLowerCase(),display(c,r),()=>{
    f.alter=r.k
    c.log(brief(r)+'. '+(r.hand?'Your mark is on the inside.':'No maker’s mark.'))
  },'',0)
  pager(c,act,'labelPage',p)
  if(f.recipes.length)act('archive','Read your cutting ledger','Review the last twelve distinct cuts.',()=>{
    c.log(f.recipes.map(brief).join('\n\n'))
  },'',0)
}
export function tailor(c,add) {
  const f=c.f
  if(showJob(c,f))customers(c,add)
  if(f.roadClothes?.[c.at])afterWear(c,add,jobs.find(([t])=>t===c.at)[1],network)
  if(c.at==='clothTailor') {
    if(!f.alter)cases(c,add)
    labels(c,add)
  }
  if(c.at==='quay'&&f.made.includes(0))row(add,'Ferry hands')('packet','Take Mara’s packet to Lorn','Travel with the cloth samples. Earn two coins.',()=>{
    c.move('free');c.give('coin',2)
    c.log('Mara saves you a seat under the folded awning. Two coins for keeping the merchants’ samples off the wet boards.')
  })
}
