import {heat,sites,ring,plan,standing} from './world.mjs'

// The walk is concurrent with geological time. A cold age is expensive
// even when waiting. Running out doesn't destroy the quest giver.
export const embers=()=>({fire:null,urn:'',torch:0})
function walk(p,t){
  const dest=ring(t.pos+t.dir)
  const hot=heat(p,dest)>=3,cold=heat(p,dest)<=0||p.sea[dest]>0
  const fuel=Math.min(3,t.fuel+(hot?1:cold?-2:-1))
  return {dest,fuel,hot,cold}
}
export function forecast(f){
  const t=f.fire
  if(!t)return
  if(t.pos===t.goal)return 'Dala has reached the grave at '+sites[t.goal]+' · memory '+t.fuel+'/3. Meet her among the Flames.'
  const {dest,fuel}=walk(plan(f).p,t)
  return 'Dala, '+sites[t.pos]+' → '+sites[t.goal]+' · memory '+t.fuel+'/3. Next age '+(t.dir===0?'wait at ':'walk to ')+sites[dest]+' · '+(fuel<0?'her mind will go out.':'memory '+fuel+'/3.')+' Hot restores 1, dry costs 1, wet or cold costs 2.'
}
function grave(c){
  c.log('The six-legged skeleton lies folded in the young rock. On the inside of a rib the flame finds an old grease stain and settles in. Come down to the Flames for the funeral.')
  c.mark('grave','Guided a living flame halfway round the world')
}
export function passenger(c,i,j){
  const t=c.f.fire
  if(t?.pos!==i||i===t.goal||t.dir!==0)return
  t.pos=j
  c.log('The bell rings for the last passenger. Dala climbs out of a drainpipe at '+sites[j]+', all her memories intact.')
  if(j===t.goal)grave(c)
}
export function walkFire(c){
  const f=c.f,t=f.fire
  if(!t||t.pos===t.goal)return
  const {dest,fuel,hot,cold}=walk(f,t)
  const before=t.fuel
  t.pos=dest;t.fuel=fuel
  if(fuel<0){
    f.fire=null
    c.log('At '+sites[dest]+' her fire winks out. For a thousand years the ash behaves just a little like Dala. Her cousins have kept a live coal at home. Speak to the Flames for another walk.')
    return
  }
  if(t.goal===dest){grave(c);return}
  const memory=[
    'She has to draw a little arrow in the ash to remember which way she was going.',
    'She remembers being allowed to light the supper fire all by herself.',
    'With one fine finger of smoke she traces her mother’s handwriting in the air.',
    'She remembers the last line of the letter. “If you do happen to be passing.”'
  ]
  c.log(sites[dest]+'. '+(hot?(before===3?'She runs ahead of you, bright enough to cast a shadow of her own.':memory[fuel]):fuel===0?memory[0]:cold?'She gives up the sound of her mother’s voice to pay for the crossing.':'She forgets all the names of trees.'))
}
export function steering(c,add){
  const t=c.f.fire
  if(!t||t.pos===t.goal)return
  for(const [dir,id,label] of [[1,'right','Walk east'],[-1,'left','Walk west'],[0,'stay','Wait here']]){
    if(t.dir!==dir)add(id,label,{group:'Dala',hours:0,hint:'From next age until changed.'},()=>{t.dir=dir})
  }
  if(t.fuel<3)add('oil','Feed Dala lamp oil',{group:'Dala',cost:{oil:1},hint:'Restore full memory.'},()=>{
    t.fuel=3;c.log('The oily smoke spells out a nursery rhyme.')
  })
}
export function fireScene(f){
  if(f.urn)return f.urn==='coal'?'A pin of fire walks along the ribs, over and over. Every evening Dala comes to meet it.':'A brush of soft grass has sprung up between the ribs. Each year the cousins cut it and carry it into town in their long blue hands.'
  if(f.fire)return forecast(f)
  return '“My mother kept the pilot light of a beast that walked out of our noon and never came back. The grease in its bones will recognise me. I have to go where it died.” Dala draws a circle in the ash. “All the way round to the other side. Will you turn the world with me?”'
}
export function flames(c,add,bond){
  const f=c.f,i=standing(f,0),t=f.fire
  if(f.urn){
    if(f.torch<f.age)add('brush',f.urn==='coal'?'Keep Dala company':'Walk with the grass cutters',{hint:'Once an age. '+(f.urn==='coal'?'Take lamp oil.':'Take fragrant herbs.')},()=>{
      f.torch=f.age;c.give(f.urn==='coal'?'oil':'herb',2)
      c.log(f.urn==='coal'?'You take a rubbing of the messages written in soot. Dala shows you which are jokes.':'You make three bundles, one for the town, one for yourself and one small one to leave where she fell.')
    })
    return
  }
  if(!t){
    for(const [d,id] of [[1,'outEast'],[-1,'outWest']])add(id,'Set out '+(d>0?'east':'west'),{
      disabled:i<0?'Grow Flames to 3 again in a hot strip.':'',
      hint:'Three steps from '+sites[Math.max(i,0)]+' to '+sites[ring(i+3)]+'. A step every age. Shift noon to guide her.'
    },()=>{
      f.fire={pos:i,dir:d,goal:ring(i+3),fuel:c.trait('fire')>=2?3:1}
      c.log('You open a fault the width of a mountain. She hops across like a girl over a puddle. '+forecast(f))
    })
    return
  }
  if(t.pos!==t.goal){steering(c,add);return}
  const funeral=(id,label,hint,text)=>add(id,label,{hint,disabled:id==='coal'&&t.fuel<2?'Needs 2 memories at arrival. Walk again to recover them.':''},()=>{
    f.urn=id;f.fire=null;f.torch=f.age-1
    c.log(text)
    bond(0)
  })
  funeral('coal','Teach her mother to burn again','Keep the tomb lit. A source of oil.','Dala remembers the long opening stroke of her mother’s D. She writes it over and over in the grease until the ink begins to pull the pen along. Two hands in the smoke, writing to one another.')
  funeral('grass','Scatter the last of the grease','Let the tomb go to grass. A source of herbs.','“Good,” says Dala. “She absolutely hated that job.” You watch her pouring the last black drops into the open ground. She stays with you through the first spring.')
  if(t.fuel<2)add('again','Carry a coal home to try again',{hours:0},()=>{
    f.fire=null;c.log('You walk back along the remembered bones.')
  })
}
