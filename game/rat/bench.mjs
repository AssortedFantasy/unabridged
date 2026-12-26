import {wards} from './streets.mjs'
import {masks,moves,cast,reverse,alphabet,step} from './duets.mjs'
import {around,dial} from './wash.mjs'
const selected=(f,i)=>String.fromCharCode(65+i)+(f.reel===i?' · selected':'')
const royalties=c=>masks.flatMap((_,i)=>c.done('ratking:dinner'+i)?[i]:[])
const predict=tape=>{
  let n=0
  return Array.from({length:12},(_,i)=>dial(n=around(n+step(tape[i%tape.length])))).join(' › ')
}
const help='The understudy starts at Twelve, moves after you and before hazards, and never takes damage. Swap places once per round. Skip two instructions for free. Rescue the missing wax people and bring them out alive by any exit.'
const intro='A second rat tries to follow you home. No string, no eyes. Every time you put your hand down to catch it, it repeats the first few steps of your last walk through the sewers.\n\n“I throw the wax away,” says the washerwoman. “The trouble is the things you’ve done in it.”'
const overview=f=>'Understudy '+(f.duet?'on':'off')+' · '+f.rescued.length+'/6 rescued · '+(f.player<0?'plain wax':cast[f.player].name)+(f.mask<0?'':' · '+masks[f.mask]+'’s mask')
export function benchScene(c){
  const f=c.f
  if(f.menu==='duet')return [
    f.heard?'':intro,overview(f),help,
    'Reel '+selected(f,f.reel)+' · '+f.tapes[f.reel]+'. '+(f.rescued.length>=2?'A thirteenth hole in the brass dial has opened.':'Free two wax people to see under the bench.'),
  ].filter(Boolean).join('\n\n')
  if(f.menu==='strip')return [
    f.tapes.map((t,i)=>selected(f,i)+' · '+t).join('\n'),alphabet,
    'First twelve stops, assuming no pipes, clockwise wash and no movement by you · '+predict(f.tapes[f.reel]),
    f.trace?'Last walk · '+f.trace+'. The first 24 beats. Rides count as waits.':'',
  ].filter(Boolean).join('\n\n')
  if(f.menu==='actors')return [overview(f),...cast.map((g,i)=>wards[i].name+' · '+g.name+'\n'+(f.rescued.includes(i)?g.role:g.ask))].join('\n\n')
  if(f.menu==='underbook')return cast.map((g,i)=>g.name+' · '+wards[i].name+'\n'+g.before+(f.rescued.includes(i)?'\n'+g.after:'')).join('\n\n')
  if(f.menu==='faces')return 'The masks come from the Parliament of Teeth. Share a private dinner there to borrow another. An understudy can wear one mask each run. It breaks after one trick and returns whole next visit.'
}
export function bench(c,add,menu){
  const f=c.f,zero={hours:0},index=f.reel,t=f.tapes[index]
  if(f.menu==='duet'){
    add('duetOn',f.duet?'Send the understudy home':'Wind a second rat',{...zero,hint:'Stays '+(f.duet?'off':'on')+' until changed. Applies to ordinary outings and the train.'},()=>{
      f.duet=!f.duet;f.heard=true;c.log(f.duet?'A second string rises up beside your own.':'A tiny bed is cleared under the bench.')
    })
    menu('strip','Punch the paper reels','Program a walk or copy the last one.')
    menu('actors','See rescues and cast a helper','Each district hides one missing wax person.')
    menu('underbook','Read the missing persons register')
    if(royalties(c).length)menu('faces','Borrow a royal mask')
    if(f.parts.includes(2)&&!f.packed)add('printer','Pack printer’s ink',{hours:0,hint:'Free ink for the next outing.'},()=>{f.packed='ink';c.log('Posy tears off a piece of yesterday’s paper and folds it very carefully.')})
    if(f.duet)menu('choose','Take both rats into the drum','Choose a district.','paired')
    return
  }
  if(!['strip','actors','underbook','faces'].includes(f.menu))return
  menu('duet','Back to the winding bench')
  if(f.menu==='strip'){
    f.tapes.forEach((v,i)=>{if(i!==index)add('reel'+i,'Select reel '+selected(f,i)+' · '+v,zero,()=>{
      f.reel=i;c.log('You drop the coil around a nail.')
    })})
    const set=v=>{f.tapes[index]=v;c.log('The strip runs through your fingers. '+v)}
    add('punch','Punch a new strip',{...zero,input:{label:'Tape instructions',limit:48,initial:t},hint:'Replace the selected reel. Spaces ignored.'},answer=>{
      const v=(answer||'').toUpperCase().replace(/\s/g,'')
      if(!/^[RLFB.PWMD]{1,24}$/.test(v)){c.log('The reel is unchanged. '+alphabet);return}
      set(v)
    })
    if(f.trace)add('copy','Copy your last walk',zero,()=>set(f.trace))
    add('reflect','Exchange right and left',zero,()=>set(reverse(t)))
    if(t.length>1)add('rotate','Move first step to end',zero,()=>set(t.slice(1)+t[0]))
  }
  if(f.menu==='actors'){
    cast.forEach((g,i)=>{
      const free=f.rescued.includes(i)
      if(f.player!==i)add('cast'+i,(free?'Cast ':'Look for ')+g.name,{...zero,hint:free?g.role:g.ask},()=>{
        if(free){f.player=i;f.duet=true;c.log(g.name+' steps onto the dial.')}
        else{f.heard=f.duet=true;f.menu='choose';c.log(g.before+'\n\nChoose '+wards[i].name+'. '+g.ask)}
      })
    })
    if(f.player>=0)add('unseat','Use plain wax',zero,()=>{f.player=-1;c.log('The spare coat goes back on its peg.')})
  }
  if(f.menu==='faces')for(const i of royalties(c))add('mask'+i,(f.mask===i?'Return ':'Borrow ')+masks[i]+'’s mask',{...zero,hint:moves[i]},()=>{
    f.mask=f.mask===i?-1:i
    c.log('It is quite difficult to tell the masks from the faces.')
  })
}
