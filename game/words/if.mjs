// Two independent conditional clauses recite real successful school spells.
// Each tests once after a matching action. Firing a clause never triggers another
// action, but the lower clause sees the upper one's result. Dormant until taught.
const triggers={
  road:['After walking a road',a=>a.id.startsWith('go:')],
  work:['After day work',a=>a.module==='core'&&a.group==='Day work'],
  rest:['After rest',a=>a.id==='rest'],
  wound:['When wounded',(a,c,old)=>c.hp>0&&c.injury(old)>0],
  lift:['After flying or marching',a=>a.id.startsWith('words:sail')||a.id.startsWith('djinn:march')||a.id==='djinn:launch'],
  spell:['After doing a field task',a=>a.id.startsWith('words:work')]
}
const called={half:'Is',turn:'Ek',trade:'Or',one:'Et',echo:'Et',pour:'Um',choir:'La',unwind:'Ur',pierce:'Pin'}
const inks=c=>c.has('wordsInk')?'wordsInk':'ink'
const slots=['upper','lower']
const chant=(line,phrase)=>phrase(line.p)+' · '+called[line.v]
export function note(f,phrase){
  return slots.map(k=>f[k]&&triggers[f[k].when][0]+' · '+chant(f[k],phrase)+' × '+f[k].uses).filter(Boolean).join('. ')
}
export function automate(c,a,prev,enact,phrase){
  const f=c.f
  if(!f.upper&&!f.lower)return
  for(const k of slots){
    const line=f[k]
    if(!line||!triggers[line.when][1](a,c,prev))continue
    const text=enact(f.bank,line.p,line.v)
    if(!text)continue
    if(!--line.uses)f[k]=null
    c.log('If · '+chant(line,phrase)+'. '+text+'. '+(line.uses?line.uses+' uses left.':'The '+k+' line fades.'))
  }
}
// The optional Qes imprint is indexed by base-seven heat, weight, voice.
// The 343 rows contain three decimal digits each. Read only this quill's
// row, reject an invalid or non-conserving transfer, never execute player text.
function imprint(c,q){
  const table=c.state.flags.djinn?.table
  if(!table||typeof table!=='string'||table.length!==1029)return null
  const n=3*(49*q[0]+7*q[1]+q[2]),row=table.slice(n,n+3)
  if(!/^[0-6]{3}$/.test(row))return null
  const out=[...row].map(Number),sum=x=>x[0]+x[1]+x[2]
  return sum(q)===sum(out)?out:null
}
// Pin is the player's own ending. It reads one value on the source, two
// on the recipient. Standing orders follow a newly sealed program immediately.
export function pierce(c,i,a,b){
  const j=(i+1)%3,x=a.slice(),y=b.slice(),q=[x[i],y[i],y[j]]
  const row=imprint(c,q)
  if(!row||q.join('')===row.join(''))return null
  ;[x[i],y[i],y[j]]=row
  return [x,y]
}
function sparrow(c,add){
  const q=c.f.bank.quill,out=imprint(c,q)
  if(!out)return
  if(!c.f.pierce)add('ending','Teach Sallow the ending Pin',{group:'Conditional desk',hint:'Use your sealed program as a spell on two nouns, in matches and in standing orders.'},()=>{
    c.f.pierce=true;c.mark('pierce','Invented an ending at the School of Cases')
    c.log('Sallow lays the sparrow on its back. “Here, these three little pins. Say Ash from bell to snow. First pin reads the heat of the bell, second the heat of the snow, third goes round one to weight of the snow. Set the bird going. Whatever the pins come to rest on, that’s your new spell.”')
  })
  add('sparrow','Run the sparrow on your quill',{group:'Conditional desk',hint:'Heat / weight / voice · '+q.join('/')+' → '+out.join('/')+'. Seal a new program in Qes.',disabled:out.join('')===q.join('')?'No change with the current lines.':''},()=>{
    c.f.bank.quill=out;c.log('Three little clicks. The lead has settled at '+out.join('/')+'.')
  })
}
export function writing(c,add,phrase,delta){
  const f=c.f
  if(c.at!=='wdSchool')return
  sparrow(c,add)
  if(!f.pit?.wins.includes('gate'))return
  const group='Conditional desk',step=f.desk||''
  const leave=()=>{f.desk='';c.log('You wind the two slips back into the desk.')}
  if(!step){
    add('desk','Compose a conditional',{hours:0,group,hint:'Set your last ordinary spell to cast itself up to six times. Also refill your quill. '+note(f,phrase)},()=>{
      f.desk='choose';c.log('Two little mouths in a piece of oak. The top line speaks first, the lower one after. If a line cannot act it waits, keeping its ink. You can stop it here at school.')
    })
    return
  }
  add('closeDesk','Close the conditional desk',{hours:0,group},leave)
  if(step==='choose'){
    const last=f.last
    for(const k of slots){
      const line=f[k]
      if(line)add('stop'+k,'Erase the '+k+' line',{group,hours:0,hint:triggers[line.when][0]+' · '+chant(line,phrase)+'. '+line.uses+' left.'},()=>{
        f[k]=null;c.log('A wooden mouth purses itself.')
      })
      add('copy'+k,'Copy to the '+k+' line',{group,hours:0,disabled:!last?'Cast a school spell first.':'',hint:last?chant(last,phrase)+'. '+(line?'Replace the existing clause. ':'')+'En copies as Et.':''},()=>{
        f.desk=k;c.log(chant(last,phrase)+'. Choose when it should speak.')
      })
    }
    for(const [i,quality] of ['heat','weight','voice'].entries())if(f.bank.quill[i]<6)add('prime'+i,'Prime quill '+quality,{group:'Inkstone',cost:{wordsInk:1},hint:'Refill to 6.'},()=>{
      f.bank.quill[i]=6;c.log('The quill writes its own name very small in the corner of your page.')
    })
    if(c.state.bag.djinnSand)add('bottle','Grind moon sand into ink',{group:'Inkstone',cost:{djinnSand:1},hint:'Make three bottles of ink of the conditional.'},()=>{
      c.give('wordsInk',3);c.log('The sand will only drip upwards. The class spends a happy hour on its heads.')
    })
  }else{
    const last=f.last
    if(!last)return
    const {p}=last,v=last.v==='echo'?'one':last.v,[i,a,t]=p
    const result=delta(i,f.bank[a],f.bank[t],v)
    const tip=result?'Right now → '+result[0].join('/')+' and '+result[1].join('/')+'.':'Dormant until the quantities change.'
    for(const [when,[title]] of Object.entries(triggers))add('when'+when,title,{group,cost:{[inks(c)]:1},hint:chant(last,phrase)+' × 6. '+tip},()=>{
      f[step]={p:[...p],v,when,uses:6};f.desk=''
      c.log(title+', '+chant(last,phrase)+'. Six successful recitations or until erased at school.')
    })
  }
}
