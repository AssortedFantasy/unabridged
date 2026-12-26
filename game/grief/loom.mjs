// Four picks of two raised threads out of four. Heddles 1–4 lift adjacent
// pairs round the beam, 5 and 6 lift alternate threads. Old saves have no net.
const picks=['','1100','0110','0011','1001','1010','0101']
const glyph=r=>[...picks[r]].map(x=>x==='1'?'■':'·').join(' ')
const names=['','First pair','Middle pair','Last pair','Outer pair','Odds','Evens']
export function stats(w){
  let beat=0,pairs=0,walk=0
  const a=[...w]
  for(let i=0;i<a.length;i++){
    if(a[i]<'5')pairs++
    if(!i)continue
    const n=[...picks[a[i]]].filter((x,j)=>x!==picks[a[i-1]][j]).length
    beat+=n
    if(n===2)walk++
  }
  return {beat,pairs,walk,strong:beat>=10,cover:pairs>=3,cross:walk===3}
}
export function features(w){
  const s=stats(w)
  return [s.strong?'two extra pulls':'',s.cover?'covered baskets':'',s.cross?'middle exchange':''].filter(Boolean).join(', ')||'ordinary baskets'
}
function rating(w){
  const s=stats(w)
  return 'Changes '+s.beat+'/10 · pairs '+s.pairs+'/3 · half turns '+s.walk+'/3'
}
const design=w=>[...w].map(glyph).join('   /   ')
const tips=[
  'Changes count every thread going up or down between rows. Ten make a firm harness good for two extra pulls. Try alternating odds and evens.',
  'Three rows of paired neighbours make a cover. The two outside threads meet at the back and count as neighbours. A cover lets parcels pass a spray of dye in safety.',
  'A half turn changes exactly two threads between rows. Three half turns leave a soft hinge. This lets you exchange the two middle baskets without turning either wheel.'
]
export function loomScene(n){
  const w=n.draft
  return 'Mara’s chair loom · '+w.length+' of 4\n'+(w?design(w)+'\n':'')+rating(w)+'\n\n'+
    (w.length===4?'If you cut this now · '+features(w)+'.':tips[Math.min(w.length,2)])+
    '\n\nEvery square is a raised thread. The baskets keep the last cloth you fitted. You can change it between runs.'
}
function fit(c,w){
  const n=c.f.net
  n.cloth=w;n.page='';n.draft=''
  if(!n.book.includes(w)){
    if(n.book.length===5)n.book.shift()
    n.book.push(w)
  }
  c.log('Mara slits the four loops and ties them to four different points along the yard. She gives a little pull. Your hat travels from the hook beside the door to the far end of the garden.\n\nFitted · '+features(w)+'.')
  if(!c.done('grief:weave')){
    c.mark('weave','Wove the line at Penny Stairs')
    c.give('griefShuttle')
    c.xp('craft',2)
    c.log('“I can get it from one place to one other place,” she says. “Now. How about getting it from anybody to anybody?” She draws six windows and two overlapping squares. “I’ve been thinking about this a long time.”')
  }
}
export function weave(c,add){
  const n=c.f.net,w=n.draft,z={hours:0},group='One pass of the shuttle'
  if(w.length<4)for(let i=1;i<=6;i++){
    const q=w+i
    add('pick'+i,names[i]+' · '+glyph(i),{group,hours:0,hint:rating(q)+(q.length===4?' · '+features(q):'')},()=>{
      n.draft=q
      c.log(['A strip of dark serge from a coat with no sleeves.','The red from a pair of trousers somebody must have bought in the south.','Teatowel, with a flower in the corner.','For the last row Mara takes a little off her own hem.'][w.length]+'\n'+design(q))
    })
  }
  if(w)add('unpick','Unpick the last row',z,()=>{n.draft=w.slice(0,-1);c.log('The weight on the end of the cord comes to rest against your shoe.')})
  if(w.length===4)add('cutNet','Cut and fit the cloth',{hours:2,hint:features(w)+'. Keep the last five distinct patterns.'},()=>fit(c,w))
  if(!w){
    add('plainNet','Follow Mara’s plain pattern',{hours:2,hint:'Odds, evens, odds, evens. Two extra pulls.'},()=>fit(c,'5656'))
    for(const [i,p] of n.book.entries())if(p!==n.cloth)add('refit'+i,'Refit '+p,{hours:0,group:'Saved cloth',hint:design(p)+' · '+features(p)},()=>fit(c,p))
  }
  add('draftNotes','Read Mara’s loom notes',z,()=>c.log(tips.join('\n\n')))
  add('suspend','Leave the loom as it is',z,()=>{n.page=''; c.log('The pegs go back in the cup by the window.')})
}
