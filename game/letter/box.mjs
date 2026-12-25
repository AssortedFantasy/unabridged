import {years} from './lines.mjs'

// The papers at the Desk have already crossed. Nothing written back
// to an earlier tide can rub them out. Leva's new correspondence is separate.
const files=[
  ['The oilskin case',
   'Orla, the woman who gave you the keys, brings an oilskin case from home. Under her hand it gives off a little mouldy smell. “We were thirteen the first year. Our mothers got it up between them. I was to have a friend my own age over the water. My mother had the money and his was dead.”\n\nShe gives you a school portrait. Small boy, smooth hair, shoulders braced, a white braid round the cuff. THEO KEEL, HOLDER OF THE ONE PLACE. At the foot an embossed hoop, an anchor inside it.\n\n“I’d like to send him something. I wrote for thirty-eight years to the care of the school. Their last letter came back. Until the roads came in again I could have told you what he ate for his tea on any given day. I never knew his address.”',
   'From the first island bag, a packet of old rules. ONE PLACE for the free education of a pilot’s son until fourteen, in recognition of services to navigation. The pupil to send one letter a month to the subscriber. Separate badge for each house. Anchor within hoop, harbour school at Whites. Open book, valley school at Mill. Three bars, school ship at Cape.',
   'Which roll shall we send for?',
   ['Cape, the school ship','Whites, harbour school','Mill, valley school'],1,
   'Whites sends a strip of yellow paper, Mr Theo Keel entered and fees remitted. Orla runs a finger along the top. “My mother entered the year too. This one’s been left blank.”'],
  ['The measure',
   '“Here is one he sent up with a parcel.”\n\nDear O. I grew a whole inch this year and am told to stop. Enclose two sorts of wafer, the red has a spice. The little T in the corner is for me, our cook makes it with the point of a knife. Have you still that fierce dog.\n\nThe parcel label shows the second school year. On the back in pencil, chest 24 inches, boot 3, headband 19. OILCLOTH SUIT FOR ONE PLACE.',
   'A surviving bill from the tailor. THEO KEEL. First year, chest 23. Second, 24. Third, 22. Fourth, 26. Fifth, 23. Across the foot of every column the price for annual admission, six pounds, payable to the same master. The ink is fresh and brown where each boy made his mark.\n\nOrla has a photograph from every year. Each boy has his hair brushed just the same, the ear on the right exposed.',
   'Which thing changes least?',
   ['The size of the coat','The boy’s handwriting','The name of the scholarship holder'],2,
   'She puts two of the pictures side by side. One earlobe hangs free and one is fast to the cheek. “The dog lived to a great age. He knew about that dog all his life.”'],
  ['Crossed in the post',
   'Dear Miss. Worked without speech all morning at the foot of the high light. We had to stand with a rope each to keep the ladder from turning. Theo.\n\nMy dear O. Sure enough there you were in the new book. I could pick you out even with a hat. I read all morning to the children in the first room at the mill. Your Theo.\n\n“Both headed Feast of Fins, eleventh year. In the same big school hand. The sea was high. Nobody going by boat.”',
   'There was only the cliff tram that winter. Table from the paper. Cape high light departs 05, 09, 13, 17. Mill school arrives 12, 16, 20, 24. Return rides take just as long. The feeding bell at both schools was noon. Each letter has the mark of the local collector’s bag, sealed before feeding.',
   'Can one boy have done both things?',
   ['There had to be two writers','Yes, on the five o’clock tram','Yes, starting at Mill'],0,
   'A letter back from the caretaker’s widow. “Oh all the boys were called that for their year. Sometimes even after. It was a good coat. You got it in September, along with one copy of the subscriber’s letters to date. You had to give back both in June.”\n\n“Eleven years,” says Orla. “That would be most of the alphabet of boys.”'],
  ['Without a ruler',
   'Orla unrolls a long sheet. The old school hand has begun to slope to the left.\n\nO, I am very sorry about the dog. I know what it will be to come in and find his bowl put up on the high shelf. An old dog gets heavier every year and one day suddenly he goes light. Try to remember the weight of him when you first saw him. I do wish I could have put a hand on that head.\n\n“From the third summer there was always a little note in this hand as well. Sometimes I would put the rest away without opening it. At nineteen years the school closed for a bad fever. These kept coming.”',
   'The letters with the leftward slope all have one edge thick with paste. A few have lines of type in reverse, as if pressed against a page that was still damp. Under a glass the first half of a word can be made out on six. SPELL. Orla has an old account of the school trades. Whites bindery, spelling books. Netloft yard, ruled log books. Cape press, almanacs.',
   'Where did the scraps come from?',
   ['The lantern press at Cape','The bindery at Whites','The Sayers’ yard at Netloft'],1,
   '“If I sent a packet to the bindery, do you suppose it might get there?” You turn another scrap over and find a whole row of names in pencil. Someone has been practising a signature on the back of the letter.'],
  ['A fair copy',
   'The signature is T. Keel. The first T goes through the line. So do all the other tall letters. Orla puts the page aside. “Somebody was practising. I believe the holes in the paper would tell you more than the ink.”\n\nThe left margin has groups of little awl holes. Under the magnifying lens, every group consists of a pair close together, a single and a second pair. On the back of the card, an apprentice’s promise to return tools to the master. Initials eaten by damp.',
   'Whites sends the trade book, written up to the twenty-eighth year. Each apprentice bought the use of a particular sewing frame.\n\nLem White. 2 2 1. Taught to sew, April of the first year.\nLeva Corr. 2 1 2. Taught to sew, June of the first year.\nDolly Mark. 1 2 1. Taught to sew, May of the tenth year.\n\n“Is there a way to ask without letting on to the whole street?”',
   'Who should get a private enquiry?',
   ['Lem White','Dolly Mark','Leva Corr'],2,
   'You put the enquiry between two damaged boards and mark it for the binder’s own hands. Orla adds a small drawing of a dog in the bottom corner. “It was her dog too all those years.”'],
  ['At the edge of the desk',
   'The packet for the last year has a sheet of blue paper wrapped round it.\n\nI know your drawing O. You told me once how his front legs went on either side of a pot when he had the licking of it. I used to walk from one end of this island to another for a look at the new letters every month. I have done you a very great wrong. My name is Leva. I am fifty-one.\n\nThe boys and the teachers knew me for the person who took a copy for the book, and sometimes when the child was very young I had to help. I got to writing on my own when there was nothing to copy. In the end they had me take over the whole correspondence. They said if you grew up fond of us we might have that six pounds in for ever.',
   'Orla reads it twice, once with her spectacles and once without. There is a second page.\n\nThe name comes from a brass plate on a pilot boat. It was brought up from the bottom when they did the new wharf. Nobody here knew who his people might have been. There was no boy of that name in the book before they put up the Place. The boys got a year in the school, out of the money, also boots and a coat as you must have known. I’ll give you the lists if you wish. I have nothing further that’s mine to give except my own letters.\n\nOrla leaves you the file to catalogue while she walks along the pier.',
   'What belongs on the outside of the case?',
   ['The letters of a school and of Leva Corr','The forgery of a pilot’s son','The death of Theo Keel, scholar'],0,
   'The last bit of paper is the size of a tram ticket.\n\nPlease tell me if your mother lived a long time after she sent the last parcel. Please tell me too whether she had someone to sit with her. I didn’t know when to stop turning the letter over for news.']
]

