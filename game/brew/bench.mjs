// A recipe is the final ordered pair, independent of apparatus and materials.
// An experiment stores only its plan. Recheck the bag at firing time so
// incidental travel, a defeated player or a gift cannot spend a stale quote.
import {draws,names,signs,wheel,label,next,inBag,signsOf,families,glass,blanks,signNotes} from './signs.mjs'
import {powers,quick,fixed} from './powers.mjs'
import {assay,canSee,danger,external,grade,hand,lore,selected} from './matter.mjs'
export const rows=[blanks.slice(0,6),powers[0],quick,blanks.slice(6),fixed,powers[1]]
export const products=Object.fromEntries(rows.flat().map(({id,name,desc})=>[id,{name,desc}]))
export const product=([a,b])=>rows[next(b,-a)][a]
const family=([a,b])=>families[next(b,-a)]
const stock=(c,id)=>c.item(id).name+' ×'+c.count(id)
const code=pair=>pair.join('')
const learning=(c,id)=>!canSee(c,id)
const what=(c,id)=>{
  const [a,b,s]=assay(c,id)
  return signs[a]+' / '+(learning(c,id)?'?':signs[b])+(s?' · sheds '+s+' salt':'')+(c.item(id).slot?' · gear':'')
}
const newPlan=ids=>({ids,flip:[false,false],shift:[0,0],mirror:false,batches:1})
const turn=(p,i,d)=>{const q={...p,shift:[...p.shift]};q.shift[i]=d;return q}
function result(c,p){
  const left=[],used=[],ashes=[],cost={},out={},unknown=[]
  let heat=0
  function add(map,k,n=1){map[k]=(map[k]||0)+n*p.batches}
  for(const [i,id]of p.ids.entries()){
    const j=p.flip[i]?1-i:i, signs=assay(c,id)
    used.push(next(signs[j],p.shift[i])); left.push(signs[1-j])
    unknown.push(Boolean(j&&learning(c,id)))
    if(signs[2]) {add(out,'brew'+signs[2]);ashes.push(signs[2])}
    add(cost,id)
    if(p.shift[i]&&!c.f.fitted.brewHearth)heat++
  }
  if(heat)add(cost,'brewDross',heat)
  if(p.mirror){used.reverse();unknown.reverse()}
  const extra=left[0]===left[1], sour=next(left[0],3)===left[1]
  const d=product(used)
  add(out,d.id,extra?2:1)
  // A single extra phial per manual firing, independent of trellis size.
  const bonus=!p.automatic&&p.ids[0]!==p.ids[1]&&extra&&hand(c)>=8
  if(bonus)out[d.id]++
  add(out,'brewDross',sour?3:1)
  const visible=used.map((n,i)=>unknown[i]?'?':signs[n]).join(' / ')
  return {used,left,extra,bonus,sour,cost,out,d,visible,blind:unknown.some(Boolean),ashes}
}
const detail=(c,map)=>Object.entries(map).map(([k,n])=>n+' '+c.item(k).name).join(', ')
function record(c,p,r,automatic=false){
  const f=c.f, id=code(r.used)
  for(const k of p.ids)f.known[k]=true
  const first=!f.book[id]
  f.book[id]={p,runs:(f.book[id]?.runs||0)+p.batches}
  if(!automatic)f.last=p
  for(const [k,n]of Object.entries(r.out))c.give(k,n)
  if(!automatic)c.xp(first?'lore':'craft',first?2:1)
  c.log((automatic?'Beak reports. ':'')+p.ids.map(k=>c.item(k).name+' ('+label(assay(c,k))+')').join(' + ')+'. '+
    label(r.used)+' · '+family(r.used)+' · '+r.d.name+(first?' discovered.':'.')+' '+r.d.text+
    '\n\nCastoffs '+label(r.left)+(r.extra?' match, doubling the dose.':r.sour?' are opposed, leaving three times the earth.':'.')+
    (r.bonus?' Your steady hand draws one more phial from the two materials.':'')+
    ' Collected '+detail(c,r.out)+'. '+r.d.desc)
  if(first){
    const n=Object.keys(f.book).length
    if(n===1)c.mark('boil','Made a first marriage at Blue Pottle')
    if(n===3)c.log('From the kitchen a small voice asks for the time. “Three already? You could wake Beak, then. And send someone in to talk to the egg.”')
    if(n===18){c.mark('half','Filled half of Palla’s book');c.give('brewMoth',3);c.log('Three muslin moths emerge from under the binding and settle into your sleeve.')}
    if(n===36){
      c.mark('square','Completed the table of marriages')
      c.give('brewFolio');c.give('coin',36)
      c.log('The last page. You turn it against the light. Through the holes left by thirty-six different bites in the paper you see every star in the sign of the woman pouring. Palla tears off the back cover, folds it round a purse of silver and gives you the lot. “You can do it now. Draw the thing that comes after Shell.”')
    }
  }
}
export function benchScene(c){
  const f=c.f, p=f.plan
  if(f.index!==null)return 'Beak’s index · '+families[f.index]+'. The suggestion uses identified marrow and skin, prefers common materials and a double yield, and leaves fitted glasses in place. Turn pages to change the family.'+(f.allow?' Other materials, rares and spare gear included.':' Rares, other materials and gear protected.')
  if(f.assay)return 'The testing spoon · Spend a measure to record its marrow and recover two spent earth. Lore + Sight + Assay '+lore(c)+' reads common, fine and rare marrow at 4, 6 and 8. A marriage identifies both partners for free.'
  if(!p?.ids.length)return 'Choose a first partner for its skin, then a second for its marrow. Every pair works. Try two herbs for a Root salt or an herb and bread for a healing cordial. Nothing spent until firing.\n\n'+wheel+' · '+Object.keys(f.book).length+'/36 known · '+c.count('brewDross')+' spent earth.'
  if(p.ids.length===1)return 'Skin of '+c.item(p.ids[0]).name+' ('+what(c,p.ids[0])+'). Choose the second partner for its marrow. A question mark means you’ll identify it when you fire.'
  const r=result(c,p)
  const d=r.blind?'An unknown sign. Fire to identify.':family(r.used)+' · '+(f.book[code(r.used)]?r.d.name+' · '+r.d.desc:'New experiment.')
  return p.ids.map((k,i)=>c.item(k).name+' ('+what(c,k)+') '+(p.flip[i]!==!!i?'marrow':'skin')+(p.shift[i]?p.shift[i]>0?' +1':' −1':'')).join(' + ')+(p.mirror?' · reflected':'')+
    '\n\n'+r.visible+' · '+d+' '+(p.ids.some(k=>learning(c,k))?'Fire to learn the castoffs.':'Castoffs '+label(r.left)+(r.extra?' double the dose.':r.sour?' triple the spent earth.':'.'))+
    '\n\n'+wheel+'. Turning each sign costs '+(f.fitted.brewHearth?'nothing.':'one spent earth.')+' '+c.count('brewDross')+' earth in hand. Craft + Focus + Assay '+hand(c)+' · at 8, matching castoffs from unlike materials give an extra phial.'
}
const home=f=>{f.plan=null;f.assay=false;f.index=null;f.page=0}
function choose(c,add){
  const f=c.f, p=f.plan||newPlan([]), supplies=external(c), ids=(f.shelf?supplies:inBag(c).filter(k=>selected(c,k))).sort((a,b)=>assay(c,a)[0]-assay(c,b)[0]||a.localeCompare(b))
  if(f.shelf||supplies.length)add('shelf',f.shelf?'Show usual reagents':'Show other materials · '+supplies.length,{hours:0,group:'Ingredients',hint:'Use tagged timber, food, stone, textiles, metals and more. Equipped items stay off the bench.'},()=>{
    f.shelf=!f.shelf;f.page=0
    c.log(f.shelf?'A drawer of fragments. Skin follows substance. Colour, scent and treatment can change the marrow. Rare matter leaves a pure salt behind.':'You pull the old drawer out a little further.')
  })
  const pages=Math.ceil(ids.length/8)||1, page=f.page%pages
  if(pages>1)for(const d of [-1,1]){
    const n=(page+d+pages)%pages
    add(d<0?'back':'next',(d<0?'Previous':'Next')+' reagents · '+(n+1)+'/'+pages,{hours:0,group:'Ingredients'},()=>{f.page=n;c.log('You turn the shallow drawer. A smell of camphor escapes.')})
  }
  for(const id of ids.slice(page*8,page*8+8)){
    const name=c.item(id).name
    const test=f.assay
    add((test?'test':'pick')+id,(test?'Test ':'')+stock(c,id),{
      hours:test?1:0,group:test?'Testing spoon':p.ids.length?'Second · marrow':'First · skin',
      cost:test?{[id]:1}:{},hint:what(c,id)+' · grade '+grade(c,id),disabled:test?(c.f.known[id]?'Already identified.':''):p.ids.includes(id)&&!c.has(id,2)?'Only one measure.':''
    },()=>{
      if(test){
        f.known[id]=true;c.give('brewDross',2);c.xp('lore')
        c.log(name+' · '+what(c,id)+'. You turn the spoon upside down. Two dry grey peas of spent earth. '+signNotes[assay(c,id)[1]])
      }else{
        f.plan=newPlan([...p.ids,id]);f.page=0
        c.log(name+' · '+what(c,id)+'. '+(p.ids.length?'Set the two vessels on the hearth.':'Into the open cup. The long neck is for marrow.'))
      }
    })
  }
  if(!ids.length)add('none','No ingredients',{disabled:'Gather at Blue Pottle or bring provisions. Even bread works.'},()=>{})
}
function adjustments(c,add,p,r){
  const f=c.f, group='Brazier'
  for(let i=0;i<2;i++){
    const title=i?'Second':'First'
    for(const d of [-1,1]){
      if(p.shift[i]&&p.shift[i]!==d)continue
      const q=turn(p,i,p.shift[i]?0:d)
      add((d<0?'cold':'hot')+i,p.shift[i]?'Reset '+title.toLowerCase():title+(d>0?' · heat +1':' · chill −1'),{group,hours:0,hint:result(c,q).visible},()=>{
        f.plan=q;c.log((q.shift[i]?d<0?'The frost crawls in from the edge.':'The centre glows red.':'The water clears.')+' '+result(c,q).visible+'.')
      })
    }
    if(f.fitted[i?'brewStopper':'brewRasp'])add('flip'+i,(i?'Stopper':'Rasp')+' · use '+(!!i===p.flip[i]?'marrow':'skin')+' of '+title.toLowerCase(),{group:'Glass fittings',hours:0},()=>{
      p.flip[i]=!p.flip[i];c.log((i?'The stopper jumps.':'A fine dust blows away.')+' '+result(c,p).visible+'.')
    })
  }
  if(f.fitted.brewPrism)add('reflect',p.mirror?'Remove prism':'Reflect the pair',{group:'Glass fittings',hours:0,hint:'Swap the working signs after heating.'},()=>{
    p.mirror=!p.mirror;c.log('Your other self tilts the prism. '+result(c,p).visible+'.')
  })
  if(f.fitted.brewTrellis)add('size','Batches · '+p.batches+' → '+(p.batches%3+1),{group:'Glass fittings',hours:0,hint:'Multiply costs and yields. Hourly firing time stays fixed.'},()=>{
    p.batches=p.batches%3+1;c.log('You set '+p.batches+' tray(s) on the trellis.')
  })
  add('fire','Fire '+r.visible+' ×'+p.batches,{group:'Marriage',hours:1,cost:r.cost,disabled:p.ids.some(k=>c.wears(k))?'Remove equipped ingredients first.':'',
    hint:r.blind||!f.book[code(r.used)]?'Discover this reaction. Spend both ingredients.':'Make '+r.d.name+'.'},()=>{
      record(c,p,r)
      home(f)
    })
}

