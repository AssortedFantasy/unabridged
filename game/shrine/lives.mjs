import {barred, page} from './vows.mjs'

// Field testimony is collected only for the life presently in progress.
// In-game proof from prior campaigns counts without spending a unique item.
// First two witnesses decide whose office the saint can hold. Office 0
// administers alms, 1 teaches, 2 keeps peace. A saint always has two.
export const lives={
  pot:{
    name:'Mag the Short', epithet:'of Little Things',
    life:'She was a cook at a house of correction and died owing the house eleven spoons. Every infant born in the district that year came into the world with a silver spoon in its hand. There were twelve infants.',
    ask:'A single silver spoon (5 coin)',gift:c=>c.give('coin',5),
    answer:'There is a little mound of something white in the bread pan. Under the flour a spoon worth five pennies.',
    proofs:[
      ['green','Bake with Mag’s sister',{bread:1},['core:home','core:post'],'“They used to hit our Mag with a spoon to get her out of bed. Hard to believe anyone would do that to a saint.” She puts a little paste hare on the lid of the pie.'],
      ['inn','Search for the last spoon',{},['key:house','key:wake','key:ride'],'The barman brings out the high chair. One of the legs is a good inch short. Inside the turned foot, a little silver spoon, worn flat at the bowl.'],
      ['court','Sit through a hearing',{coin:2},['heist:trial'],'“Twelve!” says the bursar, purple in the face. “The whole defense rests on subtraction!” A man behind you removes his hat to show you the spoon-shaped dent.']
    ]
  },
  wick:{
    name:'Eleven Ellen',epithet:'of the Last Light',
    life:'Ellen kept a wick burning on her hat when she ferried mourners. They say she went round the earth eleven times beneath the mud before she came back up on the other bank. She wrote to her sweetheart from under there.',
    ask:'Twists of light (2 oil)',gift:c=>c.give('oil',2),
    answer:'A little yellow post boat noses into your shadow and tips up, spilling two flasks of oil.',
    proofs:[
      ['quay','Pay for the last crossing',{coin:1},['deep:river'],'The ferryman knows the whole of Ellen’s route. At the deepest point in the channel he holds his oar upright. You see lamps like ears of wheat far below in the mud.'],
      ['fen','Dig for the letter',{oil:1},['fen:run','fen:compact','fen:afloat'],'A tight little scroll on a reed pen. “I find the food similar except for the bread which is round. All the same birds here, with one or two additions.”'],
      ['still','Light a garden for Ellen',{herb:1},['deep:choir','fen:choir'],'An old man comes all the way across the river to see what you are doing. “She came the long way round to make me laugh,” he says. He misses the boat back.']
    ]
  },
  bone:{
    name:'Half a Jack',epithet:'of the Quarry',
    life:'The paymaster omitted his left half from the rolls when he lost the use of it. They say he came out of the mine leading the half of himself that had been dismissed by the hand, and sent it on ahead to get dinner.',
    ask:'A split billet (1 iron)',gift:c=>c.give('iron'),
    answer:'A half bar of iron falls out of a man’s dinner pail. When you turn to tell him, you have the other half.',
    proofs:[
      ['mine','Carry a half-shift',{ore:1},['deep:atlas'],'You are given a thin piece of slate in place of wages. With the edges held up to the sun you can see the miner’s name twice. One reads backwards.'],
      ['under','Follow the narrow tracks',{},['deep:mill','deep:herdsman'],'Outside the paymaster’s office the dust bears two sets of prints. Left foot hopping out, right foot hopping home. “A dance,” says a clerk.'],
      ['pass','Cook for Jack’s children',{fish:1},['deep:refuge'],'“He would sit at one end of the table,” the eldest girl remembers, “and ask to be passed the butter. Then he would sit at the other end and pretend not to hear.”']
    ]
  },
  tooth:{
    name:'Rill',epithet:'of the Jacket',
    life:'A professional wolf killer. She laid down her lance and threw her jacket over the last wolf in winter. Half the biographies say it was her own child. In the others it was her husband, which makes her sixty years older than advertised.',
    ask:'The warm jacket (heal 6, gain cloth)',gift:c=>{c.heal(6);c.give('cloth')},
    answer:'A coarse cloth rubs your shoulders. The smell of wet wool follows you for an hour.',
    proofs:[
      ['fell','Turn over the old traps',{},['pack:winter','pack:guest'],'The iron jaws have been wrapped in scarlet flannel, a neat tuck at the hinge. You find a nest of mice inside one.'],
      ['woods','Read the hunter’s record',{ink:1},['pack:kin','pack:law'],'An annual tally of kills. In the year she took off her coat the entry reads “one coat and a great deal of sleep.” Nothing for the next two winters.'],
      ['red','Warm a wolf cub',{cloth:1},['pack:spare','pack:heir'],'A little nose pushes through your cuff. When you ease the sleeve off there is a dusty brown moth asleep on the crook of your elbow.']
    ]
  },
  flag:{
    name:'Odo Dent',epithet:'of the Broken Stick',
    life:'At the last battle of the milk wars Odo found himself carrying both standards. He tied them together by the corners and came off the field with eight of the wounded on a makeshift litter. Both armies still celebrate the victory.',
    ask:'A lesson in retreat (blade and heart +2)',gift:c=>{c.xp('blade',2); c.xp('heart',2)},
    answer:'He shows you the two grips. One way to take the weight, one to let it go. You feel a ghost of pain come and go in your wrist.',
    proofs:[
      ['green','Stand in for the wounded',{},['lists:truce','lists:teacher'],'“I never paid him any mind,” the old swordswoman says. “Drove him into a corner once. He thanked me for the view.” She nods at the sun going down between the trees.'],
      ['ruin','Unpick the standard',{knife:1},['lists:champion','lists:master'],'The smith takes the knife in payment. Inside the hem of the great yellow flag, seven names and the print of a baby’s foot.'],
      ['high','Bury the two ends',{wood:1},['key:ride','key:house'],'The old soldiers come up separately from the two valleys. They say all sorts of things to one another over the pit, but none so quietly as “your boy got home, then?”']
    ]
  },
  pea:{
    name:'Pale Nell',epithet:'of the Open Mouth',
    life:'A woman with a pearl in her tongue. Each time she told a lie the pearl split in two. She took to telling stories in the street and the whole city lived off the sweepings. When she died there was a terrible famine.',
    ask:'A pretty lie (ink and 2 guile)',gift:c=>{c.give('ink'); c.xp('guile',2)},
    answer:'“I wasn’t there,” you say in the voice of Pale Nell, and find a little horn of ink on the tip of your tongue.',
    proofs:[
      ['free','Stand at Nell’s corner',{coin:1},['heist:quiet','heist:mercy'],'The children have a game here. There is a white pebble and a black one. Whichever you choose, the child declares you right.'],
      ['ink','Trace her stories in the sand',{},['atlas:finish'],'There are hundreds, from the whale and the violin down to the poor little fish in the stocking. The same name recurs in every one. Yours.'],
      ['coast','Pay the diver for the last pearl',{salt:1},['deep:divorce','fen:tower'],'The diver has kept it in wet sand for as long as he can remember. A very small onion, still sprouting green.']
    ]
  }
}
export const jobs=['almoner','teacher','peacemaker']
const roadWitness={green:'flour',pass:'hearth',under:'coal',coast:'salt',fell:'ridge',court:'steps'}
const known=(c,proof)=>proof[3].some(k=>c.done(k)) || (roadWitness[proof[0]] && c.done('pilgrim:'+roadWitness[proof[0]]))
export function canonScene(c) {
  const f=c.f,v=lives[f.bio]
  if(v){
    const full=f.sources.length===2
    const entries=v.proofs.map(([at],i)=>jobs[i]+' · '+c.place(at).name+(f.sources.includes(i)?' ✓':!full&&known(c,v.proofs[i])?' (you can testify at the Hall)':''))
    return v.life+'\n\n'+entries.join(' · ')+(full?'. Both witnesses have spoken. Canonize at the Hall of Faces for 3 devotion.':'. The first two testimonies determine which offices this saint may hold in your church.')
  }
  return 'Painted faces look up from a table of half-finished lives. Find two witnesses to a miracle, then give it a place in the calendar. Saints answer their own petitions while you serve any faith. Each can take two kinds of office in a new church. Saints kept · '+(Object.keys(f.saints).map(k=>lives[k].name).join(', ')||'none')+'.'
}
function testimony(c,add,i,local) {
  const f=c.f,v=lives[f.bio],proof=v.proofs[i]
  const [at,label,cost,,text]=proof
  if(f.sources.length===2||f.sources.includes(i))return
  if(local?!known(c,proof):at!==c.at)return
  add('witness'+i,local?'Tell what you know of '+c.place(at).name:label,{group:v.name,hours:local?0:1,cost:local?{}:cost,hint:jobs[i]+' testimony. '+(local?'Your deeds suffice for this witness.':'Return to the Hall of Faces with two testimonies.')},()=>{
    f.sources.push(i)
    c.log((local?'You know the story. ':'')+text)
  })
}
export function field(c,add) {
  if(!c.f.order||!c.f.bio||c.at==='shFaces')return
  for(let i=0;i<3;i++)testimony(c,add,i,false)
}
export function canon(c,add) {
  const f=c.f,group='Calendar',v=lives[f.bio]
  if(!f.order)return
  if(!v) {
    for(const [k,b] of Object.entries(lives))if(!f.saints[k])add('life'+k,'Read the life of '+b.name,{group,hours:0,hint:b.ask+'. Witnesses · '+b.proofs.map(([at])=>c.place(at).name).join(', ')+'.'},()=>{
      f.bio=k
      c.log(canonScene(c))
    })
    return
  }
  if(f.sources.length===2) {
    add('saint','Canonize '+v.name+' '+v.epithet,{group,disabled:barred(f,3),hint:'Spend 3 devotion. Any future faith can ask this saint for '+v.ask+'.'},()=>{
      page(f).dev-=3
      f.saints[f.bio]=[...f.sources]
      c.xp('heart',2)
      c.mark('saint','Made a saint of the common calendar')
      c.mark('saint'+f.bio,'Kept the feast of '+v.name)
      c.log('A little plate of the saint’s favorite food is passed down the bench. Only a crisp brown edge reaches you. As you eat, the face in the book is painted out and the two witnesses take turns to draw it in again.\n\n“Saint '+v.name+',” says the younger of them, and very clearly you hear, “What?”')
      f.bio='';f.sources=[]
    })
  } else for(let i=0;i<3;i++)testimony(c,add,i,true)
  add('forget','Put the life back',{group,hours:0,hint:'Lose these testimonies. You can start again to seek other witnesses.'},()=>{
    f.bio='';f.sources=[];c.log('You put a cloth over the face. Perhaps another pair of eyes will see more.')
  })
}
export function intercede(c,add) {
  const f=c.f
  if(!f.order || !Object.keys(f.saints).length)return
  if(f.open==='book')add('invocations','Ask a saint…',{group:'Faith',hours:0,hint:'Every saint costs 2 devotion per petition, even in dissent.'},()=>{
    f.open='saints'
    c.log('A little procession gathers behind the inked capitals.')
  })
  if(f.open==='saints')for(const k of Object.keys(f.saints)) {
    const v=lives[k]
    add('invoke'+k,v.name+' · '+v.ask,{group:'Saints',hours:0,disabled:barred(f,2),hint:'2 devotion.'},()=>{
      page(f).dev-=2;f.open=''
      v.gift(c)
      c.log(v.answer)
    })
  }
}
