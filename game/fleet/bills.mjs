// A trade tender uses real articles out of a freight shed. Terms are
// negotiated again after three full deliveries. Marks and named partners
// let an established player start as a preferred supplier, not a spectator.
import {hasTag,centre,capacity,value,bulk,worksAt} from './land.mjs'

const bill=(to,buyer,goods,n,hours,extra,deed,profession,letter,after)=>({
  to,buyer,tags:goods.split(' '),n,hours,extra,deed,profession,letter,after
})
export const clients=[
 bill('market','The morning ovens','grain food',3,9,4,'village:career','Malt End',
   '“Bring enough for the first loaves before we have to draw the hot ash. The men standing in the rain at five in the morning want their breakfast at five.”',
   'The head baker has found the little room off the cooling floor a use. Carriers on an overnight layover can catch four hours’ sleep there.'),
 bill('green','Malt End sick club','herb medicine honey',2,14,6,'bar:clinic','Wages Office clinic',
   'The members put a halfpenny each in a wooden pump handle. When it gets to fourteen pennies it falls open. They would like to set up a regular order.',
   'A pair of crutches hangs in the waiting room, shortened from the bottom up three times for children in the same family.'),
 bill('quay','Penny’s landing','fish bait insect',3,10,5,'angle:ring','river survey',
   '“Put your hook in before the river warms. Come late and you can come straight back with your load for all the good it will do.”',
   'The tackle shop marks out two deep boxes on the quay with cover enough to keep worms for a second day.'),
 bill('pass','Cross Sticks','hay feed grain fiber',4,15,5,'ranch:yard','stockyard',
   'The new drove has come down off the snow looking for the grass that was there in August. The stables will take anything the animals can keep down.',
   'By the end of the month the horses know the sound of the feed cart even on a dark morning.'),
 bill('mine','The west adit','timber wood plank',3,18,7,'bar:law6','pit wage committee',
   'The old roof props have begun to split lengthways. The men have agreed to go in again if there is a cart at the gate with good wood on it.',
   'The first beam has a row of notches in it. One for every day the shift has come home whole.'),
 bill('free','Ninth ward loom room','fiber wool silk textile cloth',4,14,6,'silk:master','mill',
   '“Don’t leave it at the office. The loading door is round the corner. Please make sure your driver knows what a loading door is.”',
   'A line of ribbon sewn down the side of each new roll shows which way up to feed it into the loom. The girls have picked your colours.'),
 bill('court','Legal quarter','paper ink wax',2,20,9,'bar:admitted','law practice',
   'Two copies for the bench and one each for a prosecution that grows by a man a day. The stationer will take anything a clerk can make a mark with or on.',
   'The copyists slip a letter under the string on the empty crate. It is a bill for a single penny, cancelled, marked as payment for your introduction to the bench.'),
 bill('vine','St Virga’s boarders','food fruit dairy',4,16,6,'school:graduate','St Virga’s',
   'At the bottom of the list someone has written “and if possible not so much boiled apple.”',
   'A great exchange of parcels on the last day of school. A girl trades a fresh cheese for an entire summer of French lessons.'),
 bill('ink','The Little Gull','paper dye pigment ink',3,13,8,'press:publisher','newspaper',
   'The printer has more copy than she can set and no supplies upon which to set it. Her rates go up in a week with two elections.',
   'A boy selling papers at a stale crossroads has put your arrival times where the illustrated murders used to go.'),
 bill('spire','League kitchens','grain food oil salt',5,18,7,'spy:welcome','travellers’ kitchen',
   'You are asked to leave the sacks on the step and go away without asking how many are sitting down. The number changes over the course of the same meal.',
   'On the third doorstep a folded piece of oilskin waits for the driver, with patches sewn in where the reins rub a hole in his knees.'),
 bill('brass','Company of the cable','metal ore copper coal fuel',4,20,10,'engineer:contact','cable works',
   '“Any wagon bringing bars must leave the same day with its weight in men. They’ll have been on shift for fourteen hours. Give them the inside.”',
   'The men have subscribed for an alarm cord from the rear seat to the box. The driver rang it himself the first time to be sure it worked.'),
 bill('fen','The Blue Pottle','herb fungus glass salt mineral',2,17,8,'brew:boil','alchemical still',
   '“Mark the crate on every face. If they leave it upside down again it takes us half the morning to decide which way up to open it.”',
   'One bottle comes back retaining the light of the marsh at noon. For the next few weeks the driver uses it to read at night.'),
 bill('woods','Hartwood carriers','rope cord leather fiber',3,14,6,'flora:carriers','plant carriers',
   'The men put a carrying rope round the bark before the first stroke of the blade. Cut timber is not the only thing that has to come down out of a tree.',
   'A red oval on a beech at the head of the trail records a day the woodmen sent down two living men and a nest of field mice on the same line.'),
 bill('steppe','The moving stud','feed hay leather hide wool',3,22,10,'nomad:stud','stud',
   'The camp is on its way east. The delivery address has the names of three hills in it, one of them crossed out and replaced with a picture of a broken axle.',
   'A foal is born on the trampled patch where your sacks were stacked. One ear is just the shape of a long dressing needle.'),
 bill('frost','Beam keepers','fuel wood oil charcoal',4,20,11,'winter:beam','winter tower',
   'The contract forbids a driver to put down a sack in a place where its shadow can cover the strip of spring along the foot of the tower.',
   'On the third invoice a pressed yellow flower is stuck fast to the wax.'),
 bill('high','Top camp','warmth fur felt wool cloth',3,17,8,'road:merchant','pass freight',
   'The fastest man on the road has lost the feeling in his hands. The camp will pay for enough warm stuff to outfit a crew and the man who goes ahead to cut the steps.',
   'On the highest hairpin a little red rag tied round a pole shows where a coach may stop without a wheel going over the edge.'),
 bill('still','Crown musters','grain food cloth',4,18,8,'host:peace','army commissary',
   'At the end of the roll a note. “Match the rations on both sides of the river. We are trying to discourage crossings after dark.”',
   'Two mess tins, one thin as paper, come back in your wagon. They have the same name punched into the rim.'),
 bill('jade','Sea wall fund','stone brick mortar timber',4,24,11,'exchange:charter','chartered company',
   'The surveyor has found a place where the wall bends under the weight of the river. The labourers have begun to drive their stakes while they wait.',
   'On the river side of the new work a little boy has pressed the sole of his foot into the wet mortar.'),
 bill('orchard','The honey house','sugar honey flower seed fruit',3,14,6,'colony:freight','ant carriers',
   'The order comes on the surface of a strip of bark in letters too small to read without a lens. The quantity is a large one in any country.',
   'For every delivery a dozen very small cheques arrive folded under a seed husk. All are honoured.'),
 bill('coast','Recovery sheds','rope oil cloth tar',4,15,8,'fleet:river','inland boat service',
   'The line boat follows the river to the last fresh water under the bridge. From there a man has to run for the customs shed before the others can land.',
   'The customs officer has moved his desk down to the fresh water mark. He has to move it again almost every day.'),
 bill('sun','The pigeon keepers','grain seed salt fruit',4,25,12,'tower:city','Ibis Gate works',
   '“No open sacks. No red ribbons. They can get in under the flap without waking a soul and chew through a whole bag by morning.”',
   'On the new roost a little bell goes off as the first bird comes in. The man who pulls the cord has stopped pretending he can count them.')
]
export const account=()=>({full:0,short:0,units:0,income:0,terms:'',day:-1})
export const at=k=>clients.findIndex(b=>b.to===k)
export const allowed=(c,b,k)=>hasTag(c,k,...b.tags)
export const preferred=(c,n)=>c.done(clients[n].deed)
// These are goods made by the consignee or taken by them in payment.
// Never touch the public exchange until a carrier actually offers them there.
const backhaul={
 market:'bread',green:'exWax',quay:'exCure',pass:'exMilk',mine:'exCoal',free:'exFelt',
 court:'exSeal',vine:'exWine',ink:'exPaper',spire:'exJar',brass:'exNail',fen:'exBlue',
 woods:'exOak',steppe:'exHide',frost:'exWool',high:'exTin',still:'exCheese',jade:'exVelvet',
 orchard:'exWax',coast:'exPlank',sun:'exFlax'
}
export function offer(c,i){
 const k=backhaul[clients[i].to],price=value(c,k)
 const n=price<5?2:1
 const cost=Math.max(1,n*price-2)
 return {k,n,cost,label:n+' '+c.item(k).name+' in place of '+cost+' coin on every full, timely delivery. Collect in the buyer’s town or schedule another pickup there.'}
}
export const itemsFor=(c,v,n,loc)=>Object.keys(c.f.yards[loc]?.stock||{}).filter(k=>allowed(c,clients[n],k)&&capacity(c,v,k)>0)
export function clientPrice(c,n,k,q){
 const f=c.f,x=f.accounts[n],b=clients[n]
 const preferredRate=preferred(c,n)?2:0
 const base=Math.max(1,Math.min(22,value(c,k)))+1+preferredRate+Number(x.terms==='quality')
 const gross=base*q+(q>=b.n?b.extra+Number(x.terms==='retail')*4:0)
 return gross
}
export function contractQuote(c,i,k,q){
 const amount=clientPrice(c,i,k,q)
 const lot=c.f.accounts[i].terms==='exchange'&&q>=clients[i].n?offer(c,i):null
 if(!lot||lot.cost>amount)return {amount,lot:null}
 return {amount:amount-lot.cost,lot}
}
export const show=(c,i)=>{
 const f=c.f,b=clients[i],x=f.accounts[i]
 const good=preferred(c,i)?'Preferred · +2 per unit':'Preferred rate via '+b.profession
 return [b.buyer+' at '+centre(c,b.to)+' · '+b.n+' units · '+b.hours+'h · '+b.tags.join(', ')+'.',
    b.letter,
    'Dispatch from a different freight shed. The clock starts on departure. Base appraisal capped at 22 + 1 per unit, then '+b.extra+' coin for a full load. Half pay for late work. '+good+'.',
    !x.terms||x.terms==='exchange'?(x.terms?'Standing exchange. ':c.job==='barter'?'“No empty wagons,” says the buyer, recognising a fellow factor. “We can arrange that.” ':preferred(c,i)?'Partners can arrange an exchange. ':'Factors and preferred suppliers may sign for a return load. ')+offer(c,i).label:'',
    x.full+' full on time, '+x.short+' short or late · '+x.income+' coin earned. '+(x.terms?'Renewed · '+x.terms+'.':x.full>=3?'Choose standing terms.':'Three full on time unlock standing terms.')].join('\n\n')
}
export function collectBill(c,v,l,q,h){
 const x=c.f.accounts[l.tender],b=clients[l.tender]
 const late=h-v.load.sent>b.hours+(x.terms==='patient'?8:0)
 const full=!late&&q>=b.n
 const exchange=contractQuote(c,l.tender,l.item,q)
 const pay=late?Math.floor(clientPrice(c,l.tender,l.item,q)/2):exchange.amount
 if(full){
   x.full++
   if(x.full===3){
     c.mark('dealer'+l.tender,'Won standing terms with '+b.buyer)
     c.log(b.buyer+' · '+b.after)
   }
   if(preferred(c,l.tender))c.mark('partner','Supplied a second trade by common carrier')
   if(c.f.accounts.filter(a=>a.full).length>=6)c.mark('six','Kept six houses supplied by road and river')
 }else x.short++
 x.units+=q;x.income+=pay
 return {amount:pay,lot:full?exchange.lot:null,text:b.buyer+(late?' · late':full?' · accepted':' · short')}
}
