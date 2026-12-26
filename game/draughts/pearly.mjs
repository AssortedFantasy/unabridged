// Two pieces of the same correspondence. The player's problem may replace
// the lost last move. No delivery marker at the vineyard before taking it.
import {moveName,legal,shove,score} from './board.mjs'
export function letter(c,add){
  const f=c.f
  if(f.letter||(!c.done('cards:answer')&&!f.solved.includes(7)))return
  add('askPearl','Ask about Pearly’s father',{group:'Crow Court',hours:0,
    hint:'Carry a letter into the Red Cantons. Solve Four to shut or publish a problem before you deliver it.'},()=>{
    f.letter='carry'
    c.log('“When I was nine I locked my father in the house so he couldn’t go out to play. Next morning I found the door unbolted. Three fellows from the court had helped him take it off its hinges.”')
    c.log('She holds the envelope to the light. “He’s been sending me the same game for twenty years. In all that time I haven’t sent him a single move.” She gives you a comb with the address scratched on the teeth. A vineyard in the Red Cantons.')
  })
}
export function father(c,add){
  const f=c.f
  if(f.letter!=='carry')return
  const group='Pearly’s letter'
  add('seeBunt','Find Mr Bunt by the vines',{group,hours:0},()=>{
    c.log('A man is asleep in a chair with a key tied around his neck. “Midnight,” he says when you show him the comb. “I was back by midnight. She knows I was.” He looks at you, furiously awake now. “How much of your life can you spend waiting to go back five minutes?”')
  })
  add('endBunt','Show him the winning line',{group,hours:1,hint:'Finish their game. Once per solo game, see the real reply to any push. Permanent.',
    disabled:f.solved.includes(7)?'':'Solve Four to shut at the study bench.'},()=>{
    f.letter='home'
    c.mark('keys','Finished the last game of the Bunts')
    c.log('3→ A↑ 2→ C↑. You do it again, more slowly. “And if she’d played like that I could have been home by ten.” He unties the key. There is a smooth little channel in the back of his neck.')
    c.log('The next time they meet he will have his hand on the knocker for a long time before he remembers he can just go in. He gives you the key to his opening book.')
  })
  add('continueBunt','Enclose your own problem',{group,hours:1,hint:'Give them a correspondence of their own. Collect double reader payments at the bench. Permanent.',
    disabled:f.print?'':'Print a problem of your own.'},()=>{
    f.letter='post'
    c.mark('penfriends','Started a second correspondence for the Bunts')
    c.log('“'+f.print.title+'”. He runs a thumb over the title. At the foot of the sheet he draws a very small picture of himself sitting in his chair. He draws the vineyard, the way to the gate. A second chair.')
    c.log('It takes Pearly a month to send the first answer. After that you can count on one a week, and a second readership all the way down the valley.')
  })
}
// Private preview. Appending the proposed push to a copy matters against
// readers of the last game and against the memory glove.
export function replies(c,g,s,auto){
  g.seen=true
  c.log('Mr Bunt’s notes. '+legal(s).map(m=>{
    const next=shove(s,m)
    const reply=auto({...g,line:g.line+m},next)
    return moveName(m)+' '+moveName(reply,2)+' '+score(shove(next,reply))
  }).join(' · '))
}
