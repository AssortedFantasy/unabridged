// A second walker. A finished sheet can be laid back across the circumference.
// f.negative = {grid: 16 ternary digits, walk, back} is a public impression
// for singular. The cinema's optional marks and films need no module import.
import {enter,saveRim,mod,join,signs,scribe,etch,fragment,sealed} from './base.mjs'
import {forms,step,travel,origin,arms,arrows,pos} from './umbra-game.mjs'

const show=(c,sign,text)=>c.f.audio?sign+' · '+text:sign
const glyphLine=line=>[...line].map(ch=>arrows[arms.indexOf(ch)]||'·').join('')
const table=grid=>[0,4,8,12].map(i=>[...signs(grid.slice(i,i+4))].join(' ')).join('\n')
const run=f=>f.umbra.run
const latest=f=>run(f).states.at(-1)
const count=f=>Object.keys(f.umbra.done).length
const form=(u,k=u.run.id)=>k==='lab'?u.lab:forms[k]
const index=(f,i)=>mod(f.p+f.hand*(i%4+9*Math.floor(i/4)),81)
const patch=f=>Array.from({length:16},(_,i)=>f.axis[index(f,i)])
const live=f=>f.umbra.sample
const readCuts=c=>Object.values(c.state.flags.singular?.reels||{}).filter(r=>r.won&&r.cut).map(r=>r.cut)
const responds=(g,s)=>g.script==='copy'?'⇉':g.script==='reverse'?'⇄':g.script==='hunt'?'■ → ●':glyphLine(g.script.slice(s.line.length%g.script.length)+g.script.slice(0,s.line.length%g.script.length))
const endings={won:'Contact made. Fix the impression or undo.',caught:'Caught.',blocked:'The other walker has no reply.',spent:'No moves left.',stranded:'No step left.'}
const play=(f,d)=>{
  const r=run(f),s=latest(f),g=form(f.umbra)
  const line=r.override==='pin'?'.':r.override||r.voice||g.script
  const n=step(g,s,d,line)
  if(n&&r.override){
    if(r.override==='pin')n.pinned=true
    else n.bent=true
  }
  return n
}
function aim(g,s){
  if(g.goal==='meet')return ['● ◎ ■','Finish a beat together.']
  if(g.goal==='pair')return ['● → '+pos(g.a)+'　■ → '+pos(g.b),'Reach both targets together.']
  if(g.goal==='eyes')return ['● → '+s.eyes.map(pos).join(' ')+'　◎ ×','Touch every point. Never finish a beat together.']
  if(g.goal==='lock')return ['■ ⊠','Leave the square no legal reply.']
  return [g.path.map((i,k)=>(k<s.count?'◆':k%2?'■':'●')+pos(i)).join(' → '),'Visit in order with the indicated walker. One target per beat.']
}
const voiceText=(g,s,r)=>r.override==='pin'?'■ │':r.override?'■ '+glyphLine(r.override):responds(r.voice?{...g,script:r.voice}:g,s)
const replyText=(g,r)=>r.override==='pin'?'Square will stand still once.':r.override?'Square will try the chosen arrow once.':
  r.voice?'A borrowed walk repeats. Dot holds still.':g.script==='copy'?'Square copies your move.':g.script==='reverse'?'Square tries the opposite move.':
  g.script==='hunt'?'Square takes the closest step towards you. Break ties north first, then clockwise.':'Square repeats these moves, next one first.'
