// The spring inventory and local soil atlas. A new locality needs a record
// here plus habitat mentions in the field files. Keep the first four finds
// stable for short replays. Optional places need no dependency at runtime.
import {woody,hedge} from './woody.mjs'
import {herbs,blooms} from './low.mjs'
import {field,shade,animal,sap} from './field.mjs'
const atlas=`
green|Commons|loam|21|Flax Mint Clover Wool|The turf is mown hard beside the well. Look in the long strip under the fence, beyond the reach of the scythe.
woods|Coppice|leaf mould|24|Oak Morel Hazel Pitch|Black earth holds water well into a dry week. Narrow rides of sun open where woodcutters took the last standards.
fen|Sedge carr|peat|42|Rush Reed Alder Moss|There is a bend in the old ditch. All the richest wash settles there on the outside of the curve.
quay|Towpath|silt|31|Willow Nettle Feather Fly|The last flood left a level line of straw through every bush. Below the line, footprints hold water.
coast|Strand|sand|20|Tangle Samphire Winkle Campion|Behind the shingle a belt of blown sand is slowly burying a row of fence posts.
pass|Sheep road|chalk|10|Thyme Hide Chive Oat|Short grass on pale stone. Topsoil washes off the steep part and piles up at the cattle grid.
mine|Old tip|shale|23|Lantern Slate Fir Grub|Water drips from an old gallery mouth. On the spoil heap in front of it the stones are stained a dark blue.
ruin|Kitchen close|chalk|12|Madder Violet Gall Raven|A low double line of stones marks the old kitchen plots. Mortar dust shines in the soil.
market|Sweepings|yard|11|Leather Teasel Parsley Grape|After the carts move on, barrowmen carry the broken lots out to the field behind the stalls. The stallholders keep first pick.
free|Waste lots|loam|21|Hemp Cotton Woad Poplar|Plots between the dye yards, each with a little iron gate left hanging wide.
vine|Vine terraces|gravel|11|Grape Chestnut Woad Fig|Sun on the front of the wall and shade on the back. Where a loose stone has fallen there is a good deal of both.
high|Snowline|scree|11|Pine Spruce Chive Oat|A thin green margin between the ice and the track, broken by avalanches.
sun|Shelter belt|sand|00|Cork Date Palm Tamarisk|Beyond the glare a stand of tamarisk shows by the dust caught in the branches.
fell|High common|peat|20|Heather Sloe Wool Antler|The sheep have made paths just wide enough for a person to put one foot in front of the other.
under|Shore caves|limestone|34|WhiteRoot FeatherKelp Lantern Moth|Each pool in the rock receives a little light from the next one down.
court|Palace boundary|loam|22|Rose Linden Bay Quince|The gardeners carry the sweepings out past the old parade ground. The soil there is black and almost weightless.
sky|High ledges|scree|10|Swift Rosin Bell MistTea|Roots trail out of every crack in search of something solid to grip.
still|Burial lots|peat|33|Tallow Dayleaf Ghostcap Moth|A strip belongs to each household on the other bank. Unclaimed strips are cut back once a year.
rim|South beach|sand|20|Down Tangle Scallop Knee|The storm beach stands four feet higher than the roof of the old salt store.
jade|Tidal belt|silt|43|Bamboo Silk Cinnamon Indigo|Roots pitch in and out of the water like the ribs of a ship buried on its side.
steppe|Grass sea|loess|10|Millet Horse Rye Cricket|The wind has scoured the hilltops. Down in the folds of the land the grass is shoulder high.
frost|Sunward face|peat|21|Fleece Cloudberry Larch Reindeer|At the foot of a snowfield, a few hours of sun make a long day for a small plant.
red|Steam banks|cinder|11|Pine CoalRose Sulphur Hyssop|Ground warm enough to sit on even in winter. The grass comes up early along buried seams.
glass|Clearings|gravel|11|Puff Seam Beetle Bell|Sharp fragments in the sand. Look for plants that keep their roots near the surface.
spire|Roof allotments|loam|22|Tea Mulberry Magnolia Silk|A thin layer of old stable muck in each stone box. The ladder from the alley is slick with moss.
ink|Dune slacks|sand|20|Wrack Winkle Tangle SaltSap|Strong wind drops the last of its sand in a hollow a few steps behind the dunes.
bone|Rib strand|chalk|23|WhiteRoot SaltDate Myrrh Nacre|A skin of damp white sand accumulates on the sheltered side of each rib.
orchard|Orchard floor|loam|23|Apple Honey Pear Wax|The shade moves with the trees. In the fork of two roots a whole season may pass before noon.
veil|Threshold garden|loam|22|Jasmine Vanilla Moth Lace|A strip of garden along a succession of thresholds. The soil smells of lamp oil.
brass|Rail embankment|cinder|10|Seam CoalRose Copper Teeth|The cinders have settled over older soil. Roots go down through the black grit until they find it.
plotYard|Maud’s margin|loam|21|Pollen Ladybird Flax Honey|A few yards between the last furrow and the fence. Maud has a rule about leaving it rough.
`
export const land={}
for(const row of atlas.trim().split('\n')){
  const [key,title,soil,d,first,note]=row.split('|')
  land[key]={key,title,soil,water:+d[0],cover:+d[1],first:first.split(' '),note,all:[]}
}
export const family={
  woody:'Wood and bark',hedge:'Fruit and nuts',herbs:'Herbs and roots',blooms:'Flowers and pollen',
  field:'Crops and fibres',shade:'Fungi and moss',animal:'Insects and animal goods',sap:'Sap and resin'
}
export const seasons=['spring','summer','autumn','winter']
const sets={woody,hedge,herbs,blooms,field,shade,animal,sap}
export const records={}, materials={}, indexed={}
for(const [group,text] of Object.entries(sets))for(const line of text.trim().split('\n')){
  const [id,name,tagtext,spots,s,note]=line.split('|')
  if(!note||records[id]||!/^([bshf]+|a)[1-9]$/.test(s))throw Error('Check field record '+id)
  const tags=tagtext.split(' '), keys=spots.split(' '), at=keys.map(k=>land[k])
  const months=seasons.filter((_,i)=>s.includes('a')||s.includes('bshf'[i]))
  const item='flora'+id, value=+s.at(-1)
  const d={id,name,item,value,tags,keys,months,note,group}
  records[id]=d
  materials[item]={name,value,tags:'natural '+tagtext,desc:note+' '+at[0].title+' · '+(months.length===4?'all year':months.join(', '))+'.'}
  for(const zone of at)zone.all.push(id)
  for(const key of tags)(indexed[key]??=[]).push(id)
}
for(const z of Object.values(land))for(const id of z.first){
  if(!z.all.includes(id))throw Error('Missing local source '+z.key+'/'+id)
}
export const byTag=(d,k)=>d.tags.includes(k)
export const taxa=Object.keys(records)
export const origins={Drowned:1,Knee:1,BogOak:1,OliveFruit:1,SmokeTea:1,Flare:1,PoppySeed:1,Hull:1}
export const living=d=>!origins[d.id]&&['woody','hedge','herbs','blooms','field'].includes(d.group)
// Native sites still define climate and soil. Adventive populations also
// feed keepers, appear in field guides and link banks by living roots.
export const localFlora=(k,s)=>s?.wild?.length?[...land[k].all,...s.wild]:land[k].all
export const found=(c,k,d)=>d.keys.includes(k)||!!c.f.sites[k]?.wild?.includes(d.id)
export const range=(c,d)=>[...d.keys,...Object.keys(c.f.sites).filter(k=>c.f.sites[k].wild?.includes(d.id))]
export const titleCase=s=>s[0].toUpperCase()+s.slice(1)
export const clip=(n,a=0,b=4)=>Math.max(a,Math.min(b,n))
export const why=(b,t)=>b?t:undefined
export const ids=c=>Object.keys(c.state.bag).filter(id=>materials[id]).map(id=>id.slice(5))
export function turn(c,add,group='Fieldwork'){
  return (id,label,to,text,opts={},fn)=>add(id,label,{group,hours:0,...opts},()=>{
    const f=c.f
    f.panel=to; f.offset=0; fn?.()
    c.log(text)
  })
}
export function pages(c,add,list,n,action,group='Leaves'){
  const f=c.f,p=Math.floor(f.offset/n),total=Math.ceil(list.length/n)
  const begin=p<total?p*n:0
  list.slice(begin,begin+n).forEach(action)
  if(total>1){
    const current=Math.floor(begin/n)
    for(const [id,label,d] of [['prev','Previous',-1],['next','Next',1]]){
      if(total===2&&d<0)continue
      add(id,label+' · '+(current+1)+'/'+total,{group,hours:0},()=>{
        f.offset=(current+d+total)%total*n
        c.log('You find your place by the scrap of red thread.')
      })
    }
  }
}


