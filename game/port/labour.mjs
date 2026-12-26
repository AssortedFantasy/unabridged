import {here,social,work,move,friend,bond,understands,stable} from './town.mjs'
import {cast,companion,onsite,settleHere} from './faces.mjs'
import {book} from './passage.mjs'

export function labourNote(f,h){
  if(!f.split)return ''
  if(f.lockout==='standing')return 'Picket at the Long Quay · '+(f.stop-h)+'h left, strength '+strength(f)+'/6. Bring bread, a press sheet or a witness.'
  if(!f.lockout)return 'The rope split. Inspect the contracts at the Far Berths, or resolve the dispute at the Rope Walk.'
  if(!f.senChoice)return 'Ask Sen on the Long Quay where he wants to live.'
  if(f.moves.sen&&!f.door)return 'See Sen’s new door in the White Quarter.'
  return ''
}
const strength=f=>f.strike+Number(f.fame.hand>=4)+Number(f.laws.wage)+Number(f.captain==='hand')
export function result(c){
  const f=c.f
  if(strength(f)>=6){
    f.lockout='union'
    c.mark('union','Won the walk and the right to stop it')
    c.log('The handbill says ten hours, nineteen hands to a line and a penny set aside for the injured. At the bottom, squeezed in after the signatures in a second ink, is the sentence that held up the whole agreement. A hand may stop the walk on sight of a broken strand. The new rates begin today.')
    move(f,'hand',4)
    move(f,'keel',-2)
    bond(f,'darm',3)
    bond(f,'sen',2)
    settleHere(c,'darm')
  }else{
    f.lockout='out'
    move(f,'hand',-2)
    move(f,'keel',3)
    c.mark('out','Saw the new rope crew come up the river')
    c.log('A lighter brings a whole gang from up the river, their bags still packed for the road. By the time you reach the corner the walk has started. Sen stands with one of the new men showing him how to hold the pin so the strands go past his arm.')
  }
}
export function labour(c,add){
  const f=c.f,k=here(c)
  const act=(id,label,hint,fn,opts={})=>add(id,label,{hint,group:'The broken rope',...opts},fn)
  if(k==='Mill'&&!f.split){
    act('split','Catch the end of the broken rope','A dispute about the work at the walk. Time starts only if you call the walk out.',()=>{
      f.split=true
      c.log('Somebody shouts to stop winding. A man a hundred yards away looks up in time to see the rope pull a strip off Sen’s sleeve from elbow to cuff. His arm is quite bare. There is no sound for a moment. Then everybody begins to shout at once.')
      if(c.past==='mill'||c.job==='clock'){
        f.flaw=true
        f.strike+=2
        c.log('You reach into the wooden housing and bring out what is left of a little bronze governor. Somebody has wedged the pin to get a few more turns in a minute. Even the foreman is listening now. Two points of strength.')
      }else if(c.past==='siege'||c.job==='hand'){
        f.sling=true
        f.strike++
        bond(f,'sen',3)
        c.log('You remember what happens to men on the ground when a company surges the wrong way. You get him out under the rail. For a long time he can say nothing but your name.')
      }else{
        bond(f,'sen')
        c.log('You get hold of the dead end of the rope. On the inside it is damp, though there has not been a drop of rain under this roof in fifty years.')
      }
    })
  }
  if(!f.split)return
  if(k==='Bank'&&!f.contract){
    const shortcut=understands(f,'mar')||c.past==='cell'||friend(f,'vez')>=3
    act('contracts','Read the bond for the rope men','A reader of Mard or a friend of Vez avoids the copying charge.',()=>{
      f.contract=true
      if(!f.lockout||f.lockout==='standing')f.strike++
      c.log('Halfway down the first page a second column of figures begins, all in the hand of a boy still at school. The first column is what the owner paid. The second is what Sen was given. Between the two there is room for a fairly comfortable living.')
      if(c.past==='cell'){
        f.duplicate=true
        c.log('You recognise the totals from a form once put before you to sign. The two sheets of the landing list are pinned to the bond. You lift the pin and take the thinner sheet.')
      }
    },{cost:shortcut?{}:{coin:4},hours:shortcut?1:3})
  }
  if(!f.lockout&&k==='Mill'){
    act('picket','Ask the spinners to stop work','Three days to reach strength 6. Meet the picket at the Long Quay. Regular shifts here stop during the dispute.',()=>{
      f.lockout='standing'
      f.stop=c.hour+72
      c.log('You go down the line touching shoulders. By the time you reach the other end it is quiet. A couple of the younger hands start out for home. Everybody else walks down to the river together. Three days before the replacement crew comes.')
    },{hours:0})
    act('private','Press Sen’s individual claim','Keep the walk open. Secure a lump sum for Sen without a wage rise.',()=>{
      f.lockout='settled'
      f.letters.push('sen')
      bond(f,'sen',3)
      move(f,'hand',-1)
      move(f,'keel',2)
      c.log('They give him a considerable sum, but not so much as the sum of the figures down the second column. “I had a bit of luck,” he says when the others ask how he got on. Enough of it to have his passage paid.')
      c.mark('settled','Brought a wage claim in the name of a single hand')
    },{disabled:!f.contract?'Read the bond at the Far Berths.':undefined})
  }
  if(f.lockout==='standing'&&k==='Gate'){
    if(!f.foodStrike)act('picketbread','Carry a meal out on the quay','Two points of strength.',()=>{
      f.foodStrike=true
      f.strike+=2
      c.log('The loaves go down the whole length of the quay on a single pole like the catch from a very good day at sea.')
    },{cost:c.has('portBun')?{portBun:1}:{bread:2}})
    if(!f.newsStrike)act('picketink','Read out the day’s news','Two points of strength. The Song House prints two sheets for one ink. You can always print in Orr.',()=>{
      f.newsStrike=true
      f.strike+=2
      c.log('Halfway through the list of subscribers you have to stop so a man in the back can go on reading while you have a drink.')
    },{cost:{portPaper:1}})
    if(!f.oath)act('picketoath','Take a public statement','One point, or two with 3 heart plus speech, court experience or a nurse.',()=>{
      f.oath=true
      f.strike+=1+Number(social(c)>=3||companion(c,'nurse')||c.past==='court')
      c.log('An old spinner describes what the rope did to his eyesight. When he has finished he leans on the shoulder of the man beside him and asks him to read the statement back.')
    },{hours:3})
    act('picketvote','Settle the stoppage now','Strength '+strength(f)+'/6. Below six the replacements take the jobs.',()=>result(c),{hours:0})
  }
  if(f.lockout&&f.lockout!=='standing'&&!f.senChoice&&k==='Gate'){
    act('door','Arrange a job building doors in the west','Book Sen at the Long Quay. Visit him in the White Quarter afterwards.',()=>{
      book(f,'sen')
      f.senChoice='west'
      c.log('He has been carrying a little piece of one of the doorposts in his pocket for seven years. He wants to put up the other one while it is still possible to find the hole.')
    })
    act('stay','Get Sen a stall for carpentry','He will stay and take jobs at the walk. This ends the chance to take him west.',()=>{
      f.senChoice='east'
      c.give('portBench')
      move(f,'table',2)
      c.log('For the first week he does nothing but shaving a door down for a room that swells in the rain. At the end of the week there is a line of wet doors standing straight up on one side of his stall.')
    },{cost:{wood:2}})
  }
  if(f.moves.sen&&k==='Field'&&!f.door){
    act('post','Put in a day hanging the new door','Finish Sen’s commission.',()=>{
      f.door=true
      c.give('portBench')
      c.mark('door','Hung a door with Sen of the Bow')
      c.log('It takes you both to lift it. At dusk you pull it shut and stand outside for a while considering what sort of noise it ought to make. A very strong wind comes down from the hill. You hear nothing at all.')
    },{hours:work(c,'craft')>=3?2:5})
  }
}

