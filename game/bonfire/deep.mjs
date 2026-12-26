// Pulling a knot trades the two adjacent lines between singular and plural.
// The number of singular lines stays even, including across the seam.
const chapters=[
  {
    title:'The summer of the red rain',bits:'01010',
    begin:'Five knots in a circle round your ankle. Speak into one of them. “We.” A woman in wet linen rises up beside you. “She,” she corrects you, very gently. “Or you’ll give somebody else my bit.”',
    lines:[
      ['pointed out the red rising over the hill.','A hundred arms, all turned the same way.'],
      ['sat on the last cart and cut the traces.','One knife, one left hand.'],
      ['ran away with the horses.','The whole of Sedge in the road.'],
      ['went back for the sheets upon the line.','The woman in linen has the peg marks on her wrists.'],
      ['watched the first hot drops begin to fall.','Look up and see the open mouths of every one of us.']
    ],
    end:'The sky over the Kettle let go. It was raining molten iron. There was a woman on the cart who washed sheets for other people. Her name in the parish book is Goose. She could ill afford to lose the sheets.'
  },
  {
    title:'The first dance',bits:'10100',
    begin:'Black pocks in the linen. Still hot. She pulls the cloth right up over your head. “I want you to know exactly how it was.”',
    lines:[
      ['tied a sheet to the skull on the bleaching post.','Goose is the only one tall enough.'],
      ['cried out like small birds in a chimney.','Inside the chimney there are sixty throats.'],
      ['blew through the two holes in the bone.','One long breath. The woman has a flute player’s mouth.'],
      ['got in under the first wet sheet.','Twenty to the left, forty to the right.'],
      ['danced for dear life to the well.','The entire parish, covered all over with little holes.']
    ],
    end:'The linen kept off the rain. Under it you had to move exactly like your neighbour. Left foot, right foot. The more perfectly everybody put their foot out, the more you could feel your neighbour’s foot at the end of your leg. Somewhere along there a horse came into the world.'
  },
  {
    title:'The bottom of the well',bits:'11011',
    begin:'She holds both hands out to show you. “People are so very fond of the bit where somebody dies.”',
    lines:[
      ['got into the buoy cradle.','Goose worked on the river before she married.'],
      ['was let down the well.','One woman singing as the rope went round.','were let down the well.'],
      ['lowered empty jugs on strings.','A different string for every house.'],
      ['filled the jugs to wet the sheets again.','Only Goose had a foot on the water.'],
      ['lived to be ninety and danced every year.','She is counting on the toes of both feet now.']
    ],
    end:'“Nobody in the well, then?”\n\n“Not when the rain stopped,” Goose says. “They laid me out in the best room fifty years later. I lay there until I heard the Bell and then I was down here in the cradle. I suppose this is where I was happiest. All that dreadful day and every single thing I did was the right thing to do.”'
  }
]
const first='00000'
const read=(r,b,i)=>b[i]==='1'?'She '+r[0]:'We '+(r[2]||r[0])
export function deepScene(c){
  const {verse:v,word:b}=c.f,a=chapters[v]
  if(!a)return c.f.goose?'A thin mattress in the dry stone chamber. The little patter of iron rain high overhead. A jug with a new string.':
    'The water is as warm as the skin inside your elbow. “The one you’re dancing with upstairs is no relation,” says Goose. “She’s the bit that happened BETWEEN us.”'
  return a.title+'\n\n'+a.begin+'\n\n'+a.lines.map((r,i)=>(i+1)+'   '+read(r,b,i)).join('\n')+
    '\n\nPull a knot to change both neighbouring lines between She and We. The last joins the first. Feel the cloth for clues.'
}
export function deep(c,add){
  const f=c.f,a=chapters[f.verse],b=f.word
  if(a){
    for(let i=0;i<5;i++){
      const j=(i+1)%5
      const next=[...b].map((x,k)=>k===i||k===j?x==='1'?'0':'1':x).join('')
      add('knot'+i,'Pull '+(i+1)+' and '+(j+1),{hours:0,hint:read(a.lines[i],next,i)+' '+read(a.lines[j],next,j)},()=>{
        f.word=next
        c.log(read(a.lines[i],next,i)+' '+read(a.lines[j],next,j))
      })
    }
    add('cloth','Feel the cloth',{hours:0},()=>{
      c.log(a.lines.map((r,i)=>(i+1)+'   '+r[1]).join('\n'))
      if(c.rank('lore')>=3||c.trait('focus')>=2||c.done('grief:weave')){
        const i=[...b].findIndex((x,k)=>x!==a.bits[k])
        if(i>=0)c.log('The first loose thread runs out of line '+(i+1)+'.')
      }
    })
    add('recite','Speak it through',{hours:0},()=>{
      if(b!==a.bits){
        const n=[...b].filter((x,k)=>x!==a.bits[k]).length
        c.log('“No, wait. '+(n===2?'Two':'Four')+' lines are in the wrong hands.” Goose guides your fingers back to the cloth.')
        return
      }
      c.log(a.end);f.word=first;f.verse++
      c.xp('lore',1)
      if(f.verse===3)c.mark('rain','Heard how the mare came into the world')
    })
  }else if(!f.goose){
    add('above','Fetch Goose up to the dance',{hint:'Permanent. Add the voice of Goose to the races. She leaves you a wet sheet.'},()=>{
      f.goose='above';c.give('bonfireSheet')
      c.log('When the bucket reaches the top a woman as long as a clothesline steps out. Four people recognise her. All of them know perfectly well that she’s dead. One of them gives her a tremendous slap on the back.\n\nYou will find her under the skirt at the start of each race. She can hold the judges one extra figure.')
    })
    add('below','Lower a lamp and a book',{hint:'Permanent. Keep her room here. Learn to draw iron rain at the well.'},()=>{
      f.goose='below';c.give('bonfireJug')
      c.log('You pull the bucket up in the morning. In it a little iron trout as bright as a needle. Down goes a letter. Up comes a perfectly hot, perfectly sharp knife. She is here for as long as she likes. You can draw iron from the well at the stile.')
      c.give('knife')
    })
  } else add('againRain','Read the full account',{hours:0},()=>c.log(chapters.map(k=>k.end).join('\n\n')))
  add('rise','Climb out by the rope',{hours:0},()=>{
    c.move('bonfireMare');c.log('Now the roaring in your ears turns into a crowd. You come up among all the legs.')
  })
}
