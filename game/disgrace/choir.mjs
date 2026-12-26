// A portable company attached to the existing 55 marks. No dependence on
// their parent modules. q.bank keys are either mark locations or stock roles.
import {act,folk,ids,owner,page,prop,rank,steal,taste,trophies} from './common.mjs'
import {account,committee,entry,firms,throat} from './ballots.mjs'
import {sugar,sugarLine} from './sugar.mjs'

const initial=()=>({
  bank:{me:'hire',patient:'hire',chorus:'hire',widow:'hire'},
  chairs:['patient','chorus','widow'],cues:['','',''],done:{},writs:{},view:'',seals:0,requests:{},fury:0
})
const describe={me:'Your own throat.',patient:'Patience, a dealer in small majorities.',chorus:'One of your discarded opinions.',widow:'She brings her own chair.'}
const minutes=q=>Object.keys(q.done).length
const venues=Object.keys(firms)
const labels={quay:'Orr Ferry',woods:'Hartwood',mine:'Copper Delve',spire:'Twelve Towers',court:'Last Court'}
const keyring=q=>Object.keys(q.bank)
const hand=(q,k)=>q.bank[k]!==undefined&&q.bank[k]!=='cut'
const intro='“When one man is a very great fool,” says Patience, “it’s quite a job to change his mind. I can do you a whole roomful in an hour.”\n\nShe opens her sample case. Three speaking parts and a throat of your own. The little widow has an eye on you already. “All you need do is sound like the majority.”'
const where=q=>venues.filter(k=>!q.done[k]).map(k=>labels[k]).join(', ')
const theft=(q,k)=>q.bank[k]==='cut'
const pay=k=>rank(k)+1
const body={hours:0}
const sign=(c,x)=>x?'“'+throat(c,x)[0]+'”':'Your voice'
function list(c,add,choices,prefix,show,pick,group='The sample case'){
  const f=c.f,n=Math.max(1,Math.ceil(choices.length/6)),i=(f.side||0)%n
  for(const k of choices.slice(i*6,i*6+6)){
    const [label,hint,options]=show(k)
    add(prefix+k,label,{group,hint,hours:0,...options},()=>pick(k))
  }
  if(n>1)add('morevoices','Turn the page · '+(i+1)+'/'+n,{group,hours:0},()=>{f.side=(i+1)%n;c.log('A little breath of warm air on your palm.')})
}
function view(c,k,line){
  c.f.q.view=k;c.f.side=0
  c.log(line)
}
const choose=(c,add,k,label,hint,group='Patience’s company')=>
  add('qview'+k,label,{hours:0,group,hint},()=>view(c,k,label+'.'))
