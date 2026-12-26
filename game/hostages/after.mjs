import {residents,where,town,address,above,together} from './lift.mjs'
import {warScene,warActions,openWar} from './war.mjs'
import {supplies,nursery,forge,prison,ruling,childFree} from './cases.mjs'
export const afterItems={
  hostagesLure:{name:'Trainer’s lure',tags:'tool feather',slot:'offhand',traits:{wild:1,sight:2},desc:'Turn two fingers to imitate a whole flight of swans.'},
  hostagesSpurs:{name:'Spurs of office',tags:'metal gold',slot:'feet',traits:{speed:1,speech:2},desc:'The last token of the royal exchange. They ring in the presence of a duty.'},
  hostagesCord:{name:'Wrist cord of the Two Pins',slot:'charm',traits:{heart:1,focus:1},tags:'silk thread',desc:'It tightens when someone you love is having a hard day.'}
}
const base='hostagesPins',air='hostagesAloft'
const pilot={E:'Eren',B:'Bay'}
const ready=f=>f.children&&f.mother&&f.union
const seats={queen:'Queen of Kestel',keeper:'keeper of the heart',caller:'pathfinder',king:'King of Latch',captain:'captain of the horse',farrier:'travelling smith'}
function prefer(f,k){
  return k==='E'?f.mother==='tomb'?'queen':f.mother==='debt'?'keeper':'caller':f.union==='officer'?'captain':'farrier'
}
const outlaw=(f,job)=>job==='captain'&&f.union==='out'
const office=(f,job)=>outlaw(f,job)?'captain of the free troop':seats[job]
const jobs=f=>'Eren · '+(seats[f.jobE]||'undecided')+' / Bay · '+(office(f,f.jobB)||'undecided')
export function afterLead(f){
  if(f.final)return 'The Two Pins · '+jobs(f)+'. '+(f.final==='rift'?'The pilots have parted.':'Visit their districts for work.')
  if(f.war)return 'Two Pins · Settle the battle in the '+where(f,'C')+'.'
  if(ready(f))return f.jobE&&f.jobB?'Hear the last oath at the Two Pins.':'Visit the pilots before the last oath. '+(!f.jobE?'Eren at the prison ('+where(f,'P')+'). ':'')+(!f.jobB?'Bay at the forge ('+where(f,'F')+').':'')
  return 'Two Pins · '+[!f.mother?'Find Eren in the prison ('+where(f,'P')+').':'',!f.union?'Meet Bay at the forge ('+where(f,'F')+').':'',!f.children?'Meet the next wards at the nursery ('+where(f,'N')+').':''].filter(Boolean).join(' ')
}
export function afterScene(c){
  const f=c.f
  if(f.bouts&&c.at!==base&&above(f,'C')===(c.at===air))return warScene(c)
  return [afterLead(f),[false,true].map(x=>address(x)+' · '+residents(f,x).map(k=>town[k][0]).join(', ')).join('\n'),ruling(f),f.ferry==='ready'?'One free passage.':'',f.doctor==='ready'?'Hospice cart waiting.':''].filter(Boolean).join('\n\n')
}
const words={
  queen:'“There are things I want to do with a whole country at my back.” She has a list. At the top, underlined twice, is an order to measure the temperature of the sea.',
  keeper:'“The heart skips on the third beat. It’s done that as long as I can remember. I used to think it was a kettle coming to the boil.” She signs up for the first shift.',
  caller:'Eren cuts a map into the white of the feather, working outwards until she is standing on the tip with a continent behind her.',
  king:'Bay returns to Latch with a horse in his mother’s colours and a little wooden duck in the pocket of his coronation robe.',
  captain:'He spends the first afternoon getting the men to ride backwards, out of curiosity. By evening they have made a pretty dance of it.',
  farrier:'Bay turns the golden clasp of his cloak into a very good pair of hoof nippers. “I shall have to go to market,” he says, surprised and pleased.'
}
function commission(c,add,k){
  const f=c.f,who=pilot[k],key='job'+k,own=prefer(f,k),realm=k==='E'?'K':'L',royal=k==='E'?'queen':'king'
  if(f[key])return
  const group=who+'’s future'
  function choose(job,kind){
    const imposed=kind==='royal',persuaded=kind==='friend'
    const free=outlaw(f,job)
    add('post'+k+job,(imposed?'Crown ':persuaded?'Ask ':'Trust ')+who+' · '+office(f,job),{group,hint:imposed?'Spend 2 backing. Lose 1 trust and 1 friendship.':free?'Lead the deserters. They carry private letters for iron. Permanent.':persuaded?'Need trust 3. The choice is permanent.':'Their own wish. +1 trust.',disabled:imposed&&f[realm]<2?'Need 2 '+(realm==='K'?'Kestel':'Latch')+' backing.':persuaded&&f[k]<3?'Need trust 3.':''},()=>{
      if(imposed){f[realm]-=2;f[k]--;f.ties--}
      else if(!persuaded)f[k]++
      f[key]=job
      if(job===royal&&!c.has('hostagesSpurs'))c.give('hostagesSpurs')
      if(free)c.log('A boy asks the two farriers to read a proclamation. Bay gets as far as “all men returning to their colours by sunset” when Sol tears it down. Behind it is another sheet. The horse guard has voted to go with the horses. There are forty signatures and a great many crescents of mud.\n\n“Captain,” says Sol. “You’re standing on the roll.”')
      else c.log((imposed?'The council does the asking for you. It comes out as an order. ':'')+words[job])
    })
  }
  choose(own,'self')
  for(const job of k==='E'?['queen','keeper','caller']:['king','captain','farrier']){
    if(job===own||job==='king'&&f.union==='out')continue
    choose(job,job===royal&&f[k]<3?'royal':'friend')
  }
}
function summit(c,add){
  const f=c.f,group='The last oath'
  if(!f.patch&&!together(f,'F','P'))add('visit','Arrange one private visit',{group,hours:3,cost:f.ferry==='ready'||c.done('gaol:house')?{}:{rope:1},hint:'Friendship +1. '+(f.ferry==='ready'?'Spend the free passage.':'Bridge the gap between households.')},()=>{
    if(f.ferry==='ready')f.ferry='spent'
    f.ties++;f.patch=true;c.log('You have a fine speech ready. They get straight down to mending a torn pocket. Bay holds the trousers and Eren works the needle, and they talk and talk and talk.')
  })
  const joint=f.ties>=3&&f.E>=2&&f.B>=2&&childFree(f)
  const result=joint?'school':f.ties>=2?'letters':'rift'
  add('oathDay','Call the pilots to the ledge',{group,hint:joint?'Found a joint flying school.':(result==='letters'?'Friends by letter.':'The pilots part.')+' School needs the children free, friendship 3 and trust 2 each.'},()=>{
    f.final=result
    c.mark(result,joint?'Founded the school of free flight':result==='letters'?'Carried the last two letters':'Witnessed the parting of the wings')
    if(result!=='rift')c.give('hostagesCord')
    c.log((f.children==='bound'?'Two scared children stand where Bay and Eren stood.':'The place reserved for the next hostages stands empty.')+' '+(joint?'They lay the wings side by side. One is a hand’s breadth longer. All these years Eren has been beating a little faster to keep up. “That,” says Bay, turning to the new pupils, “is what to look out for on the first day.”':result==='letters'?'They have a great many promises to keep and they do not make any new ones. As they walk away each surreptitiously gives you a letter for the other.':'He is halfway down the steps before she says his name. There is a very long moment in which he could still turn round. A gust of snow closes over him.'))
  })
}
function work(c,add,k){
  const f=c.f,job=f['job'+k],group='An old pupil'
  if(f['day'+k]===c.day)return
  const [label,hint,cost,fn]={
    queen:['Survey the queen’s new coastline','6 coin and 1 Lore.',{},()=>{c.give('coin',6);c.xp('lore',1);c.log('You draw a tide line along the wharf in chalk. A bank of fish rises to inspect it.')}],
    king:['Escort a petition to Bay','6 coin and 1 Heart.',{},()=>{c.give('coin',6);c.xp('heart',1);c.log('Bay sends out for a stool so the petitioner can see the point on the map.')}],
    keeper:['Watch a shift with Eren','Full healing and 2 herbs.',{},()=>{c.heal(c.maxHp);c.give('herb',2);c.log('Your own pulse settles into step with the big heart.')}],
    caller:['Call a route with Eren','5 coin and 1 ink.',{},()=>{c.give('coin',5);c.give('ink');c.log('In the lee of a moving mountain you plot the route of a single swallow.')}],
    captain:['Drill with Bay’s new troop','3 coin and 2 Blade.',{},()=>{c.give('coin',3);c.xp('blade',2);c.log('The horses know every feint you know. You learn a new one from the youngest mare.')}],
    farrier:['Turn old shoes into stock','2 iron for an ore.',{ore:1},()=>{c.give('iron',2);c.log('Bay packs the iron in sawdust and straps a horseshoe over the lid for luck.')}]
  }[job]
  add('work'+k,label,{group,hours:4,hint:hint+' Once daily.',cost},()=>{f['day'+k]=c.day;fn()})
}
export function afterActions(c,add){
  const f=c.f,here=k=>above(f,k)===(c.at===air)
  for(const [id,name] of [[air,'Ride the quill aloft'],['hostagesVale','Walk down into the vale'],[base,'Return to the Two Pins']])if(c.at!==id)add(id,name,{group:'The quill road'},()=>{
    c.move(id);c.log('The broken road bends under you, then straightens.')
  })
  if(c.at===base){
    if(f.jobE&&f.jobB&&!f.final)summit(c,add)
    return
  }
  if(f.war){
    if(here('C'))return f.bouts?warActions(c,add):openWar(c,add)
    return
  }
  if(!ready(f)){
    supplies(c,add,here)
    if(here('N'))nursery(c,add)
    if(here('P'))prison(c,add)
    if(here('F'))forge(c,add)
    return
  }
  for(const [k,district] of [['E','P'],['B','F']])if(here(district)){
    if(!f.final)commission(c,add,k)
    else work(c,add,k)
  }
  if(!f.final&&!f.patch&&here('M')&&!f.ferry&&!together(f,'P','F'))supplies(c,add,here)
}
