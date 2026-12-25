// Old Six. One case in each range, heard on the public road below it.
// Follow the original owners or bring iron evidence. Either approach lets the
// player take Old Six alive or dead. A mixed dossier permits a fourth settlement.
import {countries} from './beasts.mjs'
import {seen} from './land.mjs'

const cases={
  Fold:{
    witness:'Wil',object:'a horseshoe',
    opening:'Wil has been waiting under a thorn tree with his hands behind his back. In one hand he holds a horseshoe and in the other a silver spoon. “Mine when I was a boy. Think of your mother’s good spoons, then look at that shoe.” There’s an identical rose at the turn of each.',
    proof:['File down the heel','Under the silver you find the levy mark. In a bad year the lodge could call in a sixth of every family’s plate. “Only the one bad year,” says Wil. “Mind you, it’s lasted sixty.”'],
    gift:['Set the shoe on the kitchen sill','His mother comes out in her nightcap to collect it. She boils the shoe in vinegar and knocks out the little spoons, still nested like a family at prayer. At breakfast there are roses all round the table.']
  },
  Reed:{
    witness:'the widow Moor',object:'a canoe',
    opening:'A canoe the size of a cradle rocks against the landing. The widow Moor puts one foot inside. A smaller pair of feet steps on hers. “Used to ferry the dead for a sixth of the burial money. Once we couldn’t pay.”',
    proof:['Take a rubbing of the keel','Every stroke of the paddle put a little more weight on the keel. The marks show a sixty-year crossing for a child who died on a Sunday and should have gone free.'],
    gift:['Take the little passenger across','In midstream he tells you a secret so funny that you laugh till the boat rocks. As you step out you forget it. For the rest of the day you catch yourself smiling. The widow notices. “Yes,” she says. “That was him.”']
  },
  Scree:{
    witness:'Nora',object:'the weight of a cloud',
    opening:'Nora has strung a pair of scales between the tents. One pan holds the weight of a cloud. The other holds a handful of soil from the farm her people lost to drought. “They took their sixth of the weather. This was the only cloud we had.”',
    proof:['Seal the scales','The scales tip. Under the soil you find a bronze trick weight. Every year the measure of a cloud got a little smaller. The share the lodge demanded stayed the same.'],
    gift:['Blow the cloud south','A little procession of rain crosses the dusty plain. On the old farm, in the corner shaded by the privy, the pink heads of a dozen geraniums come up at once. Nora takes her hat off to see them better.']
  },
  Lime:{
    witness:'Uncle Moon',object:'a song',
    opening:'Under the red birds a man selling salt sings the first five lines of a song. Then he has to stop to catch his breath. He starts again. Fifty years of this. On a cord round his neck is the empty tin they used to take his last line away.',
    proof:['Close the tin on the silence','It rattles. There are hundreds of endings in here. Prayers, nursing rhymes, a grave little couplet to be spoken when you let a house. The seal inside the lid bears the old lodge stamp.'],
    gift:['Give him an ending of your own','You try a rhyme about a reckless young oyster. Uncle Moon nearly falls over laughing. He has to get all the way through the song three times before he can breathe normally, but he gets through it.']
  },
  Root:{
    witness:'the salt wives',object:'a husband',
    opening:'Five women in yellow hats are fishing for a husband. He is down there somewhere in the Lantern Sea, the sixth member of the marriage, taken on his wedding day. You see a hat rise and fall in the swell.',
    proof:['Haul up the chain first','It comes up green and heavy, with the iron badges of six different parishes. A whole conscript army lies down there tending the guild nets. The salt wives take knives to the chain while you write.'],
    gift:['Dive for the bearer of the hat','Halfway down you find a city. The husband is teaching arithmetic to a class of little fish. He asks for two minutes to finish fractions, and then comes up with you, hat in hand, eager to tell his wives what he has learned.']
  },
  Loft:{
    witness:'Pell',object:'a day',
    opening:'An old man sits shelling peas with his younger self. “I’m his Saturday,” says the boy. “The one they took when he was six.” The peas are falling up into the moon. In a moment the two will have finished the sack.',
    proof:['Keep a pea for the bench','A small perfect Saturday settles in your palm. You can see the boy mending a kite, a great dog coming up the lane, a mother who has sent the other children into the house.'],
    gift:['Take over the shelling','The two of them go off to fly a kite. It takes a long time to do two people’s work alone. Now and then you look up at the kite, a little farther off than the last time.']
  }
}
const keys=Object.keys(cases)
const ready=(f,k)=>countries[k].pack.some(id=>f.records[id])
export const proofs=f=>Object.values(f.dossier).filter(x=>x==='proof').length
export const returned=f=>Object.keys(f.dossier).length-proofs(f)
const next=f=>keys.filter(k=>!f.dossier[k])
const road=(c,k)=>c.place(countries[k].road).name
export function lead(c) {
  const f=c.f
  if(f.end)return
  if(!f.joined)return 'Ask Ulla about the sixth share at the Long Kennel off the pass.'
  if(!next(f).length)return 'All six accounts settled. Bring the book to Ulla at the Long Kennel.'
  const k=next(f).find(k=>ready(f,k))
  return k?'Hear '+cases[k].witness+' at '+road(c,k)+'.':'Record a species in '+countries[next(f)[0]].name+' to follow the sixth share.'
}
export function hearing(c) {
  const f=c.f
  if(f.end)return endings[f.end].after
  if(!f.joined)return 'An old man in a woodcut is handing a monstrous dog a spoon. The woman beside him holds a bell against her mouth. They look a good deal like Ulla. “That was before I was born,” she says, “which is strange, because I remember it.”'
  if(!next(f).length)return 'The last page of the book has filled in by itself. “For keeping six countries safe, a sixth of each. For default, the beast shall take the life of the bearer.” Below, in a very fair hand, your own name.'+
    '\n\nBring Old Six in alive to hear the case. Kill it to settle the debt in blood. Your '+proofs(f)+' exhibits give you '+proofs(f)+' opening readings. The '+returned(f)+' returns take '+(4*returned(f))+' life off the beast.'
  return 'The claims book. Return a levy to weaken Old Six by 4 life or impound it to begin with an extra reading. Hear at least two claims each way to seek a joint settlement.\n\n'+
    keys.map(k=>cases[k].witness+' · '+(f.dossier[k]?f.dossier[k]==='gift'?'returned':'impounded':ready(f,k)?road(c,k):'Record one in '+countries[k].name)).join('\n')
}
export function office(c,add,open) {
  const f=c.f
  if(!f.wins)return
  if(f.page==='home'){
    open('case',f.end?'See the new charter':'Ask about the sixth share','claims')
    if(seen(f)>=6)add('red',f.veteran?'Take ordinary writs':'Take red writs',{hours:0,
      hint:'Red writs pay 2 more coin. +3 life, +1 force, part strength and readings. Sweeps track your last distance and hit for 2 more there.'},()=>{
      f.veteran=!f.veteran;c.log('Ulla gives you the '+(f.veteran?'red':'plain')+' ribbon. You knot it to your belt.')
    })
  }
  if(f.page!=='claims'||f.end)return
  if(!f.joined)add('join','Sign the claims book',{hours:1,hint:'Investigate six levies on the public roads.'},()=>{
    f.joined=true;c.xp('lore',2)
    c.log('“My mother hunted with a bell. She could break a charging bull’s stride on the third note. My father wrote out the licences. Vanished one day with their hound, and when the three came back they had just the one appetite.”\n\nUlla turns the page. The first entry is a bundle of spoons, collected in lieu of cash. “Called them Old Six. Still collecting, by all accounts. My name’s at the bottom of that page, see? I’m the only one left here who remembers signing.”')
  })
  else if(!next(f).length)open('founder','Read the warrant for Old Six','prep',()=>{f.writ='founder';f.land='Fold'})
  else for(const k of keys.filter(k=>f.dossier[k]))add('review'+k,'Review '+cases[k].object,{hours:0,group:'Accounts'},()=>{
    c.log(cases[k].opening+'\n\n'+cases[k][f.dossier[k]][1])
  })
}
export function roadside(c,add) {
  const f=c.f
  if(!f.joined||f.end)return
  const k=next(f).find(id=>countries[id].road===c.at&&ready(f,id))
  if(!k)return
  const d=cases[k]
  if(!f.met.includes(k))add('meet'+k,'Hear '+d.witness+'’s claim',{group:'Sixth share',hours:1},()=>{
    f.met.push(k);c.log(d.opening)
  })
  else for(const action of ['proof','gift']){
    add(action+k,d[action][0],{group:'Sixth share',hours:2,
      hint:action==='proof'?'Impound the evidence. One reading on Old Six.':'Return the levy. Old Six loses 4 starting life.'},()=>{
      f.dossier[k]=action;c.xp(action==='proof'?'lore':'heart',2);c.log(d[action][1])
      if(!next(f).length)c.log('The claims book grows heavy. A seventh hand is writing in it. Return to Ulla.')
    })
  }
}
export function claimant(c) {
  const f=c.f
  if(!f.joined||f.end)return
  const k=next(f).find(id=>countries[id].road===c.at&&f.met.includes(id))
  if(k)return cases[k].opening
}
export function weaken(f,h) {
  if(h.id!=='founder')return
  h.reads=proofs(f)
  h.hp-=4*returned(f)
}

