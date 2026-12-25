import {floor,home,tenants,seq,ready,worked,names,districts,guilds,open,free,show,
  income,liking,deny,pay,nextFloor,forecast,sum,optional} from './town.mjs'

const signs=['Sun','Crown','Kiss']
const laundry=[
 'When the lye takes the grime off you can see the outlines of all the previous tenants, left like tea rings round the furniture.',
 'A frog on the other side follows your hand to catch the flies. Its tongue goes pink against the glass.',
 'Fall a little behind and the pane begins to grow fur. It comes away in your hand like the coat of a wet cat.',
 'The afternoon has been put away in a closet. Through a crack you catch the shudder of a yellow mountain.',
 'A painted sea peels up under your cloth. Behind the glass a child presses a palm to yours.',
 'Someone has written a very small will on the inside of the window. You take care to leave the thumbprint alone.'
]
function wash(c,i) {
  const f=c.f
  f.job={type:0,i,path:[],now:1,grid:seq(12,()=>c.rand(3)),water:false}
  c.log(names[i]+' puts a kettle on. The steam draws little signs in the soot. “Our first washer could always read tomorrow in them.”')
}
const windowPay=j=>Math.max(...signs.map((_,k)=>j.path.filter(x=>x===k).length))
function invoice(c) {
  const f=c.f,j=f.job, match=windowPay(j), target=j.i
  const bounty=match===4?6:match===3?3:0
  const wage=j.path.length+(f.laws[1]?3:0)+(f.washed>=5?2:0)
  const tip=Math.min(f.pockets[target],bounty)
  f.pockets[target]-=tip
  income(c,wage+tip)
  c.log(laundry[f.washed%laundry.length]+' The union pays '+wage+' faces and '+names[target]+' pays '+tip+' in tips.')
  if(match>=3) {
    liking(c,target,1); f.tips[target]++
    c.log('You hear a little of the household’s business. One confidence, +1 trust.')
  }
  if(match===4) {
    c.mark('perfect','Read a fortune in four panes')
    c.give('maskSoap')
    c.log('Four alike. The shop steward slips you a cake of black soap.')
  }
  f.washed++
  if(f.washed===1) c.mark('washer','Drew wages in Twelve Towers')
  if(f.washed===5) c.mark('foreman','Made foreman of the outside gang')
  c.xp('craft',match>=3?2:1)
  worked(c)
}
function panes(c,add) {
  const f=c.f,j=f.job,row=j.path.length
  for(let x=0;x<3;x++) {
    const k=x+row*3, sign=signs[j.grid[k]]
    add('wipe'+x,['Left','Middle','Right'][x]+' · '+sign,{group:'Next pane',disabled:Math.abs(j.now-x)>1?'Beyond reach':''},()=>{
      j.path.push(j.grid[k]); j.now=x
      if(j.path.length===4) invoice(c)
      else c.log('The '+sign.toLowerCase()+' comes off on the cloth. You rise another storey.')
    })
  }
  if(!j.water && row<4) {
    const group='Washer’s tricks', hint='Repeat the last sign on the middle pane. Once a shift.'
    const glaze=()=>{j.grid[row*3+1]=j.path.at(-1); j.water=true; c.log('Steam mists the middle pane. The cloth leaves a clean impression.')}
    if(row) {
      add('wax','Print with lamp oil',{cost:{oil:1},hint,group},glaze)
      if(c.rank('craft')>=4 || c.done('words:graduate') || f.paths[0]===1)
        add('mist','Press the mark by hand',{hint,group},glaze)
    }
  }
}

