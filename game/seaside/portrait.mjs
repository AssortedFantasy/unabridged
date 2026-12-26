// Seat a group from left to right. The moving subjects resume their own
// names and positions if the player walks away. Apprentices can cue trouble.
const plates=[
  ['Our gallant rescuers',
    'The men who dived in after the hotel. Everyone was out by then. Nevertheless they swam for three hours and rescued all the beer.',
    [
      ['Bert','Must stand between two people. The trousers he borrowed have no sides.',(p,n)=>p[0]>0&&p[0]<n-1],
      ['Salmon','At the left end. It’s his good ear on the right.',p=>p[1]===0],
      ['Toby','Keep Toby next to Bert so he can hold the trousers up.',p=>close(p,2,0)],
      ['Kit','Has to be to the right of Bert. The medal on Kit’s chest is dazzling him.',p=>p[3]>p[0]],
      ['Farmer Blue','Leave a gap between the farmer and Toby. The trousers have just been recognised.',p=>!close(p,4,2)]
    ],
    'Just before Tonio gets to the knees the farmer relinquishes all claim to his property. It’s a handsome row of fellows. There is a dead straight line where the trousers end and five pairs of extravagantly splendid legs begin.'],
  ['The happy parting',
    'A divorce on the sand. The two principals have agreed on everything but the dog, who wants a separate portrait.',
    [
      ['Una','One end for Una, the other for her former wife.',(p,n)=>Math.abs(p[0]-p[2])===n-1],
      ['The dog','Between the two cooks, plainly visible.',p=>close(p,1,3)&&close(p,1,4)],
      ['Jo','Jo wants to face the sunrise from the right end.',(p,n)=>p[2]===n-1],
      ['Cook at the Crown','On the dog’s left. There’s a sausage in his right pocket.',p=>p[3]<p[1]],
      ['Cook at the Rose','Keep the new cook away from Jo. Still a little awkward.',p=>!close(p,4,2)],
      ['The vicar','Must touch a sleeve of one of the wives. The other arm is in a sling.',p=>close(p,5,0)||close(p,5,2)]
    ],
    'The vicar proclaims them single. Jo gives a little whistle and Una a louder one. The dog walks off with both cooks. On the way back over the dunes Una proposes to Jo that they might have dinner sometime.'],
  ['The false horizon',
    'Six retired stage magicians have agreed to disappear, one after another, in order of height. All the little blighters have worn lifts.',
    [
      ['Dot','The shortest. Exactly two others between Dot and the twins’ father.',p=>Math.abs(p[0]-p[3])===3],
      ['Rye','Twin. One person between Rye and Malt.',p=>Math.abs(p[1]-p[4])===2],
      ['Big Nan','Neither end, and to the left of Rye.',p=>p[2]>0&&p[2]<p[1]],
      ['Father','On an end beside Big Nan. Her hand is already in his pocket.',(p,n)=>(p[3]===0||p[3]===n-1)&&close(p,3,2)],
      ['Malt','To the right of Dot. Malt will have to vanish very quickly.',p=>p[4]>p[0]],
      ['The tall one','On the right end. Hold the hat at shoulder height for the rabbit.',(p,n)=>p[5]===n-1]
    ],
    'One after another they shrink down through their shoes and disappear. You could have heard a pin drop until the rabbit began to applaud. The portrait of six pairs of shoes is a considerable success in Lorn.']
]
const close=(p,a,b)=>Math.abs(p[a]-p[b])===1
const names=r=>r.order.map(i=>plates[r.n][2][i][0]).join(' · ')
const misses=r=>{
  const cast=plates[r.n][2],p=cast.map((_,i)=>r.order.indexOf(i))
  return cast.filter(([,,test])=>!test(p,cast.length))
}
export function portraitScene(c){
  const r=c.f.camera,[name,intro,cast]=plates[r.n]
  return name+' · '+intro+'\n\nLeft to right · '+(names(r)||'Nobody yet')+'.\n\n'+cast.map(([who,text])=>who+' · '+text).join('\n')+
    (r.order.length===cast.length?'\n\n'+(misses(r).length?'Still unhappy · '+misses(r).map(a=>a[0]).join(', '):'Everyone is ready. Take the portrait.'):'')
}
export function sitters(c,add){
  const f=c.f,r=f.camera
  if(!r){
    plates.forEach(([name,text],n)=>{
      if(!f.portraits.includes(n))add('commission'+n,'Paint '+name,{group:'Tonio’s sitters',hint:text},()=>{
        f.camera={n,order:[]}
        c.log('Tonio draws a horizon line where the real one ought to be. “Sort them for me, will you? Left to right.”')
      })
    })
    if(f.portraits.length===3)add('miniature','Pose for a miniature',{group:'Tonio’s sitters',cost:{ink:1},input:{label:'Inscription',initial:'Remember me',limit:45},hint:'Keep the inscription on your latest miniature.'},title=>{
      f.kept=title||'Remember me'
      c.give('seasideMini')
      c.log('Tonio scratches “'+f.kept+'” into the paint with the tip of his knife. A little wet sun shines through from the other side.')
    })
    return
  }
  const cast=plates[r.n][2]
  for(const [i,[name,hint]] of cast.entries()){
    if(!r.order.includes(i))add('sit'+i,'Place '+name,{hours:0,hint},()=>{r.order.push(i);c.log(names(r)+'.')})
    else if(r.order.at(-1)!==i)add('tail'+i,'Move '+name+' to the right end',{group:'Rearrange',hours:0,hint},()=>{
      r.order=r.order.filter(k=>k!==i)
      r.order.push(i);c.log(names(r)+'.')
    })
  }
  if(r.order.length===cast.length){
    const unhappy=misses(r)
    const cheat=unhappy.length===1&&(c.trait('focus')>=3||c.has('seasideParasol'))
    add('pose',cheat?'Touch up the last face':'Take the portrait',{hours:0,disabled:unhappy.length&&!cheat?'Please every sitter, or fool one with the inside-out parasol or 3 focus.':'',hint:cheat?'Finish despite one unhappy sitter.':'Keep the portrait and collect the fee.'},()=>{
      c.log((cheat?'A little soft shade over one face. ':'')+plates[r.n][3])
      f.portraits.push(r.n);f.camera=null
      c.give('coin',5+r.n)
      c.xp('guile',2)
      if(f.portraits.length===3){
        c.mark('studio','Opened a portrait studio on the dunes')
        c.log('“And now,” says Tonio, “I’d like to do you.” Bring ink to sit for a miniature.')
      }
    })
  }
  if(r.order.length)add('unseat','Take back the last placement',{group:'Rearrange',hours:0},()=>{r.order.pop();c.log(names(r)||'An empty frame.')})
  add('disperse','Let them go for a swim',{hours:0,group:'Rearrange',hint:'Restart this sitting later.'},()=>{f.camera=null;c.log('The party runs for the water, shedding garments all the way.')})
}
