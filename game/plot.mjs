// Places plotYard (woods), plotKitchen, plotShell. Exports plotEgg, plotHoney,
// plotPepper, plotMilk, plotGlass, plotReed, plotPie, plotCordial, plotBrush.
// Milestones plot:first, plot:call, plot:stay, plot:roam, plot:fair, plot:book.
// Seeds are permanent entries in a private library. First two digits index
// contents and shell, third is habit. Crosses use a single point of exchange.
import {hostile,doorstep,deed,preCut,firstCut,duet,dining,roots,price,commit,table} from './plot/lease.mjs'
const flesh = ['honey', 'pepper', 'milk', 'night']
const rind = ['reed', 'glass', 'wax', 'silver']
const habit = ['button', 'melon', 'trumpet']
const filling = ['plotHoney','plotPepper','plotMilk','ink']
const casing = ['plotReed','plotGlass','oil','ore']
const lines = ['000','111','222']
const strain = s => [flesh[s[0]],rind[s[1]],habit[s[2]]].join(' ')
const alias=(f,s)=>f.title?.s===s?'“'+f.title.name+'” · '+strain(s):strain(s)
const time = (f,s) => [6,14,10][s[2]] - (f.wall ? 3 : 0)
const bedName = ['Gate','Pump','South','Gable','Hive']
const ready = (c,b) => b && b.at <= c.hour
const beds = f => f.beds.map((b,i)=>b ? bedName[i]+' · '+alias(f,b.s) : bedName[i])
const yieldOf = (s,fed=false) => [
  [filling[s[0]], (s[2]==='1'?3:1)+Number(fed)],
  [casing[s[1]], s[2]==='2'?2:1]
]
const produce = (c,s,fed) => yieldOf(s,fed).map(([k,n])=>n+' '+c.item(k).name).join(', ')

// Pollen paid to isolate one character in a cross. This works with pollen
// from anywhere, including a stock of mason bees on the farm margin.
const ingredient=(c,tag)=>c.tagged(tag).filter(k=>!c.item(k).slot&&!c.item(k).tags.includes('poison'))
  .sort((a,b)=>(c.item(a).value??9)-(c.item(b).value??9))[0]
function handwork(c,add,b,i){
  const f=c.f,group='Hand work'
  add('finish','Return to '+bedName[i],{group,hours:0},()=>{
    f.handwork=false;c.log('You fold the paper over the pollen to keep it dry.')
  })
  const mulch=ingredient(c,'moss')||ingredient(c,'leaf')
  if(!b.mulch&&mulch)add('mulch','Bank up with '+c.item(mulch).name,{group,cost:{[mulch]:1},
    hint:'Ripen '+(c.rank('wild')>=3?6:3)+' hours sooner. Stacks with litter.'},()=>{
    b.at-=c.rank('wild')>=3?6:3;b.mulch=true
    c.log('You tuck the leaves in between the running stems and hold a hand above the bed. Warm already.')
  })
  const resin=ingredient(c,'resin')
  if(!b.ratoon&&resin)add('seal','Keep a side shoot',{group,cost:{[resin]:1},hint:'Cut a second crop without sowing again. Craft 3 halves the regrowth time.'},()=>{
    b.ratoon=true
    c.log('You bind the lowest bud to a splint and dab the cut with a little sealant. Even the goats give it a wide berth.')
  })
  if(b.seed)return
  const dust=ingredient(c,'pollen')
  if(!dust){
    add('source','Isolate one trait',{group,disabled:'Gather pollen on the margin. Both parents must be ripe.'},()=>{})
    return
  }
  const fine=c.job==='hand'||c.rank('lore')+c.trait('focus')>=3
  for(const [pos,label] of ['filling','shell','shape'].entries()){
    const used=new Set()
    f.beds.forEach((v,j)=>{
      if(!v||i===j||!ready(c,v))return
      const child=b.s.slice(0,pos)+v.s[pos]+b.s.slice(pos+1)
      if(f.book.includes(child)||used.has(child))return
      used.add(child)
      add('isolate'+j+'x'+pos,bedName[j]+' → '+strain(child),{
        group:'Replace '+label,cost:{[dust]:1},hours:fine?0:2,
        hint:'Carry over only the '+label+'. '+(fine?'Save seed immediately.':'Cut this crop to save the seed.'),
        disabled:!ready(c,b)?'Wait until this vine is ripe.':undefined},()=>{
        b.seed=child;f.handwork=false
        if(fine)learn(c,child)
        c.xp('lore',2);c.mark('brush','Carried a single trait across the garden')
        c.log('The dry pollen keeps the lips apart. You touch the brush to the vein for '+label+' and watch a line of yellow climb the stem.')
      })
    })
  }
}

function learn(c,s) {
  const f=c.f
  if (f.book.includes(s)) return
  f.book.push(s)
  c.log('You press a leaf beside the seeds in the big book. New line · '+strain(s)+' ('+f.book.length+'/48).')
  if (f.book.length===48) {
    c.give('gem',4)
    c.mark('book','Grew every leaf in the book of Mallow End')
    c.log('When you shut the book the spine parts a little. Out drop four garnets and a printer’s receipt for five hundred copies.\n\n“Paid him the year we lost the wall,” says Maud. “Better go and see if he’s still there.” She turns back to the first page. There’s a space under her name, ruled in pencil, just long enough for yours.')
  }
}

