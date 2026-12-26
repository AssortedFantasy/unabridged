import {move,bond,friend,understands,work,social,here,food,addOnce,west} from './town.mjs'
import {companion} from './faces.mjs'
import {book} from './passage.mjs'

const lamps=[
  ['Footwashing','A woman takes a place at the end of a row of bare feet. She knows the work of each man by the shape of his toes. The last man in the row washes her feet.'],
  ['The children’s table','The children eat first and are put down to sleep on the bench. If there is no meat left, the reader says the name of the creature that went into the pot.'],
  ['The evening count','An hour before the lamps go out a clerk counts every head in the building. The number is written on a board for the night sister. Nobody is left to burn in an empty bed.'],
  ['The short office','The only sound is that of the sisters lifting the legs of the little organ off the boards and carrying it carefully away from the beds. The music comes very faintly from the yard.']
]
const mourning=[
  ['Warming the bowl','They pass a bowl from hand to hand until it is the temperature of living flesh. In the early morning this takes most of an hour.'],
  ['The second hand','You are asked to name a person in whose house you ate as a child. Another person in the room promises to give a stranger dinner this afternoon in that name.'],
  ['Washing the lintel','A house may keep the mark of a death as long as the family chooses. At evening a group of young women with clean brushes call at every marked door in the street.'],
  ['The long room','Three grandmothers sit up all night in the long room. The people who enter may speak aloud to any member of their family who is far away. This evening a boy has come to tell his brother that the dog is still alive.']
]
const watch=c=>(Math.floor(c.time/6)+3)%4
const local=c=>here(c)==='Chapel'?'lamp':'bowl'
export function observance(c){
  const f=c.f,key=local(c),western=key==='bowl'
  const t=(western?mourning:lamps)[watch(c)]
  return t[0]+' now. Next service in '+(6-c.time%6)+'h. Visits here '+f.devotion[key].length+'/4. Lamps tended '+f.lamps+' · hospital fund '+f.alms+'.'
}
export function rites(c,add){
  const f=c.f,k=local(c),west=k==='bowl',n=watch(c),[label,text]=(west?mourning:lamps)[n]
  const act=(id,title,opt,fn)=>add(id,title,{group:west?'Mothers’ House':'Saint Even',...opt},fn)
  if(!f.devotion[k].includes(n))act('office','Attend '+label,{hours:2,hint:'Morning, afternoon, evening and night each have a different service.'},()=>{
    f.devotion[k].push(n)
    c.log(text)
    c.xp('heart')
    move(f,'lamp')
    if(f.devotion[k].length===4){
      c.give(west?'portBowl':'portWick')
      c.log(west?'Missa gives you the little travel bowl, old enough to be warm before you touch it.':'Sister Otta ties a piece of clean linen round the ear of the lamp and gives you the long end to hold.')
    }
    if(f.devotion.lamp.length+f.devotion.bowl.length===8)c.mark('hours','Kept the hours on both shores')
  })
  act('wait','Wait for the next service',{scheduled:true,hours:6-c.time%6},()=>c.log('Someone sits down beside you and shares the view out into the street.'))
  if(west){
    if(!f.vigil)act('vigil','Ask Missa about the hill graves',{hint:'She goes to the cliffs in the evening once you’ve asked.'},()=>{
      f.vigil=true
      c.log('“The court can’t bring itself to bury the old enemies together. Come up to the cliff after the lamps are lit. It will be easier to see what I mean.”')
    })
    if(f.namesake&&!f.burial){
      act('roots','Lay the two men in one grave',{cost:{cloth:1},hours:3,hint:'A common burial in Tarsa. Gain the mourners’ trust. The hospital waits longer for a visitor.'},()=>{
        f.burial='roots'
        move(f,'table',3)
        bond(f,'mis',3)
        c.mark('grave','Laid the two carriers under one stone')
        c.log('Two new men at the gate and a single grave to dig. Their mothers arrive in separate carts. The one who has brought a cushion thinks of cutting it in two with her sewing scissors.')
      })
      act('ashes','Prepare the eastern man for the crossing',{cost:{salt:1},hours:2,hint:'Carry the urn to Saint Even’s for 12 coin. Return to Tarsa afterwards to invite Missa.'},()=>{
        f.burial='urn'
        c.give('portUrn')
        c.log('Missa writes the name on two slips. One for the urn and one for the record of the man who is staying. For the first time the record has a place of birth on it.')
      })
    }
  }else{
    if(f.lightDay!==c.day)act('light','Trim the ward lamps',{cost:{oil:1},hint:'Once daily. Add two lamps and three to the fund.'},()=>{
      f.lamps+=2
      f.alms+=3
      f.lightDay=c.day
      c.heal(6)
      c.log('At first you make more smoke than light. Then you get the trick of using the blunt side of the little knife. The beds come out of the dark one by one.')
    })
    act('alms','Pay for two beds',{cost:{coin:3},hint:'Put three in the hospital fund and count a night’s service.'},()=>{
      f.alms+=3
      f.nights++
      move(f,'lamp')
      c.log('The boy at the door is sent to turn two of the signs round, white face out.')
    })
    if(c.has('portUrn'))act('urn','Leave the urn under the window',{cost:{portUrn:1}},()=>{
      f.burial='return'
      c.mark('urn','Brought the eastern carrier home')
      c.give('coin',12)
      c.log('A man who has been asleep in the third bed since you got here sits up to look. “I can see it in that chin.” There is nothing on the urn but the man’s name.\n\nThe shipowner sends twelve coin. Sister Otta presses a little square of window glass into your palm. “Show Missa how much light he gets. Ask her if she’d like to come and see.”')
    })
    if(!f.mission)act('mission','Open a bed for people off the ships',{hours:3,disabled:f.alms<6||f.nights<2?'Six in the fund and two shifts or two donations.':undefined,hint:'Spend six from the fund. Sponsored passage costs one less.'},()=>{
      f.mission=true
      f.alms-=6
      bond(f,'toma',2)
      c.log('They put the bed close to the door. A sailor sleeps in it that night. In the morning they move it as far back into the building as possible so the others can get some sleep too.')
    })
    if(!f.ward&&f.mission&&f.laws.tithe)act('inshore','Build the inshore ward',{cost:{wood:2,cloth:2},hours:6,disabled:f.alms<4?'Needs four in the hospital fund.':undefined,hint:'Spend four. A permanent night school and shelter.'},()=>{
      f.ward=true
      f.alms-=4
      c.mark('ward','Built the inshore ward')
      c.give('portLinen')
      c.log('The first class meets between the beds. Twenty grown people trying to hold their pencils in the same way as a girl of eight.')
    })
    if(f.ward&&f.lessonDay!==c.day)act('teach','Teach letters in the new ward',{hours:3},()=>{
      f.lessonDay=c.day
      c.give('coin',8)
      c.give('ink')
      c.xp('lore',2)
      c.log('A grey old sailor manages to sign his name for the first time. “Just in time to get married again.” Take eight coin and a pot of ink.')
    })
  }
  if(!f.vow&&f.devotion[k].length>=2){
    const vow=act('vow',west?'Promise a place at supper':'Promise an hour at the lamp',{hint:west?'While keeping this promise, receive +1 heart and +1 speech.':'While keeping this promise, receive +1 focus and +1 spirit.'},()=>{
      f.vow=k
      c.log('You give no date and no name. The person standing behind you will remember what you said. Make the offering again within three days to keep the blessing.')
      f.bless=c.hour+vow.hours+72
    })
  }else if(f.vow===k){
    const offering=west?(c.has('portStew')?'portStew':'bread'):'oil'
    const renew=act('renew',west?'Set a place for a stranger':'Give an hour at the lamp',{cost:{[offering]:1},hint:'Keep your blessing for three days from now.'},()=>{
      f.bless=c.hour+renew.hours+72
      c.log(west?'A boy from the yard helps himself, standing up for the first three bites.':'You take the white wick up just enough to bring light to the foot of the next bed.')
    })
    act('endvow','Ask to be released',{hours:0,hint:'Remove your blessing. Make a different promise later.'},()=>{
      f.vow=''
      f.bless=0
      c.log('The keeper puts both hands over your own and lets go.')
    })
  }
}
export function cliff(c,add){
  const f=c.f
  if(!f.vigil||f.namesake)return
  add('grave','Follow Missa beyond the steps',{hours:2,disabled:c.time<18?'After 18.':undefined},()=>{
    f.namesake=true
    c.log('A double row of stones. They were men on opposite sides in the salt war. The last two men, a Tarsan and a man of Weighwater, were paid to carry the wounded. They died in the same fall of earth, in each other’s company. You can read the family mark on the carrier’s pole. Missa would like you to hear the claim at the Mothers’ House.')
  })
}
export function visit(c,add){
  const f=c.f
  if(!f.burial||f.burial==='urn'||f.moves.mis||f.ready.includes('mis'))return
  const enough=f.devotion.lamp.length>=2&&f.devotion.bowl.length>=2
  add('guest','Invite Missa to Saint Even’s',{group:'Visitors',hint:'She will take the next passage you book for her.',disabled:!enough?'Know two services on each side.':f.burial==='roots'&&f.lamps<2?'Light two lamps in the hospital in memory of the two carriers.':undefined},()=>{
    book(f,'mis')
    c.log('“I shall bring the little bowl.” The women at the house pack the large one too, in case of a long queue.')
  })
}
export function reunion(c,add){
  const f=c.f
  if(!f.moves.mis||f.rite)return
  const act=(id,label,o,fn)=>add(id,label,{group:'The two houses',...o},fn)
  act('both','Seat the mourners at the ward table',{cost:{portStew:1},disabled:f.lamps<2?'Tend two lamps.':undefined},()=>{
    f.rite='common'
    move(f,'lamp',2)
    c.mark('common','Kept one table for the two houses')
    c.log('Missa sets the bowl down in the middle. The sisters bring three spoons. In the morning, for the first time anyone can remember, there are two sets of names in the register under one date.')
  })
  act('house','Give the visitors their own room',{cost:{wood:1},disabled:stableEnough(f,c)?undefined:'Provide a permanent home or an inshore ward.'},()=>{
    f.rite='separate'
    move(f,'table',3)
    c.mark('house','Gave the Mothers’ House a room of its own')
    c.log('Missa closes the door on the noise of the ward. A kettle goes on in one room and a bowl is carried round in the other. For a minute or two the whole building smells of hot milk.')
  })
}
function stableEnough(f){return f.deed||f.ward}

