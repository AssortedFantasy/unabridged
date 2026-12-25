// :wake names the split self Det. Shared story paths :twin, :trade,
// :writ. Kit and the old key remain the player's property throughout.
// :road, :house or :clinic record Det's eventual occupation.
import {cash} from './body.mjs'
import {hand,lore,tact} from '../brew/matter.mjs'
export const wardState=()=>({
  talk:0,promise:'',trust:0,refs:[],work:{},tried:false,mode:'',appeal:false,
  proof:0,share:false,house:'',paid:0,followed:false
})
export const papers={
  formName:{name:'Second entry',tags:'paper deed',slot:'charm',traits:{heart:1,speech:2},desc:'Two names beside the same house on the roll. An ordinary household, says the clerk.'},
  formRight:{name:'Work book',tags:'book paper',slot:'tool',traits:{craft:1,focus:1,haul:2},desc:'Entries from two hands. If the handwriting were less alike people might believe there were two of you.'},
  formOrder:{name:'Order against the sale of bodies',tags:'deed paper',slot:'back',traits:{lore:1,guile:1,speech:2},desc:'In red wax the little broken thumb of the judge. Nobody may buy what the bath leaves behind.'}
}
const locals=[
  ['inn','Take breakfast at the same table','Two spoons appear, one at each side of the trench in the wood where you stuck your knife the night before the knight died. Det circles the mark with a thumbnail.','“You were sat here when I came on duty,” the girl says. “And you were still here at noon. I remember, because I asked you to put your feet on the rung for the broom.” She signs two receipts and blows the ink dry.','bread'],
  ['quay','Take the ferry scales','Passengers step on the scale one at a time. Their names go in a little book along with their weight. Det takes off both shoes and you see the outlines of your own feet in the damp bottom of the boat.','“I can’t put the pair of you down as one,” the weighman says. “All that will do is send us to the bottom.” He tears off a sheet and gives it to Det.','rope'],
  ['market','Divide the purchases','The milliner is trying to sell Det a hideous hat lined with red and black crape. It might almost be a family memorial. You catch Det looking very carefully at an ordinary blue cap on the shelf above.','Different receipts, different tastes. Det settles on the blue one. “It’s an excellent colour on both of you,” says the milliner, whose brother is a lawyer. “May I give you a piece of paper with that on?”','cloth']
]
const touch=[
  'A blossom comes out on your wrist. Det cups a hand round it as if to keep it warm.',
  'You send just one beetle into the other palm. It walks to the end of the little finger and stands up.',
  'You let the door fall almost shut. A line of red light goes out across the two beds and joins them.',
  'A drop of water at the end of Det’s nose. You draw a little circle on the pillow in what remains of you.',
  'In one of the pupils you can see the whole figure of the person you were. From the other looks out a very small nurse in a wet dress.',
  'Det runs a nail along a seam in your wrist. There is a little fossil there, curled up like a sleeper in a cold bed.'
]
const answers=[
  ['kin','Say you want a family','“Will I have to call you anything? There was somebody in the kitchen just now who said we ought to have been drowned together.” You tell Det to call you what feels right. “I’ll have a think,” says Det.'],
  ['apart','Say you need a life of your own','“Oh, so do I,” says Det, with such relief that it hurts a little. “I’d like to be introduced. I’d like someone to have to tell you things about me.”'],
  ['unsure','Ask what happened while you were gone','“I was still in the room when they lifted you out. Everyone was looking at you. I was terribly frightened. I thought if I could just get their attention they’d put us back together.” Det pulls the blanket up. “Well. I got their attention.”']
]
const train=[
  ['heart','oven shift','bake','Brackenford Green','At midday the two of you look at the rolls and know which ones you made, without having to break a single one.'],
  ['craft','spinning','spin','Brackenford Green','You are winding the thread in opposite directions. Det has quite forgotten about being right-handed.'],
  ['wild','fishery','fish','Orr Ferry','On the steps Det has persuaded a little boy to take a fish home in his pocket. The tail flaps out of a hole.'],
  ['wild','woodcutting','wood','Hartwood','Det stands in the gap between two trees and watches how the one leans into the other in the wind. “Does it ever go the other way?”'],
  ['craft','ore sorting','ore','Copper Delve','Det keeps a little heap of the stones the others won’t accept. At the end of the shift there’s enough nickel in a bad stone to put a silver face on a nail.'],
  ['lore','research','brew:fire','Marriage Still','When the vapour clears there are two sets of figures in the book, in the same hand but one somewhat larger. Det turns the brass catch of the pen three times.' ]
]
const marks=r=>Object.keys(r.work).length
function kin(c){
  return 'When you take your hands away, the clerk has put two red dots on the roll beside the same little house. “Is that everyone?” she asks. Det says it will do for now. '+(c.done('core:home')?'In the public gallery the little knight starts to clap. Her mother hushes her.':'A woman in the public gallery is crying quietly into a shopping bag.')
}
const orders=[
  ['twin','Enter one household','Keep the same family name. Receive a charm of Heart and Speech.','formName',kin],
  ['trade','Form a partnership','Register both names as tradespeople. Receive a tool of Craft and Focus.','formRight',()=>'You are told to enter two trades. Det writes, in the second space, “Anything the first cannot do.” The clerk objects. The judge objects to the objection and the words stand.'],
  ['writ','Throw out the bill of sale','Make the ruling general for all the Changed. Receive a writ of Lore, Guile and Speech.','formOrder',()=>'The judge orders a long bench brought out. Every bill of sale written against the body of a Changed person is to be put on it. “How long is the bench?” somebody asks. This is the first time anybody in the court has laughed. It goes on for some minutes.']
]
const whereabouts=[
  ['road','See the country together','Work an ordinary job together once daily for extra produce.','“We’ll tell the man at the inn he’s got to put up another hook. You know the way he is about the hooks.” Det rubs an oily thumb into the heel of a shoe. “Are we going soon?”'],
  ['house','Take the empty room over the inn','Collect a share of the housekeeping daily at the Fox and Firkin.','It takes most of the morning to wipe the dust off the boards and get the smell of dead mice out. At the very last minute before the carpenter goes, Det has a second key cut for you.'],
  ['clinic','Keep the bell in the long ward','Pick up alchemical supplies daily in the long ward.','Det ties one end of a rope to the frame of the big bell and the other end to a toe. “You can want a person here in the night. Doesn’t matter how kind they’ve been to you during the day.”']
]
export function shift(c,a,p){
  const r=c.f.det
  if(!r.talk||r.mode&&r.house!=='road')return
  const job=train.find(x=>x[2]===a.id)
  if(!job)return
  if(r.house==='road'){
    if(r.paid===c.day)return
    const item={bake:'bread',spin:'cloth',wood:'wood',fish:'fish',ore:'ore','brew:fire':'brewDross'}[a.id]
    r.paid=c.day
    c.log('While you finish up, Det puts the extra aside. '+cash(c,{[item]:2,coin:2})+'.')
  }else if(r.promise&&!r.work[job[2]]){
    r.work[job[2]]=true;r.trust++;c.log(job[4]+' A witness signs for a shift at '+job[1]+'. '+marks(r)+' different trades.')
  }
}
export function lead(c){
  const r=c.f.det
  if(!r.promise)return 'Check the occupied bed in the long ward.'
  if(!r.mode)return 'Det · '+r.refs.length+'/3 receipts (inn, market, ferry), '+marks(r)+' shared trades. Ask for a hearing at the Last Court. The long ward keeps a list of shifts.'
  if(!r.house)return 'Take the ruling to Det in the long ward.'
  return r.house==='road'?'Det shares your first ordinary shift each day.':r.house==='house'?'Call on Det at the inn.':'Det keeps supplies in the long ward.'
}
export function wardScene(c){
  const f=c.f,r=f.det
  if(f.kind<0)return 'One of the beds has a board over it with your name written up in chalk. It has another pillow under the sheet.'
  if(!r.talk)return 'The wash house is quiet. From behind a curtain someone is calling the nurse in the voice you heard in your head for years.'
  return lead(c)+(r.mode?'':'\n\nTrust '+r.trust+' · legal proof '+r.proof+'/2. '+(r.refs.length?'Receipts from '+r.refs.map(i=>c.place(locals[i][0]).name).join(', ')+'.':'Ask for signed receipts.'))
}
function courtroom(c,add,r){
  if(!r.tried)add('hearing','Ask for two seats',{group:'The roll of births',hours:1},()=>{
    r.tried=true
    c.log('A clerk has put out a chair for you and a low stool for anything you might be bringing as evidence. Det sits on the stool.\n\nA little white-haired man at a high desk reads from a contract. “In respect of one set of cast-offs, the receiver has agreed on the sum of two shillings, to be advanced to the hospital.”\n\n“It sounds like such a small sum,” says Det. The man at the desk looks up.')
  })
  else {
    if(!r.proof)add('contract','Trace the receiver’s seal',{group:'The roll of births',hours:lore(c)>=5?0:2,cost:lore(c)>=5?{}:{ink:1},hint:'First point of proof. Lore + Sight + Assay 5 reads it without ink.'},()=>{
      r.proof=1;c.xp('lore')
      c.log('A little pair of shears and the name of a firm called Wrought. Until three years ago they did all their business in the manufacture of woollen shrouds. There are cuts in the top page where something has been carefully separated from it.')
    })
    if(r.proof===1)for(const [k,label,free,cost,line]of [
      ['rubbing','Make a rubbing of the missing sheet',hand(c)>=5,{cloth:1,ink:1},'On the back, where the paper was resting on a blotter, are impressed the words “in good working order, able to stand and understand instructions.” Beside the words, the name of each new arrival.'],
      ['box','Call the woman with the shopping bag',tact(c)>=6||r.trust>=4,{coin:6},'She was a seamstress there and made the labels. The little strips sewn into the back of each shroud bore the size and the age of the wearer and something she was told was the name of the town. “It was where we were sending them to work.”']
    ])add(k,label,{group:'The roll of births',hours:2,cost:free?{}:cost,hint:'Finish the proof. '+(k==='box'?'Trust 4 or Heart + Speech 6 spares the fare.':'Craft + Focus + Assay 5 spares supplies.')},()=>{
      r.proof=2;c.log(line+' The judge bends her head. You can see a small scar at her hairline the shape of a bath plug.')
    })
    const qualified=[r.refs.length>=2||r.refs.length&&tact(c)>=5,marks(r)>=2||marks(r)&&hand(c)>=5,r.proof===2]
    const reasons=['Two receipts, or one with Heart + Speech 5.','Two shared trades, or one with Craft + Focus + Assay 5.','Trace the seal, then call a witness or make a rubbing.']
    for(const [i,[key,title,hint,id,line]]of orders.entries())add('verdict'+key,title,{group:'Ask for judgment',hint:'Permanent. '+hint,disabled:qualified[i]?'':reasons[i]},()=>{
      r.mode=key;c.mark(key,'Two places on the roll · '+title);c.give(id);c.xp('heart',3)
      if(r.promise===(i===0?'kin':i===1?'apart':'unsure'))r.trust++
      c.log(line(c)+'\n\nYou receive '+c.item(id).name+'. Outside, Det stands in the road blinking. “I’d like to see that room once more before I decide.” Return together to the long ward.')
    })
  }
}
export function ward(c,add){
  const f=c.f,r=f.det
  if(f.kind<0){
    if(c.at==='formWard'&&!r.followed)add('file','Read the bed card',{hours:0},()=>{
      r.followed=true;c.log('Height, weight, two spaces for a thumbprint. On the bottom of the card is a little set of printed instructions. “Do not let the patient see the bed being made up. Take the old things away at once. If the old things object to being taken away, ring the bell.”')
    })
    return
  }
  if(!r.talk&&c.at==='formWard')add('wake','Draw the curtain',{hint:'Speak to the other patient. No changes to your body.'},()=>{
    r.talk=1;c.mark('wake','Found another patient in your bed')
    c.log('The face on the pillow is yours. Your lids are swollen, your lips raw. There is a little bell on a table just out of reach. You put the cord in the hand lying open on the sheet.\n\n“Det,” says the patient. “She said it stood for detached and then she went off to find the doctor. I’m not waiting for him. If he comes in here I shall get up and walk right past him.”\n\n'+touch[f.kind])
  })
  if(!r.talk)return
  if(!r.promise){
    if(c.at==='formWard')for(const [id,label,line]of answers)add('say'+id,label,{hours:0},()=>{
      r.promise=id;r.trust=1
      c.log(line+'\n\nMarta comes back with a bundle of clothes. “They’ve filed a claim on anything left in the bath. I’d go to the Last Court if I were you two. Pick up a couple of receipts on your way. Or do a shift together, let the works see how many hands they’re paying.”')
    })
    return
  }
  if(!r.mode){
    if(c.at==='formWard')add('shifts','Read the shift board',{hours:0},()=>{
      c.log('Work together at two of the following trades for partnership. One is enough at Craft + Focus + Assay 5.\n\n'+train.map(([,title,k,at])=>(r.work[k]?'Signed · ':'')+title+' at '+at).join('\n')+'\n\nFor family status take receipts at any two of the inn, Cloth Market and Orr Ferry. One is enough with Heart + Speech 5. Or investigate the bill of sale right at the Last Court.')
    })
    for(const [i,[at,title,line,reply,k]]of locals.entries())if(c.at===at&&!r.refs.includes(i))add('receipt'+i,title,{group:'Det',cost:{[k]:1},hint:'A receipt towards family status.'},()=>{
      r.refs.push(i);r.trust++;c.xp('heart',2)
      c.log(line+'\n\n'+reply+' '+r.refs.length+' signed receipt(s).')
    })
    if(c.at==='court')courtroom(c,add,r)
    return
  }
  if(!r.house&&c.at==='formWard')for(const [id,title,hint,line]of whereabouts)add('live'+id,title,{group:'Where to live',hint:'Permanent. '+hint+(id==='road'?' Requires mutual trust.':''),disabled:id==='road'&&r.trust<3?'Share a memory together first.':''},()=>{
    r.house=id;c.mark(id,'Det chose a home · '+title);c.log(line+'\n\nMarta takes down the board and wipes off the two names. On the clean surface she starts to write another name. Det goes over to the bed and puts the bell within easy reach.')
  })
  if(!r.house&&r.trust<3&&c.at==='formWard')add('memory','Tell Det about the brass key',{hours:1,hint:'Find a memory neither of you has forgotten.'},()=>{
    r.trust=3
    c.log('You take a little lump of bread and press into it with your thumb, the way the key pressed into your palm on the first morning. Det puts a thumb into the hollow. “I remember the hound under the bench,” Det says. “He had a black foot on my shoe.”\n\nIt was a white foot. You are almost certain.')
  })
  if(r.paid!==c.day&&((r.house==='house'&&c.at==='inn')||(r.house==='clinic'&&c.at==='formWard')))add('callDet','Call on Det',{hint:'Collect today’s share. Better with mutual trust.'},()=>{
    r.paid=c.day
    c.log((r.house==='house'?'Two pairs of muddy boots under the bed in spite of everything said about wiping your feet. Det has put up a little shelf for your things.':'Det has taken all the prices off the blackboard and written the price of a ride home instead. On the sill something is rooting in a glass of water.')+' '+cash(c,r.house==='house'?{bread:3,cloth:2,coin:r.trust*2}:{brewDross:3,brewOil:1,formLife:r.trust>=4?1:0})+'.')
  })
}