function harvest(c,b,i,batch=false,cutAt=c.hour){
  const f=c.f
  for(const [k,n] of yieldOf(b.s,b.fed))c.give(k,n)
  if(!batch)c.log(['The buttons come off under a thumb like coins from a purse.','You crack the melon on a board and bale it out with a teacup.','You blow out the curled tip. A jay in Hartwood swears at you.'][b.s[2]]+' You put by '+produce(c,b.s,b.fed)+'.')
  if(b.seed) learn(c,b.seed)
  if(b.s==='012' && !f.horn) {
    f.horn=true
    c.log('You save the biggest horn whole. Somewhere beyond the west wall a spoon falls on a plate.')
  }
  if(c.past==='cell'&&!f.grown.includes(b.s)){
    c.give(filling[b.s[0]]); c.log('You sign for one less '+c.item(filling[b.s[0]]).name+' than you took. A trick best played once per variety.')
  }
  preCut(c,b,i,learn,cutAt)
  if(!f.grown.includes(b.s)) f.grown.push(b.s)
  f.beds[i]=null; f.focus=null
  if(b.ratoon){
    f.beds[i]={s:b.s,sown:cutAt,at:cutAt+Math.ceil(time(f,b.s)/(c.rank('craft')>=3?2:1))}
    c.log('A living bud under the cut. The second crop of '+strain(b.s)+' is already on its way.')
  }
  c.xp('wild',1)
  c.mark('first','Brought in a harvest at Mallow End')
}

// Pick the row as it stands now. A millwright's pump or an egg laid
// during the work can ripen a later bed without silently harvesting it.
function round(c,add){
  const f=c.f,ripe=f.beds.flatMap((b,i)=>ready(c,b)&&!b.hold?[i]:[])
  if(ripe.length<2)return
  const names=ripe.map(i=>bedName[i]).join(', ')
  const seed=ripe.filter(i=>!f.beds[i].ratoon)
  add('round','Harvest and replant '+ripe.length+' beds',{group:'Beds',hours:ripe.length+seed.length,
    hint:names+'. Save crosses, grow the parents again. Keep a donor out of the round at its bed.'},()=>{
    const before=[...filling,...casing].map(k=>[k,c.count(k)])
    const parents=seed.map(i=>f.beds[i].s)
    for(const [j,i] of ripe.entries())harvest(c,f.beds[i],i,true,c.hour+j)
    for(const [j,i] of seed.entries()){
      const s=parents[j],sown=c.hour+ripe.length+j
      f.beds[i]={s,sown,at:sown+time(f,s)}
    }
    const basket=before.filter(([k,n])=>c.count(k)>n).map(([k,n])=>(c.count(k)-n)+' '+c.item(k).name)
    c.log('Maud walks behind you turning each label over as the bed goes back into use. '+names+'. You put by '+basket.join(', ')+'.')
  })
}

