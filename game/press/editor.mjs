// Editorial model. Issues are immutable snapshots for the archive. A legal
// supplement stays separate so that one can reread the article as first printed.
import {leads} from './notes.mjs'
import {carriers,special,damages,accepts} from './war.mjs'
import {approach,arrival} from './company.mjs'
import {answers} from './replies.mjs'
import {wards,files,wires,letters} from './copy.mjs'

export const office='pressRoom'
export const bench='pressBench'
export const vault='pressCistern'
export const discovered=(f,k)=>f.know.includes(k)
const notebook=k=>leads[k][1]
const witness=k=>leads[k][5]
const names=Object.keys(leads)
const stories=Object.keys(files)
const ordinal=f=>f.issues.length+1
const beat=i=>wards[i][0]
const leader=x=>x<0?'Vetch':x>0?'Ord':'open'
const branch=(s,x)=>files[s].sides[x===-1?0:1]
const headline=(s,x)=>x===0?files[s].heading:branch(s,x)[1]
const basis=(s,x)=>x===0?'':branch(s,x)[0]
export const hasCase=(f,s)=>f.issues.some(e=>e.story===s)
export const certified=(f,s)=>f.issues.some(e=>e.story===s&&e.state==='upheld')
const ready=(f,s)=>files[s].evidence.filter(k=>discovered(f,k))
const unused=(f,s)=>!hasCase(f,s)&&ready(f,s).length
const pending=f=>f.issues.at(-1)
const onWires=c=>wires.filter(([m])=>c.done(m)&&!c.f.issues.some(e=>e.wire===m))
const dispatch=m=>wires.find(a=>a[0]===m)
const districts=wards.map((_,i)=>i)
const menu=(add,id,label,group,fn,hint='',disabled='')=>add(id,label,{hours:0,group,hint,disabled},fn)
const trust=(f,n)=>{f.trust=Math.max(0,Math.min(6,f.trust+n))}
const blank=()=>({story:'',angle:0,copy:[],mask:true,wire:'',route:-1,run:'local'})
const updates={
  court:'bar:admitted',ink:'atlas:finish',free:'heist:trial',still:'library:editor',
  brass:'words:graduate',fen:'fen:compact',under:'below:rescue',spire:'silk:union',high:'crag:first',
  clock:'loop:tomorrow',pressCistern:'deep:atlas',pressBench:'library:founder',jade:'sail:charted'
}
const trail=(f,k)=>!discovered(f,k)&&leads[k][2].split(' ').some(a=>a==='poll'?!!f.vote:discovered(f,a))
export const openVault=f=>['gear','treaty','mould','bath'].some(k=>discovered(f,k))
const pageGroup='Paper'
function desk(c,tab,message){
  c.f.tab=tab
  c.f.page=0
  c.log(message)
}
const formatTrail=(c,k)=>notebook(k)+' · '+c.place(leads[k][0]).name
const chunk=(c,add,list,each)=>{
  const f=c.f, page=f.page*6<list.length?f.page:0
  list.slice(page*6,page*6+6).forEach(each)
  if(list.length>6)menu(add,'next','Next six ('+(page+1)+'/'+Math.ceil(list.length/6)+')',pageGroup,()=>{
    f.page=(page+1)%Math.ceil(list.length/6)
    c.log('The next page is almost too thin to turn without wetting a finger.')
  })
}
// Earned translations count as independent evidence only if selected on
// the printing stone. The imprimatur is frozen with the printed article.
const tongue={bath:'bank',clerk:'bank',visitor:'bank',bell:'pit',eye:'pit',aide:'sea',kin:'sea',partner:'sea'}
function point(f,k,mask=f.draft.mask,translation=f.draft.translation){
  return witness(k)&&(!mask||k===translation)?2:1
}
const total=(f,e)=>e.copy.reduce((n,k)=>n+point(f,k,e.mask,e.translation||''),0)
const shortage=(f,e)=>{
  const key=basis(e.story,e.angle)
  // Supplements are anonymous even if a name or certification was lifted
  // from the stone before the original went to press.
  const rest=3-total(f,e)-(e.late?.length||0)
  return [key&&!e.copy.includes(key)&&!e.late?.includes(key)?'missing “'+notebook(key)+'”':'',rest>0?'short by '+rest+' proof':''].filter(Boolean).join(' and ')
}
const connected=(f,k)=>stories.filter(s=>files[s].evidence.includes(k)).map(s=>files[s].name).join(' · ')

