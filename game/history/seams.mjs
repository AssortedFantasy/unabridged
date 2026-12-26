// Cabinet of Use. Soil vectors affect body / likeness / voice, in that
// order. Lifting one leg out of its socket once changes which side suffers
// the loss. The old excavation and its choices stay intact.
import {built,title} from './layers.mjs'
export const cabinet='hsSleeve'
export const cabinetPlace={name:'The Cabinet of Use',links:[],desc:c=>c.f.keeper==='road'?'The screen stands folded back. A pair of empty shoes looks inquiringly out of the door. In one of the twenty pigeonholes a woman waves at you across a field of waist-high barley.':'Twenty pigeonholes in the side of the Cutting. Each opens on the bare earth of a room. Behind a screen a woman with one shoe off is patiently scraping a century of muck off a wooden stocking.'}
export const seams=[
  [
    ['Soot',[-1,2,0],'Black dust settles on every ridge, down to the print of a thumb.'],
    ['Spirit',[1,-1,1],'Elsel packs the case with bottles of spirits. You can hear a long low chatter from the neck of each.'],
    ['Fire',[-2,0,2],'In the flash the last thing anyone said is burnt into the ground.'],
    ['Frost',[2,0,-1],'Two walls of white ice slide very slowly together.']
  ],[
    ['Sea',[-2,1,1],'There is a fringe of sea lace over the buried edge. The current pulls it back and forth, singing very softly.'],
    ['Glaze',[2,1,-2],'A shell of dark red glass closes round it, taking the form of the surface to the last hair.'],
    ['Salt',[1,-2,2],'Salt fills the little cavities. They whistle as you move the tray.'],
    ['Grist',[-1,2,-1],'The weight of the mill stamps a perfect flat drawing onto the lower stone.']
  ],[
    ['Dogs',[0,-1,2],'This place has been dug up and reburied a hundred times by loving paws.'],
    ['Ink',[-1,2,0],'A map now carries the faint outline of the thing hidden in its folds.'],
    ['Mud',[2,0,-1],'The river has never been allowed to dry out here. Even leather survives.'],
    ['Lye',[-2,1,1],'In the false grave of a trophy horse you find a little snow of clean white bone.']
  ],[
    ['Lampblack',[-1,2,0],'Three thousand years of dark. A pinhole lets in the light.'],
    ['Wind',[-1,-1,2],'Every reed takes a little of the sound and carries it through the winter.'],
    ['Shells',[1,1,-1],'The fishers throw away the blue shells year after year in exactly the same place.'],
    ['Pressure',[2,-2,0],'Down into a bed of marl under the screw of the tower. The weight is inconceivable.']
  ],[
    ['Flint',[2,0,-2],'A thousand windows open in the stone, then shut.'],
    ['Brine',[1,-2,2],'A flock of salt flies rises. There will be water here for a long time.'],
    ['Clay',[-2,2,1],'The gorge traps a little clay in the elbow of a root. It takes the print perfectly.'],
    ['Grass',[0,1,1],'A web of small roots keeps the hollow open through the first winter.']
  ]
]
export const fibres=['body','likeness','voice']
export const report=v=>fibres.map((n,i)=>n+' '+v[i]).join(' · ')
export const read=v=>v.map((x,i)=>(x>0?'+':'')+x+' '+fibres[i]).join(', ')
export const values=(r,x)=>r.v.map((a,i)=>Math.min(5,Math.max(0,a+(i===r.coat?0:x[i]))))
// Goals in [body, likeness, voice]. An explicit zero means none may remain.
// A null is a free value. Positive values are minima.
export const match=(v,g)=>g.every((x,i)=>x===null||(x===0?v[i]===0:v[i]>=x))
export const request=g=>g.map((x,i)=>x===null?'':fibres[i]+' '+x+(x?'+':'')).filter(Boolean).join(', ')
export const near=(a,b)=>a<0||Math.abs(a-b)!==2
export function routes(f,r){
  return seams[r.d].map(([name,vector,text],q)=>{
    const gain=values(r,vector),open=near(r.q,q)||built(f,r.d,q)||r.bypass
    return {q,gain,open,name,title:title(r.d,q),vector,text}
  })
}
