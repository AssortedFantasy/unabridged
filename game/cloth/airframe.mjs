import {current,free,takeRoll,details} from './loom.mjs'
import {design,describeWing,moves,tricks} from './flight.mjs'

// Separate rack from the pattern book. Cut one wing from four adjacent
// squares on a real roll. Keep the rest on the cutting table.
const loan={name:'Kit’s loan wing',lines:2,extra:[]}
export const selected=f=>f.wings[f.pick]||loan
function patch(r){
  for(let i=0;i<r.grid.length-r.width;i++){
    if(i%r.width===r.width-1)continue
    const places=[i,i+1,i+r.width,i+r.width+1]
    if(places.every(k=>r.grid[k]==='.'))return places
  }
}
const choices=[
  ['clothThread','step','Tie a short bridle'],
  ['clothTape','clutch','Fit a drogue'],
  ['clothLace','tack','Fringe the tips'],
  ['clothLiftTape','loft','Fit a rising loop'],
  ['loomBall','flash','Stretch copper tow']
]
export function frameDescription(c){
  const {f}=c,k=f.fly,w=selected(k),r=current(f)
  return 'Rigged · '+w.name+' · '+describeWing(w)+'\n'+
    (r?'On the board · '+details(r):'No cloth open. Weave for the cutting room or open a length at the Cutting Room.')+'\n\n'+
    'Cut a wing from a two by two patch. Weave and weft teach different moves. Add one line each for a silk or hemp warp, quality two and fast dye. Each wing can take one extra fitting.'
}
export function frames(c,add){
  const {f}=c,k=f.fly,w=selected(k),r=current(f),spots=r&&patch(r)
  add('airback','Return to the school',{hours:0},()=>{k.menu='';c.log('Kit hooks the unclaimed wings up under the rafters.')})
  if(r){
    const plan=design(r)
    add('aircut','Cut a wing from roll '+r.serial,{hours:2,disabled:f.cut?'Finish or cancel your chalk plan first.':k.wings.length>=4?'Make room on the rack.':!spots?'Need two by two free squares.':'',
      input:{label:'Wing name',initial:'The '+r.ground+' bird',limit:28},
      hint:describeWing(plan)+(spots?' · consumes 2×2 at '+('ABCDEF'[spots[0]%r.width])+(1+Math.floor(spots[0]/r.width)):'')},name=>{
      const g=[...r.grid]
      for(const j of spots)g[j]='#'
      r.grid=g.join('')
      if(!free(r))takeRoll(f,r)
      k.pick=k.wings.length;k.wings.push({...plan,name:name||'Bird '+r.serial})
      c.mark('cloudcut','Cut a wing from a length of cloth');c.xp('craft')
      c.log('You unpick the four outside edges for the fringe. Kit stitches a silk pocket at each corner. It will hold just enough air to stop a spin.')
    })
  }
  for(let i=-1;i<k.wings.length;i++){
    if(i===k.pick)continue
    const wing=k.wings[i]||loan
    add('airrig'+(i+1),'Rig '+wing.name,{hours:0,hint:describeWing(wing),group:'Wing rack'},()=>{
      k.pick=i;c.log('You lay out '+wing.name+' on the grass.')
    })
  }
  if(k.pick>=0){
    if(!w.fitting)for(const [id,skill,name] of choices){
      if(!c.items[id]||w.extra.includes(skill)||id==='loomBall'&&!c.state.bag[id])continue
      add('sew'+skill,name,{cost:{[id]:1},group:'One fitting per wing',hint:moves.find(m=>m[0]===skill)[1]+' · '+tricks[skill]},()=>{
        w.fitting=skill;w.extra.push(skill)
        c.log('A few careful stitches. You swing a bucket of nails from the new seam to see how much strain it will take.')
      })
    }
    add('airrag','Cut up '+w.name,{hint:'Lose this wing and its fitting forever. Recover a bundle of cuttings.'},()=>{
      k.wings.splice(k.pick,1);k.pick=-1;c.give('clothRag');c.log('You salvage a bagful of good cloth and hang up the empty frame.')
    })
  }
}
export function equip(c){
  const wing=selected(c.f.fly),extra=[...wing.extra]
  let lines=wing.lines
  if(c.state.bag.loomReel&&!extra.includes('tack'))extra.push('tack')
  if(c.state.bag.loomKite)lines++
  if(c.done('cloth:guild')||c.done('cloth:design'))lines++
  return {lines,extra,name:wing.name}
}