export function record(c,k){
  const f=c.f, note=leads[k]
  const terms=approach(c,k)
  if(terms){
    if(terms.mode==='ally')f.shelter.push(k)
    c.log(terms.words+'\n\n'+terms.hint)
  }
  f.know.push(k)
  if(f.trail===k)f.trail=''
  c.xp(witness(k)?'heart':'lore')
  const tips=names.filter(t=>leads[t][2].split(' ').includes(k)&&trail(f,t))
  const warning=witness(k)&&!f.shelter.includes(k)?'\n\nOff the record. If named without protection, '+witness(k)[0]+' will be '+witness(k)[2]+'.':''
  c.log(note[4]+warning+'\n\nFiled under “'+connected(f,k)+'”.'+(tips.length?' Leads — '+tips.map(t=>formatTrail(c,t)).join(' • '):''))
}
export function field(c,add){
  const f=c.f
  for(const k of f.burn){
    if(leads[k][0]!==c.at||f.mended.includes(k)||f.replies[k])continue
    const [name]=witness(k)
    add('hear'+k,'Hear '+name+'’s reply',{group:'Right of reply',hint:'They want space in the paper. Read the letter before deciding. You can still pay restitution.'},()=>{
      f.replies[k]='held'
      c.log(witness(k)[3]+'\n\n“For your next sheet. Every word.”\n\n'+answers[k][1]+'\n\nAt the Little Gull, open Protect or help sources to decide.')
    })
  }
  for(const k of names){
    const [at,title]=leads[k]
    if(at!==c.at||!trail(f,k))continue
    const free=c.done(updates[c.at]||'press:none')||k==='order'&&c.past==='siege'
    const terms=approach(c,k)
    add('ask'+k,title,{group:'Little Gull · '+connected(f,k),hours:terms.hours??(free?0:1),hint:terms.hint||'Gather a '+(witness(k)?'confidential account.':'new exhibit.')+(free?' Your earlier work here gets you straight in.':'')},()=>record(c,k))
  }
}
const printer=f=>f.burn.includes('partner')&&!f.mended.includes('partner')
const reach=(f,e)=>[...new Set([files[e.story].ward,e.route,e.wire?dispatch(e.wire)[1]:-1,...(e.outlets??carriers(f))])].filter(i=>i>=0)
const affected=(f,e)=>e.run==='extra'?districts:reach(f,e)
const doorstep=e=>e.route>=0?e.route:files[e.story].ward
const result=(f,e,success)=>{
  const a=affected(f,e)
  return f.seats.map((x,i)=>{
    if(!a.includes(i)||!e.angle)return x
    const n=success?1+(e.run==='hand'&&i===doorstep(e)?1:0):1
    return Math.max(-4,Math.min(4,x+n*e.angle))
  })
}
export const mandate=f=>f.seats.filter(x=>x>=0).length
export const leaning=seats=>seats.map((x,i)=>beat(i)+' '+(x>0?'+':'')+x).join(' · ')
const baseFare=(c,e)=>4+c.f.trust+(e.wire?(c.past==='court'?5:3):0)+(e.run==='extra'?4:0)-(c.f.law.land==='deeds'?2:0)-damages(c.f)
const cost=(c,e)=>e.run==='hand'?{coin:c.past==='chart'?1:2}:e.run==='extra'?{ink:1,cloth:1}:{}
const copyLine=(f,e,k)=>{
  const w=witness(k)
  const by=w?(e.mask?(e.translation===k?'Certified translation · name withheld':'From a confidential source'):w[0]+', '+w[1]):notebook(k)
  return by+' — '+leads[k][3]
}
function edition(f,e){
  const s=e.story, x=e.angle, j=files[s]
  const wire=dispatch(e.wire)
  return ['THE LITTLE GULL   ·   No. '+(e.number||ordinal(f))+'   ·   '+beat(j.ward),
    headline(s,x),j.intro,...e.copy.map(k=>copyLine(f,e,k)),
    x?'From the editor — '+branch(s,x)[2]:'',
    wire?'From '+beat(wire[1])+'’s postbag — '+wire[2]+'\n\n'+wire[3]:'',
    e.state==='withdrawn'?'WITHDRAWN · Insufficient support for our original report.':'',
    e.state==='settled'?'Private settlement. No independent finding was made.':'',
    e.late?.length?'Supplement — '+e.late.map(k=>copyLine(f,{mask:true},k)).join(' '):'',
    e.reply?'Right of reply · '+witness(e.reply)[0]+'\n'+answers[e.reply][1]:''
  ].filter(Boolean).join('\n\n')
}
function expose(c,e){
  if(e.mask)return
  for(const k of e.copy){
    if(!witness(k))continue
    if(c.f.shelter.includes(k)){
      c.log(witness(k)[0]+' leaves under escort before the men with warrants can find the house.')
    }else{
      c.f.burn.push(k)
      trust(c.f,-1)
      c.log(witness(k)[3]+' Trust falls by one. Visit '+c.place(leads[k][0]).name+' to hear their reply or arrange restitution at the press.')
    }
  }
}
function finish(c,e,outcome){
  const f=c.f
  const success=outcome==='upheld'
  e.state=outcome
  if(outcome!=='withdrawn')f.seats=result(f,e,success)
  trust(f,success?(e.angle?1:e.run==='hand'?3:2):outcome==='withdrawn'?-1:-2)
  if(success)c.mark(e.story,'Stood up the story of '+files[e.story].name)
  const reaction=outcome==='withdrawn'?'You take the forme to pieces and put an apology in the window where the bill for the paper used to be.':
    outcome==='settled'?'The visitors draw a line under their bill. At the bookstalls the original report stands, without a finding in its favour.':
    e.angle?branch(e.story,e.angle)[3]:
    letters[e.story]
  c.log('Letters to the Little Gull · '+files[e.story].name+'\n\n'+reaction+'\n\nTrust '+f.trust+'/6. '+leaning(f.seats)+'.'+
    (f.issues.length===3?' Parliament of the Sounding is ready to vote.':''))
  if(f.issues.filter(i=>i.state==='upheld').length===stories.length){
    c.mark('record','Put every Little Gull investigation on the record')
    c.give('pressType')
    c.log('A head from each ward comes through the doorway, then the bodies at a slight angle, then a little man carrying a cushion. On it a complete alphabet of gold. “We’ve read the lot,” he says. “We’ve brought these in case there’s more.”')
  }
}
export function tick(c,from,to){
  const f=c.f
  if(!f.start||!f.due||to<f.due)return
  f.due=0
  const e=pending(f), reason=shortage(f,e)
  if(reason){
    e.state='challenged'
    f.dispute=true
    c.log('An injunction against the Little Gull. “'+headline(e.story,e.angle)+'” is '+reason+'. Near the steps they are waiting for another sheet. Supply the missing evidence or settle at the office.')
  }else finish(c,e,'upheld')
}

