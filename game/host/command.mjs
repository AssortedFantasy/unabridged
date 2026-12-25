// Voluntary command overrides. Recalculate on every view and at commitment.
// The player may have changed gear since taking a place on the line.
const lines=['left','centre','right']
export function orders(c){
  const f=c.f,b=f.battle,rank=c.rank('blade')
  const n=Math.max(0,1+Math.floor(rank/2)+Math.min(2,c.trait('might')))
  const exact=Math.max(0,Math.min(2,c.trait('focus')))
  const advice={}
  const give=(k,label,mods,damage,text,protectedLine=-1)=>{advice[k]={label,mods,damage,text,protectedLine}}
  const duty=f.roll.service
  if(rank>0) lines.forEach((line,i)=>{
    const mods=[0,0,0]
    mods[i]=n
    give('lead'+i,'Lead the '+line,mods,3,'You stay with the front rank until a hand closes over the buckle at the back of your belt and hauls you out.')
  })
  if(rank>=3) give('rear','Fight a rearguard',[1,1+exact,1],2,'You put in the hours of a battle carrying broken men through waist-high grass.',3)
  if(rank>=5) give('break','Breach the centre',[0,6+exact,0],4,'The signal goes up. From where you stand the quickest way out of the crush is forward.',1)
  if(rank>=7) give('cut','Cut both standards',[4,0,4],4,'You spend the day between two horses. In the evening the wrong banners hang limp over the gates.')
  if(rank>=9) give('spear','Take the vanguard',[4,4,4],6,'A boy with a chipped front tooth walks beside you with two spare swords. You need them both.',3)
  if(c.rank('heart')>=2||c.trait('speech')>=2||duty==='letters')
    give('chant','Call the roll',[0,2,0],0,'You read every name, including the absent. In the back files other voices carry on when yours gives out.',3)
  if(c.rank('craft')>=2||duty==='wheels'){
    const x=b.k==='keep'||b.defence?3:1
    give('frame','Build covered screens',[x,0,x],0,'Under the leather mantlets the men go forward in relative comfort. The noise is considerable.')
  }
  if(c.rank('lore')>=2||c.trait('sight')>=2){
    const v=[1,1,1]
    if(b.counter>=0) v[b.counter]+=3
    give('read','Read the red signals',v,0,'By the height of the flags you catch the order long before the enemy files have to execute it.')
  }
  if(c.rank('guile')>=3||c.trait('stealth')>=2)
    give('ruse','Send a second pennon',f.shape===b.remembered?[3,3,3]:[0,1,0],0,'The signal fires answer the wrong flag. For an hour or two Nel has to trust her own eyes.')
  if(c.rank('wild')>=2||c.trait('sail')>=2||duty==='road')
    give('flank','Send the river scouts',b.terrain==='water'?[3,2,1]:[2,0,1],0,'You show the scouts where the river used to run. They go through the willows up to their shoulders.')
  return advice
}
export const chosen=c=>c.f.battle.order?orders(c)[c.f.battle.order]:null
export const invalid=c=>c.f.battle.order&&!chosen(c)?'Your equipment changed. Clear or replace the order.':''
function effect(c,a){
  const text=a.mods.map(n=>'+'+n).join('/')
  const guard=Math.max(0,Math.min(5,Math.floor(c.trait('guard'))))
  const loss=a.damage?' Take '+a.damage+' harm before guard ('+Math.max(0,a.damage-guard)+' after).':''
  return text+'.'+loss+(a.protectedLine===3?' Cover all retreats.':a.protectedLine===1?' Cover centre retreat.':'')
}
export function orderActions(c,add){
  const b=c.f.battle
  if(!b.choosing){
    add('direct','Personal orders',{hours:0,group:'Command',hint:'Blade and other skills unlock special orders. Some risk your own health.'},()=>{
      b.choosing=true
      c.log('You leave the signal flags in the hands of your adjutant.')
    })
    return
  }
  for(const [k,a] of Object.entries(orders(c))){
    add('order'+k,a.label,{hours:0,group:a.damage?'Front line':'Staff',hint:effect(c,a)+' Replaces your last order.'},()=>{
      b.choosing=false
      b.order=k
      c.log('You give the order. '+effect(c,a))
    })
  }
  add('cancelOrder','Return to the flags',{hours:0,group:'Command',hint:'Cancel personal orders.'},()=>{
    b.choosing=false
    b.order=''
    c.log('You take up the flags again.')
  })
}
export function note(c){
  const b=c.f.battle
  if(b.choosing) return 'Choose one order, or return to the flags. Strength bonuses run left, centre, right. Covering a retreat halves recovery and brings back the missing. Blade ranks 1, 3, 5, 7 and 9 open front-line options. Each other skill unlocks a staff order. No health is spent until battle.'
  const sel=chosen(c)
  if(!sel) return invalid(c)
  return sel.label+' · '+effect(c,sel)+' Applied to the final tactic preview.'
}
export function execute(c,b,r,sel){
  if(!sel) return
  const a=c.f.roll
  c.log(sel.text)
  if(sel.damage){
    c.hurt(sel.damage)
    if(r.won&&!a.commands.includes(b.order)) a.commands.push(b.order)
    if(a.commands.length>=3&&c.mark('marshal','Won with three different front-line commands')){
      c.give('hostBaton')
      c.log('The potters have made a marshal’s baton for you. “Only clay,” says their captain. “Easy to break.”')
    }
  }else if(r.won) c.xp(({chant:'heart',frame:'craft',read:'lore',ruse:'guile',flank:'wild'})[b.order])
}
