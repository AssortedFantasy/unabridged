// Weighwater homes for guests from Basket End. Each resident of either
// shore may sponsor one household. Use live schedules and language skills.
import {cast,local,spot} from './faces.mjs'
import {move,menu,here,friend,bond,site,understands,close,ward} from './town.mjs'
const people=[
  ['Fellin','sa','nurse','table','The children would like a clock they can reach.','They fit the dial low on the wall. At noon all the children get up much too fast.'],
  ['The thread boys','darm','hand','hand','Two boys, one pair of shoes and a whole shift between them.','The carrying company has agreed to pay each boy half a shift. They buy shoes but continue to share a hat.'],
  ['Mag Herring','cole','court','keel','There are rules against keeping mice in public buildings. The mice are named on the lease.','The new licence permits six mice, or in the case of young, six families of mice.'],
  ['Pax','quin','pen','table','Pax has a good supply of water and a great disinclination to send anyone a bill.','The price of water will go on the back of the washhouse tickets. The lower numbers are the more expensive ones.'],
  ['Adel and Kitten','una','pen','lamp','Kitten would like to teach the silent language at the printing house.','They start a little class. On warm days the whole group can be seen talking across the roofs.'],
  ['Crispin','ava','cook','table','The boy needs a kitchen where the bird is an equal partner.','The oven is warm. A little iron step on the counter brings the bird to eye level with its customers.'],
  ['Hade','nel','oar','hand','The new barber has a proposal to shave his clients on the way to work.','They practise with a piece of wet soap on the blade until they can make it across the harbour without drawing blood.'],
  ['The Little Ones','toma','nurse','lamp','The carved children need a stone to lean against if they’re to stand in the hospital garden all year.','They put in a seat against the south wall. There is room for all the little ones and a little room left over.'],
  ['Iri Sail','pete','oar','lamp','Two lamps at the river mouth are burning three nights’ oil in one. Iri wants to teach the old way of trimming.','From the morning after the lesson a fine blue ring burns around each flame.'],
  ['Marl','quin','pen','hand','There are seven apprentices to pay and only one purse.','The bookbinders take on all seven. They are allowed to put their own names on the spine.'],
  ['The wader','lise','fish','table','A girl with enormous wooden feet wants to go fishing before school.','She sells enough before breakfast for a pair of very small leather shoes for the classroom.'],
  ['Chair Four','ova','court','keel','The captain of the court refuses to admit furniture unaccompanied.','In the end it goes in on the arm of an usher. It becomes the custom to sit a child on it whenever someone is giving evidence.']
]
export const hostInit=()=>({sponsors:{},applicant:-1})
const migrants=c=>c.state.flags.tenement?.sent||[]
const open=(f,k)=>!Object.values(f.sponsors).some(x=>x.who===k)
const accepts=(f,i,k)=>people[i][1]===k||people[i][2]===cast[k].trade||friend(f,k)>=3
function describe(c,i){
  const [,k,t,b]=people[i]
  const trades={cook:'a cook',hand:'a labourer',court:'a court contact',fish:'a fisher',oar:'a boat hand',pen:'a writer',nurse:'a nurse'}
  return (open(c.f,k)?cast[k].name+' at '+site(spot(c.f,k,c.hour))+', ':'')+trades[t]+' or a friend at bond 3. '+ward[b]+' will put up the first tools.'
}
export function hostNote(c){
  const f=c.f,i=f.applicant
  return i<0?'':'Find a sponsor for '+people[i][0]+'. '+describe(c,i)
}
export function hostStreet(c,add){
  if(!migrants(c).length)return
  const f=c.f,i=f.applicant
  if(here(c)==='House')menu(c,add,'hosts','Help arrivals from Basket End','Match a new neighbour to someone already living on either shore. Each person can help one household.')
  if(i<0)return
  const possible=[...new Set([...local(c),f.company].filter(Boolean))].filter(k=>open(f,k)&&accepts(f,i,k))
  for(const k of possible){
    const p=cast[k],[n,,trade,seat,,end]=people[i],closeMatch=p.seat===seat||p.trade===trade
    add('sponsor'+k,'Introduce '+n+' to '+p.name,{group:'A new neighbour',hours:1,
      hint:'Permanent sponsor. '+ward[seat]+' standing +2. '+(closeMatch?'A close match earns 6 coin.':'Earn 3 coin.')+' A favour by post at Basket End.',
      disabled:understands(f,p.l)?'':'Find an interpreter or learn their language.'},()=>{
      f.sponsors[i]={who:k,seat:p.seat};f.applicant=-1;bond(f,k,2);move(f,seat,2);c.give('coin',closeMatch?6:3)
      c.log(p.name+' listens to the proposal twice. '+end+' A letter is on its way to Basket End.')
      if(Object.keys(f.sponsors).length>=3)c.mark('hosts','Found work for three arrivals from Basket End')
    })
  }
}
export function hostScene(c){
  const f=c.f
  return 'Each sponsor can help once. Bring the request in person. A matching trade or bench earns better pay.\n'+
    migrants(c).map(i=>people[i][0]+' · '+(f.sponsors[i]?cast[f.sponsors[i].who].name+' — '+people[i][5]:people[i][4])).join('\n')+
    (f.applicant>=0?'\n\n'+hostNote(c):'')
}
export function hostPages(c,add){
  const f=c.f
  for(const i of migrants(c)){
    if(f.sponsors[i])continue
    add('request'+i,'Carry the request for '+people[i][0],{hours:0,hint:describe(c,i)+' Replaces any current request.',group:i<6?'First arrivals':'Later arrivals'},()=>{
      f.applicant=i;close(f);c.log(hostNote(c))
    })
  }
  if(f.applicant>=0)add('norequest','Set down the request',{hours:0},()=>{
    f.applicant=-1;c.log('The slips go back into the pigeonholes.')
  })
}
