import {films,letters,moves,tile,square,stop,frame,fresh,preview,advance} from './films.mjs'
import {silvers} from './lift.mjs'
import {activeFilm,activeReel,finishMatte} from './matte.mjs'

export const cast=f=>Object.values(f.reels).filter(r=>r.won).length
const capacity=f=>f.silver?3:2
const ready=(k,f)=>k==='bus'||f.reels.bus?.won&&(k!=='booth'||cast(f)>=3)
const lamp=c=>c.f.flash||c.rank('lore')>=5||c.job==='glass'
const shown=(g,r,t)=>r.prints.map(p=>square(g,stop(p,t))).join(' + ')||'none'
const emptyWalk=(g,r)=>{r.script='';r.path=[g.start];r.flash=0}
const wide=s=>[...s].map(ch=>String.fromCharCode(ch.charCodeAt(0)+0xfee0)).join('')
function chart(g,r){
  const t=frame(r)
  let map='　'+wide(letters.slice(0,g.w))
  for(let y=0;y<g.map.length;y++){
    let row=''
    for(let x=0;x<g.w;x++){
      const i=y*g.w+x
      row+=i===r.path.at(-1)?'@':r.prints.some(p=>stop(p,t)===i)?'&':g.board[i]
    }
    map+='\n'+wide(String(y+1)+row)
  }
  return map
}

