// Mirrors are reversible. Rays start in the named edge cell, light each
// cell they cross and report the exact side of exit, including corners.
import {kit} from './fathoms.mjs'
import {menu,bond} from './town.mjs'
const puzzles=[
 ['A light below the street',['B3','D1','B1','D3','C3'],[
   ['A3',1,'E3 east',['B2','D2']]],'Light the two red shutters in the middle row of the chapel windows.'],
 ['The answering rooms',['C3','B2','D2','D4','B4','E5'],[
   ['A4',1,'E4 east',['B3','D3']],['C5',0,'E3 east',['C4']]],'Two families inside the glass cupboard are trying to talk over each other. Separate their light.'],
 ['The night ferry',['C4','B2','D3','E4','E2','B5'],[
   ['A5',1,'C1 north',['D4','B3']],['A3',1,'D1 north',['C3','D2']]],'Make a path for the little ferry right through the roof of the sea.']
]
const direction=['north','east','south','west']
const letter=i=>'ABCDE'[i]
const mirror=v=>['open','/','\\'][v]
function ray(f,start,d){
  const slots=puzzles[f.lenses][1]
  let x='ABCDE'.indexOf(start[0]),y=Number(start[1])-1
  const seen=new Set(),line=[]
  for(;;){
    const k=letter(x)+(y+1)
    if(seen.has(k+d))return [line,'loop']
    seen.add(k+d);line.push(k)
    const i=slots.indexOf(k),v=f.mirrors[i]
    if(v===1)d^=1
    if(v===2)d=3-d
    x+=[0,1,0,-1][d];y+=[-1,0,1,0][d]
    if(x<0||x>4||y<0||y>4)return [line,k+' '+direction[d]]
  }
}
function signals(f){
  return puzzles[f.lenses][2].map(([k,d,goal,lamps])=>{
    const [path,out]=ray(f,k,d)
    const missing=lamps.filter(x=>!path.includes(x))
    const good=!missing.length&&goal===out
    return [good,k+' '+direction[d]+' → '+goal+' through '+lamps.join(', ')+'.\n'+path.join(' · ')+' → '+out+(missing.length?' · dark '+missing.join(', '):'')+(good?' ✓':'')]
  })
}
const access=f=>f.lenses===0?kit(f).length===3:f.lenses===1?f.skySeen:f.lenses===2&&!!f.echo.nel
const why=f=>['Bring the pear lens, clock spring and clapper to the surface.','Talk through the glass in the air cupboard.','Bring Nel the notched oar and choose his reply.'][f.lenses]
export function opticsMenu(c,add){
  const f=c.f
  if(f.lenses===3)return
  add('prism',puzzles[f.lenses][0],{group:'Lens bench',hours:0,hint:access(f)?puzzles[f.lenses][3]:why(f),disabled:access(f)?'':why(f)},()=>{
    f.panel='prism';c.log(puzzles[f.lenses][3])
  })
}
export function prismView(c){
  const f=c.f
  return puzzles[f.lenses][0]+' · five columns A to E run east. Rows 1 to 5 run south. Mirrors turn both rays. / sends east to north and west to south. The reverse slope does the opposite. Cycle each through open, /, \\.\n\n'+signals(f).map(s=>s[1]).join('\n\n')
}
export function prism(c,add){
  const f=c.f,[,slots]=puzzles[f.lenses]
  slots.forEach((k,i)=>{
    const n=(f.mirrors[i]+1)%3,m=f.mirrors.slice();m[i]=n
    const results=signals({...f,mirrors:m})
    add('mirror'+i,k+' · '+mirror(f.mirrors[i])+' → '+mirror(n),{group:'Reflectors',hours:0,hint:results.map(s=>s[1].split('\n')[1]).join(' / ')},()=>{
      f.mirrors=m;c.log(k+' · '+mirror(n)+'.')
    })
  })
  add('beam','Send the light',{hint:'Every ray must pass its shutters and leave by its marked edge.',disabled:signals(f).every(r=>r[0])?'':'Match the paths and exits.'},()=>{
    f.lenses++;f.mirrors.fill(0);f.panel='deep';c.xp('lore',3)
    if(f.lenses===1){
      f.beacon=true;c.mark('beacon','Lit the drowned street beneath the Eight Doors')
      c.log('The lens turns. Below the lip of the well a whole street comes on, first the upper rooms, then the dark interiors of the shops, finally the dusty little bulb over a new brass nine. The air cupboard is open on the flood.'+(c.items.tenementLadle?' A fourth sea fills the windows in Basket End.':''))
    }else if(f.lenses===2){
      c.mark('answers','Spoke through the roof of the sea')
      c.log('The windows fill with little dots of light. “DEAR WOMAN WITH THE VERY LARGE BABY. PLEASE TELL OUR CARRIER WE CAN STAND ANOTHER MONTH OF PEARS BUT WOULD PREFER AN EARLY START.” Sarra runs a finger over the words and laughs until she has to sit down.')
    }else{
      c.mark('nightboat','Opened a night ferry to the ninth door');c.give('portBeam');bond(f,'nel',2)
      c.log('A child’s arm comes out of the well, holding out a flat apple roughly the colour of a pumpkin. Her brother follows her up, then the man with the slate, then, one basket at a time, the whole population of the ninth door. The ferry comes on behind them, lit from all sides as it rises slowly through the glass. You have a new street to settle.')
    }
  })
  add('blankglass','Open all shutters',{hours:0},()=>{f.mirrors.fill(0);c.log('The light passes straight through.')})
  menu(c,add,'deep','Back to the wellhead','Keep the mirrors set.')
}
