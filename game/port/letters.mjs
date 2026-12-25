import {friend,bond,move,ward,names,tongue,learned,work,here,price,close,menu,understands} from './town.mjs'
import {companion} from './faces.mjs'
// The two tongues use the same little school drawings. The copy exercise
// changes position, plurality, negation and time. Hidden senses in the
// harbour cases are cultural, never needed for the mechanical exam.
const meanings=['boat','room','loaf','child','carry','owe','give','leave','tomorrow','do not','for us','here']
const words={
  osi:'ura sil pon an kai tu eme vo la ha mi den'.split(' '),
  mar:'nal his ade saha yot era du lo ka et av i'.split(' ')
}
const sayings={
  osi:[
    'The first ura was a bark box, just long enough for a baby. Long after people went to sea in them they were still measured in babies.',
    'Sil originally meant a little cleared space in a crowd. If a landlord offers you a sil get him to draw the walls on the agreement.',
    'A proper pon is a round with a hole in it. The bakers carry them to market strung over the shoulder like a baldric.',
    'An. It can be your own adult child if you are talking to a stranger. To a member of the family it means the youngest one at home.',
    'Kai is a burden travelling on a human shoulder. A horse takes a different verb and apparently a donkey needs a little sentence of its own.',
    'Tu. A stranger who owes you money stands to your left. One who owes you an apology is as far off as the sea.',
    'Eme. Everything given in the old country is supposed to be given twice, once in the house and again in the street where it can be seen.',
    'Vo is for things left on a table, on the ground or in the care of another person. For the kind of leaving you do yourself there is a turn of the wrist.',
    'La means tomorrow until the last meal. Then you hold up one finger as well or you might get the day after.',
    'Ha before a verb stops it dead. If you put it after, you are merely sorry that it happened.',
    'Mi. Osi includes the speaker. You cannot use this to order something on behalf of people who have stayed at home.',
    'Den is the ground under your feet. A sailor will sometimes say it with both hands on the rail.'
  ],
  mar:[
    'Nal means any craft with a keel. Try charging a ferry toll on a raft and see how many kinds of raft their lawyer can think of.',
    'His. The law allows you one hundred of these in a single building before you have to call yourself a town.',
    'Ade is a loaf for tax purposes. A whole book of Mard law concerns what happens when a worm gets into the flour.',
    'Saha. A dependent without a seal of their own. Some of them have grey hair and incomes larger than the whole hospital.',
    'Yot means carry all the way to the place named. A useful word in a dispute with a porter at the bottom of a long hill.',
    'Era means owe. If the clerk has a small pen he will often draw the mark for the amount owed inside the curl of the last letter.',
    'Du is an outright gift, including all the duties attaching to the thing given. A gift of a ship has ruined more people than a storm.',
    'Lo means to leave in a particular place. There must be three witnesses if the thing left can walk away.',
    'Ka is the working day following. The new day begins when the court clerk hangs his coat up in the hall.',
    'Et ends a negative order. In this script the last letter looks very much like a gate shutting.',
    'Av is said to the whole court to demand your share. Outside the court the word is used to order a drink for the table.',
    'I is a property claim in one letter. In the old deeds, Here begins a drawing of the village.'
  ]
}
const groups=['At the market','Work and gifts','The little words']
const rule={
  osi:'Osi puts the verb before its object. Tomorrow comes first, not just before the verb and here or for us last. Repeat a noun to make it plural.',
  mar:'Mard puts the object before the verb. Here or for us comes first. Tomorrow follows the object. A negative ends in et. Plural nouns end in -in.'
}
const noun=(n,many)=>many?['boats','rooms','loaves','children'][n]:meanings[n]
export function teach(c,l,count){
  const f=c.f,a=f.words[l]
  for(let i=0;i<count&&a.length<12;i++){
    const next=meanings.findIndex((_,j)=>!a.includes(j))
    a.push(next)
    c.log(words[l][next]+' · '+meanings[next]+'. '+sayings[l][next])
  }
}
function exercise(c,l){
  return {l,n:c.rand(4),v:4+c.rand(4),many:!!c.rand(2),when:!!c.rand(2),no:!!c.rand(2),at:10+c.rand(2),slot:c.rand(4)}
}
function text(q){
  const {n,v,when,no,many,at,l}=q,d=words[l]
  const phrase=l==='osi'?[when&&d[8],no&&d[9],d[v],d[n],many&&d[n],d[at]]:
    [d[at],d[n]+(many?'-in':''),when&&d[8],d[v],no&&d[9]]
  return phrase.filter(Boolean).join(' ')+'.'
}
function english(q){
  return [q.when&&'tomorrow',q.no&&'do not',meanings[q.v],q.many?'the':'the',noun(q.n,q.many),meanings[q.at]].filter(Boolean).join(' ')+'.'
}
function distract(q,i){
  const n=(i-q.slot+4)%4
  if(!n)return q
  if(n===1)return {...q,no:!q.no}
  if(n===2)return {...q,many:!q.many,at:q.at===10?11:10}
  return {...q,v:4+(q.v+1)%4}
}
export const lexicon=(f,l)=>f.words[l].map(i=>words[l][i]+' = '+meanings[i]).join(' · ')
export function languageScene(c){
  const f=c.f,l=f.panel
  if(!words[l])return 'Osi is spoken at home and along the western quays. Mard is the language of petitions and deeds. Learn five words to follow conversation. A clerk needs eight and three correct readings.'
  const n=learned(f,l),q=f.quiz
  return tongue[l]+' · '+n+'/12 words · '+f.exams[l]+'/3 readings. '+rule[l]+(q?'\n\nThe line reads “'+text(q)+'”':'')+(n?'\n\n'+lexicon(f,l):'')
}
export function school(c,add){
  const f=c.f,l=f.panel
  const act=(id,label,opts,fn)=>add(id,label,{group:'Letter school',...opts},fn)
  if(!words[l]){
    for(const key of Object.keys(words))menu(c,add,key,'Study '+tongue[key],rule[key],'Letter school')
    for(const key of Object.keys(words))if(!understands(f,key))
      act('guide'+key,'Retain a '+tongue[key]+' interpreter',{cost:{coin:price(c,8)},hint:'Permanent help with conversation, not examinations.'},()=>{
        f.gloss[key]=true
        c.log('Three men share the business. They have put your name on a board behind a curtain where the rate for the next foreigner can be settled in private.')
      })
    return
  }
  const q=f.quiz
  if(q){
    if(q.l!==l){
      act('skip','Put away the other exercise',{hours:0},()=>{f.quiz=null;c.log('The label goes on the pile for wiping clean.')})
      return
    }
    for(let i=0;i<4;i++)act('read'+i,english(distract(q,i)),{hint:'Translate the whole sentence. A missed reading can be repeated on a fresh slate.'},()=>{
      f.quiz=null
      if(i!==q.slot){
        c.log('The reader sounds each word out slowly. “'+text(q)+'” means “'+english(q)+'”')
        return
      }
      c.xp('lore',2)
      if(f.exams[l]<3)f.exams[l]++
      c.log('A little white line of chalk. “'+english(q)+'”')
      if(f.exams[l]===3&&c.mark(l,'Took the '+tongue[l]+' reader’s stamp')){
        c.give('portToken')
        move(f,'table')
        c.log('Three good readings. At the quay you can now help with disputes. The stamp goes in your bag, wrapped in a piece of felt.')
        if(f.exams.osi===3&&f.exams.mar===3){
          c.mark('tongues','Read both tongues of the western shore')
          c.give('portLexicon')
          c.log('The children put your two sets of cards together in a little hinged wooden case. Inside the lid is a neat list of their own mistakes.')
        }
      }
    })
    return
  }
  const n=learned(f,l)
  if(n<12){
    const assisted=work(c,'lore')>=3||companion(c,'pen')
    act('lesson','Learn the next two words',{hours:assisted?1:2,hint:groups[Math.floor(n/4)]+'. A clerk or 3 lore and focus combined cuts the time in half.'},()=>{
      teach(c,l,2)
      c.xp('lore')
    })
    act('copy','Commission four picture slips',{cost:{ink:1},hours:1,hint:'Four words or all remaining words.'},()=>{
      teach(c,l,4)
      c.xp('craft')
    })
  }
  if(n)act('say','Hear a word in context',{hours:0},()=>c.log(sayings[l][c.pick(f.words[l])]))
  if(f.exams[l]<3)act('exam','Take one reading',{hours:0,disabled:n<8?'Learn eight words first.':undefined,hint:'The reader can use all twelve words.'},()=>{
    f.quiz=exercise(c,l)
    c.log('A clerk cleans a slate with the heel of her hand and writes “'+text(f.quiz)+'”')
  })
}
const cases=[
  ['osi','The woman has signed for one sil. Her landlady points to a mat on an open stair.','Ask to see the promised walls.','Insist that the stair is outdoors and therefore free.',0,
    'The deed shows four firm black lines. The widow and her mat take possession of a room off the courtyard.','The landlady simply rolls the mat up and asks her to leave.','table'],
  ['mar','The invoice reads yot. The porter wants another penny to go upstairs.','Pay him from the poor box.','Ask for the address on the invoice.',1,
    'He does the last flight slowly and one handed in the hope somebody will take pity on him. The girl whose chest it is does exactly that.','The porter pockets it and two more men are immediately found to have the same difficulty.','hand'],
  ['osi','A woman has written an twice on the birth roll. The guard writes down one baby and tells the mother she may take it.','Call for two children.','Call for the same name twice.',0,
    'The second baby is asleep in a shawl round her father’s shoulders. He wakes at the sound of the guard suddenly becoming apologetic.','You get two answers at once. By then the gate has closed and the family has to wait till morning.','lamp'],
  ['mar','A shipping firm offers to make the hospital a gift of a wreck. The word in the draft is du.','Find out who pays to clear the wreck.','Accept. That is a gift without conditions.',0,
    'The bill for clearing the channel is seventeen times the sale price of the timber. The sisters send back a formal letter of deep regret.','The sisters spend all next summer auctioning linen to get their channel cleared.','lamp'],
  ['osi','An invitation sent yesterday after dinner says la and shows two raised fingers.','Set two places at once.','Send a boy to confirm tomorrow.',1,
    'The boy gets back in time to stop the cook opening the oysters.','The groom comes down to find six solemn people sitting over two plates of cold fish.','table'],
  ['mar','The receipt claims a toll for three nal. One of the vessels has a deck built over barrels.','Look underneath for a keel.','Count barrels and multiply by the ferry rate.',0,
    'The collector ends up owing the boatman a good deal of money, all of which goes towards a more permanent floor for the raft.','The men call their lawyer and in the space of an hour he has invented two new kinds of raft.','keel']
]
export function interpreter(c,add){
  const f=c.f
  for(const l of ['osi','mar']){
    if(f.exams[l]!==3)continue
    const i=cases.findIndex(([k],j)=>k===l&&!f.cases.includes(j))
    if(i<0)continue
    const [,desc,a,b,good,right,wrong,party]=cases[i]
    for(const [j,text]of [a,b].entries())add('case'+i+j,text,{group:tongue[l]+' hearings',hint:desc},()=>{
      f.cases.push(i)
      if(j===good){
        move(f,party,2)
        f.readings++
        c.xp('lore',2)
        c.give('coin',6)
        c.log(right+' The clerk passes you six coin.')
      }else{
        move(f,party,-1)
        c.log(wrong+' Standing with the '+ward[party]+' falls by one.')
      }
      if(f.cases.length===cases.length){
        c.mark('hear','Sat through all six harbour disputes')
        c.log('You sit alone for a while at the end, enjoying the sound of two people agreeing on the price of a goose.')
      }
    })
  }
}
const editions={
  lists:['Passenger lists','table','A narrow sheet with room in the margin to write whether the passenger was found at the stone or sent up to the town.'],
  hours:['A demand for shorter hours','hand','Five names signed. At the last minute one man comes back and puts his thumb where it was supposed to go.'],
  offering:['The hospital appeal','lamp','A little woodcut of a loaf, cut cleanly down the middle. For want of a lower case letter the word Mercy is very large.'],
  rates:['The freight tariff','keel','Eighteen columns of tightly set figures. A fraction of an inch at the top for the words From Monday.']
}
export function press(c,add){
  const f=c.f
  if(!f.form){
    for(const [k,[name,,desc]]of Object.entries(editions))
      add('form'+k,'Set type · '+name,{group:'Print room',hours:companion(c,'pen')||work(c,'craft')>=3?1:3,hint:desc},()=>{
        f.form=k
        c.log('The last line goes in upside down. You lift the whole page of type and it holds together.')
      })
  }else{
    for(const l of Object.keys(tongue)){
      const [name,seat,desc]=editions[f.form]
      add('print'+l,'Print '+name+' in '+tongue[l],{group:'Print room',cost:{ink:1},hours:2,
        disabled:l!=='orr'&&learned(f,l)<6?'Learn six words to set a translation.':undefined,
        hint:'Raise '+ward[seat]+' standing and rally its voters. A translation reaches another bench.'},()=>{
        move(f,seat,2)
        const auxiliary=l==='osi'?'table':l==='mar'?'keel':null
        if(auxiliary)move(f,auxiliary)
        f.papers[seat]=Math.min(4,(f.papers[seat]||0)+2)
        if(auxiliary)f.papers[auxiliary]=Math.min(4,(f.papers[auxiliary]||0)+1)
        c.give('portPaper',2)
        c.log(desc+' You hang the sheets in the rafters to dry. Keep two copies.')
        f.form=''
        c.xp('craft',2)
        if(!f.editions.includes(l))f.editions.push(l)
        if(f.editions.length===3&&c.mark('edition','Sent the news out in three languages'))c.give('portType')
      })
    }
    add('clear','Break up the type',{group:'Print room',hours:0},()=>{
      f.form=''
      c.log('The little metal sorts go back into their drawers.')
    })
  }
}