// No benefit to more than two distinct items of the same type on this list.
function recommendations(c,allow){
  const f=c.f
  const types={}
  const pool=[...inBag(c),...external(c)].filter(k=>{
    if(!selected(c,k)||learning(c,k)||(!allow&&danger(c,k)))return false
    const type=assay(c,k).join('')+(danger(c,k)?'!':'')
    types[type]=(types[type]||0)+1
    return types[type]<=2
  })
  const canHeat=f.fitted.brewHearth||c.has('brewDross')
  const ends=[0,1].map(i=>pool.flatMap(id=>{
    const flip=f.fitted[i?'brewStopper':'brewRasp']
    return (flip?[false,true]:[false]).flatMap(rev=>(canHeat?[0,1,-1]:[0]).map(shift=>{
      const j=rev?1-i:i
      const sig=assay(c,id)
      return {id,rev,shift,sign:next(sig[j],shift),left:sig[1-j],score:(danger(c,id)?12:0)+(shift?2:0)+(rev?1:0)}
    }))
  }))
  const best={}
  for(const a of ends[0])for(const b of ends[1]){
    if(a.id===b.id&&!c.has(a.id,2))continue
    if(!f.fitted.brewHearth&&a.shift&&b.shift&&!c.has('brewDross',2))continue
    const score=a.score+b.score+(a.left===b.left?-6:0)
    for(const mirror of f.fitted.brewPrism?[false,true]:[false]){
      const k=code(mirror?[b.sign,a.sign]:[a.sign,b.sign])
      if(best[k]&&best[k].score<=score)continue
      best[k]={score,p:{ids:[a.id,b.id],flip:[a.rev,b.rev],shift:[a.shift,b.shift],batches:1,mirror}}
    }
  }
  return best
}
function openIndex(c,add){
  const f=c.f, tab=f.index, best=recommendations(c,f.allow)
  for(const [i,s]of families.entries())if(i!==tab)add('tab'+i,'Find '+s.toLowerCase(),{group:'Beak’s index',hours:0},()=>{
    f.index=i;c.log('Beak taps the '+s.toLowerCase()+' column with the end of a pencil.')
  })
  add('allow',f.allow?'Protect other materials and gear':'Include rares, materials and gear',{group:'Beak’s index',hours:0},()=>{
    f.allow=!f.allow;c.log(f.allow?'Even the good knives go on the slate. Equipped gear stays off it.':'You draw a line through the expensive things.')
  })
  for(let i=0;i<6;i++){
    const pair=[i,next(i,tab)], k=code(pair), d=product(pair), rec=best[k]?.p, known=f.book[k]
    add('solve'+k,label(pair)+' · '+(known?d.name:'?'),{group:families[tab]+' · prepare',hours:0,
      disabled:rec?'':'Identify more marrow, gather supplies or get spent earth.',
      hint:(known?d.desc+' ':'')+(rec?detail(c,result(c,rec).cost):known?'Last batch used '+known.p.ids.map(k=>c.item(k).name).join(' and ')+'.':'')
    },()=>{
      f.plan=rec;f.index=null
      c.log('A diagram of the two cups, the fuel, which way the handle goes. '+label(pair)+' ready to fire. No goods spent yet.')
    })
  }
}
export function bench(c,add){
  const f=c.f,p=f.plan
  if(f.index!==null||p||f.assay)add('clear','Clear the bench',{hours:0,group:'Marriage',hint:'No cost. Keep all unspent ingredients.'},()=>{
    home(f);c.log('The draught of the chimney takes care of the smells.')
  })
  if(f.index!==null)return openIndex(c,add)
  if(!p&&!f.assay){
    if(f.last)add('again','Prepare last batch',{hours:0,group:'Marriage',hint:detail(c,result(c,f.last).cost)},()=>{
      f.plan=structuredClone(f.last);c.log('You turn back the little page which marks the last entry.')
    })
    add('test','Open testing spoon',{hours:0,group:'Marriage',hint:'Identify a reagent for spent earth.'},()=>{
      f.assay=true;f.page=0;c.log('The bowl of the spoon is lined with the scales of a single fish.')
    })
    add('index','Consult Beak’s index',{hours:0,group:'Marriage',hint:'Suggest recipes from known ingredients. Look up past results by family.'},()=>{
      f.index=0;c.log('A pen on two little legs walks across the table. “I can set things up for you. I won’t try an unknown marrow, even if you tell me it’s all right.”')
    })
    add('table','Read the wheel',{hours:0,group:'Marriage',hint:'Review the families and the six local ingredients.'},()=>{
      c.log(wheel+'. Read clockwise from the first skin to the second marrow. Zero steps gives pure salt. One a cordial. Two a travelling mercury. Three a permanent glass fitting. Four a landscape sulphur. Five a vice. Heat moves forward one, cold back one. The two unused ends also meet. Matching ends double the dose, opposite ends triple your spent earth.\n\n'+names.map((n,i)=>n+' · '+what(c,draws[i])).join('\n'))
    })
  }
  if(p?.ids.length===2)return adjustments(c,add,p,result(c,p))
  choose(c,add)
}

