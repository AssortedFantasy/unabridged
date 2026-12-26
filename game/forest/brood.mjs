// A clutch travels down while Skiff travels up. Children use her starting
// position for the crossing. Their lasting river jobs are freely changeable.
const young=['Thimble','Stone','Sail']
const foods=['forestSeed','forestGlass','fish']
const voices=[
  'The little one is asleep, her chin on a raft of floating leaves.',
  'The heavy one holds a round stone in his mouth all the way. He lets it fall with a distinct plop.',
  'The big one opens the crest on her tail and for a second you see the light full through it.'
]
function trip(f,r,i){
  const from=f.young[i]
  if(!from)return null
  const exits=from===3?[1]:from===4?[1,2]:from===5?[2]:[0]
  // Ink can drain into two arms. Follow the gentlest viable water.
  const ways=exits.map(to=>{
    const v=r.split[to][from-(to?to+2:1)]
    const guarded=f.croc===to||f.croc===from
    const ok=v>0&&(guarded||v<=i+1)
    return {from,to,v,guarded,ok}
  })
  return ways.sort((a,b)=>Number(b.ok)-Number(a.ok)||Number(!a.v)-Number(!b.v)||a.v-b.v)[0]
}
export function broodText(f,r,names){
  if(!f.young)return ''
  if(f.homeward)return 'Keepers · '+young.map((s,i)=>s+' at '+names[f.young[i]]).join(', ')+'.'
  return 'Downriver · '+young.map((s,i)=>{
    const t=trip(f,r,i)
    if(!t)return s+' home'
    return s+' ('+(i+1)+') '+names[t.from]+(t.ok?' → '+names[t.to]+(t.guarded?' with Skiff':''):' held')
  }).join(' · ')+'.\nEach swims down one wet arm up to the number shown. Skiff at either end before a surge lets them brave any current.'
}
export function drift(c,r,names){
  const f=c.f
  if(!f.young||f.homeward)return
  f.swims++
  young.forEach((s,i)=>{
    const t=trip(f,r,i)
    if(!t?.ok)return
    f.young[i]=t.to
    c.log(s+' reaches '+names[t.to]+'. '+voices[i])
  })
  if(f.young.every(x=>!x)){
    f.homeward=true
    c.mark('brood','Brought Skiff’s hatchlings down to the estuary')
    c.xp('wild',3)
    c.log('The three little heads come round the wall. A school of silver fish breaks around them. “So it’s here we’ll have to put the nursery,” says the ferryman.\n\nThe young know the way now. Invite one to mind any upper bed and it will break the crust for you whenever the water rises.')
    if(f.swims===2){
      c.mark('twice','Brought the brood home in two surges')
      c.give('forestLaunch')
      c.log('Not one missed stroke. The ferryman pushes off a coracle for you, the little round boat of a visiting prince. Even sitting down you feel taller.')
    }
  }
}
export function tend(f,shells,names,c){
  if(!f.homeward)return
  f.young.forEach((k,i)=>{
    if(k&&shells[k]===4){
      shells[k]=2
      if(c){
        c.give(foods[i])
        c.log(young[i]+' breaks the crust at '+names[k]+' and paddles over with a present. '+c.item(foods[i]).name+' ×1.')
      }
    }
  })
}
export function invite(c,add,i){
  const f=c.f
  if(!f.homeward)return
  const k=f.young.indexOf(i),group='Skiff’s family'
  if(k>=0){
    add('nursery','Send '+young[k]+' home',{group,hours:0,hint:'Leave the bed untended.'},()=>{
      f.young[k]=0
      c.log('The little keeper paddles away, grumbling audibly all the way down the slide.')
    })
  }
  young.forEach((s,j)=>{
    if(k===j)return
    add('keep'+j,'Invite '+s+' to this bed',{group,hint:'Move here from any bank. '+(k>=0?'Send '+young[k]+' home. ':'')+'After Skiff feeds, break 4 layers down to 2 for '+c.item(foods[j]).name.toLowerCase()+'.'},()=>{
      if(k>=0)f.young[k]=0
      f.young[j]=i
      c.log('You thrash the water with a stick. '+s+' arrives at a most impressive speed and settles in a patch of mottled light under the pipe.')
    })
  })
}
export function hatch(c,add){
  if(c.f.young)return
  add('hatch','Follow the three stragglers',{group:'Egg Bank',hint:'Help Skiff’s hatchlings swim back down the river. No deadline. Bring them home in two surges for a boat.'},()=>{
    c.f.young=[3,4,5]
    c.f.swims=0
    c.log('Three hatchlings have gone off on their own. You find them in the three mouths of the river on the underside of the sea. Thimble in Bell can face one stream, Stone in Ink two, Sail in Fan three.\n\nSet the forks from below. Skiff can help them through any wet arm if she starts the surge at either end. Even tethered, that old jaw makes a fine breakwater.')
  })
}