function playView(c){
  const f=c.f,r=run(f),g=form(f.umbra),s=latest(f),[goal,detail]=aim(g,s)
  return join([
    show(c,g.sign,g.name)+'　'+s.line.length+' / '+g.limit+'　● '+pos(s.a)+'　■ '+pos(s.b),
    table(s.grid),
    show(c,goal,detail),
    s.end?show(c,s.end==='won'?'◆':'×',endings[s.end]):show(c,voiceText(g,s,r),replyText(g,r)+((g.script!=='hunt'||r.voice||r.override)?' On obstruction turn clockwise until open.':'')),
    g.spin?show(c,'⟳　B2 C2 C3 B3','After both moves the four middle cells turn clockwise, carrying walkers.'):'',
    s.line?'● '+glyphLine(s.line)+'\n■ '+glyphLine(s.back):'',
    show(c,'●　○ → △ → □ ×　　 ■　○ → □ → △ ×','Columns A–D, rows 1–4. Move first. Leaving turns a mark ○ → △ → □ → ○. You cannot enter □. Square turns marks the other way and cannot enter △. Both can share a cell.'),
  ])
}
function pressView(c){
  const f=c.f
  return join([
    show(c,'◐ → ⊞','Left to right follows your reading hand. Each new row begins nine steps on.'),
    show(c,'⊞', 'Circumference now')+'\n'+table(patch(f)),
    show(c,'◐', 'Latest impression')+'\n'+table(f.negative.grid),
    show(c,'⊞ ↦ ◐','Replace all sixteen marks, or add the impression with turns wrapping at three. Undo on the circumference.'),
  ])
}
export function umbraView(c){
  const f=c.f,u=f.umbra
  if(u.run)return playView(c)
  if(u.press)return pressView(c)
  if(u.pick)return join([
    show(c,'⌁　■','Choose a repeating walk for the square. The first arrow is its first reply.'),
    show(c,'↻　×','Choose the clear mark to restore each sheet’s usual reply. You can always play without a borrowed walk.'),
    c.done('singular:bus')?show(c,'▣　◐','Cinema walks come from the take that first brought each person out.'):'',
  ])
  const n=count(f)
  return join([
    forms.map((g,i)=>g.sign+(u.done[i]?'◆':'◇')).join('　'),
    show(c,live(f)?'■ '+glyphLine(live(f)):'■ ↻',live(f)?'Borrowed reply.':'Each sheet has its own reply.'),
    n===0?'A square of very thin material. On the other side, something beginning to imitate your hands.':
      n<3?'A hollow on one face is a raised mark on the other. Three impressions lie one on top of another.':
      'Through a transparent patch of skin the outer strip can be seen. The skin and the strip have their pores in the same places.',
    show(c,'● △　■ □','Move the circle. The square moves in reply. Steps change the shared material. Keep a successful impression to open more sheets.'),
    show(c,'Ⅰ → Ⅲ → Ⅵ','One contact releases two forms. Three open the rest and a press for working on the outer strip.'),
    f.negative?'◐　'+glyphLine(f.negative.walk)+'\n'+table(f.negative.grid):'',
  ])
}
export function umbraDoor(c,add){
  const f=c.f
  if(f.face||!f.umbra&&!sealed(f)&&!c.done('singular:shift'))return
  scribe(add,'↓')('umbra',show(c,'↓　◐','The other walker'),()=>{
    f.umbra??={done:{}}
    enter(c,'outsideUmbra')
  },show(c,'●　│　■','Two walkers on opposite sides of one sheet.'))
}
function record(c){
  const f=c.f,u=f.umbra,k=u.run.id,s=latest(f),g=form(u)
  f.negative={grid:s.grid.join(''),walk:s.line,back:s.back}
  if(k!=='lab'&&!u.done[k]){
    u.done[k]=s.line
    const n=count(f)
    if(n===1){
      c.mark('umbra','◐　● ◎ ■')
      c.give('outsideFilm')
    }
    if(n===3)c.mark('emulsion','◐　⊞')
    if(n===6){c.give('outsideTwin');c.mark('twin','◐　◆◆◆◆◆◆')}
    c.log(g.words)
  }else if(k==='lab')c.mark('contactPrint','◐　⊞ → ◐')
  etch(c,'◐　'+glyphLine(s.line)+'　◆')
  u.run=null
}
function launch(f,id){
  const u=f.umbra
  if(id==='lab'){
    const grid=patch(f).join('')
    u.lab={...forms[u.stencil||0],rows:[grid],limit:18}
  }
  const g=form(u,id)
  u.run={id,states:[origin(g)],voice:u.sample||''}
  if([0,1,2,3].every(d=>travel(latest(f),d)<0))latest(f).end='stranded'
}
function move(c,n){
  const r=run(c.f)
  r.states.push(n);r.override=''
  etch(c,'● '+pos(n.a)+'　■ '+pos(n.b)+(n.end==='won'?'　◆':n.end?'　×':''))
}
function board(c,add){
  const f=c.f,u=f.umbra,r=u.run,s=latest(f),g=form(u)
  const put=scribe(add,'●　■')
  if(s.end==='won')put('fixSheet',show(c,'◐　◆','Fix this impression'),()=>record(c),
    show(c,'◐ ↦ ◐','Replace the latest impression. All completed sheets stay open.'))
  if(!s.end){
    for(let i=0;i<4;i++){
      const n=play(f,i)
      if(!n)continue
      put('walk'+arms[i],show(c,arrows[i],['North','East','South','West'][i]),()=>move(c,n),
        '● '+pos(n.a)+'　■ '+pos(n.b)+(n.end?'　'+show(c,n.end==='won'?'◆':'×',endings[n.end]):''))
    }
    put('traceSheet',show(c,'⌁　●','Trace several steps'),line=>{
      const path=line.toUpperCase().replace(/\s/g,'')
      if(!/^[NESW]+$/.test(path))return c.log('×　N E S W')
      const before=r.states.length
      for(const a of path){
        if(latest(f).end)break
        const n=play(f,arms.indexOf(a))
        if(!n)break
        r.states.push(n);r.override=''
      }
      etch(c,(before===r.states.length?'×　':'●　')+glyphLine(latest(f).line))
    },show(c,'N E S W','Stops before a blocked step.'),{label:'●　N E S W',initial:'',limit:42})
    if(!s.pinned&&(c.wears('otPin')||c.wears('outsideFilm')))
      put('staySheet',show(c,r.override==='pin'?'■ │ ×':'■ │',r.override==='pin'?'Release square':'Pin the next reply'),()=>{
        r.override=r.override==='pin'?'':'pin';etch(c,r.override?'■ │':'■ │ ×')
      },show(c,'│ 1','Once per attempt. Square stays without changing the sheet.'))
    if(!s.bent&&(c.done('singular:town')||c.wears('outsideTwin')||f.vaults.otBelow)){
      const choose=scribe(add,'■')
      for(let i=0;i<4;i++)choose('bend'+i,show(c,'■ '+arrows[i]+(r.override===arms[i]?' ×':''),r.override===arms[i]?'Cancel':'Set next reply'),()=>{
        r.override=r.override===arms[i]?'':arms[i];etch(c,'■ '+(r.override?arrows[i]:'×'))
      },show(c,'■ 1','Choose one reply per attempt. Obstructions still turn it.'))
    }
  }
  if(s.line){
    put('undoSheet',show(c,'⟲　1','Undo one beat'),()=>{r.states.pop();r.override='';etch(c,'⟲　1')})
    put('clearSheet',show(c,'⟲　'+g.sign,'Restore this sheet'),()=>{
      r.states.length=1;r.override='';etch(c,'⟲　'+g.sign)
    })
  }
  put('foldSheet',show(c,'↑　◐','Discard attempt and return'),()=>{u.run=null;etch(c,'◐')})
}
function press(c,add){
  const f=c.f,u=f.umbra,put=scribe(add,'⊞　◐')
  for(const op of ['replace','add'])put('stamp'+op,show(c,op==='replace'?'⊞ ↦ ◐':'⊞ ＋ ◐',op==='replace'?'Replace sixteen marks':'Add impression'),()=>{
    saveRim(f)
    for(const [i,ch] of [...f.negative.grid].entries()){
      const p=index(f,i)
      f.axis[p]=mod(Number(ch)+(op==='add'?f.axis[p]:0))
    }
    u.press=false;enter(c,'otRim');etch(c,fragment(f))
  },show(c,'⟲　1','Return to the strip with this change. Undo there.'))
  const sample=scribe(add,'⊞ → ◐')
  for(const [i,g] of forms.entries())if(u.done[i])
    sample('lab'+i,show(c,'⊞ → '+g.sign,'Play on these outer marks · '+g.name),()=>{
      u.stencil=i;u.press=false;launch(f,'lab');etch(c,'⊞　'+g.sign)
    },show(c,'18','Try this goal on the current circumference. Some sheets cannot be solved. Does not change the strip.'))
  put('cancelStamp',show(c,'×　⊞','Leave press'),()=>{u.press=false;c.log('◐')})
}
function select(c,add){
  const f=c.f,u=f.umbra
  const put=scribe(add,'■　↻')
  put('clearWalk',show(c,'↻　×','Restore usual reply'),()=>{u.pick=false;u.sample='';c.log('■　↻')})
  const selectWalk=(id,key,name,path)=>put(id,show(c,key+' '+glyphLine(path),name),()=>{
    u.sample=path;u.pick=false;etch(c,'■ '+glyphLine(path))
  })
  if(f.negative){
    selectWalk('walkFace','●','Repeat your last fixed walk',f.negative.walk)
    selectWalk('walkBack','■','Repeat the other walk',f.negative.back)
  }
  for(const [i,path] of readCuts(c).entries())selectWalk('walkFilm'+i,'▣ '+(i+1),'Repeat a cinema take',path)
  put('cancelPick',show(c,'×　■','Leave unchanged'),()=>{u.pick=false;c.log('◐')})
}
export function umbraActions(c,add){
  const f=c.f,u=f.umbra
  if(u.run)board(c,add)
  else if(u.press)press(c,add)
  else if(u.pick)select(c,add)
  else{
    const put=scribe(add,'◐')
    const n=count(f)
    for(const [i,g] of forms.entries())if(i<(n===0?1:n<3?3:6))
      put('sheet'+i,show(c,g.sign+(u.done[i]?' ◆':''),g.name),()=>{launch(f,i);etch(c,g.sign)},show(c,...aim(g,origin(g))))
    if(f.negative||readCuts(c).length)put('pickWalk',show(c,'⌁　■','Choose a repeating reply'),()=>{u.pick=true;c.log('⌁　■')})
    if(u.sample){
      const tune=(id,sign,label,path)=>{
        if(path===u.sample)return
        put(id,show(c,sign,label),()=>{
          u.sample=path;etch(c,'■ '+glyphLine(path))
        },'■ '+glyphLine(path))
      }
      tune('shiftWalk','■　▷ ↻','Move the first reply to the end',u.sample.slice(1)+u.sample[0])
      tune('unwindWalk','■　⇤','Retrace the walk backwards',[...u.sample].reverse().map(d=>({N:'S',E:'W',S:'N',W:'E','.':'.'})[d]).join(''))
    }
    if(n>=3)put('pressSheet',show(c,'◐　⊞','Open the sixteen-point press'),()=>{u.press=true;c.log('◐　⊞')})
  }
  scribe(add,'↑')('rise',show(c,'↑　◁ ● ▷','Return to circumference'),()=>enter(c,'otRim'))
}
