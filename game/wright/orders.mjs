// Clients name motions rather than recipes. Every approved invention
// stays with the family. The named later scenes alter the hearing, kit,
// supply routes and each other's lives without a global expiry timer.
import {report,pairText,pairActions} from './pair.mjs'
import {open,active,adjust,pages,turns} from './bench.mjs'
import {prove,title,metrics,forms} from './model.mjs'
import {works} from './local.mjs'
export const clients=[
 {id:'saw',at:'green',name:'Iva · The dinner lift',heads:['winch','arm','scoop'],need:{pull:7,mass:[0,10],sound:[0,5]},pay:9,wait:8,
  letter:'“My sister Het has a room above the bakehouse. She can manage the stair on a good day. On a bad day I take her dinner up, only now I’m back at the saws and her hands hurt worse in the afternoon. Something small to take it up outside? Without telling the whole street.”',
  tip:'A plain wooden winding drum on twin rails. Too loud? Oil one bearing. A bucket will do if it doesn’t spill.',
  visit:'Iva puts a bowl in the loop, then a spoon, then the little brown pot of butter Het keeps by her bed. You hear the spoon ring against the bowl as it comes to rest on the sill. A moment later a boy’s cap comes down.',
  later:'Half the street has been borrowing the lift. A fiddle has gone up. Two pairs of shoes have gone down to the cobbler. Het is standing in the doorway to her room with a slate. Against each journey she has put a small sum of money.',
  choices:[
    ['Back Het’s carrying business','She buys a licence. Take 6 coin and learn how a wheelwright’s account works.','Het gives her sister the first week’s takings. “Now walk in there on Monday and tell them what you think of the pay.”'],
    ['Put a rent box under the stair','Leave the lift free. Everyone pays what they can into a fund for injuries.','That night when Iva comes back from work, Het takes her boots off for her. The salt is coming through the leather. It has been a very long day.']
  ]},
 {id:'tow',at:'quay',name:'Linnet · The laundry barge',heads:['lungs','scoop','runner'],need:{turns:2,skin:5,pace:16},pay:15,wait:10,
  letter:'Linnet wants to force clear water up through the bottom of a washing tub, then suck it down again. She has tried standing in it and jumping but she is a little woman and the bed linen from the barracks is very heavy.',
  tip:'Start with Storm cistern. Oil gives skin. A rocker or crankpin gives a return.',
  visit:'You watch a court shirt fill out with water. The arms and neck puff up as if the man were in there drowning. Linnet laughs. Then she catches sight of the initials inside the neckband and goes ashore without saying a word.',
  later:'“My boy’s shirt. They never sent his things back. Six years I’ve been with the laundry and it’s been coming through our hands once a month. Somebody’s been wearing it all that time.” She has the initials pinned to her coat, cut out with a little scrap of lace.',
  choices:[
    ['Find the present wearer','Use Heart 2, speech 1 or the goodwill of the laundry.','A raw young pikeman whose neck has never been quite big enough for it. He brings a parcel of stockings from the same issue. Linnet asks him to come in for tea.'],
    ['Cut new neckbands for the whole company','One cloth. Gain a roll of quilted packing and a job for Het.','You spend the afternoon getting the shape right. The last dozen shirts go to an upstairs window on the green in the arms of a small, red-faced boy.']
  ]},
 {id:'mill',at:'wrWheel',name:'Venn · A bell he can feel',heads:['gong','stamp','tine'],need:{pull:9,beats:[2,4],shake:1},pay:14,wait:5,
  letter:'Venn has worked in the clacking room so long that he can no longer hear his dog. For the mill’s starting bell he wants something that taps the sole of his left foot. Two to four solid blows, then the shaft will be moving.',
  tip:'Try a trip weight of ore or group the strokes with a toggle. A flywheel can smooth away the very shake you need.',
  visit:'When you begin, Venn holds on with both hands. By the third start he is standing easy, one knee drawn up. “Suppose now,” he says, “suppose someone wanted to go on working while you had the drive stopped. Could he put the warning under just his own foot?”',
  later:'Venn shows you an iron stud driven into the board beside the bench. It fits your warning bell exactly. There was a warning here before. The foot that heard it must have belonged to a man sitting on the other side of the wall.',
  choices:[
    ['Take an impression in the floor dust','Preserve evidence. Helps at the hearing.','The old stud has a twist in the shank, just where a man might get hold of it with a pair of pliers. You take a rubbing, then one of the hole beside it.'],
    ['Put in a second warning at Venn’s bench','For 1 iron the two ends answer each other. Makes the final repair easier.','The dog stops whining when she feels the tremor in the floor. Venn bends to rub her ears. “I thought she’d forgotten me.”']
  ]},
 {id:'ink',at:'market',name:'Ansel · The left-handed copyist',heads:['pen','glass','mirror'],need:{clarity:9,shake:[0,1],pace:[8,20]},pay:15,wait:6,
  letter:'“I have a sound left hand and a weak one. The sound hand leaves a smear down a page unless I write towards myself and a court copy has to be written facing the judge. Can we move the paper under the nib?”',
  tip:'A crank is steady. Lap a copying point with salt. A tracing cord or knife edges steady the work.',
  visit:'Ansel sends his hand forward. A line runs down the page without so much as a spot on his cuff. His first three words are “I saw him”. He files the sheet carefully among the copies waiting to be sanded.',
  later:'“I saw him take a clerk’s knife to the list of injured men. He folded it like this and cut a little window just here. Then he laid it on the book of the healthy poor. You could read any name you chose through that hole.”',
  choices:[
    ['Make a fair copy of the accusations','Keep a signed deposition for the hearing.','“Start a little lower,” says Ansel. “We must leave room for the man to answer.”'],
    ['Give Ansel the clean register','Needs ink or a nearby instrument room. Open a register of your own.','He writes the names in both directions so that it is impossible to cut one out without removing the middle of another. He pays you in drawing skins.']
  ]},
 {id:'ore',at:'mine',name:'Pell · A seat for the winding boy',heads:['arm','winch','wheel'],need:{pull:10,reach:7,pace:[4,18]},pay:20,wait:12,
  letter:'There is a hollow in the wall beside Pell’s winding chair, shaped like the shoulder of the boy who goes down to fetch the lamps. He has been asking for a seat on the rope. Nobody took him seriously until the shifts changed and they put the overman’s son on the lamps.',
  tip:'Use the extension strut, a reduction wheel and a strong working end. A frame can be booted with rope.',
  visit:'The boy goes down sitting bolt upright. Halfway up he puts his feet out, lets them touch the passing stone and laughs out loud. Pell sits on the handle of the brake until he is back on the bank.',
  later:'A full-grown miner stands before the basket. His foot is in a linen sling. The overman will send the basket down for lamps and boys but not for hurt men. “It is a question of what the certificate says it will bear.”',
  choices:[
    ['Ride down with the miner','Use a heavy machine, a tackle yard here or a rail bridge certificate.','You sign the paper sitting on the edge of the basket while he describes the shape of the stone that got him. He wants to go back and find it. Something bright was caught in the underside.'],
    ['Call the widows to sign a new weight table','The seven marks make the certificate good for two men.','Pell’s mother puts down her X like a crossbow shot. A widow who has learned to write goes round underneath and puts a name to every mark.']
  ]},
 {id:'salt',at:'coast',name:'Cove · The sand track',heads:['runner','wheel','tine'],need:{pace:24,mass:[0,12],skin:5},pay:16,wait:8,
  letter:'A carter offers to show you the places his horse has fallen on the way back from the salt pans. The track is white in both directions. “The poor beast is learning to walk wide of its own shadow.”',
  tip:'Take a ferry wheel and oil two pieces. Or try parts of reed and leather from the field.',
  visit:'The load keeps moving when the horse stops to scratch its nose. There is a sharp exchange of views between driver and animal. When you take the cart back for its second load the horse insists on going behind it.',
  later:'Cove says there’s an opening on the strand for a carrier. Whoever takes it must offer to carry one sack in five free to the houses behind the dunes. You have seen those houses, the doorsteps worn into little scoops by the wind.',
  choices:[
    ['Secure the run for the local women','Show a carrier licence, arrange a stop or put up 5 coin.','A neat little platform goes up under the shingle bank. The first sack marked FREE is full of children’s boots.'],
    ['Teach the salt men to make their own wheels','The horse goes to pasture. Keep a spare wheel.','The horse spends its first full day at grass looking over the gate at the traffic.']
  ]},
 {id:'silk',at:'free',name:'Ayo · The upstairs mill',heads:['fan','hood','lungs'],need:{pace:24,sound:[0,2],mass:[0,9]},pay:18,wait:9,
  letter:'The girls who clean the waste silk sleep in the loft above the works. The dust comes up through the boards and the only fan in the building is so loud that the landlord takes it away at night.',
  tip:'Try a vane, a soft working end and a felt collar. A light frame helps the women carry it to the roof.',
  visit:'One of the workers borrows your knife. She trims the ends of a silk thread until there is a light tuft beside every bed. Each one leans in the new current of air.',
  later:'The landlord has added half a penny to each week’s rent for the use of the machine. Ayo thinks she has a way round it. “It is the use of a machine on the premises. If we put it on a pole out of the window we owe him for nothing.”',
  choices:[
    ['Rig a bracket over the alley','Needs rope or the cloth workers’ backing.','A draught comes down the alley strong enough to make every little apron on the washing line stand out at once. The inspector stays to watch.'],
    ['Copy the lease for the girls','Need Lore 3, a court copy or the night class.','There in the margin in the previous owner’s hand it says the rent shall include the moving air. Ayo pins the copy to the fan.']
  ]},
 {id:'tide',at:'under',name:'Ress · A ship in a jar',heads:['mirror','glass','pen'],need:{clarity:11,beats:[2,4],sound:[0,8]},pay:26,wait:10,
  letter:'On the Lantern Sea the boats are passing each other in the dark with open lights. One push of a wave and a wick is out. Ress has seen the sea in a jar on the mantelpiece of a saint. What she wants is a little of the sun to go in it.',
  tip:'The sun lamp pattern is bright enough but it chatters. Try oil or a felt collar.',
  visit:'Two short flashes off the point. Ress answers with four. For the first time you see the entire crescent of the harbour light up in a single sentence.',
  later:'A lamp is burning a long way below the tide mark. It keeps asking for a pilot. Nobody knows how long it has been down there.',
  choices:[
    ['Send the old answer','Need Lore 4, experience of the deep or a working beacon.','A great dark thing rises through the surface like a lifting bridge. In a gap in its breast a pilot has been waiting in a blue coat, dry as a bone, with a pot of tea on his knee.'],
    ['Lower a bell on two ropes','Two rope. Call up the lamp alone.','In the glass, a perfect working likeness of the harbour. A hundred little boats put out to meet the bell. You bring it ashore cupped in your hands.']
  ]},
 {id:'elm',at:'orchard',name:'Eightfold · A harvest at the join',heads:['seed','tine','file'],need:{pull:7,turns:4,clarity:6},pay:23,wait:7,
  letter:'There is a seam between the old year and the new, down a slope of apple trees. A boy called Eightfold wants you to put seeds into it from both directions so that his grandparents can bring in the crop they missed.',
  tip:'A rocker pedal, a seed drum and a lapped point of contact. Cut two different dressings if the first one falls short.',
  visit:'A row of children wait at the line with the little red flags that keep the gatherers apart. At the first sound of the drill, apples come running down the hill from behind you.',
  later:'“They’ve put something in the basket.” The boy turns it out. A whole week rolls under the table. On the far side his grandmother bends to pick it up and knocks her head against his.',
  choices:[
    ['Eat one dinner together','Give a loaf. Earn an echo cast.','Nobody mentions the several years between courses. They say pass the salt and is there any more of the dark meat.'],
    ['Take a cutting back to the new year','Give the family a tree and keep some of the stock.','The bark on the near side of the tree is the colour of an old saddle. On the far side it is so pale and soft that a fly leaves a mark.']
  ]},
 {id:'spur',at:'brass',name:'Ro · A quiet harness',heads:['runner','wheel','arm'],need:{pace:20,turns:2,sound:[0,3],reach:7},pay:26,wait:10,
  letter:'Ro is training to be a drover. Her beast is a small brown ox, scarcely larger than a hayrick. He can manage a long stride, but he will not tolerate the click of a buckle anywhere near his ears.',
  tip:'Try a rocker and a long strut, with lagging over the noisy parts. The ox has no objection to walking backwards.',
  visit:'First one foot and then another. Ro lets you walk with her all the way to the edge of town. The ox puts his head in through the window of the pay office and stands quite still while a clerk rubs his chin.',
  later:'There are two tracks running away from the office across the grit. The little ox has been following the old black road. Ro wants a survey of it before she lets him go any further.',
  choices:[
    ['Mark a path back to Clover','Use a railway pass, a surveyor’s chain or a carrier stop.','You spend the day setting up little white stakes with bundles of grass on top. The last one stands just at the lip of the old mine cage.'],
    ['Send for the girl who knows the droving song','Wait for Dove.','A slight girl in absurdly stiff trousers walks up to the little ox. When he has had a good look at her she whistles. He drops to his knees. It is a long time before she lets you come near enough to see her face.']
  ]}
]
export const requestPages=['requests','client']
export const orderInit=()=>({client:0,pin:-1,done:{},replies:{},terms:{},workmates:{}})
export const served=f=>Object.keys(f.done).length
export const heard=f=>Object.keys(f.replies).length
const label=j=>j.name.split(' · ')[0]
const range=a=>Array.isArray(a)?a:[a,Infinity]
const ok=(v,[lo,hi])=>v>=lo&&v<=hi
export function fit(j,m){
  const choices=j.heads.map(k=>forms[k][0]).join(' / ')
  const lines=Object.entries(j.need).map(([k,n])=>{
    const [lo,hi]=range(n),good=m&&ok(m[k],[lo,hi])
    return {good,desc:metrics[k]+(hi===Infinity?' ≥'+lo:!lo?' ≤'+hi:' '+lo+'–'+hi)+(m?' ('+m[k]+(good?' ✓':' ×')+')':'')}
  })
  const end=m&&j.heads.includes(m.head)
  return {works:end&&lines.every(l=>l.good),text:choices+(m?end?' ✓':' ×':'')+'. '+lines.map(l=>l.desc).join(' · ')}
}
export function pinned(c,rig){
  const f=c.f
  if(f.pin<0)return ''
  const j=clients[f.pin]
  if(f.replies[j.id])return '\n\n'+label(j)+' · '+pairText(c,j,rig,true)
  return '\n\n'+label(j)+' · '+fit(j,prove(rig)).text
}
const status=(c,j)=>c.f.done[j.id]?.pair?'paired':c.f.replies[j.id]?'second order':c.f.done[j.id]?c.hour>=c.f.done[j.id].due?'visit again':'return in '+(c.f.done[j.id].due-c.hour)+'h':'open'
function revisit(c,j){
  const f=c.f,k=j.id,m=f.done[k],license=f.replies.saw===1||c.done('fleet:district')
  const requirements={
    tow:[[c.rank('heart')>=2||c.trait('speech')||c.done('cloth:ibb'),'Heart 2, speech or Ibb’s goodwill.'],[true,'',{cloth:1}]],
    mill:[null,[true,'',{iron:1}]],
    ink:[null,[true,'',works(c,'study')?{}:{ink:1}]],
    ore:[[m.heavy||works(c,'lift')||[0,1,2,3].some(i=>c.done('engineer:rail'+i)),'Use a machine of mass 12+, a tackle yard or a heavy rail certificate.']],
    salt:[[true,'',license||works(c,'road')?{}:{coin:5}]],
    silk:[[true,'',c.done('cloth:names')||c.done('cloth:drawer')?{}:{rope:1}],[c.rank('lore')>=3||f.replies.ink===1||f.afterlight,'Lore 3, deposition or night class.']],
    tide:[[c.rank('lore')>=4||c.done('deep:river')||works(c,'signal'),'Lore 4, restored river or local beacon.'],[true,'',{rope:2}]],
    elm:[[true,'',{bread:1}]],
    spur:[[c.has('atPass')||c.state.bag.oxPass||works(c,'road'),'A railway pass, surveyor’s chain or local carriage stop.']]
  }
  return requirements[k]||[]
}
const bonuses={
  saw:[{coin:6},{wrCoupon:1}],tow:[{fish:3},{wrFelt:1}],mill:[{ink:1},{wrSteel:1}],
  ink:[{wrVellum:1},{wrVellum:3}],ore:[{gem:1},{iron:2}],salt:[{rope:2},{wrWheel:1}],
  silk:[{wrFelt:2},{cloth:3}],tide:[{wrEcho:2},{wrGlass:2}],elm:[{wrEcho:1},{wood:4}],spur:[{wrWheel:1},{wrEcho:2}]
}
export function orderScene(c){
  const f=c.f,j=clients[f.client],r=active(f)
  if(f.page==='requests')return 'Anyone can write to this bench. No deadlines. A family keeps the machine. Make a second visit after they have lived with it for a while. '+served(f)+' fitted, '+heard(f)+' settled, '+Object.keys(f.workmates).length+' paired.'
  if(f.replies[j.id])return j.name+' · '+j.choices[f.replies[j.id]-1][2]+'\n\n'+pairText(c,j,r)
  if(f.done[j.id])return j.name+' · '+status(c,j)+'. '+(status(c,j)==='visit again'?j.later:'Give the family time. Come back to '+c.place(j.at).name+'.')
  return j.name+' · '+c.place(j.at).name+' · '+j.pay+' coin\n\n'+j.letter+'\n\n'+(r?title(r)+' · ':'Wanted: ')+fit(j,r&&prove(r)).text
}
export function orderActions(c,add){
  const f=c.f,j=clients[f.client],r=active(f),a=(id,label,hint,cb,opt={})=>add(id,label,{group:'The order book',hours:0,hint,...opt},cb)
  if(f.page==='requests'){
    const view=pages(clients.map((v,i)=>i).sort((a,b)=>Number(clients[b].at===c.at)-Number(clients[a].at===c.at)),f,5)
    for(const i of view.list){
      const job=clients[i]
      a('client'+i,job.name+' · '+status(c,job),c.place(job.at).name+' · '+(f.done[job.id]?.original&&f.replies[job.id]?pairText(c,job,null,true):fit(job).text),()=>{
        f.client=i;open(c,'client','A sheet of paper folded in four. '+job.name+'.')
      })
    }
    turns(c,add,view)
    return
  }
  a('requests','Back to all letters','',()=>open(c,'requests','You put the letter back.'))
  const k=j.id,away=c.at!==j.at?'Visit '+c.place(j.at).name+'.':''
  if(f.replies[k])return pairActions(c,add,j,away,fit(j,prove(f.rig)).works)
  if(f.done[k]){
    if(c.hour<f.done[k].due)return
    const needs=revisit(c,j)
    j.choices.forEach(([name,hint,story],i)=>{
      const [can,why,cost]=needs[i]||[true,'',{}]
      a('reply'+i,name,hint+' Permanent.',()=>{
        f.replies[k]=i+1
        const gifts=bonuses[k][i]
        for(const [id,n] of Object.entries(gifts))c.give(id,n)
        c.log(story)
        c.log('You receive '+Object.entries(gifts).map(([id,n])=>n+' '+c.item(id).name).join(', ')+'.')
        c.xp('heart',2);c.mark('answer'+k,'Returned to '+label(j))
        if(heard(f)===clients.length){
          c.give('wrBook');c.mark('family','Settled every letter to the Open Bench')
          c.log('A book arrives with ten pages, each in a different hand. On the flyleaf a little picture of a dinner going up the wall of a house.')
        }
      },{disabled:away||(!can?why:''),hours:k==='spur'&&i?6:2,cost:cost||{}})
    })
    return
  }
  a('pin',f.pin===f.client?'Unpin this request':'Pin to the drawing board','Shows the live requirements beside each plan.',()=>{
    f.pin=f.pin===f.client?-1:f.client
    open(c,'board',f.pin>=0?'A brass pin holds the request to the margin.':'You remove the pin.')
  })
  a('advice','Ask the sawyer','Get a design hint.',()=>c.log(j.tip))
  if(r&&!fit(j,prove(r)).works)adjust(c,add,m=>fit(j,m).works)
  const delivery=a('deliver','Hand over the machine','Permanent. They pay '+j.pay+' coin. Return after '+j.wait+'h for news.',()=>{
    f.pack.shift()
    f.done[k]={due:c.hour+delivery.hours+j.wait,heavy:prove(r).mass>=12,rig:title(r)}
    report(c,j,r)
    if(f.pin===f.client)f.pin=-1
    c.give('coin',j.pay);c.xp('heart',2);c.mark(k,'Built for '+label(j))
    c.log(j.visit)
    if(served(f)===2)c.log('A man in a miller’s apron comes looking for you. He leaves word with the family to meet him at the tail wheel behind the Open Bench.')
  },{hours:2,disabled:away||(!r?'Take a machine in hand.':!fit(j,prove(r)).works?'Check the end and marked readings.':'')})
}