function garden(c,add) {
  const f=c.f, names=beds(f), i=f.focus, b=f.beds[i]
  if(i===null) {
    f.beds.forEach((v,j)=>{
      const state = !v?'Sow':ready(c,v)?'Ripe':ripens(c,v)+'h'
      add('bed'+j,state+' · '+names[j]+(v?.hold?' · held':''),{group:'Beds', hours:0,
        hint:v ? produce(c,v.s,v.fed)+(v.seed?' · carries '+strain(v.seed):'') : 'Choose from the seed book.'},()=>{
        f.focus=j; f.page=0; f.handwork=false; f.index=null
        c.log('You kneel at the '+bedName[j]+' bed. '+(!v?'Fine brown tilth, still warm.':v.seed?'The flower wears a twist of yarn to name its father.':'Under the leaves, a smell of '+flesh[v.s[0]]+'.'))
      })
    })
    round(c,add)
    return
  }
  const group=bedName[i]+' bed'
  add('back','Leave this bed',{group,hours:0},()=>{
    f.focus=null
    c.log('You wipe your knees on the backs of your hands. A bad bargain.')
  })
  if(!b) {
    const show=f.index
    if(f.book.length>6||show){
      add('index',show?'All seed · clear filter':'Find a line',{group,hours:0,hint:'Look by filling, shell, or unharvested lines.'},()=>{
        f.index=show?null:'menu'; f.page=0; c.log('Each pocket has three little tabs.')
      })
      if(show==='menu'){
        const button=(key,name,list,cat)=>add('tab'+key,name+' · '+list.length,{group:cat,hours:0,disabled:list.length?undefined:'No matches.'},()=>{
          f.index=key;f.page=0;c.log('You fold back the tab for '+name+'.')
        })
        button('new','Yet to harvest',f.book.filter(s=>!f.grown.includes(s)),'Harvest')
        for(const [i,types] of [flesh,rind].entries())types.forEach((t,j)=>button(''+i+j,t,f.book.filter(s=>Number(s[i])===j),i?'Shell':'Filling'))
        return
      }
    }
    const list=show==='new'?f.book.filter(s=>!f.grown.includes(s)):show?f.book.filter(s=>s[show[0]]===show[1]):f.book
    const start=f.page*6
    const sow=(s,at)=>{
      f.beds[i]={s,at}; f.focus=null
      c.log('The '+bedName[i]+' bed is sown to '+alias(f,s)+'.')
    }
    if(!show&&f.volunteers?.length){
      const s=f.volunteers.at(-1)
      add('lift','Transplant '+alias(f,s),{group,hours:0,hint:'Ripe now. '+f.volunteers.length+' stored, newest first.'},()=>{
        f.volunteers.pop();sow(s,c.hour)
      })
    }
    if(!show&&f.title&&!list.slice(start,start+6).includes(f.title.s)){
      const s=f.title.s
      add('prize','Plant '+alias(f,s),{group,hint:time(f,s)+'h · '+produce(c,s)},()=>sow(s,c.hour+time(f,s)))
    }
    list.slice(start,start+6).forEach(s=>{
      add('sow'+s,'Plant '+alias(f,s),{group,hint:time(f,s)+'h · '+produce(c,s)+(f.grown.includes(s)?'':' · first crop')},()=>sow(s,c.hour+time(f,s)))
    })
    if(list.length>6) add('next','Turn page · '+(f.page+1)+'/'+Math.ceil(list.length/6),{group,hours:0},()=>{
      f.page=(f.page+1)%Math.ceil(list.length/6)
      c.log('A slip of mulberry paper keeps the seeds in their pockets.')
    })
    return
  }
  if(!lines.includes(b.s)&&f.title?.s!==b.s)add('name','Name your house variety',{group,hours:0,input:{label:'Name for '+strain(b.s),initial:'The Buck',limit:24},
    hint:'Pin this seed to every empty bed. Replaces the old favourite.'},answer=>{
      f.title={s:b.s,name:answer||'The Buck'}
      c.log('The label on the gate reads '+alias(f,b.s)+'.')
    })
  if(f.handwork)return handwork(c,add,b,i)
  add('hand','Tend by hand',{group,hours:0,hint:'Use pollen to carry just one trait from another ripe vine. Use leaf mulch or seal a shoot with resin.'},()=>{
    f.handwork=true;c.log('Maud unfolds a length of clean linen on the path. “It’s the separate veins you want. Just inside the lip.”')
  })
  if(b.hold||f.beds.filter(Boolean).length>1)add('hold',b.hold?'Include in the harvest round':'Keep out of the harvest round',{group,hours:0,
    hint:'Protect a pollen donor when replanting several ripe beds. You can still pick it by hand.'},()=>{
    b.hold=!b.hold
    c.log(b.hold?'You tie a strip of red rag round the stake. Leave this one standing.':'You untie the rag and put it back in your pocket.')
  })
  const manure=!f.litter&&ingredient(c,'fertilizer')
  if(!b.fed) add('feed',manure?'Dig in '+c.item(manure).name:'Dig in poultry litter',{group,cost:manure?{[manure]:1}:{},disabled:!manure&&!f.litter?'Feed a hen in the kitchen or bring muck from Cross Sticks.':undefined,
    hint:'Four hours earlier and one extra measure of filling, even on a ripe vine.'},()=>{
    if(!manure)f.litter--
    b.at-=4; b.fed=true
    c.log('The vine roots into the mulch with a dozen small, distinct sighs.')
  })
  const wait=ripens(c,b)
  if(wait)add('waitCrop','Tend until ripe',{group,hours:wait,hint:'Time passes everywhere. Leave the crop standing.'},()=>{
    c.log('You work down the row, pinching off the blind tips. The stem at '+bedName[i]+' gives a little at last.')
  })
  add('cut','Harvest '+alias(f,b.s),{group,disabled:wait?'Ripe in '+wait+'h.':undefined,
    hint:produce(c,b.s,b.fed)+(b.seed?' · save '+strain(b.seed):' · unpollinated')+' '+(firstCut[c.past]||'')},()=>{
    harvest(c,b,i)
  })
  if(b.seed) return
  f.beds.forEach((v,j)=>{
    if(!v || j===i) return
    for(const cut of (b.s[1]===v.s[1]?[1]:[1,2])){
      const child=b.s.slice(0,cut)+v.s.slice(cut)
      if(f.book.includes(child)) continue
      add('cross'+j+'x'+cut,bedName[j]+' '+(cut===1?'outer':'inner')+' → '+strain(child),{
        group:'Pollen · new lines',hint:(cut===1?'Keep filling':'Keep filling and shell')+'. Donor stays intact. Save seed at harvest.',
        disabled:!ready(c,b)||!ready(c,v)?'Both vines must be ripe.':undefined
      },()=>{
        b.seed=child
        duet(c,b,v,cut,learn)
        c.xp('lore',1)
        c.log('You dab pollen from '+bedName[j]+' on the '+(cut===1?'outer':'inner')+' lip. The tiny replica inside the flower is already taking the shape of a '+habit[child[2]]+'.')
      })
    }
  })
}