const rise=(j,t)=>Math.abs(t-j.at)+(j.load.length===3?1:0)
const boxName=b=>names[b.to]+' at '+b.end+' · '+b.reward+'f'
function beginRoute(c) {
  const f=c.f, origin=floor(c)
  const boxes=seq(6,n=>{
    const from=n<3?origin:(origin+n-2)%6
    const end=(from+1+c.rand(5))%6
    const to=tenants(f,end)[n%2]
    return {from,end,to,reward:3+Math.floor(Math.abs(end-from)/2)}
  })
  const bonus=Number(c.has('maskHook'))+Number(f.paths[8]===1)+Number(c.done('crag:school'))+Number(c.trait('speed')>=2)
  f.job={type:1,at:origin,boxes,load:[],left:9+bonus+(f.reign===3?2:0),done:0,fees:0,fast:false}
  c.log('The bell porter takes your name off a hook and gives you the hook. “Three parcels to a man. Carry a fourth and I’ll have you for smuggling yourself.”')
}
function route(c,add) {
  const f=c.f,j=f.job
  j.boxes.forEach((b,k)=>{
    if(b?.from!==j.at) return
    add('load'+k,'Pick up '+(k+1)+' → '+boxName(b),{...free,group:'Dispatch',disabled:j.load.length===3?'Both arms and the hook are full':''},()=>{
      j.load.push(k); b.from=-1
    })
  })
  for(const k of j.load) {
    const b=j.boxes[k]
    add('unload'+k,'Set down '+(k+1)+' → '+boxName(b),{...free,group:'On your hook',hint:'Leave it at this stop for later.'},()=>{
      j.load.splice(j.load.indexOf(k),1); b.from=j.at
    })
  }
  for(let t=0;t<6;t++) {
    if(t===j.at) continue
    const spend=rise(j,t)
    const pickups=j.boxes.filter(b=>b?.from===t).length
    const carried=j.load.filter(k=>j.boxes[k].end===t)
    add('bell'+t,t+' · '+districts[t]+' ('+spend+' beats)',{group:'Service lift',disabled:j.left<spend?'Out of time':'',
      hint:'Hand over '+carried.length+' and find '+pickups+' to collect.'},()=>{
      j.left-=spend; j.at=t
      for(const k of carried) {
        const b=j.boxes[k]
        j.done++; j.fees+=b.reward
        j.load.splice(j.load.indexOf(k),1); j.boxes[k]=null
        c.log(names[b.to]+' unties the string with one hand. '+b.reward+' faces due.')
        if(j.done%2===0) liking(c,b.to,1)
      }
      if(!j.left || !j.boxes.some(Boolean)) finishRoute(c)
    })
  }
  if(!j.fast) add('sprint','Take the outside rope',{cost:{rope:1},group:'Dispatch',hint:'Buy three extra beats, once.'},()=>{
    j.fast=true; j.left+=3; c.log('A short cut over the edge.')
  })
  add('clock','Return to the depot',{...free,group:'Dispatch',hint:'Keep earned fees. Undelivered mail goes back.'},()=>finishRoute(c))
}
function finishRoute(c) {
  const f=c.f,j=f.job
  income(c,j.fees)
  f.records[0]=Math.max(f.records[0],j.done)
  c.log('You hang the hook back where you found it. '+j.done+' parcels. '+j.fees+' faces.')
  if(j.done>=3) {c.xp('wild',2); f.mastery[0]++}
  if(j.done>=5 && c.mark('express','Ran the towers before the last bell')) {
    c.give('maskHook'); c.log('Joss makes you a long-distance hook out of an old trumpet.')
  }
  worked(c)
}

