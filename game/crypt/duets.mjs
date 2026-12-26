// Two processions, one bell rope. n is the crypt room index. Each score
// gives starts, destinations, optional evidence and the white flight's compass.
// White responses indexed by the six Red commands in stone.mjs.
import {around,dirs,pass} from './stone.mjs'
import {code} from './atlas.mjs'
export const scores=[
 {title:'Two kinds of hunger',red:'Orderly',white:'Cook',start:[0,13],end:[9,1],stars:[12,5],response:[0,3,2,1,4,5],
   intro:'When the postern fell there were two files on the Cut Stair. Men took the wounded up the red flight. Women brought the food down the white. They could hear each other singing through the stone.',
   close:'An orderly takes the broth at the hospital door, and at the cookhouse a woman opens her arms to the same man. Both of them start crying. It has been a very long march.',
   truth:'One bowl from the sappers’ heap. One bowl from Sunday Gate. They fit together at the lip and there is something sealed inside them.'},
 {title:'A bridge on the back',red:'Iss',white:'Loy',start:[20,18],end:[21,26],stars:[16,25],response:[2,1,0,3,4,5],
   intro:'Iss, the engineer, built a bridge on the back of a great animal. His wife Loy made the nameplates. On the base of each tooth she stamped the name of every person who laid a hand on it.',
   close:'They have cut their initials over each other. In the House of the Husband, Loy sits down on the clean bed. She leaves room at the foot for a pair of muddy boots.',
   truth:'The mint paid them in leaves from the orchard. On the back of each wage slip, a measure of breath. The animal was alive when they drove in the last stone.'},
 {title:'Under the flotilla',red:'Steersman',white:'Diver',start:[32,47],end:[42,33],stars:[39,46],response:[2,3,0,1,5,4],
   intro:'A float of keels above a funeral road. When the wind changes the captains can keep their place only by steering dead against a diver far below.',
   close:'A steersman stoops at the blue windows of the House of Air. A diver sits on an upturned keel. A thread of bubbles, fine as a watch chain, joins their mouths.',
   truth:'Each keeps a small diary on a length of polished bone. The sound of their boats striking the reef was followed by a low, unmistakable complaint.'},
 {title:'The first splinter',red:'Spinner',white:'Hunter',start:[48,63],end:[61,50],stars:[52,55],response:[1,2,3,0,4,5],
   intro:'A long splinter from the world’s first bridge lies in the side of the animal. The spinner has the thread. The hunter has the knife. Between them the burning wood.',
   close:'A terrible cry. The birth of a pale, almost transparent animal in the middle of the fire. The spinner cuts the cord with her teeth.',
   truth:'Smoke has darkened the skins of both mother and calf. I draw on the bone with a wet finger. A pair of windows appears, lit from inside.'},
 {title:'Where the road began',red:'Surveyor',white:'Bearer',start:[64,77],end:[76,68],stars:[73,65],response:[0,3,2,1,5,4],
   intro:'A road made by people walking, a sled for those too old to make the journey. On the underside of the sled a tiny animal carrying its house.',
   close:'At the window the surveyor can at last see the shape of the road. The first tracks were left by the beached animal. The people simply followed, keeping to the damp strip.',
   truth:'Two stones from opposite ends of the road, fitting together perfectly. Every year the grave grew a little wider. Every year she dug herself out.'},
 {title:'A meeting of hands',red:'Loy',white:'Iss',start:[53,4],end:[21,21],stars:[32,24],response:[0,3,2,1,5,4],
   intro:'“The bronze will take us as far as the bridge,” Loy tells me. “After that we’ll need somebody to say who ought to be allowed across.”',
   close:'Loy stops a few inches short of her husband. She looks down at the great wide floor of the bridge. “Under the paving,” she says. “She’s still under the paving.”',
   truth:'They have each brought one stone to loosen the next. Neither of them ever intended to leave the bridge in place.'}
]
export function first(d){
  return {pos:d.start.slice(),red:false,white:false,swap:false,holds:2,bells:0}
}
export const finish=(d,s)=>d.end.every((n,i)=>s.pos[i]===n)
export const glyph=(d,i,k)=>dirs[i?d.response[k]:k]
export const token=s=>s.red&&s.white
export function march(d,s,f,k,hold=-1,drill=-1){
  const next={...s,pos:s.pos.map((n,i)=>{
    if(hold===i)return n
    const j=around[n][i?d.response[k]:k]
    if(j<0||drill!==i&&!pass(f,n,j))return n
    return j
  })}
  if(s.pos.every((n,i)=>n===next.pos[i]))return
  if(hold!==-1)next.holds--
  return register(d,next)
}
export function register(d,next){
  return {...next,bells:next.bells+1,
    red:next.red||next.pos[0]===d.stars[0],
    white:next.white||next.pos[1]===d.stars[1]}
}
export const location=s=>s.pos.map(code).join(' / ')
// Advice for plain bell pulls only. Terminate early on difficult layouts.
export function advise(d,s,f,all=false){
  const queue=[[s,'']],seen=new Set()
  for(let i=0;i<queue.length;i++){
    const [cur,path]=queue[i]
    if(finish(d,cur)&&(!all||token(cur)))return path
    for(let k=0;k<6;k++){
      const n=march(d,cur,f,k)
      if(!n)continue
      const key=n.pos[0]*80+n.pos[1]+(all?6400*(Number(n.red)+2*Number(n.white)):0)
      if(seen.has(key))continue
      seen.add(key)
      queue.push([n,path+k])
    }
  }
}
