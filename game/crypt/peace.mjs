// Three rival settlements. Convoys use the same altered graph as walkers.
// Readiness, resources and betrayal are per convoy. A treaty is negotiated
// in public and the three articles can be changed before the bells are rung.
import {here,title,code,room} from './atlas.mjs'
import {path,repair} from './stone.mjs'
import {grant,wake} from './goods.mjs'
import {page,section,join,put,pressure,mood} from './base.mjs'
const parties=[
  {name:'Blue Ropes',speaker:'Sergeant Tem',home:4,from:9,to:34,badge:'ctPass',cargo:'beds from the hospital',fare:'ctMoss',
    first:'Tem is a woman of about sixty with a young man’s tunic pulled tight over the chest. “The orders say to hold until the first snow. There’s been no snow down here.” A few of the men laugh. I think she meant them to.',
    job:'“Take the men who can’t walk down to the Mother Drain. There’s a physician on the boats. Keep the wheels off the wire and out of the smoke.”',
    done:'On the shore two women take the mattresses off the wagons and squeeze water out of them. They have a practice of kissing each man on the back of the neck before they lift him. It takes most of the morning.',
    steal:'The blankets go to a quartermaster in the capital. I watch a man on a bare board clutching a boot against his stomach for warmth.',
    skill:'heart',port:'fen',errand:'Meet Tem’s son at Candle Fen',ask:'“There is a little wooden shed where the road goes down into the fen. Tell my son I’m staying on. He can have the good suit for his wedding.”',
    world:'I wait in the doorway of a bad little house while a man in his undershirt tries to get his head round what I have told him. “My wedding,” he says. “You mean the day we married my little girl off?”',
    report:'Tem asks me how tall he is. As tall as I am, I say. She puts her hand on top of my head and leaves it there for a long time.'},
  {name:'The Five Deserters',speaker:'Captain Rueful',home:20,from:20,to:12,badge:'ctMask',cargo:'the living pay chest',fare:'ctTin',
    first:'The five captains have just one pair of working eyes between them. They are passed down from hand to hand until the woman in front of me has them. “Look,” she says and leans close enough for me to see a very small jail on the inside of each lid.',
    job:'“We were hired by Orra to bring the pay. They shut the gate behind us and handed down five sentences for desertion. We should like to finish the delivery.”',
    done:'Somebody has folded the names of the men who were owed money into a little purse. It takes an hour to unfold the first one and another to lay out the pieces on the lid of the chest. The coins climb down into their proper places.',
    steal:'No pictures, no names. A terrible time filing the faces off the little coins before I can put them into circulation.',
    skill:'craft',port:'brass',errand:'Find the engraver in the Ninth Borough',ask:'“There was a boy who knew how to burn the names off the insides of our eyes. He went east with the mint. Take him this proof and ask him to come back.”',
    world:'The engraver is very old. He holds the brass in the crook of his arm and burns a little white square out of it with a lens. “As far as I’m going these days,” he says, handing me the lens.',
    report:'It is terribly intimate, lifting the lids out of five pairs of hands. The last woman comes to me on her knees. She wants me to leave her one of the names.'},
  {name:'Mothers of the Drain',speaker:'Ninth Aunt',home:34,from:34,to:53,badge:'ctSpoon',cargo:'the barge with the young trees',fare:'ctOil',
    first:'The youngest of the four women gets up with an effort. I hear the joints in her knees go. “Pull up a chair. You’re going to have to eat if we’re going to talk long.”',
    job:'“The hunters of the last hearth have been putting the burnt poles back in the ground all these years. Let’s take them some live trees before they burn the children’s beds.”',
    done:'At first they start chopping up the crates and throwing the pieces on the fire. Then a man near the front of the crowd leans forward and smells a little green leaf and the whole thing stops.',
    steal:'The fruit trees burn with a good steady flame. I am able to sell the last of them for furniture wood.',
    skill:'wild',port:'jade',errand:'Visit the gardeners at the Jade Estuary',ask:'“You can still get the white peach with the streak in the flesh out there, if you can persuade old Siv to part with a slip.”',
    world:'Siv takes out a little dead stick from the side of a tree and lays it on my sleeve. “Take the quiet part,” she says. “The bit that looks dead. All the thinking goes on in there.”',
    report:'Ninth Aunt holds the stick right up under her nose, tucks it into her bodice and sits with me making plans for a garden. First we shall have to move the sea.'}
]
export const guilds=()=>({
  rep:[0,0,0],heard:[],goods:[-1,-1,-1],given:[],stolen:[],parley:['','',''],
  backing:[],job:[0,0,0],issued:[],bargain:[],papers:[],treaty:'',fees:[0,0,0],repaid:[],
  supply:[],meeting:0,petitioned:false,entitled:false,bridgeDay:0,refilled:0
})
const chair=f=>parties.findIndex(x=>x.home===f)
const wagon=(f,i)=>f.goods[i]===-1?parties[i].from:f.goods[i]
const mode=i=>i===2?'barge':'cart'
const resolve=f=>parties.filter((_,i)=>f.given.includes(i)||f.stolen.includes(i)).length
const agreement=f=>f.treaty==='peace'
export function changes(c,i,n) {
  const f=c.f
  f.rep[i]+=n
  c.log(parties[i].name+' · trust '+(n>0?'+':'')+n+' to '+f.rep[i]+'.')
}
const baseTerms=[
  [['Bread goes first',[1,0,1]],['Back pay first',[-1,2,-1]],['The officers eat first',[1,1,-1]]],
  [['Break down every gate',[-1,1,1]],['One key at each port',[0,1,0]],['Keep the military cordon',[2,-1,-1]]],
  [['Read the names of the deserters',[-1,2,0]],['Read the names of the drowned',[0,-1,2]],['Read all names in one list',[1,0,0]]]
]
function approval(c) {
  const f=c.f
  const favor=Number(c.rank('heart')+c.trait('speech')>=6)+Number(onPin(c))
  return f.rep.map((v,i)=>v+favor+f.bargain.reduce((a,choice,j)=>a+baseTerms[j][choice][1][i],0))
}
function onPin(c) {return c.wears('ctPinOfKings') && c.f.awake.includes('PinOfKings')}
function tally(c) {
  return approval(c).map((v,i)=>parties[i].name+' '+v).join(' / ')
}
function convoy(f,i,field,dest=parties[i].to) {return path(f,wagon(f,i),dest,field,mode(i))}
function warning(i) {return 'Keep sluices open and bridge gaps. Avoid live current, fire and unfiltered fumes.'+(i===2?' Barge needs water or a raised path at every intermediate stop.':'')}
export function embassyText(c,field) {
  const f=c.f,n=here(c)
  if(f.panel==='accord')return 'Read three articles in order. Each delegate demands four support. Terms affect the Ropes, the Deserters and the Mothers in that order. Heart plus speech 6 adds one to every vote.\n\n'+
    tally(c)+'\n\n'+join(f.bargain.map((v,i)=>baseTerms[i][v][0]),'No articles drafted.')
  if(f.panel==='convoys') {
    return parties.map((p,i)=>{
      if(!f.issued.includes(i))return p.name+' · ask at '+title(p.home)
      if(f.stolen.includes(i))return p.name+' · dispersed'
      if(f.given.includes(i))return p.name+' · arrived'
      const route=convoy(f,i,field)
      return p.name+' · '+p.cargo+' from '+code(wagon(f,i))+' to '+code(p.to)+' · '+(route?route.map(code).join(' → '):repair(f,wagon(f,i),p.to,field,mode(i)))
    }).join('\n\n')
  }
  const i=chair(n)
  if(i>=0)return parties[i].name+' · trust '+f.rep[i]+(f.issued.includes(i)&&!f.given.includes(i)&&!f.stolen.includes(i)?' · Get '+parties[i].cargo+' to '+title(parties[i].to)+'. Open the freight book anywhere to call it or send it on.':'')
  if(n===29)return 'The three delegations used to stand in separate lines on this platform. They need an answer about each convoy before they will meet again.'
}
function table(c,add) {
  const f=c.f,n=f.bargain.length,a=section(add,'The peace of Little Triumph')
  if(n<3) {
    for(const [i,[line,mods]] of baseTerms[n].entries())a('term'+i,line,'Votes · '+mods.map(v=>v>0?'+'+v:v).join(' / '),()=>{
      f.bargain.push(i)
      c.log(line+'. '+tally(c))
    },{hours:0})
  } else {
    const enough=Math.min(...approval(c))>=4
    a('sign','Pass the three articles','Each fortress gets a protected passage to the other two and a weekly consignment.',()=>{
      f.treaty='peace'
      wake(c,'oath')
      c.mark('peace','Negotiated the peace of Little Triumph')
      c.log('The women sign in different directions. Someone has brought a little table for the cook. We eat on either side of a long narrow flag and pass things over it. When I stand up three hours later the flag is on the floor.')
      grant(c,'PinOfKings')
      c.xp('heart',4);page(c,'','Three passages are marked in blue chalk. The first man to take one is a deserter going to see his wife.')
    },{disabled:enough?'':'Need four in every column. Return to the embassies to earn more trust.'})
  }
  if(n)a('erase','Strike the last article','Keep all your standing with each house.',()=>{
    f.bargain.pop();c.log('The clerk rubs the wet ink off with a piece of bread.')
  },{hours:0})
  if(!f.treaty)a('war','Sell the campaign map','End talks permanently. Receive 80 coin, a king’s pin and immediate access to all commissaries.',()=>{
    f.treaty='war'
    c.give('coin',80)
    grant(c,'PinOfKings')
    c.mark('war','Sold the three armies their campaign map')
    page(c,'','A porter has gone to lean against the wall and be sick. Behind him on the scale plan the first red counter is already halfway across the river.')
  })
}
function shipping(c,add,field) {
  const f=c.f,n=here(c)
  for(const i of f.issued) {
    if(f.given.includes(i)||f.stolen.includes(i))continue
    const p=parties[i],a=section(add,p.name),end=convoy(f,i,field),local=convoy(f,i,field,n)
    const dest=title(p.to)
    a('send'+i,'Dispatch to '+dest,warning(i),()=>{
      f.goods[i]=p.to
      f.given.push(i);changes(c,i,3)
      c.log(p.done+' The quartermaster pays 12 coin.')
      c.give('coin',12);c.xp(p.skill,3)
      if(f.given.length===3)c.mark('convoys','Sent help down all three roads')
      page(c,'','The line on the map goes dark.')
    },{hours:end?Math.max(1,Math.ceil(end.length/4)):1,disabled:end?'':'Road cut. Call partway first, cap a source, or dig around the obstacle.'})
    if(n!==wagon(f,i) && n!==p.to)a('call'+i,'Bring them here',local?local.map(code).join(' → '):warning(i),()=>{
      f.goods[i]=n
      c.log('I wait at the mouth of the road with a little square of white linen. The last of them comes through in poor shape, but on his feet.')
    },{disabled:local?'':'No clear path to this room'})
    if(n===wagon(f,i)) {
      a('sell'+i,'Divert the consignment','Take 30 coin. Lose four trust. The convoy is lost.',()=>{
        f.stolen.push(i)
        c.give('coin',30);c.xp('guile',2);changes(c,i,-4)
        page(c,'',p.steal)
      })
    }
  }
}
export function dispatch(c,add,field) {
  const f=c.f,n=here(c),i=chair(n)
  if(f.panel==='accord')return table(c,add)
  if(f.panel==='convoys')return shipping(c,add,field)
  if(n===29) {
    if(!f.treaty)add('treaty','Seat the three delegations',{group:'Little Triumph',hint:'Draft terms for an armistice.',hours:0,disabled:resolve(f)<3?'Settle all three convoys first. Visit 1A2, 2A2 and 3C1.':''},()=>{
      page(c,'accord','A woman on each side of me. The third sits opposite and holds my eyes a long time before she nods.')
    })
    else if(agreement(f)&&c.day>=f.bridgeDay)add('grant','Take up the peace allotment',{group:'Little Triumph',hint:'Once every seven days. Oil, linen, coin and copper.'},()=>{
      f.bridgeDay=c.day+7
      c.give('oil',3);c.give('cloth',3);c.give('coin',9);c.give('ctPin',3)
      c.log('One amount, in three different sets of figures. The bottom line comes out the same.')
    })
  }
  if(i<0)return
  const p=parties[i],a=section(add,p.name)
  if(!f.issued.includes(i)) {
    a('join','Accept a commission from '+p.speaker,'Direct '+p.cargo+' from '+title(p.from)+' to '+title(p.to)+'. Keep all other commissions.',()=>{
      f.issued.push(i)
      c.give(p.badge)
      c.log(p.first+'\n\n'+p.job)
      changes(c,i,1);wake(c,'oath')
    })
    return
  }
  if(f.job[i]===0)a('errand','Carry a personal message',p.errand,()=>{
    f.job[i]=1
    c.log(p.ask)
  })
  if(f.job[i]===2)a('answer','Report to '+p.speaker,'Two trust. '+(i===1?'Receive a king’s pass.':'Receive six coin.'),()=>{
    f.job[i]=3
    c.log(p.report)
    changes(c,i,2);c.xp('heart',2)
    if(i===1)c.give('ctTin')
    else c.give('coin',6)
  })
  const goods=[{herb:2},{iron:1},{fish:2}][i]
  if(f.rep[i]<6)a('tithe','Contribute to the stores','Earn one trust. Two at '+p.skill+' 5.',()=>{
    changes(c,i,c.rank(p.skill)>=5?2:1)
    c.log(['Somebody boils the leaves in an old helmet. The water comes out brown.','The smiths send a child to lug the metal back across the yard. I give her a hand.','The cook tosses one into a barrel for later. The other gets a squeeze of old lemon.'][i])
  },{cost:goods})
  if(f.rep[i]>=3||f.treaty==='war')a('collect','Buy '+c.item(p.fare).name,'A commissary privilege.',()=>{
    c.give(p.fare,2);c.log('Two passed across the counter. A third put away for the next person.')
  },{cost:{coin:3}})
  if(agreement(f))for(const [j,q] of parties.entries())if(i!==j)a('envoy'+j,'Take the road to '+q.name,'Protected crossing.',()=>{
    c.log('Someone lifts a hand at the sentry post. I am already on the far side of the bridge.')
    c.move('crypt'+code(q.home))
  })
}
export function errands(c,add) {
  const f=c.f
  for(const [i,p] of parties.entries())if(f.job[i]===1&&c.at===p.port)add('errand'+i,p.errand,{group:'The Long Funeral'},()=>{
    f.job[i]=2
    c.log(p.world)
    c.xp(p.skill,2)
  })
}
export const news=f=>parties.flatMap((p,i)=>f.job[i]===1?[p.errand+'.']:f.job[i]===2?['Report to '+p.speaker+' at '+code(p.home)+'.']:[]).join(' ')
