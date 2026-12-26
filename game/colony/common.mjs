// Sixpence storage is private. Programs and brood continue only on a march,
// so a traveller can abandon a simulation for years without losing the nest.
export const goods=['dew','leaf','grit','silk','cap','pearl']
export const stores=f=>goods.map(k=>k+' '+f.bin[k]).join(' · ')
export const costText=price=>Object.entries(price).map(([k,n])=>n+' '+k).join(', ')
export const need=(b,t)=>b?t:undefined
export const missing=(f,price)=>Object.entries(price).filter(([k,n])=>f.bin[k]<n).map(([k,n])=>(n-f.bin[k])+' '+k)
export function collect(f,items,d=1){for(const [k,n] of Object.entries(items))f.bin[k]+=n*d}
export function buy(c,add){
  return (id,label,price,opts,apply)=>{
    const short=missing(c.f,price)
    add(id,label,{...opts,hint:[costText(price),opts.hint].filter(Boolean).join(' · '),
      disabled:opts.disabled||need(short.length,'Need '+short.join(', ')+'.')},()=>{
      collect(c.f,price,-1)
      apply()
    })
  }
}
export const small=['colonyNest','colonyDew','colonyLeaf','colonyGrit','colonySilk','colonyPond','colonyHall','colonyHide','colonyEar','colonyDeep','colonyEye']
export const locations={
  colonyNest:{name:'Sixpence',links:['colonyDew','colonyLeaf','colonyGrit','colonySilk'],
    desc:'An old coin holds up the roof of the city. The queen sits below it in a chair made from the hole in the middle. Pairs of workers go by carrying your eyelashes.'},
  colonyDew:{name:'The drovers’ stem',links:['colonyPond'],
    desc:'A column of ants ascends a single rose stem. Beyond the palisade of green thorns a herd of aphids stands cropping, each with a clear drop balanced on its back.'},
  colonyLeaf:{name:'The cut face',links:['colonyHide'],
    desc:'At the end of the branch the leaf has been cut back in big overlapping scallops. A twig in the shape of a man watches over the edge.'},
  colonyGrit:{name:'The white causeway',links:['colonyHall'],
    desc:'Someone has spilled a handful of sugar on an old road. The fortifications around each crystal glitter with tiny shields.'},
  colonySilk:{name:'The linen quarter',links:['colonyPond','colonyHide'],
    desc:'Light comes down through sail upon sail of folded silk. Downstairs, in the wholesale district, somebody is screaming for a doctor.'},
  colonyPond:{name:'The Rain Sea',links:[],
    desc:'A thunderstorm filled a hoofprint to the brim. Since then there have been two changes of government, a shipyard, a mutiny and the founding of the Rain Yacht Club.'},
  colonyHall:{name:'The house of the red ants',links:[],
    desc:'Two guards with door-shaped heads fit themselves into the entrance behind you. Everything here smells of burnt orange peel.'},
  colonyHide:{name:'The warm forest',links:[],
    desc:'Every trunk rises at the same slant. Every thirty heartbeats the grass parts and you see the curve of a vast wet eye. This is the buck you saw under the oak.'},
  colonyEar:{name:'The ear of August',links:[],
    desc:'Something like a vast pink sail is stretched over the mouth of a cave. Mostly what you can hear is blood.'},
  colonyDeep:{name:'The seventeen cellars',links:[],
    desc:'An entire city laid out among the roots of an oak. Thousands of cicadas in lacquer robes sit waiting with tools in their hands. A great deal of dust has settled in their laps.'},
  colonyEye:{name:'A drop of the year',links:[],
    desc:'You are on a small island in a tear. Long shadows of people who will pass this way next year move on the surface, upside down.'}
}
export const loci=[
  ['plain','Smooth back','Carry two. Out one watch, home the next.'],
  ['sack','Living bottle','Carry two extra. Base guard drops to one even with Door head.'],
  ['wing','Glass wings','Return on the same watch except in rain. Carry one less.'],
  ['iron','Door head','Add three to base guard unless a Living bottle. Add one defence on a successful departure.'],
  ['comb','Spore comb','Extra cap and pearl per batch.'],
  ['lantern','Lamp belly','Bring back a free dew on each trip.'],
  ['drill','Borer','Take one extra grit or silk even on a depleted trail.']
]
export const has=(w,id)=>w.genes.includes(id)
export const gene=id=>loci.find(a=>a[0]===id)[1]
const names=['Dill','Parcel','Eight','Hush','Thimble','Nail']
export function worker(i,dest,genes=[]){
  return {name:names[i],genes,rules:[['any',dest]],load:null,rest:0}
}
export const start=()=>({
  bin:{dew:3,leaf:3,grit:2,silk:1,cap:0,pearl:0},
  workers:[worker(0,'dew'),worker(1,'leaf'),worker(2,'grit')],strains:['sack','wing','iron'],brood:null,
  resources:[6,6,6,6],clock:0,alarm:0,plunder:0,flag:false,patrol:0,marks:[],menu:'home',slot:0,row:0,crib:[],
  buildings:{},jobs:[],record:[],field:{},beasts:{},herd:[],deals:[],stamp:[],miles:0,parcels:[],
  hunt:null,race:null,echoes:[],ridge:0,wind:0,notes:[],notesDone:[],lift:[],next:0
})
export function unlock(c,id) {
  if(!c.f.strains.includes(id)){
    c.f.strains.push(id)
    c.log('The nurses set a new pattern in wax. '+gene(id)+' is available in the nursery.')
  }
}
export function trace(c,id,text) {
  if(!c.f.stamp.includes(id)){
    c.f.stamp.push(id); c.log(text+' Rubbed in charcoal · '+c.f.stamp.length+'/4 parts of the mint mark.')
  }
}
export const peril=['mason','loom','spear','dusk']
export const beastName={mason:'pit mason',loom:'linen widow',spear:'thorn captain',dusk:'duskmoth',crown:'gold wasp'}
export const attacker=f=>peril.slice(Math.floor(f.clock/4)%4).concat(peril).find(k=>!f.beasts[k])
export const space=f=>f.buildings.arc?6:4
export const traitCount=f=>f.buildings.comb?2:1
export function blossom(c) {
  if(c.f.stamp.length===4 && !c.f.minted){
    c.f.minted=true
    c.mark('mint','Reassembled the Queen’s mint mark')
    c.log('Together the four impressions form a year that has yet to come. The queen fitted this roof from the other side of time. The red ants know a way down to the mint.')
  }
}