// Each hen lays at most two eggs in her own nest. A marked egg inherits
// her current diet. Plumage and foraging behaviour are fixed at hatching.
const breeds = {
  buff:['Buff',8,'Lays every 8h.'],
  coal:['Coal',12,'Scratches an hour off every growing bed per egg.'],
  silk:['Silk',14,'Sheds enough down for cloth with every egg.'],
  spoon:['Spoonbill',10,'Digs up a herb with every egg.'],
  star:['Starling',16,'Brings home a coin and a pinch of salt per egg.']
}
const diets = [['plotHoney','silk'],['plotPepper','coal'],['plotMilk','spoon'],['ink','star'],['bread','buff']]
const hen = (kind,now)=>({kind,at:now+breeds[kind][1],eggs:0})
const henNames = ['Pip','Pin','Penny','Pancake']
const henName = (h,i)=>henNames[i]+' · '+breeds[h.kind][0]
const slots = f => f.loft ? 4 : 2
// Emptying any part of a full nest starts a fresh laying interval.
// A partly filled nest keeps its clock, including any scattered grain.
function takeEggs(c,h,n){
  if(n&&h.eggs===2)h.at=c.hour+breeds[h.kind][1]
  h.eggs-=n
}
function flock(c,add) {
  const f=c.f, i=f.hen, h=f.hens[i], group='Henhouse'
  if(i===null) {
    f.hens.forEach((v,j)=>{
      if(!v) return
      add('hen'+j,henName(v,j)+' · '+v.eggs+'/2 eggs'+(v.mark?' · '+breeds[v.mark][0]+' to set':''),{group,hours:0,
        hint:breeds[v.kind][2]+(v.eggs<2?' Next in '+(v.at-c.hour)+'h.':' Nest full.')},()=>{
        f.hen=j
        c.log(henName(v,j)+' sits on your boot. '+breeds[v.kind][2])
      })
    })
    const total=f.hens.reduce((n,v)=>n+(v?.eggs||0),0)
    const marked=f.hens.filter(v=>v?.mark).length
    function gather(keep){
      for(const v of f.hens)if(v){
        takeEggs(c,v,v.eggs-(keep&&v.mark?1:0))
        if(!keep)v.mark=null
      }
      const n=total-(keep?marked:0)
      c.give('plotEgg',n)
      c.log('You count '+n+' warm egg'+(n===1?'':'s')+' into the straw. '+(keep?'The coloured shells stay warm under the hens.':'The hens count too.'))
    }
    if(marked&&total>marked)add('unmarked','Gather only unmarked eggs · '+(total-marked),{group,hint:'Leave the marked eggs to hatch later.'},()=>gather(true))
    if(total)add('gather','Gather all the eggs',{group,hint:total+' egg'+(total===1?'':'s')+'. Marked eggs lose their colours in the basket.'},()=>gather(false))
    return
  }
  add('leavehen','Close the run',{group,hours:0},()=>{f.hen=null; c.log('The latch needs a half twist to outwit '+henNames[i]+'.')})
  const plain=h.eggs-Number(!!h.mark)
  if(plain)add('nest','Gather from this nest · '+plain,{group,hint:h.mark?'Leave the marked egg under her.':'Leave the other nests alone.'},()=>{
    takeEggs(c,h,plain)
    c.give('plotEgg',plain)
    c.log(h.mark?'You take the cool one from the edge. She pulls the coloured egg in under her with one long toe.':'She leans round to see what you’re doing with her breakfast.')
  })
  const grain=ingredient(c,'grain')
  if(h.diet&&h.eggs<2)add('waitEgg','Wait for the '+breeds[h.diet][0]+' egg',{group,scheduled:true,hours:h.at-c.hour,
    hint:'Time passes everywhere. Leave the egg in the nest.'},()=>c.log('You wait outside the run until the first proud shout of the new laying.'))
  if(grain&&!h.ration&&h.eggs<2)add('grain','Scatter '+c.item(grain).name,{group:'Feed bin',cost:{[grain]:1},
    hint:'Bring the next egg forward by four hours without changing breed. Gain litter. Heart 3 brings it forward eight hours.'},()=>{
    h.at=Math.max(c.hour+1,h.at-(c.rank('heart')>=3?8:4));h.ration=true;f.litter++
    c.log('She pecks every grain from your palm, then has a go at your freckles.')
  })
  if(h.mark) {
    const kind=h.mark
    const full=f.hens.filter(Boolean).length>=slots(f)
    add('brood','Set a '+breeds[kind][0]+' egg',{group,hours:12,
      hint:breeds[kind][2]+' Brood for 12h.',
      disabled:full?'Make room in the henhouse first.':undefined},()=>{
      takeEggs(c,h,1); h.mark=null
      let j=f.hens.indexOf(null)
      if(j<0) j=f.hens.length
      f.hens[j]=hen(kind,c.hour+12)
      f.hen=null
      c.xp('wild',2)
      c.log('Hour eleven. A tiny nail scratches at the inside of the egg. Hour twelve. '+henName(f.hens[j],j)+' is standing on the cat.')
    })
    if(full&&kind!==h.kind)add('succeed','Hatch a '+breeds[kind][0]+' and rehome the mother',{group,hours:12,
      hint:'The chick takes her place. '+breeds[kind][2]+' The ferryman pays 4 coin for '+henName(h,i)+' and takes any spare egg.'},()=>{
      f.hens[i]=hen(kind,c.hour+12)
      f.hen=null
      c.give('coin',4)
      c.xp('wild',2)
      c.log('The ferryman waits out the twelve hours with a handkerchief laid over his knee. At the first tapping he uncovers four pennies. “I like a hen with a reference.” He tucks the mother into his jacket. The chick inherits the name on the door. '+henName(f.hens[i],i)+'.')
    })
  } else if(!h.diet) {
    for(const [item,kind] of diets) add('diet'+kind,'Feed '+c.item(item).name,{group,cost:{[item]:1},
      hint:'Gain litter. Next egg hatches a '+breeds[kind][0]+'. '+breeds[kind][2],
      disabled:h.eggs===2?'Gather eggs first.':undefined},()=>{
      h.diet=kind; f.litter++
      c.log('You muck out while the hen eats. A fleck of '+breeds[kind][0]+' colour comes up in her comb.')
    })
  }
  if(f.hens.filter(Boolean).length>1) add('sellhen','Rehome '+henName(h,i),{group,
    hint:'The ferryman pays 4 coin. Eggs go with her.'},()=>{
    f.hens[i]=null; f.hen=null; c.give('coin',4)
    c.log('She leaves on the handlebars of a barrow, very upright, watching for the river.')
  })
}
// At most eight eggs can be laid between player actions. The garden
// forecast and actual scratches use the same ordered events, even if
// two hens lay in the same hour or a shoot takes root mid-round.
function laying(f,to){
  const events=[]
  f.hens.forEach((v,i)=>{
    if(!v)return
    for(let n=v.eggs,at=v.at;n<2&&at<=to;n++,at+=breeds[v.kind][1])events.push({v,i,at})
  })
  return events.sort((a,b)=>a.at-b.at)
}
function scratch(b,at){
  if(b&&(!b.sown||b.sown<=at)&&b.at>at)b.at--
}
function ripens(c,b){
  if(ready(c,b))return 0
  const plant={...b}
  for(const {v,at} of laying(c.f,b.at))if(v.kind==='coal')scratch(plant,at)
  return plant.at-c.hour
}
function poultryTick(c,from,to) {
  const f=c.f
  if(!f.claim) return
  for(const {v,i,at} of laying(f,to)){
    v.eggs++; v.ration=false
    if(v.diet) {v.mark=v.diet; v.diet=null}
    if(v.kind==='coal') {
      for(const b of f.beds)scratch(b,at)
    } else if(v.kind==='silk') c.give('cloth')
    else if(v.kind==='spoon') c.give('herb')
    else if(v.kind==='star') {c.give('coin');c.give('salt')}
    if(c.at==='plotKitchen' && v.kind!=='buff') c.log(henName(v,i)+' lays. '+breeds[v.kind][2])
    v.at+=breeds[v.kind][1]
  }
}

