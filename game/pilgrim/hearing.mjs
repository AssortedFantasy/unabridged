import {name,law,support,witnesses,clamp} from './board.mjs'

// The infirmary sees the same household in three different jurisdictions.
// Evidence is cumulative. No particular answer at the bedside is required.
// Both the inquiry and the patient's lodging can influence the final roll.
const matters={
  bed:['A place to sleep','Ada’s sister and her two children have come up from the bakehouse. The beds at the hospice are restricted to the settled poor.'],
  rope:['The man on the rope','A former member of the escort has brought in a dented lead ball, a physician’s note and a statement about the people he was told to protect.'],
  word:['The last response','The new chaplain says she has forgotten the words she needs at a deathbed. Nelly from the Thursday table is sitting by her in a white apron, shelling peas.'],
  guilt:['Your own account','Something done in the course of your work has come back to the attention of the house. You can answer for it or leave it standing.'],
  elect:['The other side of the paper','The road has elected its eight. The people whose names are on the back of the return are asking for a ninth seat.']
}
const beliefs={
  rite:['Keep the responses',{spirit:2},'You agree to learn the old words, including the ones you find hardest to say. You have them in your mouth when you wake up. Some days you can mean the whole of it.'],
  doubt:['Keep a book of questions',{focus:2},'You keep your place by folding down a corner of the page. You have promised to leave room after each question for an answer. There are several which already have more than one.'],
  mortal:['Attend to this life',{speech:1,sight:1},'You decide that the only life you can promise a person is the one that might be left in the room. A thing to do every hour, even at the end of an hour in which nothing at all was done.']
}
export function convictions(c) {
  return beliefs[c.f.belief]?.[1]
}
export function creed(f) {
  return f.belief?beliefs[f.belief][0]+' · '+traits(f.belief)+'.':''
}
const traits=k=>Object.entries(beliefs[k][1]).map(([key,n])=>'+'+n+' '+key).join(', ')

