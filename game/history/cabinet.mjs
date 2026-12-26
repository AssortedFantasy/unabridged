import {cut,town,banks,layers,compass} from './layers.mjs'
import {cabinet,report,request,match,routes,read,fibres} from './seams.mjs'
import {things,pair} from './things.mjs'

export const cupboardInit=()=>({
  wharves:[-1,-1,-1,-1],flyTown:false,loan:null, wall:[], mounts:[-1,-1,-1,-1], stall:false, mount:-1, tables:false, cabinetSeen:false,
  soleUse:false, keeper:''
})
export const cupboardItems={
  hsVarnish:{name:'Lye’s varnish',tags:'tool resin',slot:'tool',traits:{focus:2,dig:1},desc:'Brush it on and whole centuries will slip by without leaving a mark. On the Running Wall you can turn any studied bed from a summit.'},
  hsHeel:{name:'The first farmer’s heel',tags:'stone fossil',slot:'charm',traits:{wild:2,heart:1},desc:'A tiny footfall trapped in stone. On the Running Wall, wear to bring Tab home from any lane if he survives all five rains.'},
}
const label=m=>things[Math.floor(m/2)].ends[m%2][1]
const install=m=>things[Math.floor(m/2)].ends[m%2][2]
const count=(f,p)=>f.wall.filter(k=>k%2===p).length
const summary=(f,i)=>things[i].ends.map(([g,n,s],p)=>n+' · '+(f.wall.includes(2*i+p)?'kept':request(g))+' ('+s+')').join('\n')
const directions='Stay in the same trench or move to a neighbour. You can cross to the opposite trench if you saved the destination foundation. Qualities range from 0 to 5. A plain zero must be exact.'
function open(c){
  c.move(cabinet)
  if(!c.f.cabinetSeen){
    c.f.cabinetSeen=true
    c.log('“Pay no attention to the gold,” says the woman. “Gold is a nuisance. You bury it and it stays gold. I want everything that doesn’t stay.”\n\nShe calls herself Lye. The missing toe on her left foot is neatly stopped with straw. She takes a cast of a humble possession and lets you hold it over a hole. Through the bottom you see the following century. “Let go when you’re ready.”')
  }else c.log(c.f.keeper==='road'?'The cabinet smells faintly of ripe grain.':'Lye has put out a little pot of thin black tea.')
}
export function cabinetDoor(c,add){
  const f=c.f
  if((c.at===cut&&f.open>0)||(c.at===town&&f.cabinetSeen&&f.street<0&&!f.locals)){
    add('cabinet','Visit the Cabinet of Use',{hours:0,group:'Travel',hint:'Pass ordinary things from age to age. Bring them back to work or hear what they remember.'},()=>open(c))
  }
}
export function cabinetScene(c){
  const f=c.f,r=f.loan
  if(f.stall)return ['Set one exhibit at each occupied street to supply a service. You can move them later.',...banks.map((n,q)=>n+' · '+(f.roots[q]<0?'bare':layers[f.roots[q]].works[q])+(f.mounts[q]>=0?' · '+label(f.mounts[q])+' ('+install(f.mounts[q])+')':'')),f.mount>=0?'Moving “'+label(f.mount)+'”.':''].filter(Boolean).join('\n')
  if(!r)return [
    'Working objects '+count(f,0)+'/5 · echoes '+count(f,1)+'/5. Each dated layer offers one more loan. Both futures can be kept.',
    'Start with 2 body, 2 likeness, 2 voice. Choose a burial each age up to the present. '+directions,
    f.cabinetSeen&&!f.wall.length?'Try the cart wheel in the winter park.':'',
    f.wall.length&&!f.keeper?'Recover all five echoes to find the road Lye walked in on.':'',
  ].filter(Boolean).join('\n\n')
  const path=r.path.map(q=>compass[q]).join(' → ')
  return [things[r.id].name+' · '+(path||'fresh cast')+'\n'+report(r.v),summary(f,r.id),r.d<0?'At the surface. Keep either matching result or lift the last burial.':layers[r.d].name+' · '+layers[r.d].soil+'. '+directions,
    r.coat>=0?'Fixed for the next burial · '+fibres[r.coat]+'.':'',
    r.d>0&&f.tables?Array.from({length:r.d},(_,k)=>r.d-k-1).map(d=>layers[d].soil+' · '+routes(f,{...r,d}).map(x=>compass[x.q]+' '+x.name+' '+read(x.vector)).join(' / ')).join('\n'):''
  ].filter(Boolean).join('\n\n')
}

