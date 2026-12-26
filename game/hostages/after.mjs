import {residents,where,town,address} from './lift.mjs'
export const afterItems={}
export const afterLead=f=>'At the Two Pins, find Eren by the prison ('+where(f,'P')+'), Bay at the forge ('+where(f,'F')+') and the next wards at the nursery ('+where(f,'N')+').'
export function afterScene(c){
  return [false,true].map(x=>address(x)+' · '+residents(c.f,x).map(k=>town[k][0]).join(', ')).join('\n')
}
export function afterActions(c,add){
  for(const [id,name] of [['hostagesAloft','Ride the quill aloft'],['hostagesVale','Walk down into the vale'],['hostagesPins','Return to the Two Pins']])if(c.at!==id)add(id,name,{group:'The quill road'},()=>{
    c.move(id);c.log('The broken road bends under you, then straightens.')
  })
}
