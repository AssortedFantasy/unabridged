// Three independent circulation wars over the legacy of the Nine. Each
// contested story takes a snapshot of the player and its consequences.
// The regular parliamentary edition can still run alongside this one.
import {sides,sects} from '../archive/nine.mjs'
import {sheets,riots} from './warcopy.mjs'
import {coupons,promises,receipt as clubReceipt,redeem,unpaid} from './club.mjs'

export const mediaInit=()=>({
  company:'',paper:'',divisions:{},hatred:0,losses:0,
  warEnd:'',byline:'',inscription:'',profitDay:0
})
const board='Papers of the Nine'
const title=s=>sects[s].paper
const division=(c,s)=>c.f.divisions[s]
const n=(f,kind)=>Object.values(f.divisions).filter(x=>x.result===kind).length
const resolved=f=>Object.values(f.divisions).filter(x=>x.result).length
const office='pressRoom'
const status=f=>n(f,'own')+' owned · '+n(f,'free')+' independent · '+n(f,'pulp')+' wrecked'
const loc=(c,s)=>c.place(sects[s].place).name
const next=(c,s)=>sheets[s][division(c,s).articles.length]
const marked=(c,s)=>c.done('archive:names'+s)
const boost=(c,s)=>c.done('archive:cut'+s)
const star=c=>c.fame>=40
const cap=x=>Math.max(0,Math.min(7,x))
const power=(c,a)=>a.includes(c.job)
const notice=(c,k)=>c.state.gear?.head===k||c.state.gear?.body===k
const leader=s=>sects[s].mouth
function reception(c,s){
  // Each proprietor has a specific reason to favour, distrust or try to use
  // the applicant. Only an actual encounter fixes the opening market.
  if(marked(c,s))return [0,'“Get away from that door.” You are kept waiting outside while somebody takes a length of pit rope down from a nail and ties it round the doorpost. The people who used to work in this room are out of the trade. There’s a high price on the addresses of their replacements.']
  if(boost(c,s))return [3,'A pair of contraband pages lies open on a stool at the entrance. The hawker has taken a rubbing of the place where the two pieces met. “Got any more like these? They come down in crowds on argument nights.”']
  if(c.done('archive:turn'+s))return [2,'“Both pieces, right under the noses of the buyers.” A small, dangerous grin. “A lot of people want to hear whether you’ll do it again.”']
  if(c.done('archive:paid'+s))return [2,'The man with the purse remembers how little it took to shut you up. He makes a gesture behind the back of the porter and sends you a list of his own customers.']
  if(s==='lash'){
    if(c.past==='siege'||notice(c,'pathHelm'))return [0,'A hand comes down hard on your shoulder. “Thought you could come back here?” A thin-faced woman with all the skin gone shiny on one arm gets between you. “Heard there was another war this trash could go to.” You will have to buy your first agent in the town.']
    if(c.past==='field'||c.past==='mill'||power(c,['waste','join','field'])||c.done('silk:union'))return [2,'A woman in the pay line takes a look at your hands. When she has done looking she takes the band off her arm and ties it round yours. “In case you’ve a mind to go up where you can see how the back end of a job is run.”']
    if(c.count('coin')>=75||c.job==='barter')return [0,'A man on the stair wants to know whether the purpose of your visit is to deduct the cost of his trousers from the wages of his wife. He follows you all the way down the line repeating the question in a louder voice. Nobody will take your circular.']
  }
  if(s==='jack'){
    if(c.past==='siege'||power(c,['edge','ward','wolf'])||c.done('host:victory'))return [2,'“Let the soldier through.” The old guard think they know what sort of a paper you will give them. One of them puts a hand up behind his ear to show a hole the size of a small coin in his skull. “Got the other one in the thigh. I’ll let you get a picture of that.”']
    if(c.past==='cell'||c.done('gaol:escape')||c.job==='palm')return [0,'“Last time I saw that back it had the sweat running off it in red stripes.” The others laugh at the man on the door. “I said it would live to give us trouble.” They get a good look and go back inside.']
    if(c.job==='hand')return [3,'You are up to the elbows in rank poultice water when the owner of the place comes in to see what all the fuss is about. Everybody in the room has some piece of old gunmetal lodged where it hurts. You get through six dressings and every man in the room gives his name.']
  }
  if(s==='rise'){
    if(c.past==='cell'||c.job==='salt')return [2,'“Frightful business.” A man who buys shares for a ladies’ benefit fund makes room on a ledge beside him. “Can you still get them through without the stamp?” Your public troubles have given the gentlemen here a very high opinion of your talents.']
    if(c.job==='barter'||c.count('coin')>=75||c.done('archive:ironbox'))return [3,'A group of men rise from a low table as you approach. The room has classified you as money. Seven introductions later you are seated on a fine red cushion with the daughter of a shipping owner dropping bits of frozen plum into your mouth.']
    if(c.past==='chart'||c.job==='glass')return [2,'The one who lets you in has worked across a counter from somebody like you. You can tell because he gives you the figures behind the big map of the projected works before he gives you a chance to ask.']
    if(c.done('silk:strike')||c.past==='field')return [0,'The floor runner gives your papers a long, sceptical look and starts up the stairs with them. Half an hour later you find them on a sill under a water jug. There is a strip torn off the bottom where he had a nail to clean.']
  }
  if(c.past==='court'||star(c))return [2,'They ask you to stand very still at the entrance while a man on the other side works out where he has seen you before. You have time to get your name down on the front of three ledgers and a public notice.']
  return [1,'The porter has no idea who you are. That might be worth something. You get talking to a lad with no teeth at the front of his mouth who would like to be in charge of a patch of his own.']
}
function prospect(c,s){
  const [stake,message]=reception(c,s)
  c.f.divisions[s]={stake,heat:0,articles:[],fires:0,proof:false,bought:false,smears:0,result:''}
  c.log(sects[s].price+'\n\n'+message+'\n\n'+leader(s)+' · “'+sects[s].name+'. '+title(s)+'. Look at the names on this side of the door. They were here when the shithouse on the left was still an office. Want a piece? Come and take it.”\n\nYou have '+stake+' of seven sales routes in '+loc(c,s)+'.')
}
const evidence=(c,s)=>{
  const d=division(c,s)
  if(d.proof)return 'your visit'
  const a=next(c,s)
  if(c.done(a[9]))return 'an earlier deed'
  if(c.past===a[7])return 'your past'
  if(c.job===a[8])return 'your trade'
  if(c.done('archive:shaft'))return 'the cylinder'
  return ''
}
const names={
  lash:['A gang on the steps','Ant’s daughter','The woman in the barrel yard','A man with the lease'],
  jack:['The saddle fitter','A woman at the pit','The smallest recruit','A man on a punishment ration'],
  rise:['The porter under the stairs','The engineer’s runner','The stage manager','A dealer’s apprentice']
}
function go(c,add,s,d){
  const a=next(c,s),name=names[s][d.articles.length]
  const trouble=c.done('press:butcher')||marked(c,s)
  const anonymous=c.job==='palm'||c.job==='salt'||c.trait('stealth')>=2
  const skilled=c.rank('heart')>=4||c.trait('speech')>=3
  const toll=trouble&&!anonymous
  add('door'+s,'Approach · '+name,{group:board,hours:anonymous?1:skilled?1:3,cost:toll?{coin:4}:{},
    hint:'Verify the next story.'+(toll?' Your record forces you to pay an intermediary.':'')+(anonymous?' The newsroom won’t hear you came.':'')},()=>{
    d.proof=true
    c.xp(anonymous?'guile':'heart')
    c.log((toll?'The latch goes down the instant you show your face. Four coin later a man with a note under his tongue spits it out and makes you promise to burn it.':anonymous?'You come in while they’re still counting the people on the steps. By the time anyone asks what you came in for you’ve seen the papers and nodded twice to the person who brought them.':skilled?'“I need you to stand over there by the long window so I can see both your hands.” When the story is out, the person in the chair gets up and stands beside you. You look for a while down the street without seeing much.':'Three long hours in a sour little den where a man does push-ups and a woman picks at her heel with a knife. Suddenly the two of them leave and you’re alone with the person who brought you here.')+
      '\n\n'+name+' · '+a[1])
  })
}
const price=(c,s)=>Math.max(3,6+division(c,s).stake-(c.job==='barter'?3:0)-(c.done('archive:ironbox')?2:0))
const stamp=(c,s)=>c.done('archive:paid'+s)||c.job==='edge'||c.job==='barter'
const bid=(c,s,move)=>{
  const d=division(c,s), round=d.articles.length, proper=move==='true',dirty=move==='lie',alien=move==='sell'
  const proved=!!evidence(c,s)
  const previous=d.articles.at(-1)?.move
  // The other title canvasses on the second and fourth runs. The last
  // carrier hired before the run defeats one such sweep. A second consecutive
  // lie always draws a crowd but has fewer new people to sell to.
  const contest=round%2&& !d.bought && !alien?1:0
  const wages=proper?(proved?7:4):dirty?9:stamp(c,s)?24:17
  const add=proper?(proved?2:1):dirty?(previous==='lie'?2:3):-1
  const debt=Number(unpaid(d))
  const heat=(dirty?2:proper?proved?-2:-1:-2)+2*debt
  const fire=d.heat+heat>=4
  const stake=cap(d.stake+add+Number(d.bought)-contest-Number(fire)-2*debt)
  return {stake,wages,fire,heat:fire?0:Math.max(0,d.heat+heat),trust:(proper?Number(proved):dirty?-2:-1)-debt,contest}
}
const closeCost=(c,d)=>Math.max(0,(5-d.stake)*(c.job==='barter'||c.done('press:baron')?7:10))
function posted(c,s,move){
  const f=c.f,d=division(c,s),a=next(c,s),out=bid(c,s,move)
  const credited=f.byline||c.name
  const row=move==='sell'?'NOTICE. The vacancy reserved for a dispatch from '+loc(c,s)+' has been taken by a gentleman dealing in water fittings.':
    (move==='true'?a[2]:a[3])+'\n\nBy '+credited+'\n\n'+(move==='true'?(evidence(c,s)?a[1]:'Unconfirmed dispatch. '+a[0]):a[4])
  const reaction=move==='sell'?a[6]:move==='true'?evidence(c,s)?'The people who sold the first bundle come back for twice as many copies. A man wants another copy in case the first is taken off him on the way through.':'The rival puts out a special with a list of things you didn’t manage to find out. They have the whole story in the shop by the time your first buyer gets home.':a[5]
  const lead=reaction+clubReceipt(c,s,d)
  c.give('coin',out.wages)
  c.xp(move==='true'?'lore':'guile')
  if(move==='lie'){
    d.smears++
    f.hatred++
    c.mark('butcher','Made an innocent person a public enemy')
    if(f.hatred===3)c.mark('venom','Turned three lies into paying news')
  }
  f.trust=Math.max(0,Math.min(6,f.trust+out.trust))
  d.articles.push({move,row,lead})
  d.proof=d.bought=false
  d.heat=out.heat
  d.stake=out.stake
  c.log(f.company+'\n\n'+row+'\n\n'+lead+'\n\n'+out.wages+' coin. Routes '+d.stake+'/7. Heat '+d.heat+'/4. Trust '+f.trust+'/6.')
  if(out.fire){
    c.log(riots[s][d.fires%2]+' The mob takes one of your routes. The man who was working it will never come back.')
    d.fires++
    f.losses++
    c.mark('riot','Set the streets fighting over an extra')
  }
  if(d.articles.length===4)c.log(leader(s)+' has offered to meet in the freight house. The table is open for a sale.')
}
function forecast(c,s,move){
  const b=bid(c,s,move)
  return 'Routes → '+b.stake+'/7 · heat → '+b.heat+'/4 · '+b.wages+' coin · trust '+(b.trust>0?'+':'')+b.trust+'.'+(b.fire?' A riot costs a route, already counted.':'')
}
const fate={
  lash:{
    own:'Sura walks you through the works. You’ve got four floors of it, a third of the tower and a claim on the wages of every woman with two years left on the books. There’s a machine in the basement where the women who have had their hands crushed still turn out the big pictures. “What are you going to do with me?” she asks. You can tell she has had to practise keeping her lip still.',
    free:'Jit Moult spits on the boards. “You took a sight longer giving the thing away than it took to steal it.” Sura gives him the end of a broomstick in the shins. “Tired of having to beg this bastard for a page? We’ll have one of our own if you can draw breath quietly for five minutes.”',
    pulp:'At dusk a drove of people comes down from the hill and waits at the back of the print shop. In the yard a man is stacking the blocks on a cart. A woman working under him asks if she can keep the one with her own face on it. He shakes his head.'
  },
  jack:{
    own:'The publisher of The Spur has got his coat on and nobody to help him with his buttons. Rusk runs his finger up the back of his neck. “Well. You can’t be general of the cavalry after all the horses are gone. I’ll put a little something in your paper for board and a change of clothes.”',
    free:'The old commander has got the whole staff in the yard. He tries to dismiss them. For the first time in the life of the company everyone laughs at him. The men who could never climb the steps take his office on the ground floor.',
    pulp:'They take out the heavy machinery through a wall. You can hear the old horsemen singing the filthy song they used to sing when they were coming off duty. It goes on long after dark, getting louder and louder from somewhere in the ground.'
  },
  rise:{
    own:'Cray goes out in the hat he came to the Exchange in, a tall thing much too fine for a man about to discover the cost of his debts. “Think you’ve got the top of it?” He points to the water rising in a long column of glass. “Wait till that comes down a little.”',
    free:'You ask to see the list of names entitled to a vote and the office boy grins at you and puts out both hands for a tip. They have already fixed a price at which the holders of odd routes can sell to one another. Far down the street you can see a man with an interest in every paper on the shore working it out for himself.',
    pulp:'A dealer comes in with a strip of red flannel to tie round the arm. “Show me who’s been put off. I want people who can add and subtract by touch, and two men to stand in a doorway and look as if they can.” Half the staff are away down the steps before you’ve been inside the house.'
  }
}
function settle(c,s,how){
  const f=c.f,d=division(c,s)
  d.result=how
  f.paper=''
  if(how==='pulp')c.give('coin',30)
  if(how==='free')f.trust=Math.min(6,f.trust+2)
  c.mark(how+s,(how==='own'?'Bought ':how==='pulp'?'Dismantled ':'Transferred to the hands at work on ')+title(s))
  c.log(fate[s][how]+'\n\n'+(how==='own'?'The office pays a dividend and helps distribute your editions.':how==='free'?'Gain two trust. Their readers will check facts for the Little Gull.':'Thirty coin from the sale of parts. Those workers won’t buy your stories again.'))
  if(how==='own'&&n(f,'own')===2){
    c.mark('baron','Put two rival newspapers under one name')
    c.give('pressStud')
    c.log('On your return the foreman puts a parcel in your hand. A black stone the size of a swollen eye. You have seen it on the necks of men who get the whole of the front page to themselves when they die.')
  }
  if(resolved(f)===3)c.log('Every one of the three print shops has changed hands. Come back to the papers desk to put out the last joint edition.')
}
function terms(c,add,s){
  const d=division(c,s),cash=closeCost(c,d)
  const g='Dispose of '+title(s)
  add('own','Buy the title',{group:g,cost:cash?{coin:cash}:{},hint:'Keep their distribution and collect daily dividends. Pay for any routes short of five.'},()=>settle(c,s,'own'))
  add('free','Give it to the people who work there',{group:g,disabled:d.stake>=3?'':'Secure three routes.',hint:'Two trust and local help for the Little Gull. Permanent.'},()=>settle(c,s,'free'))
  add('pulp','Sell the machinery and dismiss everyone',{group:g,disabled:d.stake>=4?'':'Secure four routes.',hint:'Gain 30 coin. This paper will never come out again.'},()=>settle(c,s,'pulp'))
  if(d.stake<4)add('bail','Buy a straggling route',{group:g,cost:{coin:c.job==='barter'?7:10},hint:'One more route. Enough to bargain with the staff at three or close the works at four.'},()=>{
    d.stake++
    c.log('Your agent comes back leading a bent man in a pair of very large boots. They have to get a yard of twine to show you on a map how far he goes in a morning.')
  })
}

