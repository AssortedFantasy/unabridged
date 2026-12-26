import {at,board,names,fall,ways,won,forecast,read,index} from './fall.mjs'

export const fresh=rows=>({b:read(rows),pin:-1,tab:'',used:0,moves:0,trail:[],path:'',advice:false})
export const equipped=c=>c.state.bag.cragLace?2:1
export const bearings=path=>[...path].map(d=>ways[d].slice(-1)).join(' ')
export function laws(r){
  const b=r.b, show=t=>b.tile.includes(t)||index(b,t)>=0
  return [
    'Pick the new floor. Everybody slides as far as they can, nearest the floor first. Other bodies stop you. Get every S across X. Your safety line brings you out automatically. Only Y can take the optional seal (*).',
    show('K')?'K locks the net. Run Y over K. A passenger waiting on X when you take the key comes straight out.':'',
    show('^')?'Teeth kill. They stay sharp unless you feed them shot.':'',
    show('F')?'An iron falcon kills people it flies into. Strike it from behind with Y, shot or a float to bring it down. A passenger sliding into a falcon simply stops.':'',
    show('O')?'Shot breaks through glass, plugs teeth and kills anyone in its way after it gains one square of speed.':'',
    show('A')?'Air floats rise last, against the fall. You can use one as a wall.':'',
    show('~')?'Black pitch stops the first body to touch it, then peels off.':'',
    'Fix a body with a hook and it stays still through one fall. Impacts still count.'
  ].filter(Boolean).join('\n')
}
export function screen(r,n){
  const b=r.b
  return [board(b,r.pin),[
    r.moves+(r.moves===1?' fall':' falls'),n-r.used+(n-r.used===1?' hook':' hooks'),b.tile.includes('K')?'Net locked · take K':'Send S through X',
    b.got?'Seal aboard':''
  ].filter(Boolean).join(' · '),r.tab==='laws'?laws(r):''].filter(Boolean).join('\n')
}
export function commit(r,result,d){
  r.trail.push({b:r.b,pin:r.pin,used:r.used,path:r.path})
  if(r.trail.length>24)r.trail.shift()
  r.moves++
  if(r.pin!==-1)r.used++
  r.path=(r.path+(r.pin===-1?d:d.toUpperCase())).slice(-32)
  r.pin=-1
  r.b=result.b
  r.tab=''
}
export function undo(r){
  Object.assign(r,r.trail.pop())
  r.moves--
  r.tab=''
}
export function falls(c,add,r,{hooks,targets,finish,after,allowUndo=true,extra=()=>'',danger}){
  const group='Change the floor'
  const option=(id,label,hint,action,disabled='')=>add(id,label,{hours:0,group:'Rigging',hint,disabled},action)
  if(r.tab==='pin'){
    r.b.p.forEach(([t,i],j)=>{
      if(i===-1||!targets.includes(t))return
      option('hook'+j,'Fix '+names[t]+' at '+at(r.b,i),'Hold here through the next fall.',()=>{
        r.pin=j
        r.tab=''
        c.log('The hook settles into the deck at '+at(r.b,i)+'.')
      })
    })
    option('nohook','Close the hook case','',()=>{r.tab='';c.log('Loose line.')})
    return
  }
  for(const [d,label] of Object.entries(ways)){
    const result=fall(r.b,d,r.pin), desc=forecast(result)
    const win=!result.loss&&won(result.b)
    add(d,label+(win?' · rescue':''),{hours:0,group,hint:desc+extra(result,d),
      disabled:result.idle?'No change':result.loss&&!danger?'Fatal fall':''},()=>{
      if(result.loss){danger(result.loss);return}
      commit(r,result,d)
      c.log(label+' · '+desc+'.')
      if(win)finish(result)
      else after?.(result,d)
    })
  }
  if(r.pin!==-1)option('release','Release the hook','Keep it for later.',()=>{
    r.pin=-1;c.log('The line whips back into your hand.')
  })
  else if(hooks>r.used)option('hook','Set a hook · '+(hooks-r.used),'Fix one body through the next fall.',()=>{
    r.tab='pin';c.log('You have enough line to reach '+[...targets].map(x=>names[x]).join(', ')+'.')
  })
  if(allowUndo&&r.trail.length)option('undo','Undo one fall','Rewind up to 24 falls, hooks included.',()=>{
    undo(r); c.log('The possibilities draw together again.')
  })
  option('laws',r.tab==='laws'?'Fold the diagram':'Read the diagram','How each body moves and strikes.',()=>{
    r.tab=r.tab==='laws'?'':'laws';c.log(r.tab?'Bess has labelled all the working parts.':'You tuck the paper into your glove.')
  })
}

