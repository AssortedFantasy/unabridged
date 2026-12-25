import {years,ports,people,towns,rounds} from './lines.mjs'
import {hands} from './hands.mjs'
import {list,gift,side,known,lateNote} from './pairs.mjs'

// Years turn at the glass, never in tick. Events follow delivered advice,
// including minority decisions. Both works can succeed in the same year.
export const tides=[
  ['The school boats',
   'A new island school is taking names. The lists go from house to house under oilcloth, rolled up tight as a flute. Some want the boats to run even when a family cannot pay. Some are collecting for the children who never get as far as the beach.',
   ['Fit a school boat','The school boat puts out in all weathers. A little bell on the prow clears the landing for the least of the passengers.','Headwind adds no delay.'],
   ['Stock the lending chest','A chest with a painted lid, full of good boots and button hooks. There is no running account of who has had what.','Each returning dispatch pays 3 extra stamps.']],
  ['An empty winter',
   'The herring shoal turned west. A long string of empty nets hangs in the water, still marked out by little corks. There is flour on the other side of the Banks. There are roots in the gardens under the snow.',
   ['Lay a road for grain','The first heavy cart leaves a great white track behind. All along the road there are people ready with spoons.','Mud adds no delay.'],
   ['Stock root cellars','There are three little knocks at the door for a share. From underground the sea sounds very distant.','A loaf for every dispatch.']],
  ['The working day',
   'In the eleventh year there was a dispute over the clock on the market hall. The hands had been seen to slow on a Thursday when all the shops must close at four. People have begun to write down what they do with an hour.',
   ['Set up a free watch','The new day watch comes on in pairs. The clock can be seen from any of six doors.','Add one runner.'],
   ['Give a half day at home','On Thursday afternoon one can cross the whole of the market by stepping from one idle cart to the next.','Dispatches return in 4 hours instead of 6.']],
  ['Fever',
   'White flags on the houses. People cry their messages across the street from an upper floor. The doctor is travelling by sledge over the frozen grass. He says above all to keep the houses warm.',
   ['Lay cinders for the doctor','At the top of the pass a cup of hot broth and a fresh pair of horses. The doctor is asleep between the doors.','Frost adds no delay.'],
   ['Carry blankets','A light shows in the window of every house that will give a blanket. A man with a handcart goes from one to the next.','Dispatches heal 4 health at the Desk.']],
  ['The high tide',
   'It rose past the marks on the old church steps. For a day and a night the upper fields were crowded with people standing by the very small bits of their household they had thought to take with them. Now it is time to build.',
   ['Build raised landings','Six landing stages stand up on stone feet as tall as houses. The children have arranged the furniture of the old drowned parlours underneath.','Double the three roads out of the Desk on the old trunks for free.'],
   ['Print the household lists','Everyone gets a printed page to look for the people they have lost. On the bottom of the page a little map to point to.','A roll of cloth for every dispatch.']],
  ['The last boat',
   'For the last time the sand on the Lettered Coast stands up in a long ridge like a seam. The two shores are almost level now. Beyond the tide line you can make out the movements of the people who send you letters.',
   ['Found a public service','The post belongs to the people of the Banks. When the accounts are read out a small boy gets up and demands the letter his grandmother promised. He is handed it across the room.','Add one runner.'],
   ['Give each street a letter box','The letters come out into the hands of the people who asked for them. The boxes rise in steps like nests under the eaves of each house.','Collect 12 stamps and a packet of ink.']]
]

export const account=(f,r=f.era)=>[1,2].map(k=>f.answers[r].filter(a=>a===k).length)
export const civic=(f,r=f.era)=>tides[r].slice(2).map(([name,,perk],i)=>name+' ('+account(f,r)[i]+'/2) · '+perk).join('\n')
export const opening=(f,r=f.era)=>'Year '+years[r]+' · '+tides[r][0]+'\n\n'+tides[r][1]
export function letter(f,i,r=f.era) {
  const h=hands[i], [subject,text]=h.letters[r]
  const prev=r&&f.answers[r-1][i]
  const then=prev?h.letters[r-1][3+prev]+'\n\n':''
  const reply=f.answers[r][i]
  return h.name+' · '+ports[towns[i]]+' · age '+(h.age+years[r]-1)+' · '+subject+'\n\n'+then+text+
    (reply?'\n\nYour reply · '+h.letters[r][1+reply]:'')
}
const sealTitle=(f,i)=>f.answers[f.era][i]?'Answered':f.bags.some(b=>b.key==='p'+i)?'In tray':''
function biography(f,i) {
  const h=hands[i]
  const last=f.answers[5][i]
  const news=lateNote(f,i)
  return h.name+' · '+h.job+'\n\n'+(last?h.letters[5][3+last]+'\n\n':news?news+'\n\n':'')+h.end[side(f,i)]+'\n\n'+(known(f,i)?'Their parcels now bring '+list(gift(f,i))+'.':'You never answered. In the address book introduce them to a friend who knows you, then ask the friend to carry a note.')
}

