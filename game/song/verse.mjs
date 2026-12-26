import {ports,towns,small,circles,questions,lore,seats,style,law,shortName,signs,closures,openers,description,tellingAt} from './tales.mjs'
import {projection,trained} from '../speech/voice.mjs'

const post='The telling post'
const desk='Make a poem'
const press='Send it abroad'
const help='Two of three circles make a tale real. Address one circle and show another its favourite image. A united town needs a stronger case. Match the image in the old lines, win a flyting or bring news from elsewhere.'
export const words = (k,v)=>lore[k][v]
export const knows = (f,k,v)=>f.known[k].includes(v)
export function learn(c,k,v) {
  const f=c.f,t=words(k,v)
  if(!knows(f,k,v)){
    f.known[k].push(v)
    c.xp('lore')
  }
  c.log(t.keeper+'\n\n'+t.account+'\n\n'+t.verse+'\n\n'+t.effect)
  if(f.known.every((a,i)=>a.length>=lore[i].length)&&c.mark('voices','Kept all thirteen accounts of the Pith Sea')){
    c.give('songComb')
    c.log('All thirteen tellings. Toll combs out your hair with the teeth of an old ship, as if you were a tangled net. “There. Whatever you put in that head from now on, you can always pull it out.” Your envoys can now address two circles.')
  }
}
export function writeBelief(c,p,k,v,rows) {
  const f=c.f,before=law(f,p,k),table=f.beliefs[p][k]
  const changed=rows.filter(i=>table[i]!==v)
  for(const i of changed) table[i]=v
  const after=law(f,p,k)
  if(changed.length&&table.every(n=>n===v)) c.mark('one','Made three circles speak as one')
  if(before!==after) {
    c.log(towns[p]+' · '+(after===null?'Nobody agrees. For the first time in years the water here is just wet.':words(k,after).change))
    if(!f.wonders.includes(k+':'+after)&&after!==null) {
      f.wonders.push(k+':'+after)
      c.xp('heart')
    }
    if(after!==null && ports.every((_,q)=>law(f,q,k)===after) && c.mark('coast','Put a single tale in every port')){
      c.give('songConch')
      c.log('The same little change in all four harbours. Now even the tide pools inland will do it. A handful of water held to the ear repeats your poem. The boys at the Eye bring you a shell to carry it in. Send a line to every hearth at once.')
    }
  }
  return changed.length
}
export function ring(f,p) {
  return circles.map((name,i)=>name+' ('+seats[p][i]+') like the '+signs[style(p,i)]+'.').join(' ')
}
const title = d=>words(d.k,d.v).name+' · '+signs[d.image]+' · '+circles[d.to]
export const text = d=>[
  openers[d.image][1],words(d.k,d.v).verse,closures[d.to][1],
  ...(d.extra!==undefined?[closures[d.extra][1]]:[])
].join('\n\n')
const renown = (c,p)=>c.done('song:duel'+p)||c.done('stage:house')||c.done('song:crown')
const old = (f,p,d)=>f.beliefs[p][d.k]
const foreign = (f,p,d)=>ports.some((_,q)=>q!==p && law(f,q,d.k)===d.v)
// Families recognise the speaker, not a poem in other hands. Runners,
// the block and the shell can still carry a story across this refusal.
const shunned=(f,p)=>f.sold[p]&&!f.refund
function accent(c,i){
  if(i===0)return c.rank('heart')>=4||trained(c,1)
  if(i===1)return projection(c)>=2||trained(c,0)
  return c.rank('lore')>=5||trained(c,3)
}
function audience(c,p,d,witness=false) {
  const f=c.f,table=old(f,p,d)
  const strength=Number(d.image===words(d.k,d.v).sign)+Number(foreign(f,p,d))+Number(renown(c,p))+Number(witness)
  return table.map((v,i)=>{
    const want=2+Number(table.every(n=>n===v))+Number(f.black[p]===i)
    const gift=(i===d.to||i===d.extra?2:0)+(d.image===style(p,i)?2:0)+strength+Number(accent(c,i))
    const closed=i===0&&shunned(f,p)
    return {i,want,gift,convert:!closed&&gift>=want,old:v,closed}
  })
}
// Each circle subscribes once to each version. A reversal still changes
// the sea even if everyone there has already paid to hear it.
function subscriptions(c,p,d,a){
  const key=[p,d.k,d.v].join(':')
  const fresh=a.filter(b=>b.old!==d.v&&b.convert&&!c.f.paid[key]?.includes(b.i)).map(b=>b.i)
  return {key,fresh,pay:fresh.length?1+fresh.length+Number(c.rank('heart')>=5):0}
}
function forecast(c,p,d,witness=false) {
  const a=audience(c,p,d,witness)
  const n=a.filter(b=>b.old===d.v||b.convert).length
  return a.map(b=>circles[b.i]+' '+(b.old===d.v?'agrees':b.closed?'refuse to listen':(b.convert?'yes ':'no ')+b.gift+'/'+b.want)).join(', ')+'. '+(n>1?'The story holds.':'No majority for this version.')+' '+subscriptions(c,p,d,a).pay+' coin.'
}
export function report(c,p) {
  const f=c.f
  if(f.page==='post') return description(f,p)+'\n\n'+help+(shunned(f,p)?' The hearths here know you sold a name. They’ll listen to a runner. Buy the names back at White Steps after the inquest to be heard again.':'')
  if(f.page==='hear') return 'Each keeper knows one telling of each story. Other versions survive at the other posts. A crossing mouth to mouth is more reliable than a chart.'
  if(f.page==='read') return questions.map((q,k)=>q+' '+f.known[k].map(v=>words(k,v).name).join(', ')).join('\n')
  if(f.page==='claims') return description(f,p)+'\n\n'+circles.map((name,i)=>name+' · '+f.beliefs[p].map((row,k)=>shortName(k,row[i])).join(' / ')).join('\n')
  if(f.page==='subjects') return 'A telling must be heard before you can use it. '+f.known.flat().length+'/13 heard. Choose the tale you want to change. '+ring(f,p)
  if(f.page==='versions') return questions[f.draft.k]+' '+f.beliefs[p][f.draft.k].map((v,i)=>circles[i]+' · '+shortName(f.draft.k,v)).join(' / ')
  if(f.page==='images'||f.page==='envoy') {
    const d=f.draft,t=words(d.k,d.v)
    return (d.image===undefined?'':openers[d.image][1]+'\n\n')+t.verse+'\n\n'+ring(f,p)+' Address and image each give 2. Everyone gets 1 each for using the old image ('+signs[t.sign]+'), fame here ('+(renown(c,p)?'yes':'no')+') and support abroad ('+(foreign(f,p,d)?'yes':'no')+').'
  }
  if(f.page==='ready'){
    const lifted=circles.filter((_,i)=>accent(c,i))
    return text(f.poem)+'\n\n'+forecast(c,p,f.poem)+(lifted.length?' Training +1 · '+lifted.join(', ')+'.':'')
  }
  if(f.page==='spread'||f.page==='send') return title(f.poem)+'\n\nA runner will carry the original pair of lines to one circle after four hours. A stolen printer’s block can reach two. No vote, no second telling. The words take root.'
  if(f.page==='cabinet') return 'Pin a poem to a comb tooth. A boy will repeat it until you need it.'
}
const listen = (c,p,k)=>{
  learn(c,k,tellingAt(p,k))
}
function performance(c,p,d,witness=false) {
  const f=c.f
  const a=audience(c,p,d,witness)
  const {key,fresh,pay}=subscriptions(c,p,d,a)
  if(witness){
    f.example[d.k]=null
    c.log('Toll lays her oar across the table. “I can show you the very stroke.” Her thumb travels the length of the notch. A man at the back puts down his cup and tries it with his own hands.')
  }
  c.log(text(d))
  const n=writeBelief(c,p,d.k,d.v,a.filter(b=>b.convert).map(b=>b.i))
  const own=a.filter(b=>b.old===d.v).length
  const hostile=a.filter(b=>b.old!==d.v&&!b.convert)
  f.recitals++
  if(pay){
    f.paid[key]??=[]
    f.paid[key].push(...fresh)
    c.give('coin',pay)
    c.xp('guile')
    c.mark('mouth','Turned a room with six lines')
  }
  c.log((n?'The last two lines come back to you from '+a.filter(b=>b.convert&&b.old!==d.v).map(b=>seats[p][b.i]).join(' and ')+'.':own===3?'Even the potboy mouths the words along with you.':'People go on with the work they were doing when you came in.')+
    (hostile[0]?.closed?' At the hearths they pass a slip of paper round. You know whose name is on it.':hostile.length?' A flat palm from '+seats[p][hostile[0].i]+'. Enough.':'')+(pay?' You take '+pay+' coin.':n?' They remember paying for this version once already. The cup comes back empty.':''))
  if(d.k===3&&d.v===3&&law(f,p,3)===3) c.mark('hosts','Taught the hearths to look for the living')
  f.page='ready'
}

