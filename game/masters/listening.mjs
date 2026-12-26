// The concealed marble really participates in the same shot as a match.
// Players may inspect the partitions before spending a trial on a probe.
import {boards,shoot,newTable,bulbs,name,stroke,mark,layout,lights} from './ring.mjs'

const probes=[[0,1],[0,4],[0,-4],[1,-4],[2,4],[0,2],[0,-1]]
const key=i=>mark(probes[i][0])+stroke(probes[i][1])
const title=p=>p.map(name).join(', ')
function rig(k){
  const t=newTable({...boards[0],men:[1,4,10,3,6,8]},[k,'clay','clay','clay','clay','clay'])
  t.w[2]=2;t.w[11]=2
  return t
}
const result=(k,j)=>shoot(rig(k),...probes[j]).t
const code=t=>t.men.join('/')+':'+t.w.join('')
function groups(pool,j){
  const map=new Map()
  for(const k of pool){
    const t=result(k,j),s=code(t)
    if(!map.has(s))map.set(s,{t,list:[]})
    map.get(s).list.push(k)
  }
  return Array.from(map.values())
}
const cases=[
  {
    pool:['clay','top','lead','bird','gilt','wick'],answer:'top',limit:2,
    start:'Beat has six black bags laid out on a cloth. “Bell says the loose board at Milk Street made his ball come back at him. Have a play with it. Keep the wrapping on. If you can tell us why it turned we can stop him tearing up the stairs.”',
    end:'Bell cracks a little vein of copper out of the glass. “One of my own,” admits Beat. “I made it as a present. I did tell him what it did. He had his ear on the table at the time.”'
  },{
    pool:['wick','gilt','pearl','smoke','dye','dawn','clay','cat'],answer:'dawn',limit:2,
    start:'A bag tied with a plait of red hair. “Belongs to the girls in the kitchen,” says Beat. “Either their plain ball’s got a little sun inside it or they’ve got a third sister up there in the rafters lighting lamps.”',
    end:'Morning. A fine seam in the side of it opens when Beat puts her ear to the glass. Someone inside is calling through a long iron tube. The little voice says “Breakfast!” so loudly she has to sit down.'
  },{
    pool:Object.keys(bulbs),limit:3,
    start:'A tray of eggs with their insides blown out. Beat slips one over a fresh marble. “When the boys on the boats are learning to sound for depth we tie a scarf over their eyes. I never saw why the boy should have to wear it.”',
    end:'She takes the shell away. There’s your own face, turned upside down, with a very good ear on either side of it.'
  }
]
export function openTrial(c){
  const f=c.f,i=Math.min(f.heard,2),q=cases[i]
  f.trial={i,pool:[...q.pool],secret:q.answer||c.pick(q.pool),taps:[],show:-1}
  c.log(q.start)
}
export function trialScene(t){
  const q=cases[t.i]
  if(t.show>=0)return 'Predictions for '+key(t.show)+' · each line is a different sound. Same line means the test cannot tell those patterns apart.\n\n'+
    groups(t.pool,t.show).map(({t,list})=>title(list)+' · '+layout(t)+'. '+lights(t)).join('\n\n')
  return [
    'A is wrapped. Identify it in '+q.limit+' tests. Check the possible results for free. Choose a test that splits the remaining patterns, then listen. Each test starts anew.',
    layout(rig('clay'))+'. All except A are Alley. Blue at 2 and 11. No street tricks.',
    'Possible · '+title(t.pool)+'. Tests '+t.taps.length+'/'+q.limit+' · '+(t.taps.map(key).join(', ')||'none yet')+'.'
  ].join('\n\n')
}
function settle(c,t,outcome){
  const f=c.f,q=cases[t.i]
  const answer=outcome.list[0]
  c.log('Only '+name(answer)+' fits. '+q.end)
  f.heard++
  f.trial=null
  if(f.heard<=3){c.give('coin',4);c.xp('lore',2)}
  if(f.heard===2&&!f.stock.includes('pearl')){
    f.stock.push('pearl');c.log('Beat shows you how to grind Dew.')
  }
  if(f.heard===3){
    c.mark('ear','Named a hidden glass by ear');c.give('mastersEar')
    c.log('Beat puts an ear trumpet in your hand. Carry it to call the next opposing stroke before you play, once each game.')
  }
}
export function trialActions(c,add,t){
  if(t.show>=0){
    const j=t.show
    add('listen','Listen to '+key(j),{hours:0,hint:'Spend a test. Beat crosses off every impossible pattern.'},()=>{
      const outcome=groups(t.pool,j).find(x=>x.list.includes(t.secret))
      t.pool=outcome.list;t.show=-1;t.taps.push(j)
      c.log(key(j)+' · '+layout(outcome.t)+'. '+lights(outcome.t))
      if(t.pool.length===1)settle(c,t,outcome)
      else if(t.taps.length===cases[t.i].limit){
        c.f.trial=null;c.log('Too many ways of making that sound. It was '+name(t.secret)+'. Ask Beat for another trial.')
      }
    })
    add('muted','Check other tests',{hours:0},()=>{t.show=-1;c.log('You don’t touch the glass.')})
    return
  }
  probes.forEach(([i,r],j)=>{
    const buckets=groups(t.pool,j)
    add('probe'+j,'Check '+key(j),{hours:0,group:'Listening tests',hint:'Groups · '+buckets.map(x=>x.list.length).join(' / ')+'. See all predictions before using a test.',
      disabled:buckets.length===1?'All remaining patterns sound the same here.':''},()=>{
      t.show=j;c.log('Beat sets the runners in a row.')
    })
  })
  add('bag','Give back the bag',{hours:0,hint:'Abandon the trial.'},()=>{c.f.trial=null;c.log('She ties the ends up tight.')})
}
