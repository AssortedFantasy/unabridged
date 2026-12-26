// Personal government in the Royal Steps. The levy attaches to households,
// not land. Moving or lifting a tile retains its flag and accumulated debt.
// The same families can be electors, crew, taxpayers or hostages. Their
// party can change on each succession. Only opt-in flags affect the forecast.
import {clans,clanNames,neighbours,plot,favor,panel,phase} from './common.mjs'
const surname=['Ko','Arrow','Dal','of the Lake','Seven','Presser','Wund','Smalls','Dark Seam','Walker','Silversmith','Cane']
const rows=[
  ['Shipwrights','yard','A few feet of planking arrive every evening by the back steps. Half the wood in the new house has a line of water marks on it.'],
  ['Drum family','horn','When the horn sounds they go out on the water in two boats. The first carries the little ones away. The second goes towards the guns.'],
  ['Old settlers','shrine','There is a piece of an old house buried under the new one. The family still put the first spoon of broth down a gap in the floor.'],
  ['Buyers','pontoon','The mother sleeps across the front door. A magistrate has sent three men to recover a basket of uncut stones. If they want them they will have to wake her.'],
  ['Fishers','pen','Five knives, all sharpened to a crescent. In the shade behind the house three women take the heads off a catch with exactly the same movement.']
]
const terms={
  paid:'Spend two rice each tide. Gain two crew and three votes.',
  free:'One vote. No levy.',
  tax:'Three coins per tide. One vote. One grievance per tide.',
  press:'Two extra crew, one defence and two grievances per tide. No votes. You can take their sailor aboard at the jetty, ending the press.'
}
const style=(c)=>{
  if(c.done('silk:boss')||c.done('fen:street')||c.done('cloth:corner')||c.count('coin')>=60||c.job==='barter')return 'owner'
  if(c.past==='siege'||['wolf','edge','ward'].includes(c.job))return 'gun'
  if(c.job==='salt'||c.job==='ford'||c.wears('fenBoat'))return 'boat'
  if(c.past==='mill'||['join','clock','waste'].includes(c.job))return 'yard'
  if(c.past==='cell'||c.job==='folio'||c.job==='palm')return 'agent'
  if(c.past==='field')return 'salt'
  if(c.past==='court'||c.job==='house'||c.job==='oath')return 'singer'
  if(c.past==='chart'||c.job==='glass'||c.job==='oracle')return 'coast'
  return ''
}
export function founding(c) {
  const f=c.f,role=style(c)
  f.origin=role
  switch(role) {
    case 'owner':
      f.pitch+=2
      return 'The old woman introduces you by the property you hold. “You have somewhere else to go when it burns.” She counts two extra pots of pitch into your store. The owners of houses on Bank will accept your seal without a fee.'
    case 'gun':
      f.drum+=3;f.crew+=2
      return 'A man from your old company goes down the stair ahead of you without looking back. The others still turn on a hand signal. Take two more crew now. A permanent garrison will add one defence against every raid.'
    case 'boat':
      f.map[1].up=true
      return 'At half tide you take one look at the houses and order every box up off the floor. The boat families insist you have come to run cargo. You start with the first house raised and a standing invitation to the night trade.'
    case 'yard':
      f.wood+=4
      return 'You can tell the age of the uprights by the pitch of a nail squealing on the way out. The yard gang let you sort out four timbers. They will put the first shipwright family on your roll free.'
    case 'agent':
      f.honor+=2
      return 'There is a double count of your journey here. Nobody will say so because the other person with a claim filed it before dying in the mud. You take both honours. You can shift a household’s allegiance without a public expense.'
    case 'salt':
      f.rice+=6
      return 'The rice is in a pit below the steps. You know the smell even with salt in your nose. The keeper pays you six measures not to turn the stones over. Families under wages will cost a measure less per tide.'
    case 'singer':
      f.candidates[1].pledge=true
      return 'When you sing at a family gathering you learn which names to miss out. The second candidate steps past you on the stair and quietly asks for that service. A promise to stand down, good unless you buy their first levy.'
    case 'coast':
      f.map[1].up=true;f.honor++
      return 'You bring out paper and draw the whole place as a figure in the margin of an atlas. Three boys watch you give the houses numbers. Before you finish you have a raised house, one renown and an audience to read back the local names.'
    default:return ''
  }
}
const plots=f=>f.map.flatMap((x,i)=>x.kind==='hut'?[i]:[])
const roll=(f,i)=>f.map[i]?.family
const active=(f,i)=>!f.map[i].hurt&&(i<8||f.map[i].up||phase(f)%2===0)
function trade(f,i) {
  return rows.findIndex(([,kind])=>neighbours(i).some(j=>f.map[j].kind===kind&&!f.map[j].hurt))
}
function family(f,i) {
  const n=f.banners.next++
  const profession=Math.max(0,trade(f,i))
  const k=trade(f,i)<0?4:profession
  return {n,house:(i+f.t)%3,kind:k,name:surname[n%surname.length]+(n>=surname.length?' '+(n+1):''),
    rate:'free',grief:0,refuse:false,foster:false}
}
const settled=(f,i)=>active(f,i)&&roll(f,i)&&!roll(f,i).refuse
function kin(f,i) {
  const p=roll(f,i)
  return neighbours(i).some(j=>f.map[j].kind===rows[p.kind][1]&&!f.map[j].hurt)
}
const bill=f=>f.origin==='salt'?1:2
export function weight(f,house) {
  if(!f.banners)return 0
  let votes=0
  for(const i of plots(f))if(settled(f,i)) {
    const x=roll(f,i)
    if(x.house===house&&x.rate!=='press')votes+=(x.rate==='paid'?3:1)+Number(kin(f,i))
  }
  return votes
}
export function rates(f) {
  const result={crew:0,extra:0,coin:0,army:f.origin==='gun'?1:0,trouble:0}
  if(!f.banners)return result
  for(const i of plots(f))if(active(f,i)&&roll(f,i)) {
    const x=roll(f,i)
    if(x.refuse) {
      result.trouble+=1
      result.crew--
    } else if(x.rate==='paid') {
      result.extra+=bill(f)
      result.crew+=2
    } else if(x.rate==='tax') {
      result.coin+=3+Number(kin(f,i))
    } else if(x.rate==='press') {
      result.crew+=2;result.army++
    }
  }
  return result
}
function anger(f,i,n) {
  const x=roll(f,i)
  x.grief=Math.max(0,x.grief+n)
  if(x.grief>=4&&!x.refuse) {
    x.refuse=true;favor(f,x.house,-1)
    return x.name+' barricade the bridge at '+plot(i)+'. The '+clans[x.house]+' lose one regard. One fewer crew, one more attacker and no income or votes from this house until the bridge reopens.'
  }
  return ''
}
// A guide is attached to the numbered household, even if it moves to a new plot.
// Sale, desertion, a paid ransom or service ashore ends its obligation to the press.
// Households evicted while a guide is away wait in boats off Three Stools.
// Their number survives demolition, eviction, a sale and the return voyage.
export const afloat=f=>f.banners?.boats||[]
export const familyOf=(f,n)=>f.map.find(h=>h.family?.n===n)?.family||afloat(f).find(x=>x.n===n)
export function guideOutcome(c,p,kind,where) {
  const f=c.f,i=f.map.findIndex(x=>x.family?.n===p.n)
  const x=familyOf(f,p.n)
  if(!x)return
  x.guide={kind,where}
  if(i<0) {
    c.log(x.name+' still live in the boats at Three Stools. Word travels fast on water.')
    return
  }
  const n={sold:4,missing:3,ransom:2}[kind]
  if(n){
    const message=anger(f,i,n)
    c.log(x.name+' take the fleet nail out of their door. No second surety. '+n+' grievances.'+(message?' '+message:''))
  }
}
function pressBlock(f,x){
  if(f.passenger?.n===x.n||f.trip?.rider?.n===x.n)return 'Your guide is already aboard.'
  if(!x.guide)return ''
  const {kind,where}=x.guide
  if(kind==='sold')return 'Sold to the '+clans[where]+'. Bring cloves to their harbour to redeem the guide.'
  if(kind==='watch')return 'On watch with the '+clans[where]+'.'
  return {ransom:'This family already paid the ransom.',missing:'Their guide never came back.',home:'Returned under safe conduct.'}[kind]
}
export function levyTick(c,hunger) {
  const f=c.f,log=[]
  if(!f.banners)return ''
  for(const i of plots(f))if(settled(f,i)) {
    const x=roll(f,i)
    const change=({paid:-1,tax:1,press:2,free:0})[x.rate]+Number(hunger>0)
    if(change)log.push(anger(f,i,change))
    if(x.rate==='tax')c.mark('levy','Taxed a household at the Royal Steps')
  }
  if(plots(f).filter(i=>roll(f,i)?.refuse).length>=3) {
    if(c.mark('revolt','Faced three closed bridges at once'))log.push('All along the bank the cooking fires have been put out. For two miles there is no light except the horn fires.')
  }
  return log.filter(Boolean).join(' ')
}
export function evict(c,i) {
  const f=c.f,x=roll(f,i)
  if(!x)return
  favor(f,x.house,-2)
  if(f.banners)f.banners.exiles++
  if(x.guide?.kind==='sold'||f.passenger?.n===x.n||f.trip?.rider?.n===x.n) {
    f.banners.boats??=[]
    f.banners.boats.push(x)
    c.log('“Leave a space,” someone says as the clerk draws a line through '+x.name+'. “Our sailor still has to come home.” He turns the page. In the margin he writes the number of their boat.')
  }
  c.log('The family carry the front board with the name on it all the way to the Three Stools. The '+clans[x.house]+' lose two regard. Another household joins the boats outside the fleet.')
}
export function tenantsCrown(c,old,next) {
  const f=c.f,b=f.banners
  if(!b)return
  const log=[]
  for(const i of plots(f)) {
    const x=roll(f,i)
    if(!x)continue
    if(next.house===x.house) {
      if(x.rate==='press') {
        x.rate='free';x.grief=0;x.refuse=false
        log.push('The first boat brings a person whom '+x.name+' had been told to forget. The new crown removes the press warrant.')
      } else x.grief=Math.max(0,x.grief-2)
    } else if(x.house===old.house&&!x.refuse) {
      log.push(anger(f,i,2))
    }
  }
  if(b.heir===next.id) {
    b.years++;b.heir=0
    const purse=5+2*weight(f,next.house)
    c.give('coin',purse)
    log.push('The new holder takes an empty purse on to the stair and returns it with '+purse+' coins in it. This is your share of the household money. '+(b.years>1?'Everyone knows to move aside now.':'Your first client on the throne.'))
    c.mark('client','Put a purchased candidate in the mask')
  } else if(b.heir) {
    const who=f.candidates.find(x=>x.id===b.heir)
    b.heir=0
    if(who) {
      if(!f.feud.some(x=>x.id===who.id))f.feud.push(who)
      log.push('On the Bar, '+who.name+' is paying out the money you advanced. Each boat that takes a coin dips its flag to a second throne. You have financed a rival court.')
    }
  }
  const text=log.filter(Boolean).join(' ')
  if(text)c.log(text)
}
export function bannerScene(c) {
  const f=c.f,b=f.banners
  if(!b)return 'The old men at the door can tell you how many paddles there are on every bridge. They have very short memories for what happened to the last person who counted them.'
  const i=b.place,x=roll(f,i)
  const totals=clanNames.map((k,i)=>k+' '+weight(f,i)).join(' · ')
  const show=plots(f).map(n=>{
    const h=roll(f,n)
    return plot(n)+(h?' — '+h.name+' · '+clanNames[h.house]+' · '+(h.refuse?'refusing':h.rate)+' · grievance '+h.grief+'/4'+(kin(f,n)?' · neighbours':''):' — unlisted')+(!active(f,n)?' · idle':'')+(h&&pressBlock(f,h)?' '+pressBlock(f,h):'')
  })
  for(const h of afloat(f))show.push('At Three Stools — '+h.name+' · '+clanNames[h.house]+'. '+pressBlock(f,h))
  return 'Extra succession votes — '+totals+'. '+f.rice+' rice · '+f.wood+' wood · '+f.honor+' renown. '+b.exiles+' houses expelled.\n\n'+show.join('\n\n')+
    (x?'\n\n'+rows[x.kind][2]+' '+(kin(f,i)?'Their trade is next door. +1 vote or an extra tax coin.':'They want to live beside a '+rows[x.kind][1]+'.'):'')
}
function schedule(c,add,b,i) {
  const f=c.f,x=roll(f,i)
  const act=panel(add,x.name+' · '+rows[x.kind][0])
  act('bridges','Walk the bridges','See all the houses.',()=>{
    b.place=-1;c.log('Behind you a lock falls into place.')
  },'',0)
  if(x.refuse) {
    act('compensate','Put food in the doorway','Four rice. End refusal and clear grievances. Return to free tenure.',()=>{
      x.rate='free';x.refuse=false;x.grief=0;f.rice-=4
      c.log('They won’t eat it until after you’ve gone. By next morning there is an empty pot sitting on the rail, still warm.')
    },f.rice<4?'Need four rice.':'')
    const strong=['gun','owner'].includes(f.origin)||c.trait('might')>=3
    act('force','Send in the boat crew','Lose two clan regard. Replace the family with paying tenants. Need '+(strong?2:4)+' crew.',()=>{
      evict(c,i)
      const h=family(f,i)
      h.rate='tax';f.map[i].family=h
      c.log('The locks go in a sack. New keys take a day to cut. The new tenants sleep across their own doorway with the old family’s pots still on the stove.')
    },f.crew<(strong?2:4)?'Muster more crew.':'')
    return
  }
  for(const [id,title] of [['paid','Put them on wages'],['free','Release the claim'],['tax','Collect hearth money'],['press','Take a surety for the fleet']])if(id!==x.rate)
    act('rent'+id,title,id==='paid'?'Spend '+bill(f)+' rice each tide. Two crew, three votes. Heal one grievance.':terms[id],()=>{
      x.rate=id
      c.log({
        paid:'The youngest person at the door takes the wage packet in both hands. The next voice from inside the house wants to know how much was deducted.',
        free:'“Keep the paper,” they say. Someone has already made a copy with charcoal on the wall.',
        tax:'You watch until they produce a coin. It comes out of a little drawstring purse with two hooks to keep it closed. A second purse hangs empty on the same string.',
        press:'There are five adults at the table. One starts taking his shoes off and another starts putting them on. They knew before you did.'
      }[id])
    },id==='press'?pressBlock(f,x):'')
  for(let n=0;n<3;n++)if(n!==x.house) {
    const easy=f.origin==='agent'||c.job==='oath'||c.job==='house'
    act('flag'+n,'Declare for the '+clans[n],(easy?'No cost.':'Spend one renown.')+' Add one grievance. Changes votes immediately under crews law.',()=>{
      if(!easy)f.honor--
      x.house=n
      c.log('The flag goes up on the end of a pole. Nobody gets out of bed to see which one it is. '+anger(f,i,1))
    },!easy&&!f.honor?'Need a point of renown.':'')
  }
}
export function banners(c,add) {
  const f=c.f,b=f.banners
  if(!f.founded)return
  if(c.at==='reefMask'&&b&&f.selection>=0&&!f.pending&&!b.heir) {
    const x=f.candidates[f.selection]
    panel(add,'Private patronage')('backer','Purchase '+x.name+'’s first levy','Pay four coins for two hands. At succession get five coins plus twice their clan’s house votes. A loss creates a rival even under a pledge.',()=>{
      x.back+=2;b.heir=x.id
      c.log(x.name+' turns away to speak to the captain of the guard. Your hand is still out. You put it back in your pocket. They will remember the first levy.')
    },'',1,{coin:4})
  }
  if(c.at!=='reefLedger')return
  const act=panel(add,'Bridge roll')
  if(!b) {
    act('count','Number the doors','Opt in. Put individual houses under taxes, wage contracts or the naval press. Change voting under the law of crews.',()=>{
      f.banners={place:-1,next:0,exiles:0,heir:0,years:0}
      c.log('Two people walk beside you. One carries a brush. One carries a narrow pot of pitch. The first stroke takes in the eye of a fish carved over the entry.')
    })
    return
  }
  if(b.place>=0&&roll(f,b.place)){schedule(c,add,b,b.place);return}
  const board=plots(f)
  const berth=board.find(i=>!roll(f,i))
  for(const h of afloat(f)) {
    panel(add,'Boats at Three Stools')('berth'+h.n,'Bring '+h.name+' back to the bridges',
      'Four rice. Put them on wages'+(berth==null?'':' at '+plot(berth))+'. Restore one regard with the '+clans[h.house]+'.',()=>{
        f.rice-=4
        b.boats=b.boats.filter(x=>x.n!==h.n)
        h.rate='paid';h.grief=0;h.refuse=false
        f.map[berth].family=h
        favor(f,h.house,1)
        b.place=berth
        c.log('The family hang the old board over a new door. It has spent so long on the water that a little white crab lives in the first letter. They leave it there.')
      },h.guide?.kind==='sold'?'Bring their sailor home from the '+clans[h.guide.where]+' first.':berth==null?'Build an unlisted stilt house.':f.rice<4?'Need four rice.':'')
  }
  board.forEach((i,j)=>{
    const x=roll(f,i)
    const free=f.origin==='owner'&&i<4||f.origin==='yard'&&trade(f,i)===0
    panel(add,j<6?'Bank and Creek':'Further bridges')('visit'+i,plot(i)+(x?' · '+x.name:' · add to roll'),x?'Manage this household.':(free?'Free listing.':'One wood for the pole.')+' They vote for the clan shown on arrival.',()=>{
      if(!x) {
        if(!free)f.wood--
        f.map[i].family=family(f,i)
      }
      b.place=i
      c.log(rows[roll(f,i).kind][2]+' A flag at the door shows the '+clans[roll(f,i).house]+'.')
    },!x&&!free&&f.wood<1?'Need one wood.':'',x?0:1)
  })
  if(!board.length)act('absent','Read the empty book','Build stilt houses on the Survey Walk.',()=>{c.log('There is no charge for an empty bridge.')},'',0)
}
