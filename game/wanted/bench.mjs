import {ally} from '../heist/ledger.mjs'
import {wards,here,hub,influence,seen,heart,trail,study,work,price,selected,pager,tab,close,offer,open,place,home,award,sponsor,stayedUntil} from './law.mjs'
const hints={
  'heist:breaking':['Half a dozen pairs of boots have tried the same patch of mud. The smallest prints run off towards the reward office.','Nat puts the money away in a long purse with one button for every day of the week. “Well, that’s Thursday.”'],
  'heist:sold0':['Two ostlers have seen a horse move at a man’s pace. Neither has seen the coat or heard the voice of the seller.','Pike says he has money for a doctor now. He must insist that the record say you took it, even if you aren’t to be held for it.'],
  'heist:sold1':['One of the new pennies has gone to another sitting. There are two faces underneath the top one.','She has no intention of appearing in court. Her signature floats a little way over the page.'],
  'heist:sold2':['The stone saint at the monastery repeats the words of a local publican. No two witnesses agree on the voice.','Kett crosses a picture off his card. He will leave you alone if you’ll do the same.'],
  'heist:crown':['The bell has changed hands three times already. The certificate of sale bears a date before any of the men was born.','Seven men sign the receipt for their families. The bell is going again by the time you get outside.'],
  'spy:trade':['Only half a footprint on the wet stair. The rest of it is in another district entirely.','Pell returns the old key. “Someone waited here all winter for a man with your name.”'],
  'gaol:escape':['There are two prints of the hound’s head pressed over one another. The bailiff has put in twice for his travelling expenses.','Voss has cut himself shaving with a new mirror. He touches the cut absently as you explain the terms.']
}
// Keep the factual dispute distinct from an acquittal. These witnesses
// remember what happened even when the player gets the charge dismissed.
const voices={
  'heist:breaking':'Nat turns the description upside down. “It was a dark night. Or a very light one. I remember having considerable trouble with the eyes.” He has left space for the clerk to put in the colour.',
  'heist:sold0':'Pike asks for a chair for the clerk. “We’ll be here a while.” He won’t have the word stolen. He put the stride into your hands himself, he says. He wants the clerk to put down what you did next.',
  'heist:sold1':'Liska lays down a penny for the clerk. “Now show me where it says I agreed to be looked at every time a man pays for a drink.” The clerk puts his thumb over her face.',
  'heist:sold2':'Kett writes his answers on cards. The clerk gets as far as “Did you hear the accused offer the goods for sale?” and turns to the next page. Kett takes the pen out of his hand and turns it back.',
  'heist:crown':'Seven separate answers in the same round hand. The clerk admits he put the questions in the hour between two strokes of the bell. Until now you had not known they needed that long to draw breath.',
  'heist:cut':'Ris counts out the missing wages, laying one match per household on the desk. It is a smaller pile than you had expected. Then she gets the second box out.',
  'gaol:escape':'Voss runs his thumb along the brass scale. He has accounted for every missing ounce. At the bottom of his return, in an entirely different hand, are the weights of three people he swears he never admitted.',
  'gaol:rescue':'The bridge men know the guard on duty, the number on his coat, the hour he put his foot on the rail to do his boot up. Asked about the people you took out, they look at one another. “We don’t get paid to look down.”'
}
const need=x=>5+x.severity+Math.min(3,x.strikes)+x.pressure
export const times=(f,x)=>{
  if(stayedUntil(f,x)>f.now)return 'stayed '+(stayedUntil(f,x)-f.now)+'h'
  if(x.due>f.now)return 'posts in '+(x.due-f.now)+'h'
  if(f.now>=x.due+12)return 'posted everywhere'
  return (x.ward!==2&&f.now>=x.due+4?'posted in two districts':'posted in one district')+' · all courts in '+(x.due+12-f.now)+'h'
}
const precedent=(c,x)=>c.done('bar:law'+[0,5,7,2,3,6][x.ward])
const hasBook=(c,x)=>x.source==='heist:breaking'&&c.state.flags.heist?.bookFor===x.id
function reasons(c,x){
  const list=[],b=x.work
  const count=(ok,n,t)=>{if(ok)list.push([t,n])}
  count(b.scene,2,'survey')
  count(b.scene&&trail(c)>=3,1,'tracks')
  count(b.word,2,'witness')
  count(b.word&&heart(c)>=3,1,'character')
  count(b.deed,2,'certified duplicate')
  count(b.deed&&work(c)>=3,1,'matching dye')
  count(b.note,2,'counsel’s notes')
  count(b.review,3,'public review')
  count(b.packet,2,'separate exhibit')
  count(hasBook(c,x),4,'watch book')
  count(b.doubleWitness,2,'testimony of your double')
  count(sponsor(c),sponsor(c),'the bar')
  count(precedent(c,x),2,'precedent')
  count(c.done('heist:trial')&&x.source.startsWith('heist:'),2,'inquiry')
  count(c.done('gaol:reform')&&x.source.startsWith('gaol:'),2,'visitor’s report')
  count(study(c)>=3,1,'procedure')
  count(ally(c,2),1,'Selve')
  return list
}
const defence=(c,x)=>reasons(c,x).reduce((s,[,n])=>s+n,0)
const court=(c,x)=>hub(c)===wards[x.ward].seat||hub(c)==='court'
export function caseScene(c){
  const f=c.f,x=selected(c)
  if(f.page==='cases')return 'An unanswered writ spreads from its home district to the King’s bench four hours later and everywhere in twelve. Prepare your defence on site or take it to the local seat or the Last Court. Charges fold together on repeat offences.\n\n'+(f.cases.length?f.cases.length+' open. Select the one to serve or dispute.':'The book is clear.')
  if(f.page!=='writ'||!x)return
  const w=wards[x.ward],docs=reasons(c,x)
  return x.title+' · '+price(x)+' coin · '+times(f,x)+' · '+w.name+'\n'+x.person+' at '+place(c,x.site)+' · '+x.testimony+
    '\n\nDefence '+defence(c,x)+'/'+need(x)+' · '+(docs.length?docs.map(([t,n])=>t+' +'+n).join(', '):'nothing filed')+
    '. Hearings at '+place(c,w.seat)+(x.ward===2?'':' or the Last Court')+'. Serve '+(4+x.severity*4)+'h at the Hundredweight by going to its bridge with this writ selected.'+
    (x.house&&!hasBook(c,x)?'\n\nThe watch book is still on patrol at '+x.house+'. Lift it via the Left Glove for +4 defence.':'')
}
export function writs(c,add){
  const f=c.f,act=offer(c,add,'Your case'),i=here(c)
  if(f.page==='cases'){
    for(const x of pager(c,add,f.cases)){
      act('writ'+x.id,x.title+' · '+price(x)+' coin',wards[x.ward].name+' · '+times(f,x)+' · witness at '+place(c,x.site),()=>{
        f.selected=x.id;open(f,'writ')
        c.log(x.person+' to swear. '+x.testimony)
      },{hours:0})
    }
    if(!f.cases.length)act('clean','Take an extract of the clean roll','One paper per active day. Can serve as an exhibit later.',()=>{
      f.extract=Math.floor(f.now/24);c.give('wantedSlip')
      c.log('Your description, a blank column and six seals down the side. For a little while you can go to sleep with your boots off.')
    },{disabled:f.extract===Math.floor(f.now/24)?'One today':''})
    return
  }
  const x=selected(c)
  if(!x)return
  const w=wards[x.ward],b=x.work,there=court(c,x)
  const local=hub(c)===x.site
  const off=local?'':'Visit '+place(c,x.site)
  const closeHere=there?'':'Visit '+place(c,w.seat)+' or the Last Court'
  const person=x.person
  const story=hints[x.source]||['There are three sets of fresh marks. The first two agree with the return. The third leads straight to the post where the witness is supposed to have been standing.',w.story]
  if(!b.scene)act('inspect','Survey the alleged offence','+2 defence. Wild + sight 3 adds one.',()=>{
    b.scene=true;c.xp('wild');c.log(story[0])
  },{disabled:off,hours:2})
  if(!b.word)act('question','Take '+person+'’s deposition','+2 defence. Heart + speech 3 adds one.',()=>{
    b.word=true;c.xp('heart')
    if(hasBook(c,x))return c.log('“I always put the date on the day I get the money,” says Nat. You turn the book round so he can see it. “Except sometimes I do it the day before.”')
    c.log(voices[x.source]||(x.source?person+' makes a correction on the second page. “That was what I was told. I didn’t see it myself.”':w.story+' When the day and hour come up again, the answers differ from the ones on the sheet.'))
  },{disabled:off,hours:heart(c)>=2?1:3})
  if(local&&x.due>f.now){
    const gift=w.wants
    act('repair','Settle before posting','One local gift and '+(x.severity+1)+' coin. Avoid a public writ.',()=>{
      influence(f,x.ward,1)
      close(c,x,story[1]+' The witness signs the accord.')
    },{cost:{[gift]:1,coin:x.severity+1}})
  }
  if(local&&b.word&&!b.quiet){
    act('pressure','Pay the witness to leave for a day','Stay this writ 24h but raise the defence target by two and lose two trust in '+w.name+'.',()=>{
      b.quiet=true;x.hold=f.now+25;x.pressure+=2
      influence(f,x.ward,-2)
      c.log('The witness takes the money alone. You see the moment the rest of the street hears. First one shutter goes to, then the whole row.')
    },{cost:{coin:2}})
  }
  if(!b.deed)act('deed','Copy the writ and compare the seal','+2 defence. Craft + focus 3 adds one.',()=>{
    b.deed=true;c.xp('craft');c.log('In the original, a hound with one ear. In the duplicate, the ear has grown back.')
  },{cost:work(c)>=3?{}:{ink:1},hours:2})
  if(!b.packet){
    const k=['wantedSlip','heistPage','pressCard','exSeal'].find(k=>seen(c,k))
    if(k)act('packet','Enter '+c.item(k).name+' as an exhibit','+2 defence. Surrender it to the court.',()=>{
      b.packet=true;c.log('You hear a dry tearing noise. Through the hole made in the document the clerk passes a ribbon and ties it to your case.')
    },{cost:{[k]:1}})
  }
  const bench=offer(c,add,'At the bench')
  if(!b.note)bench('brief','Prepare a brief','+2 defence. Lore + focus 3 halves preparation.',()=>{
    b.note=true;c.xp('lore',2);c.log('Between the acts forbidding sport on Sundays and the keeping of fighting cocks you find the passage you wanted. Sella has marked it with her nail.')
  },{hours:study(c)>=3?2:4,disabled:closeHere})
  if(!b.review)bench('review','Compel a public review','+3 defence. The record goes to all six districts immediately.',()=>{
    b.review=true;x.due=f.now-12
    c.log('The underclerk empties his pockets one at a time onto the bench. The last pocket yields an advance on the price of your arrest.')
  },{disabled:closeHere,hours:4})
  if(there){
    bench('plead','Try the case','An acquittal removes the writ and earns local trust.',()=>{
      award(c,'acquitted','Cleared a name on the common roll','wantedScale')
      f.casesWon++;influence(f,x.ward,1)
      c.xp('lore',2)
      close(c,x,hasBook(c,x)?'The clerk reads the dates aloud. “And what am I doing next Thursday, Mr Hob?” the judge asks. Nat starts to look it up. The tip of his finger is still running down the page when you go free.':'The clerk starts to read out the sentence and is made to sit down. Someone brings a clean sheet of paper and the judge writes just one word in the middle of it.')
    },{disabled:defence(c,x)>=need(x)?'':'Defence '+defence(c,x)+' of '+need(x),hours:2})
    bench('labour','Work off the charge','Free public labour. No need to travel to prison.',()=>{
      c.xp('heart',2);close(c,x,'You spend the last two hours getting old people down the courthouse stairs and into hired litters. One gives you an apple.')
    },{hours:6*x.severity})
  }
  if(seen(c,'gaolPay'))bench('credit','Redeem a Year of good conduct','Discharge one writ in full.',()=>{
    close(c,x,'A penknife scrapes the last of the lead into the fire.')
  },{cost:{gaolPay:1}})
  const fee=Math.max(1,price(x)-Number(seen(c,'heistPardon'))*3-Number(c.done('bar:law7'))*2)
  bench('pay','Pay the assessment','Remit by messenger from anywhere.',()=>{
    close(c,x,'“Without admitting any part of the charge,” the messenger repeats faithfully to you.')
  },{cost:{coin:fee}})
  tab(c,add,'cases','Other writs')
}
