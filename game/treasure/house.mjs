import { chains,stories,cases,finds,titles,cleared,discovered,offended,progress,records,location,stolen,countRead } from './catalogue.mjs'
import { office,market,floor,home,ui,move,menu,issue,kept,paginate,fileScene,fileActions,indexActions,shortLead,reason,point } from './common.mjs'
import { hearing,mission } from './suits.mjs'
import { invite,guests,pairs,boon,benefits } from './visitors.mjs'
import { appraisal,compensation } from './field.mjs'

export const positions={
  [home]:{name:'House of Small Things',links:['market'],desc:'A customs hall, on long lease for one penny a year. Squat columns, a tiled floor for scraping the mud off things brought upriver. A length of yellow twine where the queue is supposed to go.'},
  [office]:{name:'The case room',links:[],desc:'Blotting paper on every flat surface, no two chairs of the same height. An old surveyor has set up a drawing board on the windowsill.'},
  [market]:{name:'Harl’s saleroom',links:[],desc:'A bell, two stools and a local auctioneer in a gown trimmed with an extravagant amount of grey rabbit.'},
  [floor]:{name:'The nine galleries',links:[],desc:'The public comes in under the clock at the Gate. The staff slip through a little door in the panelling.'},
  trVisit:{name:'Visiting hours',links:[],desc:'The porter has taken the umbrellas down to the cellar to dry.'}
}
const textBoon=(f,t)=>Object.entries(benefits(f,t)).map(([k,n])=>'+'+n+' '+k).join(' · ')
export function foyerScene(c){
  const f=c.f
  if(!f.joined)return 'The tenant is a woman named Inga Weir. She has cut the ends off the fingers of her good gloves. “I can find you employment. The countryside is lousy with old boxes. What I need is somebody willing to listen to the people who put them there.”'
  if(f.menu==='guests')return 'Visitors enter at G with '+(c.has('trChair')?'four':'three')+' steps. Display two objects from different sources with a shared material or subject to make a link. You can walk the party through open doors. Closing a tour takes one hour.'
  if(f.menu==='boon')return 'One appointment at a time. These benefits travel with you. Current · '+(f.badge?boon[f.badge][0]+' · '+textBoon(f,f.badge):'none')+'.'
  return 'Field book · '+records(f).length+'/64 sites opened, '+countRead(f)+' attributed. '+f.welcome.length+'/8 delegations. '+f.links.length+'/21 hidden connections.'+
    (f.best?'\nBest visit · '+f.best+' interest on '+f.route+'.':'')+
    (f.lead?'\n'+shortLead(c,f.lead):'')+
    (f.badge?'\nAppointment · '+boon[f.badge][0]+' · '+textBoon(f,f.badge):'')
}
function back(c,a) {
  a('foyer','Return to the entrance','Leave the room.',()=>move(c,home,'Inga is leaning on the counter, going through a drawer of receipts.'),0,'Travel')
}
export function foyerActions(c,add) {
  const f=c.f,a=ui(add,'House of Small Things')
  if(!f.joined){
    a('join','Take the field book','Explore two sites at every public landmark. Restore lost histories, wear the finds, sell them or furnish these galleries.',()=>{
      f.joined=true
      c.log('“My father used to collect tenants’ rent at the doors. He called them small people. I wanted to see how much room they would take up, given the chance.” Inga hands you the keys.\n\nOutside, at Cloth Market, check for old caches and look under the scales. Or take the book on the road. Whenever you open a cache, note where the trail goes next. In the case room you can look up a place by its description.')
      point(c,'A0')
    })
    return
  }
  if(f.menu){
    a('desk','Back to the counter','Leave the guest book.',()=>{menu(f);c.log('You return the book to Inga.')})
    if(f.menu==='guests'){
      for(const t of chains)invite(c,a,t.id)
    }else{
      for(const t of f.welcome)if(t!==f.badge)a('badge'+t,boon[t][0],textBoon(f,t),()=>{
        f.badge=t;c.log('You pin on the little strip of ribbon for '+guests[t].name+'. '+textBoon(f,t))
      },0,'Appointments')
      if(f.badge)a('unpin','Resign your appointment','Remove the bonus. You may take it up again later.',()=>{
        f.badge='';c.log('You fold the ribbon back into its envelope.')
      })
    }
    return
  }
  a('office','Consult the case books','Find clues, report the evidence, settle claims and study connections.',()=>move(c,office,'Eight long files and a little tin box of loose ends.'))
  a('floor','Arrange the galleries','Display, recover or move finds and other belongings. G is the public entrance.',()=>{
    f.pos=6;move(c,floor,'You lift the gate chain off the hook.')
  })
  a('visits','Invite a delegation','Guide a party through your exhibits.',()=>{
    menu(f,'guests');c.log('Inga opens the visitor book.')
  })
  if(f.welcome.length)a('crowd','Hold an open day','Watch independent groups move through the building at once. The first opening needs four rooms with objects.',()=>{
    move(c,'trCrowd','Inga finds you the key to the iron stair. “Let’s see what the rooms themselves can do.”')
  })
  a('sale','Visit Harl’s saleroom','Appraise, compare, sell and recover originals.',()=>move(c,market,'“If anyone asks,” says Harl, “we keep the big money at the bank.”'))
  if(f.welcome.length)a('badges','Choose an appointment','Activate a delegation’s benefits in the wider world.',()=>{
    menu(f,'boon'); c.log('A tray of eight envelopes, each the colour of a different street.')
  })
  if(f.links.length>=3&&!f.founded)a('charter','Endow a public collection','Earn a teaching collection by revealing three hidden connections and welcoming three delegations.',()=>{
    f.founded=true
    c.mark('endow','Endowed a public collection')
    c.log('The landlord comes to collect his penny. Instead Inga presents him with a list of people who have taken out shares in the new museum. His own name is there, in the handwriting of his mother.\n\nAt four the first class comes in from the schools. A child has brought along an important brick. You clear a space.')
    c.give('trRegister')
  },1,'House of Small Things',f.welcome.length<3?'Need three delegations':'')
}

