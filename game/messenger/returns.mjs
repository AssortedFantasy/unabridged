// A report is unverified copy. A correction formally changes one receiving
// office's instructions. Re-check at delivery, never certify an obsolete
// edition that was still accurate on the day it entered the mail.
import {gazette,version,wording} from './editions.mjs'
import {title,send,depart,onDay} from './roads.mjs'
import {fast,read,voice} from './bench.mjs'
const pending=(f,k)=>f.mail.some(b=>b.kind==='erratum'&&b.file===k)
const published=(f,k)=>f.copies[k]?.edition||0
const stale=(c,k)=>version(c,k)>published(c.f,k)
const changes=c=>Object.keys(gazette).filter(k=>version(c,k)>0)
export const backlog=c=>changes(c).filter(k=>stale(c,k)&&!pending(c.f,k))
function evidence(c,k) {
  const f=c.f
  if(c.at===k)return 'You are at the issuing office.'
  if(f.clippings[k]?.edition===version(c,k))return 'The dated report in your book is current.'
  if(c.job==='oath')return 'You can swear to your own deed as a professional witness.'
  if(c.job==='folio')return 'As a copyist you can certify your entry in the Journal.'
  if(c.done('bar:law5'))return 'The ruling on notice lets you attest to delivery in person.'
  return ''
}
const role=(c)=>{
  if(c.job==='folio')return 'The clerk knows your hand. You are trusted to compare the two copies without the expense of an extra reader.'
  if(c.job==='oath')return 'There is space on the sheet for the witness and the witness’s bond. The latter has been struck out for you.'
  if(c.past==='cell')return 'As you begin to sign the whole row goes quiet. You have signed on this kind of line before. The clerk passes you a second sheet. “Make a copy for yourself as well.”'
  if(c.past==='chart')return 'You recognise the little hooks at the ends of the station names. They mark an address subject to change.'
  if(c.past==='field')return 'The clerk takes your hands for a farmer’s and marks a loaf to come with your receipt. “Long way to come for a mistake somebody else made.”'
  return 'The clerk offers a pen and a strip of paper on which to try it.'
}
const signature=(c,mode)=>{
  if(mode==='private')return 'For the householder alone. Seal checked by '+c.name+'.'
  if(c.job==='folio')return 'Two true copies in the hand of '+c.name+'.'
  if(c.job==='oath')return 'Seen and sworn to by '+c.name+'.'
  return 'For display at the office. Signed '+c.name+'.'
}
export function outOfDate(c,k,x) {
  if(!gazette[k]||x?.edition===undefined||x.edition>=version(c,k))return ''
  return 'An old issue. The notice about '+gazette[k].heading.toLowerCase()+' has since changed. The dated appeal below keeps its original terms.'
}

export function receipt(c,b,h) {
  const f=c.f,k=b.file,row=gazette[k],p=gazette[k].rows[b.edition-1]
  b.kind='receipt'
  b.name='Receipt · '+row.heading
  if(version(c,k,h)>b.edition) {
    b.text='Returned for comparison. The rule at '+title(c,k)+' changed before your copy reached us. The office has kept its old sheet on file. Please send the latest version. Stationery enclosed.'
    b.goods={msgSheet:1,msgWafer:1}
  } else {
    const privateCopy=b.mode==='private'
    f.copies[k]={edition:b.edition,signature:b.signature,note:b.note,time:h,mode:b.mode,prior:published(f,k)}
    b.text=p[2]+'\n\n'+b.signature+' '+b.note
    b.goods=privateCopy?{msgWaybill:1,msgSeat:2}:{coin:5,msgSheet:3}
    if(b.extra)b.goods.msgWafer=2
    if(b.bread)b.goods.bread=1
    const n=Object.keys(f.copies).length
    if(n>=1)c.mark('return','Replaced the first obsolete instruction')
    if(n>=5&&c.mark('errata','Corrected notices on five different routes'))b.goods.msgCrown=1
  }
  depart(c,b,b.dst,b.returnTo,h,b.swift)
}

