/*
 * Square = sense * 5 + memory. First four cells are Take, Hide, Give, Bite.
 * Simultaneous poems append Rye's Find, Name, Keep, Spit. In Rye-only
 * lessons the first four cells are hers. No mutation of input positions.
 * Working on a new poem? BFS on slide(...), indexed by positions.join().
 * Solutions in the stories are also the player's optional hints and replays.
 */
export const senses=['Eye','Ear','Skin','Nose','Tongue']
export const times=['Fair','Bath','Wake','Hunt','Stone']
export const hands=['Take','Hide','Give','Bite']
export const faces=['Find','Name','Keep','Spit out']
export const directions=['North','East','South','West']
export const initial=[0,4,24,12]
export const other=[20,4,0,18]
export const twin=[...initial,...other]
export const coding='THGB', compass='NESW'
export const script=s=>s.trim().toUpperCase().split(/[ ,./]+/).filter(Boolean)
export const decode=s=>[coding.indexOf(s[0]),compass.indexOf(s[1])]
export function slide(before,verb,dir,mode=''){
  const out=before.slice()
  for(let off=0;off<before.length;off+=4){
    if(off===0&&mode==='face'||off===4&&mode==='hand') continue
    const d=off&&dir%2===1?(dir+2)%4:dir
    let p=before[verb+off]
    for(let count=0;count<(mode==='step'?1:4);count++){
      if(d===1&&p%5===4||d===3&&p%5===0)break
      const next=p+[-5,1,5,-1][d]
      if(next<0||next>=25||before.indexOf(next,off)>=off&&before.indexOf(next,off)<off+4)break
      p=next
    }
    out[verb+off]=p
  }
  return out
}
export const match=(pos,aim)=>Object.entries(aim).every(([i,p])=>pos[i]===p)
export const replay=(start,line)=>script(line).reduce((pos,s)=>slide(pos,...decode(s)),start)
