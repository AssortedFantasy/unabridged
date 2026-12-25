// Imports stay in their own modules. Food also labels culinary artefacts
// and a few keepsakes, so require a real ingredient family as well.
const special={
  floraLemon:'040',floraOrange:'130',floraOliveFruit:'013',floraQuince:'230',
  floraCherry:'230',floraCranberry:'130',floraGarlic:'032',floraTruffle:'005',
  floraOnion:'121',floraVanilla:'300',floraMustard:'031',floraCinnamon:'220',
  ranchWhey:'031',ranchBlue:'024',ranchButter:'103',ranchHoney:'401',
  ranchLiver:'014',angRoe:'122',marchCake:'211',marchPaste:'410',marchSorrel:'030',
  marchCurd:'112',marchJerky:'014',villageMalt:'112',huntRation:'014',
}
const flavours=[
  ['honey sugar','400'],['cream','202'],['cheese','102'],['milk','210'],['egg','103'],
  ['shell','004'],['smoked','014'],['meat','104'],['wine','220'],['bread grain','101'],
  ['nut','202'],['seaweed','023'],['fungus','012'],['herb','021'],['spice','030'],
  ['berry','220'],['fruit','210'],['flower','300'],['root','111'],['vegetable','011'],
  ['oil','002'],['sap','200']
].map(([tags,v])=>[tags.split(' '),v])
export function flavour(c,id) {
  const {tags,slot}=c.item(id)
  if(slot||!tags.includes('food')||tags.some(k=>['artifact','treasure','quest','poison','relic'].includes(k)))return
  if(special[id])return special[id]
  if(tags.includes('fish')){
    if(tags.includes('salt')||tags.includes('preserve'))return '023'
    return '0'+Number(tags.includes('seafood'))+(tags.includes('oily')?4:3)
  }
  const v=flavours.find(([keys])=>keys.some(t=>tags.includes(t)))?.[1]
  if(!v)return
  const [sweet,sharp,deep]=[...v].map(Number)
  return ''+(sweet+Number(tags.includes('scent')&&sweet>0))+
    (sharp+Number(tags.includes('salt')||tags.includes('dye')))+
    (deep+Number(tags.includes('oil')&&v!=='002'||tags.includes('luxury')))
}

// Keep the counter usable for players carrying a whole field collection.
// The first ingredient constrains the second, so bring close matches forward.
export function basket(c,add,known,compare,place){
  const f=c.f,rows=[]
  for(const id of c.tagged('food')){
    if(known[id])continue
    const v=flavour(c,id)
    if(v)rows.push({id,v,name:c.item(id).name,...compare(id,v)})
  }
  if(!rows.length)return
  rows.sort((a,b)=>a.gap-b.gap||a.name.localeCompare(b.name))
  const pages=Math.ceil(rows.length/7),page=(f.basket||0)%pages
  for(const {id,name,v,hint} of rows.slice(page*7,page*7+7))place(id,name,v,'From your travels',hint)
  if(pages>1)for(const d of [-1,1]){
    const next=(page+pages+d)%pages
    if(d<0&&pages===2)continue
    add('basket'+(d>0?'Next':'Back'),(d>0?'More':'Earlier')+' imports · '+(next+1)+'/'+pages,{
      hours:0,group:'From your travels',hint:'The closest matches come first once you start a guest’s dish.'
    },()=>{f.basket=next;c.log('You turn over another basket of produce.')})
  }
}