// The urn needs a second round trip. Once Missa accepts, the ordinary
// passenger list takes over until she lands.
export function burialNote(f){
  if(!f.vigil||f.rite)return ''
  if(!f.namesake)return 'Meet Missa at Forty Stairs between 18:00 and midnight.'
  if(!f.burial)return 'Keep the hours at the Mothers’ House and choose a burial for the two carriers.'
  if(f.burial==='urn')return 'Keep the hours at Saint Even’s Hospital in Weighwater to deliver the urn.'
  if(f.moves.mis)return 'Meet Missa at Saint Even’s Hospital. Bring house supper and tend two lamps, or bring wood and provide a permanent home or an inshore ward.'
  if(f.ready.includes('mis'))return ''
  const needs=[]
  if(f.devotion.lamp.length<2)needs.push('services at Saint Even’s '+f.devotion.lamp.length+'/2')
  if(f.devotion.bowl.length<2)needs.push('services at the Mothers’ House '+f.devotion.bowl.length+'/2')
  if(f.burial==='roots'&&f.lamps<2)needs.push('lamps tended at Saint Even’s '+f.lamps+'/2')
  return needs.length?'Missa · '+needs.join(' · ')+'.':'Invite Missa at the Mothers’ House in Tarsa, then book her passage at Dar Light.'
}