const recipes = [
  ['pie','Bake two raised pies',{plotEgg:2,plotMilk:1,plotPepper:1},{plotPie:2},'You pinch a ridge of little ears along each crust. The pepper makes them blush.'],
  ['cordial','Bottle honey cordial',{plotHoney:2,plotGlass:1,herb:1},{plotCordial:1},'The bottle is still growing. Each hour it fits your hand a little better.'],
  ['loaf','Griddle three flatbreads',{plotEgg:1,plotMilk:1},{bread:3},'The pan has been hot since you came in. A puff, a brown blister, a slap of butter.'],
  ['twine','Twist reed rope',{plotReed:2},{rope:1},'The plies close up on one another like the toes of a sleeping bird.'],
  ['pane','Sell four window lights',{plotGlass:4},{coin:9},'The school will have four new windows. The children will see out in green and gold.'],
  ['pack','Pack a boat lunch',{plotEgg:2,plotHoney:1,bread:1},{coin:7},'The ferryman leaves the money in the fork of the pear tree. Never a crumb comes back.']
]
const builds=[
  ['loft','Build a roost over the door',{wood:2,plotReed:2},'Room for four hens.','You move the good boots away from the door.'],
  ['wall','Glaze the south wall',{plotGlass:3,wood:2},'Future crops ripen 3h sooner.','There are bubbles in every pane. Through each you can see a different little sun.'],
  ['more','Terrace the bank',{rope:1,wood:2,plotReed:1},'Two more beds.','Two more steps down the bank. You find a dozen left shoes laid end to end beneath the turf.']
]
// Only hearth recipes accept other farms' produce. Eggs for brooding
// and fruit for the fair still have to come from Mallow End.
const substitutes={
  plotEgg:['ranchEgg'],plotMilk:['ranchMilk'],
  plotHoney:['floraHoney','floraCloverHoney','floraRoseHoney','floraFruitHoney','floraForestHoney']
}
function pantry(c,recipe){
  const cost={...recipe}
  for(const [key,n] of Object.entries(recipe)){
    let short=n-c.count(key)
    if(short<=0)continue
    for(const k of substitutes[key]||[]){
      const used=Math.min(short,c.count(k))
      if(!used)continue
      cost[k]=used;cost[key]-=used;short-=used
      if(!cost[key])delete cost[key]
      if(!short)break
    }
  }
  return cost
}
function kitchen(c,add) {
  const f=c.f
  flock(c,add)
  if(f.hen!==null) return
  const feather=ingredient(c,'feather')
  if(feather&&!c.has('plotBrush'))add('brush','Bind a pollinating brush',{group:'Carpentry',cost:{[feather]:1,plotReed:1},hint:'Equip for +2 focus, +1 lore.'},()=>{
    c.give('plotBrush');c.xp('craft')
    c.log('The long barbs spread inside the split reed. You trim them until only one can reach beyond its tip.')
  })
  for(const [id,label,cost,out,msg] of recipes) add(id,label,{group:'Hearth',cost:pantry(c,cost),
    hint:Object.entries(out).map(([k,n])=>n+' '+c.item(k).name+' · '+c.item(k).desc).join(' ')},()=>{
    for(const [k,n] of Object.entries(out)) c.give(k,n)
    c.log(msg); c.xp('craft',1)
  })
  for(const [key,label,cost,hint,msg] of builds) if(!f[key]) add(key,label,{group:'Carpentry',cost,hours:3,hint},()=>{
    f[key]=true
    if(key==='more') f.beds.push(null,null)
    c.log(msg+' '+hint); c.xp('craft',2)
  })
}