function pairKnown(f,p) {
  return discovered(f,finds[p.u].site)||discovered(f,finds[p.v].site)
}
export function caseScene(c) {
  const f=c.f
  if(f.menu==='file'){
    const k=f.trail
    return fileScene(c,k)+'\n'+mission(c,k)+(f.lead?.[0]===k?'\n'+shortLead(c,f.lead):'')
  }
  if(f.menu==='line')return 'Choose two excavated places. Your wandering mile works both ways.'+(f.firstEnd?' First end · '+c.place(f.firstEnd).name+'.':'')
  if(f.menu==='pairs')return 'A pencil line through two references in different books. Display the pair in the same room or visit their rooms one after another to see why. Copies are fine.'
  return 'Three attributions in one file bring the witnesses to a hearing. All eight earn a final account. Each open case can proceed in parallel.'+
    (f.lead?'\n'+shortLead(c,f.lead):'')+
    (f.active?'\n'+mission(c,f.active):'')
}
export function caseActions(c,add){
  const f=c.f,a=ui(add,'Case room')
  back(c,a)
  if(f.menu)a('index','All files','Return to the long table.',()=>{menu(f);c.log('You put the files back in order.')})
  if(f.menu==='file'){
    fileActions(c,a,f.trail)
    hearing(c,a,f.trail)
  }else if(f.menu==='pairs'){
    paginate(c,a,pairs.filter(p=>pairKnown(f,p)),p=>{
      const detail=[p.u,p.v].map(id=>c.item(id).name+' · '+location(c,finds[id].site)).join(' + ')
      a('pair'+p.i,(f.links.includes(p.i)?'✓ ':'')+p.name,detail,()=>{
        c.log(detail+'\n'+(f.links.includes(p.i)?p.text:'Try the two objects together on a visit.'))
        for(const id of [p.u,p.v])if(!discovered(f,finds[id].site))point(c,finds[id].site)
      })
    },'Cross-references')
  }else if(f.menu==='line'){
    const places=[...new Set(records(f).map(k=>cases[k].at))].filter(k=>k!==f.firstEnd)
    paginate(c,a,places,id=>a('end'+id,c.place(id).name,'Set an end of the mile.',()=>{
      if(!f.firstEnd){f.firstEnd=id;f.page=0;c.log('First mark · '+c.place(id).name+'.')}
      else{
        f.line=[f.firstEnd,id];menu(f)
        c.log('Your ruler now stretches from '+f.line.map(k=>c.place(k).name).join(' to ')+'.')
      }
    }))
  }else{
    indexActions(c,a,'file',t=>{menu(f,'file');f.trail=t})
    if(pairs.some(p=>pairKnown(f,p)))a('pairs','Trace cross-references','Clues to pairs for the museum, including the names of both sites.',()=>{
      menu(f,'pairs');c.log('A narrow tin box of questions which do not fit under any single heading.')
    })
  }
}
const subjects=Object.keys(titles)
const interest=c=>subjects[(c.day-1)%subjects.length]
const fullBid=(c,id)=>appraisal(c,id)+(finds[id].theme===interest(c)?4:0)+Math.floor(c.rank('guile')/2)
const quote=(c,id)=>stolen(c.f,id)?Math.max(1,Math.floor(fullBid(c,id)/2)):fullBid(c,id)
export function saleScene(c) {
  const f=c.f
  if(f.pick) {
    const id=f.pick,info=finds[id],s=f.files[info.site]
    return reason(c,id)+'\n'+stories[info.track].name+' · '+titles[info.theme]+' · '+info.mat+'. '+(s.proofs?.includes(id)?'Maker verified. ':'')+
      (s.read?'Evidence attributed. ':'Unattributed. ') + (s.hurt?'Damaged record. ':'')+
      (stolen(f,id)?'Disputed. Half price unless you prove the maker and split the sale. ':'')+'Offer · '+quote(c,id)+' coin.'
  }
  return 'Today’s buyers · '+titles[interest(c)]+' (+4 coin). Prices also favour correct attributions, restored records, proof of origin and guile. You can reclaim anything you sell here at the original sale price plus 2.'
}
export function saleActions(c,add) {
  const f=c.f,a=ui(add,'Harl’s saleroom')
  back(c,a)
  if(f.menu)a('stocks','Back to the list','Choose another piece.',()=>{menu(f);c.log('Harl smooths down the counter cloth.')})
  if(f.menu==='sold'){
    paginate(c,a,Object.keys(f.sold),id=>a('buy'+id,'Reclaim '+c.item(id).name,reason(c,id),()=>{
      c.give(id);delete f.sold[id];c.log('The red ticket comes off. '+c.item(id).name+' is yours again.')
    },0,'Recover','',{coin:f.sold[id]+2}))
    return
  }
  if(f.pick){
    const id=f.pick,info=finds[id],s=f.files[info.site],price=quote(c,id)
    if(!s.proofs?.includes(id)){
      const match=c.tagged(info.mat).find(k=>k!==id)
      const prove=()=>{
        ;(s.proofs??=[]).push(id)
        c.xp('lore');c.log('“See the little run at the edge? All their work has that.” Harl signs a slip warranting the origin of the '+c.item(id).name.toLowerCase()+'. At today’s prices · '+quote(c,id)+' coin.')
      }
      a('compare','Verify the material',match?'Compare with '+c.item(match).name+'. Both pieces stay with you.':'Bring another piece of '+info.mat+' or reach lore 4.',prove,1,'Appraisal',match||c.rank('lore')>=4?'':'No comparison')
      a('vouch','Invite a former keeper','The owners verify the origin if you have heart 4 or have welcomed them.',prove,1,'Appraisal',issue(c,info.track)?'Settle the claims first':c.rank('heart')>=4||f.welcome.includes(info.track)?'':'Need heart 4 or the delegation')
      a('payproof','Hire a specialist','Send for the maker’s book. Costs two coin.',prove,3,'Appraisal','',{coin:2})
    }
    const sell=(amount,share=0)=>{
      c.take(id)
      if(amount>share)c.give('coin',amount-share)
      f.sold[id]=amount
      if(share){
        s.debt=s.debt.filter(k=>k!==id)
        c.log('Harl calls the lot twice. Once for a bid, once for objections. '+stories[info.track].claim+' step up to take '+share+' coin. The clerk draws a fine red line through one name on the list of claims. You keep '+(amount-share)+'.')
      }else c.log('The hammer goes down once at '+amount+' coin. The ticket goes on and you pocket the money.')
      menu(f)
    }
    a('sell','Sell for '+price+' coin',stolen(f,id)?'The claim remains. At half price.':'Harl keeps a right of repurchase for you.',()=>sell(price),1,'Auction')
    if(stolen(f,id)){
      const bid=fullBid(c,id),share=compensation(c,id),verified=s.proofs?.includes(id)
      a('split',verified?'Split the sale · keep '+Math.max(0,bid-share)+' coin':'Split the sale with the claimants',
        'Clear this claim. The owners receive '+share+' coin from the full bid.'+(verified?' Buy back for '+(bid+2)+' coin.':''),
        ()=>sell(bid,share),1,'Auction',!verified?'Prove the maker first':bid<share?'Bid too low. Attribute the site or wait for '+titles[info.theme]+' buyers.':'')
    }
    return
  }
  const ids=Object.keys(c.state.bag).filter(k=>finds[k])
  if(Object.keys(f.sold).length)a('sold','Reclaim sold objects','Buy back items from earlier sales.',()=>{menu(f,'sold');c.log('Harl takes a deep breath and climbs into the strongroom.')})
  if(!ids.length)a('empty','Appraise an original','Take an original from a site or recall one from display.',()=>{},0,'Auction','No originals in your pack')
  paginate(c,a,ids,id=>a('price'+id,c.item(id).name+' · '+quote(c,id)+' coin',reason(c,id),()=>{
    menu(f,'price');f.pick=id;c.log('The rabbit cuffs come to rest on the counter. Harl names a figure of '+quote(c,id)+' coin.')
  }))
}