function draft(c,d) {
  c.f.poem={...d}
  c.f.page='ready'
  c.log(text(d))
}

export function tell(c,add,p,go) {
  const f=c.f, page=f.page
  const option=(id,label,hint,fn,disabled='',group=desk)=>add(id,label,{hours:0,hint,disabled,group},fn)
  const pageTo=(id,label,next,hint)=>option(id,label,hint,()=>go(next,hint))
  if(page!=='post') pageTo('end','Back to the post','post','Put the work aside. Keep the last finished poem.')
  if(page==='post') {
    pageTo('leave','Leave the telling post','','Fold the mat.')
    pageTo('hear','Hear the four keepers','hear','Listen for new tellings. Each has its own effect on the water.')
    pageTo('claims','Ask what people believe','claims','Compare the beliefs of the hearths, pullers and blue sashes here.')
    if(f.known.flat().length) {
      pageTo('create','Make a poem','subjects','Choose a telling and make a new pair of lines at each end.')
      pageTo('read','Recall a telling','read','Repeat any of the accounts you have heard.')
    }
    if(f.poem) {
      pageTo('recite','Take out the last poem','ready',title(f.poem))
      pageTo('cabinet','Keep or recall a poem','cabinet','Store three finished poems at once.')
    }
    return
  }
  if(page==='hear') {
    questions.forEach((q,k)=>{
      const v=tellingAt(p,k),t=words(k,v),familiar=knows(f,k,v)
      add('hear'+k,(familiar?'Again · ':'')+q,{hours:familiar?0:1,hint:t.name+'. '+t.effect,group:post},()=>listen(c,p,k))
    })
    return
  }
  if(page==='claims') {
    towns.forEach((name,q)=>option('claims'+q,name,'Compare the four local laws.',()=>c.log(name+'\n\n'+description(f,q)+'\n\n'+circles.map((name,i)=>name+' · '+f.beliefs[q].map((row,k)=>shortName(k,row[i])).join(' / ')).join('\n'))))
    return
  }
  if(page==='read') {
    f.known.forEach((vs,k)=>vs.forEach(v=>option('read'+k+v,words(k,v).name,words(k,v).keeper,()=>learn(c,k,v),'',questions[k])))
    return
  }
  if(page==='subjects') {
    questions.forEach((q,k)=>{
      const tales=f.known[k]
      option('tale'+k,q,tales.map(v=>words(k,v).name).join(' / '),()=>{
        f.draft={k}
        go('versions',q)
      },!tales.length?'Listen to a keeper first.':'')
    })
    return
  }
  if(page==='versions'){
    const {k}=f.draft
    lore[k].forEach((t,v)=>option('verse'+v,t.name,t.verse+' '+t.effect,()=>{
      f.draft.v=v
      go('images',t.account)
    },knows(f,k,v)?'':v===3?'Find the wives.':'Listen at '+towns.find((_,i)=>tellingAt(i,k)===v)+'.'))
    return
  }
  if(page==='images'){
    openers.forEach(([name,verse],i)=>option('image'+i,name,verse+' '+(words(f.draft.k,f.draft.v).sign===i?'Matches the old image.':''),()=>{
      f.draft.image=i
      go('envoy',verse)
    }))
    return
  }
  if(page==='envoy'){
    closures.forEach(([name,verse],to)=>{
      const d={...f.draft,to}
      option('to'+to,name,verse+' '+forecast(c,p,d),()=>draft(c,d))
    })
    return
  }
  const d=f.poem
  if(page==='ready'){
    add('perform','Speak at '+towns[p],{group:desk,hint:forecast(c,p,d)},()=>performance(c,p,d))
    if(f.example[d.k]===d.v)add('witness','Ask Toll to vouch for the crossing',{group:desk,hint:'Spend the notch on her oar for +1 in each circle. '+forecast(c,p,d,true)},()=>performance(c,p,d,true))
    pageTo('send','Spread the lines by hand','spread','Choose a destination and a circle. You can bypass a hostile vote.')
    pageTo('again','Begin a different poem','subjects','Replace the poem in your hand.')
    pageTo('cabinet','Keep or recall a poem','cabinet','Three places for your best work.')
    if(c.has('songComb')) for(let i=0;i<3;i++) if(i!==d.to && i!==d.extra) option('double'+i,'Add a dedication to the '+circles[i],forecast(c,p,{...d,extra:i}),()=>draft(c,{...d,extra:i}))
    if(d.extra!==undefined) option('six','Cut back to six lines','Remove the second dedication.',()=>{
      const {extra,...short}=d
      draft(c,short)
    })
    return
  }
  if(page==='cabinet'){
    f.poems.forEach((stored,i)=>{
      option('save'+i,'Keep on tooth '+(i+1),stored?'Replace '+title(stored):'Free tooth.',()=>{
        f.poems[i]={...d}
        go('ready','A boy holds a finger up against the tooth and begins repeating the words to himself.')
      })
      if(stored) option('get'+i,'Recall '+(i+1)+' · '+title(stored),text(stored),()=>draft(c,stored))
    })
    return
  }
  if(page==='spread'){
    towns.forEach((name,q)=>option('send'+q,name,'Now '+shortName(d.k,law(f,q,d.k))+'.',()=>{
      f.target=q
      go('send','You put a strip of '+name+' cloth round the boy’s arm.')
    },f.rumours.length>=6?'Six runners are already out.':'',press))
    if(c.has('songConch')) add('sound','Tell all four hearths',{group:press,cost:{ink:1},hours:2,hint:'Write on the lip of the sea shell. Takes effect immediately.'},()=>{
      c.log('The last black letter runs into the groove of the shell. Every mother who’s putting a child to sleep tonight is thinking the same thing.')
      for(let q=0;q<4;q++) writeBelief(c,q,d.k,d.v,[0])
      f.page='post'
    })
    return
  }
  if(page==='send') {
    const q=f.target
    const run=(rows,block)=>{
      f.rumours.push({p:q,k:d.k,v:d.v,rows,due:c.hour+4})
      f.page='ready'
      c.log(block?'One wet sheet under every door. “If they catch me,” the boy says happily, “I’m too young to read.”':'“Do I have to be the one who saw it?” The boy rehearses an air of quiet certainty.')
    }
    circles.forEach((name,i)=>add('runner'+i,'Whisper to the '+name,{hours:0,cost:c.has('songPin')?{songPin:1}:{coin:2},group:press,hint:towns[q]+' · replace '+shortName(d.k,f.beliefs[q][d.k][i])+' with '+words(d.k,d.v).name+' in four hours.'},()=>run([i],false)))
    if(c.has('songBlock')) circles.forEach((name,i)=>add('print'+i,'Print for all but the '+name,{hours:0,cost:{ink:1},group:press,hint:'Send the same version to both other circles.'},()=>run([0,1,2].filter(k=>k!==i),true)))
  }
}

export function gossip(c,to) {
  const f=c.f
  if(!f.rumours.length) return
  const waiting=[]
  for(const r of f.rumours) {
    if(r.due>to){waiting.push(r);continue}
    c.log('News from '+towns[r.p]+'. '+r.rows.map(i=>circles[i]).join(' and ')+' have taken up “'+words(r.k,r.v).name+'”.')
    writeBelief(c,r.p,r.k,r.v,r.rows)
  }
  f.rumours=waiting
}
