import {peoples,sites,ring} from './world.mjs'
import {passenger} from './embers.mjs'

// One migration before the next age. Only strength-three populations walk.
// Their foundations are real strata, including for the Ice and Hess.
const speakers=row=>row.flatMap((v,k)=>v===3?[k]:[])
const trades={
  '01':'The runners make six pairs of fireproof boots. The household fires take them out for a spin.',
  '02':'The sea boils itself a road of bubbles. Each one carries a little pilot light.',
  '03':'The ice lays down a track. The fires melt it from behind. A mountain starts to skate.',
  '12':'The sea takes the slack out of its nets. A hundred thousand little runners lift together.',
  '13':'The ice reads out a list of all the houses. At the end of each name the postmaster blows his whistle and the house gets up.',
  '23':'There is a little sea sealed up inside the ice. It puts out a long pink tongue, catches hold of a hill and pulls.'
}
function march(c,i,j,ks){
  const f=c.f
  for(const k of ks){
    f.life[i][k]=0;f.bone[i]|=1<<k
    f.life[j][k]=3
  }
  f.streetAge=f.age;f.menu=''
  c.log(trades[ks.slice(0,2).join('')]+'\n\nAt '+sites[j]+' a child looks out of the window. “We’ve moved,” she says. Far behind them at '+sites[i]+' the cellars stand open to the rain.')
  passenger(c,i,j)
  if(f.life[j].every(v=>v===3)&&!c.done('planet:neighbours')){
    c.log('Four front doors on one landing. The postman brings a single letter. It takes a little while to find a way to read it together, in ink and steam and salt and the long shape of winter.\n\n“Please keep an eye on the place while I’m away.” It’s from you.')
    c.mark('neighbours','Raised a street where all four peoples live together')
  }
}
export function streets(c,add){
  const f=c.f
  if(f.streetAge===f.age||f.menu&&f.menu!=='street')return
  const rows=f.life.map(speakers)
  if(!rows.some(ks=>ks.length>=2))return
  if(!f.menu){
    add('street','Walk a street',{hours:0,group:'On your skin',hint:'Move all speakers of one mixed strip together, once per age. Where all four live together they shelter each other.'},()=>{f.menu='street'})
    return
  }
  add('stand','Leave the streets where they are',{hours:0},()=>{f.menu=''})
  rows.forEach((ks,i)=>{
    if(ks.length<2)return
    const rides=f.fire?.pos===i&&f.fire.goal!==i
    const group=sites[i]+' · '+ks.map(k=>peoples[k]).join(', ')
    for(const d of [-1,1,3]){
      const j=ring(i+d)
      if(d===3&&!c.has('voidSpore'))continue
      const total=new Set([...ks,...rows[j]]).size
      add('street'+i+j,(d===3?'Stride across the world to ':'Walk to ')+sites[j],{
        group,hours:0,cost:d===3?{voidSpore:1}:{},
        hint:'Move now, leave ruins in '+sites[i]+'. '+total+' peoples will speak together.'+(rides?(f.fire.dir?' Tell Dala to wait here if she wants a ride.':' Dala rides free. See to her before the next age.'):'')
      },()=>march(c,i,j,ks))
    }
  })
}