export function kitchen(c,add){
  const f=c.f
  for(const [id,which,title,text] of [
    ['mud',[0,1,5],'Dig the willow bank','A tooth comes up through the mud and tries to bite a lump out of a willow switch. A little black shell lets go of the root.'],
    ['air',[2,3,4],'Sweep the high reeds','A goose runs screaming across the water, shedding down like snow. The net comes up hot. Something in the middle of it magnifies the evening sky.']
  ])add(id,title,{group:'Garden',hint:'Two each of '+which.map(i=>names[i]).join(', ')+'.'},()=>{
    for(const i of which)c.give(draws[i],2)
    f.started=true
    c.log(text+' Two each of '+which.map(i=>names[i]).join(', ')+'.')
  })
  if(!f.lesson)add('lesson',f.child.end?'Take Palla’s first lesson':'Ask Palla for a lesson',{group:'Kitchen',hours:0,hint:'Begin with six local reagents and a packet of spent earth.'},()=>{
    f.lesson=f.started=true
    for(const [i,id]of draws.entries()){c.give(id);f.known[id]=true}
    c.give('brewDross',2)
    c.log((f.child.end?'You turn to the first page of her notebook. ':'')+'Palla turns the cup of your hand over and draws a black line down the back. “Skin is what the world sees. Marrow is what it can make of you. In a marriage, the first thing gives its skin and the second its marrow. What falls away is spent earth. A little will pay for a turn of the wheel.”\n\n“Try fever knot with the drowned tooth for Root and Root. Or knot with ant glass. Root and Fang. Red clover, for hurts. Beak has all six written down now. You can ask him for combinations at the still.”')
  })
  for(const [name,id,desc] of glass){
    if(!f.fitted[id]&&c.has(id))add('fit'+id,'Fit '+name+' glass',{group:'Glassware',cost:{[id]:1},hint:desc},()=>{
      f.fitted[id]=true;c.xp('craft')
      c.log('The new glass takes the shape of a missing part of the old furnace. '+desc)
      if(Object.keys(f.fitted).length===6)c.mark('glass','Fitted all six glasses')
    })
    if(f.fitted[id]&&c.has(id))add('cash'+id,'Sell spare '+name+' glass',{group:'Glassware',cost:{[id]:1},hint:'Palla pays 5 coin.'},()=>{
      c.give('coin',5);c.log('Palla sends a runner off to the other still houses with a box of sawdust. Five coins.')
    })
  }
}

