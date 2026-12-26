import {items,ground,raw} from './ground.mjs'
import {recipes,applications,rooms,pages} from './workshop.mjs'
import {catalog,science,human,noun} from './pit.mjs'
const inventory=(c)=>Object.keys(c.state.bag).filter(k=>items[k]&&!items[k].slot&&items[k].value)
const subjects={atlas:'Field atlas',trade:'Sell stock',museum:'Mount specimens',drawers:'My collection'}
const payout=(c,id)=>{
  const n=items[id].value
  const used=c.f.sales[id]
  return Math.max(1,Math.floor(n*(used===c.day ? .33 : Math.min(1,.68+human(c)*.05))))
}
const family=id=>raw[id].tags.find(t=>['ore','earth','rock','gem','fossil','glass','coal','clay','crystal','abrasive'].includes(t))||'mineral'
function cabinet(c,id){
  const f=c.f
  const before=f.mounted.length
  f.mounted.push(id);c.xp('lore')
  const districts=new Set(f.mounted.map(x=>raw[x].site))
  const kinds=new Set(f.mounted.map(family))
  c.log('Under your specimen the conservator writes '+noun(id)+', '+ground[raw[id].site].name+'. The third line, for the donor, he leaves to you.')
  if(kinds.size>=5&&c.mark('types','Five families in the mineral cabinet')){c.give('coin',14);c.log('A school has left the price of a term’s visits. Fourteen coin.')}
  if(districts.size>=10&&c.mark('cases','Ten districts under glass')){c.give('stoneTablet');c.log('The conservator gives you his travelling tablet. He would much rather stay here indoors with his cases.')}
  if(before+1===Object.keys(raw).length){c.mark('museum','The complete mineral cabinet');c.give('coin',150);c.log('In the first year the collection earns a hundred and fifty coin. The conservator has a plan to buy the back room. He has taken an interest in beetles.')}
}
function facts(c,id){
  const r=raw[id],site=ground[r.site],k=String.fromCharCode(65+r.slot%4)
  const uses=applications(id)
  return noun(id)+' · '+items[id].desc+'\n'+c.place(r.site).name+' · surface '+k+'1 · '+(r.slot<4?'core or bed':'glean or trace')+'. '+(c.f.mounted.includes(id)?'Mounted.':c.f.finds.includes(id)?'Found.':'Uncollected.')+
    '\n'+(uses.length?'Designs: '+uses.map(x=>noun(x)+' ('+rooms[recipes[x].room]+')').join(', ')+'.':'Try it at the composing frame or mount the specimen.')
}
export function archiveText(c){
  const f=c.f
  if(f.article)return facts(c,f.article)
  if(f.district)return c.place(f.district).name+' · '+ground[f.district].desc
  return 'Recorded '+f.finds.length+'/'+Object.keys(raw).length+' · mounted '+f.mounted.length+' · sections '+f.sections.length+' · public works '+f.works.length+'.\n'+({
    atlas:'Visit a district to work its ground. Open the list here for surface positions and applications.',
    trade:'First sale of each kind every day pays more, especially with heart or speech. Worn and wearable goods stay with you.',
    museum:'One of each specimen. The cabinet keeps the donation. Rewards at five families and ten districts.',
    drawers:'Catalogue of donations. Select a specimen for its field notes.',
  })[f.index]
}
export function archive(c,add){
  const f=c.f
  for(const [k,label] of Object.entries(subjects))if(k!==f.index||f.district||f.article)add('list'+k,label,{group:'Sample room',hours:0},()=>{
    Object.assign(f,{index:k,p:0,district:'',article:''});c.log(archiveText(c))
  })
  if(f.article){
    add('articleback','Back to the drawer',{group:'Sample room',hours:0},()=>{f.article='';c.log(archiveText(c))})
    return
  }
  if(f.index==='trade'){
    pages(c,add,inventory(c),id=>{
      const n=payout(c,id)
      add('cash'+id,noun(id)+' · '+n+' coin',{group:'Sell stock',cost:{[id]:1},hours:0,hint:'Sell one. '+items[id].desc},()=>{
        c.give('coin',n);f.sales[id]=c.day;c.log('The broker pays '+n+' coin. “Less for the next one until tomorrow. I have to get it out of the door first.”')
      })
      const count=c.count(id)
      if(count>1){
        const rest=Math.max(1,Math.floor(items[id].value*.33)),total=n+rest*(count-1)
        add('lot'+id,'Sell all '+count+' '+noun(id)+' · '+total+' coin',{group:'Sell whole lots',cost:{[id]:count},hours:0,
          hint:'First piece '+n+' coin, the remaining '+(count-1)+' at '+rest+' each.'},()=>{
          c.give('coin',total);f.sales[id]=c.day
          c.log('The broker checks the weight twice. '+total+' coin for all '+count+' '+noun(id)+'.')
        })
      }
    })
    return
  }
  if(f.index==='museum'){
    const held=inventory(c).filter(x=>raw[x]&&!f.mounted.includes(x))
    if(!held.length)add('nothing','No new specimens',{group:'Mount specimens',disabled:'Try surveying a new district.'},()=>c.log('An empty shelf.'))
    pages(c,add,held,id=>add('mount'+id,noun(id)+' · '+family(id),{group:'Mount specimens',cost:{[id]:1},hint:items[id].desc},()=>cabinet(c,id)))
    return
  }
  if(f.index==='atlas'&&!f.district){
    pages(c,add,catalog,k=>{
      const b=ground[k]
      add('county'+k,c.place(k).name+' · '+b.name,{group:'Field atlas',hours:0,hint:b.ids.map(noun).join(', ')},()=>{
        f.district=k;f.ap=f.p;f.p=0;c.log(b.desc)
      })
    })
    return
  }
  if(f.district)add('districtback','Back to the districts',{group:'Sample room',hours:0},()=>{
    f.district='';f.p=f.ap;c.log(archiveText(c))
  })
  pages(c,add,f.district?ground[f.district].ids:f.mounted,id=>add('article'+id,noun(id)+(f.mounted.includes(id)?' · mounted':''),{group:'Field notes',hours:0,hint:items[id].desc},()=>{
    f.article=id;c.log(facts(c,id))
  }),8)
}
const brief={
  mine:['The tunnel','File a complete section from Widow’s Yard.','If the disputed tunnel stopped at the shale, the men died on the hospital’s side. If it went through into red clay, their employer was the Crown. Nett leans over the figures. “The face is still there. Now we need to put the men at it.”'],
  ruin:['The hand','File a complete section from Orra’s Scarp.','A thumbprint from a clay pipe laid under the old keep. One joint has a short crescent missing. Nett puts her wedding ring on the page. “A slip on the saw. He could never get his ring over the scar again.”'],
  quay:['The drift','File a complete section from the Unclaimed Bank.','The mortar washed down the Orr has a little green plaster on it. Nett produces a picture of the hospital chapel as it was before the flood. The leaves on the wall were painted by the patients.'],
  court:['The step','File a complete section from the Old Steps.','In the hard black bed there is a shell like a fish hook. It occurs again in a step the hospital claims was laid the year before the men went missing. Under that step lies a pay ticket for a later year.'],
}
function pledges(f){
  return [
    ['Nett and the widows',f.clients.includes('nett')||f.works.includes('mine'),'their relief or school'],
    ['the workers',f.trusts.length>=3||f.works.length>=3,'three trust deeds or three public works'],
    ['the survey office',f.mounted.length>=8||f.sections.length>=5,'eight exhibits or five complete sections'],
    ['the commoners',f.repairs>=2||f.canal,'reclaim two full waste banks or repair the culvert at court'],
    ...(f.bell.box?[['the rescue school',true,'the hospital drawings']]:[]),
  ]
}
const count=f=>pledges(f).filter(x=>x[1]).length
const total=f=>f.evidence.length+Number(f.match)+Number(f.foundBook)
export function petition(c){
  const f=c.f
  if(!f.office)return 'To work an outcrop, first take a field book here. Anyone can use the workshops.'
  if(!f.file)return 'Nett is waiting with a group of women in black. On the table a broken step is propping up one end of a map.'
  if(f.verdict)return receipt(f)
  return 'Widow’s Yard · evidence '+total(f)+'/6 · witnesses '+count(f)+'/'+pledges(f).length+'\n'+pledges(f).map(([who,yes,why])=>who+(yes?' ✓':' · '+why)).join('\n')+'\n'+(f.writ?'Take the signed writ to the Last Court.':'Copy survey notes from a completed section, then lodge them here. For a hearing, find three pieces of evidence and one witness.')
}
function receipt(f){
  return ({
    settle:'The hospital paid a private settlement. The names on the old stone are still wrong.',
    pension:'The eleven households share the proceeds of the lower tunnel. They must keep it working to draw their pension.',
    district:'The public fund pays each household regardless of the state of the mine. The hospital has finally given back the names.',
  })[f.verdict]+(f.recorded?' The register is bound and open to the public.':' Nett wants to set down the families’ own stories in the Register.')
}
export function hall(c,add){
  const f=c.f,group='The missing shift'
  if(!f.office)return
  if(!f.file){
    add('file','Ask Nett about the step',{group},()=>{
      f.file=true
      c.log('“I have a stone three feet long and eleven husbands to fit on it.” The women part for you to see the size of the thing. “We could just about do it if we left off the dates. But the dates are rather the point.”\n\nSeventeen years ago, on the last day of their contracts with the masons’ hospital, eleven men failed to come home. The hospital said the men had left the ground. The Crown said they had never arrived at the next job. Somewhere in between, eleven pensions vanished.\n\n“Find who owned the ground and who was standing on it. We’ll tell you where to look.”')
    })
    return
  }
  if(f.verdict){
    if(!f.recorded)add('memorial','Bind the widows’ register',{group,hours:3,cost:{ink:1},hint:'Record the testimony and open the book.'},()=>{
      f.recorded=true;c.mark('record','The widows’ register');c.xp('heart',3);c.give('stoneRule')
      c.log('Each household gets two pages. The first has room for a date and a name, the second has no lines on it. Nett takes an hour over the first page. On the second she draws her husband’s hand from memory with the little nick just where you would expect it. She gives you the ruler she used.')
    })
    if(f.verdict==='pension'&&f.pension<f.worked)add('pension','Take the households their share',{group,hint:'After working shifts on the claims, earn up to 12 coin for delivering the pay.'},()=>{
      const n=Math.min(12,f.worked-f.pension)
      f.pension=f.worked;c.give('coin',n)
      c.log('The children have learnt to make change quicker than you can count. Your share comes to '+n+' coin.')
    })
    return
  }
  for(const [k,[label,hint,text]] of Object.entries(brief))if(!f.evidence.includes(k)){
    add('evidence'+k,label+' · '+c.place(k).name,{group:'Lodge a section',disabled:!f.notes.includes(k)?hint:'',hint:'Sign a deposition.'},()=>{
      f.evidence.push(k);c.xp('lore');c.log(text)
    })
  }
  if(!f.match&&f.evidence.includes('ruin'))add('cast','Compare the two thumbprints',{group,hint:'Make a plaster cast or read the ridge endings with lore 4.',
    disabled:science(c)<4&&!c.has('stonePlaster')?'Casting plaster or survey skill 4':'',cost:science(c)>=4?{}:{stonePlaster:1}},()=>{
    f.match=true
    c.log('The old pay tickets keep the mark of a man’s thumb just beside his name. Six ridges stop at the scar. On the pipe the same six stop in the same places. On the back of the ticket, in a hand so small you nearly miss it, “Keep on past Thursday.”')
  })
  if(f.evidence.length&&!f.foundBook)add('ledger','Ask where the wage book went',{group,hours:0,hint:'Take the search to the Last Court.'},()=>{
    f.lead=true
    c.log('“The archive under the long steps. Ask Kett the porter. He was a lamp boy there in the days when they still had the big stove. He’ll remember what was burnt.”')
  })
  if(!f.writ)add('writ','Request a public hearing',{group,disabled:total(f)<3?'Need three pieces of evidence':!count(f)?'Need a witness':'',hint:'Take it to the Last Court. You can keep collecting evidence.'},()=>{
    f.writ=true;c.log('The clerk cuts a slit through three sheets and ties them with black thread. “Be there when the first bell goes. The people you’re up against have paid for the whole afternoon.”')
  })
  if(total(f)>=2)add('settle','Accept the hospital’s private offer',{group,hint:'Final. Immediate household payments, 30 coin to you, no admission or pension.'},()=>{
    f.verdict='settle';c.give('coin',30);c.mark('settle','Payment without a name')
    c.log('A long line of women in the little room. Each has to put a cross on a slip of paper before she can take her envelope. The last one opens hers and begins to laugh. “On the way here I was trying to think of things I could buy for him.”')
  })
}
export function court(c,add){
  const f=c.f
  if(c.at!=='court'||!f.file||f.verdict)return
  const group='Widow’s Yard'
  if(f.lead&&!f.foundBook)add('findbook','Trace the wage book',{group,hours:f.clients.includes('kett')||human(c)>=3?1:5},()=>{
    f.foundBook=true
    c.log('Kett remembers the book perfectly. “Red cover, split in half. No, they never burnt it. They used it to level the stove.” You get down on your stomach. There is a brittle red edge under the foot. Eleven late payments on the last page and the initials of a man still living.')
  })
  if(f.writ){
    if(!f.canal)add('canal','Reopen the hospital culvert',{group,hours:3,cost:{stonePipe:1},hint:'Gain the commoners’ testimony.'},()=>{
      f.canal=true;c.log('The old drains run right through the disputed bed. The people who pay the water rate produce their receipts. Every one of them bears the seal of the hospital.')
    })
    if(!f.hearing)add('hear','Call the hospital steward',{group,hours:2},()=>{
      f.hearing=true
      c.log('He takes your exhibit in one hand and his oath in the other. “It will be clear,” he says, “that no man on our books was working that Friday.”\n\nThe judge puts down her pen. “I should like to hear that sentence again with a little more weight on the word working.”')
    })
    else{
      add('share','Claim a share in the tunnel',{group,hint:'Final. A pension tied to production. Earn courier’s fees after future shifts.'},()=>{
        f.verdict='pension';f.pension=f.worked;c.mark('pension','A share in the lower ground');c.give('coin',18)
        c.log('“Then we are partners,” Nett says softly. The steward has been waiting for a figure. What he gets is a chair drawn up beside his. The women take the first shift in the pay office themselves.')
      })
      add('fund','Attach the debt to the district',{group,hint:'Final. A pension independent of production. Public claims give one extra mineral per cut.',
        disabled:total(f)<5?'Need five pieces of evidence':count(f)<2?'Need two witnesses':''},()=>{
        f.verdict='district';c.mark('district','The district pays its dead');c.give('coin',24)
        c.log('The judge names the two bodies that owned the ground. For the first time in seventeen years the space between them belongs to somebody. The steward turns over a new leaf in the ledger. “You can put us on the same page,” says Nett. “There’s room if you write small.”')
      })
    }
  }
}