function neighbours(c,add) {
  const f=c.f, group='The other half'
  if(!f.claim) {
    add('claim','Take the tenancy from Maud',{hint:'A free home, three seed lines and a laying hen.'},()=>{
      f.claim=true; f.hens.push(hen('buff',c.hour))
      deed(c)
    })
    return
  }
  if(!f.called) {
    add('mail','Read Otter’s letter',{group,hours:0},()=>{
      c.log('Dear Mam,\n\nSaturday likes the sound of her own voice, same as you. Honey for the sweetness, glass for the ring, trumpet to carry. Dust a ripe honey button with glass melon pollen on the OUTER lip. Save the seed at harvest. Plant that honey glass melon. When ripe, dust it with wax trumpet pollen on the INNER lip. Harvest again, sow the new line and pick your horn.\n\nI am grown another inch. I cook for thirty now. Please tell me if Jess still bites.\n\nYour loving Otter')
    })
    add('call','Blow the dinner horn',{group,disabled:!f.horn?'Harvest a honey glass trumpet.':undefined},()=>{
      f.called=true
      c.mark('call','Called the long half of Mallow End home')
      c.log('The note goes on after you put the horn down. A wet road unrolls between the beans. A snail the size of a chapel sails up it with half a house fitted round her spire.\n\nMaud is here in her waders. A big lad in an apron jumps the ditch. “Look out,” she calls, “Jess still bites.” Then she has him.')
    })
  } else add('board','Step into the long half',{group},()=>{
    c.move('plotShell')
    c.log('You cross a shifting inch of floorboards. A bell rings for the second sitting.')
  })
  const black=hostile(c),needed=black?6:c.past==='cell'?8:c.fame>=8?10:12
  if(f.grown.length>=3 && !f.fair) add('fair',black?'Show the book in the slaughter yard':'Show the farm book at the fair',{group,
    disabled:f.grown.length<needed?'Harvest '+needed+' distinct lines. You have '+f.grown.length+'.':undefined,
    hint:black?'The fair is closed to you. A butcher buys glass in bulk.':'Win a pair of gems and a permanent stall.'},()=>{
    f.fair=true;c.xp('heart',3)
    if(black){
      c.give('iron',4);c.mark('fair','Put Houndfell glass in every gutting shed')
      c.log('The drover on the gate thumbs through your book. “Fine work,” he says. “I was up on Houndfell too.” He puts the bar down.\n\nYou get a better reception behind the slaughter yard. A man in a damp apron runs a thumb along a sliver of gourd glass. A bead of blood comes up. “How many of these can you do?” He gives you four good pieces of iron.')
      return
    }
    c.give('gem',2);c.mark('fair','Won the Hartwood bench for living produce')
    c.log((c.past==='cell'?'You take the liberty of listing a few varieties under their foreign names as well. ':'')+(f.title?'The class for '+f.title.name+' has only one entrant. ':'')+'The judge bites a window pane. It cracks clean and tastes faintly of fruit. “Well,” she says, signing your stall papers, “it certainly is a vegetable.”')
  })
  const takings=10+Math.min(5,Math.floor((c.rank('heart')+c.trait('speech'))/2))+(c.job==='barter'?4:0)
  if(f.fair&&black)add('knives','Deliver skinning blades',{group,cost:{plotGlass:3},hint:'13 coin and a hide.'},()=>{
    c.give('coin',13);c.give('floraHide')
    c.log('You bring them glass sharp enough to skin a calf in one motion. They pay you round the back.')
  })
  else if(f.fair)add('stall','Sell a tasting flight',{group,cost:{plotHoney:1,plotPepper:1,plotMilk:1},hint:takings+' coin.'},()=>{
    c.give('coin',takings)
    c.log('They go down the row of spoons from sweet to hot to cool. A little boy goes through twice in a different hat.')
  })
}

function shell(c,add) {
  const f=c.f
  add('return','Cross back to the garden',{},()=>{
    c.move('plotYard'); c.log('Jess the goose gives you the benefit of the doubt.')
  })
  if(!f.talk) {
    add('talk','Peel roots with Otter',{},()=>{
      f.talk=true; learn(c,'331'); c.xp('heart',2)
      roots(c)
    })
  } else if(!f.end) {
    add('stay','Root the house in Hartwood',{cost:{plotReed:2,ink:1},hours:5,
      hint:'Permanent. Consume the burial ground. Open a seed exchange. '+price(c,'stay')},()=>commit(c,'stay'))
    add('roam','Fit a new stop bell',{cost:{plotGlass:2,rope:1},hours:5,
      hint:'Permanent. Eat into the road. Travel both ways to Orr Ferry. '+price(c,'roam')},()=>commit(c,'roam'))
  } else if(f.end==='stay'){
    const packet=Array.from({length:48},(_,n)=>''+Math.floor(n/12)+Math.floor(n/3)%4+n%3).find(s=>!f.book.includes(s))
    if(packet) add('trade','Exchange for '+strain(packet),{cost:{plotEgg:2,ink:1},hours:4},()=>{
      learn(c,packet)
      c.log('The lock keeper tucks a few seeds into a letter. His children have discovered how to grow gourds in the toes of their boots.')
    })
    table(c,add)
  } else {
    add('ride','Ride Saturday to Orr Ferry',{hours:1},()=>{
      c.move('quay'); c.log('The salt cellar slides west across the table. You are at the river before it falls.')
    })
    table(c,add)
  }
}

const start=['go:green','go:woods','go:plotYard','plot:claim']
const plant=(i,s)=>['plot:bed'+i,'plot:sow'+s]
const mature=['rest','rest']
const longHalf=[start,plant(0,'000'),plant(1,'111'),plant(2,'222'),mature,
  'plot:bed0','plot:cross1x1','plot:cut',plant(0,'011'),mature,
  'plot:bed0','plot:cross2x2','plot:cut',plant(0,'012'),mature,
  'plot:bed0','plot:cut','plot:call','plot:board','plot:talk']

