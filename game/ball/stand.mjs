import {names,shots} from './hand.mjs'
import {people} from './people.mjs'

// Read the last successful Firkin coach, or use local subscribers. No
// visiting module required. Each shout changes the current rally only.
const fans={
  net:['Nettle','Pass the dipper','Refill your breath to 4.',s=>s.a=4],
  oat:['Oates','Run a decoy','Lure their feet to the end nearest the ball.',s=>s.y=s.x<=5?1:9],
  lin:['Linnet','Ring the interval','Get a fresh copy of your own trick.',(s,g)=>s.f=g.glove],
  jaw:['Jaw','Lean on the rail','Knock 2 breath off their reserve.',s=>s.b=Math.max(0,s.b-2)],
  ros:['Rosamund','Take a wax impression','Copy their opening trick.',(s,g)=>s.f=g.id],
  reed:['Reed','Call the tide','Pull them to 5 and take 1 of their breath.',s=>{s.y=5;s.b=Math.max(0,s.b-1)}],
  war:['Warril','Slip the bolt','Arm Latch and restore 2 breath.',s=>{s.f=3;s.a=Math.min(4,s.a+2)}],
  pet:['Petrich','Fold up the bridge','Take away their trick and 1 breath.',s=>{s.g=-1;s.b=Math.max(0,s.b-1)}],
  lolo:['Lolo','Shake out the sheet','Borrow Long arm and restore 1 breath.',s=>{s.f=0;s.a=Math.min(4,s.a+1)}],
  vey:['Vey','Lock the glove box','Remove their trick and restore yours.',(s,g)=>{s.g=-1;s.f=g.glove}],
  dott:['Dott','Blow a bubble','Arm Hammer with a full 4 breath.',s=>{s.f=5;s.a=4}],
  bram:['Bram','Offer a chair','Restore 3 breath and keep your feet.',s=>s.a=Math.min(4,s.a+3)],
  cress:['Cress','Flip a penny','Borrow Bully. It costs them a breath to catch the coin.',s=>{s.f=4;s.b=Math.max(0,s.b-1)}],
  bess:['Bess Salt','Strike the hour','Arm Kill and silence their trick.',s=>{s.f=1;s.g=-1}],
  end:['Both stands','Make them wave','Send their feet to the end furthest from the ball.',s=>s.y=s.x<5?9:1]
}
const contracts=[
  ['Bolt cutters','Win two points by leaving no reply.',g=>g.traps,2],
  ['Six of the best','Win a rally at least six strokes long.',g=>Math.max(0,g.longest-1),6],
  ['Over the rail','Score by sending two shots out of reach.',g=>g.wide,2],
  ['The glove show','Use three tricks.',g=>g.flourish,3],
  ['Go the distance','Win points on at least three different shutters.',g=>g.endings.length,3],
  ['A good hand','Save at least two shouts for the end.',g=>g.fans.length,2]
]
const backing=c=>{
  const away=c.state.flags.inn?.fans?.filter(k=>Object.hasOwn(fans,k))
  return away?.length===3?away:['lolo','vey','dott']
}
export const canHost=c=>c.done('inn:coach')||c.f.played>=3
export function standScene(c){
  const f=c.f
  return 'The Firkin board · '+f.wagers.length+'/6 ribbons. Win and meet the posted request to earn a ribbon. One shout per supporter per match.\n\n'+backing(c).map(k=>fans[k][0]+' · '+fans[k][2]).join('\n')+'\n\nBring a different stand by driving the away coach from the Firkin Taproom in Brackenford.'
}
export function standActions(c,add,start){
  const f=c.f
  contracts.forEach(([name,hint],i)=>{
    const p=people[i]
    add('fixture'+i,name+' · '+p.name+(f.wagers.includes(i)?' ✓':''),{hint:hint+' Win the match to 3 as well. 5 coin bonus.'},()=>{
      start(c,i,'crowd',p.form,3)
      const g=f.match
      g.fans=backing(c).slice();g.glove=f.skill;g.endings=[];g.wide=0
      const pick=c.state.flags.inn?.forks?.[6]
      if(pick===1)g.fans.push('end')
      if(pick===2)g.extraLet=true
      c.log('The stand stamps in unison. '+hint)
    })
  })
}
export function standLine(g){
  if(!g.fans)return ''
  const [,hint,progress,target]=contracts[g.id]
  return hint+' '+progress(g)+'/'+target+' · '+g.fans.length+' shouts left.'
}
export function shouts(c,add,g){
  if(!g.fans)return
  for(const id of g.fans){
    const [who,label,hint,effect]=fans[id]
    const next={...g.s}
    effect(next,g)
    const disabled=!shots(next).length?'Would strand you':JSON.stringify(next)===JSON.stringify(g.s)?'No change':''
    add('shout'+id,who+' · '+label,{group:'Away end · once each',hours:0,hint,disabled},()=>{
      g.s=next;g.threats=null;g.fans.splice(g.fans.indexOf(id),1)
      g.help=who+' · '+hint+(next.f>=0?' '+names[next.f]+' ready.':'')
      c.log(g.help)
    })
  }
}
export function payStand(c,g){
  const f=c.f,[name,,progress,target]=contracts[g.id]
  if(progress(g)<target)return c.log('A win on the board. The stand still wants its '+name+' ribbon.')
  c.give('coin',5)
  if(!f.wagers.includes(g.id))f.wagers.push(g.id)
  c.log('A strip of red and white checks tumbles down. '+name+'. 5 coin from the hat. Take the ribbon to the Firkin away coach for a choice of road tricks.')
  if(!c.done('ball:ribbon')){c.mark('ribbon','The away end remembers');c.give('ballRibbon')}
  if(f.wagers.length===6&&!c.done('ball:stand')){
    c.mark('stand','Every strip on the rail');c.give('ballFlag')
    c.log('They tie six strips to a piece of cane. When you raise it to the rail a cheer goes up, first here, and then faintly and at a great distance, in a taproom six roads away.')
  }
}
