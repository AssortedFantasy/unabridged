import {folk,ids,name,names,key,taste,cords} from './people.mjs'
import {galaState,galaDish,galaIntro,award} from './galas.mjs'
import {news} from './news.mjs'
// Dish ids remain stable while an unfinished meal is away. Optional imports
// are spent only on passing the platter, never on a preview.
const dishes={
 pepper:['Sefe’s pepper bread','spice soft sharp',5,'A little bubble bursts inside each roll. The air fills with pepper. Everyone sneezes.'],
 soup:['Split peas with lovage','soft green',3,'A wooden paddle stands up by itself in the pot. You finish each bowl with a fistful of little pale leaves.'],
 toast:['Burnt onion wafers','smoke crisp',3,'You toast the onions in their jackets until they smell like a house fire. The paper-thin rounds shatter into flakes.'],
 fruit:['Plums in sour syrup','sweet sharp',3,'The plums go into the pot whole and come out like little open mouths.'],
 rice:['Wedding rice','rich spice',3,'A copper lid comes off in a cloud of cloves. There is a thick gold crust at the bottom.'],
 bread:['Bread pudding','soft sweet',4,'Bread, milk, little black currants. The corners are the best part.'],
 fish:['Peppered fish skin','crisp spice',4,'The skin lifts clean away on the knife. A patter of black pepper sets everyone sneezing.'],
 herb:['Mint pickle','green sharp',4,'You bruise the tender stems between two folding boards and toss them with pickled radish.'],
 oil:['Smoked garlic confit','rich smoke',4,'Ten cloves go into the dish and nine reach the table. You lick your thumb.'],
 coreBrown:['Ale dumplings','smoke soft',5,'The dark bitter gravy is a taste of the cellar at the Fox and Firkin.'],
 feastLunch:['Wick’s high tea','sweet rich green',5,'The hay chest opens. In it, between the parcels, a handful of tiny scissors for the grapes.'],
 plotPie:['Pie with little ears','crisp rich spice',5,'You follow the row of little ears around the crust with the tip of a knife.']
}
const families=[
 ['fish meat shell','Firepit skewers','smoke spice'],['cream cheese egg milk','Little savoury custards','rich soft'],
 ['fruit berry sugar honey','Candied peel','sweet crisp'],['grain bread nut','Spiced seedcake','sweet spice'],
 ['root vegetable fungus herb spice','Kitchen garden fritters','crisp green']
]
const imported=(c,id)=>{
 const o=c.items[id]
 if(!o||o.slot||!o.tags.includes('food')||o.tags.some(x=>['quest','artifact','treasure','relic','poison'].includes(x)))return
 const row=families.find(([tags])=>tags.split(' ').some(t=>o.tags.includes(t)))
 if(row)return [row[1]+' · '+o.name,row[2],5,'You leave a little '+o.name.toLowerCase()+' on a side plate for anyone who wants to try it plain.']
}
const dish=(c,id)=>c.f.meal.gala&&id.startsWith('role')?galaDish(c,c.f.meal,Number(id.slice(4))):dishes[id]||imported(c,id)
const house=['soup','toast','fruit','rice','pepper']
const wants=(i,d)=>folk[i][2].split(' ').some(t=>d[1].split(' ').includes(t))
const eats=(i,d)=>!d[1].split(' ').includes(folk[i][3])
const join=(a,b)=>[...new Set([...a,...b])]
const pair=(a,cb)=>a.slice(1).forEach((v,i)=>cb(a[i],v))
function reach(t,d,start){
 return t.seats.slice(start).filter(i=>eats(i,d)).slice(0,d[2]+Number(t.extra))
}
const label=(a,d)=>a.map(i=>name(i)+(wants(i,d)?' ♥':'')).join(', ')
export function tableScene(c){
 const f=c.f,t=f.meal
 if(!t.live)return (t.gala?galaIntro(t.gala):'Invite one to five neighbours in order along the bench. Introduce neighbours who share a course to string a line between their windows. Talk to someone over a favourite for an invitation home.')+(t.seats.length?'\n\nBench · '+t.seats.map(name).join(' → '):'')
 const s=t.seats.map(i=>name(i)+(t.happy.includes(i)?' ♥':t.fed.includes(i)?' ✓':' hungry')+' ('+taste(i)+')').join(' → ')
 if(t.chat.length)return s+'\n\nAt this course · '+label(t.chat,dish(c,t.dish))+'. Choose one conversation. A heart on this course earns a return invitation for anyone in that conversation.'
 if(t.gala)return s+'\n\n'+galaState(t)+(t.round<3?' Select a cook. They add a favourite flavour, both after a return visit.':'')
 if(t.dish)return s+'\n\n'+dish(c,t.dish)[0]+'. Pass to the right from any seat. Hearts show favourites. Those who pass on the dish leave their share for the next person.'
 return s+'\n\n'+(t.round<3?'Course '+(t.round+1)+' of 3. Choose a dish to see who can share it.':'The coals are grey.')+' A tick means fed, a heart means delighted.'
}
function invite(c,i){
 const f=c.f,t=f.meal
 if(!wants(i,dish(c,t.dish))||f.invited.includes(i))return
 f.invited.push(i)
 c.log(name(i)+' invites you over. Look under Return visits after supper.')
}
function clear(t){t.chat=[];t.dish='';t.round++}
function talk(c,add){
 const f=c.f,t=f.meal,d=dish(c,t.dish)
 pair(t.seats,(a,b)=>{
  if(!t.chat.includes(a)||!t.chat.includes(b))return
  const k=key(a,b),[title,text]=cords[k],old=f.lines.includes(k)
  if(old)return news(c,add,k,a,b)
  add('pair'+k,name(a)+' & '+name(b)+' · '+title,{group:'Introduce',hours:0,hint:'String a breakfast line. '+label([a,b],d)},()=>{
   f.lines.push(k);(t.fresh??=[]).push(k);c.log(text+' They run a length of twine between their windows to pass things back and forth.')
   invite(c,a);invite(c,b);clear(t)
   if(f.lines.length===1)c.log('Something tugs on the line. A little enamel bowl bumps against the sill. Under it, in Sefe’s hand, are two words. FIRST BREAKFAST. Look outside after supper.')
   if(f.lines.length===28){c.mark('all','Strung every window in the Orange Kitchen');c.give('supperLace');c.log('You look out on a geometry of knots and little wheeling baskets. Someone has worked the pattern into a shawl for you.')}
  })
 })
 for(const i of t.chat){
  const first=!f.listened.includes(i)
  add('hear'+i,'Listen to '+name(i),{hours:0,group:'One to one',hint:(first?'Hear a confidence and learn a recipe. ':'')+(wants(i,d)&&!f.invited.includes(i)?'Earn an invitation.':'Share a quiet minute.')},()=>{
   if(first){f.listened.push(i);c.log(folk[i][5]+'\n\n'+name(i)+' teaches you to make '+specials[i][0].toLowerCase()+'. You can serve it when they come again.')}
   else c.log(f.home[i]?visitors[i]:name(i)+' sits back, comfortable enough now to leave a little silence between you.')
   invite(c,i);clear(t)
  })
 }
 if(t.round<2&&t.seats.length>2)add('shift','Ask the first guest to change ends',{hours:0,group:'Make room',hint:'Spend this conversation to bring the two ends together.'},()=>{
  t.seats.push(t.seats.shift());clear(t);c.log(name(t.seats.at(-1))+' takes a cup along to the far end.')
 })
}
const visitors=[
 'Ando lets you feed one of the twins. With great ceremony the child offers a spoonful back.',
 'Bina teaches you to trim a wick without looking at the flame.',
 'Cor brings out the last page of a new novel. It ends in the middle of a',
 'Dulcie makes the glass carp swim by wiggling her ears.',
 'Ebb has a letter from home. A second bridge at last.',
 'Fara shows you the first little crab of the catch, still perfectly transparent.',
 'Gil’s queen plays the lute on the wall. In a low voice he sings both parts.',
 'Hedd tells you she is making another set of bowls. She has counted the spoons.'
]
const specials=[
 ['Nursery mash','soft rich smoke'],['Night buns','crisp smoke spice'],['Printer’s biscuits','sweet crisp sharp'],
 ['Bathhouse cream','sweet soft green'],['Pear tart','rich sharp crisp'],['Rock pool salad','green sharp spice'],
 ['Palace stew','spice rich soft'],['Green fire relish','spice green smoke']
]
specials.forEach(([n,t],i)=>dishes['own'+i]=[n,t,4,name(i)+' shows you the right moment to take the pan off the heat. Everybody crowds round.'])
export const newMeal=()=>({seats:[],live:false,dish:'',chat:[],happy:[],fed:[],round:0,extra:false,page:0,imports:false})
function place(c,t,a,d){
 t.chat=a;t.fed=join(t.fed,a);t.happy=join(t.happy,a.filter(i=>wants(i,d)))
 c.log(d[3]+'\n\n'+names(a)+' share '+d[0].toLowerCase()+'.')
}
function serve(c,add){
 const f=c.f,t=f.meal,d=dish(c,t.dish)
 const free=house.includes(t.dish)||t.dish.startsWith('own')
 t.seats.forEach((v,j)=>{
  if(!eats(v,d))return
  const a=reach(t,d,j)
  add('pass'+v,'Start at '+name(v),{group:'Pass the dish',hint:label(a,d),hours:free?1:0,cost:free?{}:{[t.dish]:1}},()=>{
   place(c,t,a,d)
  })
 })
 add('back','Change dish',{hours:0},()=>{t.dish='';c.log('You set the pan aside.')})
}
function menu(c,add){
 const f=c.f,t=f.meal
 function option(id,group){
  const d=dish(c,id),a=t.seats.filter(i=>eats(i,d))
  const love=a.filter(i=>wants(i,d)),skip=t.seats.filter(i=>!eats(i,d))
  add('dish'+id,d[0],{group,hours:0,disabled:!a.length?'No takers.':'',hint:Math.min(5,d[2]+Number(t.extra))+' portions · '+d[1]+(love.length?' · ♥ '+names(love):'')+(skip.length?' · skips '+names(skip):'')+(group==='From your bag'?' · Uses 1 on serving.':' · 1h on serving.')},()=>{
   t.dish=id;c.log('You bring out the plates for '+d[0].toLowerCase()+'.')
  })
 }
 if(t.gala&&t.round<3){
  const g=t.gala
  for(const i of t.seats)if(!g.leads.includes(i)){
   const id='role'+i,d=dish(c,id),a=t.seats.filter(v=>eats(v,d)),l=a.filter(v=>wants(v,d))
   add('lead'+i,name(i)+' · '+d[1],{group:'Cook '+d[0],hint:'♥ '+(names(l)||'Nobody')+' · serves '+(names(a)||'nobody'),disabled:!a.length?'Nobody eats it.':''},()=>{
    t.dish=id;g.leads.push(i);g.scores.push(l.length);place(c,t,a,d)
   })
  }
 }else if(t.round<3){
  if(!t.imports){
   house.filter(id=>id!=='pepper'||f.shows.wake).forEach(id=>option(id,'From the common larder'))
   for(const i of t.seats)if(f.listened.includes(i))option('own'+i,'Cook together')
  }
  const bag=Object.keys(c.state.bag).filter(id=>c.state.bag[id]&&!c.wears(id)&&dish(c,id))
  if(t.imports){
   const pages=Math.max(1,Math.ceil(bag.length/7)),p=t.page%pages
   bag.slice(7*p,7*p+7).forEach(id=>option(id,'From your bag'))
   if(pages>1)add('next','More food · '+(p+1)+'/'+pages,{hours:0},()=>{t.page=(p+1)%pages;c.log('You turn over another basket.')})
  }
  if(t.imports||bag.length)add('bag',t.imports?'Back to common larder':'Use food from your bag',{hours:0,hint:'Imported dishes take no time to serve.'},()=>{t.imports=!t.imports;c.log(t.imports?'You unpack your provisions.':'You return to the stove.')})
 }
 const hungry=t.seats.filter(i=>!t.fed.includes(i)),full=t.happy.length===5
 add('end',hungry.length?'Make plain rolls and finish supper':'Wash up together',{group:'Close the kitchen',hours:hungry.length?2:1,hint:(hungry.length?'Feed '+names(hungry)+'. ':'')+'Heal '+(2+t.happy.length)+' health.'+(full?' Keep a picnic.':'')},()=>{
  c.heal(2+t.happy.length);c.xp('heart',1);f.count++;f.meal=null
  if(!f.plan&&t.seats.length>=2)f.lastSeats=t.seats
  if(f.plan)f.window=true
  c.log((hungry.length?'You knead a little dough for the late eaters. ':'')+'As the plates pass down the line you hear '+name(t.seats[0])+' humming the tune you have been humming all evening.')
  if(t.happy.length)c.mark('first','Cooked a favourite at Sefe’s table')
  if(full){c.give('supperPicnic');c.mark('five','Delighted five at one supper');c.log('Five people wrap up the best bits for your breakfast.')}
  if(c.done('supper:walks')&&t.round){c.give('supperPicnic');c.log('Your travelling companions leave a picnic for the next outing.')}
  award(c,t)
 })
}
export function table(c,add){
 const f=c.f,t=f.meal
 if(t.live){
  if(t.chat.length)talk(c,add)
  else if(t.dish)serve(c,add)
  else menu(c,add)
  return
 }
 if(!t.seats.length&&f.lastSeats.length)add('again','Invite the last party again',{hours:0,hint:names(f.lastSeats)},()=>{t.seats=f.lastSeats.slice();c.log(names(t.seats)+' take their places.')})
 if(t.seats.length<5)for(const i of ids)if(!t.seats.includes(i)){
  const j=t.seats.at(-1),k=j==null?'':key(i,j)
  add('seat'+i,name(i)+' · '+folk[i][1],{group:'Next seat',hours:0,hint:taste(i)+(k?' · '+(f.lines.includes(k)?'Already linked to '+name(j):cords[k][0]):'')},()=>{
   t.seats.push(i);c.log(name(i)+'. '+folk[i][4])
  })
 }
 if(t.seats.length){
  add('begin','Sit down to supper',{hours:0,disabled:t.gala&&(t.seats.length<4||t.gala.cast.some(i=>!t.seats.includes(i)))?'Invite four or five including the named cooks.':'',hint:'Up to three courses. Delight five for a picnic.'},()=>{
   t.live=true;t.extra=c.rank('craft')>=3||c.done('feast:first')||f.home[0]==='bench'
   c.log(t.extra?'With a practised hand you stretch every dish an extra portion.':'The stove is hot. Three pans hang within easy reach.')
  })
  add('undo','Remove '+name(t.seats.at(-1)),{hours:0},()=>{c.log(name(t.seats.pop())+' will come another time.')})
 }else add('stop','Fold the cloth away',{hours:0},()=>{f.meal=null;c.log('The table is yours whenever you want it.')})
}