function print(c,hours){
  const f=c.f, e=f.draft
  e.outlets=carriers(f)
  const fare=baseFare(c,e)
  e.number=ordinal(f)
  e.state='out'
  e.late=[]
  f.issues.push(e)
  f.draft=blank()
  f.tab='desk'
  f.due=c.hour+hours+4
  c.give('coin',fare)
  c.xp('craft',2)
  c.mark('issue','Published the Little Gull')
  c.log('You send the great screw down. A tremor from the boards travels through the street and through every house with its lamp still lit. The hawkers pay '+fare+' coin for the bundle. Letters due four hours after printing.')
  expose(c,e)
  c.log(edition(f,e))
}

function dispute(c,add){
  const f=c.f,e=pending(f), j=files[e.story]
  const g='Answer the injunction'
  const missing=shortage(f,e)
  if(!missing){
    add('defend','File the proof supplement',{group:g},()=>{
      f.dispute=false
      c.xp('guile',2)
      c.mark('appeal','Defeated an injunction with new reporting')
      c.log('The court clerk hammers your supplement on top of the notice. You can still see the red edge of the old document round the new like the rind of a cheese.')
      finish(c,e,'upheld')
    })
  }else {
    for(const k of j.evidence){
      if(e.copy.includes(k)||e.late.includes(k))continue
      menu(add,'late'+k,'Append “'+notebook(k)+'”',g,()=>{
        e.late.push(k)
        c.log(copyLine(f,{mask:true},k))
      },'+1 proof. Extra testimony stays anonymous.',discovered(f,k)?'':'Still to report at '+c.place(leads[k][0]).name)
    }
    add('settle','Settle out of court',{cost:{coin:8},group:g,hint:'Lose 2 trust. Keep the one-step political shift, no finding.'},()=>{
      f.dispute=false
      finish(c,e,'settled')
    })
    menu(add,'retract','Retract the story',g,()=>{
      f.dispute=false
      finish(c,e,'withdrawn')
    },'Lose 1 trust, drop the political effect. This file closes.')
  }
}
function shelter(c,k){
  const f=c.f
  const discount=c.past==='field'||c.rank('heart')>=3||c.done('heist:mercy')||c.done('bar:counsel')
  return discount?3:6
}
function protection(c,add,k){
  const f=c.f,[name,job,risk]=witness(k)
  if(f.shelter.includes(k)||f.mended.includes(k))return
  const g='Sources'
  if(f.burn.includes(k)){
    const held=f.replies[k]==='held'
    if(held){
      const e=f.issues.find(e=>e.copy.includes(k)),ward=files[e.story].ward
      const [direction,letter,after]=answers[k]
      const swing=Math.max(-4,Math.min(4,f.seats[ward]+direction))
      menu(add,'reread'+k,'Read '+name+'’s letter',g,()=>c.log(letter))
      add('reply'+k,'Print '+name+'’s reply in full',{group:g,hours:3,cost:{ink:1},
        disabled:f.due||f.dispute?'Finish the current issue first.':'',
        hint:'Restore 1 trust. '+beat(ward)+' moves towards '+leader(direction)+' ('+f.seats[ward]+' → '+swing+'). The original finding stands.'},()=>{
        e.reply=k
        f.replies[k]='printed'
        f.mended.push(k)
        f.seats[ward]=swing
        trust(f,1)
        c.xp('heart',2)
        c.mark('reply'+k,'Gave '+name+' the right of reply')
        c.log(letter+'\n\n'+after+'\n\nTrust '+f.trust+'/6. '+leaning(f.seats)+'.')
      })
    }
    add('mend'+k,'Stand by '+name,{group:g,hours:2,cost:{coin:8},
      hint:'Fund a new start. Recover 1 trust.'+(k==='partner'?' Restore the regular press speed.':'')+(held?' Return their letter unpublished.':' Or hear their reply at '+c.place(leads[k][0]).name+'.')},()=>{
      f.mended.push(k)
      if(held)f.replies[k]='returned'
      trust(f,1)
      c.xp('heart',2)
      c.log(mend[k])
    })
    return
  }
  if(hasCase(f,stories.find(s=>files[s].evidence.includes(k))))return
  add('save'+k,'Protect '+name,{group:g,cost:{coin:shelter(c,k)},
    hint:'This '+job+' could be '+risk+'. Pay before naming. Heart 3, mercy in the heist or counsel at court halves the cost.'},()=>{
    f.shelter.push(k)
    c.log('A place in the last boat, wages paid ahead and a new name if wanted. You fold the receipt as small as a pea and give it to '+name+'.')
  })
}
const mend={
  bath:'A row of new tubs down by the Tail, the boys sitting on the front step in clean shirts with prints of the same old swan on the pockets.',
  bell:'A fine in lieu of detention. Gin’s ferrets make it out into the yard before him, as if the bag from which they came were tied to the latch of the door.',
  clerk:'A large house let by the year. The clerk arranges his family in the rooms very carefully and for the first time in his life draws a map of a place he lives in.',
  eye:'You order a model of the coast from Moss, with a contract to exhibit it permanently in the lobby. The notice names her as the engineer.',
  aide:'A subscription for as many baths as the old sailor can reasonably expect to take. Cleaned of its tarnish the medal turns out to be very fine gold.',
  kin:'Lu buys a narrow boat and sets off after the fleet. In the pocket of her jacket the sound of two sets of bones being shaken together.',
  visitor:'A room at the border with an upstairs window well above the height of the curtain. A woman with white hair is looking through the glass at a hand on the far side.',
  partner:'Elver buys back the second half of the screw in her own name. As a partner she may turn it as fast as she likes. She gives you a key to the street.'
}
export function onTheRoad(c){
  const f=c.f
  if(!f.start)return
  return f.know.filter(k=>witness(k)&&leads[k][0]===c.at&&!f.shelter.includes(k)&&hasCase(f,stories.find(s=>files[s].evidence.includes(k))))
    .map(k=>f.replies[k]==='printed'?answers[k][2]:f.mended.includes(k)?mend[k]:witness(k)[f.burn.includes(k)?3:4]).join('\n\n')
}
const jobs='At the press'
export function pages(c,add){
  const f=c.f, d=f.draft
  const home=()=>desk(c,'desk','A bell tinkles as you lean on the counter. The dog under the press stirs, turns round and lies down again.')
  const back=()=>menu(add,'back','Back to the counter',pageGroup,home)
  if(f.tab==='desk'){
    if(f.dispute)dispute(c,add)
    if(!f.dispute&&!f.due&&(f.vote||f.issues.length<3))menu(add,'compose',d.story?'Resume issue '+ordinal(f):'Make up issue '+ordinal(f),jobs,
      ()=>desk(c,d.story?'layout':'stories','You spread a square of white cloth over the stone and lay out the slips of copy.'),
      'Pick a file, a headline, evidence and a delivery route.',stories.some(s=>unused(f,s))?'':'Follow another lead first.')
    menu(add,'leads','Trace the leads',jobs,()=>desk(c,'leads','The fore edge of each notebook is cut away where a thumb will find it.'),'Select a destination to track in your journal.')
    menu(add,'notes','Read your notebook',jobs,()=>desk(c,'notes','All your field notes, with the names kept out of the published editions.'))
    if(f.know.some(witness))menu(add,'people','Protect or help sources',jobs,()=>desk(c,'people','A name in print can cost a person everything. Advance money is kept in a blue box.'))
    if(f.issues.length)menu(add,'old','Read back issues',jobs,()=>desk(c,'old','The files go all the way down the length of the building.'))
    add('job','Set a sheet of small ads',{group:jobs,hours:2,hint:'Earn 5 coin. Keep your paper independent.'},()=>{
      c.xp('craft')
      c.give('coin',5)
      c.log(c.pick([
        'FOR SALE. An excellent second-hand pair of shore legs. May be seen any evening hanging outside the slipway office. Your share of the fees is five coin.',
        'WILL THE LADY with the green umbrella kindly repeat her proposal of Tuesday last during an interval in the rain? The gentleman pays five coin in small change.',
        'SITUATION wanted as clerk. Able to stand in twelve inches of water all day and answer questions as to the exact depth. Five coin, still wet.'
      ]))
    })
    return
  }
  back()
  if(f.tab==='leads'){
    if(f.trail)menu(add,'forget','Stop tracking',pageGroup,()=>{f.trail='';home()})
    chunk(c,add,names.filter(k=>trail(f,k)),k=>{
      menu(add,'track'+k,formatTrail(c,k),'Leads',()=>{
        f.trail=k
        desk(c,'desk','A line drawn in red pencil to '+c.place(leads[k][0]).name+'.')
      },connected(f,k))
    })
  }
  if(f.tab==='notes'){
    chunk(c,add,f.know,k=>menu(add,'note'+k,notebook(k),'Notebook',()=>c.log(leads[k][4]),connected(f,k)))
  }
  if(f.tab==='old'){
    chunk(c,add,f.issues,e=>menu(add,'archive'+e.number,e.number+'. '+headline(e.story,e.angle),'Back issues',()=>c.log(edition(f,e)),e.state))
  }
  if(f.tab==='people'){
    for(const k of f.know.filter(witness))protection(c,add,k)
  }
  if(f.tab==='stories'){
    for(const s of stories.filter(s=>unused(f,s))){
      const j=files[s]
      menu(add,'file'+s,j.name,j.evidence.some(k=>leads[k][2]==='poll')?'The visitors':'Investigation',()=>{
        if(s!==d.story)f.draft={...blank(),story:s,wire:d.wire}
        desk(c,'layout',j.intro+'\n\nA free delivery goes to '+beat(j.ward)+'.')
      },ready(f,s).length+'/4 sources · '+beat(j.ward))
    }
  }
  if(f.tab==='wire'){
    menu(add,'layout','Return to the stone',pageGroup,()=>desk(c,'layout','The loose slips go back in the bag.'))
    if(d.wire)menu(add,'clearwire','Lift the dispatch',pageGroup,()=>{
      d.wire=''
      desk(c,'layout','The second column goes back in the bag.')
    })
    chunk(c,add,onWires(c),([m,i,h,t])=>{
      menu(add,'wire'+m,h,'Dispatches',()=>{
        d.wire=m
        desk(c,'layout',h+'\n\n'+t)
      },'Also send to '+beat(i)+'. Earn '+(c.past==='court'?5:3)+' more coin.')
    })
  }
  if(f.tab==='layout')layout(c,add,d)
}

