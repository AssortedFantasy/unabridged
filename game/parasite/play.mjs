import {verbs,word,initial,advance,hunger,listing,score,glyph} from './motion.mjs'
import {past,all} from './rescues.mjs'

export function begin(c,key,s,echo=null){
  c.f.run={key,echo,mute:false,redirect:null,tape:[],frames:[initial(s,echo)]}
  c.move('parasiteTeeth')
  c.log(s.open+(echo?'\n\nYour daughter knows the tune. She goes first.':''))
}
const verdict=(g,p,h)=>(g.test(p,h)?'✓ ':'○ ')+g.text
const appetite=v=>word(v)+' ('+verbs[v][1]+')'
const bites=(b,tape,mute)=>mute?{i:-1,v:b.v,jaw:b.echo}:hunger(b,tape)
const jawline=(s,i)=>i<0?'coast':s.cast[i][0]
// A sexton's intervention changes this beat alone. The original tape keeps
// playing under it and is also the one we show for future beats.
const played=r=>r.redirect==null?r.echo?.tape:[r.redirect]
const release=r=>{r.mute=false;r.redirect=null}
function sexton(c,add,s,r,b,group){
  const tape=r.echo.tape,i=tape[b.t%tape.length]
  const [label,target]={
    man:['Follow your last bite',r.tape.at(-1)],
    bell:['Sound the next note early',tape[(b.t+1)%tape.length]],
    shadow:['Reflect her target',i<0?null:s.cast.length-1-i]
  }[c.f.kept.wake.sexton]
  if(target==null||target<0||target===i)return
  add('redirect',r.redirect==null?label+' · send her to '+jawline(s,target):'Restore her written bite',{hours:0,group,
    hint:'This beat only. Uses the same intervention as stilling her. Toggle to preview.'},()=>{
    r.redirect=r.redirect==null?target:null
    c.log(r.redirect==null?'She looks down at the music again.':'Your daughter puts a foot on the paper to keep her place.')
  })
}
export function view(c,s){
  const r=c.f.run,b=r.frames.at(-1),h=past(r),end=b.t===s.beats
  const {i,v,jaw}=end?{v:b.v}:bites(b,played(r),r.mute)
  const first=!r.echo||end?'':r.mute?'Daughter held back. ':((r.redirect==null?'Daughter first':'Daughter redirected')+' · '+jawline(s,i)+(i>=0?' gets '+word(b.echo)+', she takes '+word(jaw):'')+'. ')
  const cast=s.cast.map(([nm],j)=>(j+1)+'. '+nm+' on '+b.p[j]+' · '+word(v[j])).join('   /   ')
  const future=r.echo&&!end&&Array.from({length:s.beats-b.t-1},(_,j)=>jawline(s,r.echo.tape[(b.t+j+1)%r.echo.tape.length]))
  return [
    s.name+' · '+(end?'last positions':'beat '+(b.t+1)+' of '+s.beats)+' · teeth 1 to 7'+(b.t?' · your bites '+score(r.tape):''),
    first+(future?.length?'Then '+future.join(' → ')+'. ':'')+(end?'In your jaws · '+word(b.jaw):'Give '+appetite(b.jaw)+' or coast. Everyone acts in order.'),
    cast,
    s.rule,
    s.need.map(g=>verdict(g,b.p,h)).join(' · '),
    s.extra.length&&'Optional · '+s.extra.map(g=>verdict(g,b.p,h)).join(' · '),
    end?(all(s,b.p,h)?c.f.kept[r.key]?'Ready. This rehearsal won’t change history.':'Ready. Check the optional results before you make this real.':'A missed condition. Undo a beat or start over.'):null
  ].filter(Boolean).join('\n\n')
}
function beat(c,s,r,b,i,next){
  const f=bites(b,played(r),r.mute)
  const action=i<0?'You coast.':s.cast[i][0]+' receives '+word(b.jaw)+'. You take '+word(f.v[i])+'.'
  r.frames.push(next);r.tape.push(i)
  c.log((r.mute?'You pinch the nerve. ':f.i>=0?'Your daughter bites '+s.cast[f.i][0]+'. ':'')+action+' '+listing(s,next.p)+'.'+
    (s.beatText?.(next,past(r))||''))
  release(r)
}
export function controls(c,add,s,accept,canMute){
  const r=c.f.run,b=r.frames.at(-1),end=b.t===s.beats,group='Inside the second'
  if(!end){
    const tape=played(r),{v}=bites(b,tape,r.mute)
    for(let i=-1;i<v.length;i++){
      const next=advance(b,tape,i,r.mute)
      if(r.redirect!=null)next.spent=true
      s.settle?.(next,b)
      const label=i<0?'Coast · keep '+word(b.jaw):glyph(i)+' '+s.cast[i][0]+' · give '+word(b.jaw)+', take '+word(v[i])
      add(i<0?'coast':'bite'+(i+1),label,{group:'Beat '+(b.t+1),hours:0,
        hint:listing(s,next.p)+(i<0?'':' / '+word(v[i])+' · '+verbs[v[i]][1])},()=>beat(c,s,r,b,i,next))
    }
    if(r.echo&&c.f.named&&!b.spent&&!r.mute)sexton(c,add,s,r,b,group)
    if(r.echo&&(canMute||r.mute)&&!b.spent&&r.redirect==null) add('mute',r.mute?'Release her nerve':'Still your daughter for this beat',{hours:0,group,
      hint:'Toggle before your bite. Skips her bite once per scene, leaves her tune in time.'},()=>{
      r.mute=!r.mute
      c.log(r.mute?'Your daughter puts up her little forefeet in surprise.':'She bares her teeth.')
    })
  }else if(all(s,b.p,past(r))) accept(r,b)
  if(b.t){
    add('undo','Undo the last beat',{group,hours:0},()=>{
      r.frames.pop();r.tape.pop();release(r)
      c.log('The last pulse runs backwards along your spine.')
    })
    if(b.t>1)add('rewind','Return to the first beat',{group,hours:0},()=>{
      r.frames.length=1;r.tape=[];release(r);c.log('The day gathers itself up to try again.')
    })
  }
  add('listen','Listen for a hint',{group,hours:0},()=>c.log(s.listen))
  add('rules','Read the movements',{group,hours:0},()=>{
    const used=new Set([...b.v,b.jaw,b.echo].filter(Boolean))
    c.log('Each beat you can bite one body anywhere. Exchange your movement for theirs. Everyone keeps the new movements for later beats. Coast to skip your bite. All bodies act once in order, even those already moved by another. Numbers stop at 1 and 7. Sharing is safe unless the scene says otherwise. Meet all required conditions at the end.\n\n'+
      [...used].map(appetite).join(' · ')+(r.echo?'\n\nYour daughter repeats '+score(r.echo.tape)+' from the start, one bite before yours each beat. Numbers refer to the bodies in order. A dot is a rest. The list already includes her swap.':''))
  })
  add('leave','Surface for air',{group,hours:0,hint:'Keep this scene paused until you resume it or choose another.'},()=>{
    c.move('parasiteAcre');c.log('For a few moments everything moves too fast. Then you can make out the swallows.')
  })
}