const endings={
  wall:{
    title:'Stand the watch in their place',mark:'Kept the peace of six countries',after:'Nip sleeps under your red watch coat. Every sixth night the hunters patrol for free. The longer hours on the practice ground give you +1 weapon power.',
    text:'When the great dog dies the two hunters fall apart like figures made of ash. Ulla goes down on one knee. There is no wind. You have to wait a very long time.\n\nFor six nights the three of you keep the watch, you and Ulla and the small dog with the shoe. On the seventh an entire village arrives to relieve you. They bring enough food for a month.'
  },
  mint:{
    title:'Sell the warrant to the mint',mark:'Sold the sixth share',after:'Silver taps into the strongbox. The mint pays an extra 4 coin a writ. Every third writ a local stock drops by one to pay the collectors.',
    text:'The little king on the penny opens his mouth and eats the father’s warrant a letter at a time. Ulla gets two small silver portraits out of the bargain. You get a great deal more.\n\nSix weeks later the first of the new collectors comes up the path. A little man on a dog. Both wear a familiar smile.'
  },
  nursery:{
    title:'Retire them to the nursery',mark:'Built a home for Old Six',after:'Two elderly hunters teach children to crib a wild beast in its sleep. Capture needs one fewer reading.',
    text:'You fold the warrant into a paper mouse. The great dog follows it, nose to the floor, all the way to the kennels. There it lies down between two sleeping pups.\n\nUlla sits on the straw with her mother and her father. For a long time you hear them talking about a childhood illness and the things a person can remember from a great fever.'
  },
  court:{
    title:'Try the founders before the six',mark:'Opened the Long Kennel’s accounts',after:'With the accounts open, every keeper receives funds to reintroduce their ward on assignment.',
    text:'The hearing lasts three years in the little clock on the magistrate’s desk. Outside it is still teatime. The judgement runs to six volumes. Ulla reads aloud the two words that matter. “Joint liability.”\n\nThey walk out together, all four of them, arguing about the cost of the first Saturday. The dog walks on four legs of its own.'
  },
  common:{
    title:'Return the lodge to the claimants',mark:'Gave the Long Kennel to six countries',after:'Each range keeps its own nursery. Keepers cost nothing. The kitchen feeds you on the house.',
    text:'The lodge must go too. It was paid for with the weather, the ferry money and the spoons. The claimants take a vote in the front yard. You have to sit on the wall and wait.\n\nBy one vote, that of the hound, the great hall will stay a hall. By acclamation Ulla will stay too. The three old founders come apart in a tremendous sneeze and spend the evening giving evidence against each other.'
  }
}
export function verdict(c,add) {
  const f=c.f
  for(const id of f.h.live?['nursery','court','common']:['wall','mint']){
    const e=endings[id]
    const disabled=id==='court'&&proofs(f)<3?'Need three exhibits':id==='common'&&Math.min(proofs(f),returned(f))<2?'Need two exhibits and two returns':''
    add('end'+id,e.title,{group:'The judgement',hours:4,hint:e.after,disabled},()=>{
      f.end=f.pact=id;f.h=null;f.page='claims';f.meal='cold';f.pack='kit'
      c.mark(id,e.mark);c.mark('share','Settled the debt of Old Six')
      c.give('coin',id==='mint'?45:15);c.give('huntGold',2)
      c.move('huntLodge');c.log(e.text+'\n\n'+e.after)
    })
  }
}