// The second register intersects the child’s passage, a supposed death,
// the rope contract and the western field levy. Proof can come from any two.
const evidence=f=>[f.list,f.contract,f.matched,f.torAnswer].filter(Boolean).length
export function auditNote(f){
  if(f.publication)return f.lastParty?'':'Hold a street supper at the Eight Doors with a bowl of house supper.'
  if(f.audit)return 'Find two records ('+evidence(f)+'/2) and the second copy of the landing list. Compare the books in the Song House.'
  return ''
}
export function audit(c,add){
  const k=here(c),f=c.f
  const act=(id,label,hint,fn,o={})=>add(id,label,{group:'The second register',hint,...o},fn)
  if(!f.audit&&k==='Court'&&evidence(f)){
    act('audit','Ask how many passengers arrived last year','Bring together Nia’s list, Sen’s bond, the deserter list and the Salt Exchange claim. Any two will do.',()=>{
      f.audit=true
      c.log('The account has five hundred and six fewer people at the end than it had when it was bound. The discrepancy is in the hands of a committee chaired by the man who collects the toll. His clerk takes you quietly to one side and asks if you would like to see where the second copy is kept.')
    })
  }
  if(!f.audit)return
  if(k==='Bank'&&!f.duplicate){
    const free=c.past==='cell'||c.job==='palm'||friend(f,'vez')>=3||f.exams.mar===3||c.done('sail:inquest')
    act('copylist','Borrow the bond clerk’s copy','Use an archive connection, a Mard stamp or a security deposit.',()=>{
      f.duplicate=true
      c.log('A packet of folded pages, written on one side only. Under each a little thumbnail sketch of the person to be allowed across. Reading them is like looking through the glass in a cell door.')
      if(c.job==='palm')c.log('It took more work to get the paper under your sleeve than to get hold of the key. The clerk will find the key exactly where it belongs.')
    },{cost:free?{}:{coin:6}})
  }
  if(k==='Press'&&!f.checked){
    act('sizes','Lay the two books one on the other','Any two records and a copy of the landing list.',()=>{
      f.checked=true
      c.log('The blank spaces are big enough for the second list. Each passage is paid twice. One fee goes to the boat. The second is a sum owing from a person who never arrived, secured against the service of a person who did. A debt can be collected from a child for twenty years after the child’s mother was put in the ground.')
      if(f.aliasEnd==='west')c.log('You have already helped one man stay in the space where a second name ought to be. Benna’s was not the only family that asked not to be found.')
    },{hours:work(c,'lore','sight')>=4?2:6,disabled:evidence(f)<2?'Find another record.':!f.duplicate?'Borrow a second copy at the Far Berths.':undefined})
  }
  if(k==='Press'&&f.checked&&!f.publication){
    act('expose','Print the register with all the names','Release the debts and expose the hidden addresses. Three extra standing with the Trades. People in hiding lose trust.',()=>{
      f.publication='public'
      move(f,'hand',3)
      move(f,'keel',-3)
      bond(f,'ben',-3)
      bond(f,'ray',-2)
      f.permit=true
      c.mark('list','Printed all five hundred and six names')
      c.log('A quiet crowd at first. A shout halfway down the third page. A man puts a finger into the crowd and says he knows where to find the woman named in the first line. At sundown there are seventeen broken windows along the lane. The company gives up the right to collection. The new office has a place for you and a permanent seal.')
    },{cost:{ink:1}})
    act('margins','Print the sums without the names','Keep the addresses private. Matching debts by hand requires two languages or help from the school.',()=>{
      f.publication='private'
      move(f,'lamp',3)
      move(f,'table',3)
      move(f,'keel',-1)
      f.letters.push('ray','mis')
      c.mark('margin','Kept the addresses of the five hundred and six')
      c.log('For six weeks people will be coming up to ask if the entry at the top of the sheet is the one that belongs to their family. Some will have to come back more than once. For the first two people you do find, the captain offers a passage free.')
    },{cost:{ink:1},hours:6,disabled:!f.ward&&!(understands(f,'osi')&&understands(f,'mar'))?'Understand both tongues or open the inshore ward.':undefined})
  }
  if(k==='House'&&f.publication&&!f.lastParty){
    act('final','Set the supper out in the street','Mark the anniversary of the first public muster. Name the new square.',title=>{
      f.square=title||'The Little Market'
      f.lastParty=true
      c.mark('square','Named a square in Weighwater')
      c.give('portCup')
      c.log('The sun has gone down by the time the table reaches all the way across the square. When they put the sign up, the man at the top of the ladder turns it towards you first. '+f.square+'.')
      c.log((f.sewn?(f.moves.nia?'Nia is at the head of the children’s table and will not let them begin until they have all washed. ':'A letter from Ia in the western country has been passed along until it is almost too soft to hold. '):'A woman is looking down the row of seats for someone who has not come. ')+
        (f.lockout==='union'?'The men from the walk knock off before dark and carry their stools down to the square. ':'The late shift eats out of paper bags in the doorways. ')+
        (f.rite?'A bowl of water passes hand to hand. ':'A full moon comes up over the roof of the hospital. ')+
        (f.deed?'At the end of the night the last four people help you wash up in your own room.':'When everybody has gone you sit on the step watching the ships come in.'))
    },{hours:4,cost:{portStew:1},input:{label:'Name of the square',initial:'The Little Market',limit:38}})
  }
}

