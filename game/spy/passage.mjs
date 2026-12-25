// People in transit. Progress by ordinary travel to one of two possible
// checkpoints. Only an explicit escort action puts a passenger at risk.
// Outcomes spy:arrivedN / spy:takenN, N in 0..3, plus :reward or :welcome.
import {ally,grudge,tools,study,fingers,influence,hasItem,first,company} from '../heist/ledger.mjs'
import {posts,powers,postAt,raise,strain,fits,cool,flare} from './world.mjs'
import {files,spend} from './social.mjs'
export const kitchen='spyKitchen'
export const passage=()=>({open:false,guest:-1,trip:null,result:['','','',''],read:[],sold:{},past:[],after:'',reward:0})
const stories=[
 {
   name:'Oll Merrow',title:'A missing docker',home:'green',threat:0,
   speech:'A man with a swollen jaw and one shoe made out of old rope. He has no business going home until the company has stopped looking for him. He insists on it. “When I go out of the door I want someone to know where I went.”',
   first:'Halfway down the tower Oll stops. He did leave a lad in his coat on the stones at the gatehouse. “I was running and he was cold. I never even asked his name.”',
   second:'“We can turn round.” At first you think he has lost heart. Then he shows you a list of men still in the sheds. “Leave that somewhere safe, all right?”',
   choice:'Put the list in the hands of the parish',
   yes:'The parish runner makes a copy right there and marks off four names. “Those four have wives in town. I’ll tell them first.”',
   no:'Oll works a thumbnail under the stitches in his shoe. “I suppose it’s better they can’t find it.” The sheet is still there when he ties the string.',
   effect:'Leave evidence for the wages court before Oll arrives. +1 pursuit.',
   arrival:'Oll’s sister is on the green with a pair of his shoes under her arm. The first thing she does is make him sit down. Neither shoe fits.',
   taken:'They take Oll up between them by the elbows. The cap he wore going out is still on his head. The man behind you puts two fingers through the holes in the brim and lifts it off.',
   later:'The bakery has let Oll take the little room behind the ovens. He can’t sleep when the place is quiet. Most nights the baker lets him help knock the dough back.',
   claim:'One of the gatehouse men has offered to tell Ada which night to bring a parcel to the lockup. His price is the rent on the room where Oll lived.'
 },{
   name:'Nor Brill',title:'An insurance examiner',home:'coast',threat:1,
   speech:'“I signed for eleven deaths in one winter. I saw the first two. After that I agreed to accept the word of the man who measured them.” Nor has come to the kitchen in her good clothes. There is a keepsake pinned to her lapel, a very small hand in a white glove.',
   first:'Nor has been counting the number of times you look over your shoulder. “There’s a price for the fold here,” she says, touching the back of her neck. “More than seven years outdoors and you get the crease. Costs you a third of the policy.”',
   second:'She opens a little packet containing a ring. A girl’s initials and a wedding date. “The mother pays me to keep looking. I never told her I saw this come off the hand.”',
   choice:'Send the ring back to the mother',
   yes:'You wrap it in a page of the insurance tables. A porter takes it without looking at the name on the back. “I know the house.”',
   no:'“There are some things you cannot put in a letter.” Nor folds the packet once again, as small as it will go.',
   effect:'Give up a false identity used for the insurance. Reduce tension by 2. +1 pursuit.',
   arrival:'Nor sits down on the sea wall beside a woman you have never seen before. They sit that way for an hour with their shoes off and their feet over the side.',
   taken:'Two clerks come out of the counting house. One has a copy of the examiner’s signature on a strip of cloth and a list of twenty more names for her to sign.',
   later:'Nor has taken up the washing of the dead. If there is anyone at all waiting for a letter she sits down to write it before she goes home.',
   claim:'A fresh printed form has gone out to every maritime parish. It instructs the registrar to accept the word of a licensed undertaker without further inquiry.'
 },{
   name:'Merrit Pike',title:'A former collector',home:'mine',threat:2,
   speech:'Merrit reports in the dark and sits out of sight of the street. He carried warrants for Cress for twelve years. “I’ve taken a woman out of this very room. Her plate was still warm. If the cook says I can’t stay I’ll understand.”',
   first:'The cook’s daughter has packed bread for him. He has eaten half of it before he notices the parcel is wrapped in a copy of the warrant he brought that day.',
   second:'He knows two of the men waiting up ahead. He has in his pocket a card naming the families they go home to at night. “It kept me alive a long time.”',
   choice:'Break the collectors’ compact',
   yes:'You hold the card to the flame of a little street lamp. The last line, in a better hand, is the address of a lodging house full of children.',
   no:'He folds the card round your own purse. “Go on. I told you everybody has to carry a little insurance.”',
   effect:'Lose the chance to sell the list. +1 pursuit. Put the others on notice and gain 2 standing with Pots.',
   arrival:'He has come to work the drainage shift. No one will eat with him. Each morning he wipes a long bench in the dry room and looks it over for a name cut into the wood.',
   taken:'When he sees them he does a terrible thing. He smiles. They have all missed him and have come to tell him things have been straightened out at the office.',
   later:'A shaft inspector’s report has appeared in the district office listing every illegal deduction made from the drainage shift. The writer’s signature is the old collector’s hand.',
   claim:'A broad man in a well brushed coat has taken over the collection of rents at Rook Row. Everybody says he is a great improvement on the last one.'
 },{
   name:'Saye Bird',title:'A girl from the fever shed',home:'vine',threat:0,
   speech:'Saye has worked at the gatehouse since she was thirteen. She pulls a small blanket out of a bag and unfolds it on her knees, very slowly, as if there were something inside it. “We want to go to the Cantons. They’ve a room there where we can stay together.”',
   first:'You are a good mile from the kitchen before the blanket stirs. A baby blinks in the light. The girl puts a finger in the little fist, and for the first time since you met her she smiles.',
   second:'“My sister made me say it was mine. They had her down for a debt, but they hadn’t any paper on me. They could have kept him if I hadn’t been there.” She asks if someone can take a message back.',
   choice:'Call for the boy’s mother',
   yes:'By the time the message has been written out twice the baby is queuing his fingers up along your thumb. You get a hand free to press the seal.',
   no:'Saye looks down and holds still a long while. The question of when to send word about a child gets harder every day you don’t send it.',
   effect:'Ask the mother to follow. +1 pursuit. If the household reaches safety, she can join them.',
   arrival:'The landlord counts the two of them as one. This is the last time for a long time that Saye will have to take anything on somebody else’s word. You see her put a key on her own string.',
   taken:'Saye is told to go back to her place. While she waits for the cart a woman in a high white collar carries the child into the parish house for weighing.',
   later:'The farmer lets Saye leave a washing line up between two rows of vines. From the road it looks very much as if his crop has come in small and brilliantly white this year.',
   claim:'A line of women is waiting at the parish house. Each has a strip of blanket or a lock of hair in a paper envelope. The parish clerk has no use for either one.'
 }
]
// Each gate is affected by the network in play when the player reaches it.
// A method repeated on the following journey has become familiar to the men.
const roads={
 free:{cost:2,safe:'talk',text:'A party of recovery men play cards under the arcades. No one is keeping the entrance. You see the glint of a mirror in the window facing it.'},
 ink:{cost:1,safe:'quiet',text:'Men in waterproof aprons have set up a copying table to take impressions of the footprints in the grey sand.'},
 quay:{cost:1,safe:'papers',text:'A man with a ledger counts the ferry passengers. He lifts the rope for the first six. Every seventh has to show the inside of a coat.'},
 court:{cost:2,safe:'talk',text:'A row of prisoners unloads a wagon. The guard on the steps is checking names against a list held down with half a loaf.'},
 still:{cost:1,safe:'quiet',text:'The barber has set a chair at the bridge. His apprentice has a pencil and a description of the person they want.'},
 green:{cost:2,safe:'talk',text:'The children have been told there will be a copper for anyone who can say what the returning man looked like.'},
 coast:{cost:2,safe:'papers',text:'You can see a small crowd outside the insurance office. There is money on the outcome of the visit.'},
 mine:{cost:2,safe:'quiet',text:'The long walk past the weigh office offers little cover. A line of men is going down the steps, carrying a folded coat between every two.'},
 vine:{cost:2,safe:'talk',text:'A hired carter has a picture of the girl, taken at a funeral several years ago. You can still see the mark left by the pin where the veil went through her hat.'}
}
const methods={talk:'Talk your way through',quiet:'Join a passing shift',papers:'Travel under a work order'}
const state=c=>c.f.route
const who=c=>stories[state(c).guest]
const trip=c=>state(c).trip
const path=c=>{
 const t=trip(c)
 if(!t)return []
 return !t.path.length?['free','ink']:t.path.length===1?(t.path[0]==='free'?['quay','court']:['still','free']):[who(c).home]
}
const stat=c=>state(c).result
const arrivals=c=>stat(c).filter(a=>a==='free').length
// The kitchen distinguishes a failed escort from a room number sold.
// Repayment never frees a captive or removes the spy:reward entry.
const unpaid=x=>stories.flatMap((_,i)=>x.sold[i]==='due'?[i]:[])
const answers=[
 ['Ada has the rent. She goes up to the prison on Wednesday with a pair of good shoes and comes back in the evening wearing them over her own.',
  'Use the night register to open the visiting stair',
  'Ada reads the register twice. “He’s been paying the rent on that room since before I married.” She takes the paper round to the wives of the other prisoners. On Wednesday they all go up together.'],
 ['The money buys the examiner’s daughter a passage to the coast. The undertaker has to look her in the face when he signs for her mother’s effects.',
  'Match the false certificates to the fleet muster',
  'On the first sheet alone a widow picks out two men who came into her shop yesterday. One comes in again while you are there. “You can keep your change,” she tells him. “Just sign this.”'],
 ['The drainage shift puts the bounty into a tin with a slot in the lid. The next time a man comes for a debt, they have enough to send him away.',
  'Trace the collectors through the shift lists',
  'There are four men drawing wages who haven’t been underground in years. The miners make a little book of their signatures. A boy with a bicycle gets to the next house before the collectors do.'],
 ['The women at the parish house buy a scale of their own. On the next weighing day they set it on the pavement by the door and call out both figures.',
  'Find the child’s entry in the roof census',
  'Saye’s sister lays a strip of blanket across the list. The little figure in the margin is the weight of the child the day she last held him. For the first time the clerk accepts a parcel of clothes.']
]
function account(c,add){
 const f=c.f,x=state(c),group='The kitchen fund'
 if(!x.reward||x.after)return
 for(const i of unpaid(x)){
   const s=stories[i],k=s.threat,office=powers[k].short,[paid,title,work]=answers[i]
   const finish=(how,line)=>{
     x.sold[i]=how
     c.log(line+' The kitchen has the receipt. The room number is still in the recovery book.')
   }
   if(c.at===kitchen)add('repay'+i,'Return the fee for '+s.name,{group,cost:{coin:15},
     hint:'Help the household. Or bring a '+office+' file to '+c.place(s.home).name+' and lose 2 standing there.'},()=>finish('paid',paid))
   if(c.at!==s.home)continue
   add('unseal'+i,title,{group,hours:3,hint:'Settle the kitchen claim for '+s.name+'. Give up a '+office+' file and 2 standing with that service.',
     disabled:f.sides[k].files?'':'Collect a '+office+' file first.'},()=>{
       f.sides[k].files--
       raise(c,k,-2)
       finish('file',work)
   })
   if(i===1&&hasItem(c,'heistPage'))add('tally','Compare the certificates to the wage page',{group,cost:{heistPage:1},hours:2,
     hint:'Settle Nor’s claim without exposing the Saffron Admiralty.'},()=>finish('tally',work))
 }
}
const nextGate=c=>path(c).map(k=>c.place(k).name).join(' or ')
const heat=c=>{
 const f=c.f
 return Math.max(0,Number(c.done('bar:register'))+Number(grudge(c,3))+Number(c.done('heist:broker'))+Number(c.done('wanted:outlaw'))+Number(f.alert>=7)
         -Number(c.done('bar:seal'))-Number(c.done('bar:custody'))-Number(c.done('wanted:haven')))
}
const watcher=c=>{
 const i=postAt(c)
 if(i<0)return -1
 return c.f.rivals.findIndex(h=>h.to===i&&!h.benched)
}
function cost(c,mode){
 const f=c.f,t=trip(c),w=watcher(c),local=roads[c.at]
 const score={talk:influence(c),quiet:fingers(c),papers:Math.max(study(c),tools(c))}
 const specialist=mode==='talk'&&hasItem(c,'stageMask')||mode==='quiet'&&c.done('wanted:runner')||mode==='papers'&&c.done('bar:leases')
 const escort=w>=0&&!fits(f,w)?1:0
 const pattern=t.last===mode||state(c).past[t.path.length]===mode
 const slow=Number(t.tired>=2&&!t.fed)
 return Math.max(0,local.cost+escort+Number(pattern)+slow+Number(t.path.length===2&&grudge(c,1))
    -Number(local.safe===mode)-Number(score[mode]>=3)-Number(score[mode]>=6)-Number(specialist)-Number(t.shelter))
}
export function tripJournal(c){
 const x=state(c)
 if(!x.open||x.after)return
 if(x.trip)return 'Escorting '+who(c).name+' · '+(x.trip.question?'Answer at '+c.place(x.trip.stop).name:nextGate(c))+'. Return to the Travellers’ Kitchen for help.'
 return 'Travellers’ Kitchen at the Window Baths · '+arrivals(c)+' safe, '+stat(c).filter(r=>!r).length+' awaiting passage.'+
    (unpaid(x).length?' Return the fees there or take files to '+unpaid(x).map(i=>c.place(stories[i].home).name+' ('+powers[stories[i].threat].short+')').join(', ')+'.':'')
}
function result(c,safe,sold=false){
 const f=c.f,x=state(c),p=who(c),i=x.guest
 x.result[i]=safe?'free':'lost'
 if(x.trip)x.past=x.trip.styles
 x.trip=null
 c.log(safe?p.arrival:p.taken)
 if(safe){
   c.mark('arrived'+i,'Brought '+p.name+' through the cordon')
   c.xp('heart',2)
   c.give('coin',5)
   c.log('Five coin from the innkeepers’ fund. There is a letter for you at the kitchen.')
   if(i===3&&x.read.includes(i))c.log('A second print of a woman’s hand has been put on the lease. The three of them will be here for the harvest.')
   if(i===2&&!x.read.includes(2)){
     c.give('coin',7)
     c.log('The list was worth seven coin to Renn. Your own address is missing from the copy he lets you see.')
   }
 }else{
   c.mark('taken'+i,'Lost '+p.name+' to the recovery office')
   flare(f)
   if(sold){
     x.reward++
     x.sold[i]='due'
     c.mark('reward','Took money from the recovery office')
     c.give('coin',15)
     c.log('Fifteen silver coins. The man doing the counting eats a little piece of apple between each one.')
   }
 }
 x.guest=-1
}
function pass(c,mode,n,line){
 const t=trip(c)
 t.trace+=n
 t.styles.push(mode)
 t.last=mode;t.shelter=false
 t.tired++;t.path.push(c.at);t.stop=c.at
 c.log(line+' Pursuit '+t.trace+'/6.')
 if(t.trace>=6)return result(c,false)
 if(t.path.length===3)return result(c,true)
 c.log(t.path.length===1?who(c).first:who(c).second)
 if(t.path.length===2)t.question=true
 else c.log('Next crossing · '+nextGate(c)+'.')
}
function ask(c,yes){
 const x=state(c),t=x.trip,p=who(c)
 t.question=false
 c.log(yes?p.yes:p.no)
 if(yes){
    x.read.push(x.guest)
    t.trace++
    if(x.guest===0)c.mark('list','Filed the gatehouse names')
    if(x.guest===1)cool(c.f,2)
    if(x.guest===2)raise(c,2,2)
    if(t.trace>=6)return result(c,false)
 }
 c.log('Last crossing · '+nextGate(c)+'.')
}
function terms(c){
 const t=trip(c),f=c.f
 return who(c).name+' · Pursuit '+t.trace+'/6 · '+t.path.length+'/3 checkpoints. '+(t.fed?'Fed.':'Without food the last crossing costs one extra pursuit.')+' '+(t.shelter?'Shelter arranged.':'')
}
export function passageScene(c){
 const x=state(c),t=x.trip
 if(c.at===kitchen){
    if(!x.open)return 'The woman at the stove puts a mug down in front of you and a second one in front of an empty chair. “Don’t wait for the others,” she says. “We never all get here the same day.”'
    const line=stories.map((s,i)=>{
      const fee=x.sold[i]==='due'?(x.after?'fee kept':'fee outstanding'):'receipt filed'
      return s.name+' · '+(x.sold[i]?'sold · '+fee:x.result[i]==='free'?'safe':x.result[i]?'in custody':iActive(c,i)?'travelling':'waiting')
    }).join('\n')
    return [line,company(c),t?terms(c)+' '+tripJournal(c):x.after?'The house is '+x.after+'.':x.guest<0?'Starting pursuit '+Math.min(4,heat(c))+'/6. At 6 the recovery office takes your passenger. Choose one guest to hear their story.':who(c).speech].filter(Boolean).join('\n\n')
 }
 if(!t)return
 if(t.question)return c.at===t.stop?terms(c)+' '+who(c).second:undefined
 if(!path(c).includes(c.at))return
 const w=watcher(c),l=roads[c.at]
 return [terms(c),l.text,'Favoured approach · '+methods[l.safe]+'. '+(w<0?'No patrol.':powers[w].rival+' is watching.'+(fits(c.f,w)?' Your cover matches.':''))+' Repeating the previous tactic or last journey’s approach here adds one.'].join('\n')
}
const iActive=(c,i)=>trip(c)&&state(c).guest===i
function inn(c,add){
 const f=c.f,x=state(c),i=x.guest,t=x.trip,group='Travellers’ Kitchen'
 if(!x.open){
   add('stove','Take the second mug',{group},()=>{
     x.open=true
     c.log('“There’s a company at Rook Row sells money on the strength of what a man will earn. A man who goes away puts a hole in the books.” The woman turns the second mug over. Four names are scratched in the glaze.')
     c.log('Take one person at a time. Go out to the places in the journal and choose how they get past the checkpoint. Other travel is safe. People wait for you, even if you’re away for years.')
   })
   return
 }
 if(t){
   if(!t.brief)add('brief','Change the travelling name',{group,hours:4,hint:'Once per trip. Remove 2 pursuit and 1 suspicion with a new cover story.'},()=>{
     t.brief=true;t.trace=Math.max(0,t.trace-2)
     f.doubt[f.face]=Math.max(0,f.doubt[f.face]-1)
     c.log('You work through the night with a directory of old stage bills, looking for two names that sound natural together.')
   })
   if(!t.fed)add('stew','Feed the traveller',{group,hours:3,hint:'Prepare for the last checkpoint.'},()=>{
     t.fed=true
     c.log('The woman at the stove fits two spoons into a single deep bowl. “We can always let it down with a little water.”')
   })
   if(!t.path.length)add('postpone','Wait with the others',{group,hint:'Cancel this departure. The guest can still travel later.'},()=>{
     x.trip=null;x.guest=-1
     c.log('The steaming mug goes back in its place on the mantel.')
   })
   return
 }
 if(x.result.every(Boolean)&&!x.after){
   const helped=arrivals(c)
   if(helped>=2)add('welcome','Keep the kitchen open',{group,hint:'Draw a network of permanent guides into the service. One extra protection at every occupied drop. Renn −1.',
     disabled:unpaid(x).length?'Settle the outstanding fees. The guides have seen the recovery book.':''},()=>{
     x.after='open'
     c.mark('welcome','Opened the kitchen to future travellers')
     c.log('The first night you light the lamp, a man runs across the square in stocking feet carrying a small chair. After that you keep a pile of shoes by the door in several sizes.')
     c.give('spyStove')
   })
   if(helped>=2&&x.reward)add('handOver','Leave the keys with the survivors',{group,hint:'The kitchen stays open without your guides or matchbox. Keep the fees. The shelter still helps at the wages court.'},()=>{
     x.after='independent'
     c.mark('welcome','Left the kitchen in the hands of its travellers')
     c.mark('independent','Surrendered the kitchen keys')
     c.log('The woman at the stove holds out a mug. You drop the keys into it. She waits. You work the little flat one out of the seam of your coat and drop it in too. Behind her someone has started taking the names off the hooks.')
   })
   add('closeHouse','Take down the sign',{group,hint:'Disperse the network and close all outstanding claims. Receive a travel coat and 4 coin per person brought through.'},()=>{
     x.after='closed'
     c.give('spyPorter')
     if(helped)c.give('coin',4*helped)
     c.mark('closed','Divided the kitchen fund')
     c.log('You leave the benches and take the kettle. One morning in a distant town you hear the same sharp whistle and for a little while you can’t put a name to the place where you woke up.')
   })
 }
 stories.forEach((s,n)=>{
   if(x.result[n]){
     add('read'+n,'News of '+s.name,{group:'The letter rack',hours:0},()=>{
       const receipt=x.sold[n]&&x.sold[n]!=='due'?answers[n][x.sold[n]==='paid'?0:2]:''
       c.log(x.result[n]==='free'?s.later:[s.claim,receipt].filter(Boolean).join('\n\n'))
     })
   }else if(n!==i)add('guest'+n,'Sit with '+s.name,{group,hours:0,hint:s.title+'. Bound for '+c.place(s.home).name+'.'},()=>{
     x.guest=n
     c.log(s.speech)
   })
 })
 if(i<0)return
 add('travel','Take '+who(c).name+' out',{group,hint:'Start with '+Math.min(4,heat(c))+' pursuit. Travel to Lorn or the Lettered Coast. Three checkpoints.'},()=>{
   x.trip={trace:Math.min(4,heat(c)),path:[],styles:[],last:'',question:false,stop:'',tired:0,fed:false,shelter:false,brief:false,diverted:false}
   c.log('The two of you go down different stairs at the same time. You are to meet in '+nextGate(c)+'.')
 })
 add('sellGuest','Give the office the room number',{group,hint:'Permanent betrayal. Take 15 coin. Ris −2, Orde −1, Renn +2. Guides refuse service until the claim is settled.'},()=>result(c,false,true))
}
export function escort(c,add){
 const x=state(c),t=x.trip
 account(c,add)
 if(c.at===kitchen)return inn(c,add)
 if(!t)return
 const group='Escort · '+who(c).name
 if(t.question){
   if(t.stop===c.at){
     add('promise',who(c).choice,{group,hint:(t.trace>=5?'The traveller will be taken. ':'')+who(c).effect},()=>ask(c,true))
     add('refuse','Keep moving without sending word',{group,hint:'No extra pursuit.'},()=>ask(c,false))
   }
   return
 }
 if(!path(c).includes(c.at))return
 for(const [mode,title] of Object.entries(methods)){
    const n=cost(c,mode)
    const skill=mode==='talk'?'Heart + speech':mode==='quiet'?'Guile + stealth':'Craft or lore + focus'
    add(mode,title+' · +'+n,{group,hint:(t.trace+n>=6?'The traveller will be taken. ':'')+skill+' at 3 and 6 reduces pursuit. Total cost shown.'},()=>{
       pass(c,mode,n,[
        'You stop by the man in charge and ask why there isn’t a second gate to let the children through. A careful answer follows you all the way down the road.',
        'You look for two people of the same height in line and fall in behind them. For a minute your feet land exactly in time with theirs.',
        'A clerk takes the order to his chief. Each signs a corner of the paper and the expedition is technically a transfer between offices.'
       ][Object.keys(methods).indexOf(mode)])
    })
 }
 const free=ally(c,0)&&!t.path.length
 if(free||hasItem(c,'barOrder')||hasItem(c,'stageTicket')){
   const key=hasItem(c,'barOrder')?'barOrder':'stageTicket'
   add('ride',free?'Take Ris’s cart':'Hand over a ticket',{group,cost:free?{}:{[key]:1},hint:'Pass with no pursuit.'},()=>{
     pass(c,'ride',0,'You ride through in the back of a cart loaded with dismantled chairs. The driver knows which wheels to stop on the inspection boards.')
   })
 }
 if(files(c.f)&&!t.diverted)add('rumour','Send a false description',{group,hint:'Spend one office file to remove 2 pursuit, once per journey.'},()=>{
    spend(c.f,1);t.diverted=true;t.trace=Math.max(0,t.trace-2)
    c.log('Three men take off after a person in a dark coat whose occupation has been to walk just far enough in front to be recognised.')
 })
 const preg='Care on the road'
 if(!t.fed){
    const item=first(c,['ration','food'])
    if(item)add('feed','Share '+c.item(item).name,{group:preg,cost:{[item]:1},hint:'Prevent fatigue at the last crossing.'},()=>{
       t.fed=true
       c.log('Your passenger eats standing up, quite slowly. A little is put by for someone you haven’t met.')
    })
 }
 if(!t.shelter){
   const pass=hasItem(c,'heistPass')
   const known=c.wears('barKit')||c.done('wanted:haven')||c.done('bar:leases')
   add('bed','Rest behind closed doors',{group:preg,hours:3,cost:known?{}:pass?{heistPass:1}:{coin:3},hint:'Reduce the next crossing cost by 1. Free with the medical bag, safe haven or tenants’ lease.'},()=>{
     t.shelter=true
     c.log('The keeper puts the door on its chain and goes outside to turn the bolt as well. You sit in a small interval of safety.')
   })
 }
}
