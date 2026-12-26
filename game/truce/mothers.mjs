// The fourth signature. Stable party order matches the six treaty towns.
// Each settlement occupies two consecutive slots. Complete pairs only.
// A pair at Rye Gate is exported by truce:rye and truce:rye0..5. Frontier
// can discover the emigrants through marks without reading this draft.
import {town,home,flag,ring,claim,choose,list,dot,paragraphs,seats} from './dominions.mjs'

export const countries=['steppe','vine','sun','under','ploverI5']
export const sites=['Sorrel Sea','Red Cantons','Ibis Gate','Lantern Sea','Rye Gate']
export const careers=['farriers','weavers','shipwrights','bridge keepers','divers','bell founders']
export const mothers=['Noy','Pella','Ado','Gray Geese','Mistress Gant','Red Hen']
const desires=[
  ['We need grass well watered. You can keep a horse in a stable all its life if you bring the hay in, but you’ll never make a horse that way.',[0,1],[4,5]],
  ['A good high wind lays the fibres all one way. If you’ve ever picked dust out of a yard of cloth you’ll know how much it costs to write that word “good”.',[2,0],[2,3]],
  ['The children here learn the plumb line before they learn the alphabet. Give me trees to work with or a real sea to work on.',[1,3],[1,4]],
  ['The river will put down the first pier if you know where to look. Mind you, I have seen a bridge of six spans that went over a field of rye.',[0,3],[0,5]],
  ['A mile under the water you can see gold quite plainly. It is the only thing I can see well any more. In the sun I might grow dates.',[3,2],[0,1]],
  ['A good note runs a long way across flat ground. We’d settle for a good audience. I have heard about the singers in the vineyards.',[0,1],[2,3]]
]
const guides=[
  'Noy brings her old mare out of the stall and puts her hand under the creature’s belly. Almost at once there is an answering kick from the ground.',
  'Pella slides a needle through the black hair and catches a strand of white spun round it. When a mare begins to shed like this, the winter coat is growing inside someone else.',
  'Ado has been working by night on a crib. It is his first commission for a ship to be launched on dry ground.',
  'Gray Geese drives in a stake to mark the water. It rises twice each day. A second tide has come in under the first.',
  'Gant hands up two bells from the bottom of the lake. One answers when you hold it to your ear. The other answers when you put it down again.',
  'Red Hen has been counting for a week. She taps the rhythm on your wrist. A second, much faster beat runs under the first.'
]
const conditions=['Sound','Guard shattered','Town scattered']
export const migration=()=>({
  cradle:false,slate:ring.map(()=>-1),warrant:[-1,-1,-1,-1],candidate:-1,docket:'',carter:-1,
  packed:[],agreed:[],landed:false,portAt:-1,greeted:[],released:[],host:-1,quiet:false,
  escort:[],visits:[],exports:ring.map(()=>-1),school:[],kin:'',nameFoal:'',rides:0,roost:-1,
  lastStop:-1,firstHand:-1,record:99,training:false,patron:3,firstAid:false
})
export const hasRye=c=>!!(c.done('frontier:borough')&&c.state.flags.frontier?.land?.length)
export const tables=c=>hasRye(c)?[0,1,2,3,4]:[0,1,2,3]
export const atSite=(f,j)=>ring.filter(i=>f.slate[i]===j)
const champion=k=>k===3?'Ivet':flag[k]
const inside=(f,k,i)=>f.d.map[i]===k||f.d.map[i]===3&&home[i]===k||f.d.pass[k]&&claim[k]===i
const canPledge=(f,k,i)=>k===3||f.signed.includes(k)&&inside(f,k,i)
export const claims=(f,i)=>f.warrant.flatMap((x,k)=>x===i?[k]:[])
const route=(c,f,i)=>f.carter===i||c.done('frontier:mobile')&&f.slate[i]===4
const guild=(c,f,i)=>c.done('frontier:market')&&f.slate.includes(4)&&f.slate[i]!==4&&f.slate[i]>=0
const companions=(f,i)=>f.watch?.includes(i)?[...new Set([...desires[i][2],...f.watch.filter(j=>j!==i)])]:desires[i][2]
export function ballot(c,i,f=c.f){
  const site=f.slate[i]
  if(site<0)return {ok:false,n:0,line:'No destination.'}
  const allies=atSite(f,site).filter(x=>x!==i)
  const where=desires[i][1],who=companions(f,i)
  const land=where.includes(site)||site===4
  const company=allies.some(j=>who.includes(j))
  const kin=claims(f,i)
  const wagon=route(c,f,i)
  const convoy=home[i]===f.exile&&allies.some(j=>home[j]===f.exile)
  const broker=guild(c,f,i)&&!company&&who.some(j=>f.slate[j]===4)
  const n=Number(land)+Number(company||broker)+kin.length+Number(wagon)+Number(convoy)
  return {ok:n>=2,n,line:dot([land?'Good site':'Poor site',company?'Friend':broker?'Fair trade':'No friend',...kin.map(champion),wagon?'Carters':'',convoy?'Asylum':''])}
}
const veto=(c,f)=>ring.filter(i=>f.d.map[i]===3&&!ballot(c,i,f).ok)
const yes=(c,f)=>ring.filter(i=>ballot(c,i,f).ok)
const tally=(c,f)=>{
  const stopped=veto(c,f)
  return yes(c,f).length+'/6 votes'+(stopped.length?' · free veto '+list(stopped.map(i=>town[i])):'')
}
const row=(c,f,i)=>{
  const v=ballot(c,i,f)
  return dot([town[i],sites[f.slate[i]]||'unplaced',v.ok?'yes':f.d.map[i]===3?'veto':'no',v.line])
}
const roster=(c,f)=>tables(c).filter(j=>f.slate.includes(j)).map(j=>sites[j]+' · '+atSite(f,j).map(i=>town[i]+(ballot(c,i,f).ok?' ✓':' ×')).join(' + ')).join('\n')
const briefs=(f,i)=>'Wants '+desires[i][1].map(k=>sites[k]).join(' or ')+', with '+companions(f,i).map(k=>town[k]).join(' or ')+'.'
const available=f=>[...f.signed,3]
const full=f=>!f.slate.includes(-1)&&f.slate.every(j=>atSite(f,j).length===2)
const consents=c=>{
  const f=c.f
  if(!full(f))return 'Place all six in three pairs.'
  if(yes(c,f).length<4)return 'Four towns must consent.'
  if(veto(c,f).length)return 'Every free town must consent.'
  return ''
}
export const districts=f=>[...new Set(f.slate.filter(j=>j>=0))]
export const mapReport=f=>districts(f).map(j=>sites[j]+' · '+atSite(f,j).map(i=>town[i]).join(' + ')).join('\n')
export const wantWork=f=>ring.filter(i=>f.hits[i]&&!f.packed.includes(i))
export function aftermath(c,i){
  const f=c.f
  if(!f.end)return ''
  if(f.landed)return 'The old streets stand empty. The '+careers[i]+' live at '+sites[f.slate[i]]+' now.'
  if(f.packed.includes(i))return 'The houses of '+town[i]+' are bundled up in their own curtains. Everything is ready for the move.'
  return paragraphs([
    f.hits[i]===2?'Tents mark the outlines of the lost houses. The survivors have built a model of the town out of broken dishes.':f.hits[i]===1?'The old guardhouse has lost its roof. The town gathers under a sail.':'Every house is standing.',
    guides[i],f.cradle?mothers[i]+' · “'+desires[i][0]+'” '+briefs(f,i):''
  ])
}
export function pack(c,add,i){
  const f=c.f
  if(!f.cradle||f.landed||f.packed.includes(i))return
  const cost=f.hits[i]===2?{wood:1}:f.hits[i]?{cloth:1}:{}
  const ready=()=>{f.packed.push(i);c.log([
    'The last man out of the stable comes back for the flies. The horse, he says, will miss them.',
    'Pella winds her house up on the loom. A few more turns bring in the house next door.',
    'Ado slides a launching cradle under the shipyard. On a wave of knees the whole enterprise moves downhill.',
    'Gray Geese folds the bridges lengthwise. The road signs make good handles.',
    'The children come up in the bells. An old diver breathes dry air for the first time in eleven years.',
    'Red Hen packs the clappers separately. You can hear the sound of the sea for the first time in town.'
  ][i]+' '+town[i]+' can open for trade at once if it votes yes.')}
  if(f.hits[i]){
    const a=choose(add,'Uprooting')
    a('pack'+i,'Pack the survivors’ houses','Prepare before departure to avoid reconstruction at the destination.',ready,'',1,cost)
    a('work'+i,'Dismantle and carry by hand','The same work without materials.',ready,'',f.hits[i]*3)
  }
}
const fourth='The mare has a second heartbeat. Within a month she will lie down to foal and crush all six towns. For the first time in seven centuries somebody asks her if she would like to have them taken off. She nods.'
const mandate='Place two towns at each of three sites. Each needs two points to vote yes. A preferred site, a companion of choice and each warrant count one apiece. Need four votes and every free town. Revise until you ratify.'
const refugees=f=>ring.filter(i=>home[i]===f.exile)
const kept=f=>full(f)&&f.exile>=0&&new Set(refugees(f).map(i=>f.slate[i])).size===1
const exiles=f=>f.exile<0?'':'Promise to the '+flag[f.exile]+' train · '+refugees(f).map(i=>town[i]).join(' and ')+(kept(f)?' together. Both gain a point and the drivers give you their pennon.':' apart. Keep them together for a point each and a pennon. Break your word and both will protest on arrival.')
export function civicScene(c){
  const f=c.f,i=f.candidate
  if(!f.cradle)return paragraphs([fourth,'Invite the householders to a second conference. The signatures and offices you won still matter.'])
  if(f.docket==='assign')return paragraphs([
    mothers[i]+' · '+careers[i]+' of '+town[i]+' · '+flag[f.d.map[i]],'“'+desires[i][0]+'”',
    briefs(f,i)+' '+row(c,f,i),roster(c,f)
  ])
  if(f.docket==='warrants')return paragraphs([
    'Each signatory may sponsor one town it holds, a free home town or a town where it has passage. Ivet may sponsor any one. Multiple warrants can stack. A warrant obliges the town to keep a consulate before it can trade.',
    dot(available(f).map(k=>champion(k)+' → '+(town[f.warrant[k]]||'open'))),
    ring.map(j=>row(c,f,j)).join('\n')
  ])
  if(f.docket==='rules')return paragraphs([
    mandate,'Pick a town to place it. At a full site, exchange places with a resident instead. Companions need not like each other equally. Warrant holders can take their pledge with them.',
    'You can pack a war-damaged town on the mare before signing. Otherwise rebuild at the destination. Towns forced to move and towns with a warrant each have another task before opening for trade.',
    !hasRye(c)?'Open a square in the Walking Borough of Plover Basin to offer Rye Gate. Cross the Basin without resting for a carter who can serve any town.':'Rye Gate suits everyone. The Walking Borough can receive the two emigrant trades. '+(c.done('frontier:mobile')?'Rolling road grants both Rye families an extra carter.':c.done('frontier:market')?'Open fair lets a town count a friend at Rye wherever it settles.':c.done('frontier:haven')?'Hearthright rebuilds both Rye towns at once.':'A seventh-ward charter can change the vote.')
  ])
  if(f.docket==='ratify')return paragraphs([roster(c,f),tally(c,f),exiles(f),
    'Dissent · '+list(ring.filter(j=>!ballot(c,j).ok).map(j=>town[j]))+'. Orders bind these towns until their grievances are heard.',
    'Unpacked damage · '+list(wantWork(f).map(j=>town[j]))+'. Repair before or after the journey. This is the last chance to move anyone.',
    f.favour.includes(0)?'Departure closes unfinished embassy missions · '+list(seats.filter(k=>!f.favour[k]).map(k=>flag[k]))+'.':''
  ])
  return paragraphs([tally(c,f),roster(c,f),mandate,exiles(f)])
}
function transfer(c,f,i,j,other=-1){
  const next={...f,slate:f.slate.slice()}
  if(other>=0)next.slate[other]=f.slate[i]
  next.slate[i]=j
  return next
}
export function conference(c,add){
  const f=c.f,i=f.candidate
  const act=choose(add,'The fourth signature')
  if(!f.cradle){
    act('cradle','Call the householders','Negotiate a permanent new home for each town. Travel at will.',()=>{
      f.cradle=true;c.log(fourth+'\n\nThe printer sets out three empty cradles with two pillows in each. Six mothers sit down around the table. Ivet sits among them in her new blue dress. “I have never been here when something was born,” she says.')
    },'',1)
    return
  }
  const menu=(id,label,hint)=>act(id,label,hint,()=>{f.docket=id==='houses'?'':id;c.log(label+'.')})
  if(f.docket)menu('houses','Return to the householders','Keep the current plan.')
  if(!f.docket){
    const place=choose(add,'Households')
    for(const j of ring)place('choose'+j,town[j]+' · '+(sites[f.slate[j]]||'choose a home'),briefs(f,j)+' '+(f.packed.includes(j)?'Packed.':conditions[f.hits[j]]+'.'),()=>{
      f.candidate=j;f.docket='assign';c.log(mothers[j]+' · “'+desires[j][0]+'”')
    })
    menu('warrants','Issue or move warrants','One point per sponsor. Review each vote.')
    menu('rules','Read the articles','Voting, obligations, damage and the Walking Borough.')
    menu('ratify','Read the roll','Review before moving the towns.')
    return
  }
  if(f.docket==='assign'){
    for(const j of [...tables(c),-1])if(f.slate[i]!==j){
      const there=atSite(f,j)
      const swap=j!==-1&&there.length===2
      for(const other of swap?there:[-1]){
        const next=transfer(c,f,i,j,other)
        act('set'+j+(swap?'x'+other:''),j<0?'Withdraw '+town[i]:sites[j]+(swap?' · swap with '+town[other]:''),
          tally(c,next)+' · '+ballot(c,i,next).line,()=>{
          f.slate=next.slate;f.docket='';c.log(town[i]+' · '+(sites[j]||'unplaced')+'. '+tally(c,f))
        })
      }
    }
    return
  }
  if(f.docket==='warrants'){
    const patrons=choose(add,'Select a sponsor')
    for(const j of [...available(f),...(c.done('frontier:journey')?[4]:[])])if(f.patron!==j)patrons('patron'+j,j===4?'Basin carters':champion(j),'Choose where this sponsor will intervene.',()=>{
      f.patron=j;c.log('The clerk draws up a fresh warrant.')
    })
    for(const k of available(f).filter(x=>x===f.patron)){
      const promise=choose(add,champion(k)+' warrant')
      for(const j of [...ring,-1])if(j!==f.warrant[k]&&(j<0||canPledge(f,k,j))){
        const next={...f,warrant:f.warrant.slice()};next.warrant[k]=j
        promise('writ'+k+'x'+j,champion(k)+' · '+(town[j]||'withdraw'),tally(c,next),()=>{
          f.warrant=next.warrant;c.log(champion(k)+' · '+(town[j]||'withdrawn')+'. '+tally(c,f))
        })
      }
    }
    if(f.patron===4&&c.done('frontier:journey')){
      const wagon=choose(add,'Carters of Plover Basin')
      for(const j of [...ring,-1])if(f.carter!==j)wagon('wagon'+j,'Carters · '+(town[j]||'withdraw'),tally(c,{...f,carter:j})+'. One point without a consulate.',()=>{
        f.carter=j;c.log('The carriers lift the yoke between them. '+tally(c,f))
      })
    }
    return
  }
  if(f.docket==='ratify'){
    act('depart','Move the six towns','Permanent. Open the new posts at their destinations.',()=>{
      f.agreed=yes(c,f);f.landed=true;f.docket=''
      c.mark('move','Lifted the six towns off the mare')
      if(f.agreed.length===6)c.mark('chorus','Moved six towns by unanimous consent')
      if(kept(f)){
        c.mark('asylum','Kept the road families of the '+flag[f.exile]+' together')
        c.give('truceBannerCloth')
        c.log('The drivers lead the people from the first town to the second and then the people from the second to the first. It takes a little while for them to believe it is such a short walk. They give you the pennon they followed here.')
      }else if(f.exile>=0){
        f.agreed=f.agreed.filter(i=>home[i]!==f.exile)
        c.log('When the train divides at the fork, the youngest driver calls you by name. Word of the broken promise travels along both roads.')
      }
      if(f.slate.includes(4)){
        c.mark('rye','Brought two towns to the Walking Borough')
        for(const j of atSite(f,4)){
          c.mark('rye'+j,'Gave '+town[j]+' a home at Rye Gate')
          if(c.done('frontier:haven')&&!f.packed.includes(j))f.packed.push(j)
        }
      }
      c.xp('heart',3);c.log('The people of the Sorrel Sea come forward in a line. A carpenter gets under the corner of a house and counts to three. As if at the word of a general the whole enormous column takes one staggering step and is away.\n\nAt the back a young man carries a chimney with a stork still nesting on it. Ivet runs after him, her hands cupped under the eaves.\n\n'+mapReport(f))
    },consents(c),4)
  }
}
