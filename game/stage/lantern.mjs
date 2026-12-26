import {places,tales} from './plates.mjs'
// Slide n = near face n on the street and far face 5−n inside. Index +6
// turns that glass over. The back row is read towards the start of the strip.
export const sets=[[2,10,1,6,5,9],[11,3,8,0,7,4],[1,9,4,11,8,0],[10,7,2,9,0,5],[3,8,11,6,4,1],[5,6,10,2,7,3]]
const row=(t,n)=>n>=6?t.back[11-n]:t.front[n]
const flip=n=>(n+6)%12
const words=line=>line.toLowerCase().match(/[a-z]+/g)
const first=line=>words(line)[0],last=line=>words(line).at(-1)
const turns=(order,side)=>side?order.slice().reverse().map(flip):order
export function films(t,order,side){
  const lines=turns(order,side).map(n=>row(t,n))
  const start=first(side?t.back[0]:t.front[0])
  const hits=lines.map((line,i)=>first(line)===(i?last(lines[i-1]):start))
  const joins=hits.map((v,i)=>v?1:0)
  return {start,lines,hits,joins}
}
export function test(l){
  const t=tales[l.town]
  return [0,1].map(side=>{
    const film=films(t,l.order,side)
    for(const [cut,which] of l.shadows){
      if(which===side||which===2){
        const i=side?6-cut:cut
        film.joins[i]=1
      }
    }
    film.score=film.joins.reduce((s,v)=>s+v,0)
    return film
  })
}
export const count=x=>x.toString(2).split('1').length-1
export const slot=(n,side)=>1<<(2*n+side)
export function glassBook(p){
  const t=tales[p.town],rows=turns(p.strip,p.side)
  const notes=t.tune.split('/')
  const scenes=[0,2,4].map(i=>{
    const a=rows[i],b=rows[i+1]
    const pitch=x=>x>=6?notes[1][11-x]:notes[0][x]
    return [pitch(a)+pitch(b)+' Project|'+row(t,a)+'|'+row(t,b)]
  })
  return {name:p.side?t.far:t.near,roles:p.side?[...t.speakers].reverse():t.speakers,scenes,curtain:'A lamp is lit on the wrong side of the curtain. Two very small people climb through the eye of it.'}
}
// The regular company's prompt book keys include both faces actually used,
// so filing a different cut does not lose memory of an unchanged scene.
export const glassKey=(p,i)=>turns(p.strip,p.side).slice(2*i,2*i+2).map(n=>n.toString(12)).join('')
export const glassLocal=(g)=>g.play.source==='glass'&&places[g.play.town]===g.site
export const glassBill=p=>p.source==='glass'?p.town+'-'+p.side:''
export const newLantern=()=>({lit:0,clean:0,box:{},lantern:null,showcase:-1,lecture:false})
const player=['Peal','Bear','Fee','Aunt','Dan','King']
export const pairs=player.flatMap((x,i)=>player.slice(i+1).map(y=>x+' and '+y))
export const photos=c=>c.state.flags.playhouse?.photos||0
const assists=c=>Boolean(c.f.residents[places[c.f.lantern.town]]||Object.keys(c.f.sold||{}).some(k=>k.startsWith(places[c.f.lantern.town]+':')))
export function streetName(l){return tales[l.town].title}
function edges(line){
  return first(line)+' → '+last(line)
}
function poster(t,order){
  return [0,1].map(i=>(i?'Inside · ':'Street · ')+turns(order,i).map(n=>row(t,n)).join(' / ')).join('\n\n')
}
function values(c){
  const l=c.f.lantern,scores=test(l)
  return scores.map((m,j)=>{
    const end=j&&l.order.length<6
    return (j?'Inside':'Street')+' · open with '+m.start+' · '+(m.lines.length?m.lines.map((line,k)=>(end&&k===0?'?':m.hits[k]?'✓':m.joins[k]?'✶':'×')+' '+edges(line)).join(' / '):'empty')+(l.order.length===6?' · '+m.score+'/6':'')
  }).join('\n\n')
}
export function lanternScene(c){
  const f=c.f,l=f.lantern
  if(f.menu==='glassShelf')return 'Stage a glass play. Choose a side you have lit. This replaces the working copy. Local at its original lantern stop.'
  if(f.menu==='guests')return 'The people who walked out of the Yacht playhouse can take the ends of a scene. Choose a photographed pair. One joins each of two successive lines, adding their own mood. No breath cost.'
  if(f.menu!=='lamp')return
  if(!l)return 'Dobbin’s double lantern · '+count(f.lit)+'/12 screens lit, '+count(f.clean)+'/6 clear pairs. Open a set at its own stage. Win either side to keep it for an ordinary six-line show. One lit side opens a window on the fire. Return to the booking desk to reconstruct it.'
  const t=tales[l.town]
  return [t.title+' · '+l.order.length+'/6 glasses. '+(l.order.length<6?'Thread the strip left to right. Inside runs backwards, so a new glass goes first there. Turn the loose glass to exchange its faces.':'Four joins on a side light it. Twelve in total without shadows earn a clear pair.'),
    values(c),
    l.order.length<6?'Last word to first word. Follow the ✓ on both sides. ? is the opening inside, still subject to change. A clash × can be bridged by a shadow.':
      '✶ marks a shadow. '+(photos(c)?'A pair from the Yacht can bridge both screens at a join.':'A resident company or sale of local rights supplies a shadow. A picture from the Yacht can cover both screens.')].join('\n\n')
}
function expose(c){
  const f=c.f,l=f.lantern,n=l.town,t=tales[n],sides=test(l)
  const earned=sides.map(({score})=>score>=4)
  c.log(poster(t,l.order))
  const clean=sides.every(m=>m.hits.every(Boolean))
  let money=0
  earned.forEach((ok,i)=>{
    if(!ok)return
    const id=2*n+i,mask=1<<id
    if(!(f.lit&mask)){money+=4;c.xp(i?'lore':'heart')}
    f.lit|=mask
    f.box[id]=[...l.order]
    c.log(i?t.house:t.street)
  })
  if(earned.every(Boolean)){
    if(c.mark('lantern','Lit both ends of a street with one lamp')){
      c.give('stageLantern')
      c.log('Dobbin puts the little lamp into your hands. “The photographic man at the Yacht can use that. Another step or two before the light goes.”')
    }
    c.mark('lamp'+n,'Held a double showing of '+t.title)
    c.log(t.double)
    if(clean&&!(f.clean&(1<<n))){
      f.clean|=1<<n
      money+=5
      c.give('stageTicket')
      c.log('Every edge clean. There’s a place in the wagon for you.')
      if(f.clean===63){
        c.mark('clear','Threaded all six strips without a shadow')
        c.give('stageGlass')
        c.log('The whole company gather in the little square of light at the end of the world. The picture taken there is the first to show the photographer.')
      }
    }
  }
  if(!earned.some(Boolean))c.log('The crowd inside go out and the crowd outside come in. Each is disappointed to find the other film has ended too. You can keep the strip to try again.')
  else c.log('Dobbin keeps the lit side'+(earned.every(Boolean)?'s':'')+' for the ordinary stage. '+(money?money+' coin from the collection.':'Your earlier cut is replaced.'))
  if(money)c.give('coin',money)
  if(f.lit===4095&&!f.lecture)c.log('“Every window on the old theatre is open,” says Dobbin. Reconstruct the fire at the company desk.')
}
function archive(c,add,book){
  const f=c.f
  for(let n=0;n<6;n++)for(const side of [0,1]){
    if(!(f.lit&slot(n,side)))continue
    const id=2*n+side,t=tales[n],strip=f.box[id]
    const p={source:'glass',town:n,side,strip:[...strip],cuts:[0,0,0]}
    add('glass'+id,side?t.far:t.near,{hours:0,group:side?'Inside screen':'Street screen',
      hint:films(t,strip,side).lines.join(' ')},()=>book(c,p))
  }
}
function bridge(c,add,l){
  if(l.shadows.length){
    add('unshade','Take down the shadow',{hours:0},()=>{l.shadows=[];c.log('The two sides are separate again.')})
    return
  }
  const two=photos(c)
  if(!two&&!assists(c))return
  const [front,back]=test(l)
  for(let i=1;i<6;i++){
    const a=!front.hits[i],b=!back.hits[6-i]
    if(!a&&!b)continue
    const sides=two?[2]:[...(a?[0]:[]),...(b?[1]:[])]
    for(const k of sides)add('join'+i+k,'Bridge '+i+'–'+(i+1)+' · '+['street','inside','both'][k],{
      hours:0,group:'Hold the light',hint:'Patch the cut between these glasses in street order. One bridge per show. No clear pair.'},()=>{
      l.shadows=[[i,k]]
      c.log((two?pairs[Math.log2(two&-two)]+' hold':c.f.residents[c.at]?'The residents hold':'The agent’s daughter holds')+' up a paper hand to cover the crack in the scene.')
    })
  }
}
function table(c,add,l){
  const strip=sets[l.town],t=tales[l.town],ready=l.order.length===6
  const opt=(id,label,hint,fn)=>add(id,label,{hours:0,hint,group:'Lamp table'},fn)
  if(!ready){
    const prev=l.order.at(-1)
    strip.forEach((raw,i)=>{
      if(l.order.some(k=>k%6===raw%6))return
      const n=l.flipped?flip(raw):raw,a=row(t,n),b=row(t,flip(n))
      const front=first(a)===(prev===undefined?first(t.front[0]):last(row(t,prev)))
      const back=prev===undefined||last(b)===first(row(t,flip(prev)))
      const tag=(front?'✓':'×')+' / '+(prev===undefined?'?':back?'✓':'×')
      add('pane'+i,(i+1)+'. '+edges(a)+' / '+edges(b)+' · '+tag,{hours:0,group:l.flipped?'Loose glass · turned':'Loose glass',
        hint:'Street · '+a+' Inside · '+b},()=>{
        l.order.push(n)
        c.log('Outside. '+a+'\n\nInside. '+b)
      })
    })
    opt('turn','Turn loose glass over','Exchange the two faces on every unplaced glass.',()=>{l.flipped=!l.flipped;c.log('Six little clips of the metal frame. The second picture comes to the front.')})
  }else{
    const m=test(l)
    const names=['street','inside'].filter((_,i)=>m[i].score>=4)
    add('project','Light the lamp',{hours:1,hint:names.length?'Record '+names.join(' and ')+'. Replace previous lit cuts on these sides.':'Neither side will light. You can still watch.',
      disabled:c.at!==places[l.town]?'Show this strip at '+c.place(places[l.town]).name+'.':''},()=>expose(c))
    bridge(c,add,l)
  }
  if(l.order.length){
    opt('strip','Read both screens','See the two poems in order.',()=>c.log(poster(t,l.order)))
    opt('unthread','Unthread last glass','Remove any shadow too.',()=>{l.order.pop();l.shadows=[];c.log('The glass is still warm on one side.')})
  }
  if(!ready||!test(l).every(x=>x.hits.every(Boolean)))opt('daughter','Ask Dobbin for a glass','Reveal a step towards an unbroken strip. Turn loose glass as needed.',()=>{
    let k=0
    while(l.order[k]===k)k++
    const i=strip.findIndex(n=>n%6===k)
    c.log('“Keep the first '+k+' in the rack. '+((strip[i]>=6)!==l.flipped?'Turn the loose glass. ':'')+'Take glass '+(i+1)+' with ‘'+t.front[k]+'’ out to the street.”')
  })
  opt('putaway','Put the glass away','Discard this layout. Keep every projected success.',()=>{c.f.lantern=null;c.log('Dobbin packs the pictures away between layers of flannel.')})
}
export function lanternActions(c,add,book){
  const f=c.f,l=f.lantern
  if(f.menu==='glassShelf')return archive(c,add,book)
  if(f.menu==='guests')return casting(c,add)
  if(l)return table(c,add,l)
  const i=places.indexOf(c.at)
  if(i>=0){
    const t=tales[i]
    add('lampset','Thread '+t.title,{hours:0,hint:'Four of six matches earn 4 coin per screen once. Clear both without help for an extra 5 and a wagon ticket.'},()=>{
      f.lantern={town:i,order:[],flipped:false,shadows:[]}
      c.log(t.entry+'\n\n'+t.near+' outside, '+t.far+' inside. “I turn the handle on the street. My father winds it backwards in the house.”')
    })
  }
  add('inventory','Check the glass case',{hours:0,hint:'See every town and the two screens.'},()=>{
    c.log(tales.map((t,i)=>c.place(places[i]).name+' · '+(f.lit&slot(i,0)?'✓ ':'')+t.near+' / '+(f.lit&slot(i,1)?'✓ ':'')+t.far+(f.clean&(1<<i)?' ★':'')).join('\n\n'))
  })
  if(f.lit)add('screens','Stage a lantern play',{hours:0,hint:'Choose a lit poem for your ordinary six-line show.'},()=>{f.menu='glassShelf';c.log('Orris shuts the curtains. The first pair of shadows step forward.')})
}

