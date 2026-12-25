import {ids,owner,taste,rank,eye,hand,award,prop,id,steal,act,menu,loose,clerk,trophies,score,page,job,alias,family,tongue,pen,target,desires} from './common.mjs'

// The prospectus is a game of exits. A correct pitch buys another sale.
// A wrong pitch, running out of time or selling too much breaks the bubble.
// Keeping the last subscription buys a closing dividend, as does selling
// someone else the liability. Only the stake belongs to this ledger.
const schemes=[
 ['vanity','An exclusive order of merit','The first hundred members wear diamonds. Members after the first hundred wear the first hundred members’ names on their hats.'],
 ['greed','An inexhaustible silver mine','An assay of the first forty pounds shows forty-two pounds of silver. The difference is due to the expectation of further discoveries.'],
 ['fear','A private place on the last boat','The builder warrants that it will stay afloat even when all the dry land in the world has been taken up by the sea.'],
 ['spite','A theatre of personal satire','The subscription admits one enemy to the stalls and obliges the author to put that person on the stage in the least flattering manner that is physically possible.']
]
const stake=(c,k)=>rank(k)+1+Number(tongue(c)>=4)+Number(!!c.f.angle[k])
const addend=(p,n)=>p.round*n+p.round
const liabilities=p=>p.round>4?'Very little time left.':'There is time to draw in another investor.'
const fund=f=>f.issue
const appropriate=(c,p)=>taste(c.at)===p.vice||c.f.angle[c.at]||p.trick
function stop(c,p,msg){
  const f=c.f
  f.broke.push([...p.names]);f.issue=null
  f.shame+=Math.max(1,p.names.length)
  c.log(msg+' By the time you come out of the washroom the last price anyone can get for a share is the price of the paper.')
  if(p.names.length>=3)award(c,'bust','Ruined three households before lunch','disPig')
}
export function fail(c){
  const p=fund(c.f)
  if(p&&c.hour>p.until)stop(c,p,'Someone has tried to cash a coupon in a town where they know how to read.')
}
function settle(c,p,mode){
  const f=c.f
  const n=mode==='hollow'?Math.max(1,p.pot-3):mode==='rich'?p.pot+p.round*2:Math.floor(p.pot/2)
  f.profit+=n;c.give('coin',n)
  if(mode==='rich'){
    c.log('You sell the whole undertaking to the last man in, shake hands agonisingly slowly, and go round the back to laugh into the woodpile. '+n+' coin.')
    f.broke.push([...p.names]);f.shame+=p.round
  }else if(mode==='hollow'){
    c.log('The till is a great deal lighter when you put it back. You leave the company with a handsome brass sign and a good deal of room for growth. '+n+' coin.')
    f.shame++
  }else{
    c.log('“Those,” you point out to the earliest subscribers, “are your dividends.” It is the first time they have seen cash except on the way into one of your pockets. They rush out to borrow more. '+n+' coin and your next prospectus can’t miss.')
    f.diverted.push(...p.names);f.training.barter=(f.training.barter||0)+1
  }
  if(p.names.length>=3)award(c,'house','Floated a company on the gullibility of the public','disBook')
  f.issue=null;c.xp('heart',2)
}
function float(c,p){
  const k=c.at,n=stake(c,k),gross=addend(p,n)
  p.names.push(k);p.pot+=gross
  p.round++
  p.until+=Math.max(0,4-p.round)
  p.trick=false
  c.give('coin',n);steal(c)
  c.log('“Only to oblige you,” says '+owner(k)+'. '+n+' coin in commission, '+gross+' more in the reserve. You have the impression that a great many people are going to be very happy for a very short time.')
}
export function companyScene(c){
  const p=fund(c.f)
  if(c.f.page!=='stock')return
  const signs=target(c)[2]
  if(!p)return 'Invent a company and sell its first share to somebody willing to believe you. A careless first pitch wastes the ink. You can change the advertised business as often as necessary.\n\n'+signs
  return family(c)+' · '+schemes.find(x=>x[0]===p.vice)[1]+' · '+p.names.length+' subscribers · '+p.pot+' coin at risk · '+(p.until-c.hour)+'h left. '+liabilities(p)+
    '\n\n'+signs+' '+(p.trick?'A certificate in your bag will carry any pitch.':pen(c)>=3||c.f.angle[c.at]?'An easy read · '+taste(c.at)+'.':'')
}
export function company(c,add){
  const f=c.f,k=c.at,p=fund(f)
  if(f.page==='here'&&(p||job(c)==='barter')){
    menu(c,add,'stock',p?'Work the subscription list':'Float a sham company',p?p.pot+' in reserve, '+(p.until-c.hour)+'h before collapse.':'Choose a prospectus. Match a vice to win the first subscriber.','The factor')
    return
  }
  if(f.page!=='stock')return
  const sell=act(c,add,'The prospectus'),fresh=job(c)==='barter'
  if(!p){
    if(!f.firm)sell('name','Name your enterprise','This is the name under which money will disappear.',s=>{
      f.firm=s||'The Rare Perfection Company'
      c.log('The brush makes a little curl on the last letter. '+f.firm+'. A name you could trust with a widow’s very last penny.')
    },{hours:0,input:{label:'Company name',initial:'The Rare Perfection Company',limit:44}})
    if(!fresh||f.taken[k])return
    for(const [vice,label,story] of schemes){
      sell('pitch'+vice,label,vice+' · '+story,()=>{
        c.log('On behalf of '+family(c)+' you deliver your speech. '+story)
        if(taste(k)!==vice&&!f.angle[k]&&!f.training.barter){
          c.log(owner(k)+' blows a loud raspberry. You make a note on the margin. Try '+taste(k)+'.')
          f.angle[k]=true;return
        }
        if(taste(k)!==vice&&!f.angle[k])f.training.barter--
        const q=f.issue={round:1,names:[],pot:0,until:c.hour+17,vice,trick:false}
        float(c,q)
      },{cost:{ink:1}})
    }
    return
  }
  if(fresh&&!f.taken[k]){
    const known=appropriate(c,p)
    const n=stake(c,k)
    sell('float','Offer a share to '+owner(k),n+' coin now and '+addend(p,n)+' in reserve. '+(known?'A willing subscriber.':'Mismatch bursts the bubble.'),()=>{
      if(!appropriate(c,p))return stop(c,p,owner(k)+' sends the boy for a pair of spectacles. The room goes quiet down to the last mouse in the corner.')
      float(c,p)
    },{disabled:p.names.length>=6?'Six investors. Sell up.':''})
    if(!appropriate(c,p)){
      sell('alter','Rewrite the prospectus for this buyer','Change the business to match this mark. Use a fresh sheet.',()=>{
        p.vice=taste(k);c.log('Change “'+p.names.map(owner).at(-1)+'” to “persons of considerable worth”. Leave the rest for the printer.')
      },{cost:{ink:1}})
      if(f.training.barter)sell('force','Show your credentials','The next pitch can’t miss. Uses one opening from training.',()=>{
        p.trick=true;f.training.barter--
        c.log('The seal serves. They take you into the room with the carpet.')
      },{hours:0})
    }
  }
  const end=act(c,add,'Sell before the run')
  end('skim','Strip the reserve','Take '+Math.max(1,p.pot-3)+' coin after paying the sign painter.',()=>settle(c,p,'hollow'),{hours:0})
  end('wind','Pay a dividend','Keep half the reserve. Gain a guaranteed first sale.',()=>settle(c,p,'dividend'),{hours:0})
  if(p.names.length>=3)end('unload','Sell the liability to a shareholder','Take '+(p.pot+p.round*2)+' coin. All investors ruined. Return to the last buyer.',()=>settle(c,p,'rich'),{disabled:p.names.at(-1)===k?'':'At '+c.place(p.names.at(-1)).name})
}
export function aftermath(c,add){
  const f=c.f,k=c.at
  if(!f.used['ruin'+k]&&f.broke.some(b=>b.includes(k))){
    act(c,add,'The crash')('distress','Pick over the bankrupt stock','Five coin and a useful hint for other schemes.',()=>{
      f.used['ruin'+k]=true;f.angle[k]=true;c.give('coin',5)
      c.log(owner(k)+' is sitting on an upturned box in a lane, smoking a cheroot. You buy the box, demand delivery at once and sell it to a passer-by at a fair advance. The profit comes out at five coin.')
    })
  }
  if(!f.used['money'+k]&&f.diverted.includes(k))act(c,add,'The fortunate')('advice','Charge for financial advice','Another 3 coin and fresh stationery.',()=>{
    f.used['money'+k]=true;c.give('coin',3);c.give('ink')
    c.log('“Diversify,” you say. To put it more plainly you advise them to subscribe twice, under different names.')
  })
}

