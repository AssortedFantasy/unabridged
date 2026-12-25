// Any tagged stock may be packed, never automatically spent. Do not
// present equipped, quest-like or wearable goods as raw candidates.
// Prepared parcels are actual bag items; they cannot be unpacked into
// other materials. Used by field stations and rebuilding.
import {link,built} from './common.mjs'
export const units={
  lamp:{
    name:'Storm lantern',id:'guildStorm',basic:'oil',use:'Put 6 work into Search immediately.',
    tags:'oil wax resin charcoal fuel glass torch lamp',fine:'wax resin glass',
    lore:'A strip of polished tin behind the flame shows up the whites of the eyes.',
  },
  lines:{
    name:'Rescue sling',id:'guildSling',basic:'rope',use:'Put 6 work into Carry immediately.',
    tags:'rope cord thread silk fiber reed leather yarn rubber',fine:'silk leather rubber',
    lore:'A loop large enough to step into and a knot to find in the dark.',
  },
  food:{
    name:'Field kitchen',id:'guildPot',basic:'bread',use:'Put 6 work into Shelter immediately.',
    tags:'food grain meat fish vegetable fruit cheese meal ration',fine:'meal cheese meat',
    lore:'A pot that travels with the fuel strapped to it. Everybody gets a spoon.',
  },
  cloth:{
    name:'Waxed flysheet',id:'guildFly',basic:'cloth',use:'Cover every post against weather for the next two watches.',
    tags:'cloth textile bedding canvas wool hide fur felt',fine:'bedding canvas wool fur',
    lore:'Big enough to work under. Tie down with heavy stones.',
  },
  medicine:{
    name:'Litter kit',id:'guildAid',basic:'herb',use:'Treat all injuries among people already found.',
    tags:'herb medicine tea moss honey flower extract',fine:'honey extract tea',
    lore:'Hot tea and a clean roll of dressings each in its own wax packet.',
  },
  timber:{
    name:'Shoring frame',id:'guildFrame',basic:'wood',use:'Stop the local danger costing work on watches two and four.',
    tags:'wood timber metal stone block iron steel brass alloy brick hardwood bone',fine:'hardwood steel brick brass alloy',
    lore:'Two posts cut square and a folding crosspiece. Can hold up a street.',
  },
}
export const parcelItems=Object.fromEntries(Object.values(units).map(u=>[u.id,{
  name:u.name,desc:u.lore+' Guild relief work. '+u.use,tags:'relief',value:4,
}]))
const matches=(def,types)=>types.split(' ').some(t=>def.tags.includes(t))
function candidates(c,u){
  return Object.keys(c.state.bag).filter(k=>{
    const item=c.items[k]
    return item&&!item.slot&&!matches(item,'currency relic quest relief key')&&matches(item,u.tags)||k===u.basic&&!c.wears(k)
  }).sort((a,b)=>a===u.basic?-1:b===u.basic?1:(c.item(a).value||0)-(c.item(b).value||0)||(a<b?-1:1))
}
export const stock=(c,kind)=>c.count(units[kind].id)
export function storesText(c){
  const f=c.f
  if(f.page==='material'){
    const u=units[f.supply]
    return u.name+'. '+u.lore+' '+u.use+'\n\nOne item makes one parcel. Two for '+u.fine.split(' ').join(', ')+'. '+(c.rank('craft')>=5?'Craft 5 lets you pack without losing an hour.':'Packing takes 1h. Craft 5 saves the hour.')+' Only unequipped supplies. The selected item will be spent.'
  }
  return 'Prepare supplies before answering a call or send parcels from your inventory during a watch. You can also rebuild with them afterwards.\n\n'+
    Object.entries(units).map(([k,u])=>u.name+' ×'+stock(c,k)).join(' · ')
}
export function stores(c,add){
  const f=c.f
  link(c,add,'aid','Mutual aid','aid')
  if(f.page==='material'){
    const u=units[f.supply],options=candidates(c,u),page=Math.min(Math.max(0,Math.ceil(options.length/7)-1),f.kindPage)
    link(c,add,'stores','Choose another parcel','stores')
    if(page>0)link(c,add,'earlier','Earlier supplies','material','','Materials',{kindPage:page-1})
    if(options.length>(page+1)*7)link(c,add,'later','More supplies','material','','Materials',{kindPage:page+1})
    for(const k of options.slice(page*7,page*7+7)){
      const n=matches(c.item(k),u.fine)?2:1
      add('material'+k,'Pack '+c.item(k).name+' → '+u.name+' ×'+n,{cost:{[k]:1},group:'Available supplies',hours:c.rank('craft')>=5?0:1,hint:'Spend one of '+c.count(k)+'. '+u.use},()=>{
        c.give(u.id,n);c.xp('craft')
        c.log('You mark the outside in charcoal. '+u.name+' ×'+n+'. '+u.lore)
      })
    }
    if(!options.length)add('none','No suitable material',{hours:0,disabled:'Try '+c.item(u.basic).name+' at the market'},()=>{})
    return
  }
  for(const [id,u] of Object.entries(units))link(c,add,'pack'+id,'Prepare '+u.name,'material',u.use+' Try '+c.item(u.basic).name+'.','Parcels',{supply:id,kindPage:0})
  const allowance=Number(built(c,'stables'))+Number(built(c,'still'))+Number(built(c,'pantry'))
  if(allowance)add('sponsor','Collect the house contribution',{group:'Supplies',disabled:f.lastGift===c.day?'Already collected today':'',hint:'Once daily. Mule court supplies a sling, stillroom a litter kit, smokehouse a field kitchen.'},()=>{
    f.lastGift=c.day
    const notes=[]
    for(const [room,id] of [['stables','lines'],['still','medicine'],['pantry','food']]){
      if(built(c,room)){c.give(units[id].id);notes.push(units[id].name)}
    }
    c.log('From the common purse — '+notes.join(', ')+'.')
  })
}
