import {job} from './eye.mjs'

export const lip='frLip',pit='frFold',altar='frCrown'
export const camps=[lip,pit,altar]
export const phases=['dead low','rising','rush','high','ebb','drain']
export const next=r=>(r.pulse+1)%6
export const wave=r=>[0,1,2,3,2,1][r.pulse]
export const pulse=r=>phases[r.pulse]+' → '+phases[next(r)]
export const held=(c,id)=>!!c.state.bag[id]
export const known=(f,k)=>!!f.shelter?.includes(k)
export const years=c=>c.f.run
export const cap=c=>9+Math.min(5,Math.floor(c.trait('haul')/2)+Math.floor(c.rank('wild')/4)+(held(c,'frKnot')?2:0))-
  (years(c)?.egg&&c.trait('haul')<3?2:0)
export const boost=(c,n)=>{const r=years(c);r.air=Math.min(cap(c),r.air+n)}
export const step=(c,n=1)=>{const r=years(c);r.pulse=(r.pulse+n)%6}
export const ready=(c,n)=>years(c).air>=n?'':'Need '+n+' breath'
export function newRun(c,k) {
  const f=c.f,old=!!f.door
  f.door=true;f.panel=false;f.step=0;f.loop=null
  f.run={pulse:0,air:cap(c),camp:k,noise:0,flats:k!==lip,rig:[],spent:{},atHeight:k===altar}
  c.move(k)
  if(!old){
    c.mark('other','Put a foot down inside the missing mile')
    c.log('Between the lift of your foot and its fall there is room for all of this.\n\nYou go down for what feels like days. The air hardens in your throat. Above, against a pale opening no bigger than a farthing, a little fork of green lightning is fixed in place. You watch until you know what it is.\n\nA blade of grass coming up as your heel leaves it.')
  }else c.log('The green tilts. The grass stands up to the height of trees and goes on growing. You are falling the old way again.')
  if(k!==lip) {
    f.run.rig=[...(f.savedRig||['silk','bone'])]
    if(k===altar)f.run.feats=[...(f.savedFeats||['tree','eye'])]
  }
}
export function depart(c,a){
  const f=c.f
  for(const k of camps)if(k===lip||known(f,k)){
    a('enter'+k,f.door?'Descend to '+c.place(k).name:'Step into the missing mile',
      'Voluntary expedition. Expect injury and long travel. Bring bread. Return to the green at any time. A new descent starts with fresh supplies of breath.',()=>{
        newRun(c,k)
      },1,'The open stride')
  }
}
export function leave(c){
  const f=c.f
  f.run=null;c.move('green')
  c.log('Let your knee bend. Let gravity finish the step. The ground comes up under you with a shock. There is the well and the little tree, and the sky a very long way off where it belongs.')
}
export function camp(c,k){
  const f=c.f,r=f.run
  if(!known(f,k)){
    ;(f.shelter??=[]).push(k)
    c.log('A thread of the near world catches here. On your next descent from Brackenford you can land directly at '+c.place(k).name+'.')
  }
  c.move(k);r.camp=k;r.air=cap(c);r.noise=0
  if(k===pit){f.savedRig=[...r.rig];r.flats=true}
  if(k===altar){f.savedFeats=[...r.feats];r.atHeight=true}
}
export function recoil(c){
  const f=c.f,r=f.run
  c.log('The air gets thinner until the outline of your own hand shakes. A great low sound passes through your chest. You catch at the narrow line you left stretched behind you.')
  r.noise=0;r.air=cap(c);r.pulse=0
  delete r.climb;delete r.dive;delete r.hawk;delete r.sky;delete r.gaze
  c.move(r.camp)
}
export function cost(c,n,noise=0,hurt=0) {
  const r=years(c)
  return [n+' breath',noise?'+'+noise+' alarm':'',hurt?hurt+' damage before guard':'',noise+r.noise>=6?'Pulled back to shelter at 6 alarm':''].filter(Boolean).join(' · ')+'.'
}
export function spend(c,n,noise=0,hurt=0) {
  const r=years(c)
  r.air-=n;r.noise=Math.max(0,r.noise+noise)
  if(hurt>0)c.hurt(hurt)
  step(c)
}
export function voyage(c){
  const f=c.f,r=f.run
  const errand=r.egg==='asleep'?' The pod needs an echo at 9 centre.':r.egg?' The shadow wants warmth at 11 left.':''
  return 'Breath '+r.air+'/'+cap(c)+' · alarm '+r.noise+'/6 · shelter at '+c.place(r.camp).name+'.'+errand
}
const jobs={
  chart:['Hold a measure','Stretch the stride by a handspan. Recover 5 breath.'],
  glass:['Sight the far sun','Draw a second arc of light. Reverse the pulse by one and recover 3 breath.'],
  oracle:['Whisper to the long bones','The ground recognises a living voice. Clear alarm and recover 3 breath.'],
  folio:['Copy your last breath','Repeat the last easy movement. Recover 4 breath and shed 2 alarm.']
}
export function basic(c,a) {
  const f=c.f,r=f.run,j=job(c)
  a('leave','Finish the step home','Return to Brackenford Green. Keep permanent shelters and finds. Lose this expedition’s other preparations.',()=>leave(c),0,'Retreat')
  if(!j)return
  const safe=camps.includes(c.at)
  if(!safe)a('recall','Pull back to shelter','Abandon the current climb or flight. Keep the discoveries in this expedition.',()=>recoil(c),2,'Retreat')
  if(safe&&(r.air<cap(c)||r.noise||r.spent[r.camp]||c.hp<c.maxHp))a('tent','Sleep under the rock','Reset breath and alarm. Heal all injury. The distant pulse stays still.',()=>{
    r.air=cap(c);r.noise=0;c.heal(c.maxHp);r.spent={}
    c.log('You sleep for a long time to the sound of the world breathing. Under your face the stone is almost warm.')
  },8,'Camp')
  if(!safe&&!r.spent[r.camp]&&(r.air<cap(c)||r.noise))a('draw',...jobs[j],()=>{
    r.spent[r.camp]=true
    if(j==='chart')boost(c,5)
    if(j==='glass'){step(c,5);boost(c,3)}
    if(j==='oracle'){r.noise=0;boost(c,3)}
    if(j==='folio'){boost(c,4);r.noise=Math.max(0,r.noise-2)}
    c.log('For a moment the world grows no larger. You take advantage of it. You’ll need to sleep in shelter before trying that again.')
  },1,'Reserves')
  if(r.air<cap(c)) {
    const food=c.has('bread')?'bread':c.has('fish')?'fish':c.tagged('food').find(k=>!c.item(k).slot&&!c.item(k).tags.includes('treasure'))
    a('eat','Catch breath with '+c.item(food||'bread').name.toLowerCase(),'Restore 5 breath. Ordinary rest heals injury but cannot restore the air here.',()=>{
      boost(c,5);c.log('You swallow by small degrees. There is enough strength in it for another few miles.')
    },1,'Reserves','',{[food||'bread']:1})
  }
  if(!r.sky&&!r.climb&&!r.hawk) {
    a('beat','Let one pulse pass','Advance the six-part tide. Waiting or resting normally has no effect on it.',()=>{
      step(c);c.log(['In the distance the last water falls away into holes.','The light lifts like a wing in the middle of the plain.','A noise of rushing water reaches you from every side.','The whole inland sea hangs at the top of its breath.','The lip curls. For several hundred miles the water starts to move.','A low hiss, growing softer and softer.'][r.pulse])
    },1,'Rhythm')
  }
}