function layout(c,add,d){
  const f=c.f,s=d.story,j=files[s],reason=shortage(f,d)
  const proof='Choose up to three exhibits', news='At the stone'
  // Select the shortest safe proof without touching the headline, press run,
  // dispatch, route or decision to publish. Prefer the requested headline's
  // source. A cooperating local paper can corroborate a confidential account.
  const found=ready(f,s),key=basis(s,d.angle)
  const signed=found.find(k=>witness(k)&&(d.translation===k||accepts(f,k)))
  const selection=[...new Set([key,signed,...found.filter(k=>!witness(k)),...found].filter(k=>found.includes(k)))].slice(0,signed?2:3)
  const complete={...d,mask:true,copy:selection,translation:signed||''}
  if((reason||!d.mask)&&!shortage(f,complete)){
    menu(add,'safecopy','Set a complete anonymous proof',news,()=>{
      Object.assign(d,complete)
      c.log('All names withheld. '+(signed?'The second account is certified. ':'')+'\n\n'+edition(f,d))
    },'Replace the exhibits with '+selection.map(notebook).join(' and ')+'. Keep your headline and delivery choices. Review before printing.')
  }
  menu(add,'another','Change the front page',news,()=>desk(c,'stories','The original stays on the stone until you choose another file.'))
  menu(add,'preview','Read the proof',news,()=>c.log(edition(f,d)))
  if(onWires(c).length)menu(add,'wire','Choose a dispatch',news,()=>desk(c,'wire','News of your other adventures, ready to run beside the leading article.'))
  for(const x of [-1,0,1]){
    if(x===d.angle)continue
    const k=basis(s,x)
    menu(add,'head'+x,headline(s,x),'Headline',()=>{
      d.angle=x
      c.log(headline(s,x)+'\n\n'+(x?branch(s,x)[2]:j.intro))
    },x?'Back '+leader(x)+'. Needs “'+notebook(k)+'” at '+c.place(leads[k][0]).name+'.':'Report straight. Earn '+(d.run==='hand'?3:2)+' trust if upheld, no shift in the vote.')
  }
  for(const k of j.evidence){
    const inCopy=d.copy.includes(k)
    const title=notebook(k)
    const found=discovered(f,k)
    menu(add,'use'+k,(inCopy?'Lift ':'Set ')+title,proof,()=>{
      if(inCopy){
        d.copy=d.copy.filter(a=>a!==k)
        if(witness(k))d.mask=true
      }
      else d.copy.push(k)
      c.log((inCopy?'Lifted. ':'Set. ')+copyLine(f,d,k))
    },found?point(f,k)+' proof · '+leads[k][3]:'Look in '+c.place(leads[k][0]).name,
      !found?'Not filed yet':!inCopy&&d.copy.length>=3?'Lift an exhibit to make space':'')
  }
  for(const k of d.copy.filter(witness)){
    const [name,,risk]=witness(k)
    if(accepts(f,k)&&d.translation!==k)menu(add,'backer','Ask the independent paper to corroborate',proof,()=>{
      d.translation=k
      d.mask=true
      c.log('A second report, stamped with the seal of a print shop run by its workers. The details agree down to the time of day. Both sources remain unnamed.')
    },'Two proof for the anonymous testimony.')
    if(c.done('archive:'+tongue[k])&&d.translation!==k)add('translate','Certify an anonymous translation',{group:proof,hours:c.rank('lore')>=5?0:1,
      hint:'Use your interpreter’s certificate. The anonymous account is worth two proof.'},()=>{
      d.translation=k
      d.mask=true
      c.log('You take down the account a second time in the witness’s own words. Tib sends over the stamp of the school. The court can compare the texts without ever having to see a signature.')
    })
    menu(add,'mask',d.mask?'Name '+name:'Withhold the name',proof,()=>{
      d.mask=!d.mask
      c.log(d.mask?'The tip of a knife lifts a line out of the block.':copyLine(f,d,k))
    },d.mask?(d.translation===k?'No extra proof. ':'Gain one proof. ')+(f.shelter.includes(k)?'Protected in advance.':'Without advance protection this person will be '+risk+'.'):(d.translation===k?'Keep both proof. ':'Lose one proof. ')+'Keep your source safe.')
    protection(c,add,k)
  }
  const routes='Hawkers'
  for(const i of districts)if(i!==d.route)menu(add,'route'+i,'Send to '+beat(i),routes,()=>{
    d.route=i
    c.log(wards[i][2])
  },beat(i)+' currently '+f.seats[i]+'. '+(reach(f,{...d,route:-1}).includes(i)?'Already on the list.':'Additional delivery.'))
  const options={
    local:['Local run','Deliver to your list. No extra cost.'],
    hand:['Knock on every door',(c.past==='chart'?'One coin. ':'Two coin. ')+'Double shift in '+beat(doorstep(d))+' for an upheld partisan headline, 3 trust for an upheld straight report. Choose hawkers to change wards.'],
    extra:['Print a special edition',(f.warEnd==='empire'?'The house pays. ':'Ink and cloth. ')+'Send to every ward and earn four more coin.']
  }
  for(const [id,[label,hint]] of Object.entries(options))if(id!==d.run)menu(add,'run'+id,label,'Print run',()=>{
    d.run=id
    c.log(label+'. '+hint)
  },hint)
  const issue=add('print','Print issue '+ordinal(f),{group:news,hours:2+Number(printer(f)),cost:special(f,d)?{}:cost(c,d),
    disabled:d.copy.length?'':'Set at least one exhibit.',
    hint:'Earn '+baseFare(c,d)+' coin. File closes once printed. '+(reason?'An injunction is certain. You can follow up at the office.':'Ready for release.')},()=>print(c,issue.hours))
}
export function start(c){
  Object.assign(c.f,{start:true,know:[],tab:'desk',page:0,draft:blank(),trail:'',trust:2,issues:[],
    burn:[],mended:[],shelter:[],seats:wards.map(w=>w[1]),due:0,dispute:false})
  c.give('pressCard')
  c.mark('publisher','Took charge of the Little Gull')
  c.log('“The Sounding is this strip of land and the folk on it,” says Elver. “Plenty of kings up the river. Here we have to elect our own government. Five wards get a seat each. The men and women walk up either side of a line on the wet sand. It remembers every step.”\n\n“Captain Ord and the old rescue service have three. Marin Vetch and the reform fleet have two. We’ve got three editions before Parliament takes the vote. One paper might swing the lot.” She tips out a drawer of good type onto a tray. “It’s yours. I’ve had a bellyful of decisions.”')
  arrival(c)
  record(c,'sole')
}
export function deskScene(c){
  const f=c.f,d=f.draft
  const them='Positive and zero vote for Ord. Negative votes go to Vetch.'
  if(f.tab==='layout'){
    const reason=shortage(f,d), w=d.copy.find(witness)
    return 'No. '+ordinal(f)+' · '+headline(d.story,d.angle)+' · '+(d.angle?leader(d.angle):'straight report')+'\n\n'+
      'Set '+(d.copy.map(notebook).join(', ')||'nothing yet')+'. Proof '+total(f,d)+'/3. '+(reason?'Injunction if printed — '+reason+'.':'Evidence complete.')+
      (w?' '+(d.mask?'Anonymous.':f.shelter.includes(w)?'Named and protected.':'Name exposed! '+witness(w)[0]+' will be '+witness(w)[2]+'.'):'')+
      (d.wire?' Also running “'+dispatch(d.wire)[2]+'”.':'')+'\n\n'+
      'Run '+d.run+' to '+affected(f,d).map(beat).join(', ')+'. '+(d.run==='hand'?'Doors in '+beat(doorstep(d))+'. '+(d.angle?'':'Gain 3 trust if upheld. '):d.route>=0?'Hawkers at '+beat(d.route)+'. ':'')+'If upheld — '+leaning(result(f,d,true))+'. '+them
  }
  if(f.tab==='people')return 'Keep names out of print or put money aside before publication. '+(f.shelter.length?'Protected · '+f.shelter.map(k=>witness(k)[0]).join(', ')+'. ':'')+'In need · '+(f.burn.filter(k=>!f.mended.includes(k)).map(k=>witness(k)[0]).join(', ')||'none')+'.'
  if(f.tab==='leads')return 'Follow a lead in person even without tracking it. The reservoir is under the pier at the Lettered Coast. '+names.filter(k=>trail(f,k)).length+' leads open.'
  if(f.tab==='wire')return 'A dispatch earns '+(c.past==='court'?5:3)+' extra coin and delivers the paper to another district. Each can only run once.'
  if(f.tab==='stories')return 'Any file with an exhibit is printable once. Collect three proof for a clean run. Your political headline will ask for one particular exhibit among them.'
  const last=pending(f)
  const state=f.dispute?'Injunction · '+(shortage(f,last)||'ready to challenge in court')+'.':
    f.due?'Letters in '+(f.due-c.hour)+'h.':f.final==='wards'?'The five wards rotate the chair in Parliament.':f.vote?'Parliament sits. '+(f.vote>0?'Ord':'Vetch')+' governs.':f.issues.length===3?'Take the confidence vote in Parliament.':3-f.issues.length+' editions until the confidence vote.'
  return state+' Trust '+f.trust+'/6 · '+f.issues.length+' of '+stories.length+' files printed · '+f.know.length+' of '+names.length+' exhibits found. '+(printer(f)?'Elver is barred. Printing takes an extra hour. ':'')+
    '\n\n'+leaning(f.seats)+'. '+them+(onWires(c).length?' '+onWires(c).length+' dispatches available from your adventures.':'')
}
export function leadText(c){
  const f=c.f
  if(!f.start)return ''
  if(f.trail)return 'Follow “'+formatTrail(c,f.trail)+'”.'
  if(f.dispute)return 'Answer the Little Gull injunction at the office.'
  if(f.due)return 'The hawkers will have replies in '+(f.due-c.hour)+'h.'
  if(!f.vote)return f.issues.length===3?'Take a vote in Parliament beside the Little Gull.':'Find leads at the Little Gull off the Lettered Coast. '+(3-f.issues.length)+' editions to the vote.'
  return ''
}