export function copyScene(c){
  const f=c.f
  if(f.page==='register') {
    const left=backlog(c).length
    return 'The return book · '+left+' outdated instructions, '+Object.keys(f.copies).length+' offices corrected at least once.\n\nA town may still be acting on the last notice it received. Compare an old sheet with a fresh report or call at the issuing office. The postal date settles which version counts. Old copies stay in the archive.'+
      (changes(c).length?'':'\n\nNo discrepancies known yet. What happens at the three oaks in Hartwood will matter to the stallholders in Cloth Market.')
  }
  if(f.page!=='comparison')return
  const k=f.caseId,row=gazette[k],stamp=f.copies[k],v=version(c,k),record=row.rows[v-1]
  const issued=onDay(c.state.marks[record[0]].hour)
  const header=row.heading+' · '+title(c,k)+' → '+title(c,row.to)
  const left='Instruction still on file at '+title(c,row.to)+'\n'+wording(k,published(f,k))
  const proof=evidence(c,k)||'Go to '+title(c,k)+' or exchange a fresh report with it and collect the bulletin.'
  if(stale(c,k))return header+'\n\n'+left+'\n\n'+row.reader+'\n\nIssued at '+title(c,k)+' · '+issued+'\n'+record[1]+'\n\n'+(pending(f,k)?'Copy on the road. The receiving office will check again on delivery.':proof+' '+role(c))
  return header+'\n\nWithdrawn · '+wording(k,stamp.prior)+'\n\n'+left+'\n\n'+onDay(stamp.time)+' · '+stamp.signature+' '+stamp.note+'\n\n'+row.rows[stamp.edition-1][2]
}

export function copies(c,add,show){
  const f=c.f
  if(f.page==='news'){
    add('register','Check old instructions',{hours:0,group:'The return book',hint:backlog(c).length+' offices need a correction.'},()=>{f.leaf=0;show('register','There are pencil slips between the pages of the book.')})
    return
  }
  if(f.page==='clip'&&gazette[f.source]&&version(c,f.source)) {
    add('compare','Compare with the receiving office',{group:'The return book',hours:0},()=>{
      f.caseId=f.source
      show('comparison','The old copy is pinned beside the new one.')
    })
  }
  if(f.page==='register') {
    const keys=changes(c).sort((a,b)=>Number(stale(c,b))-Number(stale(c,a)))
    const pages=Math.max(1,Math.ceil(keys.length/6)), start=(f.leaf%pages)*6
    keys.slice(start,start+6).forEach(k=>{
      const x=gazette[k]
      add('compare'+k,x.heading,{group:'Corrections',hours:0,hint:title(c,k)+' → '+title(c,x.to)+' · '+
        (pending(f,k)?'Sent':stale(c,k)?evidence(c,k)?'Proof in hand':'Needs proof':'Filed')},()=>{
        f.caseId=k
        show('comparison','You set two fingers on the date to hold the sheet flat.')
      })
    })
    if(pages>1)add('nextnotice','Next six · '+(f.leaf%pages+1)+'/'+pages,{group:'Corrections',hours:0},()=>{f.leaf=(f.leaf+1)%pages;c.log('You turn the page.')})
    add('news','Back to reports',{group:'The return book',hours:0},()=>show('news','Road reports and clippings.'))
  }
  if(f.page!=='comparison')return
  const k=f.caseId, row=gazette[k]
  if(stale(c,k)&&!pending(f,k)) {
    if(!evidence(c,k))add('wire','Request a new report',{hours:0,group:'Proof',hint:'Use the returned clipping as evidence.'},()=>{
      f.source=k
      show('wire','You copy the station name from the old sheet.')
    })
    else for(const mode of ['public','private']){
      const sealed=mode==='private',free=sealed?voice(c)>=4||c.job==='house'||c.job==='oath':read(c)>=4||c.job==='folio'||c.past==='cell'
      const cost=free?{}:sealed?{msgWafer:1}:{msgSheet:1}
      const hint=sealed?'Seal the correction for the reader. Earn two road vouchers and a warrant. Future mail orders from the issuing stop get a 1 coin rebate.':
        'Post the correction openly. Earn 5 coin and 3 paper. Roads into the receiving stop get one-hour arrivals.'
      add(mode,sealed?'Send under seal':'Sign for public display',{cost,hours:1,group:'Issue one correction',hint,
        input:{label:'Add a line in your own hand (optional)',initial:'',limit:100}},note=>{
        const body={kind:'erratum',file:k,name:row.heading,edition:version(c,k),signature:signature(c,mode),note:note||'',
          extra:c.job==='oath'||c.job==='folio',bread:c.past==='field',mode,returnTo:f.home}
        send(c,body,c.at,row.to,fast(c)||c.job==='wolf')
        c.xp(sealed?'heart':'lore',2)
        show('register',body.signature+' '+body.note+'\n\nThe signed sheet goes to '+title(c,row.to)+'. You can track the receipt in Mail bags.')
      })
    }
  }
  add('register','Other instructions',{group:'The return book',hours:0},()=>show('register','The returned copies are in a separate hand.'))
}

