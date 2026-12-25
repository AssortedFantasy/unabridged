// Stakes on the Back Stair are always posted in advance. The other player
// commits a read on the public position before the entrant answers. A fold
// settles only the matched money. Catching someone out changes future reads.
import {face,cur,boats,crew,totals,prize,copy} from './battle.mjs'
import {link,back} from './album.mjs'
import {bench,list} from './people.mjs'
export const cellar=()=>({
  tableName:'',seat:'lice',debts:{},purses:0,streetWins:0,scar:'',
  promise:'',lastStake:null,streetRun:0,released:false
})
const crewNames={
  lice:{title:'Nail Rees',base:'I18',mode:'home',level:1,nerve:1,fold:2,
    trade:'Ships rivets on the Orr. Gives up an ugly hand quickly. Keeps the best knives in the room.',
    greet:'“You’ll need one hand to count what I leave you. For the love of God keep the other off the money.”',
    ahead:'Rees calls over the porter. “Find out where this poor bastard lives. Make sure it’s walking distance.”',
    behind:'Rees starts again from one. He gets as far as the little finger, checks it for a mark and starts again.',
    win:'Rees loses his temper slowly, the colour climbing from the collar to the whites of the eyes. Someone pulls his chair right out from under him. The gang let him kick a hole in the wall.',
    loss:'He puts a little stroke against the doorframe. “How tall you were when you came in.” Then a much shorter one almost down on the skirting.'},
  bond:{title:'The Pay Clerk',base:'C18',mode:'loan',level:2,nerve:3,fold:4,
    trade:'Holds the apprentices’ pay between the first and last Friday. A hard raiser. Hates being seen to walk away.',
    greet:'The clerk spreads a patched canvas bag on the table. A dozen little knots in the string. Names in the tail of each knot. “We’ve got till Friday.”',
    ahead:'The clerk is already writing the receipts. Your signature too. The resemblance is about right.',
    behind:'He has started to hiccup and cannot stop. A boy in clogs comes to the door and watches him for a long time.',
    win:'He turns the empty bag inside out. Every stitch in the hem is a repair. At the next table a row of men stand up together. Very young men, still too small for their good coats.',
    loss:'He puts the original pile back in the bag, then yours into his boot. He counts it a second time under the table.'},
  bell:{title:'Thirty Anne',base:'Q18',mode:'rain',level:2,nerve:2,fold:3,
    trade:'Books the booths in the town gaol. Reads a lead well. Her second demand is worse than her first.',
    greet:'Anne takes an hour off a man’s sentence in exchange for his seat. “I keep telling him. He can play as long as he wants. He only ever wants to go home.”',
    ahead:'“Ever had thirty people watch you piss? You’ll get used to it.”',
    behind:'Anne runs one dirty nail along the white mark where an iron used to fit. So she has played for the other side too.',
    win:'Someone raps a spoon against the ceiling. Thirty spoons answer. For the first time you realise the cells go right under the shop.',
    loss:'“You could work the cost off,” says Anne. “Someone to carry in the slops.” She looks at your hands and shakes her head. “No. You’d drop them.”'},
  lord:{title:'Bishop Lucky',base:'G18',mode:'wreck',level:3,nerve:4,fold:5,
    trade:'No church. No lucky streak. Just a collection of ruined men willing to signal to him from the rail.',
    greet:'The Bishop takes out his teeth, puts them in his breast pocket and fastens the flap. “They’re the only things in this room I bought with wages.”',
    ahead:'A boy outside starts calling odds on the size of your funeral.',
    behind:'The Bishop invites you to knock the table over and call the game off. His voice is soft and clear. He lays his hand on the pile without moving a single coin.',
    win:'You hear the floor give before you see it. The whole row behind him are halfway across the table, hanging on to each other by the neck. The Bishop crawls out between their legs. You’ve been too busy watching the hands. His eyes are full of tears.',
    loss:'The Bishop puts his teeth back in. “God bless you,” he says, quite sincerely. They run your name up the wall in chalk, right past the nail where the lost wedding bands hang.'}
}
const backgrounds={
  siege:['One of the cutters puts down his knife. For a long moment you’re back on the wall together, keeping still as the ladders go up. Then he reaches past and shuts the door.','A soldier gets 1 extra brass at the deal.'],
  chart:['Left hand, little finger. A whole set of coordinates pricked into the skin. The man opposite sees you reading and folds it under the others.','Seed your archive with a print of your first card.'],
  mill:['You can hear the loose board a room away. There’s a house man under the table. You get his knee with your heel before he can tip it.','The house loses its opening brass.'],
  cell:['Someone gives your old number. The clerk looks up. For once he’s on the wrong side of a locked door.','Anne and the clerk push you harder. You can tell whether they’ll raise.'],
  field:['They let you in because it’s raining, they say. Years ago they let your father in for the same reason. He came back without the plough.','Start with 2 extra brass when your purse is smaller than 8 coin.'],
  court:['One of your old wedding verses is being sung downstairs with a different word for the bride. They offer you a stool and ask for the rest of it.','The gallery adds one to the pressure of every raise you make.']
}
const tricks={
  ward:['Lock arms','Ward all waiting allies.',b=>{for(const x of crew(b,null,0))x.ward=true},'Three of you know the old drill. The front rank get their elbows together.'],
  wolf:['Raid the rear','Your strongest waiting ally moves to the sailing ferry with +2.',b=>{
    const x=crew(b,null,0).sort((a,z)=>z.p-a.p)[0]
    if(x){x.p=Math.min(30,x.p+2);x.lane=cur(b)}
  },'You draw the long arc of a flanking run with a thumb. The boys behind your chair can see what’s coming.'],
  edge:['Pay the knife','Set strongest enemy on the sailing ferry to zero. Ward blocks.',b=>{
    const x=crew(b,cur(b),1).sort((a,z)=>z.p-a.p)[0]
    if(x){if(x.ward)x.ward=false;else x.p=0}
  },'A naked point makes a little tent in the tablecloth.'],
  folio:['Make a fair copy','Add the last three rival archive entries to your own.',b=>b.archive[0].push(...b.archive[1].slice(-3)),'You take the copy in reverse off the blotting paper.'],
  oracle:['Cast again','Swap this departure with the one two bells ahead.',b=>{
    const i=b.t;[b.route[i],b.route[i+2]]=[b.route[i+2],b.route[i]]
  },'The bones fall on a different boat. It sails.'],
  glass:['Find the pinholes','Strip enemy wards. Every enemy with growth loses it.',b=>{for(const x of crew(b,null,1)){x.ward=false;x.rate=Math.min(x.rate,0)}},'The holes line up under the lens. A small but damning constellation.'],
  join:['Brace the keel','On the sailing ferry your allies gain 3 each.',b=>{for(const x of crew(b,cur(b),0))x.p=Math.min(x.p+3,30)},'Two little wedges under the foot of the boat.'],
  waste:['Work the sweepings','Salvage the first two archives on either side as silent 1s on the sailing ferry.',b=>{
    for(const arc of b.archive)for(const id of arc.slice(0,2))if(b.units.length<30)b.units.push({id,side:0,lane:cur(b),p:1,rate:0,mute:true,ward:false})
  },'You lift the baize and count the little slips of paper as they fall.'],
  clock:['Stop the escapement','Take 2 brass. Exchange the next two stops.',b=>{
    const i=b.t+1;b.brass[0]=Math.min(9,b.brass[0]+2);[b.route[i],b.route[i+1]]=[b.route[i+1],b.route[i]]
  },'When the pawnshop clock strikes, the big hand goes round the wrong way.'],
  palm:['Lift a purse','Take up to 4 rival brass.',b=>{const n=Math.min(4,b.brass[1],9-b.brass[0]);b.brass[0]+=n;b.brass[1]-=n},'Both palms up on the table. Nothing to see.'],
  barter:['Buy an option','Take 3 brass. Add 2 to this bell’s prize.',b=>{b.brass[0]=Math.min(9,b.brass[0]+3);b.pot+=2},'You buy half a share of the next ferry. There are now three halves going begging.'],
  salt:['Load under cover','Bring the last allied archive back silently at 5 on a waiting ferry.',b=>{
    const id=b.archive[0].at(-1)
    if(id&&b.units.length<30)b.units.push({id,side:0,lane:(cur(b)+1)%3,p:5,rate:0,mute:true,ward:false})
  },'The customs man counts a sack of meal. It sneezes.'],
  field:['Take the gleanings','All your waiting passengers below power 4 recover to 4.',b=>{for(const x of crew(b,null,0))x.p=Math.max(4,x.p)},'The small leavings at the edge of the field were always the fattest.'],
  bear:['Keep through winter','Turn allied decay into growth, then give all your waiting passengers growth 1.',b=>{for(const x of crew(b,null,0))x.rate=Math.abs(x.rate)+1},'You show the dealer how to fold all four corners in against the cold.'],
  ford:['Take the ford','Send all aboard the sailing ferry to the next stop, even through wards.',b=>{for(const x of crew(b,cur(b)))x.lane=b.route[b.t+1]},'You find the old crossing by how the weeds bend. Everyone wades ashore.'],
  hand:['Bind the wound','Restore all allied rates to zero, clear silence and add 2 power each.',b=>{for(const x of crew(b,null,0)){x.rate=0;x.mute=false;x.p=Math.min(30,x.p+2)}},'Your needle goes in clean and comes out covered in black ink.'],
  house:['Put them up','Summon a silent 2 on each ferry from your last three archives, Oak first.',b=>{
    b.archive[0].slice(-3).forEach((id,lane)=>{if(b.units.length<30)b.units.push({id,side:0,lane,p:2,rate:0,mute:true,ward:false})})
  },'You put the key to a room under each boat.'],
  oath:['Make them swear','Rival brass drops to zero. Add its old value to the pot.',b=>{b.pot+=b.brass[1];b.brass[1]=0},'Not one will say where the money came from. It goes to the ferries.']
}
const opponent=f=>crewNames[f.seat]
const empty=()=>({w:0,l:0,d:0,walk:0,caught:0,cowed:0,take:0})
const state=f=>f.debts[f.seat]||empty()
const title=c=>c.f.tableName||c.name
const sign=n=>n>0?'+'+n:String(n)
export const welcome=c=>backgrounds[c.past]?.[0]||'You follow a trail of blackened matchsticks down the stair. The players put one on the step each time somebody calls for a light.'
export function nightScene(c){
  const f=c.f,r=opponent(f),d=state(f)
  switch(f.screen){
    case 'stair':return title(c)+' · net '+sign(f.purses)+' coin · '+f.streetRun+' straight wins\n'+
      'Matched stakes on your standard twelve. No debt. After bells three and six, play on, raise or walk away. Lose only what you’ve posted. A draw returns the money.'+
      (f.scar?'\n\nChalk on the wall · '+f.scar:'')+(f.promise?'\n\n'+f.promise:'')
    case 'stake':return r.title+' · '+d.w+' wins, '+d.l+' losses, '+d.d+' draws · net '+sign(d.take)+' coin\n'+r.trade+
      '\n\n'+(backgrounds[c.past]?.[1]||'No opening terms.')+' '+(tricks[c.job]?.[1]||'')+
      (d.caught?' They’ve caught you bluffing '+d.caught+' times.':'')+(d.cowed?' You have forced '+d.cowed+' folds.':'')+
      (c.fame>=12?' Your name draws an audience. Rivals post an extra brass.':'')
    case 'returnPay':return 'The clerk has gone. His men have taken the door off its hinges and laid it flat on trestles. One of the apprentices spreads his hands on it. No nails on the first two fingers.\n\n“Look. We know who played for it. Does that make it his?”\n\nYou have your original stake back. The other '+f.lastStake+' coin are still on the table.'
  }
}
export function nightActions(c,add,deal){
  const f=c.f,open=(...args)=>link(c,add,...args)
  if(f.screen==='stair'){
    if(f.lastStake){open('returnPay','Go to the apprentices','The old pay is still under the door.','returnPay');back(c,add);return true}
    for(const [key,r] of Object.entries(crewNames)){
      const d=f.debts[key]
      open('sit'+key,'Sit with '+r.title,r.trade+(d?' '+d.w+'–'+d.l+'.':''),'stake',()=>{f.seat=key},'Back stair')
    }
    add('alias','Sign the wall',{input:{label:'Your name at the table',initial:f.tableName||c.name,limit:26},hours:0},word=>{
      f.tableName=word;c.log('A fresh piece of chalk and a name that won’t wash off. '+title(c)+'.')
    })
    back(c,add);return true
  }
  if(f.screen==='stake'){
    const r=opponent(f),d=state(f)
    for(const wage of [1,3,6,12]){
      add('post'+wage,'Stake '+wage+' coin',{cost:{coin:wage},hint:'Match lasts nine bells. Max risk if you agree to both doubles · '+(wage*4)+' coin.'},()=>{
        const face=title(c),v={wage,player:face,past:c.past,job:c.job,famous:c.fame>=12,step:0,spent:false}
        let greeting=r.greet
        if(d.caught)greeting='“'+face+'! Still passing off the same old shit?” '+greeting
        else if(d.l>d.w)greeting='“One of my regulars. Best investment I ever made.” '+greeting
        else if(d.w>d.l)greeting='Nobody pulls out a chair. You hear your name go all the way round the room. '+greeting
        else if(c.done('arena:disgrace'))greeting='They chalk up the score they hung over your gate. '+greeting
        const rival=bench[r.base]
        deal(c,'stair',{title:r.title,level:r.level,mode:r.mode,deck:list(rival.deck),night:v,greet:greeting})
      })
    }
    open('stair','Choose someone else','','stair')
    return true
  }
  if(f.screen==='returnPay'){
    add('pocket','Pocket the pay',{hours:0,hint:'Keep the prize. The clerk’s men will remember.'},()=>{
      c.give('coin',f.lastStake);f.purses+=f.lastStake;f.debts.bond.take+=f.lastStake;f.lastStake=null
      f.promise='You kept the apprentices’ pay. The clerk’s men give him 2 brass at every deal.'
      c.mark('strike','Crossed the pay line');f.screen='stair'
      c.log('The lad steps aside to let you through. When he speaks it’s to the porter. “That’s the face. You know what I want printed.”')
    })
    add('return','Divide the coins among the apprentices',{hours:0,hint:'Give up this prize for a permanent ally below stairs.'},()=>{
      f.lastStake=null;f.released=true;f.promise='The apprentices watch the stair. See a rival raise coming at every table.'
      c.mark('wages','Paid out a stolen wage packet');c.xp('heart',3);f.screen='stair'
      c.log('They count every coin twice. They don’t thank you. They carry the door back to its hinges and one stays behind, a boy with a hand wrapped in grey cotton. “I’ll watch his feet for you.”')
    })
    return true
  }
  return false
}
export function opening(c,b,n){
  const seat=c.f.seat
  if(n.past==='siege')b.brass[0]=1
  if(n.past==='field'&&c.count('coin')+n.wage<8)b.brass[0]=2
  if(n.past==='chart')b.archive[0].push(c.f.deck[0])
  if(n.past!=='mill')b.brass[1]=Number(n.famous)+Number(c.done('cards:strike')&&seat==='bond')*2
}
function gap(b){
  const [us,them]=totals(b)
  return b.score[0]-b.score[1]+Math.sign(us-them)
}
export const pause=g=>g.night&&[3,6].includes(g.b.t)&&g.night.step!==g.b.t
function threat(c,g){
  const f=c.f,n=g.night,r=opponent(f),d=state(f)
  const value=gap(g.b)
  // The gallery judge the visible score and the lead aboard. Survivors of
  // a previous bluff don't give another away cheaply.
  const push=r.nerve+Number(n.past==='cell'&&['bond','bell'].includes(f.seat))+
    Number(f.seat==='bell'&&g.b.t===6)+Math.min(2,d.walk)-value
  const points=value+Number(n.past==='court')+Number(c.rank('guile')>=4)-
    Math.min(3,d.caught)+Number(c.done('arena:word'))
  return {raised:push>=4,fold:points>=r.fold,points,read:f.released||n.past==='cell'||c.trait('sight')>=2}
}
export function pauseScene(c,g,board){
  const n=g.night,b=g.b,r=opponent(c.f),risk=threat(c,g)
  return 'After bell '+b.t+' · '+n.player+' '+b.score.join('–')+' '+r.title+' · matched '+n.wage+' each\n'+
    'Prize '+prize(b)+' · brass '+b.brass.join('–')+' · '+b.route.slice(b.t).map(l=>boats[l]).join(' → ')+'\n'+
    board+'\n'+(b.first?'They already boarded.':'You lead next.')+'\n'+
    'You · '+b.hand[0].map(face).join(', ')+'\nThem · '+b.hand[1].map(face).join(', ')+'\n\n'+
    (gap(b)<0?r.ahead:r.behind)+'\n'+(risk.raised?'They demand another '+n.wage+' coin.':'They tap the table. You can check or double.')+
    (risk.read&&!risk.raised?' Your lookout thinks they will '+(risk.fold?'fold.':'call.'):'')+
    (risk.read&&risk.raised?' You can stare them down for a proof.':'')
}
// Only public changes enter a trick preview. Predict the rival's response
// to a double only if the same lookout would reveal it after the trick.
function previewTrick(c,g,move){
  const b=copy(g.b)
  move[2](b)
  if(JSON.stringify(b)===JSON.stringify(g.b))return null
  const risk=threat(c,{...g,b})
  const response=risk.raised?'They raise.':risk.read?'They tap and will '+(risk.fold?'fold.':'call.'):'They tap.'
  return boats[cur(b)]+' '+totals(b).join('–')+' · prize '+prize(b)+' · brass '+b.brass.join('–')+'. '+response
}
export function settleNight(c,g,won,draw,quit){
  const f=c.f,r=opponent(f),n=g.night
  const d=f.debts[f.seat]??=empty()
  const withheld=f.seat==='bond'&&won&&!f.promise
  const change=draw?0:withheld?0:won?n.wage:-n.wage
  const payout=change+n.wage
  if(payout)c.give('coin',payout)
  d.take+=change;f.purses+=change
  if(draw)d.d++
  else if(won){d.w++;f.streetWins++}
  else d.l++
  f.streetRun=won?f.streetRun+1:0
  if(quit&&!won)d.walk++
  if(quit&&won){d.cowed++;c.mark('fold','Made a stair player fold')}
  if(won&&f.streetRun===3){c.mark('shark','Three wins running below stairs');c.give('cardsStud')}
  if(!won&&!draw)f.scar=n.player+' · '+n.wage+' coin to '+r.title
  else if(won&&f.scar.includes(r.title))f.scar=''
  if(withheld){f.lastStake=n.wage;f.screen='returnPay'}
  else f.screen='stair'
  c.log((draw?'They roll the coins back across the table. Push.':won?r.win:r.loss)+
    (withheld?' The men block the door.':draw?'':won?' Profit '+change+' coin.':' Down '+n.wage+' coin.'))
}
export function pauseActions(c,add,g){
  const f=c.f,n=g.night,b=g.b,r=opponent(f)
  const risk=threat(c,g)
  const finish=won=>{
    f.game=null;c.move(g.origin);settleNight(c,g,won,false,true)
  }
  const stay=()=>{n.step=b.t}
  if(!risk.raised)add('check','Tap the table',{hours:0,hint:'Continue with the existing stake.'},()=>{
    stay();c.log('The porter clears the glasses and turns the next bell over.')
  })
  add('double',risk.raised?'Call the raise':'Double the stakes',{hours:0,cost:{coin:n.wage},hint:risk.raised?'Continue for '+(n.wage*2)+' each.':'They may fold. If they do, the extra stake comes back.'},()=>{
    if(!risk.raised&&risk.fold){
      c.give('coin',n.wage)
      c.log(r.title+' takes a long look at the boats, then another at the crowd. “Fuck it. Let the room have it.”')
      finish(true);return
    }
    if(!risk.raised&&gap(b)<0){
      const rec=f.debts[f.seat]??=empty();rec.caught++
      c.log('“You’re bluffing.” '+r.title+' says it loudly enough that everyone can hear.')
    }
    n.wage*=2;stay();c.log('Another layer on the heap. '+n.wage+' coin a side.')
  })
  if(risk.raised&&risk.read)add('stand','Stare them down',{hours:0,hint:'Pay 1 proof. Keep playing for the original stakes.',disabled:f.proofs?'':'Need a proof.'},()=>{
    f.proofs--;stay();c.log('You name the foot under the table that made the signal. The extra money comes off the pile.')
  })
  const move=tricks[n.job]
  if(move&&!n.spent){
    const preview=previewTrick(c,g,move)
    add('trick',move[0],{hours:0,hint:move[1]+' Once this game.'+(preview?' Afterward · '+preview:''),
      disabled:preview?'':'No effect on this board.'},()=>{
      move[2](b);n.spent=true;c.log(move[3])
    })
  }
  add('walk','Walk out',{hours:0,hint:'Give up the '+n.wage+' coin already posted.'},()=>finish(false))
}

