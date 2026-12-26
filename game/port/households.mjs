import {here,friend,bond,move,social,work,stable,understands,west,addOnce,food,site} from './town.mjs'
import {onsite,cast,settleHere,companion,spot} from './faces.mjs'
import {book} from './passage.mjs'

// Six independent families intersect the dock register. Their actual arrival,
// rather than the booking, is what opens the second half of each story.
const inQueue=(f,k)=>f.ready.includes(k)||f.landed.includes(k)
const east=c=>!west(here(c))
const both=f=>f.exams.osi===3&&f.exams.mar===3
const official=c=>c.past==='cell'||['oath','folio','barter'].includes(c.job)||c.f.permit||c.done('sail:inquest')
function task(add,title){
  return (key,label,hint,fn,options={})=>add(key,label,{group:title,hint,...options},fn)
}
function family(c,add){
  const f=c.f,k=here(c),act=task(add,'A button in the seam')
  if(k==='Gate'&&!f.button)act('button','Look for a girl at stone 103','An address on the quay.',()=>{
    f.button=true
    c.log('A woman with a red thread round her wrist has spent the morning on her knees at the edge of the quay. “It was here, where we were to stand.” She tells you a name. At a little distance you can hear her try it again and again in a lower voice. Ia Len, a seamstress. Her daughter was to come over on the Swan.')
    if(c.past==='court'){
      c.log('You know the sound. The last few words in the old wedding antiphon are the names of all the children of the house. She has been singing it without the tune. You supply the missing notes. She tells you the words for child and here.')
      for(const n of [3,11])addOnce(f.words.osi,n)
      bond(f,'ia',2)
    }
  })
  if(f.button&&!f.sleeve&&onsite(c,'ia')){
    act('sleeve','Ask Ia to show you the landing slip','Speak Osi, bring a reader, or spend longer with a needle and paper.',()=>{
      f.sleeve=true
      bond(f,'ia',2)
      c.log((understands(f,'osi')?'She says the paper was pinned to the girl’s good sleeve. ':'Between the two of you a coat takes shape on the back of a dock ticket, then a smaller coat and a map of the Strait. ')+
        '“I put a bit of blue glass in the seam so we could tell the coat apart. They’ve only sent the coat.” The outer seam has been opened and stitched up again. Find the passenger list on the Writing Steps.')
    },{hours:understands(f,'osi')?1:3})
  }
  if(k==='Stairs'&&f.sleeve&&!f.list){
    act('list','Find the little coat on the manifest','Find where the child got off.',()=>{
      f.list=true
      c.log('A boy runs his finger down the list of persons and you go over the bundles. Nia Len, one coat, one small box, one token. All four marks have been entered in the column for freight. A clerk at the foot of the page has written in Mard, Number of passengers carried, none.')
      if(official(c)){
        f.duplicate=true
        c.log('You know the folded margin trick. A second fair copy is still attached to the page by a little line of paste. You take it, with the seal intact. No need to send back for the bond clerk’s copy.')
      }
      c.log('The return docket names the Courtyard of Palms in Dar Light. Somebody on the other side has refused the child’s passage.')
    })
  }
  if(f.list&&!f.found&&k==='Palm'){
    act('palm','Follow the blue glass down to the old city','A family record in the shade of the palms.',()=>{
      f.found=true
      bond(f,'aunt')
      c.log('The girl has cut a hole in the base of a little tin cup. There is a piece of blue glass tied over it. She holds it up so you can see what the moon would look like if there were water on it. Her aunt Ren paid the captain to bring the girl’s things across, but not the child.')
      c.log('“You need either a house that is yours or a person to sign for you. Ia’s name is only a line in a book to these men. I was frightened of what they might put on the next one.” Ask them both, separately.')
    })
  }
  if(f.found&&!f.promise&&onsite(c,'nia'))act('child','Offer to take a message to Ia','The girl has something to say about where she wants to live.',()=>{
    f.promise=true
    bond(f,'nia',2)
    c.log('She takes a piece of charcoal from inside the leg of her stocking. “Draw all the windows on the lane. That’s how many people I’ll need to say good morning to. If there’s too many, my mother can come back here.” Under the little row of windows she draws two chairs close together.')
  })
  if(f.found&&!f.aunt&&onsite(c,'aunt'))act('ren','Ask Ren about the landing law','Learn the two ways to bring the family together.',()=>{
    f.aunt=true
    bond(f,'aunt',2)
    c.log('The ferryman offers to show you the bit of coast where he buries passengers who arrived without a little paper which says one household will keep them. Ren takes his arm and puts it back on his oar. “Nia can go if there is a place for her. I can keep two here, if Ia likes. Let them choose.”')
  })
  if(f.promise&&f.aunt&&!f.destination){
    if(!east(c)){
      const safe=stable(c)||f.mission||f.laws.open||c.past==='field'&&friend(f,'aunt')>=2
      act('east','Arrange a place for Nia on the east bank','Commit to bringing the girl to Weighwater. Reserve her berth at Dar Light.',()=>{
        f.destination='east'
        book(f,'nia')
        if(c.past==='field'){
          f.letters.push('nia')
          c.log('You tell Ren exactly how much grain it takes to see a household through the week after a bad harvest. “Only a person who’s counted it out would know.” She pays the fare herself.')
        }
        c.log('Nia thinks it over. There are only five windows where you live and she has enough good mornings for six. Ren makes her another coat, this one lined in bright blue.')
      },{disabled:!safe?'Secure housing, open the hospital bed, pass the passage law or earn Ren’s trust after a lost harvest.':undefined})
    }else if(onsite(c,'ia')){
      act('west','Show Ia the picture of the chairs','Commit to taking Ia back to Dar Light.',()=>{
        f.destination='west'
        book(f,'ia')
        c.log('“Do you remember the hill the house is on? In summer you can sit there till the grey light comes. There are things here I haven’t finished. That will always be true.” She borrows a broom from the works to sweep her room out properly.')
      })
    }
  }
  if(f.destination&&!f.sewn&&((f.moves.nia&&k==='House')||(f.moves.ia&&k==='Hearth'))){
    act('chairs','Put two chairs in the window','Find out what they make of the new house.',()=>{
      f.sewn=true
      c.mark('chairs','Brought Ia and Nia to one table')
      c.give('portGlass')
      c.xp('heart',3)
      const next=f.moves.nia?'ad':'fara'
      const paid=f.landed.includes(next)||f.letters.includes(next)
      if(f.moves.nia){
        move(f,'table',3)
        c.log('The girl has a part in the little printing school. Across the yard Ia takes in work, in the old style with the crosses round the collar. Every few minutes you hear one chair scrape and a voice saying “Just look at this.”')
      }else{
        f.tank=9
        move(f,'lamp',3)
        c.log('Ren has stopped carrying the water pole herself. Nia goes on one end and on the other, when the hill is steep, her mother. The water tank is full to the lip.')
      }
      if(paid){
        bond(f,next,2)
        c.log('“'+cast[next].name+' has a ticket already,” says the clerk. “What about boots then?” says Nia. “It’s a long walk on the other side.” The parcel goes out in both your names.')
      }else{
        f.letters.push(next)
        c.log(f.moves.nia?'At her first pay Nia puts by a passage for Ad East, a boy from the works.':'The women put their water money together. Fara Tor will have her passage when she wants it.')
      }
      c.log('Nia gives you a little round piece of glass in the case of an old watch.')
    })
  }
}
function tor(c,add){
  const f=c.f,k=here(c),act=task(add,'The houses of salt')
  if(k==='Field'&&!f.tor)act('ditch','Lift the door off the old cottage','The Tor family wants to know what remains after a high tide.',()=>{
    f.tor=true
    c.log('You have to lift a considerable way before the pile of white grit under the door starts to slide. A square of tiles remains intact, with two glazed bowls exactly where the last meal was eaten. Fara rented the house to her brother Oro for a bushel of peas a year.')
    if(c.past==='field'){
      f.tank=9
      f.pans[0].s=1
      bond(f,'oro',2)
      c.log('You recognise the half-moon of black mould at the back of the door. There is fresh water underneath. By night you have flushed the north field and filled the tank.')
    }else if(c.job==='join'||c.past==='mill'){
      c.give('wood',3)
      c.log('You save three sound lengths of timber by sawing the rotten part away from the tenons.')
    }
  })
  if(f.tor&&k==='Field'&&f.garden&&!f.torAnswer){
    const fresh=f.garden==='open'
    act('farm','Help the family make plans','The new outlet determines whether either of them can afford to stay.',()=>{
      f.torAnswer=true
      book(f,'fara')
      if(!fresh)book(f,'oro')
      c.log(fresh?'The onions are up. Oro will stay on the land. Fara wants to sell the pottery instead of the pieces, and puts her name down for a place in the eastern market.':'They have put the price of the new fence on the back of the paper and taken it out of the value of the land. Fara and Oro each have enough for the journey to the harbour, and nothing more. You agree to help both get across.')
    })
  }
  if(f.moves.fara&&!f.kiln&&k==='Market'){
    act('pots','Clear a space beside the kiln','Provide a selling place. Oro can obtain a seed grant if he has also arrived.',()=>{
      f.kiln=true
      c.give('portTile')
      c.mark('pots','Opened a pottery stall on Vetch Market')
      bond(f,'fara',3)
      c.log('Fara’s first bowl buckles in the heat. The second and third and fourth too. She sends the first good one to the hospital with her mark across the bottom. “People here will see that when they get to the end of the soup.”')
    },{cost:{wood:1,ore:1},hours:3})
  }
  if(f.kiln&&f.moves.oro&&!f.eastfield&&k==='Works')act('allot','Find Oro a strip above the pits','A little eastern garden. The dyers will keep him in water.',()=>{
    f.eastfield=true
    c.log('“A witness, then.” He asks you to hold the bag while he makes the first line in the earth. There is a little place where the ground throws water back up in his face. He laughs at how sweet the water is.')
    c.give('portGrain',6)
    move(f,'hand',3)
  },{cost:{portGrain:1}})
}
export function households(c,add){
  family(c,add)
  tor(c,add)
  const f=c.f,k=here(c),act=task(add,'A different shore')
  if(k==='Banker'&&!f.alias&&!f.notice)act('notice','Read the death notice under the scales','A dead man is still drawing pay. Find him on the western shore.',()=>{
    f.notice=true
    c.log('Between the scales and the wall a strip of paper has turned pink with salt. Benna Clay, dead of fever. The same name is on the wage sheet for this week. A woman with a sack over her head points you to '+site(spot(f,'ben',c.hour))+'.')
  },{hours:0})
  if(onsite(c,'ben')&&!f.alias&&!f.moves.ben){
    act('alias','Check the name on Benna’s ticket','Compare a traveller and a death notice.',()=>{
      f.alias=true
      bond(f,'ben',2)
      c.log('There is a cut in the corner of his passage token where the clerk has punched out a death. Somebody of his name is buried in the sand beyond the steps. The post has stopped coming. Benna would like to set matters right without being obliged to stand at the foot of a judge’s chair.')
      c.log('“Ask at the Salt Exchange above Forty Stairs. They keep a book of deserters under the samples.”')
      if(c.past==='siege'){
        f.dogtag=true
        c.log('You have seen the cut before. A military discharge, one punch for a deserter, two for a man dead in service. The second mark is a pit of rust. Benna’s double walked away.')
      }
    })
  }
  if(f.alias&&k==='Banker'&&!f.matched){
    const staff=f.shifts.Banker===c.day,free=staff||f.dogtag||official(c)
    act('match','Check the list of deserters',free?'Your credentials give you access.':'Five coin, or grade salt here and check the book the same day.',()=>{
      f.matched=true
      if(staff)c.log('You put the tray of samples back on its shelf. They have used a page from the day book to line the drawer.')
      c.log('The name belongs to a man who has been working at the steelyard under his own father’s name. A little pencilled line joins the two. “Of course we know. We adjust the pay to take account of it.”')
    },{cost:free?{}:{coin:5}})
  }
  if(f.matched&&onsite(c,'ben')&&!f.aliasEnd){
    act('homeboy','Get the wrong stamp struck off','Benna will go home. The second man needs another name.',()=>{
      f.aliasEnd='east'
      book(f,'ben')
      c.log('The clerk agrees to scratch out one little mark with the point of a bodkin. That night Benna sits on the step with his legs shaking. Every time he moves the coins in his pocket rattle.')
    })
    act('twonames','Send a private letter to Lord Clay','Benna stays in Tarsa, legally dead. '+(f.publication==='public'?'Both names have already been printed.':'Leave the second man on the payroll.'),()=>{
      f.aliasEnd='west'
      c.give('portGlass')
      move(f,'hand',2)
      bond(f,'ben',3)
      f.reply=c.hour+264
      c.log('He leaves the signature off and draws instead a row of little wooden horses, each with one foot raised. If his father replies on the next ship he should hear in eleven days.')
    },{cost:{ink:1}})
  }
  if(f.moves.ben&&k==='Hill'&&!f.explain)
    act('horse','Follow Benna to his father’s door','Ask the customs farmer what else has happened to the register.',()=>{
      f.explain=true
      f.duplicate=true
      bond(f,'lorn',3)
      c.mark('son','Returned the man buried in another’s name')
      c.log('Without looking up from the work in his hand Lord Clay says, “You can put your coat there.” Only when the coat has been hung up does he get up from his desk. When he comes back in he puts a second copy of the landing list in your pocket.')
    })
  if(k==='Cliff'&&!inQueue(f,'ray')&&friend(f,'ray')>=3)act('ray','Ask Ray to see the river bend again','Bring Ray home as a passenger.',()=>{
    book(f,'ray')
    c.log('He would like to be the last one up the gangplank. There is a place in the shade he wants to stand in until the very last minute.')
  })
  if(f.moves.ray&&!f.dog&&k==='Gate')act('dog','Walk the road back to the river','See what has become of Ray’s people.',()=>{
    f.dog=true
    c.give('portLead')
    c.log('At the yard where he left the dog an old woman raises her head. “I can’t bring him back.” She shows you the trees under which he used to lie. Later, at the door, she holds out the worn lead. Ray takes it and gives it to you to keep until he asks for it.')
  })
  if(k==='Bank'&&friend(f,'ad')>=2&&!inQueue(f,'ad'))act('young','Find Ad a place in Dar','He wants to learn a trade from Tavish.',()=>{
    book(f,'ad')
    c.log('Ad asks three times how much the packet captain will charge to carry an eel. You settle the matter by promising him a pair of new hooks on the other side.')
  })
  if(k==='Cliff'&&f.moves.ad&&!f.training)act('hooks','Buy Ad his apprenticeship','Supply the promised tools.',()=>{
    f.training=true
    bond(f,'east',3)
    c.mark('boy','Placed Ad at the shipyard across the Strait')
    c.give('portCompass')
    c.log('The boy is working on a seat three inches high when you come in. The seat, he says, is for putting under the man who sits on the floor to caulk the seam.')
  },{cost:{iron:1}})
  if(k==='Light'&&(friend(f,'set')>=3||f.letters.includes('set'))&&!inQueue(f,'set'))act('set','Take Set Burn back to Weighwater','The grain captain wants a last walk on the Orr.',()=>{
    book(f,'set')
    c.log('“I shall go as a passenger.” He takes you out on the mole to look at the boat. He knows every one of its faults, having been responsible for at least half of them.')
  })
}

