// Copy actual shots, including substitutions. Recasting switches seats and lead.
import {people} from './people.mjs'
import {calls,seat,beginTurn} from './match.mjs'
import {boards,rack,cost} from './ring.mjs'
const summary=v=>people[v.opponent].name+' '+v.score.join('–')+' · '+calls(v)
const current=f=>f.keepPlate?f.savedPlate:f.last
export function choirScene(f){
  const v=current(f)
  return [
    'Linnet works a game into the hem of your coat. “I keep my husband’s last match here.” She shows you her ankle. “There are days when it’s cheaper than the boat and almost as good.”',
    (f.keepPlate?'Saved':'Latest')+' game · '+summary(v)+'.',
    'The choir plays your six shots as blue, moving first from your old seats. Take the opponent’s rack ('+rack(v.types.slice(3))+') or use your current rack. No cup help or moving rail.',
    'Beat your own winning game with the original opposing rack to give a voice its freedom. Bring back three different opponents for the conductor’s place. Freed · '+(f.voices.map(id=>people[id].name).join(', ')||'none')+'.'
  ].join('\n\n')
}
function duet(c,k){
  const f=c.f,plate=current(f)
  // A suspended rehearsal keeps its own fairs, paste and crossings, even if
  // the player recuts those pairs in place at the bench before resuming.
  const board=k===2?structuredClone(f.board):boards[people[plate.opponent].board]
  const swapped={...board,men:board.men.slice(3).concat(board.men.slice(0,3))}
  const p=people[11],m=seat({...p,rack:plate.types.slice(0,3)},k===0?plate.types.slice(3):f.rack,swapped)
  m.home=c.at;m.ghost=plate;m.original=k===0
  m.thread[1]=Math.max(5,plate.runs.reduce((n,r)=>n+cost(r),0))
  m.cup=false;m.friendly=false
  f.match=m;f.reading=false
  beginTurn(m,p);c.move('mastersTable');c.log(p.meet)
}
export function choirActions(c,add){
  const f=c.f,plate=current(f)
  const winning=plate.score[0]>plate.score[1]
  if(!f.match){
    add('standin','Take '+people[plate.opponent].name+'’s place',{hint:winning?'Beat your winning echo.':'Practice. Free voices from games you originally won.'},()=>duet(c,0))
    add('ownrack','Try your rack against the echo',{hint:rack(f.rack)+'. Practice.'},()=>duet(c,1))
    add('glasshouse','Sing it on the house board',{hint:f.board.title+' with your current rack. Practice.'},()=>duet(c,2))
  }
  if(!f.keepPlate)add('file','Keep this plate'+(f.savedPlate?' over the saved game':''),{hours:0,hint:'Set aside this game so you can play others.'},()=>{
    f.savedPlate=f.last;f.keepPlate=true;c.log('Mother Thaw staples the hem in place.')
  })
  if(f.savedPlate)add('sleeve',f.keepPlate?'Read latest game':'Read saved game',{hours:0,hint:summary(f.keepPlate?f.last:f.savedPlate)},()=>{
    f.keepPlate=!f.keepPlate;c.log('You turn the coat inside out.')
  })
  add('hush','Leave the rehearsal',{hours:0},()=>{f.singing=false;c.log('Linnet breaks the thread with her teeth.')})
}
export function finishDuet(c,m,points){
  const f=c.f,v=m.ghost
  if(points!==3||!m.original||v.score[0]<=v.score[1]||f.voices.includes(v.opponent)){
    if(points===1&&!f.unison){
      f.unison=true;c.mark('unison','Played a perfect unison with the Moth Choir')
      c.give('gem')
      c.log('All the lamps in the room go out at once. Two hands in the dark put a little white stone in yours.')
    }
    return
  }
  f.voices.push(v.opponent);c.xp('heart',2);c.give('coin',6)
  c.log('The singer takes a slow breath. In a voice pitched exactly like '+people[v.opponent].name+'’s, the first word out is “Again.” The rest of the choir pass round the plate. Six coin.')
  if(f.voices.length===3){
    c.mark('conductor','Restored three voices to the Moth Choir')
    c.give('mastersBaton')
    c.log('Linnet twists a glass rod out of the light above her head. “The next game’s yours to conduct.” Hold the baton to read every reply in ordinary lamp bowls.')
  }
}
