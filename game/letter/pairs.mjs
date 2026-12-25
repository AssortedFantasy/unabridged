import {people,ports,towns} from './lines.mjs'
import {hands} from './hands.mjs'

// One correspondence for every unordered pair, with its own physical route.
// An introduction is one letter. It becomes an exchange after delivery.
export const pairs=[
  [0,1,'A quiet shore','A tray of dry sand travels with the boat plan. Don presses one hand into it for the breadth of a footprint, and sends it back with a chart of the birds’ nests. The slip goes in well below the roosts.','rope','oil'],
  [0,2,'Little hinges','A square of book leather with a tiny hinge like a rudder. Leva has built a ledger that opens flat against the inside of a hull. Sal sends it back stained clear through with varnish, for her to do another.','wood','ink'],
  [0,3,'The flour run','Sal has put a hatch at the bottom of a long wooden trunk. A sack of flour goes in at Mill white and dry and comes out on the beach white and dry. Mere sends the best end of the first loaf to the yard.','rope','bread'],
  [0,4,'Thunder in a box','Han asked for thunder. Sal sent a box with a marble in it and made the lid of the thinnest piece of board in his shed. They had to cut the first storm scene short on account of the horses.','wood','cloth'],
  [0,5,'A place to lie down','Here is the plan for a ferry with a swinging berth. Two copies, for Neri has lent one to a carpenter on the river, in the hope that sooner or later it will be possible to be sick the whole way home in bed.','wood','herb'],
  [1,2,'A glass margin','Don has sent the cut end of a glass rod. Roll it along the page and the words leap into focus. Leva has done some sample books for the older schoolchildren with a little loop in the spine for the rod to go in.','oil','ink'],
  [1,3,'Night bread','“She was the first person,” says Don, “who ever told me she was awake all those hours too.” At two in the morning they signal across the water, with the break in the light and the opening of the oven door.','oil','bread'],
  [1,4,'The lower register','Over two winters Han copied down the calls of the birds as Don described them to him. The playbill advertises the spring return of seven leading singers by the cliff path.','salt','cloth'],
  [1,5,'The broken wing','Neri shows Don how to make a little splint out of the straight part of a feather. Every spring after that she gets a letter telling how many of the young birds have lived to fly.','salt','herb'],
  [2,3,'The kindly book','Mere has been writing down the quantities she uses. Leva prints them in a column down the left side and leaves a wide space at the right. Two copies have come back from distant towns with nothing of the old measures left.','ink','bread'],
  [2,4,'A very small theatre','The audience folds out of a book. Between the upright pages Han’s villains drop to their knees to sue for mercy. Leva makes the strings from the missing half of a roll of headband silk.','ink','cloth'],
  [2,5,'First book','A folded pamphlet fits in the lining of the midwife’s bag. First cry, first hour, first look at a face. Leva sends it up by the dozen. Neri has been seen taking them to some very old people too.','ink','herb'],
  [3,4,'A chorus of kneaders','The rhythm of twenty people kneading bread at once, translated into three parts for hands. Mere leads the first part and bakes a little loaf for the conductor in the shape of his head.','bread','cloth'],
  [3,5,'The black pot','From Mill to Moss goes a bran pot with an iron clasp. In it warm food for the woman asleep upstairs. It comes back long after the birth, full of dried berries packed in three colours.','bread','herb'],
  [4,5,'The bassinet song','In at least six houses on the ridge you can hear a slight variation on Han’s song. Neri has been teaching the mothers to hum it into the head of a fretful child. Han would very much like to know what happened to the middle verse.','cloth','herb']
]
export const pairName=([a,b])=>people[a]+' & '+people[b]
export const known=(f,i)=>f.answers.some(a=>a[i])
export function addPair(c,i) {
  const f=c.f
  const [a,b,title,text]=pairs[i]
  f.pairs.push(i)
  if(f.estate==='boys')f.cash+=2
  c.log(pairName([a,b])+' · '+title+'\n\n'+text)
  c.xp('heart')
  if(f.pairs.length===3){
    f.runners++
    c.mark('round','Introduced three pairs of islanders')
    c.log('Three neighbours volunteer a relay. You have an extra runner to post.')
  }
  if(f.pairs.length===pairs.length) {
    c.mark('web','Joined every pair of households on the Banks')
    c.give('letterBook')
    c.log('The six send a route book in which every hand has annotated every page. At any public counter you can now order a full set of their gifts.')
  }
}

