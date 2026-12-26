// Plans consume a full-sized resource when issued. Store the chosen tier
// together with the order so forecasts and audits replay without gear reads.
import {need,collect,unlock} from './common.mjs'
export const plans=[
  ['resin','Fortify the hinges','craft','dig','Standing guard +3','Standing guard +6','The door fitters push hot pellets into every crack. By the end of the first street they have taken off their jackets.'],
  ['fiber','Issue drag ropes','craft','haul','One extra unit per trip','Two extra units per trip','The first column out knots the ropes together. The second has learnt from the first and ties the knots where a jaw can reach them.'],
  ['feather','Run a glider relay','lore','sail','All columns fly in dry weather','All columns fly in any weather','One end on the cliff. One end under a beetle’s wing. For a few hours the air over the city is as busy as the roads.'],
  ['pollen','Bring in the bakers','heart','speech','Worker batches make one extra','Worker batches make two extra','They march in two by two with a little swing to their aprons. By the time the bell rings the ovens are hot.'],
  ['flower','Hold a trade fair','heart','luck','Two of every raw good on the first bell','Four of every raw good on the first bell','An entire fair goes up in the space between the timekeeper’s feet. The first to arrive put their prices up by a third.'],
  ['seed','Map the overlooked trails','wild','sight','All trails refill by two extra','All trails refill by four extra','You mark each turn with a pale kernel. Several scouts have spent their whole lives going past the breaks in the hedge without turning their heads.']
]
export const bonus=(f,k)=>f.plan?.tag===k?f.plan.rank:0
// At equal prices preserve versatile samples. A single clover harvest can
// supply both pollen and seed if the bakers take the packet of loose pollen.
const choose=(c,tag)=>c.tagged(tag).filter(k=>!c.item(k).slot&&!c.item(k).tags.includes('poison')).sort((a,b)=>(c.item(a).value||6)-(c.item(b).value||6)||c.item(a).tags.length-c.item(b).tags.length)[0]
export function outfit(c,add){
  const f=c.f, group='Four-watch orders'
  for(const [tag,label,skill,trait,base,fine,msg] of plans){
    const id=choose(c,tag),score=c.rank(skill)+c.trait(trait),rank=score>=4?2:1
    add('plan'+tag,label,{group,cost:id?{[id]:1}:{},hint:(rank===2?fine:base+'. '+skill+' and '+trait+' totalling 4 · '+fine)+'. Replaces the last order.',
      disabled:need(!id,'Bring '+tag+' from the fields.')},()=>{
      f.plan={tag,rank,left:4,label,desc:rank===2?fine:base}
      f.menu='home'; c.log(msg+' '+f.plan.desc+'.')
      if(rank===2)c.mark('team','Directed a specialist crew through Sixpence')
    })
  }
  const samples=[['fungus','comb','Show the nurses a fungus'],['insect','lantern','Sketch a specimen for the egg painters'],['shell','drill','Take the drillmakers a shell']]
  for(const [tag,gene,label] of samples)if(!f.strains.includes(gene)){
    const item=choose(c,tag)
    if(!item)continue
    add('sample'+tag,label,{group:'Anatomy',cost:{[item]:1},hint:'Bring a new trait into the nursery. Lore 3 or Focus 2 saves two hours.',hours:c.rank('lore')>=3||c.trait('focus')>=2?1:3},()=>{
      c.xp('lore',2)
      c.log('It takes seventeen chalkboards to draw a picture that every member of the committee can see. The youngest apprentice spots the bit that matters.')
      unlock(c,gene)
    })
  }
  if(!f.study||f.study.paid)return
  const enough=f.miles>=f.study.goal
  add('returncase','Claim the travelling case',{group:'Anatomy',disabled:need(!enough,'Finish '+(f.study.goal-f.miles)+' more loaded trips.'),hint:'Wear it for sight and focus. Take bottled pollen home.'},()=>{
    f.study.paid=true;c.give('colonyBox');c.give('colonyPollen',2)
    c.log('The whole of Sixpence gathers to watch you put the case on your back. The magnifying glass in the lid shows the city at twice its proper size.')
  })
}
export function fieldTrade(c,add){
  const f=c.f
  add('outfit','Organise a work crew',{hours:0,group:'The aperture',hint:'Use full-sized supplies to change the next four watches. Show natural specimens to the nurses.'},()=>{
    f.menu='crew';c.log('Three clerks take down the dimensions of your baggage. There is room for one gang at a time at the lip of the coin.')
  })
  if(!f.study&&c.done('flora:twelve')){
    add('study','Commission a lens case',{group:'The aperture',hint:'After 12 more loaded trips, collect a reward under Organise a work crew.'},()=>{
      f.study={goal:f.miles+12}
      c.log('The curator turns the pages of your field book with a block and tackle. “Remarkable pictures. May we send some of our people out to check the scale?”')
    })
  }
  const honey=choose(c,'honey')
  if(honey&&honey!=='plotHoney')add('wax','Share a comb of honey',{group:'The aperture',cost:{[honey]:1},hint:'Eight dew and two leaf.'},()=>{
    collect(f,{dew:8,leaf:2})
    c.log('A boy with a bucket beats the cart all the way to the stores. On the last turn he puts his foot in it and has to finish the race on one leg.')
  })
}
