// Skill is checked once while teaching. One set of working rules can apply
// to a dispatch at a time. Changes to routing are in lines.mjs and sort.mjs.
const shifts=[
  ['regular','Ordinary post','','','No special rules.','The three ordinary books come back out of the cupboard.'],
  ['copy','Leva’s copy desk','lore','lecture','All private correspondence pays 4 stamps instead of 2.','Leva has ruled each page twice over. The upper copy with the full text goes as usual, the lower copy with the name of the sender and the weight of the letter stays here for the auditors.'],
  ['table','Mere’s kitchen exchange','heart','pot','Parcels between introduced friends need only one space.','One end of the long table goes to the women with the scissors. The other goes to the men who came to hold the cord while they were working. The last kitchen parcel is half the size of the first.'],
  ['beam','Sal’s jointed beam','craft','yard','A space added on every main road link next to the Desk.','The two halves will swing quite independently. When one settler comes in with his hands full and one going out has an empty hook, the beam changes over without a sound.'],
  ['lantern','Don’s low lights','wild','cliff','No delays for headwind, mud or frost.','At the place where the shore used to be dark after supper, a row of small red lamps. The cart drivers take their lines from them and the walkers follow the carts.'],
  ['turn','Han’s stage entrance','guile','wing','Runners carry two extra loads instead of one.','A runner enters from the left with one bag quite visible. Then the cloth lifts. On the other shoulder he has a second basket and at his heels a small dog with a receipt.'],
  ['pace','Neri’s short rounds','heart','ride','Carriers return two hours earlier.','The new instruction is to carry a second bag for the old men and cut down through the kitchen garden. The runner comes back at dinner with a round of cheese on her knee.']
]
function enrollment(c,key) {
  const trained=c.done('messenger:five')||c.done('fleet:post')||c.done('road:courier')
  switch(key) {
    case 'lecture':return [4,c.state.bag.msgSheet?{msgSheet:1}:{ink:1},c.trait('scribe')]
    case 'pot':return [4,{bread:1},c.trait('speech')]
    case 'yard':return [4,{wood:2},c.trait('haul')]
    case 'cliff':return [4,{oil:1},c.trait('sight')]
    case 'wing':return [3,{cloth:1},c.trait('stealth')]
    case 'ride':return [trained?0:6,trained?{}:{rope:1},c.trait('speed')]
    default:return [0,{},0]
  }
}
export const current=f=>shifts.find(s=>s[0]===f.shift)[1]
export const schoolText=f=>'Working rules · '+current(f)+'. Train the local staff once. Change rules freely between departures. One set in force at a time.\n\nAdd reading glasses to Lore, speech to Heart, haul to Craft, sight to Wild, stealth to Guile. Short rounds use Heart + speed instead, or experience with five hand deliveries, the mail coach or the scarlet satchel.'
export function school(c,add) {
  const f=c.f
  if(f.page!=='school')return
  for(const [id,label,skill,key,hint,text] of shifts){
    const trained=f.training.includes(id), [need,cost,extra]=enrollment(c,key)
    const score=skill?c.rank(skill)+extra:0
    const disabled=id===f.shift?'In force':!trained&&need>score?'Need '+skill+' with bonus '+need+' (now '+score+')':''
    add('shift'+id,(trained?'Use ':'Teach ')+label,{group:'Working rules',hours:trained?0:2,cost:trained?{}:cost,hint,disabled},()=>{
      f.shift=id
      if(!trained) {
        f.training.push(id)
        c.xp(skill,2)
        if(f.training.length===7)c.mark('college','Taught all six households’ methods at the pier post')
      }
      c.log(text)
    })
  }
}
