import {board,commands,advance,compass} from './floor.mjs'
import {positions} from './cargo.mjs'

// Build the ticket from a legal walk. No search or solver needed during play.
const faces=[
  ['Clover','Ash','An old porter and his talking knee. They have been carrying each other up and down the stair since the day of the fire.','The porter walks off with a little stick. Every few steps it reminds him to slow down.'],
  ['Mrs Hull','Petal','A mother and her pet squall. She keeps it in a jam jar when they’re out in company.','You see the two of them go down to the strand, the one in a big hat with ribbons and the other trying to get it off.'],
  ['Tip','Odds','A pair of dice from a debtor’s pocket. Each is convinced the other one is loaded.','Two sixes. They stop arguing at once.'],
  ['Pollen','Wool','The last bee and the first sheep of a small and distant island. Their inns have sent for them.','The landlord of the Apiary counts the legs as they come out. Eight will just do.'],
  ['Ant','Hill','A green soldier and her home on the march. Someone has saddled the latter.','An army of one climbs on and heads for the frontier.'],
  ['Lip','Teeth','A whistler from Rimhaven is looking for work. It’s been a while since he performed with all his parts.','They give you the high thin call that brings the trawl fleet home at dawn.']
]
const headings=['N','E','S','W']
function ticket(c,pair){
  const [a,b,story,end]=pair
  const start=c.pick(positions),other=c.pick(positions.filter(n=>n!==start))
  const s={name:'Passage for two',story,end,time:8,walk:[[a,start,c.pick(headings),'NESW'],[b,other,c.pick(headings),'NESW']]}
  let z=board(s)
  const tracks=[[],[]]
  for(let turn=1;turn<=8;turn++){
    const options=commands.map(a=>advance(s,z,a)).filter(v=>!v.loss&&(!v.people.some(x=>!x.p)||turn>=4))
    if(!options.length)return null
    const exits=options.filter(v=>v.people.filter(x=>x.p).length<z.people.filter(x=>x.p).length)
    z=c.pick(exits.length?exits:options)
    z.people.forEach((x,i)=>{if(x.p)tracks[i].push(x.p)})
    if(z.won){
      s.time=turn+1
      s.meet=z.together
      s.avoid=!z.together
      s.walk.forEach((w,i)=>{
        w[3]=compass[z.people[i].d]
        const track=tracks[i]
        const k=c.rand(track.length-1)
        w.push(track[k]===track[k+1]?[track[k]]:track.slice(k,k+2))
      })
      return s
    }
  }
  return null
}
export function charter(c){
  const pair=c.pick(faces)
  for(let trial=0;trial<8;trial++){
    const draw=ticket(c,pair)
    if(draw)return draw
  }
  return {name:'Passage for two',story:pair[2],end:pair[3],time:7,walk:[[pair[0],6,'W','N',[2]],[pair[1],8,'W','E',[1]]],water:[7],avoid:true}
}
