import {season} from '../weather/climate.mjs'

// Once a regular has told both stories you can feed someone on their route.
// Snapshot the season on invitation. The booking can cross a season boundary.
const hot=p=>['pot','fire','smoke'].includes(p.method)
const fish=p=>p.input.some(k=>['fish','coreEel','corePerch','coreBream','coreCure','feastMussel'].includes(k))
const calendar={
  spring:['3 sharp or more',p=>p.v[1]>=3],
  summer:['chill or whisk, at most 2 deep',p=>['ice','foam'].includes(p.method)&&p.v[2]<=2],
  autumn:['stew, roast or smoke, at least 3 sweet',p=>hot(p)&&p.v[0]>=3],
  winter:['stew, roast or smoke, at least 4 deep',p=>hot(p)&&p.v[2]>=4],
}
// Guest order follows the front desk. Every combination can be cooked with
// two purchases and the four starting methods. Imports and seasoning count.
const errands=[
  ['the other Nessas','Repeat a single ingredient',p=>new Set(p.input).size===1,'feastBrine',
    'Nessa divides the food between two jars. She puts them in the same barrel, one on either side of a chalk line.',
    '“One of me sent her compliments. The other one sent the jar back full. I can’t for the life of me think what I meant by it.”'],
  ['the ferryman','Include fish',fish,'coreEel',
    'Orris ties the parcel to the end of a boat hook. “He won’t let us land. I can just reach.”',
    '“He hooked the empty pot on as we went by. I had to shout at him to get my spoon.”'],
  ['the little country','Chestnut cap, no fish',p=>p.input.includes('feastCap')&&!fish(p),'feastRose',
    'Alix asks for a pin. She pricks a hole in the paper so they can tell from the other side when supper’s landed.',
    '“Fed a regiment. It’s all down in the regimental returns.” Alix shows you a speck of paper on the tip of her finger.'],
  ['a patient learning to taste again','At least 1 of each taste',p=>p.v.every(v=>v>=1),'coreHoney',
    'Mim asks you to write down the tastes in order. She folds the paper with the answers inside.',
    'Mim opens the folded paper. Three ticks in a shaking hand.'],
  ['the two toll clerks','Two tastes tied above zero',p=>p.v.some((n,i)=>n>0&&p.v.indexOf(n)!==i),'feastDate',
    '“Give me a minute to get it through,” says Tove. “They’ll weigh it coming and going.”',
    '“They weighed the empty dish and charged me for the difference. I’m so proud of them.”'],
  ['the seven bell ringers','Exactly 7 points across all tastes',p=>p.v.reduce((a,b)=>a+b,0)===7,'coreMalt',
    'Jules counts out the spoons again. There’s one with a long crooked handle for the man who can’t let go of the rope.',
    '“Heard the bells last night? That bit in the middle where it all went wrong was a toast to you.”'],
  ['the grafting class','Black fig or green grape with mint or soft curd',p=>p.input.some(k=>['feastFig','feastGrape'].includes(k))&&p.input.some(k=>['herb','feastCurd'].includes(k)),'feastSour',
    'Sar binds the parcel like a graft. “I have a class of eight. Six of them will never have tasted the vine they’re working on.”',
    '“One of them asked for a slip to grow at home. That’s a first.”'],
  ['the palace cooks','Use bread in an unnamed dish',p=>p.input.includes('bread')&&!p.key,'feastPear',
    'Bette seals the basket with a thumbprint. “A recipe with a name has to go through the steward. This goes straight to the girls.”',
    'Bette reads you the note hidden under the basket lining. “Your Majesty. Can we have the recipe?”'],
]
export const available=(c,i)=>c.f.calls[i]>=2&&c.f.sent[i]!==Math.floor(c.hour/336)
export function invite(c,i) {
  const f=c.f,period=Math.floor(c.hour/336)
  f.parcel=available(c,i)?{period,season:season(c)}:null
  if(f.replies[i]) {
    c.log(errands[i][5])
    f.replies[i]=false
  }
}
export function offer(f) {
  if(!f.parcel)return ''
  const [who,rule]=errands[f.guest],s=f.parcel.season
  return 'Or pack a '+s+' parcel for '+who+' · '+rule+' · '+calendar[s][0]+'.'
}
export function missing(f,p) {
  const [,rule,ok]=errands[f.guest], [extra,test]=calendar[f.parcel.season]
  return [!ok(p)&&rule,!test(p)&&extra].filter(Boolean).join(' · ')
}
export const recipient=f=>errands[f.guest][0]
export const gift=f=>errands[f.guest][3]
export function pack(c) {
  const f=c.f,i=f.guest
  c.give(gift(f))
  c.log(errands[i][4]+' You receive '+c.item(gift(f)).name.toLowerCase()+'.')
  f.sent[i]=f.parcel.period
  f.replies[i]=true
}