// Patterns alter two or three readings. The same piece can be chosen twice,
// at the cost of one point of fashion. Targets are sums of attainable triples.
const fabrics=[
 ['Pearl buttons',3,0,1,'A little ring of oysters at the throat.'],
 ['Hood of night',0,3,1,'Nobody knows how old you are.'],
 ['Tail of bells',1,0,3,'Nobody has to ask when you are leaving.'],
 ['Box pleats',2,2,0,'Every fold hides a secret.'],
 ['Sunburst',2,0,2,'These rays catch a great deal of dust.'],
 ['Moth wings',0,2,2,'Luminous to anyone else at the ball with wings.']
]
const look=parts=>seq(3,k=>sum(parts.map(x=>fabrics[x][k+1])))
const space=v=>v.join(' / ')
function startDress(c,i) {
  const f=c.f
  const target=look(seq(3,()=>c.rand(6)))
  f.job={type:2,i,target,parts:[],cut:false}
  c.log(names[i]+' steps behind a folding screen. “If you make me look expensive I shall have to go out by the kitchen.”')
}
function fit(c,add) {
  const f=c.f,j=f.job,showing=look(j.parts)
  if(j.parts.length<3) fabrics.forEach(([name,a,b,d,desc],k)=>{
    add('sew'+k,name+' · '+space([a,b,d]),{group:'Cut a piece',hint:desc},()=>j.parts.push(k))
  })
  if(j.parts.length && !j.cut) add('rip','Unpick the last seam',{group:'Fitting',hint:'One free change per outfit.'},()=>{
    j.parts.pop(); j.cut=true
  })
  if(j.parts.length===3) {
    const distance=sum(showing.map((v,i)=>Math.abs(v-j.target[i])))
    const pay=Math.max(2,12-distance)+new Set(j.parts).size-1
    add('deliver','Reveal the outfit for '+pay+'f',{group:'Fitting',hint:'Exact fits earn trust and a copy of the pattern.'},()=>{
      income(c,pay)
      if(!distance) {
        f.mastery[1]++
        liking(c,j.i,1)
        f.styles.push(j.i)
        if(f.styles.length>6) f.styles.shift()
        f.records[1]=new Set(f.styles).size
        c.log('A wonderful thing! The client recognises somebody they used to hope to be. A crowd at the door begins to clap.')
        if(f.records[1]>=3 && c.mark('couture','Dressed three houses in their own image')) {
          c.give('maskCoat'); c.log('The guild sends a coat of samples. You may borrow a client’s address in the lift.')
        }
      } else c.log(distance<=2?'“A hair too forward, perhaps. Good enough for a funeral.”':'“I shall keep it for the day my mother visits.”')
      c.xp('craft',distance?1:3)
      worked(c)
    })
  }
}

function premium(f,i) {
  const d=home(f,i)
  return 2+d+Number(nextFloor(f,i)<d)*2
}
function insure(c,add) {
  const f=c.f,j=f.job
  for(let i=0;i<12;i++) {
    const cost=premium(f,i)
    const held=j.list.includes(i)
    if(home(f,i)===0 || f.cover[i]) continue
    add('under'+i,(held?'Remove ':'Cover ')+names[i]+' · '+cost+'f',{...free,group:home(f,i)<=2?'Lower policies':'Upper policies',
      hint:'Floor '+home(f,i)+' → estimate '+nextFloor(f,i)+' with '+forecast(f,i)+' faces. Pays '+cost*3+' on a fall.',
      disabled:held?'':j.list.length>=3?'Three per book':f.pockets[i]<cost?'Cannot meet premium':''},()=>{
      if(held) j.list.splice(j.list.indexOf(i),1)
      else j.list.push(i)
    })
  }
  // A premium changes the forecast. Price every policy before debiting anyone.
  const offers=j.list.map(i=>[i,premium(f,i)])
  const fees=sum(offers.map(([,p])=>p))
  add('bind','Sign for '+fees+'f in premiums',{group:'Policies',disabled:j.list.length?'':'Choose a household',
    hint:'Premiums come out of pockets now. Claims settle on rent night.'},()=>{
    for(const [i,p] of offers) {
      f.cover[i]={floor:home(f,i),benefit:p*3}
      f.pockets[i]-=p
    }
    income(c,fees)
    c.log('The policy is written on the inside of each client’s collar. It will hold the neck steady in a fall.')
    if(j.list.length===3) {f.mastery[2]++; c.xp('lore',2)}
    worked(c)
  })
}

