// In the cancelled day every line of flight is simultaneous. Editing a line
// rewrites the whole day; idle birds keep perching. No changes until dispatch.
export const map={F:'MHB',M:'FHL',H:'FMBP',B:'FHC',L:'MPR',P:'HLCR',C:'BPR',R:'LPC'}
export const names={F:'Muster Field',M:'Lark Marsh',H:'Flour Hall',B:'Bell Hill',L:'Long Lock',P:'Penny Square',C:'the Cut',R:'Redoubt'}
export const keys=Object.keys(map)
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i+1))
const has=(a,x)=>a.includes(x)
const full=(a,xs)=>[...xs].every(x=>has(a,x))
const moves=(a,b)=>a===b?0:has(map[a],b)?1:[...map[a]].some(x=>has(map[x],b))?2:3
const route=s=>[...s].map(x=>x||'·').join(' ')
function lock(rows){
 const light=full(rows[2],'LB'),home=full(rows[4],'FH')
 return [light&&home,'Bell and Lock at 2 '+(light?'lit':'dark')+' · Field and Hall at 4 '+(home?'lit':'dark')]
}
// Track quarry each hour after the birds move. Equal distances break toward
// the first bird in the roster. Roads in map order break a path tie.
const family='LMHBCRPHF'
function hunt(rows){
 let dog='R',trail=dog,fail=0
 for(let t=1;t<rows.length;t++){
   const nearest=rows[t].reduce((a,b)=>moves(dog,a)<=moves(dog,b)?a:b)
   const target=moves(dog,nearest)<=2?nearest:family[t]
   if(dog!==target)dog=[...map[dog]].sort((a,b)=>moves(a,target)-moves(b,target))[0]
   if(dog===family[t]&&!fail)fail=t
   trail+=dog
 }
 return [!fail&&trail[4]==='F'&&dog==='L','Hound · '+route(trail)+'\nFamily · '+route(family)+'\n'+(fail?'Caught at '+names[family[fail]]+' in hour '+fail+'.':trail[4]!=='F'?'Lead it to the Field at 4.':dog==='L'?'Shut in the lock.':'Lead the hound to Long Lock by 8.')]
}
function parcel(rows){
 let bird=0,mark='F',used=0,traces='F',beats=0
 const flown=new Set()
 for(let t=1;t<rows.length;t++){
   const next=rows[t][bird]
   if(next!==mark){
     if(used===2)return [false,'Parcel · '+route(traces)+' · '+['Ink','Pepper','Cap'][bird]+' drops it in hour '+t+'. Rest or meet the next courier.']
     used++
     flown.add(bird)
     mark=next
   }else used=0
   if(mark===['M','C','R'][beats])beats++
   if(rows[t][(bird+1)%3]===mark){bird=(bird+1)%3;used=0}
   traces+=mark
 }
 return [beats===3&&mark==='R'&&flown.size===3,'Parcel · '+route(traces)+'\nStops '+beats+'/3 · bearers '+flown.size+'/3 · now with '+['Ink','Pepper','Cap'][bird]+'.']
}
function fire(rows){
 let burning=new Set(['R']),wet=new Set(),trace=[]
 for(let t=1;t<rows.length;t++){
   if(t===3)for(const x of 'MP')if(!wet.has(x))burning.add(x)
   if(t===5)for(const x of 'BL')if(!wet.has(x))burning.add(x)
   for(const p of rows[t]){burning.delete(p);wet.add(p)}
   if(t%2===0)for(const p of [...burning])for(const x of map[p])if(!wet.has(x))burning.add(x)
   trace.push([...burning].join('')||'–')
   if(burning.has('H')||burning.has('F'))return [false,'Fire each hour · '+trace.join(' / ')+'. Lost the flour in hour '+t+'.']
 }
 return [burning.size===0,'Fire each hour · '+trace.join(' / ')+'. '+(burning.size?'There are still embers.':'All out.')]
}
// A different end to the war changes what the last day can be used for.
const change={
  ward:['The nursery guard','General Nel has been issuing wooden swords to babies. Nobody has yet pointed out to her that one baby is already a grandmother. The child keeps forgetting which age to wake up at.',
   'Keep watch at Hall every hour. Also cover the two doors shown for each pair of hours.',['MB','LP','CR','PB']],
  fraud:['The eighth day’s rent','A soldier sidles up the steps. Each time you look his way he is a day older. “I believe you owe me a little time.” He has a key to every house ever lost in a game of chance.',
   'Keep a bird at Penny Square every hour. Cover both ends of the missing street as it moves.',['LR','MC','FB','HP']],
  recall:['The teacher’s name','On a clean slate Nel writes the first letter of her name and wipes it out with her thumb. “The girl I borrowed it from has asked for it back.” Two girls were running away from two very different things.',
   'Keep a bird at Bell Hill every hour. Escort both girls through the valley.',['FH','MP','LC','RP']],
  compact:['The long noon','The last man in line is halfway through the door. The woman who began counting the soldiers has gone to fetch her granddaughter. “Take it slowly,” calls the man. “We have all afternoon.”',
   'Keep a bird at Long Lock every hour. Witness the throng passing through both doors.',['MH','FB','HC','PR']]
}
function close(rows,end){
 const base={ward:'H',fraud:'P',recall:'B',compact:'L'}[end],pairs=change[end][3]
 const checks=times(8,t=>{
   const need=base+pairs[Math.floor((t-1)/2)]
   return [...new Set([...need].filter(x=>!rows[t].includes(x)))].join('')||'–'
 })
 return [checks.every(x=>x==='–'),'Missing posts by hour · '+checks.join(' / ')]
}
function reverse(rows){
 const chain='MHLR'
 let route='',bad=''
 for(let t=1;t<=4;t++){
   const hits=rows[t].filter(x=>rows[9-t].includes(x)&&x===chain[t-1])
   if(!hits.length)bad+=chain[t-1]
   route+=hits.length?chain[t-1]:'–'
 }
 return [!bad,'Mirrors lit · '+route+'. '+(bad?'Missing '+bad+'.':'All four answer.')]
}
export function scenarios(f){
 const list={
 lock:{
  name:'Two lamps for a son',start:'FF',duration:4,judge:lock,
  intro:'The old lock keeper is sure his boy is the last to come home. He keeps a lamp beside the bed for him. The boy, two centuries earlier, is doing the same.',
  goal:'Light Long Lock and Bell Hill together at hour 2. Finish at Muster Field and Flour Hall at hour 4. One bird per lamp.',
  result:'The two flames become one and a boy puts out his hand to shade the lamp. For the first time they see one another at the same age.',
  gift:'Send envoys to Long Lock from anywhere.'},
 hunt:{
  name:'The kennel road',start:'FF',duration:8,judge:hunt,
  intro:'The court sends a white hound after deserters. The family on the road is carrying a uniform with no man in it, and this is all the evidence a dog needs.',
  goal:'Keep the hound off the family. Lead it to F at hour 4 and L at 8. Starting at R it walks one road toward the nearest bird within two roads, Ink first on ties. Otherwise it hunts the family.',
  result:'You hear the great lock gates close. A high whining gives way to the unmistakable sounds of a dog enjoying a long swim.',
  gift:'Send envoys to Penny Square from anywhere. Learn to call a host home.'},
 relay:{
  name:'Deliver the lead egg',start:'FHB',duration:7,judge:parcel,
  intro:'The quartermaster’s crow lays a scale model of the Redoubt. A real live general inside bangs on the shell with a toothpick. Before the day is out she must be back at her post.',
  goal:'Ink has the egg. Carry it to M, C, then finish at R. All three must fly it. Only two consecutive moves per bearer. Rest an hour or end together for automatic handoff Ink → Pepper → Cap → Ink.',
  result:'The little general scales her own battlements with a dead match. A black bird as big as a hayrick swoops and you understand at last why Nel always wears a spike on her helmet.',
  gift:'Send envoys to the Cut from anywhere. Train a relief flight for the upside war.'},
 fire:{
  name:'Bread for both sides',start:'LP',duration:6,judge:fire,
  intro:'The clay figurines under the eaves at Flour Hall have started a small war with small torches. Their demands include a treaty with fire itself.',
  goal:'R burns at first. M and P catch at 3, B and L at 5 if dry. Birds quench and permanently wet where they land or wait. Each even hour fire spreads one road onto dry ground. Protect H and F. Put it all out by 6.',
  result:'The last figurine touches his torch to a drop of water on a wet feather. The bread inside his coat is the colour of a late summer field.',
  gift:'Raise earthworks at a threatened friendly town from anywhere.'},
 mirror:{
  name:'The flight through glass',start:'FB',duration:8,judge:reverse,
  intro:'When the lead egg cracks, a glass wall stands where the army used to be. Beyond it, through a thick snow, someone is conducting an army with chopsticks.',
  goal:'Have a bird at M in hours 1 and 8, H at 2 and 7, L at 3 and 6, R at 4 and 5. Any bird can light either half of each mirror.',
  result:'Across the interval between two days Marshal Edra opens a window. A feather flies through. Then a drumstick. Then a request for blankets, medical lint and nine thousand socks.',
  gift:'Teach the birds a ladder through the glass. Take a glass feather to the Windward Steps.'},
 }
 // A dispatch remains worth flying if the player first visits after peace.
 const late=f.end||f.won
 for(const [id,district,gift] of [
   ['lock','marsh','Father and son supply the rope for the homecoming.'],
   ['fire','mill','The bakers put aside one loaf for the homecoming.'],
   ['relay','hill','The eggshell replaces one ore for the bell.']
 ]){
   const gifts=late?[]:[list[id].gift]
   if(!f.aid.includes(district))gifts.push(gift)
   if(late&&id==='relay')gifts.push('Train a relief flight for the upside war.')
   list[id].gift=gifts.join(' ')||'The homecoming is settled.'
 }
 list.hunt.gift=(late?'':list.hunt.gift+' ')+'Track missing companies with the hound at the receiving tent.'
 if(f.end){
   const [name,intro,goal,pairs]=change[f.end]
   list.last={name,intro,goal:goal+' Hours 1–2, 3–4, 5–6, 7–8 · '+pairs.join(', ')+'.',
     start:{ward:'HMB',fraud:'PLR',recall:'BFH',compact:'LMH'}[f.end],duration:8,judge:r=>close(r,f.end),
     result:{ward:'The grandmother stands guard at her own cot. “Thank you, General. I think I can take it from here.”',fraud:'A long white street rises out of the mud with all its windows lit. The keys in the soldier’s hand click against each other. “I can rent these rooms,” he says. “A day at a time.”',recall:'When the girls pass on the road they exchange coats. One goes into the army, the other through the back door of the palace. On the slate the teacher writes two names. Neither of them is Nel.',compact:'The last man sits on the doorstep until the little girl arrives. “Nine thousand,” she shouts, and falls asleep in the middle of the afternoon.'}[f.end],
     gift:'Carry a clock kept by the soldiers of the cancelled day.'}
 }
 return list
}
export function simulate(level,lines){
 const rows=Array.from({length:level.duration+1},(_,t)=>lines.map(line=>line[Math.min(t,line.length-1)]))
 const [ok,report]=level.judge(rows)
 return {ok,report}
}