function empty(i){
  return {id:i,d:i,q:-1,path:[],v:[2,2,2],coat:-1,bypass:false,past:[],used:false,carried:false}
}
function place(c,add){
  const f=c.f
  add('racks','Leave the stands',{hours:0},()=>{f.stall=false;f.mount=-1;c.log('The velvet ropes fall back in place.')})
  if(f.mount===-1){
    for(const m of f.wall)add('chooseStand'+m,label(m),{group:pair[m%2]+' exhibits',hours:0,hint:install(m)+(f.mounts.includes(m)?' · '+banks[f.mounts.indexOf(m)]:'')},()=>{
      f.mount=m;c.log('You take down the little brass label.')
    })
    return
  }
  const m=f.mount
  for(const [q,name] of banks.entries())if(f.roots[q]>=0&&f.mounts[q]!==m){
    add('stand'+q,'Place on '+name+' street',{hint:'Add '+install(m)+(f.mounts[q]===-1?'':'. Return “'+label(f.mounts[q])+'” to its case')+'.'},()=>{
      f.path=[];f.mounts=f.mounts.map(x=>x===m?-1:x);f.mounts[q]=m;f.mount=-1
      c.log('A little knot of people forms. By morning the exhibit is doing a full day’s work.')
    })
  }
  add('shelve','Return to the cabinet',{hours:0},()=>{
    f.path=[];f.mounts=f.mounts.map(x=>x===m?-1:x);f.mount=-1;c.log('The hinge clicks softly shut.')
  })
}
function finish(c,p){
  const f=c.f,r=f.loan,k=2*r.id+p
  f.wall.push(k);f.loan=null
  c.log(things[r.id].ends[p][3]+(p?'':'\n\n'+things[r.id].work))
  c.xp(p?'lore':'craft',2)
  if(count(f,0)===5&&!c.done('history:hands')){
    c.mark('hands','Returned five lost things to use')
    c.give('hsVarnish')
    c.log((f.keeper==='road'?'A small hand reaches out of the earth and drops a pot of varnish into yours.':'Lye has never seen the workroom so busy. She makes you up a small pot of the stuff she uses to fix the casts.')+' At the Running Wall by the Rib Roads it will let you turn any studied bed from the summit.')
  }
  if(count(f,1)===5&&!c.done('history:echoes')){
    c.mark('echoes','Heard the voices of five lost things')
    c.log('One by one the five voices drop out. There is a sound outside the cabinet like a field of barley moving in the wind. Lye is listening with her hands flat on the sill.')
  }
}
export function playCabinet(c,add){
  const f=c.f,r=f.loan
  add('shut','Up to the Cutting',{hours:0,group:'Travel',hint:'Keep your place in the cabinet.'},()=>{
    c.move(cut);c.log('Tan is pinning up a drawing of your right ear. “Sorry,” he says, and takes it down.')
  })
  if(f.stall)return place(c,add)
  if(!r){
    for(let i=0;i<f.open;i++){
      const t=things[i]
      add('loan'+i,'Borrow · '+t.name,{hours:0,group:'Cast a possession',hint:summary(f,i)},()=>{
        f.loan=empty(i);c.log(t.intro)
      })
    }
    if(f.wall.length&&f.roots.some(x=>x>=0))add('exhibit','Send exhibits to the streets',{hours:0,hint:'Supply extra services to the Unbuilt Town.'},()=>{
      f.stall=true;c.log('You turn the town on its side to make the doorways easier to reach.')
    })
    if(c.done('history:echoes')&&!f.keeper)for(const keep of [true,false]){
      add(keep?'remain':'step',keep?'Give Lye her shop':'Give Lye her road',{hint:keep?'Permanent. She stays. Fix a quality on every burial.':'Permanent. She goes home. Ignore all trench crossings. In either case keep her heel.'},()=>{
        f.keeper=keep?'shop':'road';c.give('hsHeel')
        c.mark('keeper',keep?'Found a home for the first farmer':'Sent the first farmer home')
        c.log('“When I was young,” says Lye, “I raised cattle in a country where it rained a good deal. One day the sky came down. I kept walking. The cattle grew smaller. People started to have names. On the last morning before I came here I met the boy in the park.”\n\n'+(keep?'You lift the little sign off its hook and turn it over. On the other side in tidy black letters are the words LYE AND SONS. She takes the pen from you and crosses out the last two words. “One thing at a time.”':'You walk with her to the edge of the plain. At the first low sound of bells she begins to run. Her left heel comes away in your hand. With her next step she puts down a whole foot. The sun comes out.'))
      })
    }
    return
  }
  if(r.d>=0){
    if(r.d>0)add('charts',f.tables?'Fold the soil tables':'See younger soils',{hours:0},()=>{f.tables=!f.tables;c.log('A thumb mark on the margin. Rather a small thumb.')})
    for(const route of routes(f,{...r,bypass:r.bypass||f.keeper==='road'})){
      const {q,title,gain,open,name,text}=route
      add('soil'+q,banks[q]+' · '+name,{hint:title+' → '+report(gain),disabled:open?'':'Opposite trench. Save the foundation there or take a different route.',group:'Bury for one age'},()=>{
        r.past.push({v:r.v,used:r.used,carried:r.carried})
        r.path.push(q);r.v=gain;r.q=q;r.d--
        r.carried||=r.bypass;r.bypass=false;r.used||=r.coat>=0;r.coat=-1
        c.log(text+' '+report(gain)+'.')
      })
    }
    const option=c.done('fossil:rain')||c.trait('focus')>=2||c.rank('craft')>=3||f.keeper==='shop'
    if(option&&(!r.used||f.keeper==='shop'))for(const [i,n] of fibres.entries()){
      add('fix'+i,(r.coat===i?'Release ':'Fix ')+n,{group:'Preservation',hours:0,hint:'Hold this value through the next burial. '+(f.keeper==='shop'?'Repeat each age.':'Once per loan.')},()=>{
        r.coat=r.coat===i?-1:i;c.log(r.coat<0?'The varnish peels off.':'A bead of clear resin hangs from the brush.')
      })
    }
    if(!r.carried&&f.keeper!=='road'&&r.q!==-1&&c.done('fossil:cast0'))add('over',r.bypass?'Dismiss the herd':'Call a bell cow',{hours:0,group:'Preservation',hint:'Cross opposite trenches once per loan.'},()=>{
      r.bypass=!r.bypass;c.log('An answering note like the bass pipe of an organ.')
    })
  }else for(const [p,[g,name]] of things[r.id].ends.entries()){
    if(!f.wall.includes(r.id*2+p))add('collect'+p,name,{hint:request(g),disabled:match(r.v,g)?'':'Different qualities needed.'},()=>finish(c,p))
  }
  if(r.past.length)add('undo','Lift the last burial',{hours:0,group:'Loan'},()=>{
    const old=r.past.pop();r.path.pop();r.d++;r.q=r.path.at(-1)??-1
    Object.assign(r,old,{coat:-1,bypass:false});c.log('The earth opens like the halves of a walnut.')
  })
  add('giveBack','Return the unmounted cast',{hours:0,group:'Loan',hint:'End this loan. Make another at any time.'},()=>{
    f.loan=null;c.log('You roll the clay back into a ball.')
  })
}