// A print can cross the pedal for just one frame. The bus gate tests
// arrival, so the image needn't stay put during the walk to the exit.
function busPrompt(g,r,t,flash){
  const at=r.path.at(-1),here=g.board[at]
  if(here==='X'||t===g.limit)return ''
  if(here==='A')return 'You’re through. Step east to X even if the image moves away.'
  // From the left half of this set every approach to A goes through C2.
  const first=t+3-at%g.w+Math.abs(Math.floor(at/g.w)-1)
  const open=[]
  for(let i=first;i<g.limit;i++)
    if(r.prints.some(p=>g.board[stop(p,i)]==='a'))open.push(i)
  if(open.length){
    const timing=open.length===1?'frame '+open[0]:'frames '+open.join(', ')
    return 'Enter A from C2 on '+timing+'. Leave one step for X.'
  }
  if(flash&&!r.flash&&first<g.limit)return 'Your flash can open A even without an image. Leave one step for X.'
  if(here==='a')return 'Print this walk. Your image will hold the pedal from frame '+t+'. The new you starts back at B2.'
  if(!t)return (r.prints.length?'No image opens A in time for X. ':'')+'Walk north then east to the pedal. Print your walk. The new you starts back at B2.'
  if(r.prints.length)return 'No more openings in time for X. Cut back a step or start a fresh walk.'
  return 'Stand on the pedal at C1 and print your walk. From B2 the shortest route is north then east.'
}
export function reelScene(c){
  const f=c.f,g=activeFilm(f),r=activeReel(f),t=frame(r)
  const prize=r.prize?'keepsake safe':r.path.includes(g.board.indexOf('P'))?'carrying keepsake':'keepsake on set'
  const actors=r.prints.map((p,n)=>'Print '+(n+1)+' · '+p.script+' · '+square(g,stop(p,t))+(t>=p.path.length-1?' stays':' → '+square(g,stop(p,t+1))))
  const legend=g.features.map(([s,coords])=>s+' '+tile[s]+' '+coords).join(' · ')
  const law=[g.board.includes('A')?'Match gate to pedal.':'',g.board.includes('~')?'Water needs an image in the same row.':'',g.board.includes('!')?'Sun needs an image above you in the same column.':'',g.board.includes('O')?'Step in one window to come out the other.':''].filter(Boolean)
  return [
    g.title+' · Frame '+t+'/'+g.limit+' · @ '+square(g,r.path.at(-1))+' · '+prize+(lamp(c)?r.flash?' · flash spent':' · flash ready':''),
    chart(g,r)+'\n@ you · & image · # wall · dot floor\n'+legend,
    actors.concat('You · '+(r.script||'start')).join('\n'),
    law.join(' ')+' Check images on arrival. They repeat your walk and stay on its last square.',
    f.now==='bus'&&!r.won?busPrompt(g,r,t,lamp(c)):'',
    r.path.at(-1)!==g.board.indexOf('X')&&t===g.limit?'No frames left. Undo a step, rewind or print this walk.':'',
    f.tip?g.tip:'',
  ].filter(Boolean).join('\n\n')
}
function release(c,g,r){
  const f=c.f
  if(f.now==='matte')return finishMatte(c,g,r)
  if(!r.won){
    r.won=true
    r.cut=r.script
    c.log(g.end)
    c.xp(f.now==='wood'?'heart':'lore',2)
    c.mark(f.now,'Brought '+g.who+' through the screen')
    if(f.now==='bus'){
      c.give('singularTorch')
      c.log('Dovey gives you her ticket lamp. “Somebody wanted your seat.” There is a greasy handprint on the velvet. You hold your hand up to it. A perfect fit.')
    }
    if(cast(f)===2)c.log('A streak of darkness spills out from under the screen and runs up your sleeve. It speaks in a voice you know mostly as a vibration in the bones of your face. “They never take us out.” Look under the seats.')
    if(cast(f)===3)c.log('Tip slips the lock off the last can. Her hands look perfectly steady until she tries to set the lid down on the table.')
  }else c.log('An encore. '+g.who+' takes a bow from the stalls.')
  if(!r.prize&&r.path.includes(g.board.indexOf('P'))){
    r.prize=true;c.give(g.gift)
    c.log('You bring back '+g.prop+'. '+g.detail)
  }
  r.record=Math.min(r.record||Infinity,frame(r))
  emptyWalk(g,r)
  c.move('singularHouse')
}
export function reelActions(c,add){
  const f=c.f,g=activeFilm(f),r=activeReel(f),t=frame(r)
  const group='Frame '+(t+1)+' · images at '+shown(g,r,t+1)
  if(r.path.at(-1)===g.board.indexOf('X')){
    const bonus=!r.prize&&r.path.includes(g.board.indexOf('P'))
    add('develop',(r.won?'Finish the encore':'Bring out '+g.who)+(bonus?' with '+g.prop:''),{group:'Exit',hint:'Keep all prints. Return to the stalls.'},()=>release(c,g,r))
  }
  if(t<g.limit){
    for(const [m,name] of Object.entries(moves)){
      const p=preview(g,r,m,lamp(c))
      if(p.block==='Wall')continue
      add('step'+(m==='.'?'Hold':m),name+' · '+p.label,{group,hours:0,disabled:p.block},()=>{
        advance(g,r,m,lamp(c))
        c.log(name+' · '+p.label+'.')
      })
    }
    add('walk','Run several frames',{group,hours:0,input:{label:'Steps in order · N E S W and . to hold',initial:'',limit:48},hint:'Stops before the first blocked step. Spaces are ignored.'},s=>{
      const error=advance(g,r,s.toUpperCase().replace(/\s/g,''),lamp(c))
      c.log([error,'You stand at '+square(g,r.path.at(-1))+'.'].filter(Boolean).join(' '))
    })
  }
  const edit='Cutting bench'
  if(t){
    const expose=i=>{
      r.prints[i]={script:r.script,path:r.path}
      if(!f.firstPrint)f.firstPrint=r.script
      c.log('Another strip of light goes round the black hole. The last image will stand at '+square(g,r.path.at(-1))+'.')
      emptyWalk(g,r)
    }
    if(r.prints.length<capacity(f))add('print','Print this walk & rewind',{hours:0,group:edit,hint:'Keep an image of these steps. The image holds the last square. Only you can carry P to the exit.'},()=>expose(r.prints.length))
    else r.prints.forEach((p,i)=>add('replace'+i,'Print over '+(i+1)+' · '+p.script,{hours:0,group:edit,hint:'Replace this print with your current walk and rewind. The new print keeps its path even if it needed the old image.'},()=>expose(i)))
    add('cut','Undo one step',{hours:0,group:edit},()=>{
      if(t===r.flash)r.flash=0
      r.path.pop();r.script=r.script.slice(0,-1)
      c.log('The film slips back one frame.')
    })
    if(t>1)add('rewind','Rewind your walk',{hours:0,group:edit,hint:'Keep the prints.'},()=>{
      emptyWalk(g,r);c.log('The opening shot. Your mouth is still open from what you were going to say.')
    })
  }else r.prints.forEach((p,i)=>{
    if(f.mirror)add('mirror'+i,'Mirror print '+(i+1),{group:'Portrait',hours:0,hint:'Reflect left to right, even through walls. Its new last square is '+square(g,p.path.at(-1)+g.w-1-2*(p.path.at(-1)%g.w))+'.'},()=>{
      p.path=p.path.map(j=>j+g.w-1-2*(j%g.w))
      p.script=[...p.script].map(m=>m==='E'?'W':m==='W'?'E':m).join('')
      c.log('The image changes hands. It now begins at '+square(g,p.path[0])+'.')
    })
    if(silvers(f)>=2)add('reverse'+i,'Reverse print '+(i+1),{group:edit,hours:0,hint:'Start at its last square and retrace the print.'},()=>{
      p.path.reverse()
      p.script=[...p.script].reverse().map(m=>({N:'S',E:'W',S:'N',W:'E','.':'.'})[m]).join('')
      c.log('An image begins to walk backwards from '+square(g,p.path[0])+'.')
    })
    add('erase'+i,'Remove print '+(i+1)+' · '+p.script,{group:edit,hours:0,hint:'Other images keep their paths, even on unsupported squares.'},()=>{
      r.prints.splice(i,1)
      c.log('The image keeps on going. Only the light it sends this way is cut off.')
    })
  })
  add('tip',f.tip?'Put the prompt away':'Ask for a prompt',{hours:0,group:'Usher'},()=>{
    f.tip=!f.tip;c.log(f.tip?g.tip:'Tip lets the curtain fall.')
  })
  add('pause','Pause in the stalls',{hours:0,group:'Usher',hint:'Keeps every frame. Resume from the programme.'},()=>{
    c.move('singularHouse');c.log('Everything outside the beam seems curiously flat.')
  })
}
export function programme(c,add){
  const f=c.f
  for(const [k,g] of Object.entries(films)){
    if(!ready(k,f))continue
    const r=f.reels[k]
    const status=r?.won?r.prize?' · complete':' · keepsake left':r&&(frame(r)||r.prints.length)?' · resume':''
    add('show'+k,g.title+status,{group:'Programme',hours:0,hint:g.who+' · '+g.limit+' frames'+(r?.won?' · shortest take '+r.record:'')},()=>{
      f.now=k;f.tip=false
      f.reels[k]??=fresh(g)
      c.move('singularScreen');c.log(g.lead)
    })
  }
}
export function refit(c,add){
  const f=c.f,group='Projection booth'
  if(!f.silver){
    const plate=()=>{
      f.silver=true;c.xp('craft',2)
      c.log('Three images can now share each reel. A spare length of film takes a turn round your wrist and hangs there like a tame snake.')
    }
    if(c.state.bag.voidGlass)add('pressure','Fit pressure glass',{group,hint:'Room for a third print on each reel.',cost:{voidGlass:1}},plate)
    add('silver','Silver a third mirror',{group,hint:'Room for a third print on each reel. Pressure glass from March will also do.',cost:c.rank('craft')>=3?{ore:1}:{gem:1,ore:1}},plate)
  }
  if(!lamp(c)){
    const boost=()=>{
      f.flash=true
      c.log('For an instant every nailhead in the walls throws a bright disc on the screen. One spare flash per walk.')
    }
    const hint='Automatically pass one unlit gate, water or sun square per walk. Lore 5 or an optician’s training also works.'
    if(c.state.bag.kiteGlass)add('storm','Wind in a lightning root',{group,hint,cost:{kiteGlass:1}},boost)
    add('flash','Build a flashgun',{group,hint:hint+' Or bring a lightning root from Six Pier.',cost:{iron:1,oil:2}},boost)
  }
}
