const play=[
  ['A tax man comes to collect from a grave.',[
    ['The dead answer to a man',2,0,'There’s a great rustling of paper from the pit. The collector has brought friends.'],
    ['He leaves a polite note',0,2,'The censor smiles. The front row look at their tickets.'],
    ['He knocks on his own grave',1,1,'The children spot the name before the parents do.']
  ]],
  ['He demands arrears for eight hundred years.',[
    ['He accepts worms as currency',2,-1,'Someone spits tea down the back of the censor’s neck.'],
    ['The dead invoke the law',0,2,'A little voice reads out an entire statute. It’s quite a trick with a mouth made out of a spoon.'],
    ['He borrows a shovel',1,1,'The shovel’s on a string of its own. The end rises straight up to heaven.']
  ]],
  ['A hand reaches out from below.',[
    ['It pays him in full',0,2,'There’s a soft chink. The tax man counts the coins twice.'],
    ['It asks for a dance',2,0,'First one hand and then the other. They do a little reel around the shovel.'],
    ['It points at the audience',1,1,'The people in the good seats check their purses.']
  ]]
]
export const stage={
  title:'The taxing of the dead',
  issue:'The first public performance of a new comedy. You have to amuse a crowd of taxpayers and satisfy a censor whose brother is mentioned by name in the second act. You are behind the curtain with a fistful of strings.',
  advice:'Try knocking at his own grave, invoking the law and dancing. If the censor still objects, show the tax receipts.',
  start:()=>({laughs:0,leave:0,played:[]}),
  view:s=>'Laughter '+s.laughs+'/3 · Censor '+s.leave+'/3. Get both to three in three acts.\n\n'+(play[s.played.length]?.[0]||'The curtain comes down too soon. Recast the play.'),
  play(s,act,finish){
    const p=play[s.played.length]
    if(!p)return
    for(const [i,[line,l,v,result]] of p[1].entries())act('play'+i,line,'Laughter '+l+' · Censor '+v,()=>{
      s.played.push(i);s.laughs+=l;s.leave+=v
      if(s.played.length===3&&s.laughs>=3&&s.leave>=3)return finish(result+' The censor gets up to bow with the cast.')
      return result
    })
  },
  end:'Somebody has hung the censor’s seal around the neck of the wrong puppet. The show is licenced in perpetuity. The name of the author has to come next.',
  choices:[
    ['Sign as the company','A new scene appears wherever they play. In the Cantons the tax man has sixteen different accents and has his own very prosperous collection box.','cloth',1],
    ['Give the dead the credit','The first royalty cheque goes unclaimed for nearly a year. Then it comes back with a very exact set of instructions for the improvement of the cemetery.','herb',2]
  ]
}
const evidence=[
  ['The shepherd','“I saw the rider between first bell and second. The gate was still open. He was leading a white horse.”'],
  ['The key bearer','“I keep the key till the second bell. The Captain closes the gate then. After that I carry the lamp.”'],
  ['The Captain','“I took the key at second bell, as I always do. Nobody came through afterwards except the little girl with the goat. I let her in myself.”'],
  ['The girl','“He walked that horse through ahead of me, long before we got to the gate. He came back out to help get the goat in. We were both on foot.”']
]
const questions=[
  ['Who went in before the gate closed?', ['Both travellers','The horseman','Only the girl'],1],
  ['Who was seen at the gate after the second bell?', ['The girl alone','The horse alone','The girl and her helper'],2],
  ['Who opened the gate?', ['The Captain','The key bearer','The shepherd'],0]
]
export const court={
  title:'On foot',
  issue:'A rider is accused of forcing an entry after the gates were locked. In the old language of the Court you use one word for a man on a horse and quite another for a man on his feet. The transcript has made two people of him.',
  advice:'Listen to the girl as well as the Captain. The same man can enter twice, once with the horse and once without it.',
  start:()=>({read:[],q:0,mistake:false}),
  view:s=>(s.read.map(i=>evidence[i].join(' · ')).join('\n')||'Ask the witnesses for their accounts.')+'\n\n'+(s.mistake?'The clerk points out a contradiction. You can start the deposition again.':questions[s.q]?.[0]||'Case heard.'),
  play(s,act,finish){
    for(const [i,[label,t]] of evidence.entries())if(!s.read.includes(i))act('ask'+i,'Hear '+label.toLowerCase(),'',()=>{s.read.push(i);return t})
    if(s.mistake)act('correct','Retract the deposition','Keep all the testimony.',()=>{s.q=0;s.mistake=false;return 'The clerk strikes out three lines.'})
    else for(const [j,label] of questions[s.q][1].entries())act('swear'+j,label,'Enter an answer in the transcript.',()=>{
      s.mistake=j!==questions[s.q][2]
      if(s.mistake)return 'The clerk’s pen hovers over the paper. “Are you sure about that?”'
      if(++s.q===3)return finish('The accused is struck from the roll twice. He comes over to thank you on his own two feet.')
      return 'The court has heard you.'
    },s.read.length<2?'Hear two witnesses first.':'','Deposition')
  },
  end:'There are old warrants against men who may not exist. The clerk offers you the run of the archive. The crowd outside wants those men released before dark.',
  choices:[
    ['Have the warrants read in public','The name of a man with one hand is called. In the old tongue a man with one hand is a different person from a man who once had two. There is an uproar.','ink',1],
    ['Keep an interpreter at the gate','On the first morning the girl comes back with her goat. She has been thinking about all the things you can be before and after a gate. She wants to learn.','bread',2]
  ]
}
const glades=['Ash','Fir','Oak','Elm','Yew','Mere']
const paths=[[1,2],[0,3,4],[0,4],[1,5],[1,2,5],[3,4]]
const hawk=[3,1,4,5,4,2]
export const guide={
  title:'The heron nursery',
  issue:'A young night heron has walked into the path of a hunting hawk. It will follow a whistle for a few steps at a time. The guide has been watching the hawk all week and knows the places where it turns.',
  advice:'Wait at Ash until the hawk passes Fir. Cross Fir, Elm and the Mere, waiting under Elm for the hawk to leave the water.',
  start:()=>({bird:0,t:0}),
  view:s=>'Heron at '+glades[s.bird]+' · '+(6-s.t)+' whistles to reach Mere.\nHawk is above '+glades[hawk[s.t%6]]+'. Next three perches · '+[1,2,3].map(i=>glades[hawk[(s.t+i)%6]]).join(', ')+'. Don’t meet or pass it. A rest also uses one whistle.\n\nAsh meets Fir and Oak. Fir meets Elm and Yew. Oak meets Yew. Elm and Yew meet Mere.',
  play(s,act,finish){
    for(const j of [...paths[s.bird],s.bird]){
      const now=hawk[s.t%6],next=hawk[(s.t+1)%6]
      act('whistle'+j,(j===s.bird?'Rest at ':'Whistle to ')+glades[j],'Hawk will land at '+glades[next]+'.',()=>{
        s.bird=j;s.t++
        if(j===5)return finish('It gets to the water, steps out on its own reflection and with great dignity falls over.')
        return 'That peculiar long foot lifts and comes down at '+glades[j]+'.'
      },s.t>=6?'Out of breath.':j===next||j===now&&next===s.bird?'The hawk would take it.':'')
    }
  },
  end:'The heron has found its own kind. The hawk makes one more circuit of the Mere. A keeper is waiting under the tree with a net.',
  choices:[
    ['Set up a nursery on the island','The keeper takes the net away and comes back with a punt. By the following spring there are sixteen of the tall grey birds fishing off the stern.','fish',2],
    ['Keep a path for the hawk','The guide takes the keeper back to the place where it turns. There are two extraordinary yellow faces looking down at you from a heap of sticks.','herb',2]
  ]
}
