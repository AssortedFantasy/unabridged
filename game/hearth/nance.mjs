// Cue sheets encode prop-in, prop-out, laughs, tears and anger. Tour stops
// change the brief. Only the first successful night at each stop earns a prize.
export const nanceInit=()=>({nance:0,sheet:'',poster:'',tour:0,nights:[],legal:'',cast:''})
export const nanceItems={
  hearthPlay:{name:'Nance’s prompt copy',desc:'A play in a great many orders. The margins are thick with cuts, additions and precise instructions for boiling an egg.',slot:'offhand',traits:{speech:2,heart:1,lore:1},tags:'book paper art'},
  hearthFace:{name:'Two-sided half mask',desc:'Porcelain, reverse painted. The little line between the eyes changes sides as you turn it over.',slot:'head',traits:{guile:2,stealth:1},tags:'ceramic mask art'}
}
const plays=[
  ['Invitation','paper','ring',1,1,0,'A bride receives a letter informing her that she is married. She shakes the envelope. A ring falls out.'],
  ['Substitute','ring','veil',2,0,0,'The bridegroom slides the ring onto the wrong finger. By the time he works out whose it is she has put her veil down.'],
  ['The levy','paper','bell',0,0,2,'A bailiff nails up a list of things the poor may keep and rings a bell to cover the sound of the hammer.'],
  ['Grave robbers','bell','ring',1,0,1,'The bell wakes a corpse. All four grave robbers protest that the ring is a gift.'],
  ['Last wishes','ring','paper',0,2,1,'A woman slips off her ring to sign away the house. Her mother folds the paper and feeds it to her.'],
  ['The widow','veil','bell',0,2,0,'A veil is lifted. The woman underneath it knows the first note of the passing bell. She sings the next.'],
  ['Evening edition','bell','paper',2,0,1,'A bellman unrolls the gazette. “All marriages so far this year have been mistakes. See over.”'],
  ['The sisters','veil','ring',0,1,2,'From under one veil the sisters sing the names of the men who own their village. They pass a ring between them with their tongues.']
]
const tours=[
  ['The kitchen',3,2,1,'Nance wants them laughing right up to the point they start thinking.','A child in the back row points out that the woman on the poster is alive. One by one, the rest of the audience turn to look.'],
  ['The assize tent',1,3,3,'A party of clerks. The new judge has privately declared for grand tragedy.','A pen moves through the silence. In the judgment book, under Remedies, someone has drawn a small heart.'],
  ['Widows’ walk',2,4,0,'They bring their own folding stools and a basket of little oranges to share with anyone who cries.','One orange each for the actors. Two for the bell.'],
  ['The river pit',5,0,2,'The pit is full of boatmen with a tolerant attitude to stage violence.','They put Nance in a boat and let her row herself round the footlights. The people on the bank take off their hats.'],
  ['Royal box',0,2,5,'A birthday present for a very angry old queen.','Her majesty snaps her fan like a bone. “I said the very same at the coronation.”'],
  ['The empty house',4,3,3,'Nobody has bought a ticket. Every seat is taken. Bring a friend to help move the audience.','The seats are empty in the morning. On each is a single good coin of some dead principality. Nance makes two earrings from the prettiest.']
]
const cast={h:['tears',1,'Hall leans his elbow on the scenery. Behind him an entire valley sinks into the sea.'],
  m:['laughs',0,'The dog has a walk-on part and twice as many curtain calls as the principals.'],
  f:['anger',2,'Fair steps out into the full light of the lamps with the rope marks on his wrists.'],
  c:['tears',1,'Cherry has only one line. “What age would he have been?”'],
  t:['laughs',0,'Tob gets his foot caught in the bucket of rain. He leaves it there.']}
