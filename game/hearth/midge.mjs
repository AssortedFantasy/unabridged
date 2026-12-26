// Three cases heard by the dog court. Four witnesses, a single silent accused.
// In each case exactly two bowls contain the scent in question. The evidence
// states the number of those two in an overlapping subset, never their names.
export const midgeInit=()=>({midge:0,pack:'',sniffs:[],bowls:'',bail:'',cases:[],appeal:false})
export const midgeItems={
  hearthCollar:{name:'Bailiff’s collar',desc:'It clicks in your hand like a pair of dice. To a dog, it smells of rank and money.',slot:'charm',tags:'brass leather',traits:{speech:1,guile:1,luck:1}},
  hearthNose:{name:'Tin nose',desc:'A little cup that fits over one eye. The ridges in it are the print of a particular nose.',slot:'head',tags:'metal tool',traits:{sight:2,wild:1}}
}
const dogs=['Landlord','Tansy','Major','Miss Kettle','Feather','Ship']
const profiles=[
  'Midge’s dog. A short fellow with a high opinion of the office.',
  'An old bitch from the gasworks. Knows the time to the minute.',
  'A drover’s collie who lives for the moment when all the sheep are in one place.',
  'The bailiff’s pug. Very small, very well informed.',
  'A white lurcher gone quite pink with embarrassment.',
  'A small coat, in the depths of which you may occasionally see a dog.'
]
const files=[
 ['The missing lead','A whole sheet of lead off the roof of the tollhouse. The bailiff says two dogs bit through the ties. Landlord has been seen with a lead weight in his mouth. Midge would like to call a jury of his peers.','04',
   'Landlord and Feather dig in the nettles. You find a sheet of lead rolled as tight as a cigar. Inside, still breathing, are seven puppies. Midge takes the smallest in her apron. “They roofed a hole.”'],
 ['One bell too many','The town watch have been getting out of bed at every hour of the night. The bell rope bears two sets of tooth marks. Find the two who have learned to tell the time.','13',
   'Tansy rings at the hour the gas goes out. Miss Kettle at the hour her master gets home. You plot them on the board for three nights running. Each time the chief of the watch is putting in for a full night’s pay and working barely an hour.'],
 ['A pair of gloves','One glove in the churchyard, one in the river. Inside each, a small silver coin. Which two dogs have been taking money from the dead?','25',
   'Ship dives, Major gathers. Pretty soon the churchyard is full of gloves. Midge turns one over. On the back is the mark of the old glove makers’ club. “It’s a benefit. Someone was supposed to take these to the widows.”'],
 ['The king’s dogs','Two dogs have been to court. The king would like them back before he invests the new hounds. “It was made perfectly clear to both of them that this was a permanent appointment.”','34',
   'Miss Kettle and Feather have decrees of appointment inside their collars. By some error in copying, they have been made hereditary masters of the hunt. The hounds are looking to them for instructions.'],
 ['The jump','The tracks cross the wall and end in midair. Two of the six are not strictly dogs any more. Nobody wishes to make a fuss but it does complicate the licence.','02',
   'You have thought for a long time there was something wrong with the shadows. Major and Landlord are tethered to each other across the years, each the dog the other used to dream of being. There is no question of a second licence.']
]
const stations=[
  ['Public pump','012','Three sets of nose prints, one so low you have to get down on your back.'],
  ['Gate','134','A constellation of fresh splinters on the post.'],
  ['Old bone','045','The bone has been buried, dug up and buried on top of something else.'],
  ['Canal steps','23','You have to lean out a long way to see the marks on the moss.'],
  ['Empty pram','15','The baby is quite safe. Her mother wishes to know if anyone has seen a small blue sock.'],
  ['Lantern','03','Half a candle. The very lightest smear of grease.']
]
const hits=(a,b)=>[...a].filter(x=>b.includes(x)).length
const name=s=>[...s].map(k=>dogs[k]).join(' + ')
const options=[]
for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)options.push(''+i+j)
const possible=f=>options.filter(pair=>f.sniffs.every(i=>hits(stations[i][1],pair)===hits(stations[i][1],files[f.midge-1][2])))
const clue=(f,i)=>stations[i][0]+' · '+name(stations[i][1])+' · '+hits(stations[i][1],files[f.midge-1][2])+' involved'
export function midgeText(c){
  const f=c.f
  if(!f.midge)return 'The dog has delivered a writ to himself. He is holding it by a corner and shaking it hard from side to side.'
  if(f.appeal)return '“There is still the matter of damages,” says the bailiff. “Seven puppies are hardly legal tender.” Midge lifts one by the scruff and looks him in the eye. “Not this tender, no.”'
  if(f.midge>files.length)return 'The dog court is in recess. Painted on the wall of the kennel is a portrait of every dog that ever gave evidence. Each has a different expression in the same brown eyes.'
  const [title,intro]=files[f.midge-1]
  const allowed=possible(f)
  return title+'\n'+intro+'\n\nAt each stop you learn how many of the dogs there are involved. Put a bowl by each of the two dogs who fit all the clues. '+allowed.length+' possible pairs.'+
    (f.sniffs.length?'\n'+f.sniffs.map(i=>clue(f,i)).join('\n'):'')+
    (f.bowls?'\nChosen · '+name(f.bowls):'')+(f.until>c.hour||c.trait('sight')>=2?'\nYou can distinguish · '+allowed.map(name).join(', '):'')
}
export function midge(c,add){
  const f=c.f
  if(!f.midge)return add('writ','Read the writ',{disabled:f.trust.m<1?'Trust 1':''},()=>{
    f.midge=1;c.log('“Guilty as anything,” says Midge, “but I would like to know of what.”')
  })
  if(f.appeal){
    const bail=(id,label,hint,text,item)=>add(id,label,{hint},()=>{
      f.bail=id;f.appeal=false;c.give(item);c.mark('midge','A jury of the dog’s peers');c.log(text+' You take the '+c.item(item).name+'.')
    })
    bail('kennel','Rehouse the puppies','Take the Tin nose. Sight 2 shows every possible pair.',
      'The smallest of the seven lodges in the breast pocket of the bailiff’s uniform. As soon as she can walk he has a ramp made beside his desk.','hearthNose')
    bail('office','Have them appointed deputies','Take the Bailiff’s collar. The first two searches in each case are free.',
      'The new appointments are announced from the steps. The seven deputies immediately take down the chief of the watch.','hearthCollar')
    return
  }
  if(f.midge>files.length)return
  const [title,,answer,end]=files[f.midge-1]
  stations.forEach(([label,s,text],i)=>{
    if(f.sniffs.includes(i))return
    add('sniff'+i,'Search the '+label.toLowerCase(),{hours:f.bail==='office'&&f.sniffs.length<2?0:1,group:'Follow the scent',hint:name(s)},()=>{
      f.sniffs.push(i);c.log(text+' '+clue(f,i)+'.')
    })
  })
  dogs.forEach((dog,i)=>{
    const on=f.bowls.includes(i)
    if(f.bowls.length===2&&!on)return
    add('bowl'+i,(on?'Remove bowl · ':'Choose ')+dog,{hours:0,group:'At the bench',hint:profiles[i]},()=>{
      f.bowls=on?f.bowls.replace(i,''):f.bowls+i;c.log(profiles[i])
    })
  })
  if(f.bowls.length===2)add('judge','Call '+name(f.bowls),{disabled:f.sniffs.length<2?'Gather at least two clues':'',hint:'A wrong pair will bark you out of court. Keep your evidence.'},()=>{
    if(hits(answer,f.bowls)!==2){
      const mismatch=f.sniffs.find(i=>hits(stations[i][1],f.bowls)!==hits(stations[i][1],answer))
      c.log('A tremendous noise from the gallery. '+(mismatch===undefined?'One or both innocent. Search another stop to narrow it down.':'Your pair contradicts the evidence at the '+stations[mismatch][0].toLowerCase()+'.'))
      f.bowls='';return
    }
    const prize=Math.max(2,8-f.sniffs.length)
    c.log(title+' · '+end+' The court pays you '+prize+' coin.');c.give('coin',prize);c.xp('guile',2)
    f.cases.push(f.sniffs.length);f.sniffs=[];f.bowls='';f.midge++
    if(f.midge===2)f.appeal=true
    if(f.midge>files.length)c.mark('court','All five judgments at the dog court')
  })
}
