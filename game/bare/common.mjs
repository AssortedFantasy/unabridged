// Irreversible leaves, always opened deliberately. The scene holds at
// its original place during travel. Nothing runs on a timer outside it.
// All public prompts go through a single "edge" so a quiet street stays
// quiet. Ordinary work remains the ordinary action with its usual pay.
export const title='They Pay at the End of the Day'
export const jobs={
  oil:'pass',bake:'green',spin:'green',fish:'quay',herb:'fen',salt:'coast',wood:'woods',ore:'mine'
}
export const pieces={
  oil:['Look up at the beam','Crushing injury, death. One look. No chance to help.'],
  bake:['Go to the end of the queue','Hunger. Someone will have to go without.'],
  spin:['Ask whose money is on the stool','Public beating and coercion. You may be asked to take part.'],
  fish:['Hear the shouting behind the ferry','Drowning. You can try to save people at a stated risk to yourself.'],
  herb:['Go where the women have put the boards','Dead bodies, decay. You will be offered work.'],
  salt:['Look into the middle pan','Severe neglect. One look. No intervention.'],
  wood:['Pick up the end of the long line','Hunting a person with dogs. You can be implicated in a killing.'],
  ore:['Answer the knocks at the head of the shaft','Entrapment and death underground. Time will matter if you agree to keep watch.']
}
export const named=(c)=>c.f.payName||c.name
export const hired=c=>c.f.enabled&&!c.f.away
export const hard=c=>c.job==='ward'||c.job==='edge'||c.job==='wolf'||c.past==='siege'
export const weapon=c=>['hand','offhand'].some(k=>c.items[c.state.gear[k]]?.tags.some(t=>['knife','blade','weapon'].includes(t)))
export const rich=c=>c.count('coin')>=50||Object.values(c.state.gear).some(k=>c.items[k].tags.some(t=>['gem','jewel','luxury','gold'].includes(t)))
export const visible=c=>c.fame>=16||rich(c)
export const costOf=(c,n)=>Math.max(0,n-Math.min(5,Math.max(0,Math.floor(c.trait('guard')))))
export const risk=(c,n)=>'Lose '+costOf(c,n)+' health at current Guard.'+(costOf(c,n)>=c.hp?' This can send you back to the inn.':'')
export function write(c,text){c.f.speech=text;c.log(text)}
export function done(c,text,result=true){
  const f=c.f
  if(text)c.log(text)
  f.saw[f.active]=result
  delete f.active
  delete f.speech
  delete f.part
  delete f.open
  delete f.place
}
export function turn(c,part,text){
  c.f.part=part
  write(c,text)
}
export function options(add,group=title) {
  return (id,label,hint,act,opts={})=>add(id,label,{group,hint,hours:0,...opts},act)
}
export function silent(c){
  c.f.away=true
  delete c.f.open
  c.log('You go back up the street. The few faces you might have recognised are turned the other way.')
}
export const contact={
  fish:'The slip at Orr Ferry',oil:'The linseed press',salt:'The pans',wood:'The beech wood',
  bake:'The bread queue',spin:'The wheels',ore:'The old gallery',herb:'The plank walk',
  meeting:'Below the wall',someone:'The west room',curtain:'At the partition',witness:'The end of the bar',
  shape:'The mill gate',letter:'At the chandler’s',cart:'Behind the wagon',pay:'The pay window'
}
