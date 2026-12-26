// The hall keeps one completed opening per table. Hidden cards and nerve
// thresholds survive a replay. The copy has no stake and cannot change tells.
import {title,games,signed} from './labels.mjs'
const clone=h=>JSON.parse(JSON.stringify(h))
const evidence=[
  ['A cargo of lead','A pair of customs officers swear the scow could not carry two full loads in the order stamped in the book. Show a perfect 12 and 12. The crane operator has signed every weight.','The customs men ask if they might borrow the crane operator. She comes back smiling, her warehouse keys in her hand.',
    {cargo:5,sides:[0,0],turn:true,peek:true,deck:[5,2,4,1,3,6,3,6,2,4,1]}],
  ['The pilot’s pension','They say a boy of thirteen could not have won against Old Oyster with these boats. Here is the queue from his copybook. Win it yourself.','The boy is an old man now. He puts his thumb under his eye to catch the first tear. “Forty years of back pay,” he says.',
    {q:[[0,3],[2,4],[1,1],[1,2],[1,3],[2,1],[2,2],[0,4]],p:[0,0,0],level:2,mentor:true}],
  ['The salt widow','A woman with a 2 took a pot off Evie’s 6. The club swears somebody must have passed a card. Take the same pot. Evie’s nerve is exactly what it was that night.','The widow pulls a mantilla back from her face. “All those years I thought I’d been clever. She was just frightened.”',
    {mine:2,foe:6,live:[2,3,6,7,9],out:[1,4,5,8],rival:0,open:true,nerves:32,reputation:0,signal:false,sharp:true,clue:0}]
]
export function preserve(c,h){
  if(h.mode==='cash'||h.mode==='practice')c.f.opening=clone(h)
}
export function file(c,h,delta){
  const f=c.f
  if(f.opening&&!f.files[h.k]?.locked)f.files[h.k]={deal:f.opening,original:delta,best:delta,locked:false}
  f.opening=null
}
export function outcome(c,h,score,report){
  const f=c.f
  f.page='hall'
  c.log(report+' Score '+signed(score)+' units.')
  if(h.mode==='record'){
    const r=f.files[h.k]
    if(score>r.best){
      r.best=score
      c.log('An improvement. The clerk marks the new line in green.')
      if(!f.lessons.includes(h.k)){
        f.lessons.push(h.k)
        c.xp('lore',2)
        c.log('The clerk takes your original and the copy away to show the apprentices.')
      }
    }else c.log('Best on this hand · '+signed(r.best)+'.')
    return
  }
  if(score<(h.k===0?4:1)){
    c.log('The bench wants a better demonstration. You can try again from the same deal.')
    return
  }
  f.proved.push(h.k)
  c.log(evidence[h.k][2])
  c.xp('heart',2)
  if(f.proved.length===3){
    c.mark('bench','Overturned three convictions on the old gaming bench')
    c.give('wheelhouseGavel')
    c.log('The court votes to sit only on alternate Tuesdays from now on. The clerk leaves you his little gavel. At sea you may call for a second hand in person each shift.')
  }
}
export function hallText(f){
  if(f.study>=0){
    const r=f.files[f.study],h=r.deal
    return games[f.study]+' · originally '+signed(r.original)+' units · best '+signed(r.best)+'. '+(r.locked?'Pinned. Later hands cannot replace it.':'Replaced by your next ordinary hand here.')+'\n\n'+[
      'All weights in order · '+[h.cargo,...(h.deck||[])].join(' ')+'.',
      'Same queue, same opponent. Liv can call every reply.',
      'Your card '+h.mine+' · opponent '+h.foe+'. They react to your bets just as they did that night.'
    ][f.study]
  }
  return 'The gaming bench · '+f.proved.length+'/3 verdicts overturned. The court has impounded three disputed deals. Reproduce each result to clear the player. You get the dealer’s notes and unlimited attempts. No coin at stake.\n\nThe clerk also keeps your last paid or practice hand at each game. Inspect the hidden information and try a different line. Pin a hand to keep it.'
}
function launch(c,k,record){
  const f=c.f,h=clone(record?f.files[k].deal:evidence[k][3])
  f.hand={...h,k,units:1,buy:0,mode:record?'record':'proof',mentor:true,sharp:true,peek:true}
  c.log(title(f.hand)+'. '+(record?'The clerk opens a clean sheet.':evidence[k][1]))
}
export function hall(c,add){
  const f=c.f,k=f.study
  if(k>=0){
    const r=f.files[k]
    add('again','Play this hand again',{hours:0,hint:'Free copy. The original result stands.'},()=>launch(c,k,true))
    add('pinFile',r.locked?'Unpin the hand':'Pin this hand',{hours:0,hint:'A pinned hand stays until you unpin it.'},()=>{
      r.locked=!r.locked;c.log('The clerk adjusts a brass pin at the top of the sheet.')
    })
    add('shelf','Close the file',{hours:0},()=>{f.study=-1;c.log('The file goes back on the shelf.')})
    return
  }
  for(const [i,[t,hint]] of evidence.entries())if(!f.proved.includes(i)){
    add('prove'+i,t+' · '+games[i],{group:'Appeals',hint},()=>launch(c,i,false))
  }
  for(const [i,r] of f.files.entries())if(r)add('study'+i,'Inspect '+games[i]+(r.locked?' (pinned)':''),{hours:0,group:'Your hands',hint:'Original '+signed(r.original)+' units · best '+signed(r.best)+'.'},()=>{
    f.study=i;c.log('The ink on the first line is still wet.')
  })
  add('hallExit','Return to the tables',{hours:0},()=>{f.page='floor';c.log('The bailiff lets you out.')})
}
