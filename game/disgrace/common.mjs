import towns from './towns.mjs'
import rooms from './rooms.mjs'
export const folk={...towns,...rooms}
export const ids=Object.keys(folk)
export const roles=['palm','barter','salt']
export const clerk=c=>c.past==='cell'
export const active=c=>clerk(c)||roles.includes(c.job)
export const job=c=>roles.includes(c.job)?c.job:'cell'
export const title={cell:'Clerk',palm:'Cutpurse',barter:'Factor',salt:'Smuggler'}
export const id=k=>'disX'+k
export const owner=k=>folk[k][0]
export const prop=k=>folk[k][3]
export const taste=k=>folk[k][5]
export const rank=k=>folk[k][7]
export const desires=['vanity','fear','greed','spite']
export const mirror={vanity:'fear',fear:'greed',greed:'spite',spite:'vanity'}
export const target=c=>folk[c.at]
export const loose=(c,k)=>c.has(id(k))&&!c.wears(id(k))
export const trophies=c=>ids.filter(k=>loose(c,k))
export const seen=(c,k)=>!!c.state.bag[k]
export const stolen=f=>Object.keys(f.taken).length
export const hand=c=>c.rank('guile')+c.trait('stealth')
export const tongue=c=>c.rank('heart')+c.trait('speech')
export const pen=c=>c.rank('lore')+c.trait('focus')
export const eye=c=>c.rank('wild')+c.trait('sight')
export const team=c=>c.f.party?.length||0
export const family=c=>c.f.firm||'The Rare Perfection Company'
export const alias=c=>c.f.alias||c.name
export const page=(f,k)=>{f.page=k;f.side=0}
export const score=(c,k)=>Object.values(c.f.taken).filter(r=>r===k).length
export function menu(c,add,k,label,hint='',group='Good company'){
  add('open'+k,label,{group,hours:0,hint},()=>{
    page(c.f,k);c.log(label+'.')
  })
}
export function act(c,add,group){
  return (key,label,hint,run,options={})=>add(key,label,{group,hint,...options},run)
}
export function award(c,k,title,item){
  if(c.mark(k,title)&&item){c.give(item);c.log('Into your pocket · '+c.item(item).name+'.')}
}
export function steal(c,k=c.at,as=job(c)){
  const f=c.f
  if(f.taken[k])return
  // A clerk or a planted item can claim the prize in a half-picked pocket.
  // The crowd shortcut explicitly surrenders the lining in palm.mjs.
  if(f.page!=='hand'&&f.palm[k])f.palm[k].stack=f.palm[k].stack.filter(x=>x!=='prize')
  f.taken[k]=as;c.give(id(k));c.xp('guile',rank(k)>1?2:1)
  c.log('You have the '+prop(k).toLowerCase()+'. '+folk[k][4])
  if(stolen(f)===1)award(c,'first','Made a start on a bad reputation')
  if(stolen(f)===6)award(c,'six','Had six strangers on the hook','disComb')
  if(stolen(f)===20)award(c,'twenty','Made a fool of twenty people','disMonogram')
  if(ids.every(t=>f.taken[t]||!towns[t]))award(c,'circuit','Skinned every station on the old and new roads','disHound')
  if(roles.every(r=>score(c,r)>=3))award(c,'all','Made a living in three crooked trades','disCigar')
}
export function init(){
  return {page:'',side:0,q:null,taken:{},started:false,heard:false,first:'',alias:'',firm:'',angle:{},used:{},training:{},
    disgrace:'',post:[],swaps:[],palm:{},shame:0,
    broke:[],diverted:[],cargo:[],chits:[],profit:0,secrets:[],
    course:0,clatter:0,table:[],favours:[],loot:0}
}
const wearable={
 inn:['feet',{speed:1,luck:1}],green:['charm',{luck:2}],market:['offhand',{stealth:1,guile:1}],
 quay:['hand',{speech:1}],woods:['charm',{wild:1}],fen:['tool',{focus:2}],coast:['charm',{sail:2}],
 pass:['head',{warmth:2}],mine:['hand',{dig:2}],ruin:['head',{speech:2,spirit:1}],
 high:['charm',{warmth:2}],sun:['offhand',{heart:1}],glass:['offhand',{sight:1,spirit:2}],
 red:['tool',{speech:2}],steppe:['back',{haul:1}],court:['charm',{luck:1,blade:1}],
 free:['hand',{guile:1,haul:1}],spire:['charm',{speech:1}],veil:['charm',{spirit:2}],
 knMarch:['hand',{speed:2}],knTent:['head',{warmth:3}],heistHouse:['tool',{stealth:2}],gaolWash:['hand',{luck:2}],
 spyRoom:['body',{stealth:3}],silkGate:['hand',{might:2}],pressRoom:['charm',{lore:1}],innTap:['charm',{luck:1}]
}
const item=(name,desc,slot,traits,value=15)=>({name,desc,tags:'curio',value,...slot?{slot,traits}:{}})
export const items=Object.fromEntries(ids.map(k=>[id(k),item(prop(k),folk[k][4]+' Taken from '+owner(k)+'.',...(wearable[k]||[null,null]),3+rank(k)*3)]))
Object.assign(items,{
 disCrown:item('Orphan’s crown','A split hazel wand, bent round a small head.','head',{heart:2,luck:1}),
 disGlove:item('The green glove','For the use of the third hand.','hand',{guile:2,focus:1}),
 disDouble:item('The king’s little double','Even after death the little neck turns when someone mentions the law.','charm',{spirit:2,speech:1}),
 disReed:item('A false majority','Speak into the oblong end and a crowd comes out of the other.','tool',{speech:2,guile:1}),
 disCup:item('The loving cup','All its handles are on the same side.','offhand',{luck:2,heart:1}),
 disPress:item('A portable press','For printing a public statement while it is still true.','tool',{lore:2,craft:2}),
 disPocket:item('Case of surrogates','Sneeze at one end of it and somebody at the other will bless you.','offhand',{speech:2,luck:2}),
 disPurse:item('Election purse','The little lock yields to a simple majority of the keys.','charm',{luck:3,guile:1}),
 disBadge:item('Partner’s pin','Closes both ways. On one side a silver letter P.','charm',{speech:2,heart:2}),
 disComb:item('Crooked comb','Alter your appearance in two strokes.','tool',{stealth:2,focus:1}),
 disMonogram:item('The public letter','Every monogram with more than three letters contains this one.','charm',{heart:1,guile:1,speech:2}),
 disHound:item('A very bad dog','Stolen from a painting of a saint. It gets you over walls.','mount',{speed:3,might:3,stealth:2},40),
 disCigar:item('The everlasting cigar','Make an entrance suited to a person of your professional accomplishments.','hand',{speech:2,luck:2,guile:1}),
 disVelvet:item('An invisible sleeve','The lining is made of the other side of a mirror.','hand',{guile:2,stealth:2}),
 disBook:item('The book of extraordinary prospects','Pages cut one shorter than the last. They all look like a profit.','tool',{lore:2,speech:2}),
 disHat:item('Black hat with a living brim','The brim goes down over your eyes at the sight of a guard.','head',{stealth:2,sight:2}),
 disTail:item('Wagtail','A long unwritten quill. Its owner is quite good at putting words in other people’s mouths.','tool',{focus:2,lore:1}),
 disPig:item('Clockwork pig','Penny slot on the back. Teeth on the inside.','offhand',{guard:1,might:2}),
 disFeast:item('A living invitation','A strip of skin from the old porter’s arm. The blue letters march up and down it when you’re hungry.','charm',{speech:2,heart:1}),
 disGold:item('Gilt mourning suit','The favourite suit of a man who didn’t expect a second outing.','body',{luck:2,stealth:2,guard:1},30),
 disBride:item('Rosemary’s hatpin','With a little practice it will fix a whole hat rack to the wall.','hand',{blade:2,focus:2},24),
 disWheel:item('Wheel of ruin','A carriage made for one very important person. Six brass horns announce your progress.','mount',{speed:3,haul:5,speech:2},50),
 disTeeth:item('A wolfish grin','Fits over the teeth. A good last word wherever you go.','head',{guile:2,blade:1,speech:1},27),
 disVole:item('The heart under the coat','Wear it for a second pulse. For the rest of your life it will be a beat ahead.','charm',{vigor:14,stealth:2},34),
 disBell:item('The clapper','Gold under brown paint. When the room becomes quiet, put this to your ear.','tool',{sight:2,spirit:2}),
 disLouse:item('Velvet louse','A well-fed bug of the breed used to test expensive furs.','charm',{luck:2,wild:1})
})