export function weight(f,i) {
  return f.answers.reduce((n,a)=>n+(a[i]===1?1:a[i]===2?-1:0),0)
}
export function side(f,i) {
  return weight(f,i)<0?1:weight(f,i)>0?0:([ ...f.answers ].reverse().find(a=>a[i])?.[i]||1)-1
}
export const gift=(f,i)=>hands[i].gifts[side(f,i)]
export const list=goods=>Object.entries(goods).map(([k,v])=>v+' '+k).join(', ')
export const award=(c,goods)=>{for(const [k,v] of Object.entries(goods))c.give(k,v)}
export function pairsPage(c,add,show) {
  const f=c.f
  if(f.page==='web') {
    people.forEach((name,i)=>{
      add('pal'+i,name+' · '+ports[towns[i]],{group:'Address book',hours:0,
        disabled:known(f,i)||f.closed?'':'Answer a letter from '+name+' first',
        hint:f.pairs.filter(j=>pairs[j].slice(0,2).includes(i)).length+' of 5 introductions. Trade with a friend or send a note.'},()=>{
        f.who=i
        show('pal','The keeper of the book gets out a little dish of sand.')
      })
    })
  }
  if(f.page!=='pal')return
  const i=f.who
  add('web','Return to the address book',{hours:0,group:'Address book'},()=>show('web','Orla lines the addresses out with a ruler.'))
  for(const [k,[a,b,title,text,x,y]] of pairs.entries()) {
    if(i!==a&&i!==b)continue
    const j=i===a?b:a
    if(f.pairs.includes(k)) {
      add('pair'+k,people[j]+' · '+title,{group:'Exchanges',hours:0,hint:'Read their exchange. They send '+x+' and '+y+' in a trade.'},()=>{f.pickPair=k;show('trade',text)})
    } else {
      const head=f.bags.some(b=>b.key==='i'+k)
      add('join'+k,'Introduce '+people[i]+' to '+people[j],{hours:0,group:'Introductions',hint:ports[towns[i]]+' → '+ports[towns[j]]+'. Unlock trade in '+x+' and '+y+'.',
        disabled:head?'Waiting for dispatch':!known(f,j)&&!f.closed?'Answer '+people[j]+' first':''},()=>{
          f.bags.push({key:'i'+k,kind:'pair',pair:k,title:pairName(pairs[k]),a:towns[i],b:towns[j],w:1})
          c.log('Two return addresses on the back. If all goes well they will not need your services as go-between again.')
        })
    }
  }
  if(known(f,i))add('gift','Ask '+people[i]+' for a parcel',{group:'Household',hours:1,disabled:f.given[i]===f.run?'Available after another dispatch':'',
    hint:'2 stamps, once per dispatch. Receive '+list(gift(f,i))+'.',...(f.cash<2?{disabled:'Need 2 stamps'}:{})},()=>{
    f.given[i]=f.run;f.cash-=2
    const things=gift(f,i)
    award(c,things)
    c.log('Inside the parcel from '+ports[towns[i]]+', under the long folds of paper, you find '+list(things)+'.')
  })
}
export function tradePage(c,add,show) {
  const f=c.f
  if(f.page!=='trade')return
  const k=f.pickPair,[a,b,title,text,x,y]=pairs[k]
  add('pal'+f.who,'Back to '+people[f.who],{group:'Address book',hours:0},()=>show('pal','A pin marks the address they share.'))
  add('readpair','Read '+title+' again',{hours:0,group:'Exchanges'},()=>c.log(text))
  if(f.bags.some(t=>t.key==='x'+k))return
  for(const [s,t,goods] of [[a,b,x],[b,a,y]]) {
    add('trade'+s,'Start the parcel at '+ports[towns[s]],{group:'Exchanges',hours:0,
      hint:(f.shift==='table'?'1 space':'2 spaces')+' to '+ports[towns[t]]+'. Earn 3 '+goods+' plus 1 '+(s===a?y:x)+'. Once per exchange per dispatch.'},()=>{
      f.bags.push({key:'x'+k,kind:'trade',pair:k,title,a:towns[s],b:towns[t],w:2,goods:{[goods]:3,[s===a?y:x]:1}})
      show('sort','Both parties trust the post. '+(f.shift==='table'?'Mere’s helpers pack it down to a single place.':'The parcel will need two places on every road.'))
    })
  }
}
