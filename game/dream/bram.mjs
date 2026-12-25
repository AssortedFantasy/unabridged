import {once,prompt,top,has,outcome,reveal,award} from './thread.mjs'

export const intro='A dining room in Chance House. For the great occasion they have laid out grandmother’s teeth under glass. A large woman in the portrait over the fire is feeding one of her hands to a small white dog. The hand in the dog’s mouth is putting a finger to its lips.'
const seats=['Window','Fire','Clock','Stairs']
const roles=['Aunt Butter','the surgeon','the pig','Bram']
const dishes=['the penny pie','the tongue','the new milk','the empty plate']
const rules=[
  'Aunt Butter. Kept Chance House and took a penny on each meal for the use of her good knives. Will eat only money. Lies about everything.',
  'The surgeon. Took out teeth in lieu of rent. A taste for tongue. Speaks the truth.',
  'The pig. Gave excellent advice until it went for meat. Likes new milk and tells the truth.',
  'Bram. Grew up to take out teeth for love. Receives the empty plate. Has never in his life told a lie at table.'
]
function permutations(roles) {
  if(!roles.length)return [[]]
  return roles.flatMap((r,i)=>permutations(roles.filter(x=>x!==r)).map(a=>[r,...a]))
}
const all=permutations([0,1,2,3])
// True iff the claimed answer agrees with the actual disposition of the
// masks, accounting for Butter lying. Pick informative questions until unique.
function says(order,[who,where,which]){
  return (order[where]===which)!==(order[who]===0)
}
function arrange(c) {
  const order=c.pick(all)
  let possible=all
  const clues=[]
  while(possible.length>1){
    const bag=[]
    for(const who of [0,1,2,3])for(const where of [0,1,2,3])for(const which of [0,1,2,3]) {
      if(where===who)continue
      const q=[who,where,which]
      const yes=says(order,q)
      const fits=possible.filter(p=>says(p,q)===yes)
      if(fits.length===possible.length || fits.length<Math.floor(possible.length/3)) continue
      bag.push({q,yes,fits,score:Math.abs(fits.length*2-possible.length)+clues.filter(x=>x[0]===who).length})
    }
    // With four seats there is always a question. A direct reveal also
    // accommodates a future expansion of the seating rules.
    if(!bag.length){
      const where=order.findIndex((role,i)=>possible.some(p=>p[i]!==role))
      clues.push([-1,where,order[where],true])
      possible=possible.filter(p=>p[where]===order[where])
    } else {
      const best=Math.min(...bag.map(b=>b.score))
      const {q,yes,fits}=c.pick(bag.filter(b=>b.score===best))
      clues.push([...q,yes])
      possible=fits
    }
  }
  return {order,clues,served:[],hear:0}
}
function clue([who,where,role,yes]){
  return who===-1?'A label under '+seats[where]+' reads '+roles[role]+'.':
    seats[who]+' says “'+seats[where]+' is '+(yes?'':'not ')+roles[role]+'.”'
}
const matched=a=>a.served.every((s,i)=>a.order[s]===i)
const count=a=>all.filter(p=>a.served.every((s,i)=>p[s]===i)&&a.clues.slice(0,a.hear).every(q=>q[0]<0?p[q[1]]===q[2]:says(p,q)===q[3])).length
export function scene(c) {
  const f=c.f,n=top(f),a=n.table
  if(outcome(f,'T'))return 'The four places stand empty. Every now and again a tongue comes up in the middle of the table and feels for crumbs.'
  if(f.fed)return 'The whole company has gone down inside Bram. He is breathing through his mouth in little gasps like a new fish.'
  if(!a)return 'Four people under napkins, four courses. The cook in the long white apron has whispered to you that one of them always lies. The others always tell the truth.'
  return 'Aunt Butter always lies. Surgeon, pig and Bram tell the truth. Each sits once. The dishes must go to these four in that order.\n'+a.clues.slice(0,a.hear).map(clue).join('\n')+
    '\n\n'+(a.hear<a.clues.length?'Read all the remaining statements in the steam with rain.'+(a.cloth?' ':' A gull can lift the cloth for two more. '):'All the evidence is in. ')+
    (a.served.length?a.served.map((s,i)=>roles[i]+' at '+seats[s]).join(' · ')+'. ':'')+
    (a.served.length===4?'Lift the napkins to check.':'Next — '+dishes[a.served.length]+' for '+roles[a.served.length]+'.')+
    (a.notes?'\nPossible seatings for your evidence and plates — '+count(a)+'.':'')
}
export function actions(c,add) {
  const f=c.f,n=top(f),a=n.table
  const ask=once(c,add,'Bram’s dinner'),pick=prompt(add,'At table')
  ask('granny','Examine grandmother’s teeth','Bram has tied a tiny card to each with the date it was lost and the name of the person who held her hand. The same name eight times, then the name of the hospital, then a series of small marks diminishing to nothing. Some of the later teeth are quite sound.')
  ask('butter','Ask the cook about the portrait','“Aunt Butter wasn’t a relation. She got her name off the yellow order book she used to carry. At first she was only there for the milking, then she had the whole place and the ground up to the railway. They got it all back when she died except for the children.” The cook spits in the soup pan out of habit. “They’re hers yet.”')
  if(!f.gifts.T && f.granny) {
    if(has(f,'t'))pick('smile','Put grandmother back together','Whole again. Learn what she used to say.',()=>{
      reveal(c,'T','The little white stones touch. A woman sits up in the grate. “Baby,” she says, “come out from under there.” Up out of the hearth comes a crawl of black curls. They sit by the fire together, perfectly at ease. “When I go,” the old lady says, “you may have my name. I’ve had very good wear out of it.”\n\nTam. Tamsin Pepper, shortened to Tam. Her last tooth is loose but the child helps her keep it in with the tip of a finger.')
    })
    else ask('crack','Look for a way to mend them','Try three teeth and then break the pattern. A broken law can mend an old break.')
  }
  if(outcome(f,'T')){
    ask('tablecloth','Look under the table','There is a perfectly good dog under here, putting on somebody else’s shoes. You give him a hand with the laces.')
    return
  }
  if(f.fed) {
    ask('belly','Put an ear to Bram’s stomach','“And what did you bring me in my old age?” says the voice of the portrait. “A bill for all the milk I drank,” says the pig. The surgeon wants to send it back for an itemised receipt. Underneath it all the sound of a small boy rubbing his empty plate with a crust to get the pattern off.\n\nBram is trying to say something. It is very difficult with so many people talking at once.')
    if(!f.belly)return
    ask('shut','Give him time','“I’m still doing it,” says Bram at last. “I’m still taking things out of their mouths because they can’t pay to have them mended. I thought I could open a little shop and do it differently. But there she is with the yellow book every time I go to write out the bill.”')
    if(!f.shut)return
    pick('books','Feed the bill to the dog','Bram will turn the surgery into a free clinic at the Cloth Market.',()=>award(c,'T','books','You hold the dog up to his ear. The dog dives in. For a little while there is a terrible scuffling and running up and down, and then a silence in which the cook, with great care and for the first time, tastes her own soup.'))
    pick('witness','Keep the bill for evidence','Bram will go before the Last Court with the order book.',()=>award(c,'T','witness','You take his elbow and walk him up and down the room until all the loose change comes up. The book follows. The yellow has been worn right off it in the places where she used to hold it. Next to almost every entry she has put the little mark that means paid.'))
    return
  }
  ask('menu','Read the menu',rules.join('\n\n'))
  if(!a) {
    if(has(f,'T')) pick('dine','Bite open the silver dish','Set the table for this visit. Seats change on a return visit.',()=>{
      n.table=arrange(c);n.table.hear=2
      c.log('You eat a circle out of the lid and lift the rim away. Inside, a perfect little party in white napkins. They go round and round the plate until each is in a chair of the proper size. Two voices speak up.')
    })
    else add('dine','Bite open the silver dish',{group:'At table',hours:0,disabled:'Make everything food. Three teeth will do it.'},()=>{})
    return
  }
  if(a.hear<a.clues.length) {
    if(!a.cloth&&has(f,'G'))pick('cloth','Raise the tablecloth','Two more statements.',()=>{
      a.hear+=2;a.cloth=true
      c.log('The silver lifts with the linen. Two voices, high and light, begin to speak.')
    })
    if(has(f,'R'))pick('steam','Read the steam','Reveal all remaining statements.',()=>{
      a.hear=a.clues.length
      c.log('On the wet silver you can see what each mouth is saying under the napkins. One of the marks seems to have been made with a snout.')
    })
  }
  if(!a.voice&&(c.rank('heart')>=3||c.trait('speech')>=2||c.wears('dmTongue')||c.done('grief:wake')))pick('voice','Ask what they would like for their birthdays','Hear Bram’s childhood voice. Reveal his seat and the remaining statements.',()=>{
    a.voice=true
    a.clues.push([-1,a.order.indexOf(3),3,true])
    a.hear=a.clues.length
    c.log('Three people tell you what they want to have. One, speaking into the stiff linen, tells you who he wants to come. “Not for long. Just till I can remember what her voice sounded like.”')
  })
  if(!a.guess&&c.rank('lore')>=3&&a.hear>=a.clues.length)pick('margins','Read the annotations on the portrait','Identify the liar from an old census of the dead.',()=>{
    a.clues.push([-1,a.order.indexOf(0),0,true]);a.hear=a.clues.length;a.guess=true
    c.log('The date of death is a century off. Somebody was lying even on the day the painter came. You can see where her initials have been sewn and unpicked in that one napkin.')
  })
  if(!a.notes)pick('notes','Keep a tally of possible seatings','A help with deduction. If the count reaches zero, take the last plate back.',()=>{
    a.notes=true;c.log('The cook will keep track on her fingers. She has a great many of them, specially for this purpose.')
  })
  const k=a.served.length
  if(k>0)pick('undoPlate','Take back the last dish','Change your mind about that seat.',()=>{
    c.log('You lift the plate from '+seats[a.served.pop()]+'. A little sigh of disappointment.')
  })
  if(k<4) seats.forEach((name,i)=>{
    if(!a.served.includes(i))pick('seat'+i,'Serve '+name,'Give '+dishes[k]+' to '+roles[k]+'.',()=>{
      a.served.push(i)
      c.log('You set down '+dishes[k]+' at '+name+'. The napkin moves very slightly.')
    })
  })
  else pick('check','Lift the four napkins','A wrong guess clears the plates. The guests stay put.',()=>{
    if(!matched(a)){
      a.served=[]
      c.log('Someone has been given the wrong dish. The cook runs the length of the table and comes back with all four balanced on her head. “Make sure you’ve heard all the evidence. I can count the possible seatings for you.”')
    } else {
      f.fed=true
      c.log('Window to Stairs — '+a.order.map(i=>roles[i]).join(', ')+'. You have served each what they were due. They eat, each a little faster than the next, and when there is nothing left to eat the boy with the empty plate sets upon the company. It is all over in less than a minute.')
    }
  })
}
