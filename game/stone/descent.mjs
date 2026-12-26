// Bell House working model. The save keeps a frozen brief and short tape of
// instructions. Replaying that tape is also how the table undoes a move.
import {ground,raw} from './ground.mjs'

export const letter=i=>'ABCDEF'[i%6]+(Math.floor(i/6)+1)
export const mouths=[0,5]
export const near=i=>[i-6,...(i%6?[i-1]:[]),...(i%6===5?[]:[i+1]),i+6].filter(n=>n>=0&&n<24)
export const team=['West','East']
export const officers={
  lad:['Laddie','Eight links of rope on each drum instead of six.'],
  mira:['Mira','Pick work. Every new cut costs one less air.'],
  silk:['Silk','Double slings. Carry two passengers on each line.'],
  aunt:['Aunt Laurel','An extra cylinder for five more air.'],
  drew:['Drew','Two more charges for the fan.'],
  wisp:['Wisp','Ignore smoke along the cable while reeling home.']
}
export const incidents={
  shed:{
    title:'The pit ponies',limit:22,grid:['.R..R.','...!..','.PBRP.','BBBBBB'],
    desc:'Two ponies wait in their boxes. Bring them up by separate lines. Take West down to A3, then across to B3 and reel. Try the same from the other side.',
    end:'The ponies are carved out of two old bobbins. You discover that the second has a white star painted on its head. The examiner tells you the name of the man who put it there. Tupp, the last pony boy. He’s chairman of the board now.'
  },
  kiln:{
    title:'The lamp house',limit:19,grid:['.#..#.','.R#R..','P#.#P.','..!!RP'],
    desc:'Three lamplighters shut in after an oil spill. Pick work and a double sling may save you a second journey.',
    end:'Tupp has you lift the hood of the model. “Have a look at the floor.” Three little marks under the lamp rack. The lengths of a man and two girls. “We didn’t have a sling that year.”'
  },
  sluice:{
    title:'The foot valve',limit:24,grid:['.#..#.','.x##.P','##!#.#','P.D..#'],
    desc:'A borrowed breath keeps the valve open. Station one line on x and pass the other through D. The valve stays open once crossed.',
    end:'The valve has a wooden handle worn smooth with use. In real life the handle broke off in a boy’s hand. It took three days to get the water below the level of his nose. His first words were a complaint about the length of the shifts.'
  },
  steps:{
    title:'The hollow step',limit:26,grid:['.R##R.','..##..','P.##P.','.xDL!.'],
    desc:'The hospital’s demonstration. Two orderlies, and an optional locked dispatch box marked L. Try getting the box up as well. It contains the drawings the builders worked to.',
    end:'“Mind the step,” says Nett. She has said it so often it comes out like a greeting. “When they put that one in, they took out a whole staircase. You could get down to the lower ground in your slippers before.”'
  },
  lower:{
    title:'Eleven knocks',limit:29,grid:['.B##..','..#x.P','P.#.##','!.DRLP'],
    desc:'The actual rescue drill. A pocket on each side and a third behind the gate. Nett wants a fair copy of the tally kept in the locked box.',
    end:'When Tupp rings the all clear, each of the eleven families rings back. The room is too small for eleven bells. Your teeth hurt. All the way home you go on hearing them.'
  }
}

