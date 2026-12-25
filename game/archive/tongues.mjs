// Three short languages. Standard order of *meaning* is columns 0,1,2.
// Surface order differs. Store answers as stable triples rather than translated
// strings. Both translation and composition use this little grammar, including
// live exercises drawn from the full vocabulary once the course is complete.
export const school='arEar'
export const speech={
  bank:{
    name:'Bank speech', tutor:'Sal of Stillwater',
    by:'Sal’s book of first words',
    guide:'There are days at Stillwater when the water is so high we have to shout. A person calling from the far shore gives the name of the thing first so you can go on looking for it while you listen to the rest. Then what to do and in which direction. The verb and direction run together.\n\nThe side where the dead live is east even when the meander of the river puts the sun on the other bank. A promise made by somebody alive has to cross the river like anything else. Please don’t tell me I’ve made a mistake in calling it a parcel.',
    order:[0,1,2], join:[' ','-'],
    cols:[
      ['Thing',['mo','bowl'],['hin','letter'],['sa','glove'],['vel','promise']],
      ['Action',['tu','return'],['ve','carry'],['so','leave'],['ki','lend']],
      ['Direction',['en','east'],['al','west'],['in','on the island'],['va','back to the speaker']]
    ],
    pairs:[
      ['023',0,'The woman beside you is setting the old wedding things out on a stone wall.','“I still have the bowl. I asked them to leave it with me for a few days.”'],
      ['112',1,'Ask someone to carry a letter to the island.','“At the height of the water we let the current take it that far. We used to use a little basket held up with duck feathers.”'],
      ['300',0,'A very old man has got both feet in the water. He will say this again and again till someone answers him.','“Yes. When he asks for his word back we can give it him. There’s no obligation upon him to keep a promise after the person it was made to has died. There are those who insist upon it.”']
    ],
    encounters:[
      ['still','211',1,'Tell the little boatman to carry a glove west. His mother on the living side suffers from the cold.',
        'He paddles like a water beetle, hands on the rims. You see him stop and try to get the glove on one of his hands. He will be just old enough to fill out the fingers in another year. An old woman stands up in the reeds to receive him. He holds out the glove with a muddy mark on it. She puts it on and takes the end of the boat.'],
      ['vine','331',0,'At the last wall a woman takes off her hat and asks for something. Hear her out.',
        '“If you can’t leave a promise with me for good, lend it me as far as the west wall.” You go through the last field side by side. On the other side she puts her hat on again. “He told me he would take me all the way to the farm. I’ve walked this far on the strength of it, every year since he died.”'],
      ['green','100',1,'A child has written to her grandfather on the back of one of Beck’s bills. Ask the ferryman to return a letter east.',
        '“They put him down here on Wednesday,” she tells you. “I shouldn’t like him to think that was all we had to say to him.” The ferryman slips the paper between the other letters in the crown of his hat. On the way out you ask how much of the post gets through. “Put it this way,” he says, “sometimes I have to go back two or three times for the answers.”']
    ],
    daily:['Carry the east-bank post','cloth',2,'You read the addresses and do your best with the names of the streets. They have been moving house on the other side.','heart']
  },
  pit:{
    name:'The prop knock', tutor:'Gin Mottle',
    by:'A lesson on the backs of two spoons',
    guide:'There’s a great deal in these old workings has no shape a man can recognise with his eyes shut. We use three sounds. Make the noise of the place first, where you want the men to put their attention. Add the number of sharp strokes for the state of it. Last the long roll to tell us what to do.\n\nI shall write a long roll as a word. Forgive me using what little boys say when they are playing trains. No other system I have worked out is anything like as good. The word for the pit mouth is a high note in the throat just as the first light of day comes in your eyes.',
    order:[2,0,1],join:[' · ',' · '],
    cols:[
      ['State',['I','wet'],['II','on fire'],['III','unsteady'],['IIII','clear']],
      ['Order',['ror','withdraw'],['baa','wait'],['vir','send help'],['tut','come through']],
      ['Place',['du','cage'],['tu','pump'],['ka','roof'],['ei','pit mouth']]
    ],
    pairs:[
      ['202',0,'You hear this over the dinner hour under the timber gallery.','“Something is shifting overhead. Leave the tin plates. If you have time to think of the plates you ought to be thinking about the last boy in the gallery.”'],
      ['021',1,'The pump is wet. Send for help.','“There’s usually a laugh at that. Yes of course the pump is wet. If you hear that on the long pipe it means the pump house has gone under.”'],
      ['310',0,'A message from the man who oils the cable.','“He’s got the cage clear and we’re to wait. He’s very particular about getting all the scores on the sides greased before we get back into it.”']
    ],
    encounters:[
      ['mine','123',1,'The man who was mending the fire at the pit mouth has let a hot coal roll back into the straw. Signal fire at the pit mouth. Get help.',
        'Water comes round the bend first and a running line of people holding up a hose behind it. After the fire is out, a man sings the message back to you with two extra notes. “That one on the end is thank you. First one is for don’t mention it. You can use them either way round.”'],
      ['under','030',0,'The local railway serves a cage hanging over a stretch of still water. Read the signal.',
        'A little cold water round the heels while you cross is a cheap price for a glimpse down here of the stars. The roof of the cave is covered in the tiny lights of beetles coming up through little fissures in the rock. A shoal of fish under the bottom of the cage follows the pattern on the roof.'],
      ['brass','212',1,'Work has started again in the old foundry. The roof is unsteady. Order a wait while they check it.',
        'A few more taps. In the silence that follows the man at the foot of the ladder rubs his thumb on the brick and smells it. “That’s the last of the old mortar. My father mixed it here when he was a lad.” They stop for the day. Two of the younger hands go up the ladder to mark the end of the crack.']
    ],
    daily:['Signal for a shift','ore',4,'You know the voices on the pipe by now. One of the men uses the blunt end of a drill that went down with the first gang.','craft']
  },
  sea:{
    name:'Outer Sound', tutor:'Moss Hart',
    by:'Rules of report for pilots and their employers',
    guide:'At sea you lead with the warrant for what you’re about to say. Have you been there, have you heard about it or did you reason it out from the state of the wind and the water? If your life is in it, you use the fourth form and the man on the jetty will stop unloading till he has seen it for himself.\n\nAfter the warrant comes the change. Last comes the thing that has changed. In our language this runs “I saw the rope break”. In theirs, “Saw breaking rope”. The difference is the interval in which a man can make a jump for it.',
    order:[1,2,0],join:['/',' '],
    cols:[
      ['Subject',['aur','boat'],['lel','light'],['mis','line'],['ir','tide']],
      ['Warrant',['nan','saw'],['du','heard'],['te','infer'],['ke','stake my life']],
      ['Change',['es','returns'],['ol','goes out'],['kir','breaks'],['ah','holds steady']]
    ],
    pairs:[
      ['122',0,'A man at the top of the harbour steps has been studying a patch of glass.','“A broken light, by inference. Yes, he might have noticed the boats tacking away from that bit of the headland.”'],
      ['010',1,'Pass on a report you heard that the boat is returning.','“Do you notice the little lowering of the voice after du? I know a man who fooled half the ships off the western cape by swallowing that word till it was nothing but a throat noise.”'],
      ['233',0,'A woman in the launching gang points to a hemp cable.','“She’ll put her life on it holding. Everybody on the beach can ask her to stand under it. Give me her name before we go home.”']
    ],
    encounters:[
      ['ink','301',1,'The water has drawn back from the end of the pier. Send an eyewitness report of the tide going out.',
        'The head of the pier moves a little and a plank creaks as somebody swings under your feet on a rope. “Just getting this bit in place while she’s out.” Moss comes up again with her hair plastered to her head and one sharp mark on her chin where a limpet has found her.'],
      ['coast','110',0,'At Pear Head a boy on a perch the height of a ladder is sending a report.',
        'You get the distinction right. He has heard the light is back. Nobody in the room has seen it. The captain sends down a boy of her own to look in through the window at the foot of the tower before she will give the order. The two boys are gone so long she has to go herself.'],
      ['jade','222',1,'The loose end of a rope is being carried down the creek. Nobody saw it part. Infer that a line is breaking.',
        'The crew follow the rope back to a stump of rotten wood with the mooring still fast to it. From the deck an old sailor who has been keeping quiet till now produces a coil of new line and lays it on the stump. “You’d have lost your wages if you said you saw it go. Just as well somebody taught you the difference.”']
    ],
    daily:['Interpret for a pilot','coin',10,'You stand on the end of a wet plank with your hands over your eyes and tell the pilot which of the men on shore to believe.','guile']
  }
}
export const course=Object.keys(speech)
const value=(l,n,d,encode)=>speech[l].cols[n][1+Number(d)][encode?0:1]
const render=(l,code,encode)=>{
  const {order,join}=speech[l]
  const result=(encode?order:[0,1,2]).map(n=>code[n]==='-'?'…':value(l,n,code[n],encode))
  return encode?result[0]+join[0]+result[1]+join[1]+result[2]:result.join(' · ')
}
const gloss=(l,n)=>speech[l].cols[n].slice(1).map(([a,b])=>a+' = '+b).join(', ')
const active=f=>f.exercise?.l
const strength=c=>c.rank('lore')+c.trait('focus')
const fluent=(c,l)=>c.done('archive:'+l)
const lecture=(c,l)=>{
  const t=speech[l]
  c.log(t.by+'\n\n'+t.guide+'\n\n'+t.order.map(n=>gloss(l,n)).join('\n\n'))
}
function set(c,l,i,lesson){
  const f=c.f,t=speech[l]
  const data=lesson==='class'?t.pairs[i]:lesson==='live'?t.encounters[i].slice(1):
    [String(c.rand(4))+c.rand(4)+c.rand(4),c.rand(2),'A reader asks you to check a passage on the day’s round.',t.daily[3]]
  f.exercise={l,lesson,i,at:c.at,data,answers:'---',errors:0}
  c.log(t.tutor+' · '+data[2]+'\n\n'+(data[1]?'Write the message.':'Give the sense.')+' '+render(l,data[0],!data[1]))
}
function part(e){
  const a=[...e.answers]
  return (e.data[1]?speech[e.l].order:[0,1,2]).find(i=>a[i]==='-')
}
function apply(c,d){
  const f=c.f,e=f.exercise,n=part(e),[code,write,,line]=e.data
  const {l,lesson,i}=e,t=speech[l],term=value(l,n,d,write)
  if(String(d)!==code[n]){
    e.errors++
    c.log('“'+term+' would give '+value(l,n,d,!write)+'. Listen again.” '+gloss(l,n)+'.')
    return
  }
  const copy=e.answers.split('')
  copy[n]=String(d)
  e.answers=copy.join('')
  if(e.answers!==code){
    c.log(render(l,e.answers,write))
    return
  }
  c.xp(lesson==='live'?'heart':'lore')
  f.exercise=null
  const view=render(l,code,1)+' — '+render(l,code,0)
  c.log(view+'\n\n'+line)
  if(lesson==='class'){
    f.lessons[l]=(f.lessons[l]||0)+1
    if(i===2){
      c.mark('gram'+l,'Read the primer in '+t.name)
      c.log('Go out to hear '+t.name+' spoken in '+t.encounters.map(r=>c.place(r[0]).name).join(', ')+'. Your journal follows this course.')
    }
  }
  if(lesson==='live'){
    f.spoken.push(l+i)
    c.give('coin',3)
    if(t.encounters.every((_,n)=>f.spoken.includes(l+n))){
      c.mark(l,'Qualified as interpreter in '+t.name)
      if(f.course===l)f.course=''
      c.log(t.tutor+' writes out your certificate. You can now take a paid translation in '+t.name+' once a day at any of the three stops. Select the language in the ear room to look for work.')
      if(course.every(lang=>fluent(c,lang))){
        c.mark('translator','Worked in three languages')
        c.give('arLexicon')
        c.log('Three little dictionaries, stitched over a common spine. On the first page of each a different word for home.')
      }
    }
  }
  if(lesson==='day'){
    const [,item,amount,,skill]=t.daily
    f.paid[l]=c.day
    c.give(item,amount)
    c.xp(skill)
    c.log('Your fee is '+amount+' '+c.item(item).name.toLowerCase()+'.')
  }
}
const open=(c,l)=>speech[l].encounters.filter((_,n)=>!c.f.spoken.includes(l+n)).map(r=>c.place(r[0]).name).join(', ')
export function lessonNote(c){
  const f=c.f,l=f.course
  if(f.exercise)return 'Finish the '+speech[active(f)].name+' passage at '+c.place(f.exercise.at).name+'.'
  if(l&&f.lessons[l]===3&&!fluent(c,l))return speech[l].name+' in use at '+open(c,l)+'.'
  if(l&&!fluent(c,l))return 'Learn '+speech[l].name+' in the Ear Room at the West Bank archive.'
  return ''
}
export function lessonScene(c){
  const f=c.f,e=f.exercise
  if(e&&c.at===e.at){
    const n=part(e),[code,write,question]=e.data
    return question+' '+(write?'Write':'Read')+' “'+render(e.l,code,!write)+'”.\n\n'+
      render(e.l,e.answers,write)+' · choose '+speech[e.l].cols[n][0].toLowerCase()+'. '+(strength(c)>=3?gloss(e.l,n)+'.':'See the primer for a key.')
  }
  if(c.at!==school)return
  if(e)return lessonNote(c)
  return course.map(l=>speech[l].name+' · '+(fluent(c,l)?'qualified':(f.lessons[l]||0)+'/3 lessons')).join(' / ')+'. '+(f.course?'Selected · '+speech[f.course].name+'. ':'')+
    'Read a primer. Take three lessons and interpret in three places. Lore plus focus 3 shows vocabulary. At 6 the teacher will give a word on request.'
}
export function languages(c,add){
  const f=c.f,here=c.at===school,e=f.exercise
  if(e&&c.at===e.at){
    const l=e.l,n=part(e),t=speech[l],g=t.name
    for(let d=0;d<4;d++)add('word'+d,value(l,n,d,e.data[1]),{group:g,hours:0},()=>apply(c,d))
    add('primer','Check the primer',{group:g,hours:0},()=>lecture(c,l))
    if(strength(c)>=6||e.errors>=2)add('supply','Ask for this word',{group:g,hours:0},()=>apply(c,e.data[0][n]))
  }
  if(e){
    if(here||c.at===e.at)add('lose','Put the passage aside',{hours:0,hint:'Restart this lesson or visit later.'},()=>{
      f.exercise=null
      c.log('You wrap the slip of paper round the end of a pencil.')
    })
    return
  }
  if(here){
    for(const l of course){
      const t=speech[l]
      add('study'+l,'Read '+t.by,{group:'Primers',hours:0,hint:'Select '+t.name+'. '+t.tutor+'.'},()=>{
        f.course=l
        lecture(c,l)
      })
    }
    if(!f.course)return
    const l=f.course,t=speech[l],i=f.lessons[l]||0
    if(i<3)add('lesson','Take lesson '+(i+1)+' in '+t.name,{hint:'A short message in three parts.'},()=>set(c,l,i,'class'))
    else add('list','List the stops',{hours:0},()=>c.log(open(c,l)||'Paid jobs — '+t.encounters.map(r=>c.place(r[0]).name).join(', ')+'.'))
    add('leave','Close the primer',{hours:0,hint:'Pause tracking and daily jobs. Keep all progress.'},()=>{
      f.course=''
      c.log('The three teachers of the school sit down together to a quiet meal.')
    })
  }
  if(here)return
  for(const l of course){
    if(f.lessons[l]!==3)continue
    const t=speech[l],i=t.encounters.findIndex(([k])=>c.at===k)
    if(i<0)continue
    if(!f.spoken.includes(l+i))add('speak'+l,'Interpret · '+t.name,{group:'Fieldwork',hint:'Use the language here for 3 coin.'},()=>set(c,l,i,'live'))
    else if(f.course===l&&fluent(c,l)&&f.paid[l]!==c.day)add('day'+l,t.daily[0],{group:t.name,hint:t.daily[2]+' '+c.item(t.daily[1]).name.toLowerCase()+'. Once a day.'},()=>set(c,l,i,'day'))
  }
}
