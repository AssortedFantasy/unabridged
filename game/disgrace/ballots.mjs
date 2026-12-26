// The two readings traverse the very same stools. Only the locals have fixed
// opinions. Initial fictive vote sets last/loudest but adds no points.
import {folk,owner,taste,rank,job,alias} from './common.mjs'

export const firms={
  quay:{
    title:'The drowned aunt’s pension',
    start:'August Plunge has been collecting for the benefit of a drowned aunt. His aunt has attended today in a wet hat to see what percentage of the benefit he was thinking of giving her.',
    bill:'Grant a pension',rider:'Pay the aunt directly',
    locals:['August','Aunt','Toll man'],weights:[1,2,1],votes:['++-','-+-'],margin:1,
    yes:['She holds her wet hat out for the first payment. August, who has been a model nephew except for this one thing, quietly empties the water out of it first.','Her ferry office can hire any known voice by post. First hire free.'],
    no:['“My dear old drowned aunt,” says August, and embraces the treasurer. The lady wades back to her boat without lowering her skirts.','Collect 12 coin and open a parcel run on the ferry.']
  },
  woods:{
    seats:1,
    title:'The right to a stump',
    start:'A woodcutter cut a tree down upon the death of his father. It was only afterwards he discovered that what was left of it was a throne. His daughter, the charcoal princess, is petitioning for possession.',
    bill:'Restore the royal seat',rider:'Allow any orphan to sit',
    locals:['Princess','Forester','Orphan'],weights:[2,2,1],votes:['+-+','--+'],margin:2,
    yes:['The princess stands at the head of a very long line. When her turn comes she sits down, rocks on her hands for a little while, and gets up again. It takes her six weeks to get to the front a second time.','Obtain the orphan’s crown. Honest voices can be cued without strain.'],
    no:['Her first act on sitting down is to put a very uncomfortable cushion under her. “So there will be no question,” she says, “of my forgetting why I am here.”','Get three royal orders to seize prizes at a distance.']
  },
  mine:{
    strength:6,
    title:'Compensation for the third arm',
    start:'The man called Mister claims to have lost a hand at the copper works. He shows the committee the two he has left. One of them wears a green thumbnail and the other an admirable expression of grief.',
    bill:'Pay for the hand',rider:'Recognise the other two',
    locals:['Mister','Doctor','Factor'],weights:[2,1,2],votes:['+--','++-'],margin:1,
    yes:['Mister signs for his money with the missing hand, the only one that knows how to write. The doctor asks if it would like to accompany him on his rounds.','Gain a green glove and a free lift in a crowd.'],
    no:['They buy the hand. Legally, Mister now has no hands at all. As he leaves, both the doctor’s purse and the treasurer’s little watch go out of the door with him.','Take 18 coin, two free lifts and a spare seal.']
  },
  spire:{
    strength:6,seats:1,
    title:'Lord Laundry’s linen parliament',
    start:'Lord Laundry is here with fourteen shirts, each of which has received a summons to attend in its own right. He puts the cleanest one over the back of the chair. “My Lords,” he begins.',
    bill:'Give the linen a vote',rider:'Give the laundresses a veto',
    locals:['Lord','Shirt','Dolly'],weights:[3,1,2],votes:['++-','-++'],margin:2,
    yes:['In the middle of the first division all fourteen peers are called in to be washed. The women put on clean aprons and govern until Thursday.','A standing veto in the Ninth Borough. Block the old theatrical contract at Long Laundry.'],
    no:['By the end of the first afternoon a very large shirt with mother-of-pearl buttons has made itself first minister. It likes applause and has had the clapping hands of the clock oiled.','Collect a fee of 21 coin and a very loud peer.']
  },
  court:{
    strength:7,seats:2,
    title:'The hanging of a likeness',
    start:'The king’s last favourite maintains that the hanging of a man in effigy amounts to satisfaction of the law. He has brought a little doll with a very accurate representation of the king’s nose.',
    bill:'Admit substitutes',rider:'Require their consent',
    locals:['Favourite','Judge','Doll'],weights:[3,3,1],votes:['+--','-++'],margin:2,
    yes:['They ask the doll. It raises a little hand to its neck. “I was under the impression,” says the judge, “that you had something stiffer inside you.”','Take a writ of retraction. Resolve one planted accusation at a distance and support Nell’s prosecution.'],
    no:['The doll is put to death for wearing the nose without the king’s permission. The favourite has another hundred in a box under his chair.','Take the king’s little double. Directed echoes cause no extra strain.']
  }
}
const vowels={palm:'spite',barter:'greed',cell:'vanity',salt:'fear'}
const stock={
  husbands:['Thirteen husbands','spite',4],
  patient:['Patience','greed',2], chorus:['The echo','spite',1],
  widow:['The widow','fear',2], silk:['First shirt','vanity',3],
  private:['The operator','vanity',2], cork:['Ames','fear',3],
  buyer:['A stranger','greed',3], brat:['The cabinet','spite',3]
}
export function throat(c,k){
  if(k==='me')return [alias(c),vowels[job(c)],1]
  return stock[k]||[owner(k),taste(k),rank(k)]
}
export const entry=(c,k)=>{
  const [name,v,w]=throat(c,k)
  return name+' · '+v+' '+w+(c.f.q.bank[k]==='cut'?' · stolen':'')
}
const say=n=>n>0?'Yes':'No'
const tilt=(v,last,loud,balance)=>v==='fear'?last:v==='vanity'?loud:v==='spite'?-last:Math.sign(balance)||last
export function reading(c,a,back){
  const {chairs,cues}=c.f.q
  let last=back?-1:1,loud=last,volume=0,total=0
  const list=[]
  for(const j of back?[5,4,3,2,1,0]:[0,1,2,3,4,5]){
    const i=j>>1
    let sign,name,p
    if(j%2){
      const [who,v,w]=throat(c,chairs[i])
      const cue=cues[i]
      sign=cue==='yes'?1:cue==='no'?-1:tilt(v,last,loud,total)
      name='ABC'[i]
      p=w
      if(who===undefined)throw Error('Unseated voice')
    }else{
      name=a.locals[i];p=a.weights[i];sign=a.votes[+back][i]==='+'?1:-1
    }
    if(p>=volume){loud=sign;volume=p}
    total+=sign*p;last=sign
    list.push(name+' '+(sign>0?'+':'−')+p)
  }
  return {total,list:list.join(' · ')}
}
const noise=(q,k,i)=>(q.bank[k]==='cut'?1:0)+(q.cues[i]&&!(q.done.woods==='yes'&&q.bank[k]!=='cut'||q.done.court==='no'&&q.bank[k]==='cut')?1:0)
export function forecast(c,a){
  const q=c.f.q
  const front=reading(c,a,false),back=reading(c,a,true)
  const cost=q.chairs.reduce((n,k,i)=>n+noise(q,k,i),0)
  const max=2+(c.rank('guile')+c.trait('speech')>=4?1:0)+(q.padding?1:0)+(q.cup?1:0)+(q.loud?1:0)+(q.paid&&q.house===1?1:0)
  const lost=q.chairs.find(k=>q.writs[k])
  const weight=q.chairs.reduce((s,k)=>s+throat(c,k)[2],0)
  const known=q.chairs.filter(k=>folk[k]||['private','cork','buyer','brat','silk','husbands'].includes(k)).length
  const err=lost?'A complaint against '+throat(c,lost)[0]+'. Change voice or settle it.':
    known<a.seats?'Seat '+a.seats+' outside voice'+(a.seats>1?'s':'')+'. Hire or steal from marks or bring voices from Long Laundry.':
    weight<a.strength?'Need voices weighing '+a.strength+' together. You have '+weight+'.':
    cost>max?'Too much strain. Remove cues, hire voices or pad the room.':
    front.total<a.margin?'Need a first margin of +'+a.margin+' or better.':''
  return {front,back,cost,max,err}
}
const instruction='Fear copies the last vote, spite reverses it, greed follows the running majority (ties copy last), vanity follows the loudest so far (ties prefer latest). Before the first vote the chair suggests Yes outward and No back. A cue forces both votes for one strain. A stolen voice costs one more and draws a complaint when used.'
export function account(c,a){
  const r=forecast(c,a),q=c.f.q
  return a.title+'\n\n'+a.start+'\n\n'+q.chairs.map((k,i)=>'ABC'[i]+' · '+entry(c,k)+(q.cues[i]?' → '+(q.cues[i]==='yes'?'Yes':'No'):'')).join('\n')+
    '\n\n'+a.bill+' · '+r.front.list+' = '+r.front.total+' (need +'+a.margin+')\n'+a.rider+' · '+r.back.list+' = '+r.back.total+' ('+say(r.back.total)+')\n'+
    'Strain '+r.cost+'/'+r.max+'. '+(r.err||'Ready. '+a[r.back.total>0?'yes':'no'][1])+'\n\n'+(q.long?
      instruction+'\n\nWith rider · '+a.yes[1]+'\nWithout rider · '+a.no[1]:
      'The rider needs a positive return vote. Change a stool to rehearse. Show voting rules for both rewards.')
}
function settle(c,k,a,r){
  const f=c.f,q=f.q,result=r.back.total>0?'yes':'no'
  q.done[k]=result;q.view='';q.padding=false
  for(const x of q.chairs)if(q.bank[x]==='cut'){
    q.writs[x]=k;f.shame++
  }
  c.log(a[result][0]+'\n\n'+a[result][1])
  if(result==='yes'){
    if(k==='quay')q.first=true
    if(k==='mine'){c.give('disGlove');f.training.palm=(f.training.palm||0)+1}
    if(k==='spire')c.mark('laundry','Put a parliament of shirts to the wash')
    if(k==='court'){q.writ=true;c.mark('clean','Won a voice for the condemned')}
    if(k==='woods')c.give('disCrown')
  }else{
    if(k==='quay')c.give('coin',12)
    if(k==='mine'){
      c.give('coin',18);f.training.palm=(f.training.palm||0)+2;f.training.barter=(f.training.barter||0)+1
    }
    if(k==='spire'){c.give('coin',21);q.bank.silk='hire'}
    if(k==='woods')q.seals=3
    if(k==='court')c.give('disDouble')
  }
  c.xp('guile',2)
  if(r.front.total===a.margin&&Math.abs(r.back.total)<=1){
    c.give('gem');c.log('A patron in the gallery applauds the delicacy of the majority. He slips you a gem.')
  }
  if(Object.keys(q.done).length===2){
    c.mark('choir','Conducted a choir of rogues')
    c.give('disReed')
    c.log('Your name appears in print as a speaker at a meeting you’ve never attended. “That’ll be Alderman Sugar,” says Patience. “We’d better see the man in the Ninth Borough.”')
  }
  if(Object.keys(q.done).length===5){
    c.mark('motions','Put five motions through empty rooms')
    q.cup=true;c.give('disCup');c.log('The five committees give you a loving cup inscribed TO EVERYBODY PRESENT. It holds an extra point of strain.')
  }
}
export function committee(c,add){
  const k=c.at,a=firms[k],q=c.f.q
  if(!a||q.done[k])return
  const r=forecast(c,a)
  const result=r.back.total>0?'yes':'no'
  add('pass','Pass the bill · '+(result==='yes'?'with':'without')+' rider',{group:'Call the vote',hours:1,disabled:r.err,
    hint:a[result][1]+' Permanent. Every stolen voice seated will lodge a complaint.'},()=>settle(c,k,a,r))
  add('rules',q.long?'Fold away voting rules':'Show voting rules',{group:'Call the vote',hours:0},()=>{q.long=!q.long;c.log(q.long?instruction:'The papers go back under your hat.')})
  if(!q.padding)add('lining','Pad the room with old coats',{group:'Call the vote',hours:1,cost:{cloth:1},hint:'+1 strain limit for the next successful meeting.'},()=>{
    q.padding=true;c.log('No echo. No witnesses. Just the faintest scent of moths.')
  })
}