export function scene(f) {
  if(f.page==='shelf')return 'The six lives · choose a year to see the incoming mail and your replies. Open the last volume for the rest of their stories.'
  if(f.page==='tide'||f.page==='turn'||f.page==='old') {
    const r=f.page==='old'?f.volume:f.era
    return opening(f,r)+'\n\n'+civic(f,r)+(f.page==='old'? '\n\n'+(f.outcomes[r]||'This year is still open.') :
      '\n\nTwo answers for a work to last. With four letters you can do both. The post moves to the next year only when you turn the glass.')
  }
  if(f.page==='read'||f.page==='again')return letter(f,f.who,f.page==='read'?f.era:f.volume)
  if(f.page==='lives')return biography(f,f.who)
  if(f.page==='pal'){
    const i=f.who,h=hands[i]
    if(f.closed&&!known(f,i))return h.name+' · '+ports[towns[i]]+' · '+h.job+'\n\n'+(f.bags.some(b=>b.key==='l'+i)?'Your note is in the tray.':'Six letters went unanswered. Introduce '+people[i]+' to someone you have written to. Once the introduction arrives, ask that friend to carry a note.')
    if(lateNote(f,i))return biography(f,i)
    return h.name+' · '+ports[towns[i]]+' · '+h.job+'\n\nThe advice you send most often shapes the parcels that arrive, with the latest reply breaking a tie. '+h.works.map((name,k)=>name+' · '+list(h.gifts[k])).join('. ')+'.'
  }
}
export function turn(c,show) {
  const f=c.f, r=f.era,[x,y]=account(f,r).map(n=>n>=2)
  const text=[]
  if(x) {
    text.push(tides[r][2].slice(1).join(' '))
    if(r===0)f.safe[0]=true
    if(r===1)f.safe[1]=true
    if(r===2||r===5)f.runners++
    if(r===3)f.safe[2]=true
    if(r===4)for(const i of [0,4,8])f.grade[i]=Math.max(2,f.grade[i])
  }
  if(y){
    text.push(tides[r][3].slice(1).join(' '))
    f.home[r]=true
    if(r===5){f.cash+=12;c.give('ink')}
  }
  if(!text.length)text.push('They make do among themselves. There is no agreement on a common work.')
  f.outcomes[r]=text.join('\n\n')
  if(r===5) {
    f.closed=true
    c.give('letterGlass')
    c.mark('years','Kept the post for thirty-nine island years')
    if(f.answers.flat().every(Boolean))c.mark('whole','Replied to every island letter')
    show('shelf',f.outcomes[r]+'\n\nThe glass runs clear. For once all the water in the two harbours is moving at the same speed. There is a last bundle of notes from the six households. Read them in The six lives. The office stays open. You can meet everyone through the address book now, even if you missed a letter.')
  } else {
    f.era++
    show('tide',f.outcomes[r]+'\n\nYou turn the glass. The carriers step off the boards with the same faces and different hair. Another bundle is waiting.')
  }
}

export function answer(c,b) {
  const f=c.f, i=b.who
  f.answers[f.era][i]=b.pick
  c.xp(b.pick===1?'craft':'heart')
  c.log(people[i]+' accepts your advice. '+tides[f.era][1+b.pick][0]+' · '+account(f)[b.pick-1]+'/2.')
}

export function tidePage(c,add,show) {
  const f=c.f
  if(f.page==='tide'||f.page==='old') {
    const past=f.page==='old',r=past?f.volume:f.era
    hands.forEach((h,i)=>{
      const note=past?f.answers[r][i]?'Answered':'Unanswered':sealTitle(f,i)
      add((past?'again':'letter')+i,h.name+' · '+h.letters[r][0],{hours:0,group:'Year '+years[r],hint:ports[towns[i]]+' · '+(note||'Open letter')},()=>{
        f.who=i
        show(past?'again':'read','From '+h.job+'.')
      })
    })
    if(past)add('shelf','Back to the shelves',{group:'Archive',hours:0},()=>show('shelf','The string has left a line round the packet.'))
    else add('turn',r===5?'Consider the last boat':'Consider year '+years[r+1],{group:'The tide glass',hours:0,
      disabled:f.bags.some(b=>b.kind==='reply')?'Deliver queued replies first':rounds(f)<2?'Deliver two replies first':'',
      hint:'Current unanswered letters will close if you confirm.'},()=>show('turn','The old packet waits for your seal.'))
  }
  if(f.page==='read'){
    const i=f.who,h=hands[i]
    if(!sealTitle(f,i))for(const k of [1,2]) {
      const pick=h.letters[f.era][1+k]
      add('answer'+k,pick,{hours:0,group:'Write a reply',hint:tides[f.era][k+1][0]+' · '+account(f)[k-1]+'/2 delivered. Favours '+h.works[k-1]+'.'},()=>{
        f.bags.push({key:'p'+i,kind:'reply',title:'To '+people[i],w:1,a:0,b:towns[i],who:i,pick:k})
        show('tide','“'+pick+'.” A folded reply waits in the sorting tray. Deliver it to count towards the year.')
      })
    }
    add('tide','Return to this year’s letters',{group:'Letters',hours:0},()=>show('tide','Orla keeps the pages in order.'))
  }
  if(f.page==='turn'){
    add('seal','Seal year '+years[f.era],{hours:2,group:'The tide glass',hint:'Permanent. Close '+(6-rounds(f))+' unanswered letters. Keep the office and all routes.'},()=>turn(c,show))
    add('tide','Keep writing',{hours:0,group:'The tide glass'},()=>show('tide','There is time.'))
  }
  if(f.page==='shelf') {
    for(let i=0;i<=f.era;i++)add('book'+i,'Year '+years[i]+' · '+tides[i][0],{group:'Archive',hours:0},()=>{
      f.volume=i
      show('old','A square of blotting paper between each sheet.')
    })
    if(f.closed)add('lives','The six lives',{group:'Archive',hours:0},()=>{f.who=0;show('lives','Filed under the household names.')})
  }
  if(f.page==='again')add('old','Back to year '+years[f.volume],{group:'Archive',hours:0},()=>show('old','You put the pin back in its hole.'))
  if(f.page==='lives') {
    hands.forEach((h,i)=>{if(i!==f.who)add('life'+i,h.name,{group:'Where they are now',hours:0},()=>{f.who=i;c.log('The last entry for '+h.name+'.')})})
    add('shelf','Back to the shelves',{group:'Archive',hours:0},()=>show('shelf','The ledger covers a working lifetime.'))
  }
}
