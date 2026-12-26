// A second use for the coach after cards come home. Pairs of passengers
// survive on a paper pass in sundayGuests. Seaside reads the two indices
// to put them in the crowd. No introductions or old replies are overwritten.
import {ports,people,towns} from './lines.mjs'
import {pairs,known,side} from './pairs.mjs'
const replies=[
  'Sal makes a hole in the middle of Don’s paper so they can watch the sea and read at the same time. Neither gets much reading done.',
  'On the back of the coach Leva carves the day’s route in a thin stick. Sal turns it over. “That’s the keel of my boat,” he says.',
  'Mere has brought a loaf with a little flag on the crust. They float it in the stream, wait until they’re quite sure of it, then eat it between two willows.',
  'Han is the first man Sal has ever seen take a bow after falling down a ladder. He offers the loan of a much taller one at home.',
  'Sal has a rough place on his thumb from years of planing. Neri shows him a plant with a little rough thumb just like it. He wears it in his buttonhole the rest of the way.',
  'They put a thin page over Don’s watch glass and print a picture of a bird the light has been making there every morning, quite by itself.',
  'They get in together, say absolutely nothing for two hours and fall asleep sitting up. Two night workers on a day out. Orla tucks the curtain round them.',
  'By the time the two get back the coach is full of small birds. “It’s the one that sounds like a cork coming out,” Don explains. “I told him to leave it be.”',
  'Don and Neri get off at every bend to inspect a different kind of grass. The driver has taken to making a little detour where the bank flowers thickest.',
  'A finger of shortbread leaves a golden trail between the leaves of Leva’s book. Mere follows it to a very good recipe for pastry.',
  'Leva has printed the bill for the next show on the lining of Han’s coat. Whenever he waves at a passer-by the whole company comes into view.',
  'Neri marks every place they’ve been on the inside of an old envelope. Leva takes it apart and folds it into a tiny square house with a town at each window.',
  'They recite the names of all the men they’ve ever known who have sent food back. It takes most of the journey. Several of them turn out to be the same man.',
  'Mere is convinced that a raisin buried in a warm loaf is still alive. Neri takes three samples away in the interests of science.',
  'The snail is making its debut in the Christmas show. Han can’t decide in which act to send it on. “Start now,” says Neri.'
]
const abilities=[
  'Pull the coach to Shore for one bell.',
  'Meet a second guest on any quarter.',
  'Copy a road straight to Whites for one bell.',
  'Add three bells to the outing.',
  'Call the coach back to Rook for one bell.',
  'Add three bells to the outing.'
]
const pairOf=(a,b)=>pairs.findIndex(p=>p[0]===Math.min(a,b)&&p[1]===Math.max(a,b))
const needs=(f,b)=>f.sundayPics[b]===1?0:2
const single=f=>f.sundaySeats[0]
const linked=(f,i)=>f.pairs.includes(i)
const duet=(a,b)=>people[a]+' and '+people[b]
const home=(f,v)=>!v.at||f.sundayLinks.includes(v.at)
const complete=(f,a,b)=>f.sundayGuests.some(([u,w])=>pairOf(u,w)===pairOf(a,b))
const partners=(f,a)=>f.sentSunday.filter(b=>b!==a&&!complete(f,a,b))
export function travelNote(f){
  if(!f.sundaySeats.length){
    if(f.sentSunday.length<2)return ''
    const waiting=f.sentSunday.filter(a=>partners(f,a).length)
    if(!waiting.length)return f.sentSunday.length===6?'All fifteen pairs have had their outing.':'Every pair on the list has ridden. Post a picture to another household to invite more passengers.'
    return 'Pick up '+waiting.map(a=>people[a]+' at '+ports[towns[a]]).join(' · ')+'. Collect the second on the listed quarter.'
  }
  if(f.sundaySeats.length===2)return duet(...f.sundaySeats)+' aboard. Finish at Desk or one of Orla’s dinner stops.'
  const a=single(f)
  return people[a]+' aboard. Collect '+partners(f,a).map(b=>people[b]+' at '+ports[towns[b]]+' ('+(a===1||linked(f,pairOf(a,b))?'any quarter':'quarter '+needs(f,b))+')').join(' or ')+'.'
}
export function guests(c,add,cross){
  const f=c.f,v=f.sunday,seats=f.sundaySeats
  if(f.sentSunday.length<2||f.sundayGuests.length===15)return
  const call=(k,label,hint,fn,reason='')=>add('guest'+k,label,{hours:0,group:'Excursions for two',hint,disabled:reason},fn)
  const b=towns.indexOf(v.at),a=single(f)
  if(b>=0&&f.sentSunday.includes(b)&&!seats.includes(b)&&seats.length<2){
    const first=seats.length===0
    const available=first?partners(f,b).length>0:!complete(f,a,b)
    const time=first||v.bell%4===needs(f,b)||a===1||linked(f,pairOf(a,b))
    if(available)call('pick','Pick up '+people[b],first?abilities[b]:'Return together to Desk or a dinner stop.',()=>{
      seats.push(b)
      if(first&&[3,5].includes(b))v.max=v.base+3
      c.log(people[b]+' climbs up on the driver’s seat. '+(known(f,b)?(side(f,b)?'A little packet from the family is tucked in beside the reins.':'The public works have given everyone the afternoon off.'):'The handwriting on the ticket is unmistakable.'))
    },time?'':'Wait for quarter '+needs(f,b)+'.')
  }
  if(!seats.length)return
  if(!v.guestHop&&[0,2,4].includes(a)&&v.bell<v.max){
    const j=[1,0,6,0,10][a]
    if(j!==v.at)call('hop',people[a]+' · shortcut to '+ports[j],'One bell, once this outing.',()=>{
      v.guestHop=true
      cross(c,j,1,'A path through the long grass.')
    })
  }
  if(seats.length===2&&home(f,v))call('return','Give them the window seats','Four stamps, or seven for pen friends. Send their likenesses to Sugar Sand.',()=>{
    const [u,w]=seats,i=pairOf(u,w)
    f.sundayGuests.push([u,w])
    f.sundaySeats=[]
    f.cash+=linked(f,i)?7:4
    c.log(replies[i]+'\n\n'+duet(u,w)+' have left their pictures with you. On Sugar Sand they can sit in the audience of a special show.')
    if(f.sundayGuests.length===1)c.mark('guests','Took two correspondents on the Sunday post')
    if(f.sundayGuests.length===15){
      c.mark('everyGuest','Gave every pair on the Banks a holiday')
      c.give('letterCarriage')
      c.log('Fifteen pairs. The driver folds up a second little carriage, a private one this time, and puts it at your disposal.')
    }
  })
  call('pause','Send the passengers home','End this attempt at an excursion for two. Keep riding.',()=>{
    f.sundaySeats=[]
    v.max=Math.max(v.bell,v.base)
    c.log('They wave from the other coach as it goes round the bend.')
  })
}

