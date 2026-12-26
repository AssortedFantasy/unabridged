// Two houses share a floor plan numbered like a page. A step against a wall
// anchors only that walker. The prize latch is a square, not a stopping tile.
export const floors=[
  {
    name:'Two front doors',a:[1,9,3,'5'],b:[3,7,1,'56'],echo:0,
    story:'A pair of black houses rises one storey out of the black water. In the left window you see your own face. In the right the little girl all wrapped in green who came up out of the pot. “I heard you wanted to take me home.”',
    win:'You put your hand through the left door as she puts hers through the right. Around your wrist, for the first time since you came to Stillwater, the pressure of quite ordinary little fingers.'
  },
  {
    name:'The missing stair',a:[7,3,2,'46'],b:[9,1,8,'25'],echo:4,
    story:'A woman has taken a step out of the stair to mend her kitchen table. The girl can see her on her hands and knees underneath it, trying to trim a half inch off the wrong leg. “I think that’s my aunt.”',
    win:'Her aunt sets an extra plate. Then another and another until the legs of the table bow out and there is room for the two of you to go through.'
  },
  {
    name:'The wish for bread',a:[2,7,1,'49'],b:[4,9,6,'57'],echo:1,
    story:'Every time the aunt thinks of a child who has ever gone hungry, a fresh loaf comes down the chimney. At eye height you pass the little black round one she has always liked best. There is a note baked in the bottom of it.',
    win:'“May you never want for anything.” The girl folds the note twice across and fits it under her tongue. “I’m very good at not wanting,” she says.'
  },
  {
    name:'Beds at the bottom of the sea',a:[4,1,9,'57'],b:[7,3,8,'14'],echo:2,
    story:'In the water under each bed a dream is feeding. The one under yours has reached a great size. The girl holds the blanket up so you can see all the people you would have liked to be in the surface of its eye.',
    win:'She pokes your dream in the eye. “That’s better,” she says with satisfaction, when it comes thrashing up into the air. “I wanted to do that.”'
  },
  {
    name:'A house of her own',a:[1,6,7,'35'],b:[8,4,9,'57'],echo:3,spin:true,
    story:'The girl tries wanting something bigger. At once the beams come out of the wall, four of them in a cross. On them the rooms go round like the buckets of a mill. She stretches both hands out. “There. This one.”',
    win:'High over the roof she has made a tiny porch, large enough for a child to sit on and eat a buttered heel of bread. She lets her legs swing through the dark.'
  },
  {
    name:'The seventh house',a:[3,8,1,'46'],b:[1,3,9,'25'],echo:1,spin:true,
    story:'There is one house left over. In it the woman who did the wishing is still making a dress for her little girl. “Don’t tell her it worked,” says the girl. “It’ll only worry her.”',
    win:'You sit on either side of the woman, who goes on sewing. Each of you takes a spare corner of the dress and begins to hem it. After an hour or two the woman lays her own work down and watches with her eyes bright and her lips tight together until you get to the end.'
  },
  {
    name:'A bell under the sun',a:[1,3,9,'58'],b:[6,7,3,'24'],echo:2,spin:true,bell:true,
    story:'Somewhere in the long white grass above the clouds a great animal lowers its head to drink. The bell at its neck goes round in the reflection. A little brass tongue comes out of the water to lick your hand.',
    win:'The little house lifts off the ground. You can watch it for quite a long time before you have to sit down. Two long ropes trail in the still water. They go on making a wake in it for several hours after the house has become a star.'
  }
]
export const compass=['North','East','South','West']
const signs=['same way','quarter right','opposite','quarter left','east and west exchanged']
const stride=(x,d,wall)=>{
  if(d===0&&x<=3||d===2&&x>=7||d===1&&x%3===0||d===3&&x%3===1)return x
  const y=x+[-3,1,3,-1][d]
  return wall.includes(String(y))?x:y
}
export const fresh=s=>({a:s.a[0],b:s.b[0],left:false,right:false,turn:0,one:false})
const side=(n,s,found)=>n===s[1]&&found
const echo=(s,p)=>s.spin?(s.echo+p.turn)%4:s.echo
export function preview(s,p,d,hold=false){
  const q=echo(s,p)
  const e=q===4?(4-d)%4:(d+q)%4
  const a=stride(p.a,d,s.a[3]),b=hold?p.b:stride(p.b,e,s.b[3])
  const left=p.left||a===s.a[2],right=p.right||b===s.b[2]
  const win=side(a,s.a,left)&&side(b,s.b,right)
  return {next:{a,b,left,right,turn:p.turn+1,one:p.one||hold},e,win,
    hint:'You '+a+(left&&!p.left?' take key':'')+' · Girl '+b+(right&&!p.right?' takes key':'')+(win?' · both home':'')}
}
const room=(who,n,data,taken)=>who+' '+n+' → '+data[1]+(taken?' · Key held':' · Key at '+data[2])+' · Walls '+[...data[3]].join(', ')
export function twinScene(c){
  const f=c.f,s=floors[f.stair],p=f.step
  if(!p)return 'Two houses with the same nine rooms. Start with the door. The girl will follow the motion you show her, with certain little differences.'
  return s.name+' · Step '+(p.turn+1)+' · Girl moves '+signs[echo(s,p)]+(s.spin?' then turns right after every move.':'.')+'\n\nRows from the top · 1 2 3 / 4 5 6 / 7 8 9. A wall or edge stops just that walker. Both must pick up their own key and stand at their own door together.\n\n'+room('You',p.a,s.a,p.left)+'\n'+room('Girl',p.b,s.b,p.right)
}
export const available=f=>f.names.length>=3
export const open=c=>available(c.f)||c.done('wrath:drivered')
export const bell=c=>!!c.state.bag.wrathEmber
function finish(c,p){
  const f=c.f,s=floors[f.stair]
  f.step=null;f.undo=[]
  const prior=f.record[f.stair]
  if(!prior||p.turn<prior)f.record[f.stair]=p.turn
  c.log(s.win+'\n\n'+p.turn+' steps. Best · '+f.record[f.stair]+'.')
  if(prior)return
  c.xp('heart',2)
  if(s.bell){
    c.mark('above','Gave the seventh house a place in heaven')
    c.give('curseShoe')
    c.log('A shoe of the child’s size falls into your hand. With the red book on your back wear it to take a second gift in a day. Bring word of the house to the Upper Fire.')
  }else if(f.stair===5){
    c.mark('bless','Put an end to a wish for nothing')
    c.give('curseHem')
    c.log('A piece of the hem has caught on your sleeve. Wear it to have your curse gift at full strength on every paying release. The cattle bell from Amar opens a last door here.')
  }else c.give('curseIvory')
}
export function twins(c,add){
  const f=c.f,s=floors[f.stair],p=f.step,z={group:'Two houses',hours:0}
  if(!p){
    floors.forEach((q,i)=>{
      if(i&&!f.record[i-1]||q.bell&&!bell(c))return
      add('door'+i,q.name,{...z,hint:f.record[i]?'Best · '+f.record[i]+' steps.':'Collect both keys and bring the two walkers home.'},()=>{
        f.stair=i;f.step=fresh(q);f.undo=[];c.log(q.story)
      })
    })
    return
  }
  for(const hold of bell(c)&&!p.one?[false,true]:[false]){
    for(const d of [0,1,2,3]){
      const move=preview(s,p,d,hold)
      add((hold?'alone':'step')+d,compass[d]+(hold?' alone':' · Girl '+compass[move.e]),{hours:0,group:hold?'Ring the bell once':'Walk together',hint:move.hint},()=>{
        f.undo.push(p)
        if(f.undo.length>24)f.undo.shift()
        f.step=move.next
        c.log(move.hint+'.')
        if(move.win)finish(c,move.next)
      })
    }
  }
  if(f.undo.length)add('unstep','Take one step back',z,()=>{
    f.step=f.undo.pop();c.log('For a moment you both walk on the ceilings.')
  })
  add('redo','Start the floor again',z,()=>{f.step=fresh(s);f.undo=[];c.log(s.story)})
  add('outdoor','Leave both houses',z,()=>{f.step=null;f.undo=[];c.log('The two front doors bang shut.')})
}