const replies=[
  ['Send Orla’s drawing with a question','Orla draws in a hand scratching the dog behind the ear. Under it she writes, “We sat up with her in turns for six days. Did you ever have anyone to sit with you?”',
   'An answer by the same carrier. “My brother, a long time ago when I was sick with the fever. If I come I will bring the parcel you sent, for you never did believe me about the way it was addressed.” Orla asks to be allowed the late boat.'],
  ['Send a request for the lists only','Orla puts two sheets of wrapping paper round her letter. “Thank you for being plain with me. I should like the names if you can get them. Anything further must wait.”',
   'Here are the lists and no other enclosure. Leva addresses them in a big school hand. The next week a parcel goes back to Whites. Orla tells you she has sent up the books the boys ought to have had when they were there.'],
  ['Return the old letters at Orla’s request','“I know what to do with the rest.” Orla makes you weigh each packet, for the boys’ letters go to the school and all the notes go to Whites. “Will you ask her to send mine back too?”',
   'A single parcel addressed in a shaky hand. Orla weighs it in her lap before opening it, and reads her way forward from thirteen years old to the present day. She keeps coming up to tell you something she had forgotten, a picnic, the price of butter, a man who had asked to marry her.']
]
export function deliverSecret(c,b) {
  const f=c.f
  f.sent=b.pick
  c.mark('answer','Carried Orla’s last letter across the Banks')
  c.log(replies[b.pick][2])
}

export function boxScene(f){
  if(f.page==='packet') {
    const [title,one,two]=files[f.file]
    return 'Year '+years[f.file]+' · '+title+'\n\n'+one+'\n\n'+two
  }
  if(f.page==='case')return 'The Keel file · '+f.found+' of six packets understood. Each answering tide brings another piece of the school archive. Orla’s old papers have already crossed the water. Nothing you write to the Banks can change those sheets.'
}

