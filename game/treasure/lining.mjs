// The lining borrows only the declared traits of an undisputed, attributed
// treasure find. Copies on display count. Never generate a second original.
import {finds,items,stolen} from './catalogue.mjs'
import {listed,paginate,ui} from './common.mjs'

export const lining={name:'Night lining',desc:'A double sewn into a coat. Borrows the traits of one displayed find chosen at the night desk, unless you wear the original too.',slot:'body',tags:'treasure cloth garment'}
export function model(f,id){
  return !!(finds[id]?.style&&f.files[finds[id].site]?.read&&!stolen(f,id)&&listed(f).some(o=>o.id===id))
}
export function borrowed(c){
  const id=c.f.pattern
  if(id&&c.wears('treasureLining')&&!c.wears(id)&&model(c.f,id))return items[id].traits
}
const traits=id=>Object.entries(items[id].traits).map(([k,v])=>k+' +'+v).join(', ')
export function stitch(c,id){
  const f=c.f
  if(!c.has('treasureLining')&&!listed(f).some(o=>o.id==='treasureLining'))c.give('treasureLining')
  if(id){
    const wardrobe=f.wardrobe??=[]
    if(!wardrobe.includes(id))wardrobe.push(id)
    f.pattern=id
    c.log('The lining remembers '+items[id].name+'. Equip the Night lining for '+traits(id)+' while the model stays on display. Wearing the original cancels the imitation.')
  }else c.log('The lining is looking for a model. Put an attributed piece of equipment or its facsimile on display, then take the same watch in its name.')
  c.mark('lining','Caught the thirteenth hour in a coat')
}
export function fitting(c,add,begin){
  const f=c.f,a=ui(add,'Wardrobe')
  const choices=[...new Set(listed(f).map(o=>o.id).filter(id=>model(f,id)))]
  paginate(c,a,choices,id=>{
    const saved=f.wardrobe?.includes(id)
    a('pattern'+id,(saved?'Line with ':'Study ')+items[id].name,traits(id)+(saved?'. Change the lining now.':'. Solve a five-knock hunt to learn this model.'),()=>{
      if(saved){f.pattern=id;c.log('A rustle inside the seams. '+items[id].name+' · '+traits(id)+'.')}
      else begin(id)
    },saved?0:1)
  })
  if(!choices.length)a('plainHunt','Study a plain coat','Win the lining. To add traits, study a displayed piece of equipment later.',()=>begin(''),1)
}
export function thirteenth(id){
  return {title:'The thirteenth hour',turns:5,types:[[0,1,2]],pattern:id,
    opening:'The night porter shows you his coat. “There’s a thirteenth hour in the lining. I’m saving for my retirement.” Three creatures share the seam. You hear the sum of all three distances. Each room will sound only once. Unpick the seam for one clear echo, or leave it shut and earn 8 coin. Five knocks.',
    end:'The clock strikes once, very softly. You can feel it on the inside of your elbows.'}
}
