import {kept} from './storm.mjs'
// In a ring around the palm. A target is determined at the beginning
// of a stroke, before the player can move. No initiative dice.
const digit=['Thumb','Pointer','Long finger','Ring finger','Little finger']
const nick=['Kiln','Gibbet','Prow','Wedding','Cradle']
const signs=[
  ['grinds','The thumb pad descends in a spiral of ridges, each high as a wall. Houses collect between the ridges and go spinning away by the roots.'],
  ['spears','Down from the clouds like a stone through a sheet of thin ice. The nail pierces a tower and comes up with the tower still writhing on the end.'],
  ['beats','A thousand men in iron caps are working a lever up on the roof of my mouth. I can hear every one of their hammers.'],
  ['brands','The red ring is down to the last joint. Where it strikes, an impression of the great god’s mouth with the teeth showing in a circle.'],
  ['scoops','A nail with a little chip in it under which he keeps his youngest dead. He is looking for a boy with a ham in his arms.']
]
const breaks=[
  'My hook goes in at the soft base of the thumb. My heart comes up and strikes the roof of my mouth. I balance a mountain on the crook of my elbow and then I throw it! The thumb goes rolling out into the country trailing a tail of little men with spades.',
  'I break off the pointing finger. I STAND IT ON END. The last act of the finger that taught the whole world where to kneel is to point to the place of my next blow.',
  'The bone rises out of the top of the finger like a tree in too small a pot. I take hold of the tree. Fruit rains down on the city. Little bits of enamel, blue as plums.',
  'I pry the ring from the finger. The finger will not come quite out of it. I call on all the women who were given to the king. They hear me through the hoop and the bones of the finger drop out of it loose as a handful of teeth.',
  'Out of the hollow nail come flooding all the borrowed children of Amar. The last to climb down is my own height, with a beard to the middle of his breast. He has a little lamb on wheels. He holds it out for me to see.'
]
const mod=n=>(n+10)%5
const near=(a,b)=>Math.min(mod(a-b),mod(b-a))
const neighbors=i=>[mod(i-1),mod(i+1)]
const here=s=>s.hp.map((n,i)=>n?i:-1).filter(i=>i>=0)
const next=(s,jump=1)=>{
  for(let i=0;i<5;i++) {
    const k=mod(s.turn+s.dir*(jump+i))
    if(s.hp[k])return k
  }
  return s.turn
}
const talents={
  hook:['Whaling hook','Slash here then pull to either neighbor. Pinning the next blow tears out a joint.','The smith holds it up by the shank. The barbs go on and on as far as I can see, catching in windows on both sides of the street.'],
  sled:['Paving maul','Hammer two joints in place or kick off a ruined finger to strike another.','They hand me a sledge with a whole stone step for a head. I whirl it once about my shoulders and the wheels come off the nearest cart.'],
  torch:['Fire between my teeth','Blow through a line of three fingers. Their ring and armor burn like oiled hair.','The smith opens his hand. I eat the coal. I have been wanting to eat it since the first candle went out. A woman touches a strip of cotton to my tongue and the ends curl up in flames.']
}
const strong=c=>c.rank('blade')>=4||c.trait('might')>=3
const founded=c=>c.done('monk:founded')||c.done('lists:master')||c.job==='ward'
const maxGrip=c=>4+Number(strong(c))+Number(c.f.origin==='siege')+Number(c.done('pack:heir'))
const nimble=c=>c.trait('speed')>=3||c.job==='wolf'||c.done('arena:champion')
function enter(c,k) {
  c.f.hand={hp:[4,3,4,3,2],turn:0,dir:1,loc:2,grip:maxGrip(c),tool:k,pried:false,repeat:false,stun:0,shift:0,leapt:false,pin:false,round:0}
  c.log(talents[k][2]+'\n\nThe roofs of the slaughter yard come down all about me in a shower of red tile. The finger called Cradle comes feeling among the people at the foot of the steps. “Here!” I hold the weapon up. “Come down here and feel for me!”')
}
function blows(s){
  const j=s.turn
  // Thumb hits both neighbors, Pointer also targets the player's
  // departure, Long strikes across the circle, Ring strikes ruined pads,
  // Little strikes two ahead. Each has distinct safe ground.
  return [...new Set([j,...[
    neighbors(j),[s.loc],[mod(j+2),mod(j-2)],
    s.hp.flatMap((n,i)=>n?[]:[i]),[mod(j+s.dir*2)]
  ][j]])]
}
const text=s=>digit[s.turn]+' '+signs[s.turn][0]+' '+blows(s).map(i=>nick[i]).join(', ')+'. Then '+digit[next(s)]+'.'
const force=(c,s)=>Math.max(0,4+(s.turn===2?2:0)-Number(s.turn===3&&c.trait('fire')>=2))
const cross=(s)=>s.hp.map((n,j)=>nick[j]+' '+(n||'×')+(s.loc===j?' (here)':'')).join(' · ')
export function handScene(c) {
  const f=c.f,s=f.hand
  if(f.fist)return 'The Bronze Hand is an open flower. A great rush of warm wind comes out of the wrist at every beat of the heart. There is a way up through him here.'
  if(!s)return 'I stand in the slaughter yard, where they have to keep a fire burning all night in the middle of the floor for the day shift to see where to start. Over the fire they have hung a silver hook. They tell me it was made for the man whose name the girl beats on the pan. They have made me two other weapons in case I prefer them.'
  return 'Ring of roofs · '+cross(s)+'. Grip '+s.grip+'/'+maxGrip(c)+' · '+talents[s.tool][0]+'.\n\n'+text(s)+' Strike after moving or stay. A broken finger loses its blow. A hit costs '+force(c,s)+' health before Guard and one grip. At zero grip I lose the roof and must begin again. Clear every finger.'
}
// Pure projection supplies exactly the same counterblow the live move
// will receive. Six hundred-foot swings, all information on the button.
function project(c,s,m) {
  const hp=[...s.hp]
  for(const [i,n] of m.hits||[])hp[i]=Math.max(0,hp[i]-n)
  const hurt=!!(hp[s.turn]&&blows(s).includes(m.to)&&!m.guard)
  const grip=Math.min(maxGrip(c),s.grip+(m.gain||0)-Number(hurt))
  const cut=s.hp.flatMap((n,i)=>n&&!hp[i]?[i]:[])
  const dir=m.reverse?-s.dir:s.dir
  const turn=next({...s,hp,dir},m.skip?2:1)
  return {hp,hurt,grip,cut,turn,dir}
}
function strike(c,s,m,p) {
  const f=c.f
  c.log(m.line)
  for(const j of p.cut)c.log(breaks[j])
  if(!p.hp.some(Boolean)) {
    f.fist=s.tool
    f.hand=null
    c.mark('hand','Tore the Bronze Hand from the sky')
    c.give('wrHook');c.xp('blade',3);c.heal(7)
    c.log('Out of the palm of the hand I wrench a hook from which the nerves hang like a widow’s fringe. I cast it up into the night. IT HOLDS. Doru! Now there is a rope between us. I feel him feeling at the other end. I give it a little twitch to let him know what’s coming.\n\nSeven health return. I keep the nerve hook for the crown.')
    return
  }
  if(p.hurt){
    c.log(signs[s.turn][1]+' My grip slips a little.')
    c.hurt(force(c,s))
  } else if(!p.hp[s.turn])c.log('The blow he meant for me goes into the ground half a world away.')
  else if(m.guard&&blows(s).includes(m.to))c.log('I catch the weight on my bent back. Below me a city cries out and I cry out with it.')
  if(p.grip<=0){
    f.hand=null
    c.log('The blade of the roof slips out from under me. The great fist curls about its own wound. Up with another weapon. I can do this all night and so can he.')
    return
  }
  s.round++
  s.hp=p.hp;s.loc=m.to;s.turn=p.turn;s.dir=p.dir;s.grip=p.grip
  s.repeat=m.rest||false
  if(m.used)s[m.used]=true
}
export function hand(c,add) {
  const f=c.f,s=f.hand,group='Under the Bronze Hand'
  if(f.fist)return
  if(!s) {
    for(const [k,[name,hint]] of Object.entries(talents))add('draw'+k,'Take up '+name,{group,hint,hours:0},()=>enter(c,k))
    return
  }
  const j=s.loc,nexts=neighbors(j)
  const move=(id,label,o)=>{
    const m={to:j,...o}
    const p=project(c,s,m)
    const hits=(m.hits||[]).filter(([i])=>s.hp[i]).map(([i,n])=>nick[i]+' −'+Math.min(s.hp[i],n))
    const cost=p.hurt?' · hit '+force(c,s)+' before Guard':' · safe'
    const risk=p.grip<=0?' · lose roof':' · grip '+p.grip
    add('strike'+id,label,{group:m.group||group,hours:0,disabled:m.blocked||(s.grip+(m.gain||0)<=0?'Need more grip':''),hint:(hits.join(', ')||'Reposition')+cost+risk+(m.extra?' · '+m.extra:'')},()=>strike(c,s,m,p))
  }
  if(s.hp[j])move('swing','Split the roof',{hits:[[j,2+Number(s.tool==='sled')]],gain:-1,line:'I am the iron wedge! Drive me down into the hard bone! Out over the slates the cracks go dancing.'})
  for(const [i,k] of nexts.entries()) {
    move('run'+i,'Run to '+nick[k],{to:k,hits:[[k,1]],gain:1,line:'Across the lip of a gutter running red. I catch my weight on the edge of a chimney and kick a hole in the tile.'})
    if(s.tool==='hook'&&s.hp[j])move('drag'+i,'Hook here and swing to '+nick[k],{to:k,hits:[[j,2],[k,1]],gain:-1,line:'I bite the barb in at the quick and fling myself away. Half the nail comes after me.'})
    if(s.tool==='torch') {
      const far=mod(k+(i?1:-1))
      move('fire'+i,'Breathe toward '+nick[k],{hits:[[j,1],[k,2],[far,1]],gain:-1,line:'A vein of yellow opens up between his knuckles. Hotter! I have a shovelful of white fire under my tongue!'})
    }
  }
  if(!s.hp[j]&&s.tool==='sled')for(const k of here(s))move('kick'+k,'Fall on '+nick[k],{group:'From a ruin',to:k,hits:[[k,3]],gain:-1,line:'I put the head of my maul down between my feet. I fall on him hammer first, heels last, like a falling church.'})
  if(blows(s).includes(j))move('stay','Catch the descending finger',{guard:true,hits:[[s.turn,s.tool==='hook'||founded(c)?2:1]],gain:-1,line:'I thrust both hands into the hot joint. It will close on my fingers. I will close on its heart.'})
  move('duck','Sink below the slates',{gain:2,rest:true,guard:true,blocked:s.repeat?'Rise after sheltering':'',line:'Under the roof I hang by the crook of one knee. An inch from my face, the beautiful astonished eyes of a man in bed.'})
  if(!s.pin&&kept(f,'M'))move('pin','Miri · pin '+digit[s.turn],{group:'Allies',guard:true,hits:[[s.turn,4]],used:'pin',extra:'Once this assault',line:'“Now,” says Miri, spinning the iron between her palms. The point goes through the nail and comes out at the great root of the sun.'})
  if(!s.leapt&&(nimble(c)||f.rain))move('sky','Ride the spray to '+nick[s.turn],{group:'Allies',guard:true,to:s.turn,used:'leapt',hits:[[s.turn,3]],extra:'Once this assault',line:'I snatch a handful of spray and vault over the tiles. A child at the opposite window throws me a flowering branch. I kiss it in the air.'})
  if(!s.pried&&(c.past==='mill'||c.job==='hand'||c.done('monk:oar')))move('pry','Reverse the tendons',{group:'Allies',guard:true,reverse:true,hits:here(s).map(i=>[i,1]),used:'pried',extra:'Once this assault',line:'Along the back of the hand run five cords. I take two in either fist and one between my teeth. I turn the whole mechanism inside out.'})
  add('drop','Drop back to the smith',{group:'Slaughter yard',hours:0,hint:'Abandon this assault and choose another weapon.'},()=>{
    f.hand=null;c.log('I go through a long red awning. A shower of ripe oranges comes down after me.')
  })
}
