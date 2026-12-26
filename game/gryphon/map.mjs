// Three towns on the face can move. Towns woven into the lining are fixed.
// Keep a signed charter forever, but only working roads can support a realm.
import {between,leaps} from './flight.mjs'
export const towns={F:'Feast',B:'Brine',V:'Vows',M:'Mill',W:'Wake',G:'Glass'}
export const day=['F','B','V'],night=['M','W','G']
export const initial=()=>({F:'B1',B:'E5',V:'A4',M:'B2',W:'D1',G:'C4'})
export const label=id=>towns[id[0]]+'–'+towns[id[1]]
export function roads(m) {
  const taken=Object.values(m)
  return day.flatMap(a=>night.flatMap(b=>{
    const p=m[a],q=m[b]
    if(p[0]!==q[0]&&p[1]!==q[1]||between(p,q).some(s=>taken.includes(s)))return []
    return [a+b]
  }))
}
export function profile(m) {
  const edges=roads(m),degree=k=>edges.filter(e=>e.includes(k)).length
  const lone=Object.keys(m).filter(k=>!degree(k))
  const found=new Set('F')
  for(let i=0;i<5;i++)for(const [a,b] of edges){
    if(found.has(a))found.add(b)
    if(found.has(b))found.add(a)
  }
  const shape=lone.length?'':edges.length===3?'pairs':found.size<6?'':Object.keys(m).every(k=>degree(k)===2)?'ring':'tree'
  return {edges,lone,shape}
}
export function choices(m,k) {
  return leaps({p:[m[k]],inside:false},0).flatMap(({end})=>{
    const other=Object.keys(m).find(q=>m[q]===end)
    if(other&&night.includes(k)!==night.includes(other))return []
    const next={...m,[k]:end}
    if(other)next[other]=m[k]
    return [{end,other,next}]
  })
}
const form={pairs:'Three pairs',ring:'A ring of six',tree:'One kingdom'}
export function status(m,signed){
  const {edges,lone,shape}=profile(m)
  const title=shape?form[shape]:lone.length?'Isolated — '+lone.map(k=>towns[k]).join(', '):'Separate groups'
  return title+' · '+(edges.map(e=>label(e)+(signed[e]?' ✓':'')).join(', ')||'No roads')
}
export function mapText(f){
  const m=f.map
  const letters={F:'Ｆ',B:'Ｂ',V:'Ｖ',M:'Ｍ',W:'Ｗ',G:'Ｇ'}
  const glyph=p=>letters[Object.keys(m).find(q=>m[q]===p)]||'・'
  return [
    'Day · '+day.map(k=>towns[k]+' '+m[k]).join(' · '),
    'Night · '+night.map(k=>towns[k]+' '+m[k]).join(' · '),
    '　ＡＢＣＤＥ\n'+[1,2,3,4,5].map(j=>'１２３４５'[j-1]+[...'ABCDE'].map(i=>glyph(i+j)).join('')).join('\n'),
    status(m,f.signed),
    f.lift?'Carrying '+towns[f.lift]+'. Fly in an L. You can trade places with another '+(night.includes(f.lift)?'night':'day')+' town.':'A day town and a night town share a road on any clear row or column. Sign a charter on each road you want to keep.'
  ].join('\n')
}
export function carry(c,add){
  const f=c.f,k=f.lift
  if(k){
    for(const {end,other,next} of choices(f.map,k)){
      add('set'+end,'To '+end+(other?' · swap with '+towns[other]:''),{group:towns[k],hint:status(next,f.signed)},()=>{
        f.back=f.map;f.map=next;f.lift=''
        c.log({
          F:'The bells peal all the way down. The little children catch the slipping clappers in oven gloves.',
          B:'The salt pools tip like mirrors. Berwin reaches down to cup a white sail in his hand.',
          V:'You set down the green first. The chapels follow one by one like lambs.',
          M:'Kettle sneezes. White flour settles in drifts upon her back.',
          W:'A thin line of mourners descends from the whale. The coffin follows on a sled.',
          G:'For a moment every pane of glass in the city shows a little blue whale.'
        }[k]+(other?' '+towns[other]+' settles into the old hollow.':''))
      })
    }
    add('drop','Set it back down',{hours:0},()=>{f.lift='';c.log('You fold in the carrying poles.')})
    return
  }
  for(const t of c.done('kite:harbour')?[...day,...night]:day)add('lift'+t,(night.includes(t)?'Kettle lifts ':'Lift ')+towns[t]+' at '+f.map[t],{group:'Move a town',hours:0,hint:'Preview possible roads.'},()=>{
    f.lift=t;c.log(night.includes(t)?'Kettle opens her mouth. An entire town goes in, lamps and all.':'Two gryphons, twelve silk slings. The town rises as one.')
  })
  if(f.back)add('undo','Undo the last move',{group:'Move a town',hours:0,hint:status(f.back,f.signed)},()=>{
    f.map=f.back;f.back=null;c.log('The birds retrace the last crossing.')
  })
  add('plan','Consult the king’s tailor',{group:'Move a town',hours:0,hint:'Three ways to let the king put down the cloak.'},()=>{
    c.log('“The six towns must carry the weight. Three separate pairs can each rule themselves. One connected country can choose a new monarch. If every town has exactly two roads and they form one ring, there is a third way.”\n\n“Sign the charters while the roads exist. The signatures last forever, even if the road moves. We can try as many patterns as you like.”')
  })
}
