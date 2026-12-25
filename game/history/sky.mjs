import { legacy, end, complete, built, bit, has } from './layers.mjs'

// Four stations around the water. At NA both camps share the speaking end
// of the flute. The same clause there binds both speakers.
const words=['SU','EI','YO']
const gloss=['the fishing','the fire','the return road']
const speakers=['KE · stone','MO · reed','NA · both']
const gifts=[
  ['Play the children’s game','A floating lamp in each fist. “EI,” they say when you send a flame into their fleet. “EI! EI!” And when they send one back you have to say it too. Everyone who says it gets to blow it out.'],
  ['Take tea with the queen','She turns her cup upside down to let you read the pattern of wet leaves. Two parallel lines reaching away to the sea. “YO,” she says. She turns the cup again. The lines come all the way home.'],
  ['Help with the catch','The fisherman hands you a brown rope and sends you to the other end of the sky. There is a good deal of running. At last a flat silver fish comes down the line with a sound very like SU.']
]
const tags=['lamps','leaves','silver scales']
const lines=[
  ['Stone keeps the catch. In time you will be able to buy fish in every pool, but the price will be a stone from your house.',
    'Reed keeps the catch. Children will learn to swim long before they are allowed to taste anything that swims.',
    'Both banks fish. Hooks will have to be returned to the river every winter for the fish to inspect.'],
  ['Stone keeps fire. The towers begin selling sparks in little clay boxes. The priesthood will outlast the towers.',
    'Reed keeps fire. Stewardship of a flame is entrusted to every child the day they build their first boat.',
    'Both banks tend the fire. A tiny flame is tied between two lamps and set adrift every year, to be taken in by anyone.'],
  ['Only Stone calls back the lost. A tower is built to face every place a child has gone missing. Most of them look out to sea.',
    'Only Reed calls back the lost. The queen herself takes the first watch, wading to her waist under the stars.',
    'Both banks can call back the lost. In some remote future, a clerk crossing out a line in a book will accidentally call for every lost thing in the world.']
]
const learned=[1,2,0]
const both=f=>complete(f,3)||f.duet
const spoken=f=>words.map((w,i)=>w+(f.lesson&bit(i)?' ('+gloss[i]+')':'')+(f.phrase[i]<0?' · unclaimed':' → '+speakers[f.phrase[i]])).join('\n')
const agreement=f=>f.phrase.includes(2)||f.phrase.includes(0)&&f.phrase.includes(1)

export function skyScene(c,q) {
  const f=c.f
  if(f.signed)return 'The tower and the pools have come into a world where each can see the other. '+lines[2][f.phrase[2]]+'\n'+spoken(f)
  return 'The two nations are bargaining over fishing, fire and the right to call back the lost. Learn the words at the pools and reed tower. Speak a word at its intended owner’s station. Each nation needs a share in at least one right. Seal the treaty at the stone tower.'+
    '\nHere '+(q===0?'Stone speaks.':q===1?'Reed speaks.':q===2?'two voices can speak as one.':'the whole valley listens.')+'\n'+spoken(f)
}

export function sky(c,q,a) {
  const f=c.f
  if(q===3&&!f.twin)a('siblings','Meet the two interpreters','Why do they speak with the same voice?',()=>{
    f.twin=true
    c.log('There are little cuts in the back of the girl’s robe where the boy is still sewn to her. “At home,” she says, “I go first through the door. We live on the other bank in summer and then he goes first.”\n\nThe two nations have been meeting by night for at least as long as it takes to raise a pair of children.'+(f.signed?' Today the children signed for both of them.':' They are meeting for the first time today in the sight of the law.'))
  })
  if(q<3&&!(f.lesson&bit(learned[q])))a('learn'+q,gifts[q][0],'Learn a word from the '+tags[q]+'.',()=>{
    c.log(gifts[q][1]);f.lesson|=bit(learned[q]);c.xp('lore')
  })
  if(!f.signed){
    if(q===2&&!both(f))a('duet','Make a two-voiced flute','Enables shared rights. The excavation can also teach you this note.',()=>{
      f.duet=true
      c.log('The first time you put your lips to the pipes a note like a small wind escapes from the valley. The second time you sound them together the water stands up as straight as a person. “NA,” it says. It has been listening.')
    },2,'The third voice','',built(f,4,1)||has(c,'hsClay')?{}:{wood:1,cloth:1})
    if(q<3&&(q!==2||both(f))) {
      for(let i=0;i<3;i++)if(f.phrase[i]!==q)a('say'+i,speakers[q].slice(0,2)+' '+words[i],
        'Assign '+(f.lesson&bit(i)?gloss[i]:'this right')+' to '+speakers[q]+'. You can change this until the sealing.',()=>{
          f.phrase[i]=q
          c.log('The echo goes up twice. A cloud passes through the eye of the needle at the top of the world. '+words[i]+' → '+speakers[q]+'.')
        },0,'Treaty')
    }
    if(q===3) {
      a('seal','Set the three clauses in stone','Permanent. Shared rights preserve foundations. A shared road allows a fifth building. Exclusive fishing, fire and return rights can supply food, heat and roads to that bank’s buildings. Ask the interpreters.',()=>{
        f.signed=true
        c.log('You call each of the three words down the stair. By the time it reaches the last step each has taken on a life of its own.\n\n'+lines.map((row,i)=>row[f.phrase[i]]).join('\n\n'))
        legacy(c,3,3)
        if(f.phrase[0]!==0)legacy(c,3,2)
        if(f.phrase[1]!==1)legacy(c,3,0)
        if(f.phrase[2]!==0)legacy(c,3,1)
        if(f.phrase[2]===2)c.mark('both','Let both banks call the lost')
        c.give('hsFlute')
        end(c,3,'treaty','Wrote the first treaty of the road')
      },1,'Treaty',f.phrase.includes(-1)?'Assign all three rights':!agreement(f)?'One nation has no rights':'')
    }
  } else {
    if(q===3&&f.twin&&!f.name)a('names','Invite the interpreters to choose a name','Trace their marks at the Low Harbour to bring exclusive rights into town.',()=>{
      f.name=true;c.xp('heart',2)
      c.log('“Our mother named us both River. It’s quite awkward in a crowd.” One of them says the word for water, the other the word for sky. They turn to look at each other. You will see them again on the steps of the city in the pot, hundreds of years from now, when someone paints their names on a stair.')
      c.give('ink')
    })
    if(q<3&&!built(f,3,q)) {
      const repairs=[
        ['Light lamps under the water','The lamps take a long swim through the lower world. When they rise again the children are waiting. A school, they find, is a place where you come in wet and go home dry.',{oil:1}],
        ['Bring news to the great tower','Since no one here may call for the lost, the queen gives over all the towers to the growing of fruit. You can taste a different wind in each bite.',{herb:1}],
        ['Build a hatchery for rain','The treaty says who takes the catch. No one said who puts it up there. You fling a handful of eggs into a passing storm.',{fish:1}]
      ][q]
      a('repair'+q,repairs[0],'Find another way to raise this foundation.',()=>{
        c.log(repairs[1]);legacy(c,3,q)
      },1,'After the treaty','',repairs[2])
    }
  }
}