export function workScene(c) {
  const f=c.f,j=f.job
  if(j.type===0) {
    const lines=seq(4,r=>(j.path.length===r?'→ ':'')+seq(3,k=>signs[j.grid[3*r+k]]).join('   ·   '))
    return names[j.i]+'’s window. Wash one pane per row from the top. Move at most one column. Four faces plus tips for three or four alike.\n'+lines.join('\n')+'\nCloth: '+(j.path.map(k=>signs[k]).join(' / ')||'clean')+' · column '+(j.now+1)
  }
  if(j.type===1) return 'Bell post · '+districts[j.at]+' · '+j.left+' beats · '+j.fees+'f due. Ride costs the difference in floors plus 1 with a full hook. Automatic delivery.\n'+j.boxes.map((b,k)=>b && (k+1)+'. '+(b.from<0?'carried':b.from)+' → '+boxName(b)).filter(Boolean).join(' · ')
  if(j.type===2) return 'Tailoring for '+names[j.i]+'. Match the order in three pieces. Each point off costs 1f. A different fabric earns 1f extra.\nWealth / Discretion / Noise · want '+space(j.target)+' · have '+space(look(j.parts))+'\n'+(j.parts.map(x=>fabrics[x][0]).join(' + ')||'Nothing cut yet.')
  return 'Underwriting · Collect up to three premiums. Pay triple for each client who drops a floor on rent night. The estimate ignores loans, rent income and new premiums.\nSelected: '+(j.list.map(i=>names[i]).join(', ')||'none')
}
export function jobActions(c,add) {
  const j=c.f.job
  ;[panes,route,fit,insure][j.type](c,add)
  if(j.type!==1) add('quit','Abandon this shift',{group:'Clock out',hint:'No pay. The shift still counts.', ...free},()=>{
    c.log('You put the work aside. Someone else will see to it.')
    worked(c)
  })
}
export function work(c,add) {
  const f=c.f,d=floor(c)
  const [a,b]=tenants(f,d)
  for (const i of [a,b]) add('wash'+i,'Wash for '+names[i],{group:'Outside gang',disabled:ready(f),
    hint:'4 panes. Earn '+(4+Number(f.washed>=5)*2+Number(!!f.laws[1])*3)+' faces plus tips. Match signs for a confidence.'},()=>wash(c,i))
  if(!f.washed) return
  for(let g=0;g<3;g++) {
    const price=[6,10,14][g]
    if(!f.permits[g]) {
      const legacy=[c.done('atlas:finish') || optional(c,'cragPlumb'),c.done('silk:master') || optional(c,'stageMask'),c.done('bar:admitted') || optional(c,'scPin')][g]
      const fee=legacy?0:price
      add('lic'+g,'Join the '+guilds[g]+' guild · '+fee+'f',{group:'Apprenticeships',disabled:d<g+1?'Apply on floor '+(g+1)+' or above':deny(f,fee),
        hint:['Plan parcel deliveries in nine beats.','Cut outfits to a numerical pattern.','Insure households against a fall.'][g]+' +8 standing.'+(legacy?' Fee waived for outside service.':'')},()=>{
        pay(f,fee); f.permits[g]=1
        c.log('The guild dips your smallest finger in silver. From today you may sign for work at any lift.')
        if(sum(f.permits)===3) c.mark('guilds','Carried all three licences')
      })
    } else if(g===0) add('post','Carry the bell post',{group:'Guild work',disabled:ready(f),hint:'Collect up to six fares on a timed route.'},()=>beginRoute(c))
    else if(g===1) for(const i of [a,b]) add('pattern'+i,'Dress '+names[i],{group:'Guild work',disabled:ready(f),hint:'A commission for 2–14 faces.'},()=>startDress(c,i))
    else add('risks','Open an insurance book',{group:'Guild work',disabled:ready(f),hint:'Take premiums now. Risk a note on rent night.'},()=>{
      f.job={type:3,list:[]}
    })
  }
  if(f.mastery.every(x=>x>0) && !c.done('mask:master')) add('master','Take the triple chair',{group:'Guild work',hours:2},()=>{
    c.mark('master','Held the triple chair of the trades')
    c.give('maskKey'); c.xp('craft',3)
    c.log('A brass key with three teeth. One for the service lift, one for the counting house and one for the outside of a door that opens into a cloud.')
  })
}
