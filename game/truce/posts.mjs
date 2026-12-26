// At a shared stop only a single doorway is visible, after ratification.
// Physical access to central Rye Gate only follows a real Basin visit.
import {town,flag,ring,choose,paragraphs,dot,list,camp} from './dominions.mjs'
import {countries,sites,atSite,claims,mapReport,mothers,careers,districts} from './mothers.mjs'
import {postScene,postActions,schoolScene,schoolDesk} from './foal.mjs'

export const office='truceOffice'
const yards=[
  'On the grass the skins have been put down first, then the floors. A rider on a black cob is going from room to room trying the doors.',
  'Each vine has its own little bow of black horsehair. The first batch of wine was sent down by mistake before anyone remembered to press the grapes.',
  'The red birds come down as far as the eaves. An awning of coarse mane hangs between every house and its own shadow.',
  'They have raised the lanterns far above the tide. The boats clean the sills twice a day, coming and going on the swell.',
  'Wheels under the kitchen and a tow rope fast to the bedroom wall. In this country a new town has to be able to leave in the morning.'
]
export const postPlace={name:'The remount office',links:[],desc:c=>yards[c.f.portAt]||'A bare desk waiting for its first letter.'}
const work=[
  ['Beat out two billets',{ore:1},{iron:2},'Noy judges the heat of the bar by the colour it throws on the wall.'],
  ['Plait a pair of bridles',{cloth:1},{rope:2},'Pella plaits three cords, cuts out the middle and lets the other two find their own length.'],
  ['Raise a deck for the school',{wood:1},{coin:6},'Ado cuts a hole through the middle of the dais. It is for the teacher to come up at the beginning of a difficult lesson.'],
  ['Recover bridge timber',{rope:1},{wood:3,coin:2},'Three spans come down together. Gray Geese offers you the choice of a new name or a portion of the wood.'],
  ['Dive for a pearl',{oil:1},{gem:1},'Gant hauls up the bell, slowly, slowly. Inside is a single oyster with the look of someone who has been up all night.'],
  ['Take a casting from the bell',{ink:1},{coin:7},'There is a hairline crack down the bell with a whole hymn in it. The last word has been changed several times.']
]
const complaints=[
  ['Noy has left a handful of oats on every new doorstep. “It is a beautiful stable you have built for us. Where shall we keep the people?”','Give the families the first lofts','It takes a week to get the smell of linseed out of the bedsheets. Noy has the first good night’s sleep she can remember.'],
  ['Pella shows you her wedding dress. A month’s work hangs on the hem. “Your surveyors have allotted us a whole street with no stretch long enough to warp a loom.”','Pull down the old customs house','A single strand runs the whole length of the street. When anyone wants to cross it she dips it for them.'],
  ['Ado has written out the names of the apprentices turned away by the new guild. They fill a sail.','Open the yard to apprentices','The first shipwright in at the gate is a woman in her sixties who has been caulking boats all her life.'],
  ['Gray Geese holds out a box of coins. “The new toll. A quarter each day to go from our beds to work and back.”','Exempt the foot traffic','She hands the money back in the order it came in. To your surprise half of it goes to one very busy boy.'],
  ['Gant drops a finger into an empty bucket. “You thought you were bringing a guild of pearl divers. My first duty was always to the pumps.”','Sink a well with the divers','You hear a hammer ringing far down in the dark. When it stops the whole street fills their pails.'],
  ['Red Hen rings the little bell the church has provided. You can just hear it. “With that I am to call a town meeting should there be a vote. Such as the one we lost.”','Put the great bell in public hands','They ring it once before they know what the motion is going to be. The vote on the noise is close.']
]
const jobs=(c,i)=>{
  const [,cost,gain]=work[i]
  const things=b=>Object.entries(b).map(([id,n])=>n+' '+c.item(id).name.toLowerCase()).join(', ')
  return things(cost)+' → '+things(gain)+'. Once per day.'
}
function districtStatus(f,i){
  if(f.greeted.includes(i))return 'open'
  if(f.hits[i]&&!f.packed.includes(i))return 'rebuild'
  if(!f.agreed.includes(i)&&!f.released.includes(i))return 'petition'
  if(claims(f,i).length)return 'consulate'
  return 'ready'
}
const location=(f,j)=>sites[j]+' · '+atSite(f,j).map(i=>town[i]+' '+districtStatus(f,i)).join(' / ')
export function officeScene(c){
  const f=c.f
  if(f.training&&f.roost===f.portAt)return postScene(c)
  const waiting=atSite(f,f.portAt).filter(i=>districtStatus(f,i)==='petition')
  return paragraphs([
    location(f,f.portAt),waiting.map(i=>complaints[i][0]).join('\n\n'),
    f.training?'The first post is waiting at '+sites[f.roost]+'.':
    f.greeted.length<6?f.greeted.length+'/6 towns open. Orders issued in the conference are binding here.':
    f.kin?'Ivet has chalked the first timetable on the wall.':'All six towns are open. Meet Ivet at the White Picket.'
  ])
}
export function arrival(c,j){
  const f=c.f
  f.portAt=j
  if(!f.visits.includes(j))f.visits.push(j)
  c.move(office);c.log('You reach the post at '+sites[j]+'. '+yards[j])
}
function district(c,add,i){
  const f=c.f,a=choose(add,town[i]+' · '+careers[i]),s=districtStatus(f,i)
  if(s==='open'){
    const [label,cost,gain,line]=work[i]
    a('trade'+i,label,jobs(c,i),()=>{
      f.exports[i]=c.day
      for(const [id,n] of Object.entries(gain))c.give(id,n)
      c.log(line)
    },f.exports[i]===c.day?'Return tomorrow.':'',2,cost)
  }else if(s==='rebuild'){
    const wording=f.hits[i]===2?'Rehouse the scattered families':'Raise the guardhouse roof'
    const fix=()=>{
      f.packed.push(i)
      c.log('The old street goes up house by house with all its little mistakes intact. On the corner the new gutter runs down the wall exactly where the old one used to leak.')
    }
    a('repair'+i,wording,'Work with '+mothers[i]+'. Craft 3 or the Walking Borough’s six sworn houses save time.',fix,'',c.rank('craft')>=3||c.done('frontier:houses')?2:4*f.hits[i])
    a('supply'+i,'Send materials to '+town[i],'Have the households manage their own works.',fix,'',1,f.hits[i]===2?{wood:1}:{cloth:1})
  }else if(s==='petition'){
    a('appease'+i,complaints[i][1],'Hear the dissenting petition. The town will accept the new site.',()=>{
      f.released.push(i);c.log(complaints[i][2]);c.xp('heart')
    },'',3)
  }else{
    const office=claims(f,i).map(k=>k===3?'Ivet':flag[k])
    a('open'+i,s==='consulate'?'House the consuls of '+list(office):'Open the doors of '+town[i],jobs(c,i),()=>{
      f.greeted.push(i)
      c.log((s==='consulate'?'Each envoy drives a nail in the lintel and hangs a hat on it. ':'')+mothers[i]+' shakes your hand and declares the '+careers[i]+' open for business.'+(f.greeted.length===6?' A boy rides up on a sweaty pony. The mare is down and Ivet wants you at the White Picket.':''))
      if(f.greeted.length===6)c.mark('posts','Opened the six new homes of the mare')
    },'',1+office.length)
  }
}
export function officeActions(c,add){
  const f=c.f,j=f.portAt
  const road=choose(add,'Post roads')
  road('outside','Go out to '+sites[j],'Leave the office. The first post waits here if parked.',()=>{
    c.move(countries[j]);c.log('You go through the alley among the loose boxes.')
  })
  road('home','Ride back to the White Picket','The office remains open.',()=>{
    c.move(camp);c.log('A white fence comes into sight through the grass.')
  },'',2)
  if(f.training&&f.roost===j)return postActions(c,add,arrival)
  for(const i of atSite(f,j))district(c,add,i)
  if(f.kin)for(const k of districts(f))if(k!==j)road('post'+k,'Catch the post to '+sites[k],location(f,k),()=>arrival(c,k),'',1)
}
export function stop(c,add){
  const f=c.f,j=countries.indexOf(c.at)
  if(j<0||!f.slate.includes(j))return
  add('office','Enter the remount office',{group:'The Treaty of the Bay Mare',hours:0,hint:location(f,j)},()=>arrival(c,j))
}
export function hubScene(c){
  const f=c.f
  return paragraphs([districts(f).map(j=>location(f,j)).join('\n'),
    f.greeted.length<6?'Find the remount offices at their destinations. The first journey to each is on foot. Open all six towns for Ivet.':schoolScene(c)])
}
export function hub(c,add){
  const f=c.f,a=choose(add,'Post roads')
  if(f.greeted.length===6)schoolDesk(c,add,arrival)
  for(const j of districts(f))a('ride'+j,'Ride to '+sites[j],location(f,j),()=>arrival(c,j),
    f.visits.includes(j)?'':'First find the remount office at '+sites[j]+'.',2)
}