const bedActs=[
  'Hess, the elder of the two sisters, has lost her place sweeping the bakehouse. Her arms jump when she lifts them above her head. The admitting clerk is obliged to ask how long she has lived on this side of the hill.\n\n“Thirty years,” she says. “Except for the night I was married, and then it was only the stream we went over.” The clerk wants the name of the stream.',
  'On the sheet beside her lie the book of wages, a brass token good for one meal and a cup of beer. Her little boy Sef is asleep on his shoes. The rent man is outside, waiting for one of the sisters to pay for the return of a chest he took in lieu of rent.\n\n“There’s a handle on either end,” says Hess. “I used to sit the little ones on it to keep them out of the ashes.”',
  'The chest is open on the floor. Nothing of value inside except the lease. It is a good one. Use of a room, a fire and one private drawer for as long as the bearer sweeps the floor every day. A little ink has been added after the word bearer. There is space for a second name.',
]
const ropeActs=[
  'Iven took the King’s penny the year the wool rioters were marched out of the pass. Later on Black Wednesday a toll collector died in a fight on the same road. There was a charge into a crowd waiting at the bar. Three girls were killed. Iven’s name is the first on the muster.\n\nHe opens his hand. “This one went through the arm of the girl leading my horse.”',
  'The official report lists two volleys from the watch house. The surgeon remembers a third from the road. Iven has never made a statement in his own name. The girl who led his horse, Ellen Pell, is still living at Gate ward.\n\nEvidence can come from the pass, the court and the quay. Take two independent accounts before deciding where to hear the case.',
  'Ellen sits by the window so that the light will fall on the notes. There is a flat place in her sleeve. “He paid for my board while I was ill. I received eleven marks altogether.” Iven takes his cap off and nods. “He missed two payments,” she says. “I would like those entered as well.”'
]
const wordActs=[
  'There is a man dying on the other side of the curtain. Each time he cries out, one of the people at the table lifts a head. The chaplain holds the service open with one thumb.\n\n“He says he can hear his people in the yard. I said I’d go and bring them in. When I came out here I couldn’t think what I’d meant by it.”',
  'The man’s name is Ged. He was a tailor at the gate, from the town below. His brother has refused to travel up in winter since he lost three toes coming over the hill.\n\n“There’s a voice I can do,” the chaplain says. “He told me so himself. The way I said his name.” Nelly sets down the bowl very carefully.',
  'Ged has asked for another cup. Behind the screen the chaplain is counting the spaces between his breaths. Nelly has a clean shirt ready to put on him. It is a very good one with pleats down the front and the man’s own initial embroidered on the breast.',
  'Nelly is sitting at a table making out the bill for the shirt. Nobody will pay it, but she has promised the Thursday committee to bring back the cost. The chaplain has borrowed one of her pins to take a stone out of her shoe. They offer you a little space to sit.'
]
const serial=['rope','bed','word']
const identifiers={
  house:['green','The mark on Hess’s book of wages'],
  post:['quay','The missing ferryman’s account'],
  arms:['pass','The order at the watch house'],
  court:['court','Ellen’s statement about her injury'],
  tailor:['free','A visit to Ged’s brother']
}
function errands(f){
  const k=[]
  if(f.bed===1)k.push('house')
  if(f.rope===1)k.push('post','arms','court')
  if(f.word===1)k.push('tailor')
  return k.filter(i=>!f.evidence.includes(i))
}
export const pending=(c)=>errands(c.f).map(i=>identifiers[i][1]+' · '+c.place(identifiers[i][0]).name)
const statementCount=f=>['post','arms','court','ledger'].filter(k=>f.evidence.includes(k)).length
export function deposition(c,add) {
  for(const k of errands(c.f)){
    const [at,title]=identifiers[k]
    if(c.at!==at)continue
    const reports={
      house:'The clerk puts his finger on the dark smudge at the end of her name. He says they have always paid Hess in copper and the eldest girl in kind. “That means the girl is an employee?” you ask. He looks at you for a moment, then offers to make you a copy.',
      post:'“Three times the horses shied,” the ferryman says. He was told to ferry supplies to the watch house after the firing. “The powder barrel in the yard was still sealed. The one at the bar was open and wet with something.”',
      arms:'Nobody has gone into the tower since the order was made to pull it down. The list of arms issued to mounted men is intact above the door. Six of them had guns. Iven made his mark against a pike.',
      court:'Ellen draws a line from her left shoulder to her wrist with one finger. She is able to imitate the precise sound of a ball going into wood. She gives the height of the log behind the horse’s head and the side on which it fell.',
      tailor:'Ged’s brother has a shoe with a block of cedar in the toe. When you’ve finished he takes off the shoe, unwinds the wool and starts to put it back very carefully. “If you can tell me how long,” he says. “If there’s time.” You help him up the stair.'
    }
    add('statement'+k,title,{group:'For the hospice',hours:c.rank('heart')>=4?1:2,hint:'Take an account back to the infirmary. Heart 4 saves an hour.'},()=>{
      c.f.evidence.push(k);c.give('pgPage');c.xp('heart',2)
      c.log(reports[k])
    })
  }
}
const unresolved=f=>f.faults.length-f.answered
export function infirmary(c) {
  const f=c.f,k=f.case
  if(!k)return 'The long room smells of wet flannel. Most of the beds face the window. Two face the wall by special request. '+(unresolved(f)?unresolved(f)+' outstanding accounts. ':'')+creed(f)
  if(serial.includes(k)){
    if(f[k+'End'])return f[k+'End']+' '+(k==='word'?'You can reconsider your own convictions here at any time.':'')
    const act={bed:bedActs,rope:ropeActs,word:wordActs}[k][f[k]]
    return act+(k==='rope'&&f.rope===1?' '+statementCount(f)+' of two accounts collected.':'')
  }
  if(k==='guilt'){
    const fault=f.faults[f.answered]
    if(!fault)return 'The names are still in the book. Next to each, another entry showing who answered.'
    const [kind,at,n]=fault
    return 'Term '+(n+1)+' · '+name(at)+'. '+(kind==='bribe'?'A landlord has asked a delegate how often you are likely to be in the district. He is threatening to put the rent up by the amount on which he saw you shake hands.':'A collector’s wrist has healed crooked. His sister says he can no longer work the brake of a cart. The men who called out for you to strike him say she should bring him to the yard and they will find him something.')+'\n\n'+unresolved(f)+' accounts outstanding. Neither a prayer nor a payment erases the record.'
  }
  if(k==='elect')return f.electEnd||'At the back of the house a young woman is addressing the six beds. She holds up the circular. “Thirty-nine eligible voters in this one room if you count the dead. We aren’t asking you to count the dead.”\n\n'+witnesses(c)+' of eight wards covered by schools or civic deeds. '+unresolved(f)+' unanswered complaints. '+f.harm+' crises since you took office.'
}
function progress(c,k,text) {
  const f=c.f;f[k]++;c.log(text+'\n\n'+infirmary(c))
}
function resolve(c,k,id,title,text) {
  const f=c.f
  f[k+'End']=title
  if(k==='elect')f.seat=id
  c.mark(k==='word'?'deathbed':k,title);c.mark(id,title)
  c.log(text)
  c.xp('heart',3)
}
function bed(c,add) {
  const f=c.f,group='Hess and her children'
  if(f.bed===0){
    const ready=c.rank('lore')>=3 || law(f,'fees') || c.done('pilgrim:hearth')
    add('register','Enter the family together',{group,cost:ready?{}:{coin:3},hint:'Pay 3 coin unless you have Lore 3, walked the Cold Hearths or kept the fee system.'},()=>{
      progress(c,'bed','You supply the name of the stream and the old name of the lane behind it. The room has been there longer than the stream has had a name. Before the steward can ask another question the little ones are up on the mattress.')
    })
    add('spare','Make up a bed by the fire',{group,cost:{pgPatch:1},hint:'No public entry. The family can stay in the warm for a week.'},()=>{
      f.extra=true
      progress(c,'bed','Above the head of the bed Hess finds two little scratches, one a little above the other. Marks her father put there when the two girls had a competition to see who would grow the fastest. She puts her son up against them.')
    })
  } else if(f.bed===1) {
    const receipt=f.evidence.includes('house')
    add('chest','Take back the chest',{group,cost:receipt||c.rank('heart')>=4?{}:{coin:4},hint:'The wages clerk on Brackenford Green or Heart 4 saves the 4 coin.'},()=>{
      progress(c,'bed',receipt?'When he sees the pay book he takes his coat off the chest and starts down the steps with it himself.':'He wants Hess to come out and sign. You get him as far as the foot of the bed. He wants to know if the shaking is infectious.')
    })
    add('organize','Invite the other servants up',{group,hours:5,cost:{pgLoaf:1},hint:'A household will testify for the family at a later hearing. Strengthen Thursday at the Green.'},()=>{
      support(f.towns.green,3);if(!receipt)f.evidence.push('house')
      progress(c,'bed','Before the last girl has turned up the steps the chest is in the kitchen, the handle at one end neatly repaired with a loop of fine leather.')
    })
  } else {
    const ready=f.evidence.includes('house')||c.done('pilgrim:flour')
    add('daughter','Add her eldest daughter to the lease',{group,hint:'A secure room. The daughter owes the same service. Establish an oven at the Green.'},()=>{
      f.towns.green.kitchen=true
      resolve(c,'bed','daughter','The lease passes to Hess’s daughter','Hess takes her hand off the pen. Nell is thirteen and writes very slowly. When they get to the door, she has her mother’s old broom over her shoulder. Ash from the bristles runs down the back of her dress. You find yourself reaching out to brush it off, which is the first thing anyone has done for her today.')
    })
    add('joint','Claim the lease for all the servants',{group,disabled:!ready?'Get wage testimony at the Green or walk the Orchard of Plenty':'',hint:'Keep the rooms in common. Set up a school at the Green and gain a tenant’s bond.'},()=>{
      f.towns.green.school=true;c.give('pgLand')
      resolve(c,'bed','servants','The bakehouse servants hold a joint lease','All but one of the servants come to sign. The one who stays away has been hoping all winter for a room of her own. She sits on the step and asks where she is going to keep her things. Nell brings her down the box. You help them get it up on a high shelf, out of reach of the smaller ones.')
    })
    add('sisters','Let Ada and Hess take a room for life',{group,cost:{coin:f.extra?5:9},hint:'Buy a personal tenancy for the sisters. Earlier help at the hearth reduces the rent. Receive oven gloves.'},()=>{
      c.give('pgMitts')
      resolve(c,'bed','sisters','The sisters have a place of their own','The new place is very small, but there is a door to it. Ada closes it very carefully, and for once you have to stand on the other side and wait to be asked in.')
    })
  }
}
function rope(c,add) {
  const f=c.f,group='Black Wednesday'
  if(!f.rope) {
    add('muster','Open the muster roll',{group,cost:c.done('pilgrim:steps')||c.rank('lore')>=3?{}:{pgPage:1},hint:'The Forty-four Steps or Lore 3 saves a sheet.'},()=>{
      c.give('pgBall')
      progress(c,'rope','You hold the ball down flat to stop it rolling while he reads. He gets to the third name. His hand is going round and round on the table and you hear him say something which might be a prayer.')
    })
    add('remember','Have him draw the road from memory',{group,hours:4},()=>{
      c.give('pgBall')
      progress(c,'rope','The tower is the wrong way round in the first drawing. He notices at once. “That was how it looked coming back.” The second one is more firmly drawn.')
    })
  } else if(f.rope===1){
    const can=c.done('pilgrim:coal')||c.rank('lore')>=5||c.done('gaol:reform')
    if(!f.evidence.includes('ledger'))add('ledger','Identify the hospital ledger',{group,disabled:can?'':'Lore 5, the Lamps Below or a gaol reform',hint:'Supplies one of two accounts.'},()=>{
      f.evidence.push('ledger');c.xp('lore',2)
      c.log('Three unclaimed dressings figure as an expense on Wednesday. On Thursday the same number are paid for by the captain’s wife. All in the hand of the watch surgeon.')
    })
    add('hearing','Call Ellen and Iven to the hospice',{group,hours:3,cost:law(f,'jury')?{pgPage:1}:{coin:2},disabled:statementCount(f)>=2?'':'Take evidence at the pass, court or quay',hint:'The jury law replaces 2 coin bail with a witness sheet.'},()=>{
      progress(c,'rope','Ellen arrives between two cousins and goes very slowly up the steps. The second cousin has to steer the first away from Iven’s end of the bench.')
    })
  } else {
    add('publish','Read the names in open court',{group,hint:'Expose the escort publicly. Reduce fear at Gate ward but increase it at the toll bar. Gain two witness sheets.'},()=>{
      f.towns.court.fear=0;f.towns.pass.fear=clamp(f.towns.pass.fear+2)
      c.give('pgPage',2)
      resolve(c,'rope','public','Published the evidence of Black Wednesday','The next caller at the house is the widow of the last man on the list. She wants the paper to say that he was in bed with a broken hip. You find a space under the last line. In the lower town someone has painted a gallows on the wall of her house.')
    })
    add('settle','Require a settlement for Ellen',{group,cost:{coin:4},hint:'Help discharge the debt. Two wards reduce want. The official report stands.'},()=>{
      for(const k of ['pass','court'])f.towns[k].want=clamp(f.towns[k].want-2)
      resolve(c,'rope','peace','Obtained a private settlement for Ellen','She checks the weight of the money in the bowl. “I’ll want the same every quarter.” Iven nods. They do not take hands. The official report will still be read on the anniversary. It says the crowd charged first.')
    })
    add('openfile','File for an independent hearing',{group,disabled:statementCount(f)>=3&&f.evidence.includes('court')?'':'Bring Ellen’s account and two others.',hint:'A longer wait for the family. Establish a school at court. Preserve an independent hearing for future cases.'},()=>{
      f.towns.court.school=true
      resolve(c,'rope','panel','Established an independent hearing','All summer the cart goes up and down between the gate and the sick house with a different passenger each time. Your own deposition takes four hours. At the end Ellen wants to know when she can expect the money. You have no answer. She insists you put that in the record too.')
    })
  }
}
function word(c,add) {
  const f=c.f,group='The last response'
  if(!f.word) {
    add('went','Go out and look in the yard',{group},()=>{
      progress(c,'word','There are half a dozen people there, waiting to find out if the old man still needs them. You repeat his question and none of them speak. Then a man in a cart says something useful.')
    })
    add('hold','Sit down beside the chaplain',{group,hours:2},()=>{
      f.quiet=true
      progress(c,'word','After a while she turns the book round. Your thumb fits very exactly over the words that she doesn’t seem able to say. “I was brought up to believe it,” she says.')
    })
  } else if(f.word===1){
    const known=f.evidence.includes('tailor')
    add('read','Read out the names of the people at home',{group,hint:'End the wait for a visitor. Visit the brother in Lorn first if you want to bring him here.'},()=>{
      progress(c,'word',known?'Halfway through the second name a man answers from the other side of the curtain. A shoe with a wooden toe, a pair of thin wrists, the same damp hair on both brothers.':'Ged takes over the telling from you. There is a name after each name. He knows how to say all of them except the last. The chaplain, in her own voice, supplies it.')
    })
    add('voice','Let her try the other voice',{group,hint:'Stay to hear what he says to her.'},()=>{
      f.voice=true
      progress(c,'word','“Ged.” The voice is very low. It could be anybody’s. The old man’s eyes open a fraction. “Your coat’s done,” he says clearly. “There’s no charge.” The chaplain puts a hand to her mouth.')
    })
  } else if(f.word===2){
    add('night','Stay to the end',{group,hours:6,cost:c.rank('heart')>=3||f.quiet?{}:{pgTaper:1},hint:'The earlier vigil or Heart 3 saves a light.'},()=>{
      c.heal(4)
      progress(c,'word','You wait until the chaplain’s hand on the coverlet is quite still. Then the three of you make a poor job of getting the shirt over his head. Nelly swears, very quietly. The chaplain laughs. For a whole hour afterwards she cannot forgive herself for laughing.')
    })
    add('away','Take the load of the living shift',{group,hours:4,hint:'Attend to the people in the outer room. Gain 2 dressings.'},()=>{
      c.give('pgSalve',2)
      progress(c,'word','A small boy needs the privy. You have the business of getting him there and explaining to him why it is full of hens. By the time you get back they have the shirt on and a thin white blanket over his feet.')
    })
  } else if(!f.wordEnd)add('bury','See the shirt paid for',{group,hours:2},()=>{
    c.give('pgBell')
    resolve(c,'word','shirt','Kept a place for Ged the tailor','Nelly will put it down as a loss to the society. The chaplain has found an article in the rules paying for a shirt if the deceased made things with his hands. You write out a claim. A week later a parcel comes to the house, the little bell from Ged’s shop. There’s a letter in it for the chaplain.')
  })
  if(f.wordEnd) {
    for(const [k,[label,,text]] of Object.entries(beliefs))if(k!==f.belief)add('believe'+k,label,{group, hours:2,hint:traits(k)+'. Independent of any god. Change here whenever you wish.'},()=>{
      f.belief=k
      c.log(text)
    })
    if(f.belief)add('suspend','Suspend judgment',{group,hours:0,hint:'Give up the bonus.'},()=>{
      f.belief='';c.log('When the nearest clerk asks what he should put in the space marked persuasion, you tell him to go on with the next line.')
    })
  }
}
function guilt(c,add) {
  const f=c.f,group='An account'
  if(!unresolved(f))return
  const [id,k]=f.faults[f.answered],d=f.towns[k]
  const done=()=>{
    f.answered++
    c.mark('answered','Answered for an action on the road')
  }
  add('repair','Make restitution',{group,cost:id==='raid'?{coin:5,pgSalve:1}:{coin:8},hint:'Pay into an independent fund. Lower want by two. Your choice remains on the record.'},()=>{
    done();d.want=clamp(d.want-2)
    c.log(id==='raid'?'The collector’s sister brings you a receipt in his left hand. The letters are uneven. Underneath he has added a line in a heavier hand, asking you to leave him alone.':'He refuses to take any more money directly. The tenants have a fund to contest increases in the rent. He sends you round with it, and asks someone to go with you to see it paid.')
  })
  add('admit','Submit to a public hearing',{group,hours:8,hint:'Work in public for a day. Reduce fear by two. Thursday takes a hearth. The hearing cannot restore what was lost.'},()=>{
    done();d.fear=clamp(d.fear-2);support(d,3)
    c.log('You spend the day in a chair taking down the price of every favor done privately in the district. At the end they put your own statement on top. Nobody offers to shake your hand as you leave.')
  })
}
function election(c,add) {
  const f=c.f,group='The ninth seat'
  if(f.electEnd)return
  add('indirect','Choose a guardian from the eight',{group,hint:'Give each incumbent extra access to the common store. Start with two rations after every vote.'},()=>{
    resolve(c,'elect','guardian','Chose a guardian for the unhoused','The first guardian is very good. He signs up for the early turn at the desk. The second has a private practice on the other side of the hill and cannot be relied upon to attend. You find the young woman outside the gate handing out her own papers again.')
  })
  add('stand','Elect the lodgers in person',{group,disabled:unresolved(f)?'Answer your outstanding complaints':witnesses(c)<4?'Cover four wards with schools or local deeds':!f.bedEnd?'Hear Hess’s case':'',hint:'Give a ninth, deciding vote to the lodgers. They choose the more popular text among wards in want. Ties favor the second text.'},()=>{
    resolve(c,'elect','lodgers','Gave a deciding vote to the lodgers','They roll the first bed right through the door. The clerk has to stand on a chair to administer the oath. In the corner of the high room the young woman is underlining in red all the addresses at which the tenant cannot yet have a letter delivered.')
  })
  add('rotate','Entrust a rotating seat to a witness',{group,disabled:!f.ropeEnd?'Conclude the hearing on Black Wednesday':f.harm&&unresolved(f)?'Answer your outstanding complaints':c.rank('heart')+c.rank('lore')<7&&!c.done('pilgrim:all')?'Heart and Lore totaling 7, or walk all six roads':'',hint:'Put the decision in the hands of the people who have testified. You can cast a deciding vote on the floor.'},()=>{
    resolve(c,'elect','rotate','Opened a seat to witnesses','They pull out the chair beside the clerk. Nobody sits in it until the moment of a division. Then, just for as long as it takes to cast a vote, a person with business at the house can hear the sounds of the road from the other side of the glass.')
  })
}
export function hearing(c,add) {
  const f=c.f,k=f.case,group='Infirmary'
  if(!k) {
    for(const [id,[label,hint]] of Object.entries(matters)){
      if(id==='guilt'&&!f.faults.length||id==='elect'&&f.term<6)continue
      add('case'+id,label+(f[id+'End']?' ✓':''),{group,hours:0,hint},()=>{f.case=id;c.log(infirmary(c))})
    }
    return
  }
  add('back','Return to the other beds',{group,hours:0},()=>{f.case='';c.log('A little bell goes at the far end of the room. Someone asks you to draw the curtain back.')})
  if(f[k+'End']&&k!=='word')return
  ;({bed,rope,word,guilt,elect:election})[k](c,add)
}