function put(c,k,type){
  const f=c.f,q=f.q
  q.bank[k]=type;delete q.writs[k]
  c.log((type==='cut'?'A twitch, and you have the whole of '+owner(k)+' in a little soft impression.':'The agreement is for the use of the voice between meetings of its original owner. ')+
    ' '+entry(c,k)+'. Put it on a stool in the sample case.')
  if(type==='hire')f.angle[k]=true
  q.view=''
}
function hire(c,add){
  const f=c.f,q=f.q,k=c.at
  if(hand(q,k))return
  const name=owner(k),word=folk[k][6],v=taste(k)+' '+rank(k)
  const x=f.swaps.some(z=>z.to===k&&z.cleared)
  const cheap=f.angle[k]||f.taken[k]
  add('qhire','Hire '+name,{group:'Voices here',hours:1,cost:x?{}:{coin:cheap?pay(k):pay(k)+2},
    hint:v+'. Permanent. Gives an opening here.'+(x?' On account of your retraction.':cheap?' Reduced fee.':' Study the mark to reduce the fee.')},()=>put(c,k,'hire'))
  if(!x)add('qbarter','Offer '+c.item(word).name.toLowerCase()+' for the voice',{group:'Voices here',cost:{[word]:1},hours:1,
    hint:'Hire '+name+'. '+v+'. Settle complaints and gain an opening.'},()=>put(c,k,'hire'))
  if(!theft(q,k)&&(cheap||c.state.bag.confessionEar)){
    add('qsteal','Steal an impression',{group:'Voices here',hours:0,hint:v+'. One strain while seated. The owner will complain if you use it.'},()=>put(c,k,'cut'))
  }
}
function originals(c,add){
  const f=c.f,q=f.q
  const keys=trophies(c).filter(k=>!q.bank[k])
  list(c,add,keys,'qcast',k=>['Press '+prop(k),owner(k)+' · '+taste(k)+' '+rank(k)+'. Steal an impression. Keep the article.'],k=>put(c,k,'cut'))
}
function stools(c,add){
  const q=c.f.q,i=q.index
  const actn=act(c,add,'Stool '+'ABC'[i])
  for(const [k,label,hint] of [['yes','Cue Yes','Always vote Yes on both readings.'],['no','Cue No','Always vote No on both readings.'],['','Remove the cue','Vote according to vice.']]){
    if(q.cues[i]===k)continue
    actn('qcue'+(k||'off'),label,hint,()=>{
      q.cues[i]=k;view(c,'',sign(c,q.chairs[i])+(k?' takes the cue.':' will have a mind of its own.'))
    },body)
  }
  const stock=keyring(q).filter(k=>k!==q.chairs[i]&&!q.writs[k])
  list(c,add,stock,'qseat',k=>[entry(c,k),q.chairs.includes(k)?'Swap two occupants. Cues stay on their stools.':describe[k]||'Take this voice instead. Keep the cue.'],k=>{
    const j=q.chairs.indexOf(k)
    if(j>=0)q.chairs[j]=q.chairs[i]
    q.chairs[i]=k;view(c,'','“Is this where I sit?” '+entry(c,k)+'.')
  })
}
function broker(c,add){
  const f=c.f,q=f.q
  if(q.view==='post'){
    const keys=ids.filter(x=>!hand(q,x)&&(f.taken[x]||f.angle[x]||q.bank[x]||c.state.seen[x]))
    list(c,add,keys,'qpost',k=>['Send for '+owner(k),taste(k)+' '+rank(k)+'. No complaints, and an opening for your next visit.',
      {hours:1,cost:q.first?{}:{coin:pay(k)}}],k=>{q.first=false;put(c,k,'hire')})
    return
  }
  if(q.view==='seize'){
    const keys=keyring(q).filter(k=>folk[k]&&!f.taken[k])
    list(c,add,keys,'qtake',k=>['Seize '+prop(k),'Call in a royal order on '+owner(k)+'. Preserve their pocket contents.',{hours:1}],k=>{
      q.seals--;steal(c,k,'cell');view(c,'','“His or her Majesty regrets the inconvenience.” The folded note is pinned to the prize.')
    })
    return
  }
  if(q.view==='clear'){
    const keys=f.swaps.filter(x=>x.done&&!x.cleared).map(x=>x.from)
    list(c,add,keys,'qright',k=>{
      const p=f.swaps.find(x=>x.from===k)
      return ['Clear '+owner(p.to),'A public correction to '+owner(k)+'. Spend your single writ. Keep the fee.']
    },k=>{
      const p=f.swaps.find(x=>x.from===k)
      p.cleared='writ';q.writ=false;f.angle[p.to]=true
      c.mark('recant','Cleared a name after collecting the fee')
      view(c,'','It is rather awkward making a sworn statement in the company of the little doll. It follows every movement of your lips.')
    })
    return
  }
  if(q.view==='complain'){
    list(c,add,Object.keys(q.writs),'qsettle',k=>['Settle with '+owner(k),'They heard themselves in “'+firms[q.writs[k]].title+'”. Make this an honest hire, with an opening at home.',
      {hours:1,cost:{coin:pay(k)+1}}],k=>put(c,k,'hire'))
    return
  }
  if(q.view==='release'){
    list(c,add,Object.keys(q.writs),'qdrop',k=>['Admit it to '+owner(k),'Retire the voice. You can hire or steal it again at home.'],k=>{
      delete q.bank[k];delete q.writs[k]
      const i=q.chairs.indexOf(k)
      if(i>=0)q.chairs[i]=['me','patient','widow','chorus'].find(x=>!q.chairs.includes(x))
      q.fury++;view(c,'','“You can keep the things I said. I shan’t have any use for them again.” You lift a flake of wax off the mouth of the figure and the sweet air rushes in.')
      if(q.fury===2){
        c.mark('unsay','Gave two stolen voices back')
        c.give('disLouse');c.log('Something that has been feeding on your little company loses its grip and rolls about in the bottom of the case. A velvet louse.')
      }
    })
  }
}
function backoffice(c,add){
  const f=c.f,q=f.q
  if(Object.keys(q.writs).length){
    choose(c,add,'complain','Settle the complaints','Pay a fee for a permanent hire. You can also negotiate on the spot.','Complaints')
    choose(c,add,'release','Give the voices back','Free the voice and vacate its stool. No charge.','Complaints')
  }
  if((q.done.quay==='yes'||q.name===1)&&ids.some(x=>!hand(q,x)&&(f.taken[x]||f.angle[x]||q.bank[x]||c.state.seen[x])))choose(c,add,'post','Send for voices by post',q.first?'First hire free.':'Hire any mark you’ve visited.','Favours')
  if(q.seals&&keyring(q).some(k=>folk[k]&&!f.taken[k]))choose(c,add,'seize','Seize an article · '+q.seals,'A royal order takes any prize in the case.','Favours')
  if(q.writ&&f.swaps.some(x=>x.done&&!x.cleared))choose(c,add,'clear','Use the writ of retraction','Clear someone you accused.','Favours')
  if(q.done.quay==='no'){
    if(!q.packet&&c.at==='quay')add('qparcel','Accept a wet parcel',{group:'Favours',hint:'Carry it to Stillwater. Worth 14 coin. No deadline.'},()=>{
      q.packet=true;c.log('“Proof of drowning,” says August. It sneezes once inside the wrapping.')
    })
    if(q.packet&&c.at==='still')add('qdeliver','Take the parcel across',{group:'Favours',hint:'Earn 14 coin. Return to Orr Ferry for another.'},()=>{
      q.packet=false;c.give('coin',14);c.log('A woman in green opens the parcel with her scissors. “Well well,” she says, “the old lady’s hat again.”')
    })
  }
}
function casework(c,add){
  const f=c.f,q=f.q
  if(f.pall&&!q.bank.husbands){
    add('qhusbands','Call in the wedding party',{group:'Voices',hours:0,hint:'Thirteen husbands · spite 4. One outside voice.'},()=>{
      q.bank.husbands='hire'
      c.log('Patience sets a bench on top of the stool. “All facing the same way, gentlemen. We had a nasty accident with a debating society.”')
    })
  }
  if(c.done('confession:judge')&&!q.read&&Object.keys(q.writs).length){
    const k=Object.keys(q.writs)[0]
    add('qjudge','Clear '+owner(k)+' with the judge’s hour',{group:'Long Laundry',hint:'Make an honest hire without paying. Once only.'},()=>{
      q.read=true;put(c,k,'hire')
    })
  }
  if(!q.bank.private&&c.state.bag.confessionEar){
    add('qoperator','Use the operator’s earpiece',{group:'Long Laundry',hours:0,hint:'Add a vanity 2 voice. Keep the earpiece. Also steal impressions without studying a mark.'},()=>{
      q.bank.private='hire';c.log('The earpiece gives you a remarkably cultivated intonation. You have to be careful what you say with it on.')
    })
  }
  if(!q.bank.cork&&c.done('confession:walk')){
    add('qames','Offer Ames a speaking fee',{group:'Long Laundry',cost:{coin:2},hint:'An honest fear 3 voice.'},()=>{
      q.bank.cork='hire';c.log('“If I do decide to use the money to buy a hat,” Ames says, “how much do you think I ought to have off for the smallness of my head?”')
    })
  }
  if(!q.bank.buyer&&c.state.bag.confessionBootleg){
    add('qboot','Play a stolen minute',{group:'Long Laundry',cost:{confessionBootleg:1},hint:'A stranger · greed 3. He buys your copy and lends his voice.'},()=>{
      q.bank.buyer='hire';c.log('A man with a taste for other people’s conversations buys every word on the wafer. He’s agreeable to speaking in public for you any time he’s not at the theatre.')
    })
  }
  if(!q.bank.brat&&c.state.bag.confessionPlease){
    add('qword','Whisper the missing please',{group:'Long Laundry',hours:0,hint:'Recruit the cabinet · spite 3. Keep the record.'},()=>{
      q.bank.brat='hire';c.log('The little wooden mouths in the cabinet say “You’re welcome” in chorus. It’s a very unpleasant sound.')
    })
  }
}
export function choirScene(c){
  const f=c.f,q=f.q,k=c.at
  if(f.page!=='q')return
  if(q.view.startsWith('sugar'))return sugarLine(c)
  if(q.view==='seat')return 'Stool '+'ABC'[q.index]+' · '+entry(c,q.chairs[q.index])+'. Swap an occupant or set a cue. Every change is reversible until you call a vote.'
  if(q.view)return 'Patience unfolds the list. All the names which were previously very difficult to read have become perfectly clear in the light.'
  const sitting=firms[k]&&!q.done[k]
  const board=sitting?account(c,firms[k]):'Your stools · '+q.chairs.map((x,i)=>'ABC'[i]+' — '+entry(c,x)).join(' / ')+'.'
  return board+'\n\n'+(where(q)?'Meetings · '+where(q)+'. ':'All five bills settled. ')+
    (minutes(q)>=2&&!q.destiny?'Alderman Sugar wants you in the Ninth Borough. ':'')+
    (Object.keys(q.writs).length?'Complaints · '+Object.keys(q.writs).map(owner).join(', ')+'.':'')
}
export function choir(c,add){
  const f=c.f,q=f.q,k=c.at
  if(f.page==='here'&&(q||f.disgrace||Object.keys(f.taken).length||c.state.bag.confessionEar)){
    add('qstart',!q?'Accept a case of stolen voices':k==='brass'&&minutes(q)>=2?'Take the choir to Alderman Sugar':firms[k]&&!q.done[k]?'Rig a meeting · '+firms[k].title:'Open the case of voices',{hours:0,group:'Good company',
      hint:'Hire or steal voices. Take both sides at public meetings.'},()=>{
      page(f,'q')
      if(!q){f.q=initial();c.log(intro)}
      else view(c,'','Patience welcomes you in the voice of an old friend.')
    })
    return
  }
  if(f.page!=='q'||!q)return
  if(q.view){
    if(q.view==='seat')stools(c,add)
    else if(q.view==='cast')originals(c,add)
    else if(q.view.startsWith('sugar'))sugar(c,add)
    else broker(c,add)
    add('qback','Back to the company',{group:'Patience’s company',hours:0},()=>view(c,'','The little widow takes a pinch of snuff.'))
    return
  }
  if(k==='brass'&&minutes(q)>=2)sugar(c,add)
  committee(c,add)
  for(const [i,x] of q.chairs.entries()){
    add('qchair'+i,'Stool '+'ABC'[i]+' · '+throat(c,x)[0],{group:'Change a voice or cue',hours:0,hint:'Seat, swap, force or release a vote.'},()=>{
      q.index=i;view(c,'seat','You pull back a chair.')
    })
  }
  if(trophies(c).some(x=>!q.bank[x]))choose(c,add,'cast','Take impressions from trophies','Keep the original prizes.')
  hire(c,add);backoffice(c,add);casework(c,add)
}
export function choirNote(c){
  const q=c.f.q
  if(!q)return ''
  return [q.packet?'Carry the wet parcel to Stillwater.':'',minutes(q)>=2&&!q.destiny?'Meet Alderman Sugar in the Ninth Borough.':'',where(q)?'Meetings · '+where(q)+'.':''].filter(Boolean).join(' ')
}