export default {
  id:'plot', title:'Mallow End',
  needs:['flora','path','ranch'],
  guide:{at:'woods',text:'Take the free tenancy at Mallow End to breed gourds and hens and help Maud find the missing half of her house.'},
  places:{
    plotYard:{name:'Mallow End',links:['woods','plotKitchen'],
      desc:c=>doorstep(c)+' '+(c.f.called?'A great striped shell rises beyond the pear tree.':'The west wall is missing. Half a blue plate stands on half a dresser.')},
    plotKitchen:{name:'The short kitchen',links:[],
      desc:'A truckle bed beneath the stairs. A rack of copper pans above a banked fire. The hens have their own private way in through the back of the clock.'},
    plotShell:{name:'Saturday’s dining room',links:[],
      desc:dining}
  },
  items:{
    plotEgg:{name:'Farm egg',tags:'food egg',value:2,desc:'For pies, bread and boat lunches at Mallow End.'},
    plotHoney:{name:'Gourd honey',tags:'food honey sugar',value:3,desc:'For cordial, lunches and Silk chicks.'},
    plotPepper:{name:'Fire pepper',tags:'food spice vegetable',value:3,desc:'For pies and Coal chicks.'},
    plotMilk:{name:'Vine milk',tags:'food milk',value:3,desc:'For pies, bread and Spoonbill chicks.'},
    plotReed:{name:'Reed husk',tags:'reed fiber',value:2,desc:'Twist into rope or build with it at Mallow End.'},
    plotGlass:{name:'Gourd glass',tags:'glass',value:3,desc:'For windows and cordial at Mallow End.'},
    plotPie:{name:'Raised pie',tags:'food meal',value:6,desc:'Eat anywhere for 10 health. Good on the road.'},
    plotBrush:{name:'Pollinating brush',tags:'tool feather',slot:'tool',traits:{focus:2,lore:1},value:6,desc:'A single long barb for choosing a vein inside a flower.'},
    plotCordial:{name:'Honey cordial',tags:'drink medicine',value:10,desc:'Full healing anywhere, without losing an hour.'}
  },
  init:()=>({book:[...lines],grown:[],beds:[null,null,null],hens:[],hen:null,focus:null,litter:0}),
  tick:poultryTick,
  scene(c) {
    const f=c.f
    if((c.at==='plotKitchen'||c.at==='plotYard')&&!f.claim) return 'Maud Buck is looking for a tenant. She asks only that you keep an ear open for her boy.'
    if(c.at==='plotYard') {
      const b=f.beds[f.focus]
      return (b?alias(f,b.s)+' · '+(ready(c,b)?'ripe':ripens(c,b)+'h to ripen')+(b.seed?' · seed set for '+strain(b.seed):'. Cross two ripe vines to save a new line.')+'\n\n':'')+
        f.book.length+'/48 seed lines · '+f.grown.length+' harvested varieties · '+f.litter+' litter. Seeds last forever. Ripe gourds keep on the vine.'
    }
    if(c.at==='plotKitchen'){
      const h=f.hens[f.hen]
      return h?henName(h,f.hen)+' · '+h.eggs+'/2 eggs. '+(h.mark?'A '+breeds[h.mark][0]+' egg is ready to set.':h.diet?'A '+breeds[h.diet][0]+' egg in '+(h.at-c.hour)+'h.':h.eggs===2?'Gather eggs to start her laying again.':'Next egg in '+(h.at-c.hour)+'h. Feed her to choose the next chick.'):
        f.hens.filter(Boolean).length+'/'+slots(f)+' hens. A full nest stops laying. Feed a hen before she lays to hatch a new breed.'
    }
  },
  journal(c) {
    const f=c.f
    if(!f.claim) return
    return (!f.called?(f.horn?'Blow the horn at Mallow End.':'Grow a honey glass trumpet at Mallow End off Hartwood. Read Otter’s letter in the yard.'):
      !f.end?'Meet Otter in the long half of Mallow End.':f.end==='stay'?'Saturday is rooted. Trade seed in the dining room.':'Ride Saturday between Mallow End and Orr Ferry.')+
      ' '+f.beds.filter(b=>ready(c,b)).length+' ripe beds, '+f.hens.reduce((n,v)=>n+(v?.eggs||0),0)+' eggs.'
  },
  actions(c,add) {
    const f=c.f
    if(c.hp<c.maxHp) {
      if(c.has('plotPie')) add('eat','Eat a raised pie',{cost:{plotPie:1},group:'Essentials',hint:'Recover 10 health.'},()=>{
        c.heal(10); c.log('The pepper brings the blood back into your cheeks.')
      })
      if(c.has('plotCordial')) add('drink','Drink honey cordial',{hours:0,cost:{plotCordial:1},group:'Essentials',hint:'Full healing.'},()=>{
        c.heal(c.maxHp); c.log('A hundred little suns burst against the roof of your mouth.')
      })
    }
    if(c.at==='plotYard') {
      if(f.claim) garden(c,add)
      if(f.focus===null) neighbours(c,add)
    }
    if(c.at==='plotKitchen') f.claim?kitchen(c,add):neighbours(c,add)
    if(c.at==='plotShell') shell(c,add)
    if(c.at==='quay'&&f.end==='roam') add('hail','Ring for Saturday',{},()=>{
      c.move('plotShell'); c.log('The snail lowers a horn and lets you walk up it.')
    })
  },
  tests:[
    {name:'A full loft can change one breed and keep the other nest',steps:[start,plant(0,'000'),plant(1,'111'),mature,
      'plot:bed0','plot:cut','plot:bed1','plot:cut','go:plotKitchen','plot:hen0','plot:nest','plot:dietsilk','plot:waitEgg','plot:brood',
      mature,'plot:hen0','plot:nest','plot:dietcoal',mature,'plot:nest','plot:succeed'],
      check:c=>c.f.hens[0].kind==='coal'&&c.f.hens[0].eggs===0&&c.f.hens[0].at===c.hour+12&&
        c.f.hens[1].kind==='silk'&&c.f.hens[1].eggs===2&&c.count('plotEgg')===5&&c.has('cloth',2)},
    {name:'A measure each of rose and gourd honey',steps:['go:green','go:market','buy:herb','go:green','flora:look','flora:stock',
      'flora:rearbee','flora:runblooms','rest','rest','flora:lift','go:woods','go:plotYard','plot:claim',plant(0,'111'),plant(1,'000'),
      'plot:bed0','plot:waitCrop','plot:cut','plot:bed1','plot:cut','go:plotKitchen','plot:cordial'],
      check:c=>c.has('plotCordial')&&!c.has('plotHoney')&&!c.has('floraRoseHoney')},
    {name:'The Coal hen brings in the melon early',steps:[start,plant(0,'111'),'plot:bed0','plot:waitCrop','plot:cut','go:plotKitchen',
      'plot:gather','plot:hen0','plot:dietcoal','plot:waitEgg','plot:brood','go:plotYard',plant(0,'111'),'plot:bed0','plot:waitCrop'],
      check:c=>c.f.hens[1].eggs===1&&c.f.beds[0].at===c.hour},
    {name:'An egg from each farm',steps:['go:green','go:market','go:pass','go:ranchYard','ranch:buyred','ranch:back','ranch:pagestock','ranch:buysnow',
      'ranch:back','ranch:pagefields','ranch:watch1','ranch:sleep','ranch:back','ranch:pageherd','ranch:gatherall','go:pass','go:market',start,
      plant(0,'111'),'go:plotKitchen','rest','plot:gather','go:plotYard','plot:bed0','plot:waitCrop','plot:cut','go:plotKitchen','plot:pie'],
      check:c=>c.count('plotPie')===2&&!c.has('plotEgg')&&!c.has('ranchEgg')&&c.count('ranchMilk')===1},
    {name:'The third cut starts two hours into the round',steps:['go:green','go:woods','flora:look','flora:pickPitch','go:plotYard','plot:claim',
      plant(0,'111'),plant(1,'111'),plant(2,'111'),'plot:bed2','plot:hand','plot:seal','plot:finish','plot:back',mature,'plot:round'],
      check:c=>c.f.beds[2].at===c.hour+11&&c.f.beds[2].sown===c.hour-3},
    {name:'Keep the donor through two harvests',steps:[start,plant(0,'000'),plant(1,'111'),plant(2,'222'),mature,
      'plot:bed0','plot:cross1x1','plot:back','plot:bed1','plot:hold','plot:back','plot:round',mature,'plot:round'],
      check:c=>c.f.book.includes('011')&&c.f.beds[0].s==='000'&&c.f.beds[1].hold&&c.f.beds[1].at<c.hour&&
        !c.has('plotPepper')&&c.count('plotHoney')===2&&c.count('oil')===4&&c.f.grown.length===2},
    {name:'A cart from Cross Sticks',steps:['go:green','go:market','go:pass','go:ranchYard','ranch:buyred','ranch:back',
      'ranch:pagefields','ranch:watch1','ranch:sleep','ranch:muck','go:pass','go:market',start,plant(0,'000'),
      'plot:bed0','plot:feed','plot:cut'],check:c=>c.count('plotHoney')===2&&!c.has('ranchDung')&&c.f.litter===0},
    {name:'Leave the marked egg warm',steps:[start,plant(0,'000'),'rest','plot:bed0','plot:cut','go:plotKitchen',
      'plot:hen0','plot:dietsilk','rest','plot:leavehen','plot:unmarked','plot:hen0','plot:brood'],
      check:c=>c.f.hens[1].kind==='silk'&&c.count('plotEgg')===1},
    {name:'The other note',steps:['path:past','path:pastcourt',start,plant(0,'000'),plant(1,'111'),mature,'plot:bed0','plot:cross1x1','plot:cut'],
      check:c=>c.f.book.includes('100')&&c.f.book.includes('011')&&c.has('floraPollen')},
    {name:'Volunteer roots',steps:['path:past','path:pastfield',start,plant(0,'000'),'rest','plot:bed0','plot:cut','plot:bed1','plot:lift','plot:bed1','plot:cut'],
      check:c=>c.f.volunteers.length===0&&c.has('plotHoney',2)&&c.f.litter===4},
    {name:'The hollow chair',steps:['path:past','path:pastcell',longHalf,'plot:return',plant(0,'000'),'rest','plot:bed0','plot:cut','go:plotKitchen','plot:twine','go:plotYard','plot:board','plot:roam'],
      check:c=>c.f.deal==='contraband'},
    {name:'Tabs and labels',steps:['path:past','path:pastchart',longHalf,'plot:return','plot:bed0','plot:index','plot:tabnew','plot:sow001','plot:bed0',{id:'plot:name',answer:'Dry Feet'}],
      check:c=>c.f.title.name==='Dry Feet'&&c.f.beds[0].s==='001'},
    {name:'One trait at a time',steps:[start,'flora:look','flora:pickPollen','flora:groups','flora:groupanimal','flora:pickFeather','flora:close',
      plant(0,'000'),plant(1,'111'),plant(2,'000'),mature,'plot:bed2','plot:cut','go:plotKitchen','plot:brush','wear:plotBrush',
      'go:plotYard','plot:bed0','plot:hand','plot:isolate1x0'],check:c=>c.f.book.includes('100')&&c.done('plot:brush')},
    {name:'The lock boat',steps:[longHalf,'plot:return','plot:bed1','plot:cut',plant(1,'331'),mature,
      'plot:bed1','plot:cut',plant(1,'000'),'rest','plot:bed1','plot:cut','plot:board','plot:stay'],
      check:c=>c.done('plot:stay')&&c.has('ore')},
    {name:'Last stop',steps:[longHalf,'plot:return',plant(0,'000'),'rest','plot:bed0','plot:cut','go:plotKitchen','plot:twine','go:plotYard','plot:board','plot:roam','plot:ride','plot:hail'],
      check:c=>c.done('plot:roam')&&c.at==='plotShell'},
    {name:'Supper and glazing',steps:['go:green','go:market','buy:wood','buy:wood','go:green','go:woods','go:plotYard','plot:claim',
      plant(0,'111'),plant(1,'222'),plant(2,'111'),mature,'plot:bed0','plot:cut','plot:bed1','plot:cut','plot:bed2','plot:cut',
      plant(0,'111'),'go:plotKitchen','plot:gather','plot:pie',mature,'go:plotYard','plot:bed0','plot:cut','go:plotKitchen','plot:wall'],
      check:c=>c.has('plotPie',2)&&c.f.wall},
    {name:'Silk brood',steps:[start,plant(0,'000'),'rest','plot:bed0','plot:cut','go:plotKitchen','plot:hen0','plot:dietsilk','rest','plot:brood',mature,'plot:gather'],
      check:c=>c.f.hens[1].kind==='silk'&&c.has('cloth')&&c.has('plotEgg',3)}
  ]
}
