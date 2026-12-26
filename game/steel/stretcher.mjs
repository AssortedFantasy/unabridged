// Forecasted by field.option for every exchange, including older moves.
// Leave plain bouts untouched unless the player has asked for house support.
import {routes,assist} from './rescue.mjs'
import {circuits,grade} from './circuits.mjs'
import {beasts} from './beasts.mjs'
const risks={
  dust:'Unstrapped patients lose one strength per beat. Fire, trampling and hard blows cost extra.',
  tide:'On even beats the tide pulls loose patients one pace right. At the far bank it takes 2 extra strength.',
  seal:'The judge takes 2 extra strength every third beat. Break the speaking mouth to stop him.',
  stone:'Masonry pins Nettle. Use the jack within two paces before she can move.',
  steam:'Boiler vents sweep paces 2, 4 and 6 in rotation. Lose 3 extra strength there. Break the boiler to silence them.',
  roof:'Loose patients slide two paces right every third beat. Strap them before they fall off the roof.',
  roll:'Sarra insists the page boards first. The road rolls up from the right on even beats.'
}
const safe=a=>a.every(p=>p.safe)
const ready=a=>a.every(p=>p.safe||p.held)
const failed=a=>a.some(p=>p.h===0)
const reach=(b,i)=>Math.abs(b.you-b.rescue.a[i].x)
const label=p=>p.name+' '+(p.safe?'safe':p.h===0?'lost to the relief crew':(p.held?'carried':'at '+(p.x+1))+' · '+p.h+' strength'+(p.pin?' · pinned':''))
function danger(b){
  const r=b.rescue,k=routes[r.k].risk,n=b.round+1
  if((k==='steam'||k==='seal')&&!b.parts.some(p=>p.type==='spell'&&p.hp))return 'Hazard disabled.'
  if(k==='roll')return risks[k]+(n<2?'':' First unsafe pace '+Math.max(2,8-Math.floor(n/2))+'.')
  return risks[k]+(k==='steam'?' Next blast · '+(2+b.round%3*2)+'.':'')
}
export function patientScene(b){
  const r=b.rescue
  if(!r)return ''
  const line='\n\nStretcher · you at '+(b.you+1)+(r.trial?' · ':' · exit 1 · ')+r.a.map(p=>label(p)+(r.trial&&!p.safe?' → '+(p.end+1):'')).join(' / ')+'.'
  if(r.trial)return line+'\n'+(failed(r.a)?'The cart has intervened. Try again on a fresh trail.':safe(r.a)?(b.result==='win'?'Everyone safe. Settle the fight.':'Everyone safe. Leave with them or finish the fight.'):b.result==='win'?'Too late for the certificate. Settle the fight to return.':circuits[r.k].rules+(r.k==='watch'?' Steady '+(r.steady||0)+'/2.':''))
  return line+'\n'+(failed(r.a)?'The relief crew intervenes. Withdraw or finish the fight and try the call again.':
    safe(r.a)?(b.result==='win'?'Everyone out under fire. Settle the fight.':'All safe. Take them out now or stay for the fight.'):
    b.result==='win'?ready(r.a)?'All secure. Settle the fight for a rescue after battle.':'The cart will return for those left loose. Try the call again after settling the fight.':
    danger(b)+(r.wrap?' · sheltered '+r.wrap:''))
}
function dispatch(c,k){
  const w=c.f.cart,d=routes[k]||circuits[k]
  const a=d.people.map(([name,x,h,end=0])=>({name,x,end,h:h+Number(assist(w,'teeth'))*4,safe:false,held:false,pin:d.risk==='stone'}))
  if(assist(w,'wheel')){
    const first=a.reduce((p,q)=>p.x<q.x?p:q)
    first.held=true;first.pin=false;first.x=1
  }
  return {k,a,trial:!!circuits[k],pony:c.wears('steelCoach'),wrap:0,dressed:false,water:assist(w,'rain')?2:Number(c.done('furnaces:bells')||c.done('furnaces:circuit')),
    quilt:assist(w,'seam'),skid:assist(w,'kiln'),yoke:c.wears('steelCoach')||assist(w,'float')||!!c.state.bag.furnacesSling||!!c.state.bag.furnacesCab,
    line:assist(w,'pin'),pull:c.trait('haul')>=2,press:!!c.state.bag.furnacesPlug}
}
export function patrol(c,add,enter,old){
  const k=c.f.cart.patrol,t=c.f.trail
  if(!k||t.boss||t.id==='revenant')return
  add('patrol','Bring the cart · '+circuits[k].title,{group:'Trail',hours:0,hint:circuits[k].rules+' Ordinary stakes. Certificates require 18+ enemy life.',disabled:old?'The trail has gone cold.':''},()=>{
    enter(c,{...t,rescue:dispatch(c,k)})
    c.log(circuits[k].intro)
  })
}
export function pickup(c,add,enter){
  const w=c.f.cart,k=w.job,d=routes[k]
  if(!d||c.at!==d.at)return
  const foe=beasts[d.id]
  add('carry','Answer the stretcher call · '+d.title,{group:'Stretcher calls',hours:0,
    hint:foe.name+' · '+foe.hp+' life. '+risks[d.risk]+' Bring everyone to pace 1. Ordinary battle risks.'},()=>{
    enter(c,{id:d.id,mod:'',why:d.call,rescue:dispatch(c,k)})
    c.log(d.call+' Hook a patient towards you, strap them within one pace, then fall back to pace 1.')
  })
}
export function report(c,b,way){
  if(!b.rescue)return
  if(b.rescue.trial){grade(c,b);return}
  const r=b.rescue,k=r.k,d=routes[k],w=c.f.cart
  if(w.rescued[k])return
  if(failed(r.a)||!ready(r.a)){
    c.log('The relief crew goes back into the smoke. You still have the original call. Try a fresh approach with Look for trouble.')
    return
  }
  const early=r.a.filter(p=>p.safe).length
  w.patients+=r.a.length;w.early+=early
  w.rescued[k]={early,way};w.job=''
  c.give('coin',3+early*4);c.xp('heart',2)
  c.log(d.result+' '+(3+early*4)+' coin from the Ward. You can bring '+d.mate+' on future calls.')
  const item={pin:'steelJack',float:'steelHandbell',kiln:'steelCrank',rain:'steelRoof',wheel:'steelRoll'}[k]
  if(item){c.give(item);c.log('The cart carries a present for you. '+c.item(item).name+'.')}
  c.mark('porter'+k,'Carried out '+d.mate)
  if(early===r.a.length)c.mark('underfire','Brought everyone out under fire')
  if(k==='pin'){w.partner='pin';c.log('Adle takes the hook. You can now reach anyone on the field and pull them four paces. More calls at the Road Ward.')}
  if(k==='wheel')c.log('Bring the accounts to the Road Ward. The house still needs a roof.')
}
export function forecast(src,b,key){
  if(key==='house')b.house=''
  if(!src.rescue)return
  const r=b.rescue={...src.rescue,a:src.rescue.a.map(p=>({...p}))}
  if(failed(r.a)||safe(r.a))return
  if(key==='sheet'){r.wrap=3;r.dressed=true}
  if(key==='plume'){r.water--;r.wrap=2;b.ground=b.ground.map(t=>t==='fire'?'pool':t)}
  const risk=routes[r.k]?.risk,n=b.round
  for(const [i,p] of r.a.entries()){
    if(p.safe)continue
    if(key==='plume')p.h+=3
    if(key==='jack')p.pin=false
    if(key==='line'+i)p.x+=Math.sign(src.you-p.x)*Math.min(reach(src,i),r.line?4:r.pull?3:2)
    if(key==='strap'+i)p.held=true
    if(p.held)p.x=b.you
    if(r.k==='watch')r.steady=p.x===p.end&&p.held&&!b.net?(r.steady||0)+1:0
    if(p.x===(p.end??0)&&p.held&&(r.k!=='watch'||r.steady===2)){
      p.safe=true;p.held=false
      b.notes.push(p.name+' is out.')
      continue
    }
    const spell=b.parts.some(o=>o.type==='spell'&&o.hp)
    let loss=p.held?0:1
    if(!r.quilt&&(p.held?b.net>=4:p.x===b.them))loss++
    if(b.ground[p.x]==='fire'&&!r.skid)loss++
    if(r.k==='far'&&!p.held)p.x=Math.max(0,p.x-1)

    if(risk==='tide'&&!p.held&&n%2===0){if(p.x===6)loss+=2;else p.x++}
    if(risk==='roof'&&!p.held&&n%3===0){if(p.x>=5)loss+=20;p.x=Math.min(6,p.x+2)}
    if(risk==='seal'&&spell&&n%3===0)loss+=2
    if(risk==='steam'&&spell&&p.x===1+(n-1)%3*2&&!r.press)loss+=3
    if(risk==='roll'&&p.x>=Math.max(1,7-Math.floor(n/2)))loss+=3
    if(!r.wrap)p.h=Math.max(0,p.h-loss)
    if(!p.h)b.notes.push('The cart comes in for '+p.name+'.')
  }
  if(r.k==='divide'&&!r.wrap&&r.a.every(p=>!p.safe)&&Math.abs(r.a[0].x-r.a[1].x)<=1){
    for(const p of r.a)p.h=Math.max(0,p.h-2)
  }
  if(r.wrap)r.wrap--
}
export function outcome(b){
  return b.rescue?' '+b.rescue.a.map(label).join(', ')+'.':''
}
// Use the normal strike forecast, so even an extraction or lift advances the
// enemy intent, weather, terrain, oath checks, health and breath as usual.
export function options(c,add,b,p,option,leave){
  function give(id,name,text,changes={}){
    option(c,add,b,p,id,{name,text,cost:0,min:0,max:6,power:0,type:'guard',...changes},'porter','Stretcher')
  }
  if(b.house)give('house',b.house==='court'?'Ward dressing':'Valley retreat',b.house==='court'?'Once. Heal 6 and clear harmful effects.':'Once. Retreat four with guard 7. Pin stops travel.',
    b.house==='court'?{heal:6,clean:true,block:3}:{back:4,block:7})
  const r=b.rescue
  if(!r||failed(r.a))return
  if(safe(r.a)){
    add('extract','Take the stretcher out',{group:'Stretcher',hours:1,hint:(r.trial?'Submit the crossing.':'Complete the call.')+' No battle win or spoils.'+(c.f.oath&&b.max>=18?' Break your vow.':'')},()=>{
      leave(c,b);report(c,b,'run')
    })
    return
  }
  const count=r.a.filter(t=>t.held).length
  for(const [i,t] of r.a.entries()){
    if(t.safe||t.held)continue
    const dist=reach(b,i)
    if(t.pin){
      if(dist<=2)give('jack','Lift the stone','Release '+t.name+'. Guard 4.',{block:4})
      continue
    }
    if(dist>0&&dist<=(r.line?6:4))give('line'+i,'Hook '+t.name,'Pull up to '+(r.line?4:r.pull?3:2)+' paces towards you. Guard 2.',{cost:1,block:2})
    if(r.k==='wheel'&&!i&&!r.a[1].safe&&!r.a[1].held)continue
    if(dist<=1&&count<(r.yoke?2:1))give('strap'+i,'Strap in '+t.name,'Carry to pace '+((t.end??0)+1)+'. Guard 4.',{cost:1,block:4})
  }
  if((r.pony||r.trial)&&!b.self.pin){
    if(Math.abs(b.you-b.them)<=3)give('turncart','Swing past the enemy','Exchange places. Guard 4.',{cost:2,flip:true,block:4})
    give('inch','Roll forward one pace','Move one towards the enemy. Guard 4.',{step:1,block:4})
    give('inchback','Roll back one pace','Move one away from the enemy. Guard 4.',{back:1,block:4})
  }
  if(count&&!b.self.pin)give('sled','Run with the stretcher','Retreat '+(r.skid?4:3)+' with guard 4.',{cost:2,back:r.skid?4:3,block:4})
  if(!r.dressed)give('sheet','Spread the quilt','Prevent all strength loss for three beats from now. Guard 4. Once.',{block:4})
  if(r.water)give('plume','Open the bath hose · '+r.water,'Douse fires, add 3 strength and shelter for two beats. Guard 6.',{block:6})
}