const colors=[1,0,2,2,0,1]
const hues=['wit','grief','fire']
const tags=player.flatMap((_,i)=>player.slice(i+1).map((_,k)=>[colors[i],colors[i+k+1]]))
export function casting(c,add){
  pairs.forEach((p,i)=>{
    if(!(photos(c)&1<<i))return
    add('guest'+i,p,{group:i<5?'By the rail':i<10?'By the bath':'By the bar',hours:0,hint:tags[i].map(n=>hues[n]).join(' → ')+'. '+(double(c,i)?'Both together also available.':'Two cues in either order.')},()=>{
      c.f.showcase=i;c.f.menu='desk';c.log('Dobbin sets the photograph in the slot in the lamp. The two of them have been waiting for their cue.')
    })
  })
  if(c.f.showcase>=0)add('nobody','Put the picture away',{hours:0},()=>{c.f.showcase=-1;c.f.menu='desk';c.log('They wave as you put them away.')})
}
const double=(c,i)=>Boolean(c.state.flags.playhouse?.double&(1<<i))
export function guestCue(c,add,g){
  const i=c.f.showcase
  if(!(i>=0)||g.picture||!g.play||g.beat>=5&& !double(c,i))return
  const [a,b]=tags[i]
  const put=(id,order,first,second)=>add('guest'+id,order,{group:pairs[i],hours:0,
    hint:'Add '+first.map(n=>hues[n]).join(' and ')+' now'+(second.length?', '+hues[second[0]]+' next line':'')+'. Once per show.'},()=>{
    g.picture=true;g.overture=first;g.coda=second
    c.log('A rectangle of light falls across the boards. '+pairs[i]+' step out of it arm in arm.')
  })
  if(g.beat<5){
    put('near','Bring on '+hues[a]+' first',[a],[b])
    if(a!==b)put('far','Bring on '+hues[b]+' first',[b],[a])
  }
  if(double(c,i))put('both','Project the double exposure',[a,b],[])
}
export const stageGear={
  stageLantern:{name:'Double lantern',slot:'offhand',tags:'glass light tool',traits:{sight:2,focus:1},value:10,desc:'Throws a visible shadow on either side of a wall.'},
  stageGlass:{name:'Whole company portrait',slot:'back',tags:'art glass',traits:{voice:2,heart:1,speech:2},value:21,desc:'The man from behind the lens has got as far as the right hand side.'}
}
export const trail=n=>{
  const raw=sets[n]
  let flip=false
  const ids=['lampset']
  for(let j=0;j<6;j++){
    const i=raw.findIndex(k=>k%6===j)
    if((raw[i]>=6)!==flip){ids.push('turn');flip=!flip}
    ids.push('pane'+i)
  }
  return [...ids,'project','putaway'].map(k=>'stage:'+k)
}
