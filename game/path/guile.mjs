// Practice belongs to a calling and place, unlike recognition, which deeds
// reset. Keep just the best result. Travelling and changing jobs never erase it.
const key=(c,at)=>c.job+':'+at
const best=(c,at)=>c.f.practice[key(c,at)]||0
export function lesson(c,score,at=c.at){
  const gain=score-best(c,at)
  return gain>0?' +'+gain+' Guile XP.':''
}
export function practise(c,score,at=c.at){
  const gain=score-best(c,at)
  if(gain<=0)return
  c.f.practice[key(c,at)]=score
  c.xp('guile',gain)
}

// The locals offer different bargains. Learning a disguise is the one way
// to work the same crowd again without waiting for a deed or another rank.
const buckle={
  opening:'A child beside you holds out your belt buckle. You never felt it go.',
  label:'Learn how the child stole your buckle',hours:1,cost:{coin:3},
  effect:'“Watch my little finger.” You do. She takes your buckle again. On the third try you watch her shoulder instead. She gives you a long, appraising look and hands it back.'
}
const tailor={
  opening:'The tailor calls out your height, the colour of your coat and the number of buttons. “Want a fresh start?”',
  label:'Learn to turn a coat',hours:2,cost:{cloth:1},
  effect:'You go in through the shop door and come out through the window. A man on the step asks if you’ve seen a thief go by. You give him a very good description.'
}
const landing={
  opening:'A woman on the quay hooks a purse on the end of a pole, swings it round and drops it straight back in its owner’s pocket.',
  label:'Work the landing with the pole thief',hours:4,
  effect:'The trick is to let the boat do the work. At low water you can reach the pockets on the deck below. She lets you take the next boat alone.'
}
const watch={
  opening:'A man with a whistle asks you to show his recruits how you did it. “You should see the wages,” he says. “There’s no future in a whistle.”',
  label:'Drill the watch against pickpockets',hours:3,
  effect:'They show you the hold for a caught wrist and you show them how to take a ring off the hand that holds it. By the end of the drill everyone’s fingers are sore.'
}
function teacher(at){
  if(['market','free','vine','brass','red'].includes(at))return tailor
  if(['quay','still','rim','jade','ink'].includes(at))return landing
  return at==='inn'?buckle:watch
}
export function lift(c){
  if(!best(c,c.at))c.log(teacher(c.at).opening+' Look in Training.')
  practise(c,2)
}
export function crowd(c,add,rank){
  const n=c.f.thefts[c.at]||0
  // Mastery can clear recognition on the very lift that earns this lesson.
  if(best(c,c.at)===2){
    const t=teacher(c.at),{hours,cost}=t
    const bonus=t===watch?' +1 Blade XP.':t===landing?' Work another crowd immediately afterwards.':''
    const risk=t===tailor?'A disguise gives you a fresh start here.':'Everyone here will know your face until your next deed.'
    add('pupil',t.label,{hours,cost,hint:risk+lesson(c,5)+bonus},()=>{
      c.f.thefts[c.at]=t===tailor?0:2
      if(t===watch)c.xp('blade')
      if(t===landing)c.f.due=0
      practise(c,5)
      c.log(t.effect)
    })
  }
  return n>=(rank>=6?2:1)
    ?' They know your face. Another attempt pays nothing and deals 7 damage before guard.'
    :' This lift pays '+(rank>=9?20:7)+' coin.'+lesson(c,2)
}

// An improved run to the same destination earns only the difference.
export const runScore=stops=>1+Math.floor(stops/3)
export function runHint(c,stops){
  const score=runScore(stops),next=Math.max(score,best(c,c.at))*3
  return lesson(c,score)+(next<=12?' Next lesson here at '+next+' stops.':'')
}
export const dealScore=price=>price>=12?3:price>=6?2:1
