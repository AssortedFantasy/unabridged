import {afloat,cheer,escortName,fleet,has,market,maxHull,pay,place,repair,ship,slots,start,t,territory,vessels,walk} from './sea.mjs'

const officers={
  gull:['Piers the Gull','Boarding strength +2.','A little man with a nail through the top of his ear. His last employer used to send him up a rope to knock the fruit off the spice trees. The nail was to hang up the basket.','There’s a ship out there with a grey hull and no windows. The Undertaking. My sister should be on it. Get me alongside, will you?',f=>f.freed>0,'She’s here. I saw her outside the purser’s office, counting her wages. Twice I walked right past her. I’d forgotten how tall she got.'],
  ash:['Grandmother Ash','Add 1 to every broadside.','She sits high on the slide of the bow chaser, her little feet swinging in the air. She has written her name on each of her shot in a beautiful copperplate hand.','I could have gone on killing people all my life without knowing I liked saving them better. Put the boats out for me. Twice after salvage or once for a full rescue.',f=>f.rescued>=2,'Next time, tell the lads to take an extra pair of oars. I got a man aboard with the skin off both palms. He’d been paddling with his hands for an hour.'],
  glass:['Glass Jon','Know the next enemy order.','He has a split in his lip that whistles when he speaks. Up on the crosstrees the sound carries clear down into the bilge. When he whistles in his sleep the watch come tumbling out of their hammocks.','I’m looking for the master of the Green Ribbon. There’s a name inked over in his mail. I want to see if it’s mine. Board the post brig.',f=>f.postWon,'It said “Mrs”. It was my mother they wanted for the theft of the whole of Roan Light. I should have known. We were never short of oil.']
}
const voters=['Petty','Piers','Ash','Jon','The deck']
const laws=[
  ['equal','Equal shares','Half to the crew, rounded up. Restore 2 spirit from prize money.',f=>f.shares==='equal',f=>{f.shares='equal'},[1,1,1,0,1],'Every hand gets a small bone counter. Piers walks half a mile across the harbour to give one to the boy who turns the grindstone.'],
  ['captain','Captain’s privilege','Keep all but 1 mark. Lose 1 spirit per purse divided.',f=>f.shares==='captain',f=>{f.shares='captain'},[0,0,0,1,0],'Petty turns the hourglass on its side and waits through a long silence. “Entered under protest,” she says.'],
  ['wound','Wounded fund','One mark in three for the crew, rounded up. Repair 3 hull when sharing.',f=>f.shares==='wound',f=>{f.shares='wound'},[1,0,1,1,0],'The first claim is for a lost eye. The claimant was born without it. Under the new law the question is whether he would have used it in a fight. The answer is yes.'],
  ['refuse','Leave castaways during salvage','Keep the full salvage share. Gain 1 pursuit when leaving survivors. You can still forgo salvage to save everyone.',f=>!f.mercy,f=>{f.mercy=false},[0,1,0,1,0],'Ash picks up a knife. Before anyone can stop her she has cut the names of the old boats into the mess table. “So we know where to look if it’s us.”'],
  ['mercy','Put out rescue boats','Give up 2 marks of salvage to save lives. Recover 1 spirit.',f=>f.mercy,f=>{f.mercy=true},[0,1,1,0,1],'They fit new white rowlocks to both boats that very afternoon.'],
  ['boardLaw','First over the rail','Add 1 boarding strength. Pay 2 marks now for injury insurance.',f=>f.boardLaw,f=>{f.boardLaw=true;pay(f,-2)},[1,1,0,0,1],'It is decided that anyone first aboard by accident still qualifies. The cooks, who berth on the outside of the line, applaud.'],
  ['exiles','A berth for exiles','Paroled captains may petition to take a port without firing.',f=>f.exiles,f=>{f.exiles=true},[0,0,1,1,0],'All the dry lockers are let out to governments in exile. You can tell whose is whose by the smell of the tobacco.'],
  ['school','A school in the hold','Train young helmsmen. Every fourth completed sea turn brings one chart worth 3 marks.',f=>f.school,f=>{f.school=true},[1,0,1,0,0],'The first pupil is fifty-six. She has steered all her life by the taste of the water and would like to write down what she knows.']
]
function tally(f,law){
  const votes=law[5].slice()
  if(f.payroll>=4)votes[0]=1
  if(f.spirit>=5)votes[4]=1
  if(f.captain)votes[Object.keys(officers).indexOf(f.captain)+1]=1
  return {count:votes.reduce((a,b)=>a+b,0),names:voters.filter((_,i)=>votes[i]).join(', ')}
}
const articles=f=>'Shares · '+{wound:'wounded fund',equal:'equal division',captain:'captain’s privilege'}[f.shares]+' · '+(f.mercy?'rescue boats':'leave castaways during salvage')+(f.boardLaw?' · boarding insurance':'')+(f.exiles?' · asylum':'')+(f.school?' · school':'')+'.'
function council(c,add){
  const f=c.f
  for(const law of laws){
    const [id,label,hint,active,enact,,text]=law
    if(active(f))continue
    const {count,names}=tally(f,law)
    add('law'+id,'Vote for '+label+' · '+count+'/5',{group:'Articles',hint:hint+' Support · '+names+'.',disabled:count<3?'Need three votes':id==='boardLaw'&&f.chest<2?'Need 2 marks':''},()=>{
      enact(f); f.law.push(id);c.log(text);c.xp('heart')
      if(new Set(f.law).size>=5)c.mark('articles','Wrote a shipboard constitution')
    })
  }
  if(f.school){
    const qty=Math.floor(f.watch/4)-(f.sold||0)
    add('charts','Sell '+qty+' charts',{disabled:qty<1?'Complete four sea turns':''},()=>{
      f.sold=(f.sold||0)+qty;pay(f,3*qty)
      c.log('The pilot buys every chart, then asks for a reading lesson. He has just found out what that mark under his own signature means.')
    })
  }
  if(f.spirit<6)add('toddy','Pass the cup',{hint:'1 mark for 2 spirit.',disabled:!f.chest?'Need 1 mark':''},()=>{
    pay(f,-1);cheer(f,2); c.log('A little warmth in every belly. A little more than that in the cook’s.')
  })
}
const jobs={
  copper:['Sheathe the keel',4,'Raise hull limit by 5 and fill the new hull.','The plate goes on in an overlapping pattern like the feathers under a duck’s wing.'],
  flag:['Step a fleet mast',6,'Command three escorts instead of two.','Three little ropes lead down to your hand. Give any one a tug and a whole ship leaps into life.'],
  guns:['Rebore the guns',7,'Add 1 broadside damage.','The gunner’s mates roll the old liners away. In one you find a peg of hardwood so old it has turned to coal.'],
  scout:['Lay out a chart table',5,'Start closer in ship battles. Read one order ahead.','Jon sets a black glass disc in the table. Reflected in it the sails are as clear as if they were drawn in ink.']
}
const cost=(c,id,n)=>{
  if(id==='scout'&&(has(c,'sailLens')||c.done('sail:charted')))return 0
  if(id==='copper'&&has(c,'sailScale'))return 1
  return n
}
function yard(c,add){
  const f=c.f
  for(const [id,[label,n,hint,description]] of Object.entries(jobs)){
    if(f[id])continue
    const price=cost(c,id,n)
    add(id,label+' · '+price+' marks',{hours:4,hint,group:'Flagship',disabled:price>f.chest?'Short '+(price-f.chest)+' marks':''},()=>{
      pay(f,-price);f[id]=true
      if(id==='copper')repair(f,5)
      c.log(description); c.xp('craft',2)
    })
  }
  if(f.hull<maxHull(f))add('quick','Repair at sea · 1 mark',{hours:2,hint:'Recover 5 hull.',disabled:f.chest<1?'Need 1 mark':''},()=>{
    pay(f,-1);repair(f,5); c.log('Hanging under the boom in a bosun’s chair you can see right down into the kitchens of a passing shoal of fish.')
  })
  for(const [id,[name,type,price,hint]] of Object.entries(vessels)){
    if(!price||f.keels.includes(id))continue
    add('hire'+id,'Buy '+name+' · '+price+' marks',{group:'Buy an escort',hours:6,hint:type+' · '+hint,disabled:f.chest<price?'Short '+(price-f.chest)+' marks':''},()=>{
      pay(f,-price);ship(f,id)
      c.log('Her master lifts a hand. '+name+' answers the new signals and '+(afloat(f,id)?'takes a place in line.':'lies to in reserve.'))
    })
  }
}
function crew(c,add){
  const f=c.f
  for(const [id,[name,hint,look,request,met,end]] of Object.entries(officers)){
    market(c,add,'talk'+id,'Hear '+name,()=>{
      f.talked[id]=true
      c.log(look+'\n\n“'+(met(f)?end:request)+'”')
    },{hint:met(f)?'Request fulfilled.':request,group:'Messmates'})
    if(met(f)&&f.captain!==id)market(c,add,'appoint'+id,'Appoint '+name,()=>{
      f.captain=id; c.log('The watch stands in two lines. '+name+' walks down between them and takes the little silver pipe. '+hint)
    },{group:'First mate',hint})
  }
  for(const id of f.keels){
    const on=afloat(f,id)
    market(c,add,'line'+id,(on?'Stand down ':'Call up ')+escortName(id),()=>{
      if(on)f.line=f.line.filter(x=>x!==id)
      else f.line.push(id)
      c.log(escortName(id)+(on?' acknowledges and stands off.':' comes up under full sail.'))
    },{group:'Line of battle',hint:vessels[id][3],disabled:!on&&f.line.length>=slots(f)?'Stand down a ship first':''})
  }
}
function home(c,add){
  walk(c,add,'up','Back to the quarterdeck','tideDeck','The rail is warm where the sun catches it.')
}
export default {
  init:()=>({talked:{},postWon:false}),
  places:{
    tideCouncil:place('The long table','The articles are written on sailcloth and nailed flat to the table. Its legs are four unmatched cannon. Each has a name, a naval pension and a vote in the dockyard borough. In this room, at least, nobody asks their opinion.'),
    tideYard:place('The travelling yard','A stout raft in the lee of the flagship. Chisels and augers swing gently from cord loops in the roof. Under the boards the joiner has her own little harbour full of half-built models.'),
    tideMess:place('The watch below','A forest of bare feet. Behind the hammocks the officers are gathered to watch a spider battle a very small crab. Petty has made a book on it. The odds on the crab are improving.')
  },
  scene(c){
    const f=c.f
    if(c.at==='tideCouncil')return articles(f)+'\n\nThree votes pass a law. Petty votes with you after 4 marks in crew shares ('+f.payroll+' paid), your chosen mate always agrees, and the deck will follow you at spirit 5 or more. Spirit '+f.spirit+' · Chest '+f.chest+'.'
    if(c.at==='tideMess')return fleet(f)+'\n'+(f.captain?'First mate · '+officers[f.captain][0]+'. '+officers[f.captain][1]:'Meet a messmate’s request to appoint them first mate.')+' Line '+f.line.length+'/'+slots(f)+'. Reserve · '+(f.keels.filter(id=>!afloat(f,id)).map(escortName).join(', ')||'none')+'.'
    if(c.at==='tideYard')return fleet(f)+'\nRefits · '+(Object.keys(jobs).filter(id=>f[id]).map(id=>jobs[id][0]).join(', ')||'none')+'. You can also board an enemy and enrol the ship for one spirit.'
  },
  actions(c,add){
    if(c.at==='tideDeck'){
      walk(c,add,'council','Vote on the articles','tideCouncil','The hands make room at the table.')
      walk(c,add,'mess','Assign escorts and officers','tideMess','You stoop under the half deck.')
      walk(c,add,'yard','Visit the fleet yard','tideYard','A plank drops across the water.')
    }
    if(c.at==='tideMess'){crew(c,add);home(c,add)}
    if(c.at==='tideYard'){yard(c,add);home(c,add)}
    if(c.at==='tideCouncil'){council(c,add);home(c,add)}
  },
  tests:[
    {name:'a private navy',steps:[start,t('mess talkash talkgull talkglass up council lawequal lawboardLaw up cruise dispatch chain in in board commission back mess appointglass linefox linefox up yard quick up dock shore invest invest embark yard hirewhip up')],check:c=>c.f.line.includes('whip')&&c.f.boardLaw&&c.f.captain==='glass'},
    {name:'the vote',steps:[start,t('council toddy lawschool lawexiles lawrefuse lawmercy lawequal up cruise slaver gun load gun rescue back mess appointash up')],check:c=>c.done('tide:articles')&&c.f.captain==='ash'}
  ]
}
