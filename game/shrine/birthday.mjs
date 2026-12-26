import {house} from './streets.mjs'
import {wards} from './linen.mjs'
import {bless,gods} from './vows.mjs'

// Three ordinary deeds earn three local, optional holidays. A chosen place
// is the one where the deed finished. Prayer remains independent of travel.
const times=['Dawn','Noon','Night']
const gain=(c,p,k)=>c.count(k)>(p.bag[k]||0)
const learn=(c,p,k)=>c.state.xp[k]>p.xp[k]
const work=(c,p)=>Object.keys(p.xp).some(k=>learn(c,p,k))
const out=(c,p,a)=>a.id.startsWith('go:')
const spend=(c,p)=>Object.keys(p.bag).some(k=>k!=='coin'&&(c.state.bag[k]||0)<p.bag[k])
const sleep=(c,p,a)=>a.id==='rest'
const relax=(c,p,a)=>a.id==='wait'
const food=(c,p)=>gain(c,p,'fish')||gain(c,p,'bread')
const pay=(c,p)=>gain(c,p,'coin')
const day=[
  ['Gain bread or fish',food,'You find him behind you, sucking his finger. “Are we having the same again?” It seems a matter of urgency.','bread'],
  ['Wait an hour',relax,'He draws a face on a window with one damp finger. When he wipes it off there is a perfect negative of your face on the other side.','salt'],
  ['Spend or lose an item other than coin',spend,'“Our neighbour has another one,” he says. An interval during which you can see the question approaching. “Do I have to give it back?”','fish'],
  ['Take an ordinary road',out,'It takes him two or three steps to get into your stride. For a long time after he has gone one foot goes faster than the other.','rope'],
  ['Gain experience in any skill',work,'Halfway up a kite string a boy sits with both legs dangling. “Show me the bit where you got it wrong.”','wood'],
  ['Rest',sleep,'For a minute before you wake he is laughing into his pillow. It is the sort of laughter that gets you sent out of a room.','herb'],
  ['Spend or lose an item other than coin',spend,'The wet mark on your thumb is almost exactly the size of his thumb. You fit them together as if to make a seal.','ore'],
  ['Gain coins',pay,'He flips one of your coins. “Heads you go first.” You wake briefly to the sound of feet slapping on wet tile.','oil'],
  ['Take an ordinary road',out,'A small pair of boots ahead of you, taking the turns at a gallop. At the first corner you find a larger pair neatly set out for you.','cloth'],
  ['Gain experience in any skill',work,'He says he could do it faster if he had hands like yours. He shows you the palms of his hands. They are like yours.','herb'],
  ['Wait an hour',relax,'“The sun goes round, you see,” he says. He holds up a finger, tries it, frowns, then puts up the other hand instead.','iron'],
  ['Rest',sleep,'You feel a great weight settle across the end of the bed. He sleeps with both feet sticking out from under the sheet.','bread'],
  ['Gain coins',pay,'He would like to spend it on a length of green ribbon. You ask him who it is for. A very long pause. “Couldn’t it be for me?”','cloth'],
  ['Take an ordinary road',out,'All the way there he practices saying the name of the street you have just left, trying to find the right way to say it backwards.','ink'],
  ['Rest',sleep,'His hand is closed on your sleeve. When you wake it takes a long time to work the tiny crease out.','oil'],
  ['Gain bread or fish',food,'The way he says thank you you would think he had been given a horse. In a moment he is asking for the heel as well.','fish'],
  ['Spend coins',(c,p)=>c.count('coin')<(p.bag.coin||0),'Three people have told him that money doesn’t grow on trees. Lying awake later you realise he wanted to know how you get it out of the ground.','ink'],
  ['Wait an hour',relax,'You find him under the bed, his legs stuck in two enormous boots. “I think,” he says, with admirable calm, “I need a little help.”','salt']
]
const patron=k=>wards[Math.floor(k/3)].god
const goal=k=>day[k][0]+' → '+gods[patron(k)].name+' and '+day[k][3]
const yet=l=>l.triptych?.findIndex(x=>!x.at)
export function birthdayNote(c){
  const l=c.f.linen
  if(!l.triptych)return ''
  if(l.birthday)return l.show?'Holidays · '+l.triptych.map(x=>c.place(x.at).name).join(', ')+'. Switch them off at the Back Wash.':''
  const i=yet(l)
  if(i>=0)return times[i]+' · '+day[l.triptych[i].k][0]+' outside the Division’s own actions. The place you finish will keep a holiday.'
  return l.triptych.length===3?'Bring the ordinary day back to Lem at the Back Wash.':'Choose a memory for '+times[l.triptych.length]+' at the Back Wash.'
}
export function ordinary(c,a,prev){
  const l=c.f.linen
  if(!l.triptych||l.birthday||a.id.startsWith('shrine:'))return
  const i=yet(l)
  if(i<0)return
  const part=l.triptych[i],k=part.k
  if(!day[k][1](c,prev,a))return
  part.at=c.at
  c.log(times[i]+' · '+house(k)+'\n\n'+day[k][2]+'\n\n'+birthdayNote(c))
}
export function birthday(c,add){
  const l=c.f.linen,group='An ordinary day'
  if(l.birthday){
    if(l.show&&l.last!==c.day)for(const [i,x] of l.triptych.entries()){
      if(c.at!==x.at)continue
      const k=patron(x.k),gift=day[x.k][3]
      add('holiday'+i,'Keep '+times[i]+' with the Boy',{group,hint:'One '+gift+', two devotion to '+gods[k].name+'. One holiday per day.'},()=>{
        l.last=c.day;c.give(gift);bless(c,2,k)
        c.log(day[x.k][2]+' This time, when you look round, you see his mother too. She nods to you from the far side of the street.')
      })
    }
    if(c.at==='shLaundry')add('holidaysoff',l.show?'Put the holidays away':'Observe the three holidays',{hours:0,group,hint:l.triptych.map(x=>c.place(x.at).name).join(', ')},()=>{
      l.show=!l.show;c.log(l.show?'Lem puts three small flags out.':'She takes down the flags and folds them into a pocket.')
    })
    return
  }
  if(c.at!=='shLaundry'||l.board||l.walk||l.town.some(x=>!x)||l.walks.length<3)return
  if(!l.triptych){
    add('birth','Ask what to get him for his birthday',{group,hint:'Choose three errands from the windows you saw. Perform them anywhere. Set three holidays in places of your choosing.'},()=>{
      l.triptych=[]
      c.log('“There are six great books already about the day he died,” says Lem. “I’d like to have one day of him when he didn’t.”\n\nShe puts a bare foot in the bucket to see if the water is too hot. “You know. I’d like him to have some friends. Somebody who’d take him out sometimes.”')
    })
    return
  }
  const n=l.triptych.length
  if(yet(l)<0&&n<3)for(const k of l.pages.filter(k=>k%3===n)){
    add('window'+k,times[n]+' at '+house(k),{group,hours:0,hint:goal(k)+'. Complete outside a temple action.'},()=>{
      l.triptych.push({k,at:''})
      c.log('She cuts out the little square of '+house(k)+' and pins it to your sleeve. “It’s all right if it takes years.”\n\n'+birthdayNote(c))
    })
  }
  if(yet(l)<0&&n===3)add('birthday','Bring the day home',{group,hint:'Fix the three holidays hereafter. You can put them away at any time.'},()=>{
    l.birthday='ordinary';l.show=true
    const f=c.f
    c.log(l.triptych.map(({k,at},j)=>times[j]+', '+c.place(at).name+'. '+day[k][2]).join('\n\n'))
    c.log('“Ah,” says Lem. “He does that.”\n\n'+(f.body==='walk'?'She will send him the three squares by the evening post. There is a shirt she has been meaning to finish for him.':f.body==='sleep'?'Under the fingernail of a sleeping boy there is just room to tuck in the three squares.':f.body==='stir'?'For his seventh dream she stitches them into the lining of a hat.':'She puts the three squares where there used to be a city, over his heart.')+'\n\nOn the other side of the yard the tap gives up a final drop of water. In it you see yourself leaving the house with a child by the hand.')
    c.mark('ordinary','Gave the City Boy a perfectly ordinary day')
    c.give('shDay');c.xp('heart',3)
  })
  if(n)add('forgetwindow','Unpin the latest square',{group,hours:0,hint:'Forget just the latest choice, including its holiday site.'},()=>{
    l.triptych.pop();c.log('The square comes away cleanly.')
  })
}
