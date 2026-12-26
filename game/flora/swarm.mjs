// The keeper's box is the original holding object. Travelling counts one
// forage beat on landing. A separate wild swarm paints a ring of flavours.
import {land,records} from './book.mjs'
import {read,save,apiary,insects} from './land.mjs'
import {weather} from '../weather/climate.mjs'
import {ripe} from './keel.mjs'

const tastes={s:'sun',r:'rain',b:'bark',m:'malt'}
const names=ring=>ring.split('').map(k=>tastes[k]).join(' · ')
const circles=[
  ['rbs','Boatman’s breakfast','A little salt comes through at the end. Doll breaks a knife spreading it.','floraFeast',1],
  ['smbr','All Saints','All the wood in the boat smells of autumn. A man waiting for the ferry asks to buy the entire comb for a funeral.','coin',16],
  ['rsrs','Skipping stones','The children drop little amber stones into water and fish them out again twice the size.','floraGraft',3],
  ['brmbs','Home in the snow','There are snowflakes in the bottom of the jar which never melt. The old queen shakes herself free. “Time,” Doll says.','floraFeast',3]
]
const taste=s=>s.water>=3?'r':s.cover>=3?'b':s.cover<=1?'s':'m'
const match=(ring,recipe)=>ring.length===recipe.length&&(ring+ring).includes(recipe)
function flight(c,k){
  const b=c.f.barge
  const s=read(c,k), w=weather(c,k)
  const field=taste(s)
  let stock=0
  if(b.hive){
    const site={...s,brood:b.hive,plots:[...s.plots,...b.deck]}
    stock=Math.min(6-b.hive.stock,apiary(k,site,w,c.hour).n)
  }
  return {field,stock}
}
export function hiveHint(c,k){
  const b=c.f.barge
  if(!b.hive&&!b.queen)return ''
  if(k){
    const {field,stock}=flight(c,k)
    return [b.queen&&!b.lid?tastes[field]+'.':'',b.hive?'Box +'+stock+'.':''].filter(Boolean).join(' ')
  }
  return [b.hive?insects[b.hive.type][0]+' '+b.hive.stock+'/6':'',b.queen?'Comb · '+(names(b.nectar)||'empty')+(b.lid?' (closed)':''):''].filter(Boolean).join(' · ')
}
export function hiveBeat(c,k){
  const b=c.f.barge
  if(!b.hive&&!b.queen)return
  const {field,stock}=flight(c,k)
  if(b.hive)b.hive.stock+=stock
  if(b.queen&&!b.lid){
    b.nectar=(b.nectar+field).slice(-5)
    const ready=circles.find(([r])=>match(b.nectar,r))
    c.log('The wild swarm brings in '+tastes[field]+'.'+(ready?' A ring of '+ready[1]+'. Jar it before the next passage, or shut the comb.':''))
  }
}
export function swarmScene(c){
  const b=c.f.barge
  return (hiveHint(c)||'The stern locker will take a keeper’s box.')+'\n\nThe keeper’s insects forage once per arrival, including on suitable deck beds. Set the box down at any empty holding and collect from it there.\n\n'+(!b.queen?
    'A solitary queen waits under the skiff. Her workers will make a honey tasting of the places you’ve been. They live outside the locker.':
    'The wild bees keep the last five tastes. Rain at damp or flooded banks. Otherwise bark in shade or dark, sun on sunny or open ground, malt in speckled light. Start anywhere in a ring and keep the order.\n'+circles.map(([r,label])=>(b.honey.includes(r)?'✓ ':'')+label+' · '+names(r)).join('\n'))
}
export function swarmActions(c,add,s){
  const b=c.f.barge,group='Moving insects'
  if(s.brood||b.hive){
    const action=b.hive?s.brood?'Exchange the boxes':'Put the keeper’s box ashore':'Load the keeper’s box'
    add('moveBox',action,{group,hint:'Move living stock, honey and any named run together.'},()=>{
      const old=s.brood
      s.brood=b.hive||null
      b.hive=old
      save(c,s)
      c.log('The keepers fix a damp net over the flight hole and carry the box by its legs. It is heavier at one end.')
      if(s.brood&&s.brood.stock===6)c.mark('fullbox','Delivered a full travelling insect stand')
    })
  }else add('boxHelp','Arrange a keeper’s box on shore',{hours:0,group,hint:'Rear insects here before loading.'},()=>{
    c.f.panel='stock'
    c.log('You go down the gangway to the keeper’s stand.')
  })
  if(!b.queen){
    add('queen','Put out a comb for the wild queen',{group,hint:'Keep a five-taste honey ring on every journey.'},()=>{
      b.queen=true;b.honey=[];b.nectar=''
      c.log('Doll hangs a bit of old comb from the rail. Within minutes the air above the boat looks like brown rain. “She went overseas once on a child’s hat,” says Doll. “Watch for her coming back with the first taste.”')
    })
    return
  }
  add('lid',b.lid?'Let the wild bees out':'Shut the wild comb',{group,hours:0,hint:'Pause or resume new tastes. Keeps the ring.'},()=>{
    b.lid=!b.lid
    c.log(b.lid?'You slip a tile over the comb.':'You lift the tile. The queen yawns.')
  })
  if(b.nectar){
    add('trim','Cut off the oldest taste',{group,hours:0,hint:names(b.nectar.slice(1))||'Empty the comb.'},()=>{
      b.nectar=b.nectar.slice(1)
      c.log('A thin little curl of wax falls into the water.')
    })
    if(b.nectar.length>=3){
      const recipe=circles.find(([r])=>match(b.nectar,r))
      const [key,title,text,item,q]=recipe||['','traveller’s blend','The honey has a coarser grain than usual. It will keep.','floraHoney',1]
      add('jar','Bottle '+title,{group,hint:'Empty the ring for '+c.item(item).name+' ×'+q+'. Journey honey ripens a deck bed.'},()=>{
        c.give(item,q)
        c.log(text)
        if(key&&!b.honey.includes(key)){
          b.honey.push(key)
          c.xp('wild',2)
          if(b.honey.length===4){
            c.mark('comb','Kept the wild queen through all four dances')
            c.log('The young queen comes to the rail holding a yellow thread between her feet. Tie the far end to any bank. She’ll seed the place with wild bees and never miss a landing.')
          }
        }
        b.nectar=''
      })
    }
  }
  if(b.honey.length===4&&!s.work.wildHive){
    add('colony','Leave a daughter swarm on this bank',{group,cost:{floraHoney:1},hint:'Permanent local pollination, including when the keeper’s box is empty.'},()=>{
      s.work.wildHive=true
      save(c,s)
      c.log('A daughter follows the thread. Her escort is so thick it throws a patch of moving shade on the ground.')
    })
  }
}