export function boxActions(c,add,show) {
  const f=c.f
  if(f.page==='packet') {
    const [, , , question,options,ok,result]=files[f.file]
    if(f.file<f.found)add('findings','Read your conclusion',{hours:0,group:'Orla’s papers'},()=>c.log(result))
    else options.forEach((option,i)=>add('guess'+i,option,{hours:0,group:question},()=>{
      if(i!==ok) {
        c.log(['Check the badge on the cuff against the house list.','Look at the chest measurements year by year, then read the heading of each column.','Seven hours between schools. Both letters were collected before noon.','SPELL in reverse. Look for a trade that binds those books.','Read each pair of holes as two. Count from the left.','Keep the boys’ school letters and the private correspondence in view together.'][f.file])
        return
      }
      f.found++
      f.cash+=3
      c.xp('lore',2)
      if(f.found===6)c.mark('theo','Found the writer behind the One Place')
      show('case',result+'\n\nThree stamps for the search.')
    }))
    add('case','Close this packet',{group:'Orla’s papers',hours:0},()=>show('case','You tie the packet up loosely.'))
  }
  if(f.page!=='case')return
  for(let i=0;i<=Math.min(f.era,f.found);i++) {
    add('packet'+i,'Year '+years[i]+' · '+files[i][0],{group:'Orla’s papers',hours:0,hint:i<f.found?'Read again.':'Examine the evidence.'},()=>{
      f.file=i
      show('packet','Orla clears a place on the table.')
    })
  }
  if(f.found<6)return
  if(f.sent<0) {
    if(f.bags.some(b=>b.kind==='secret'))return
    replies.forEach(([label,text],pick)=>add('send'+pick,label,{group:'Orla has written three replies. Which to post?',hours:1,hint:'One reply only. Carry it to Whites in the next dispatch.'},()=>{
      f.bags.push({key:'orla',kind:'secret',a:0,b:6,w:1,title:'Orla to Leva',pick})
      show('sort',text)
    }))
    return
  }
  add('kept','Read the exchange again',{hours:0,group:'Orla’s papers'},()=>c.log(replies[f.sent].slice(1).join('\n\n')))
  if(!f.estate)for(const k of ['grant','boys','open']) {
    const [label,hint,result]={
      grant:['Turn the endowment into six open bursaries','Add a permanent runner.','The first six signatures under the new rules are of varying heights. Two go straight across the page in a confident rush. One has been carefully pencilled in for someone else to trace. Orla dries them with a little sand and hangs the rules up in the school.'],
      boys:['Pay the old scholars for their letters','Double the stamps for introductions still to make. Collect 2 stamps for each pair already linked.','The first payments that come back are from three men who died on the same ship. Orla puts them into separate envelopes for their sons. The fourth comes back with a letter on the outside. The man feels at fifty he has been handsomely paid for an account of his dinner.'],
      open:['Publish the accounts and keep the notes private','Every road into Whites gains a space.','For the first time the press at Whites stands working through the night. The accounts run in the paper under the names of those responsible. The only picture they print is a brass plate, cleaned of weed, from the wreck of a pilot boat.']
    }[k]
    add(k,label,{group:'Settle the education fund',hint:'Permanent. '+hint,hours:2},()=>{
      f.estate=k
      if(k==='grant')f.runners++
      if(k==='boys')f.cash+=f.pairs.length*2
      if(k==='open')for(const i of [5,6,14,15])if(!f.harbor.includes(i))f.harbor.push(i)
      c.mark('fund','Settled the accounts of the harbour school')
      c.give('letterSeal')
      c.xp('heart',3)
      c.log(result+'\n\nOrla gives you the seal from the school case. Show it at Twelve Towers to draw on the school stationery account.')
    })
  }
  if(f.estate&&!f.orlaEnd) {
    add('bench',['Meet the late boat','Sort the names with Orla','Sit on the breakwater with Orla'][f.sent],{group:'Orla',hours:2},()=>{
      f.orlaEnd=true
      c.mark('bench',['Met the last boat at the end of the pier','Counted the children of the One Place','Sat with Orla until the tide came in'][f.sent])
      c.log([
        'It is a long way out to the end of the pier for two women who have done such a great deal of sitting. Orla takes your elbow. The first person off is a big girl of twelve with a hatbox. Behind her a woman feeling with her foot for the last step.\n\nThey go up to one another. “You’ve had your hair cut,” says Orla. “Years ago,” says Leva.\n\nThey are both crying a little. You lead them along the boards to where the wind falls off and leave them on the bench with the hatbox between them.',
        'There are thirty-seven full names and one small cross. They fit into a single page of the rent book. Orla writes the name of her mother at the head of the page. Then she turns over and writes the name of the woman who could not have been his mother.\n\n“Do you suppose she’d take it amiss if I asked her once a year for news?” You lend Orla a pencil. After some thought she puts her own name on the first line beneath Leva’s.',
        '“I came down here when I was a little girl to put my first one in. It started My dear Theo and that was all I could think of for a long time. She’s had a bit of a job keeping pace with me since then, poor girl.”\n\nAt her feet in the wet sand there is quite a lot of room to write. She puts the date and your name and a careful description of the colour of the sea. You sit together until the tide comes in.'
      ][f.sent])
    })
  }
}