const counts=(sheet,actor)=>{
  const x=[0,0,0]
  for(const i of sheet)for(let j=0;j<3;j++)x[j]+=plays[i][j+3]
  if(actor)x[cast[actor][1]]++
  return x
}
const score=x=>x[0]+' laughs · '+x[1]+' tears · '+x[2]+' anger'
const cue=s=>s?plays[s.at(-1)][2]:''
const pass=(f,n)=>counts(f.sheet,f.cast).every((v,i)=>v>=tours[n][i+1])
const details=f=>{
  const [name,a,b,d,hint]=tours[f.tour]
  return name+' · need '+score([a,b,d])+'. '+hint+'\n\n'+(f.sheet?[...f.sheet].map(i=>plays[i][0]).join(' → ')+'\n':'')+
    'So far · '+score(counts(f.sheet,f.cast))+'. '+(f.sheet.length===4?(pass(f,f.tour)?'Ready for this crowd.':'Try another bill or add a player.'):'Pick four different scenes. Pass on the final prop · '+(cue(f.sheet)||'start anywhere')+'.')
}
export function nanceText(c){
  const f=c.f
  switch(f.nance){
    case 0:return 'Under the press there is a woman’s portrait in a black frame. A very young Nance. The date of her death was last Thursday.'
    case 1:return '“I signed over my face when I was twelve. Old Glash had the likeness done up in boxwood and put it on every bill. Fair enough. But he’s just printed me dead to sell the last few tickets.”\n\nNance wants to stage her own funeral. She needs you next door while she works out the order of the scenes. Put your bed next to hers.'
    case 3:return 'Glash has offered to settle. On his lap lies the woodblock. Behind him the company stand shoulder to shoulder in their bright funeral clothes. Nobody has been paid for a fortnight.\n\n“You see,” says Nance, “if I own my face there may be a bit of money in it. If we all own our faces we shall have to start a new company.”'
    default:return '“'+f.poster+'” · '+f.nights.length+' of '+tours.length+' houses played to their taste.\n'+details(f)
  }
}
import {names,near} from './plan.mjs'
export function nance(c,add){
  const f=c.f
  if(!f.nance)return add('portrait','Ask when the funeral is',{disabled:!f.trust.n?'Trust 1':''},()=>{
    f.nance=1;c.log('“Sold out,” she says. “I’m hoping to get a seat at the wake.”')
  })
  if(f.nance===1)return add('title','Set a title for the play',{disabled:near(f.map,'@','n')?'':'Move your room beside Nance',input:{label:'Title',initial:'A Most Convenient Death',limit:40}},s=>{
    f.nance=2;f.poster=s||'A Most Convenient Death';c.log('You hold up the first sheet to dry. Seen from the wrong side the title appears to be in a foreign language. “Good for two pence more,” Nance says.')
  })
  if(f.nance===3){
    const settle=(id,label,hint,text,item)=>add(id,label,{hint,disabled:f.trust.n<3?'Trust 3':''},()=>{
      f.legal=id;f.nance=4;c.give(item);f.sheet='';f.tour=1
      c.log(text+'\n\nShe gives you the '+c.item(item).name+'. The next engagement is at the assize tent.')
      c.mark('nance','A funeral for a living woman')
    })
    settle('block','Buy back the one block','Half mask and 4 more coins per new house.',
      'Nance puts the block on the fire. The face puckers, blackens, goes up in a little flight of sparks. “Much closer,” she says.','hearthFace')
    settle('troupe','Start the new company','Prompt copy. Any resident can act, even at low trust.',
      'The company file past, each carrying a single block. A boy with no block of his own carries the fire irons. They roll the stage outside and start charging for seats at the bonfire.','hearthPlay')
    return
  }
  const s=f.sheet
  if(s.length<4)plays.forEach(([name,from,to,a,b,d],i)=>{
    if(s.includes(i)||s&&cue(s)!==from)return
    add('act'+i,name+' · '+from+' → '+to,{hours:0,group:'Scenes',hint:score([a,b,d])},()=>{
      f.sheet+=i;c.log(plays[i][6])
    })
  })
  if(s)add('cut','Cut the last scene',{hours:0},()=>{f.sheet=s.slice(0,-1);c.log('A stroke through '+plays[s.at(-1)][0]+'.')})
  if(s.length===4)add('show','Put on the play',{hours:3,hint:pass(f,f.tour)?f.nights.includes(f.tour)?'Revival · 2 coins.':'A new success · prize money.':'A poor match. Clear the bill, learn from the crowd.'},()=>{
    const success=pass(f,f.tour),venue=tours[f.tour]
    const acting=f.cast?cast[f.cast][2]+' ':''
    if(!success){
      const missed=counts(s,f.cast).map((x,i)=>x<venue[i+1]?['laughter','tears','anger'][i]:'').filter(Boolean)
      c.log(acting+'An uncertain trickle of applause. You needed more '+missed.join(' and ')+'. Nance hands you a fresh sheet.');f.sheet='';c.xp('heart',1);return
    }
    const fresh=!f.nights.includes(f.tour),pay=fresh?6+f.tour+(f.legal==='block'?4:0):2
    if(fresh)f.nights.push(f.tour)
    c.give('coin',pay);c.xp('guile',fresh?2:1);c.log(acting+venue[5]+' You clear '+pay+' coins.')
    if(f.nance===2)f.nance=3
    if(f.nights.length===tours.length){c.mark('tour','Full houses on Nance’s funeral tour');if(fresh)c.give('gem',2)}
  })
  for(const k of f.inn)if(cast[k]&&f.cast!==k)add('role'+k,'Cast '+names[k]+' · +1 '+cast[k][0],{group:'One extra player',hours:0,disabled:f.legal!=='troupe'&&f.trust[k]<2?'Trust 2':''},()=>{
    f.cast=k;c.log(names[k]+' takes the spare copy.')
  })
  if(f.nance===4)tours.forEach(([name,a,b,d],i)=>{
    if(i!==f.tour)add('tour'+i,name+(f.nights.includes(i)?' · played':''),{hours:0,group:'Other bookings',hint:score([a,b,d])},()=>{
      f.tour=i;c.log('An engagement at '+name+'.')
    })
  })
}
