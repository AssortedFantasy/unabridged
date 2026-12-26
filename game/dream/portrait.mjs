// Encore. Read only the opt-in diary, ever at most eight short lines.
// The four selected lines become f.booklet and a way between two stages.
import {keys,figure} from './thread.mjs'
import {draw} from './score.mjs'
const cues=[
  ['Take','Draw 2.','A street vendor gives the conductor her umbrella to hold for a minute. When she looks back he’s away.'],
  ['Hide','Lose 3 noise.','The curtain closes in the middle of a gesture. On the other side you can hear someone finishing it.'],
  ['Give','Gain 6 cover.','Somebody throws a rose to the stage. The little knight throws back a garden.'],
  ['Bite','Gain 5 applause.','The night sky crumples like a biscuit. A noise of somebody sweeping it into a pan.'],
  ['Find','Gain 1 breath.','The horizon starts up on its rollers. From now on the whole world is a travelling show.'],
  ['Name','Score the number of cards in hand.','A girl in a paper ruff walks across carrying a board with the date on it. A little later she comes back crying.'],
  ['Keep','Keep cover one bar and gain 3.','The entire company climbs into a single bed. Watch that long ridge beside the bolster. Something’s about to surface.'],
  ['Spit out','Lose 2 noise and draw a card.','The footlights go out one by one. In a little red pool of light a woman takes the pin out of her hair.']
]
export const lines=c=>c.state.flags.waking?.diary
const choices=b=>Object.keys(b.lines).map(Number).filter(i=>Math.floor(i/4)===b.bar%2&&!b.parts.includes(i))
export function subtitle(b){
  if(b.parts.length>b.bar)return 'Spoken · '+b.lines[b.parts.at(-1)]
  return 'Speak · '+choices(b).map(i=>cues[i][0]+' / '+figure[keys[i%4]]).join(' or ')
}
export function speak(c,add,b,check){
  if(b.parts.length>b.bar)return
  for(const i of choices(b)){
    const [name,effect,direction]=cues[i]
    const exact=b.trace.at(-1)===keys[i%4]
    add('verse'+i,name+(exact?' · +3 applause':' · +2 noise'),{
      hours:0,group:'Speak one line',hint:b.lines[i]+' '+effect,disabled:!exact&&b.prompted?'Match the last image. The prompter has gone.':!exact&&b.noise>=10?'Would wake the house.':''
    },()=>{
      b.parts.push(i)
      if(exact)b.score+=3
      else{b.noise+=2;b.prompted=true}
      if(i===0)draw(c,b,2)
      if(i===1)b.noise=Math.max(0,b.noise-3)
      if(i===2)b.cover+=6
      if(i===3)b.score+=5
      if(i===4)b.breath++
      if(i===5)b.score+=b.hand.length
      if(i===6){b.bank=true;b.cover+=3}
      if(i===7){b.noise=Math.max(0,b.noise-2);draw(c,b,1)}
      c.log('“'+b.lines[i]+'”\n\n'+direction)
      check()
    })
  }
}
export function finishPortrait(c,b){
  const f=c.f
  f.booklet=b.parts.map(i=>b.lines[i]).join('\n')
  f.spoken=[...new Set([...(f.spoken||[]),...b.parts])]
  f.band=null
  c.log(f.booklet+'\n\nAnnet writes the whole thing on a little square of silk to pin inside the hat. The stage door will take you back and forth to the lemon stall now.')
  if(!c.done('dream:playbill')){
    c.mark('playbill','Saw an opera of the life inside a hat');c.xp('lore',3)
  }
  if(f.spoken.length===8&&!c.done('dream:whole')){
    c.mark('whole','Played all eight parts in one small life')
    c.log('Marda puts away the last of the eight parts. “You can tell it backwards now.” At the lemon stall you can swap the two halves of a duet.')
  }
}
