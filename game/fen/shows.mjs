// Exhibition certificates are attached to the transported specimen, separate
// from the families' current houses. Every test can be met with local seeds.
import {nOf,pair,short} from './houses.mjs'
import {title} from './postroad.mjs'
const shows=[
  {
    key:'double',place:'spit',label:'The double prow',spec:'A palindrome with at least three different rib letters.',
    test:x=>new Set(x).size>=3&&x===x.split('').reverse().join(''),
    prize:'Add one permanent change of lead rib on all voyages.',
    text:'They saw a hole in the back wall of the house and attach a tiller. When the next wave comes the man on the front tiller lets go and the man at the back takes over. Nobody can tell when the change happened.'
  },
  {
    key:'seed',place:'ford',label:'The unbroken sleep',spec:'Three beds, two gardens, one keel. No matching opposite pair.',
    test:x=>nOf(x,'B')===3&&nOf(x,'G')===2&&nOf(x,'K')===1&&[0,1,2].every(i=>!pair(x,i)),
    prize:'All travelling houses start with room for two more food.',
    text:'There are three children on the ford whose mothers went to sea in the same boat. Trade has taken them different ways since then. All three are asleep in the testing shed before you have finished filling in the forms.'
  },
  {
    key:'lantern',place:'rain',label:'The floating chandelier',spec:'A pair of windows, a pair of lamps and a pair of keels. Each pair opposite.',
    test:x=>['W','L','K'].every(k=>nOf(x,k)===2)&&[0,1,2].every(i=>pair(x,i)),
    prize:'Start every voyage with two extra light and space for both.',
    text:'The rain starts falling up through the floor and out through the roof. Where light passes through it the outlines of a second city are briefly visible, suspended in the dark, the whole town upside down.'
  }
]
export function showList(s){
  const d=s.shows||{}
  return shows.map(h=>{
    if(d[h.key])return h.label+' · '+d[h.key].name+' · '+short(d[h.key].code)+'. '+h.prize
    const match=s.chosen.map(i=>s.lots[i]).filter(l=>h.test(l.code))
    return h.label+' at '+title(h.place)+'. '+h.spec+' '+h.prize+' '+(match.length?'Ready: '+match.map(x=>x.name).join(', ')+'.':'')
  }).join('\n\n')
}
export function judge(c,t,log){
  const s=c.f.slip
  for(const h of shows){
    if(t.at!==h.place||s.shows?.[h.key])continue
    const b=t.boats.find(b=>h.test(b.code))
    if(!b)continue
    s.shows??={}
    s.shows[h.key]={name:b.name,code:b.code}
    c.give('coin',6);c.xp('craft',2)
    log.push(h.label+' · '+b.name+' wins six coins. '+h.text+' '+h.prize)
    if(shows.every(x=>s.shows[x.key])){
      c.mark('exhibit','Grew three new breeds of house')
      c.give('fenSeed')
      log.push('The board gives you one seed of the very first house. Its cotyledons are a front door and a back door. A house that has somewhere to go.')
    }
  }
}
