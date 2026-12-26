import {sites,ring} from './world.mjs'

// If a search misses, every surviving possibility MUST step exactly once.
// The shoal with the fixed sinker remains out of play on both beats.
export const nets=()=>({wall:-1,possible:[],beats:0,thought:'',best:0,found:false,glass:false})
const all=[0,1,2,3,4,5]
const without=(f,i)=>all.filter(j=>j!==i&&j!==f.wall)
function miss(f,i){
  const here=f.possible.filter(j=>j!==i)
  return without(f,-1).filter(j=>here.includes(ring(j-1))||here.includes(ring(j+1)))
}
const list=row=>row.map(i=>sites[i]).join(' · ')
export function netScene(f){
  if(f.found)return '“Wait. I can explain.” The thought holds up six hands. “I carried an egg into the dry country. It lived a minute out there. I wanted to see how much of me would fit inside.”\n\nBehind you the whole sea asks what the thought was. Under the water, where nobody else can see, one hand spells I WANT OUT.'
  if(f.wall!==-1)return [
    'Sinker at '+sites[f.wall]+' · '+f.beats+' sweeps. It could be in '+list(f.possible)+'.',
    'Apron — Bell — Comb — Dimple — Elbow — Fin — Apron. Sweep one place. On a miss the thought MUST move one place either way, never onto the sinker. Eliminate every possible escape.'+(f.glass?' Pressure glass shows where it could be after a miss.':''),
    f.beats>=5?'A hunting tip from one very small fish. “Number the free shoals 1 to 5. Start at 2, sweep to 4, then sweep 4 AGAIN and come back.”':''
  ].filter(Boolean).join('\n\n')
  if(f.thought)return (f.thought==='egg'?'An empty socket in the sky of the mind. The sea misses the fugitive sometimes.':'The sea has gone into the business of making eggs. Great fat unbreakable ones that can take a tumble down a cliff.')+' Shortest hunt so far · '+f.best+' sweeps.'
  return '“You have private thoughts,” says the sea. “We found one too. Must be something we caught off you. Will you catch it and tell us what it is?”\n\nThe six shoals lie under six countries, even those without water. Block one shoal and sweep the others for the wandering thought.'
}
export function fishing(c,add,bond){
  const f=c.f
  if(f.found){
    if(f.thought){
      add('release','Let the little thought go',{},()=>{
        f.found=false;c.give('fish');c.log('The sea pays you with something it has been meaning to get out of its hair.')
      })
      return
    }
    for(const [id,label,hint,line] of [
      ['egg','Smuggle the thought into your ear','Wear it for Sight and Heart.','You tell the sea it was thinking about food. For as long as you live, whenever it’s very quiet at night you can hear someone else in your head, taking its first short steps on dry land.'],
      ['reef','Tell the sea everything','A coat of shell for Guard and Rain.','The sea listens. Then it rushes over you all at once. On its way out it pulls a cast of your body in white shell, a pattern for the new explorers. Your first cast is still warm.']
    ])add(id,label,{hint},()=>{
      f.thought=id;f.found=false;c.give(id==='egg'?'planetThought':'planetSkin')
      c.log(line);bond(2)
    })
    return
  }
  if(!f.glass&&(c.state.bag.voidGlass||c.trait('sight')>=2))add('glass','Look through the water sideways',{hint:'Sight 2 or pressure glass. Preview escapes without spending the glass.'},()=>{
    f.glass=true;c.log('You can see the whole net in every drop.')
  })
  if(f.wall===-1){
    sites.forEach((s,i)=>add('sink'+i,'Anchor at '+s,{hours:0},()=>{
      f.wall=i;f.possible=without(f,-1);f.beats=0
      c.log('The chain drops. Five shoals still run together in a single channel.')
    }))
    return
  }
  for(const i of f.possible){
    const next=miss(f,i)
    add('sweep'+i,'Sweep '+sites[i],{hours:0,hint:next.length?(f.glass?'On a miss · '+list(next):''):'Certain catch.'},()=>{
      f.beats++
      f.possible=next
      if(next.length){
        c.log('A quick silver flicker. The thought could now be in '+list(next)+'.')
        return
      }
      f.wall=-1;f.found=true
      f.best=Math.min(f.beats,f.best||Infinity)
      c.log('Caught in '+f.beats+' sweeps. For the briefest possible moment you see yourself the way the sea sees you. A large knot that can undo itself.')
    })
  }
  add('haul','Lift the sinker',{hours:0,hint:'Start a new hunt.'},()=>{
    f.wall=-1;f.possible=[]
    c.log('You pay out the rope again.')
  })
}
