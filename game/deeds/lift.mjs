// The night lift. All jobs originate at the desk. Nothing ages in transit.
// deeds:porters opens the other stair on Houndfell, deeds:child the last door.
import {moves,rotate,silhouette,slide,access,diagram} from './loads.mjs'
import {adj,current,free,label,nav,reputation,tile,owned} from './base.mjs'
import {reachable,clearLines} from './routes.mjs'
import {cannotBuild} from './market.mjs'

export const liftInit=()=>({
  van:null,stories:[],wing:null,perfect:[],cabinet:[]
})
export const liftItems={
  deedsCastor:{name:'Folding castor',desc:'A brass wheel with a little hinge. The brass is warm to the touch.',tags:'tool metal brass',slot:'tool',traits:{haul:3,speed:1}},
  deedsWing:{name:'Salvaged sash',desc:'Two panels of coloured glass with the old weights still in the jamb. On the other side of it, breakfast.',tags:'glass furnishing art luxury',value:14},
  deedsSkid:{name:'House skate',desc:'A long bronze blade. At the Crooked End it fits under a room and lets you turn the hill.',tags:'metal tool bronze',slot:'tool',traits:{craft:1,haul:2}}
}
const vanStart=(id,width)=>({id,width,loads:[],sent:[],choose:-1,angle:0,trips:0,mixed:false,road:false,fold:-1})
const loadInfo=v=>moves[v.id]
const left=(v,i)=>!v.sent.includes(i)&&!v.loads.some(q=>q.id===i)
const letter=x=>'ABCDE'[x]
const roadName=(c,v,i)=>c.place(loadInfo(v)[1+Number(loadInfo(v)[4][i][1])]).name
const has=(c,k)=>c.f.cabinet.includes(k)
const wide=c=>has(c,'wide')||c.done('hearth:hall')||c.done('hearth:below')
const liftOut=c=>has(c,'hoist')||c.done('hearth:fair')
const fold=c=>has(c,'pallet')||c.done('hearth:midge')
const direct=c=>c.done('hearth:tob')||c.trait('speed')>=2
const tag=(c,v,i)=>(i+1)+' '+loadInfo(v)[4][i][0]+' → '+roadName(c,v,i)
const shape=(v,i)=>i===v.fold?'P':loadInfo(v)[4][i][2]
const ready=v=>v.sent.length===loadInfo(v)[4].length
const improvements=[
 ['wide','Wider axle',12,'Five lanes on future jobs. Hall can make this after his walking song.',wide],
 ['hoist','Roof crane',10,'Lift any blocked cargo without disturbing the load. Fair can help after the benefit.',liftOut],
 ['pallet','Hinged crate',8,'Once per load, fold an object down to one square. The dog court’s tinsmith can help.',fold]
]
export function liftNote(c){
  const v=c.f.van
  if(!v)return ''
  if(!v.road)return ' The night lift awaits you at the County Land Office.'
  return ' Night lift · '+[...new Set(v.loads.map(q=>roadName(c,v,q.id)))].join(' and ')+'.'
}
function bill(c,v){
  const [title,,,intro,items]=loadInfo(v)
  if(ready(v))return title+' · '+v.trips+' trips.\n\n'+loadInfo(v)[6]
  return title+'\n'+intro+'\n\n'+diagram(v.loads,v.width)+'\n'+
    items.map((q,i)=>tag(c,v,i)+' · '+(v.sent.includes(i)?'delivered':left(v,i)?silhouette(rotate(shape(v,i),0)):'aboard')).join('\n')+
    '\n\n'+(v.road?'On the road. Unload at the named stops, starting from the rear. If blocked, deliver elsewhere first or restack.':
      v.choose<0?'Pack from the rear. Pick a piece, turn it and choose a lane. It slides towards the front. You can send part of a load.':
      'Loading '+tag(c,v,v.choose)+' · '+silhouette(rotate(shape(v,v.choose),v.angle))+'. Slashes separate rows, front first.')
}
export function liftScene(c){
  const f=c.f,v=f.van
  if(f.menu==='wing'){
    const r=f.wing
    return r?'On the jacks · '+label(r)+' · strength '+r.grade+' · wear '+r.wear+'/4 · '+r.things.length+' furnishings. Set it down next to a room at any address you manage.':
      'Move one unoccupied room intact, even to another address. Connections stay behind and are lost. The entrance and any room supporting another must stay. No furniture or wall materials are lost.'
  }
  if(v)return bill(c,v)
  return 'The night lift · '+f.stories.length+'/'+moves.length+' households moved · '+f.perfect.length+' clean runs · '+f.reserve+' estate coin.\n\n“Some families got their furniture back after the mill came down,” says a carter called Bo. “Others got somebody else’s. Those are the hard ones.”\n\nPack a four-row van and take the roads to two stops. Each job pays 8 estate coin plus 5 for a single trip and 3 for keeping the load in order. Two jobs earn the right to move whole rooms.'+
    (f.finished?'\n\n'+['','The family from number five have put their compensation into a wider axle.','The shared kitchen serves the porters hot meals. They work the roof crane.','Bo reads the settlement. “Good. Then there’s money in the account. You can pay for your own jacks.”'][f.finished]:'')
}
function resolve(c,add,v){
  const f=c.f,j=loadInfo(v)
  const cash=8+5*Number(v.trips===1)+3*Number(!v.mixed)
  for(const [label,text,k] of j.slice(7)){
    const boon={
      pin:'Take a House skate. Turn the hill at the Crooked End.',play:'Take a Salvaged sash to furnish a room.',
      letters:'Earn 2 reputation.',boat:'Make 6 extra estate coin.',
      count:'Two lessons at every property.',read:'Two relief and a point of reputation.',
      glass:'Take the Folding castor.',three:'Take three gems.',
      trees:'Two repairs at every property.',embers:'Two goods at every property.',
      door:'A Salvaged sash and a door between houses.',wheels:'An axle, crane and hinged crate, plus a door between houses.'
    }[k]
    add('gift'+k,label,{hint:cash+' estate coin. '+boon},()=>{
      f.reserve+=cash;f.stories.push(k)
      if(v.trips===1&&!v.mixed)f.perfect.push(v.id)
      c.log(text+'\n\nBo pays '+cash+' into the estate account. '+boon)
      if(k==='pin')c.give('deedsSkid')
      if(k==='play'||k==='door')c.give('deedsWing')
      if(k==='letters')reputation(f,2)
      if(k==='boat')f.reserve+=6
      if(k==='count')for(const h of Object.values(f.houses))h.train+=2
      if(k==='read'){f.relief+=2;reputation(f,1)}
      if(k==='glass')c.give('deedsCastor')
      if(k==='three')c.give('gem',3)
      if(k==='trees')for(const h of Object.values(f.houses))h.maint=Math.min(6,h.maint+2)
      if(k==='embers')for(const h of Object.values(f.houses))h.stock=Math.min(12,h.stock+2)
      if(k==='wheels')f.cabinet=['wide','hoist','pallet']
      f.van=null;c.xp('craft',2)
      if(f.stories.length===1){c.mark('porters','Rode with the night lift');c.log('Bo needs someone who can steer a bedroom in the flooded streets. Meet him at Orr Ferry.')}
      if(f.stories.length===2){c.mark('jacks','A house on jacks');c.log('Bo signs you off to move whole rooms. Look in any managed yard.')}
      if(v.id===5)c.mark('child','Found the third child of number five')
      if(f.stories.length===moves.length){c.mark('night','Every house on the night lift');reputation(f,3)}
    })
  }
}
function packing(c,add,v){
  const [,,,,items]=loadInfo(v)
  if(v.choose>=0){
    const id=v.choose,s=shape(v,id),cells=rotate(s,v.angle)
    if(!['P','O'].includes(s))add('turn','Turn a quarter circle',{...free,hint:silhouette(rotate(s,(v.angle+1)%4))},()=>{
      v.angle=(v.angle+1)%4;c.log('A quarter turn to the right.')
    })
    if(fold(c)&&v.fold===-1&&s!=='P')add('compress','Fold this into a single square',{...free,hint:'One object per load. Picking a different piece releases it.'},()=>{
      v.fold=id;v.angle=0;c.log('The whole thing fits inside a single hinged crate.')
    })
    for(let x=0;x<v.width;x++){
      const tiles=slide(v.loads,v.width,cells,x),load={id,tiles}
      add('lane'+x,'Left edge in lane '+letter(x),{...free,group:'Slide forward',disabled:tiles?'':'No room',hint:tiles?diagram([...v.loads,load],v.width):''},()=>{
        v.loads.push(load);v.choose=-1;c.log(tag(c,v,id)+' · loaded.')
      })
    }
    add('put','Pick another piece',free,()=>{if(v.fold===id)v.fold=-1;v.choose=-1;c.log('You ease it back onto the boards.')})
    return
  }
  items.forEach((a,i)=>{
    if(left(v,i))add('load'+i,tag(c,v,i),{...free,group:'Waiting',hint:silhouette(rotate(shape(v,i),0))},()=>{
      v.choose=i;v.angle=0;c.log('Bo gets a shoulder under the '+a[0].toLowerCase()+'.')
    })
  })
  if(v.loads.length){
    add('away','Take the van out',{hours:direct(c)?0:1,hint:'Go to Brackenford Green. Travel to deliver. More than one trip loses 5 coin from the fee.'},()=>{
      v.trips++;v.road=true;c.move('green');nav(c.f,'')
      c.log('The first house leans out to see you off. '+diagram(v.loads,v.width)+'.'+liftNote(c))
    })
    add('undoLoad','Take back '+items[v.loads.at(-1).id][0],free,()=>{
      if(v.loads.pop().id===v.fold)v.fold=-1
      c.log('The last piece comes off again.')
    })
  }
}
export function lift(c,add){
  const f=c.f,v=f.van
  if(v){
    if(ready(v))return resolve(c,add,v)
    if(!v.road)packing(c,add,v)
    else add('returnLoad','Bring the load back inside',{hours:2,hint:'Unpack what remains. Keep completed deliveries. The trip still counts.'},()=>{
      v.loads=[];v.fold=-1;v.road=false;c.log('Bo backs the van into the yard.')
    })
    add('quitLift','Release this job to another crew',{...free,group:'Dispatch',hint:'Lose progress on this job. You can restart it later.'},()=>{
      f.van=null;c.log('Another crew takes over. Bo sets aside a fresh copy of the bill in case you change your mind.')
    })
    return
  }
  moves.forEach(([title,a,b,intro],i)=>{
    if(moves[i].slice(7).some(q=>f.stories.includes(q[2])))return
    const ok=f.stories.length>=3||f.finished||c.done('hearth:below')
    add('job'+i,title+' · '+c.place(a).name+' / '+c.place(b).name,{...free,group:'Removal bills',hint:intro,
      disabled:i===5&&!ok?'Three jobs, settle number five or find the house below the Crooked End':''},()=>{
      f.van=vanStart(i,wide(c)||f.finished===1?5:4);c.log(intro)
    })
  })
  for(const [key,label,price,hint,open] of improvements){
    if(open(c)||key==='wide'&&f.finished===1||key==='hoist'&&f.finished===2)continue
    add('buy'+key,label+' · '+price+' estate coin',{group:'Van fittings',hint,disabled:f.reserve<price?'Need estate coin':''},()=>{
      f.reserve-=price;f.cabinet.push(key);c.log('The next time you take the van out you will have the '+label.toLowerCase()+'.')
    })
  }
}
// Automatic unload is topological; delivering a rear item can expose a
// second one for the same stop. Wrong-stop cargo blocks across column gaps.
export function vanRoad(c,add){
  const v=c.f.van
  if(!v?.road)return
  const j=loadInfo(v),stop=j.slice(1,3).indexOf(c.at)
  if(stop<0)return
  const loads=v.loads.slice(),dest=q=>Number(j[4][q.id][1])===stop
  if(!loads.some(dest))return
  let n
  while((n=loads.findIndex((q,i)=>dest(q)&&access(loads,v.width,i)))!==-1)loads.splice(n,1)
  const blocked=loads.some(dest),crane=liftOut(c)||c.f.finished===2,mess=blocked&&!crane
  if(mess&&loads.length<v.loads.length)add('peel','Unload only the exposed pieces',{hint:'Keep the bonus. Return here after unloading the other stop.'},()=>{
    const unloaded=v.loads.filter(q=>!loads.includes(q))
    v.sent.push(...unloaded.map(q=>q.id));v.loads=loads
    c.log('The carriers bring down '+unloaded.map(q=>j[4][q.id][0]).join(', ')+'. The other pieces are still blocked.')
  })
  const h=mess?4:1
  add('drop',mess?'Restack and unload the van':blocked?'Lift the load through the roof':'Unload the night van',
    {hours:h,hint:v.loads.filter(dest).map(q=>j[4][q.id][0]).join(', ')+'. '+(mess?'Lose 3 coin from the fee. Visit the other stop first to try to avoid this.':'Keep the load in order.')},()=>{
      if(mess)v.mixed=true
      v.sent.push(...v.loads.filter(dest).map(q=>q.id));v.loads=v.loads.filter(q=>!dest(q))
      c.log(j[5][stop])
      if(!v.loads.length){
        v.road=false;v.fold=-1
        c.log('Return to the night lift at the County Land Office to '+(ready(v)?'settle up.':'load the rest.'))
      }else c.log('Still on board · '+v.loads.map(q=>tag(c,v,q.id)).join(', ')+'.')
    })
}
export function liftWing(c,add){
  const f=c.f,h=current(c),r=f.wing
  const quick=c.done('hearth:hall')||owned(c,'deedsSkid')
  if(!r){
    h.plan.forEach((v,i)=>{
      if(!v||i===7||v.lease)return
      add('jack'+i,'Lift '+tile(i)+' · '+label(v),{hours:quick?1:4,disabled:cannotBuild(h)||(!reachable(h,i)?'Would cut off a room':''),
        hint:'Save walls, wear, name and contents. All connections to the room will be lost.'},()=>{
        f.wing=v;h.plan[i]=null;clearLines(h,i)
        c.log('A great fall of dust. You find yourself looking at the sky through a gap the size of a '+label(v).toLowerCase()+'.')
      })
    })
    return
  }
  h.plan.forEach((v,i)=>{
    if(v||!adj(i).some(n=>h.plan[n]))return
    add('land'+i,'Lower '+label(r)+' at '+tile(i),{hours:quick?1:3,disabled:cannotBuild(h)},()=>{
      h.plan[i]=r;f.wing=null;nav(f,'tile',{room:i});c.mark('moved','Carried a room through the county')
      c.log('Slowly the door comes level with the hall. Nothing inside has stirred.')
    })
  })
  add('scrapWing','Dismantle the room on jacks',{hours:2,hint:'Recover furniture. Lose this room and its walls.'},()=>{
    for(const id of r.things)c.give(id)
    f.wing=null;c.log('You stack what you can save on the cart.')
  })
}
