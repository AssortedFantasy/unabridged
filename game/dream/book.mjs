import {keys,figure,letters,once,prompt,unique} from './thread.mjs'

// Tam's book: nine blocks. Score every unbroken line, including diagonals.
// Streets may be moved at will even after a charter is granted.
const lines=[
  ['North',0,1,2],['Middle',3,4,5],['South',6,7,8],
  ['West',0,3,6],['Centre',1,4,7],['East',2,5,8],['Slope',0,4,8],['Ridge',2,4,6]
]
const streets={R:'Baths',G:'Roost',T:'Kitchen',D:'Court'}
const trades={
  R:['The warm spring','Three bathers have solemnly pulled the first hot tap together. For the next six months it will be possible to get warm at any time of the day simply by thinking of a certain low doorway on the corner of your street.','herb'],
  G:['The first flight','An immense nest has come together between three tall houses. The first flight out of it is on the eighth of summer when the children drop from the chimneys, naked as the day they were born, into the arms of one another’s parents.','rope'],
  T:['The public dinner','All the best eating is done out of doors in the new town. They say you get more of a bird for your money if you eat it in the air it spent its childhood breathing. At dusk comes the fine collective sound of fifty people putting the bones neatly down.','bread'],
  D:['A place for strangers','The court in the middle of the old quarter is let to newcomers by the week. There is a fountain with the number of unoccupied rooms picked out in brass. For every room taken the five masons put up another. The number has not changed since the town was founded.','cloth']
}
function measure(f) {
  const plan=f.planTown||'.........'
  let open=0,bridges=0
  const laws=[]
  const detail=[]
  for(const [name,a,b,d] of lines){
    const t=plan[a]+plan[b]+plan[d]
    if(t.includes('.'))continue
    if(unique(t)===3){open++;detail.push(name+' market')}
    else if(unique(t)===1){laws.push(t[0]);detail.push(name+' '+streets[t[0]])}
    else if(t[0]===t[2]){bridges++;detail.push(name+' bridge')}
  }
  return {plan,open,bridges,laws,detail,full:!plan.includes('.')}
}
const mark=k=>k==='.'?'–':streets[k]
export function scene(c) {
  const {plan,open,bridges,laws,detail}=measure(c.f)
  const grid=[0,3,6].map(i=>[...plan.slice(i,i+3)].map(mark).join('  ·  ')).join('\n')
  return grid+'\n\nStreet lines '+laws.length+' · Bridges '+bridges+' · Markets '+open+'.\n'+detail.join(' / ')+
    '\n\n'+(c.f.pen?'Writing '+mark(c.f.pen)+'. Pick a square or change the ink.':'Choose an ink to lay out a new district.')+' Count rows, columns and both diagonals. Three the same make a street, matching ends around a different middle a bridge, three different a market.'
}
export function actions(c,add) {
  const f=c.f
  const {plan,open,bridges,laws,full}=measure(f)
  const ask=once(c,add,'The book of possible lives'), pick=prompt(add,'Ink')
  ask('readPlan','Read Tam’s notes','“What shall we do for the people whose lives are finished when they wake? There ought to be a town made the way they are. A place you could live a long time in even if you only ever got this bit at the end of somebody else’s sleep.”\n\nWrite a town into the book. The same rules hold in all directions. Each kind of street can have an opening ceremony once. All changes are free. Charters, once given, stay on the books however much you change the plan.')
  ask('architect','Ask for the old architect’s plan','“Two unbroken streets, one along the top and the other along the bottom. I’d have baths up north and courts down south. That leaves just a bridge to go through the middle row, one point of tooth between two wings. That gives you a market up every side.”')
  for(const k of keys)if(k!==f.pen)pick('pen'+k,figure[k]+' · '+streets[k],'Use the same ink until you change it.',()=>{
    f.pen=k;c.log('You take up a narrow pen and dip it in the '+figure[k]+' ink.')
  })
  if(f.pen){
    for(let j=0;j<9;j++)if(plan[j]!==f.pen){
      const row=['North','Middle','South'][Math.floor(j/3)]
      const label=['West','Centre','East'][j%3]
      add('plot'+j,row+' · '+label,{group:'Write the '+streets[f.pen],hours:0,hint:'Replace '+mark(plan[j])+'.'},()=>{
        f.planTown=plan.slice(0,j)+f.pen+plan.slice(j+1)
        c.log([
          'A man hurries to settle his bill as the masons put up the walls of the shop.',
          'The sand in the hourglass turns a little darker. A whole season has passed in the street.',
          'You can hear the town in the length of the pen if you put the end to your ear.'
        ][j%3])
      })
    }
  }
  for(const k of new Set(laws)){
    const [title,text,id]=trades[k]
    ask('trade'+k,title,text,{hours:1},()=>{c.give(id,3);c.xp('craft')})
  }
  if(full) {
    const charter=unique(laws)>=2&&bridges&&open>=3&&unique(plan)===4
    if(!f.charter)add('charter','Present the town charter',{group:'The book of possible lives',hours:1,disabled:charter?'':'Use all four inks, two different street lines, at least one bridge and three markets.'},()=>{
      f.charter=true;c.mark('charter','A town for people dreamed in passing');c.give('dmStamp')
      c.log('It takes a full minute for the first name to come up through the page. A second pushes up under your hand and a third just misses it. By the end of the hour there are three hundred, of whom you recognise only the child in the kitchen and the woman waiting for you at the baths.\n\nTonight each one goes to sleep confident of being a person in the morning. They let you keep the little brass stamp. Press it on your pillow at the Fox and Firkin to come here.')
    })
    if(bridges>=4)ask('river','Declare a river fair','Some of the market stalls have sails on for the occasion. You go to bed in a back room above a potter’s and wake on the opposite bank. Under the pillow a stone the colour of early morning.',{hours:2},()=>{c.mark('river','Spanned the river four times');c.give('gem')})
    if(open>=6)ask('guild','Admit the Guild of Other People','The guild has been campaigning for years to let children take up their parents’ lives after they go out of use. A trial scheme has run into the ground owing to the number of children who have parents in common. Today a rather small child stands on a chair in the widest market proposing a vote for a system of rotating ancestors.',{hours:2},()=>{c.mark('guild','A city of six markets');c.give('coin',12)})
  }
  if(f.charter&&!f.epilogue)ask('epilogue','Find Tam among the willows',f.town?'On your second visit you find her house by its position relative to the stream. The willows have come on remarkably. In the shade is an old, old woman who invites you to sit. “I’m making the most of these last years while I can,” she says. “Back to being young when I wake up.”':'There is an old woman at the top of the hill tending her flowers. She points to a chair under the willows and you sit in the shade with her. She keeps looking at your face with a little expression of puzzlement and delight. “How very like you I used to be,” she says at last. “How I used to run about from night to night.”',{hours:1},()=>c.xp('heart',3))
  add('close','Close the book',{group:'Leave',hours:0},()=>{c.move('dmHouse');c.log('The road down the spine folds away behind you.')})
}
