const wash=s=>s.split(' ').map(k=>k.startsWith('@')?'go:'+k.slice(1):'shrine:'+k)
const start=wash('@green @market @pass @ruin @glass @shNave @shFaces @shLaundry drop')
const lift=(i,path)=>['shrine:lift'+i,...[...path].map(k=>'shrine:tilt'+k),'shrine:hang']
const bay=['ulu','drrrdr','ldrdldr','lrldurlu','ulldlldd','uurddldrdrdr'].map((p,i)=>lift(i,p))
const errand=(i,...path)=>['shrine:errand'+i,...path.map(k=>'shrine:street'+k),'shrine:errandfinish']
const first=[errand(0,1,2),errand(1,0,2,5),errand(2,8,2,1,0,6)]
const all=[start,bay,wash('between'),first,errand(3,0,3,6,12,15,17,11),errand(5,0,1,2,5,3,4,7,6,8,11,9,10,16,13,12,14,17),wash('stitches'),lift(4,'uldlulul'),wash('between'),errand(4,12,13)]
export const linenTests=[
  {name:'Linen · birthday on the stairs',steps:[start,bay,wash('between'),first,wash('stitches birth window3 @shFaces @shLaundry window1'),'wait',wash('window5'),'rest',wash('birthday holiday1 holidaysoff')],check:c=>c.done('shrine:ordinary')&&c.has('shDay')&&c.has('salt')&&!c.f.linen.show},
  {name:'Linen · all six houses on one bank, then move a street',steps:all,check:c=>c.f.linen.walks.length===6&&c.has('shVeil')&&c.has('shGlass')},
  {name:'Linen · splint',steps:[start,wash('lift0 tiltu unpull unclip'),bay[0],wash('between errand0 street1 backstep stopwalk stitches')],check:c=>!c.f.linen.walk&&c.at==='shLaundry'}
]
