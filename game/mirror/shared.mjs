// Common court vocabulary. All reputation and romantic history belongs to a face, not the purse.
export const houses = {
  Pike:{seat:'miLodge',name:'Marshal Linn',house:'Pike',rival:'Fig',law:[0,0,0],want:'tolls, sealed rolls, Rian',power:'soldiers'},
  Fig:{seat:'miFruit',name:'Lady Lace',house:'Fig',rival:'Pike',law:[1,1,1],want:'free roads, public rolls, two stewards',power:'bread'},
  Veil:{seat:'miBank',name:'Viol',house:'Veil',rival:'Reed',law:[0,1,2],want:'tolls, public rolls, assembly',power:'credit'},
  Reed:{seat:'miBar',name:'Mother Otter',house:'Reed',rival:'Veil',law:[1,0,0],want:'free roads, sealed rolls, Rian',power:'ferries'}
}
export const keys=Object.keys(houses)
export const people={hand:'you',tue:'Tuesday'}
export const places={
  miStair:{links:['glass'],name:'The Antler Stair',desc:'The last rung is an immense brow tine. All around the lovely green clearing runs a gallery of windows hung from the trees on ribbons. There is nothing behind the windows. Two musicians occupy one, sideways, like pressed flowers.'},
  miLodge:{links:['miStair','miBank'],name:'The Lodge of Pike',desc:'Long, low, furred with moss. Saddles hang from the rafters on hooks. From underneath them comes the sweet, dreadful smell of the room where somebody is going to die.'},
  miFruit:{links:['miStair','miBar'],name:'The Fig Republic',desc:'A circle of fruit trees in the hollow left by a falling star. A hundred rents are paid here each month in the form of little tarts. A good many of the tenants are in evidence on the grass, asleep on their hats.'},
  miBank:{links:['miStair','miFruit'],name:'Veil House',desc:'Black gauze stretches tight across the doorways. Flocks of white moths settle on it. Inside you can move your head a little and see how any of the people present would look on a coin.'},
  miBar:{links:['miStair','miLodge'],name:'The Reeds at Night',desc:'A river runs along the underside of a great branch, always by moonlight. A dozen or so funeral barges are moored to it by silk threads. The people walking about on deck have to keep a hand on their hats.'},
  miWhite:{links:[],name:'Friday’s country',desc:'White corridors run on under a floor of thin, scuffed glass. The only colour is in the soles of the shoes going by overhead. Here and there the startling pink of the sole of a bare foot.'}
}
export const inside=at=>Object.hasOwn(places,at)
export const actor=f=>f.tue?'tue':'hand'
export const other=f=>f.tue?'hand':'tue'
export const like=(f,k,a=actor(f))=>f.friends[a][k]
export function gain(c,k,n,a=actor(c.f)){
  const f=c.f, x=like(f,k,a)
  f.friends[a][k]=Math.max(-4,Math.min(6,x+n))
}
export const sum=(f,k)=>like(f,k,'hand')+like(f,k,'tue')
export const atHouse=at=>keys.find(k=>houses[k].seat===at)
export const feud=(f,k)=>!f['peace'+(k==='Pike'||k==='Fig'?'Fig':'Reed')]
export const labels={shaft:'The half arrow',petition:'The black petition',money:'The pay list',flesh:'A living pulse',boots:'The little boots',blood:'The bloody glove'}
export function clue(c,id,text){
  const f=c.f
  if(f.proof[id])return
  f.proof[id]=text
  c.log(labels[id]+'. '+text)
}
export const count=f=>Object.keys(f.proof).length
export const initial=()=>({friends:{hand:{Pike:0,Fig:0,Reed:1,Veil:0},tue:{Pike:-1,Fig:0,Reed:0,Veil:1}},
  proof:{},tue:false,other:'miStair',will:0,solo:{},letters:{},kiss:{},kept:{},dances:[],masks:{hand:'Hare',tue:'Hound'},draft:[0,0,0],pledge:{},debts:{},secrets:{},stopped:{},wins:{}})
export const description=(f,k)=>k+' · '+houses[k].name+' '+like(f,k,'hand')+' / '+like(f,k,'tue')+'. '+houses[k].want+'.'
export function talk(c,add,id,label,text,opt={},effect=()=>{}){
  if(c.f[id])return
  add(id,label,opt,()=>{
    c.f[id]=1
    c.log(typeof text==='function'?text():text)
    effect()
  })
}