const causes={
  empire:['Print the orders for the morning','Every copy must bear the house name. Take the black ribbon. The main press now pays for special editions.',
    'A HOUSE AT THE TOP\n\nToday I find myself in possession of the voices of a great many people. I am invited by several of them to apologise for my good fortune. I suggest they write a letter to the paper. I have made room on the back of our sporting section between the advertisements for private ailments and the form to be filled in by persons in search of a lost dog.\n\nTo the people who have a mind to speak in the morning, I pay by the line. The price of a line has just gone down.'],
  fury:['Sell the last edition as a death list','Squeeze another 60 coin out of your targets. Receive the second stone. Newspaper work now comes with a permanent loss of two coin per issue.',
    'DO YOU REMEMBER THESE PEOPLE?\n\nYou saw them in the paper. They were the ones with the sacks of money. They were the ones on the loose in the night. They sent your boys to the gate to be butchered. They had a hand up every skirt and in every pocket.\n\nThe faces are numbered. For further particulars stand in the street and ask the first person with a copy.\n\n[Plates will be returned to the subjects on payment of a fee.]'],
  rivals:['Start a fight among the survivors','Put out opposing final pages. Retain the rival offices. Earn three trust and the charge of the sporting desk.',
    'WITH DUE RESPECT TO THE GENTLEMAN OPPOSITE\n\nHe is in my opinion a worse disaster for this town than the last great fire. After the fire the poorer parts of the town had room to grow and something to do with their hands. After a morning with this man they have only a headache and a certain sense of the advantages of living at the bottom of the harbour. We will match him any day he likes, on any subject and at any reasonable length.\n\n[On the other face of the sheet.] Name your day, you thin-lipped shit.'],
  quiet:['Stop the machines together','Pay everyone out. End daily dividends. Gain a permanent pass to the three offices from the Little Gull.',
    'NO NIGHT RUN\n\nThey have had my back at the handle of the screw for the last twenty years, to tell you about wars they have had to invent for want of a proper one to amuse you. You can go and see the next one for yourself. It’s here.\n\nThe doors will be open from six to eight for the return of loaned equipment. Any of the gentlemen wishing for a fresh sensation can make himself known at the gate. Ask for the man with a club.']
}
function finale(c,k){
  const f=c.f
  f.warEnd=k
  const clean=f.hatred===0
  const end=k==='empire'?
    (f.losses?'For the rest of the morning a little procession of scarred and bandaged faces goes by your window on the way to the bank. The dividends have come in. There is a scent of wet wool in the room.':'The whole city below you sleeps with its mouth open. When it wakes, for a little while you will be able to make it say whatever you please.'):
    k==='fury'?'One man is here already before the paper’s out. “I brought you what you asked me for.” The notes in his hand are wrapped tight as a cartridge. He wants his daughter off the list. This will take a moment to arrange. He will have to give you another name.':
    k==='rivals'?(clean?'The sale of competing editions at opposite ends of a street becomes the principal pleasure of the working week. By the time the shouting stops the children on that street know all the hard words on both sides.':'For some people the worst thing about you now is the dead easy way you talk about the freedom of the press. A speaker opposite has taken out three columns listing all the people who were trampled under yours.'):
    'There is a blow inside the works. The flywheel rolls its last inch. As you stand under the rim with your hand burnt raw on the drive you can hear every separate man and woman breathing. A girl at the back laughs and there is a roar the length of all the sheds.'
  c.mark(k,causes[k][0])
  if(k==='empire')c.give('pressBand')
  if(k==='quiet')c.give('pressRail')
  if(k==='rivals'){c.give('pressVisor');f.trust=Math.min(6,f.trust+3)}
  if(k==='fury'){c.give('coin',60);c.give('pressStud');f.trust=0}
  c.log(f.company+' · '+f.inscription+'\n\n'+causes[k][2]+'\n\n'+end)
}
const charges=(f,s)=>f.divisions[s].smears
const archives=(c,add,s)=>{
  for(const [i,a] of division(c,s).articles.entries())add('past'+i,'Read extra '+(i+1),{hours:0,group:'Files · '+title(s),hint:a.row.split('\n')[0]},()=>c.log(a.row+'\n\n'+a.lead))
}
function finalPage(c,add){
  const f=c.f
  if(f.warEnd){
    add('last','Read the joint edition',{hours:0,group:board},()=>c.log(f.company+' · '+f.inscription+'\n\n'+causes[f.warEnd][2]))
    return
  }
  add('inscribe','Set the last front-page line',{input:{label:'Front-page line',initial:f.inscription||'The last of the Nine',limit:86},group:board,hours:0},value=>{
    f.inscription=value||'The last of the Nine'
    c.log(f.company+'\n\n'+f.inscription)
  })
  if(!f.inscription)return
  for(const k of Object.keys(causes)){
    if(k==='empire'&&n(f,'own')<2||k==='fury'&&f.hatred<3||k==='rivals'&&!n(f,'free'))continue
    add('last'+k,causes[k][0],{group:'Choose the last edition',hours:3,hint:causes[k][1]},()=>finale(c,k))
  }
}
function operate(c,add,s){
  const f=c.f,d=division(c,s)
  const g='Circulation war · '+title(s)
  add('warback','See the other papers',{group:g,hours:0},()=>{
    f.paper=''
    c.log('The men from the stables have brought three sets of returns, reeking of sweat and ammonia.')
  })
  if(!d){
    const [stake]=reception(c,s)
    add('startwar','Go after '+title(s),{group:g,hint:'Start with '+stake+' of seven routes. Four editions to decide who owns the paper.'},()=>prospect(c,s))
    return
  }
  archives(c,add,s)
  if(d.result)return
  if(d.articles.length===4){
    terms(c,add,s)
    return
  }
  const a=next(c,s)
  const receipt=evidence(c,s)
  add('noteswar','Examine the story',{hours:0,group:g,hint:receipt?'Verified by '+receipt+'.':'Verify in '+loc(c,s)+' before printing for an extra route.'},()=>{
    c.log(a[0]+'\n\n'+(receipt?a[1]:names[s][d.articles.length]+' might be willing to talk if you can get to '+loc(c,s)+'.')+'\n\nA lie already set in type — '+a[4])
  })
  if(!d.bought)add('buyrun','Hire a street crew',{group:g,cost:{coin:price(c,s)},hint:'One extra route on the next run here. Prevent their counterattack on runs two and four.'},()=>{
    d.bought=true
    c.log('“If they don’t know us in that street they’ll know us in the morning.” The men take the money and get up. You can see now what has been making all that noise. Long bits of heavy chain hanging down inside their gaiters.')
  })
  const issue='Run '+(d.articles.length+1)+' of 4'
  add('real',a[2],{group:issue,hours:2,hint:(receipt?'Confirmed. ':'Report as rumour. ')+forecast(c,s,'true')},()=>posted(c,s,'true'))
  add('lie',a[3],{group:issue,hours:1,hint:'Invent an outrage. Somebody else pays. '+forecast(c,s,'lie')},()=>posted(c,s,'lie'))
  add('sellout','Kill the story for '+leader(s),{group:issue,hours:1,hint:'Take a bribe. '+forecast(c,s,'sell')},()=>posted(c,s,'sell'))
  coupons(c,add,s,d)
}
export function ventures(c,add){
  const f=c.f
  if(!f.start)return
  const s=f.paper,d=division(c,s)
  if(c.at!==office){
    for(const [k,x] of Object.entries(f.divisions))redeem(c,add,k,x)
    if(s&&sects[s].place===c.at&&d&&!d.result&&d.articles.length<4&&!evidence(c,s))go(c,add,s,d)
    return
  }
  if(f.tab==='desk'&&!f.papers){
    add('war','Papers of the Nine',{group:'At the press',hours:0,hint:'Compete with three rival papers. Run reports, invent scandals, buy the titles or shut them down.'},()=>{
      f.tab='war'
      c.log('A broadside from the iron works. A scrap of cloth with a face on it. A share certificate with prices running along the margin. Elver throws them on the stone one after the other. “The three papers with the biggest sale in the kingdom. They’ve fought each other to a standstill over the case of a woman caught up in a wheel. They’d each give a fortune to get their hands on the little beast who’s going to take them apart.”')
    })
    if(c.has('pressRail'))for(const side of sides)add('express'+side,'Press train to '+loc(c,side),{group:'Freight train',hours:0},()=>{
      c.move(sects[side].place)
      c.log('The old press gang have kept a seat for you in a van that reeks of fish glue. Overnight plates go down the line right over the heads of men twice as fast as a horse can run.')
    })
    return
  }
  if(f.tab!=='war')return
  add('deskwar','Leave the papers desk',{hours:0,group:board,hint:'Preserve all runs and leads.'},()=>{
    f.tab='desk'
    c.log('You go back out into the shop through a little arch of advertising bills nailed to a sloping roof.')
  })
  if(!f.company){
    add('mast','Found a newspaper house',{group:board,hours:1,input:{label:'Trading name',initial:'The Good Teeth Company',limit:50}},name=>{
      f.company=name||'The Good Teeth Company'
      c.mark('rivalsOpen','Founded a newspaper house')
      c.log(f.company+'\n\nFor a down payment of precisely nothing, you get the use of a shutter facing the main road. Sell your stories from there. The competitors will try to take your routes on every even run. If two lies set a town fighting you will lose a seller with it.')
    })
    return
  }
  if(s){
    operate(c,add,s)
    return
  }
  for(const k of sides){
    const x=division(c,k)
    add('target'+k,title(k)+(x?' · '+(x.result||x.articles.length+'/4'):''),{group:board,hours:0,hint:loc(c,k)+'. '+sects[k].name+'.'},()=>{
      f.paper=k
      c.log(sects[k].cause+'\n\n'+sects[k].opening)
    })
  }
  add('pen','Change your byline',{hours:0,group:board,input:{label:'Published name',initial:f.byline||c.name,limit:42},hint:'Shown in future extras. You are still liable for your work.'},name=>{
    f.byline=name||c.name
    c.log('Henceforth signed '+f.byline+'. The man who keeps the receipts asks you to use your own name on the back.')
  })
  if(n(f,'own')&&f.profitDay!==c.day&&f.warEnd!=='quiet'){
    const yieldNow=5*n(f,'own')+(f.warEnd==='empire'?10:0)
    add('profit','Collect '+yieldNow+' coin in dividends',{group:board,hint:'Once a day, until you stop the presses.'},()=>{
      f.profitDay=c.day
      c.give('coin',yieldNow)
      c.log('There is a dirty handprint across the amount due. In the purse the exact sum down to the last sliver.')
    })
  }
  if(resolved(f)===3)finalPage(c,add)
}
const postwar={
  own:'You own the title. Readers get their morning supply at the price put up on the board on the Lettered Coast.',
  free:'The paper belongs to its staff. The first person to be thrown out was the new advertising director.',
  pulp:'The machinery is gone. In the old doorway a woman sits on a packing case selling bootlaces.'
}
export function warScene(c){
  const f=c.f,s=f.paper,d=division(c,s)
  if(!f.start||c.at!==office||f.tab!=='war')return
  if(!f.company)return 'The circulation war. Four stories in each town. You can work on any paper, leave and return. Win five of seven routes for a free takeover, or buy the rest. A share in two whole papers makes you a press baron.'
  if(!s)return f.company+' · '+status(f)+'. '+f.hatred+' libels. '+f.losses+' riots. '+(f.warEnd?'Joint edition · '+f.inscription:'Each town fights back on runs two and four. Hire a street crew before an even run to keep your routes. At four heat a riot costs one route.')
  if(!d)return reception(c,s)[1]+' '+sects[s].price
  if(d.result)return postwar[d.result]+' '+charges(f,s)+' libels in the file.'
  const count=d.articles.length
  if(count===4)return title(s)+' · '+d.stake+'/7 routes. Take over at five, compensate for missing routes with coin or sell to another concern. This decision is final.'
  return title(s)+' · '+d.stake+'/7 routes · heat '+d.heat+'/4. '+(d.bought?'Your street crew is ready.':count%2?'They will take one route. Hire a crew to stop them.':'No counterattack this run.')+
    '\n\n'+next(c,s)[0]+' '+(evidence(c,s)?'Verified by '+evidence(c,s)+'.':'Get confirmation in '+loc(c,s)+'.')+
    '\n\nTruth cools the street. A lie gains three routes, two if repeated. A riot breaks out at four heat. You have '+f.trust+'/6 trust at the regular paper.'+
    (unpaid(d)?'\n\nYou owe 3 '+c.item(d.club.key).name+' in '+loc(c,s)+'. Any run here defaults on the coupons. Forecasts include −2 routes, −1 trust and +2 heat.':'')
}
export function warNotes(c){
  const f=c.f,s=f.paper,d=division(c,s)
  const due=promises(c)
  if(due)return due
  if(s&&d&&!d.result&&d.articles.length<4&&!evidence(c,s))return 'Check the story for '+title(s)+' in '+loc(c,s)+' or print at the Little Gull.'
  if(f.company&&!f.warEnd&&resolved(f)===3)return 'Set the last joint edition at the Little Gull.'
  return ''
}
// Crossovers with a regular issue are frozen as part of the issue. A purchase
// made after the issue cannot retroactively move a constituency.
const routes={lash:1,jack:4,rise:0}
export const carriers=f=>sides.filter(s=>f.divisions[s]?.result==='own'&&f.warEnd!=='quiet').map(s=>routes[s])
export const special=(f,d)=>d.run==='extra'&&f.warEnd==='empire'
export const damages=f=>f.warEnd==='fury'?2:0
export const accepts=(f,k)=>f.divisions[
  ['bath','bell','eye'].includes(k)?'lash':['clerk','kin','visitor'].includes(k)?'rise':'jack'
]?.result==='free'
