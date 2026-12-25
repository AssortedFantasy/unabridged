// A Short Hundred. Independent of toll licences, driver petitions and the
// insurance desk. Witnesses travel by the same actual orders as the business.
import {centre,name,date,total,weatherText} from './land.mjs'
import {post,wallet} from './clock.mjs'
import {influence,fingers,study,tools,ally,grudge} from '../heist/ledger.mjs'

export const inquiry=()=>({stage:0,sign:'',seen:[],lost:[],order:'',from:'',last:'',bad:0,
  loaded:-1,proof:false,bond:'',aid:false,run:'',refuse:false,seized:false,heard:false})
const q=c=>c.f.story
const people=[
 {
   place:'woods',label:'The carter’s widow',item:'Elm slats',
   ask:'“Someone bought the timber for the second floor of a cart and sent for a coffin the same afternoon. We sell that size for a full-grown person. The carpenter was paid for a small one.”',
   soft:'You stop her when she starts to take down measurements again. On the back of the cutting sheet is a tracing of the extra floor. There is just enough room for a man underneath it.',
   rough:'You tell her what the insurer will pay for the book. At the mention of her husband’s name she hands over a sheet of paper. On the far side of the door a child starts taking the rest of the book to pieces.',
   cue:'Two stacks of heavy green boards lie under a piece of tarpaulin. The widow has kept them wet so the shallow cuts will show.'
 },{
   place:'mine',label:'A man on the weighbridge',item:'False weights',
   ask:'“At the mine a hundredweight’s a hundred and twelve pounds. In town the small weights only go to a hundred. A clerk can keep the difference for himself if he knows how to stand in both places.”',
   soft:'You and the weigher rebuild the last load one sack at a time, all nine of them. Nine times twelve missing pounds. The weigher puts his son on the scales and asks you to add the weight of a coat and a pair of wet boots.',
   rough:'You strike the iron weights together hard enough to bring the superintendent out. The weigher tells you what you want in two quick sentences, neither of them in his own language.',
   cue:'The young man keeps tea on the boil because his hands shake after a shift. He uses a twenty-pound weight as a doorstop.'
 },{
   place:'ink',label:'A reader of notices',item:'Second notice',
   ask:'“He put his own death in the paper, then paid for the correction the very next morning. There was an offer of a reward on the same page. I’ve kept it in my gloves.”',
   soft:'She lets you sit at her desk to read. The notice is for a hundred and eight pounds of lost property. The correction removes the words ALIVE AND ABLE TO ANSWER TO HIS NAME.',
   rough:'You make a quick offer for the gloves. Her fingers come out raw at the tips. She puts her hands together in her lap so you won’t see what the work is doing to her.',
   cue:'At her window a woman reads birth notices aloud to people who have brought a piece of paper and a copper penny.'
 },{
   place:'court',label:'The keeper of the night gate',item:'Night token',
   ask:'“My relief never turned up. If you want to know what was said between midnight and three, mind you don’t ask the officer who tells you he was in charge.”',
   soft:'The keeper has kept his gate tokens in a jar under his pillow. Two notches mean a living passenger. This one has been filed down to one. You turn it against a lamp and see how much of the rim is missing.',
   rough:'When you threaten his pension he goes back into the lodge and you hear a woman shouting. “They’ve already been twice.” It takes him a long time to find the jar.',
   cue:'He has one eye trained on the steps where his pension is due to arrive and one on the cart road where he last saw a man of the right description.'
 }
]
const reactions={
 siege:'You remember the litter parties coming back with one man more than they had carried out. A body with its eyes open could pass as a sack of meal if it lay very still.',
 chart:'Draw the journey on two sheets with one laid over the other. The place the insurance clerk has marked as the scene of the accident is a good half mile from the road.',
 mill:'The brass has been rubbed on the flat with a strip of boiled hide. Someone took the word COPY off the face.',
 cell:'The handwriting makes your teeth hurt. When a clerk wants a second document to seem older than the first he puts a little water in the ink. You have done it.',
 field:'You know what a man weighs in the third week after the grain runs out. A hundred and eight pounds. It comes to you before you count the sacks.',
 court:'A woman paid you once to remember every guest who left a wedding before the couple sat down. The one without a place card was the one she was looking for.'
}
const responses={
 ford:'You give the woman a place to sit where she can see the river and the way through it, both at once.',
 hand:'You get her to describe the shape of the bruise on the dead man’s back. A regular crosshatch. The bottom of a cart.',
 join:'No coach on the river road has two floors. Someone has put one in since the last inspection.',
 folio:'Your eye stops on two dates in the wrong hand. No one who had written the first could have written the second in that light.',
 oath:'You tell her which hand to raise and what to do if anyone asks her to swear to something she only heard from you.',
 salt:'An excise man will tap the upper plank. You know the one who checks underneath as well.',
 ward:'You put the woman where the light is behind her and keep the door at your back.',
 clock:'The booking was stamped with a stopped clock. You can tell from the little pool of ink under the face of the wheel.'
}
export const mission=c=>{
 const s=q(c)
 if(s.stage===0)return total(c.f)>=1?'A woman with half a brass tally is waiting in the claims room.':'Complete a carrier leg to hear a private complaint.'
 if(s.stage===1)return 'Interview two witnesses at their local carrier desks. '+people.map((p,i)=>s.seen.includes(i)?p.item+' ✓':centre(c,p.place)).join(' · ')+'.'
 if(s.stage===2)return 'Choose how to bring a witness out of hiding.'
 if(s.stage===3){
   if(s.loaded>=0)return 'Witness on board '+name(c.f.fleet[s.loaded])+'. Wait for delivery.'
   return 'Authorise '+(s.order==='post'?'a post leg':'a common load')+' from '+centre(c,s.from)+' to '+centre(c,'free')+'. '+(s.order==='post'?'Hire an escort on the draft.':'Fit a false floor to the vehicle.')+' The qualifying leg must load after you accept.'
 }
 if(s.stage===4)return 'Take Ruth’s evidence to the claims room. Decide whether the firm is liable.'
 if(s.stage===5)return 'Settle the remaining half of the tally.'
 return 'The passengers’ account is closed. There is a letter at the claims desk.'
}
const lead=(c,i)=>[
  tools(c)>=3||c.job==='join'||c.done('flora:carriers'),
  study(c)>=4||c.job==='barter'||c.done('bar:won6'),
  influence(c)>=4||c.job==='folio'||c.done('press:publisher'),
  fingers(c)>=4||c.job==='ward'||c.done('wanted:deputy')||ally(c,1)
][i]
export function trialText(c){
 const s=q(c)
 const x=people.findIndex(p=>p.place===c.f.site)
 return [
   mission(c),s.stage?('Testimony · '+s.seen.length+' · Coerced '+s.lost.length+' · '+(s.sign==='file'?'Recorded by name':'Kept in confidence')):'',
   s.stage===1&&x>=0?people[x].cue+' '+people[x].ask:'',
   s.stage===2?'The missing man has sent a letter in his wife’s handwriting. She will come out to testify if you can get her to Lorn. No ticket in the company name.':'',
   s.stage===4?'Ruth’s address in Lorn is in your pocket. Men in the gallery want to know whether she rode with your authority. A true admission could cost you your firm.':'',
   s.stage===5?'The surviving docket is signed by the same hand as your licence to operate. Its author is waiting to see you alone.':'',
   s.last
 ].filter(Boolean).join('\n\n')
}
export function witnessOn(c,v,l,h){
 const s=q(c)
 if(s.stage!==3||s.loaded>=0||l.from!==s.from||l.to!=='free'||s.order!==l.mode)return
 if(s.order==='post'?!l.secure:!v.pieces.tuck)return
 if(!v.load.units)return
 s.loaded=v.id
 post(c.f,'A woman in a short brown coat boarded at '+centre(c,l.from)+'.',h)
}
export function witnessOff(c,v,h){
 const f=c.f,s=q(c)
 if(s.loaded!==v.id)return
 s.loaded=-1
 if(v.load.bad&&!v.load.order.secure&&!f.signal){
    s.bad++
    s.last='The line was searched and Ruth turned back. Hire an escort as well as fitting a false floor, or try again.'
    c.log(s.last)
    return
 }
 s.stage=4
 s.last='“I bought the space myself,” Ruth says. “I lay down under that load and I listened to the driver trying to decide how much he could get for my husband.”'
 c.log('Ruth has arrived in Lorn with a rent book and a brown bottle of sleeping drops. The man whose death you have been investigating was neither the first person hidden in the wagon nor the last one left in it.')
 c.mark('witness','Brought Ruth Wyer before the freight court')
}
export function trial(c,add){
 const f=c.f,s=q(c),group='A short hundred'
 if(!s.stage){
   add('case','Receive the widow’s claim',{group,hours:1,disabled:total(f)?undefined:'Send out a vehicle first.'},()=>{
     s.stage=1;s.sign='quiet'
     c.give('fleetHalf')
     s.last='A brass waybill cut through the middle. A woman named Dina has come forty miles for the insurance on a husband whose name doesn’t appear on the list of passengers. “They say he was freight. I’d like to know which sort.”'
     c.log(s.last)
     if(reactions[c.past]){
       s.proof=true
       c.log(reactions[c.past])
     }
     if(responses[c.job])c.log(responses[c.job])
   })
   return
 }
 if(s.stage===1){
   const i=people.findIndex(p=>p.place===f.site)
   if(i>=0&&!s.seen.includes(i)){
     const a=people[i]
     const hear=hard=>{
       s.seen.push(i)
       if(hard){s.lost.push(i);f.revolt+=2}
       s.last=a[hard?'rough':'soft']
       c.log(a.ask+' '+s.last)
       c.xp(hard?'guile':'heart',2)
     }
     add('hear','Sit with '+a.label.toLowerCase(),{group,hours:lead(c,i)?1:6,hint:'Earn testimony without exposing the witness. Local knowledge and the right trade save time.'},()=>hear(false))
     add('force','Demand the document now',{group,hours:0,hint:'Coerce the witness. Gain evidence at once. +2 opposition and a weaker case in court.'},()=>hear(true))
   }
   if(s.sign==='quiet')add('petition','Take names for a common action',{group,hours:2,hint:'Go on public record. Gain two goodwill and another argument in court. The company learns who spoke.'},()=>{
     s.sign='file';f.friends+=2
     c.log('By midday there are three separate queues to sign. A boy with a notebook walks up and down the lines asking for the names of the men who have gone home.')
   })
   if(s.called)add('return','Resume the hearing',{group,hours:0},()=>{s.stage=4;c.log('Ruth comes back to the stand.')})
   else if(s.seen.length>=2)add('read','Open the second letter',{group},()=>{
     s.stage=2
     s.last='“The man in the death notice is not my husband,” says the writer. “He is in my house just the same. He has brought a woman to look after him. Her name is Dina.”'
     c.log('The hand on the envelope is Ruth Wyer’s. She used to earn her living sizing up sleeping berths. '+s.last)
   })
   return
 }
 if(s.stage===2){
   const arrange=(mode,from)=>{
     s.stage=3;s.from=from;s.order=mode
     s.last=mode==='post'?'The two riders must be there at loading, in plain clothes, with no orders to leave their places.':'Use the lower boards for the lady. There is room above for ordinary goods. Put a blanket between her face and the wood.'
     c.log(s.last)
   }
   add('public','Book a guarded seat from Orr Ferry',{group,hint:'Any post vehicle. Set Hire an escort on the draft.'},()=>arrange('post','quay'))
   add('covered','Offer a hiding place from the Cantons',{group,hint:'Common freight from the Red Cantons. Requires a fitted false floor. Risk of interception.'},()=>arrange('common','vine'))
   return
 }
 if(s.stage===3){
   if(s.loaded<0)add('change','Change the arrangement',{group},()=>{
     s.stage=2
     c.log('You arrange a new meeting on a different day.')
   })
   return
 }
 if(s.stage===4){
   const strong=s.seen.length-s.lost.length+Number(s.proof)+Number(s.sign==='file')+Number(c.done('bar:law3')||c.job==='oath'||c.done('bar:seal'))
   const judgment=(label,txt)=>{
     s.bond=label;s.stage=5;s.last=txt
     c.log(txt+' The clerk wants a word about your licence. He knows someone who will pay for your half of the brass.')
   }
   add('liability','Admit liability for the driver',{group,hint:'Pay 18 company coin to the claimants. Open the company’s books. +8 goodwill.',disabled:f.cash<18?'Need 18 company coin.':undefined},()=>{
     wallet(f,-18)
     f.friends+=8
     c.mark('liable','Paid the wives of the unlisted passengers')
     judgment('paid','“His wife is waiting.” The usher goes out and comes back with two women. One is Dina. One is Ruth. The money goes on the table between them and the younger one divides it into three piles. A third woman comes out of the public seats.')
   })
   add('indict','Ask for an inquiry into the Mutual',{group,hint:'Make a case with three points. One for each willing witness, a public petition, prior experience, and legal backing.',disabled:strong<3?'Have '+strong+'/3. Hear more witnesses or build a case with the Three Kings.':undefined},()=>{
     f.friends+=4
     c.mark('inquiry','Proved the short-hundred fraud')
     judgment('inquiry','The company paid once for each man alive and twice for each man dead. The night bookings were in the names of men who had never missed a family meal. Ruth had pretended to marry three of them to trace the payments. “The last one was a real wedding,” she says. “He thought so, anyway.”')
   })
   add('blame','Lay the blame on the woman',{group,hint:'Take 24 company coin from the directors. +6 opposition. Ruth loses her place.'},()=>{
     wallet(f,24);f.revolt+=6
     c.mark('blame','Made the widow pay')
     judgment('blame','“I did pay to go in the box,” says Ruth. “I also paid them to let me out.” They have her over the rail and down the steps before she can say what it cost her.')
   })
   if(s.seen.length<4)add('reopen','Call for more testimony',{group,hours:0},()=>{
      s.stage=1;s.proof=true;s.called=true
      c.log('The bench holds the matter over for a second hearing. Ruth is standing surety for herself this time.')
   })
   return
 }
 if(s.stage===5){
   const seal=(id,line)=>{
     s.stage=6;s.run=id;s.last=line
     c.mark(id,{courier:'Established the open passenger register',pool:'Endowed the night hostel',shadow:'Bought the invisible bench'}[id])
     c.log(line)
     c.xp('guile',2)
   }
   add('expose','Join the two halves in open court',{group,hint:'Guard every line. All civilian crossings get 4 points less risk. Forgo a private payment.'},()=>{
      f.convoy=true
      seal('courier','Your piece goes in with a little click. A clerk takes it round the room. By the end the door of the gallery hangs open and the stairs are full of people asking for copies of the booking sheet.')
   })
   add('sponsor','Keep the names at a night hostel',{group,hint:'Pay 10 company coin. +3 goodwill. Each occupied post brings another passenger contribution.',disabled:f.cash<10?'Need 10 company coin.':undefined},()=>{
     wallet(f,-10);f.publicPost=true;f.friends+=3
     seal('pool','A cook makes tea in a pot used for boiling sheets. The women on the committee have a new rule. A traveller need give a name only to the next person in line, in case of accident.')
   })
   if(f.sly||fingers(c)>=4||c.job==='salt'||c.done('wanted:runner'))add('night','Buy the clerk’s unlisted seats',{group,hint:'Keep the list private. Take 26 company coin. Excise risk falls 3 points.'},()=>{
     wallet(f,26);f.coverup=true
     seal('shadow','There is a little brass rail below the counter. You slide one of the pieces along it, and a lower drawer opens to the familiar smell of a room with too many people in it. A hand comes out for the fare.')
   })
   return
 }
 if(!s.heard)add('letter','Open Dina’s answer',{group},()=>{
   s.heard=true
   c.log(s.bond==='blame'?'“She has let me know which prison she is in. She asks if the comb can be sent. Not the good one. The black one.”':s.run==='shadow'?'“I sat up all night and counted eight pennies move beneath the counter. You don’t even give them water. Have you ever spent an hour with one cheek on the bottom of a cart?”':'“I shall go back to my old name soon. There will be three people to help me carry the furniture when I do. Please tell Edna to call if she comes this way.”')
   c.give('fleetBell')
 })
}
