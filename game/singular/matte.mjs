// The plate is copied when mounted. Replacing a negative in Outside can
// never strand a player or move their saved prints to a new set.
import {compile,fresh,films,frame} from './films.mjs'

const local='1221210121202211'
const remote=c=>c.state.flags.outside?.negative?.grid
const negative=c=>/^[012]{16}$/.test(remote(c)||'')?remote(c):''
export const activeReel=f=>f.now==='matte'?f.proof:f.reels[f.now]
export function activeFilm(f){
  if(f.now!=='matte')return films[f.now]
  const plate=f.proof.plate
  const rows=[0,4,8,12].map(i=>'.'+[...plate.slice(i,i+4)].map(n=>'.~!'[n]).join('')+(i===12?'X':'#'))
  rows[0]=rows[0].slice(0,4)+'P#'
  return compile({
    map:['S....#',...rows],limit:19,title:'I saw you growing up',who:f.shadow||'your shadow',prop:'a family portrait',
    tip:'Walk down the west edge and out along the bottom. Print that walk twice first. Hold instead of walking vertically in one print. Hold instead of walking horizontally in the other. For the portrait, visit E2 before going straight down to E5.',
  })
}
function project(c,plate){
  const f=c.f
  f.now='matte';f.tip=false
  if(plate){
    f.proof={plate}
    Object.assign(f.proof,fresh(activeFilm(f)))
  }
  c.move('singularScreen')
  c.log('The back of the screen. A very young child has just stood up in the garden and is waiting for someone to see. In its shadow an adult stands very still. You recognise your own best coat.')
}
export function matteActions(c,add){
  const f=c.f,plate=negative(c),group='Double bill'
  if(!f.landed.shift&&!plate)return
  if(f.proof)add('continueMatte','I saw you growing up'+(f.proof.won?' · encore':' · resume'),{group,hours:0,hint:'Keep the sheet and all prints.'},()=>project(c))
  const mount=(id,name,sheet,hint)=>{
    if(!sheet||f.proof?.plate===sheet)return
    add(id,name,{group,hours:0,hint:hint+(f.proof?' Replaces only this film’s current walks and prints.':'')},()=>project(c,sheet))
  }
  mount('fromOutside','Project the last sheet from Outside',plate,'Turn circles into floor, triangles into water, squares into sun. A portrait covers the top right mark.')
  if(f.landed.shift)mount('fromLift','Project the drumskin',local,'A childhood film was stretched over the big drum. Try for the portrait to turn prints inside out.')
}
export function finishMatte(c,g,r){
  const f=c.f
  if(!f.birth){
    f.birth=true
    c.log('A pair of hands clap in the dark. The little one sits straight down on the grass. In every frame that follows, for the whole length of the garden, the two shadows walk hand in hand.')
    c.mark('birth','Saw a shadow take its first steps')
    c.xp('heart',3)
  }else c.log('This time through, you see how hard the child had to concentrate to take the first step.')
  if(r.path.includes(g.board.indexOf('P'))){
    r.prize=true
    if(!f.mirror){
      f.mirror=true
      c.give('singularPortrait')
      c.log('You pull the portrait off the line. Two children side by side. Under both of them, in a large unsteady hand, the word ME. Turn it over and there they are again, the other way round. You can mirror any print at frame zero.')
      c.mark('portrait','A photograph of both of you')
    }
  }
  r.record=Math.min(r.record||Infinity,frame(r));r.won=true
  r.script='';r.path=[g.start];r.flash=0
  c.move('singularHouse')
}
