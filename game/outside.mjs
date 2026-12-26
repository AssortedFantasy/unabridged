// Outside. Visible portals and qualifications are in outside/ribbon.mjs.
// No public links inside: an exit returns to the opening used. Ordinary
// travel only advances the three-pit response when the player connects
// it explicitly AND equips otEmpty. otRoot can tie three public places.
// External marks outside:margin, :tooth/pair/knee/hiss/cut/lash (+3 for
// a complete family), :vane/body/cavity, :coincide, :space and :nadir.
// Public gear and tags in outside/base.mjs. First tour in wiki/outside.md.
// The full topology is intentionally not enumerated in the player guide.
// outside:umbra / :emulsion / :twin reward 1/3/6 sheets. f.negative feeds
// the cinema (see umbra.mjs). singular:shift opens sky and the sheet room.
import {born,items,faces,edgeOf,rim} from './outside/base.mjs'
import {findDoor,home,threshold,zero,rimView,rimActions} from './outside/ribbon.mjs'
import {arrive,pocketView,pocket} from './outside/pockets.mjs'
import {deep,openVault,vaultView,vaultActions,matterBonus,moveMatter} from './outside/volume.mjs'
import {below,belowView,outside,space,spaceView} from './outside/infinite.mjs'
import {beyond,nadirView,nadirActions,link} from './outside/nadir.mjs'
import {captions,sense,measures} from './outside/readings.mjs'
import tests from './outside/routes.mjs'
import {umbraView,umbraActions,umbraDoor} from './outside/umbra.mjs'

const descriptions={
  outsideUmbra:'●　│　■',
  otZero:'·　·　·',otRim:'◁　…　▷',otTooth:'○ ＋ △　　△ ＋ □　　□ ＋ ○',
  otPair:'●   ∶   ■',otKnee:'◯   △   □',otHiss:'▷　　◁',otCut:'↑　⋯　↓',otLash:'·  ∶  ·',
  otVane:'＋   ＋   ＋',otBody:'● ∶ ▲ ∶ ■',otCavity:'∴　∴　∴',otBelow:'⊗',otSpace:'≀　≀　≀',otNadir:'·'
}
const places=Object.fromEntries(Object.entries(faces).map(([key,name])=>[key,{name,links:[],desc:descriptions[key]}]))
function scene(c){
  if(c.at==='outsideUmbra')return umbraView(c)
  if(edgeOf(c.at))return pocketView(c)
  if(deep.includes(c.at))return vaultView(c)
  return ({otZero:threshold,otRim:rimView,otBelow:belowView,otSpace:spaceView,otNadir:nadirView})[c.at](c)
}
function descend(c,k){
  if(k==='otSpace')outside(c)
  else if(k==='otNadir')beyond(c)
  else if(k.startsWith('ot'))openVault(c,k)
  else arrive(c,k)
}
function interior(c,add){
  if(c.at==='otZero')return zero(c,add)
  if(c.at==='otRim')return rimActions(c,add,k=>descend(c,k))
  if(edgeOf(c.at))return pocket(c,add)
  if(deep.includes(c.at))return vaultActions(c,add)
  if(c.at==='otBelow')return below(c,add)
  if(c.at==='otSpace')return space(c,add)
  if(c.at==='otNadir')return nadirActions(c,add)
}
export default {
  id:'outside',title:'Outside',guide:{at:'veil',text:'Look for an opening between two circles. Try wearing the brass key and knife together, with ink and salt in your bag, at the third or fifteenth hour.'},
  items,places,init:born,tests,needs:['path'],
  actions(c,add){
    if(!rim(c)){findDoor(c,add);link(c,add);return}
    const put=captions(c,add)
    if(c.at==='outsideUmbra')umbraActions(c,add)
    else interior(c,put)
    if(c.at==='otRim')umbraDoor(c,add)
    home(c,put)
    measures(c,add,scene)
  },
  scene(c){if(rim(c))return sense(c,scene(c))},
  bonuses:matterBonus,
  after(c,a,prev){
    if(c.f.matter?.input)moveMatter(c,a,prev)
  }
}