// Sections from the field book yield both a rescue layout and a rubbing
// usable as a six-by-four seam at the Cutaway. Only public letters cross over.
export function rubbing(site){
  const b=ground[site]
  return Array.from({length:4},(_,y)=>Array.from({length:6},(_,x)=>{
    const slot=(4+Math.floor(x*2/3)-b.dip*y)%4
    const rock=raw[b.ids[slot+(y===3?4:0)]]
    return rock.hard>=6?'B':rock.hard>=4?'R':'C'
  }).join(''))
}
const rules={
  flood:['fen quay coast jade rim under','Water rises after pulses 3 and 7. New smoke fills open galleries on the bottom row, then the lower two rows. A fan on the exact pulse holds it back.',4],
  brake:['fell pass high sky steppe','The West winch has lost its brake. Walk that line home or hand its load across. East can still reel.',4],
  powder:['brass red sun glass frost','The chest contains powder. Never sling it with a passenger, even with Silk. Make an extra trip or divide the loads.',9],
  wind:['vine woods orchard bone ink','A through draught drives smoke two squares every pulse. Keep the fan handy.',4],
  chapel:['ruin still free court spire clock veil','The cage hatch is too small for a chest. Walk to a pit head with it. Passengers may still reel home.',5],
}
export function caseAt(id){
  if(incidents[id])return incidents[id]
  const site=id.slice(1),b=ground[site],paper=rubbing(site)
  const bits=paper.join('').replaceAll('C','.').split('')
  const [a,d,e,g]=b.ids.map(k=>raw[k].hard)
  for(const i of mouths)bits[i]='.'
  bits[7+a%4]='!'
  bits[12+d%2]='P'
  bits[16+e%2]='P'
  bits[19+g%4]='L'
  const rule=Object.keys(rules).find(k=>rules[k][0].split(' ').includes(site))||''
  const text=rule?rules[rule][1]:'Take the district’s two volunteers out of the cut. Recover the survey chest L in the same run to send a rubbing to Houndfell.'
  return {title:b.name,grid:bits.join('').match(/.{6}/g),limit:24+b.wet+(rules[rule]?.[2]||0),rule,desc:text,end:b.landlord+' sign the test sheet. A copy goes to every shift captain.'}
}
const owns=(r,key)=>r.spec.crew.includes(key)
const free=(r,i)=>r.safe.includes(i)||mouths.includes(i)
export const carry=r=>owns(r,'silk')?2:1
export const reach=r=>owns(r,'lad')?8:6
export const pos=(r,t)=>r.ropes[t].at(-1)
const total=r=>r.spec.board.split('P').length-1
export const success=r=>r.left>=0&&r.home===total(r)&&r.ropes.every(p=>p.length===1)
export const patients=r=>total(r)
const tile=(r,i)=>r.grid[i]
const smoky=(r,i)=>r.gas.includes(i)
const solid=(r,i)=>['#','P','L','D','R','B'].includes(tile(r,i))
function wave(r){
  const next=new Set(r.gas)
  for(const i of r.gas)for(const j of near(i))if(!solid(r,j)&&!free(r,j))next.add(j)
  r.gas=[...next]
}
const tools=(r,k)=>r.spec[k]||0
export function setup(spec){
  const plus=k=>spec.crew.includes(k)?1:0
  return {
    spec,grid:[...spec.board],ropes:[[0],[5]],bags:['',''],home:0,book:false,
    gas:[...spec.board].flatMap((x,i)=>x==='!'?[i]:[]),safe:[],puff:1+plus('drew')*2,
    left:spec.air+5*plus('aunt'),fold:spec.rooms.length?(spec.match?2:1):0,time:0
  }
}
function unload(r,t){
  r.home+=r.bags[t].split('P').length-1
  if(r.bags[t].includes('L'))r.book=true
  r.bags[t]=''
}
export function nameOf(r,i){
  if(mouths.includes(i))return 'pit head'
  if(r.safe.includes(i)&&tile(r,i)==='.')return 'air room'
  if(smoky(r,i))return tile(r,i)==='!'?'hot vent':'smoke'
  return ({P:'stranded',L:'chest',B:'hard rock',R:'soft rock',x:'valve handle',D:'gate','.':'gallery','#':'iron wall'})[tile(r,i)]
}
export function board(r){
  const values=r.grid.map((x,i)=>smoky(r,i)&&x!=='!'?'~':r.safe.includes(i)&&x==='.'?'o':x)
  for(const t of [0,1])values[pos(r,t)]=pos(r,0)===pos(r,1)?'@':team[t][0]
  return values.join('').match(/.{6}/g).join(' / ')
}
function walkReason(r,t,i){
  const what=tile(r,i)
  if(what==='#')return 'Iron wall'
  if(what==='D'&&tile(r,pos(r,1-t))!=='x')return 'Other crew must hold x.'
  if(r.spec.rule==='powder'&&((what==='L'&&r.bags[t])||(what==='P'&&r.bags[t].includes('L'))))return 'Powder needs its own sling.'
  if(['L','P'].includes(what)&&r.bags[t].length>=carry(r))return 'Full sling'
  if(!r.ropes[t].includes(i)&&r.ropes[t].length>reach(r))return 'Out of cable'
  return ''
}
// A pulse costs one air regardless of which crew acts. Newly cut rock costs
// extra air, but the smoke still travels one gallery per pulse.
export function moves(r,t){
  const a=pos(r,t),b=pos(r,1-t),other=1-t,out=[]
  for(const i of near(a)){
    if(tile(r,i)==='#')continue
    out.push(['m',i,'To '+letter(i)+' · '+nameOf(r,i),walkReason(r,t,i)])
  }
  if(!mouths.includes(a))out.push(['w',0,'Reel '+team[t]+' home',
    r.spec.rule==='brake'&&t===0?'Walk West home.':r.spec.rule==='chapel'&&r.bags[t].includes('L')?'Walk the chest home.':''])
  if((near(a).includes(b)||a===b)&&r.bags[t]&&r.bags[other].length<carry(r)){
    for(const k of new Set(r.bags[t]))out.push(['h',k,'Hand '+(k==='P'?'passenger':'chest')+' to '+team[other],
      r.spec.rule==='powder'&&r.bags[other]&&(k==='L'||r.bags[other].includes('L'))?'Keep the powder apart.':''])
  }
  if(r.puff)out.push(['p',0,'Reverse the fan · '+r.puff+' left',''])
  if(r.fold&&!r.safe.includes(a)){
    const rect=r.spec.rooms.find(([x,y,w,h])=>a%6>=x&&a%6<x+w&&Math.floor(a/6)>=y&&Math.floor(a/6)<y+h)
    if(rect&&rect[2]*rect[3]<=6)out.push(['f',0,'Unfold '+rect[2]+' × '+rect[3]+' air room',''])
  }
  return out
}
export function pulse(r,[t,move,i]){
  const path=r.ropes[t]
  let fee=1
  if(move==='m'){
    const x=tile(r,i),k=path.indexOf(i)
    if(k!==-1)path.length=k+1
    else path.push(i)
    if(x==='B'||x==='R')fee+=Math.max(0,(x==='B'?2:1)-Number(owns(r,'mira'))-tools(r,'bit'))
    if(x==='P'||x==='L')r.bags[t]+=x
    if(solid(r,i))r.grid[i]='.'
    if(mouths.includes(i)){r.ropes[t]=[i];unload(r,t)}
  }
  if(move==='h'){
    r.bags[t]=r.bags[t].replace(i,'')
    r.bags[1-t]+=i
    if(mouths.includes(pos(r,1-t)))unload(r,1-t)
  }
  if(move==='w'){
    fee+=Math.floor((path.length-1)/3)
    if(!owns(r,'wisp'))fee+=path.filter(x=>smoky(r,x)).length
    r.ropes[t]=[path[0]];unload(r,t)
  }
  if(move==='f'){
    const a=pos(r,t)
    const [x,y,w,h]=r.spec.rooms.find(([x,y,w,h])=>a%6>=x&&a%6<x+w&&Math.floor(a/6)>=y&&Math.floor(a/6)<y+h)
    for(let dx=x;dx<x+w;dx++)for(let dy=y;dy<y+h;dy++){
      const k=dx+6*dy
      if(['B','R','!'].includes(tile(r,k)))r.grid[k]='.'
      r.safe.push(k)
    }
    r.gas=r.gas.filter(k=>!r.safe.includes(k))
    r.fold--
  }
  if(move==='p'){
    r.puff--
    r.gas=r.gas.filter(k=>r.grid[k]==='!')
  }else {
    wave(r)
    if(r.spec.rule==='wind')wave(r)
    if(r.spec.rule==='flood'&&(r.time===2||r.time===6)){
      for(let k=r.time===2?18:12;k<24;k++)if(!solid(r,k)&&!free(r,k)&&!smoky(r,k))r.gas.push(k)
    }
  }
  for(const j of [0,1])if(smoky(r,pos(r,j)))fee++
  r.left-=fee
  r.time++
  return r
}
export const readRun=b=>b.tape.reduce(pulse,setup(b.run))