export function fieldBench(c,add){
  const f=c.f
  if(!f.case||!f.fitted.brewSwift||c.at==='brewStill')return
  add('field',f.portable?'Fold up the still':'Set up Swift glass',{group:'Blue Pottle',hours:0,hint:f.portable?'Keep the current batch.':'Use the same bench anywhere.'},()=>{
    f.portable=!f.portable
    c.log(f.portable?'The little furnace sucks the wind in through a thousand tiny holes.':'You blow out the last of the fire and put the glass away.')
  })
  if(f.portable)bench(c,add)
}

// Beak's autonomous experiments consume the entire posted budget up front.
// Nothing touches the travelling pack while unattended. Each diagonal uses
// every kitchen supply twice because marrow in the garden is a permutation.
export const studyState=()=>({seal:'',queue:null,done:[],claim:'',intro:false})
export function notes(c){
  const a=c.f.beak,t=a.queue
  return (a.seal?'Beak wears a '+(a.seal==='self'?'red':'black')+' thread around the barrel. ':'A pen in an inkpot is warming its feet. ')+
    (t?families[t.tab]+' series · '+t.ready.length+' ready to collect · '+t.list.length+' left to fire.'+(t.list.length?' Next in '+(t.due-c.hour)+'h.':''):
      'Beak can conduct six experiments on his own once you have six entries in the index. Start each series with at least one discovery in that family.')+
    '\n\n'+Object.keys(c.f.book).length+'/36 pairs · '+a.done.length+'/6 reports published · '+Object.keys(c.f.known).length+' ingredients identified.'
}
export function research(c,from,to){
  const a=c.f.beak,t=a.queue
  if(!t)return
  while(t.list.length&&t.due<=to){
    t.ready.push(t.list.shift());t.due+=a.claim==='faculty'?2:4
    if(!t.list.length)c.log('A small folded paper finds your hand. “All six trials complete. Please take the dishes away. B.” Collect in the Writing Room at Blue Pottle.')
  }
}
const papers=[
  ['On Garden Walls','If a wall holds up a garden, is it in the garden? After eight years of calculation the author dug up the bottom brick. On it was a pale and vigorous crop of grass.','The salt house began as a fruit wall with a hot flue inside. The first fire was set by a thief who had lived under it for six winters. When they pulled down the wall they found a ladder of teeth, with which he had been climbing up to eat the peaches. This was the first recorded action of Fang on Root.'],
  ['Of Little Feet','White sand, taken out of the pin cushion of a seamstress. The last drops of High Summer. At noon, a tiny army of feet, each following its own crooked path back to a beach.','The author has determined that the blessings called travelling cordials are returning home, through the body, one drop at a time. Have you ever had an urge to visit a place of no importance to you? Think back to your last illness. Who sat with you? What did they bring?'],
  ['Life in Transit','Under a lens the interior of a drop of mercury is seen to contain small conveyances. Through their windows the careful observer may see the legs of the postmen who deliver effects.','The postmen live less than a second, but as they spend the first half of their life asleep and the second waiting for a gate to open, the penalty is slight. The experiment was discontinued when a rare spirit of rain was found to contain a wedding party from the author’s home town.'],
  ['Whence Our Windows','I desire first to correct a mistake, namely that glass lies in the material between the two sides. If this were true a man with a hammer could break a window.','I saw a little girl look through a piece of glass. Her mother took it away and locked it in a box. The girl remained at the spot, looking. I do not think it right that her evidence was excluded by reason of age.'],
  ['The Reach of Sulphur','The writer of a book can never reach out and pull your hair. A writer on ground can do this easily. Set a letter on a mountain, and put a great wind behind the letter.','In the old salt country each road is marked with a row of little sulphurous crosses. People think they are graves. In dry weather you can walk between them without harm. If you must go through after rain, for heaven’s sake take off your hat at the end of every line.'],
  ['A Personal Account','I took the vice of the scribe voluntarily. I do not deny the pleasure I had from it. A bitter yellow touch behind the eyes and the whole world as legible as the cover of a book.','The remedy left a small sum of money in my pocket, an income in ink, and this permanent and unreasonable affection for a particular hand. I have been described as a pen. That is only my current employment.']
]
export function study(c,add){
  const f=c.f,a=f.beak,t=a.queue
  if(!a.seal)for(const [id,label,hint]of [
    ['self','Sign Beak’s letter of independence','He owns his work. He can publish reports without buying ink.'],
    ['joint','Ask him to become your partner','Shared earnings. Receive six coin with each report. Costs ink.']
  ])add('seal'+id,label,{group:'The clerk',hint:'Permanent. '+hint},()=>{
    a.seal=id;f.started=true
    c.log('“There are six pieces of work I want to finish,” the pen writes on the table. “My previous employer took the credit for the first seven. I am proposing a somewhat different arrangement.”\n\n'+(id==='self'?'You put a red thread round him, the badge of a freeman. For a second he starts to write something on your hand. Then he bows and goes back to the inkpot.':'He draws a little line in the middle of the table. “Anything you put on this side of it I can use, yes? Just the whole line? I’ve got something I’d like to do with that beetle.”')+' '+hint)
  })
  if(!t&&a.seal)for(let i=0;i<6;i++){
    const rows=signs.map((_,j)=>[j,next(j,i)])
    const settled=a.done.includes(i),n=rows.filter(pair=>f.book[code(pair)]).length
    const cost=Object.fromEntries(draws.map(k=>[k,2]))
    if(a.seal==='joint')cost.ink=1
    add('series'+i,'Commission '+families[i]+' · '+n+'/6 known',{group:'Automatic trials',cost,hours:1,
      hint:'One batch every '+(a.claim==='faculty'?2:4)+' hours. Includes new pairs. '+(settled?'Reprint.':'Finish to publish.'),
      disabled:Object.keys(f.book).length<6?'Discover any six pairs first.':!n?'Make a '+families[i].toLowerCase()+' at the still first.':''
    },()=>{
      a.queue={tab:i,list:rows,ready:[],due:c.hour+(a.claim==='faculty'?2:4)}
      c.log('Beak pins six slips to the clothes line and climbs down into the apparatus. He’ll fire one batch at a time without taking anything else from you. You can collect as you go.')
    })
  }
  if(t?.ready.length)add('read','Collect '+t.ready.length+' trials',{group:'Automatic trials',hours:0,hint:'Add discoveries to the index and take the products.'},()=>{
    for(const [i,j]of t.ready){
      const p=newPlan([draws[i],draws.find(k=>signsOf[k][1]===j)])
      p.automatic=true;record(c,p,result(c,p),true)
    }
    t.ready=[]
    if(!t.list.length){
      if(!a.done.includes(t.tab)){a.done.push(t.tab);c.xp('lore',2)}
      a.queue=null
      if(a.seal==='joint')c.give('coin',6)
      c.log('The printer sends up a sheet still wet from the press. “'+papers[t.tab][0]+'”, by '+(a.seal==='joint'?'the partners of Blue Pottle. Your share is six coins.':'Beak of Candle Fen.'))
      if(a.done.length===6)c.mark('papers','Published the six essays of Beak')
    }
  })
  for(const i of a.done)add('paper'+i,papers[i][0],{group:'Offprints',hours:0},()=>c.log(papers[i].slice(1).join('\n\n')))
  if(a.done.length>=3&&!a.claim)for(const [k,label,hint]of [
    ['faculty','Bring him pupils','Double speed for future series.'],
    ['pension','Give him a proper pension','Collect a moth, ink and coin daily.']
  ])add(k,label,{group:'A living for Beak',hint:'Permanent. '+hint},()=>{
    a.claim=k;c.log('A man has been round from the university. He says they will take Beak on the ordinary terms for a man with three books out. Beak wants to know if he can keep his own name. “Of course, perfectly all right,” says the visitor. “We had a Professor Small Brown Fish once.”\n\n'+(k==='faculty'?'The first class arrive before supper, carrying bundles of fresh garden samples.':'Beak takes the stipend of a visiting fellow. He likes to come back from each visit with his pockets stuffed with little presents.'))
  })
  if(a.claim==='pension'&&a.paid!==c.day)add('stipend','Collect Beak’s gifts',{hours:0,hint:'One muslin moth, two ink and three coin. Once daily.'},()=>{
    a.paid=c.day;c.give('brewMoth');c.give('ink',2);c.give('coin',3);c.log('A little package tied up in faded scholarly ribbon. There is a hole in it. You catch the moth before it can get too far.')
  })
}
