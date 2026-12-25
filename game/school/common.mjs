// School shares a single location. Rooms are zero-hour walks. Travel away
// mid-exercise leaves the board exactly as you left it, even over a long trip.
export const terms=['','The Wasps','The Ice','The Thaw']
export const subjects={gaol:'Gaolbreaking',soup:'Ransom Cookery',wake:'Professional Mourning'}
export const staff={gaol:'Mr Five',soup:'Dame Rosin',wake:'Uncle Bell'}
export const skills={gaol:'guile',soup:'craft',wake:'heart'}
export const pupils=['Kit','Sedge','Malva','Odo']
export const standings=[[5,7,6,4],[7,6,5,8],[8,7,9,6]]
export const sum=xs=>xs.reduce((a,b)=>a+b,0)
export const dots=n=>'★'.repeat(n)+'·'.repeat(3-n)
export const year=f=>Math.min(f.term,3)
export const enrolled=f=>f.term>0&&f.term<=3
export const passes=f=>Object.values(f.grades).filter(Boolean).length
export const score=f=>sum(Object.values(f.grades))+f.extra
export const rankOf=(f,i)=>standings[year(f)-1][i]+f.bonus[i]
export const home=f=>{f.room='hall';f.focus=''}
// The map and the order of service are scratch work. Remember only the
// exercise, never world time, gear changes or results from a finished paper.
export function pencil(g){
  const {drafts,...position}=g
  g.drafts??=[]
  g.drafts.push(structuredClone(position))
}
export function erase(c,add,g) {
  if(!g.drafts?.length)return
  add('undo','Rewind the last step',{hours:0,group:'Examiner',hint:'Change this paper only. The result is final when the paper ends.'},()=>{
    c.f.game={...g.drafts.pop(),drafts:g.drafts}
    c.log(g.kind==='wake'?'Uncle Bell slides the card back under your thumb.':'Five wipes a footprint from the plan with his cuff.')
  })
}
export function bond(c,i,n) {
  const f=c.f, was=f.bond[i]
  f.bond[i]=Math.max(-3,Math.min(6,was+n))
  if(f.bond[i]!==was)c.log(pupils[i]+(n>0?' warms to you':' draws away')+' ('+f.bond[i]+').')
}
export function slip(c,key,text) {
  if(!c.f.leads.includes(key)) {
    c.f.leads.push(key)
    c.log('For the little file under your mattress. '+text)
  }
}
export function report(c,points,story) {
  const f=c.f, k=f.game.kind
  f.game=null
  c.log(story)
  if(!points) {c.log('No pass. You can sit again, as often as you need.');return}
  const old=f.grades[k]
  c.log(subjects[k]+'  '+dots(points)+(old>=points?'   Your old result stands.':'   Entered in the book.'))
  if(points<=old)return
  f.grades[k]=points
  c.xp(skills[k],points-old)
  if(points===3) {
    c.give('coin',2)
    c.log('Two silver pieces from the prize fund. The stamp is a little off centre.')
  }
}
export function sheet(f) {
  return Object.keys(subjects).map(k=>subjects[k]+' '+dots(f.grades[k])).join('   /   ')
}
