// The same six signs as the Marriage Still, with a different boiling order.
// Grains are actual conserved counts except when explicitly vented, drawn or
// shifted by the rod. Never infer another module's private fields or issuer.
import {signs,next,saltId} from '../brew/signs.mjs'
import {assay,grade,raw,hand,stock} from '../brew/matter.mjs'
export const ess=i=>'form'+signs[i]
export const instrument=i=>'formKit'+signs[i]
export const elixirs=['Heartwood','Sweet corrosion','Lucent sweat','Sky curd','Surviving silver','Deep enamel']
const tools=[
  ['Lap garden','offhand','A shallow box of flowering liverwort. Rest a burned hand in it.','wood medicine plant',{wild:2,heart:1,vigor:3}],
  ['Cutler’s mouth','hand','A fitted mouth with a double row of teeth. Grip it from inside like a mitten.','blade knife metal',{blade:2,might:2,haul:1}],
  ['Mason’s hood','head','With the visor down, only the hot things in the world are visible.','tool glass cloth',{fire:3,craft:1,warmth:3}],
  ['Pinion shoes','feet','Underneath each heel a fold of skin opens and closes.','leather feather',{speed:3,stealth:1,sail:2}],
  ['Crystal periscope','tool','The eye on the other end sleeps with its lid open.','tool crystal glass',{lore:1,assay:3,sight:3,focus:1}],
  ['Chiming stays','body','The little tiles give against the ribs, then sing as they spring back.','armor stone ceramic',{guard:2,haul:3,vigor:6}]
]
export const chemicals={
  formLife:{name:'Lying blood',tags:'magic extract reagent',value:18,desc:'Pulses even after the body around it is gone. In the wash house it supports a second organ.'},
  formCharge:{name:'Varnish of absence',tags:'resin oil magic',value:7,desc:'A dry surface that can be persuaded to take the shape of a face. Use in the wash house or feed it to a reflection.'},
  formMourner:{name:'Mourner’s face',slot:'head',traits:{heart:1,stealth:1,speech:2},tags:'glass magic silk',desc:'The face of someone the dead once met in passing. A fine conversational piece. Does not pause the Changed body.'},
  formWire:{name:'Heel wire',tags:'metal alloy wire silver',value:8,desc:'A wire with opposable ends. Bind new organs or make equipment in the steam vault.'},
  formCoal:{name:'Sun coal',tags:'coal fuel black magic',value:5,desc:'Smoulders through the rain. The Changed usurp the work of fire with this.'},
  formMilk:{name:'Walking milk',tags:'medicine food magic',value:6,desc:'The clear sap of a tree on the move. Swallow in the wash house to recover fully.'},
  formScale:{name:'Cloud isinglass',tags:'glass shell crystal blue cloud',value:6,desc:'Break a pane to get a mouthful of cold water. The steam vault makes a good condenser out of it.'},
  formVeil:{name:'The day face',tags:'quest',slot:'head',traits:{speech:1,guile:1},desc:'A familiar human face. Wear to suspend your new body’s gifts and burdens. Removes neither your identity nor your progress.'}
}
for(let i=0;i<6;i++){
  chemicals[ess(i)]={name:elixirs[i],tags:'magic extract reagent '+['sap wood','poison red','oil fuel','feather blue','crystal silver','rock ceramic'][i],value:10,desc:'Condensed '+signs[i]+'. A whole new body in the wash house, or a material for an instrument.'}
  const [name,slot,desc,tags,traits]=tools[i]
  chemicals[instrument(i)]={name,slot,desc,tags,traits,value:25}
}
export const has=(c,id,any)=>any.split(' ').some(k=>c.item(id).tags.includes(k))
// Reusable compact material picker. No effect consumes equipment worn now.
// "where" stores only the category, not a stale list of ids or costs.
export const close=f=>{f.where='';f.page=0;f.sort=-1}
export function begin(f,name){close(f);f.where=name}
export function choose(c,add,ids,prefix,group,params,doit,filter=true){
  const f=c.f
  const all=ids.filter(k=>!c.wears(k)&&c.has(k))
  if(filter&&all.length>8)for(const [i,s]of signs.entries()){
    const n=all.filter(k=>assay(c,k)[0]===i).length
    if(n)add('show'+i,(f.sort===i?'All · ':s+' · ')+(f.sort===i?all.length:n),{group:'Sort by skin',hours:0},()=>{
      f.sort=f.sort===i?-1:i;f.page=0;c.log(f.sort<0?'Everything back on the rack.':'Only the samples marked '+s+'.')
    })
  }
  const pool=all.length>8&&filter&&f.sort!==-1&&all.some(k=>assay(c,k)[0]===f.sort)?all.filter(k=>assay(c,k)[0]===f.sort):all
  const len=Math.ceil(pool.length/7)||1,p=f.page%len
  add('back','Stop choosing',{hours:0,group:'Materials'},()=>{close(f);c.log('You cover the tray.')})
  if(len>1)for(const n of [-1,1])add(n===1?'next':'prev',(n===1?'Next ':'Previous ')+((p+n+len)%len+1)+'/'+len,{hours:0,group:'Materials'},()=>{
    f.page=(p+n+len)%len;c.log('You turn to the next tray.')
  })
  for(const k of pool.slice(7*p,7*p+7)){
    const {label=stock(c,k),...other}=params(k)
    add(prefix+k,label,{group,cost:{[k]:1},...other},()=>{close(f);doit(k)})
  }
  if(!pool.length)add('empty','Nothing suitable',{group,disabled:'Bring a suitable material. Remove equipped items first.'},()=>{})
}
export const freeBag=c=>Object.keys(c.state.bag).filter(id=>{
  const x=c.item(id)
  return c.has(id)&&!c.wears(id)&&!has(c,id,'currency key quest deed relic book')&&x.slot!=='mount'
})
const steam=[3,2,4,1,0,5]
const fibres='cloth fiber silk wool linen canvas textile cotton thread rope feather reed moss felt'
const fire='metal copper stone rock brick tile wood clay iron coal ceramic charcoal fuel'
const jar='shell ore stone ceramic metal crystal glass gem quartz'
const stick='bone horn stick tool metal tooth blade knife wood'
const fittings=[
  ['Firebox',fire,'Boils the charge. A measure of wood works. Grade adds to the capacity.'],
  ['Gauze',fibres,'Keeps solids down. Use a feather, cloth, rope or fibre. Grade adds to the capacity.'],
  ['Receiver',jar,'Catch the rejected cut for free. Ore, a shell, glass or a gem. Grade 2 receivers can pour back one sign.'],
  ['Stirrer',stick,'Change one grain at a time. Use wood, bone, a knife or metal. Grade 2 also turns backwards.']
]
const vessel=()=>[0,0,0,0,0,0]
export const vats=()=>({fittings:[null,null,null,null],mix:vessel(),jar:vessel(),mode:0,made:{},seen:{}})
const count=v=>v.reduce((n,x)=>n+x,0)
const types=v=>steam.filter(i=>v[i])
const dump=v=>types(v).map(i=>v[i]+' '+signs[i]).join(', ')||'empty'
const plus=(a,b)=>a.map((n,i)=>n+b[i])
const quality=(v,n)=>v.fittings[n]?.grade||0
const size=v=>6+quality(v,0)+quality(v,1)
const ready=v=>v.fittings[0]&&v.fittings[1]
const grains=(c,id)=>{
  const xs=vessel(),[s,m]=assay(c,id)
  const salt=signs.findIndex((_,i)=>saltId(i)===id||ess(i)===id)
  if(salt>=0)xs[salt]=4
  else{xs[s]+=2;xs[m]+=grade(c,id)}
  return xs
}
const hot=(v,i)=>v.fittings.some(p=>p?.sign===i)
const rejected=v=>v.fittings[2]?'send the rest to the receiver':'discard the rest'
const marks=(c,id)=>c.item(id).name+' · '+signs[assay(c,id)[1]]+' '+grade(c,id)
function direct(c,v){
  const t=types(v.mix)
  if(t.length===1)return count(v.mix)>=3?'Pure. Draw it now, or add a second sign to make a compound.':'Add more '+signs[t[0]]+' to reach three grains.'
  if(t.length===2&&v.mix[t[0]]===v.mix[t[1]])return 'Balanced. Bind a compound, or choose which half to isolate.'
  if(t.length===3&&t.every(i=>t.includes(next(i,2))))return 'A living triangle. Draw lying blood now.'
  return 'Load any free material. Three grains of one sign alone make an essence. Split at a boiling point to isolate signs.'
}
export function vesselScene(c){
  const f=c.f,v=f.vat
  if(f.where.startsWith('part')){
    const i=Number(f.where.slice(4)),p=v.fittings[i]
    return fittings[i][0]+' · '+fittings[i][2]+(p?' Current · '+c.item(p.id).name+'. Installing a replacement destroys the old fitting.':'')+' Matching the marrow of any fitting saves time when drawing that essence.'
  }
  if(f.where==='forge')return 'Each instrument needs one essence and an alloy binding. Make heel wire from equal measures of opposing signs or work a bar of iron. Craft + Focus + Assay 6 saves the binding.'
  const fit=fittings.map(([k],i)=>k+' · '+(v.fittings[i]?marks(c,v.fittings[i].id):i<2?'required':'optional')).join(' | ')
  return fit+'\n\n'+(ready(v)?
    'Boiler '+count(v.mix)+'/'+size(v)+' · '+dump(v.mix)+(v.fittings[2]?' | Receiver · '+dump(v.jar):'')+'\n\nFirst to last to boil · '+steam.map(i=>signs[i]).join(', ')+'. '+direct(c,v):
    'Install a firebox and gauze. Ask the fitter about the work. In a pinch wood and gander down will do.')
}
const manual=[
  ['Read the charge sheet','A pot of hot sand under a wet towel, a pot of water under a wet towel. Lift both. Which is heavier? Try lifting a cup of wet sky. The things the author asks you to collect come in grains. Some of them go up when it gets warm. Some sit tight until the iron goes red.\n\nA material gives two grains of skin and its grade in grains of marrow. Pure salts from the Marriage Still give four grains of one sign. Fine matter can take up more room. Nothing will boil over if you go away.'],
  ['How to cut','Take two portions of fever knot. Four Root, two Flame. Heat through Flame to send that sign into steam. Choose to keep the heavier signs, and four Root remain. Draw three for heartwood. A receiver saves what you cut away. Without one the other grains are lost.\n\nA fitting’s grade follows its material. A second-grade receiver lets you measure single grains back in. A second-grade rod can turn a grain either way. Craft + Focus + Assay 5 lets a poor rod turn back too.'],
  ['Compound book','Two equal counts of opposite signs make heel wire. Adjacent signs make walking milk, sun coal or isinglass according to the earlier sign on the wheel. Signs two steps apart give varnish of absence. Compounds use one of each per measure.\n\nThree signs every other step make lying blood. Think Root, Flame, Eye or Fang, Wing, Shell. No other sign can be present. Use that blood to take one additional organ in the wash house.']
]
function parts(c,add,v){
  const f=c.f,which=f.where
  if(which.startsWith('part')){
    const n=Number(which.slice(4)),[name,tags]=fittings[n]
    choose(c,add,freeBag(c).filter(k=>has(c,k,tags)),'fit',name,id=>({
      hours:Math.max(1,4-Math.floor(hand(c)/2)),hint:'Use '+marks(c,id)+(c.item(id).slot?' (gear)':'')+'.'+(v.fittings[n]?' Destroy old fitting.':'')
    }),id=>{
      const g=grade(c,id)
      v.fittings[n]={id,sign:assay(c,id)[1],grade:g}
      c.xp('craft',2);c.log(['You tamp the lining in with a stick. The first fire leaves a clear palm print on the outside.','A tight membrane over the mouth of the vessel. As you twist the cord, small wrinkles draw out to the rim.','A neck shaped like the spout of a kettle. A damp ring forms round the lip.','You lay the rod in its fork. You can feel it hunting for something to bite.'][n]+' '+marks(c,id)+'.')
      if(ready(v))c.mark('still','Built a working fractionating still')
      if(v.fittings.every(Boolean))c.mark('full','Fitted all four parts of the steam vault')
    })
    return true
  }
  if(which==='add'){
    choose(c,add,raw(c),'feed','Dissolve in the boiler',id=>{
      const g=grains(c,id)
      return {hours:0,hint:dump(g)+'. Consumes this '+(c.item(id).slot?'piece of equipment.':'ingredient.'),disabled:count(v.mix)+count(g)>size(v)?'Boiler too full.':''}
    },id=>{
      const g=grains(c,id),seen=Object.hasOwn(v.seen,id)
      v.seen[id]=true;v.mix=plus(v.mix,g)
      c.log(c.item(id).name+' falls to grains in the cold water. '+dump(g)+'. The boiler holds '+dump(v.mix)+'.')
      if(!seen&&Object.keys(v.seen).length%3===0)c.xp('lore',2)
    })
    return true
  }
  if(which==='forge'){
    add('back','Return to boiler',{hours:0},()=>{close(f);c.log('The handles go back in the water.')})
    add('bind','Draw heel wire from iron',{hours:2,cost:{iron:1}},()=>{
      c.give('formWire');c.xp('craft');c.log('A wire the colour of good butter curls round the jaws of the vice.')
    })
    for(let i=0;i<6;i++){
      const [name,slot,,,stats]=tools[i]
      const cost={[ess(i)]:1}
      if(hand(c)<6)cost.formWire=1
      add('tool'+i,'Make '+name,{group:'Instruments',cost,hours:hand(c)>=8?1:3,hint:slot+' · '+Object.entries(stats).map(([k,n])=>'+'+n+' '+k).join(', ')},()=>{
        c.give(instrument(i));c.xp('craft',2)
        c.log('The essence takes on weight as you turn the handle. '+tools[i][2])
      })
    }
    return true
  }
  return false
}
function slice(c,add,v){
  const f=c.f,t=types(v.mix)
  if(!t.length)return
  if(f.where==='turn'){
    add('back','Return to boiler',{hours:0},()=>{close(f);c.log('You return the rod to the fork.')})
    for(const d of [1,-1]){
      if(d===-1&&quality(v,3)<2&&hand(c)<5)continue
      for(const i of t){
        const j=next(i,d)
        const free=hand(c)>=7||v.fittings[3].sign===j
        add((d>0?'push':'pull')+i,signs[i]+' → '+signs[j],{group:d>0?'Forward one grain':'Back one grain',cost:free?{}:{brewDross:1},hint:'Rod marrow or Craft + Focus + Assay 7 saves earth.'},()=>{
          v.mix[i]--;v.mix[j]++
          c.log('For an instant the grain is soft enough to impress with the face of the rod. '+dump(v.mix)+'.')
        })
      }
    }
    return
  }
  if(v.fittings[3])add('turn','Use the stirrer',{hours:0,group:'Boiler',hint:'Move one grain to a neighbouring sign for up to one spent earth.'},()=>{f.where='turn';c.log('The stirrer turns in your hand.')})
  if(t.length>1){
    add('cut',v.mode?'Keep vapours instead':'Keep heavy grains instead',{hours:0,group:'Boiler',hint:'Currently keep '+(v.mode?'heavy':'light')+' and '+rejected(v)+'.'},()=>{
      v.mode=1-v.mode;c.log('You turn the lip '+(v.mode?'outward. The heavy grains will stay in the boiler.':'inward. Only the vapours will stay.'))
    })
    for(let i=0;i<t.length-1;i++){
      const split=t[i],remain=v.mix.map((n,k)=>(v.mode?t.indexOf(k)>i:t.indexOf(k)<=i)?n:0),loss=v.mix.map((n,k)=>n-remain[k])
      add('boil'+split,'Heat through '+signs[split],{group:'Keep '+(v.mode?'heavy grains':'vapours'),hint:'Keep '+dump(remain)+'. '+(v.fittings[2]?'Catch ':'Lose ')+dump(loss)+'.',
        disabled:v.fittings[2]&&count(v.jar)+count(loss)>2*size(v)?'Empty the receiver first.':''},()=>{
          v.mix=remain
          if(v.fittings[2])v.jar=plus(v.jar,loss)
          c.xp('craft')
          c.log('The grains lift in order. '+dump(remain)+' in the boiler. '+dump(loss)+(v.fittings[2]?' run down the neck into the receiver.':' blow away through the hole in the roof.'))
        })
    }
  }
}
const alone=i=>['The yellow cylinder has the same number of rings as your years.','A little will eat a hole in hardwood.','You can see it through the sides of the iron cup.','It wants to be up in the air again.','Even in the dark it shows a line of sky.','You can see water working away at the inside of the stone.'][i]
function take(c,add,v){
  const t=types(v.mix),i=t[0]
  if(t.length===1){
    add('bottle','Draw '+elixirs[i],{group:'Boiler',hours:hot(v,i)?1:2,hint:'Use three pure '+signs[i]+'. Give a new body or make an instrument.',disabled:v.mix[i]<3?'Needs three grains.':''},()=>{
      v.mix[i]-=3;v.made[i]=true;c.give(ess(i));c.xp('lore',2)
      c.log('You have distilled '+elixirs[i]+'. '+alone(i)+' Go to the wash house to consider living as '+signs[i]+'.')
      if(Object.keys(v.made).length===6)c.mark('set','Distilled all six bodily essences')
    })
  }
  let k
  if(t.length===2&&v.mix[i]===v.mix[t[1]]){
    const d=next(t[1],-i)
    k=d===3?'formWire':d===2||d===4?'formCharge':['formMilk','formMilk','formCoal','formScale','formScale','formCoal'][d===1?i:t[1]]
  }
  if(t.length===3&&t.every(x=>t.includes(next(x,2))))k='formLife'
  if(k)add('combine','Bind '+c.item(k).name,{group:'Boiler',hint:'One grain of each sign. '+c.item(k).desc},()=>{
    for(const x of t)v.mix[x]--
    c.give(k);c.xp('lore');c.log('One grain of each slips past its neighbours into the loop of the ladle. You bring up '+c.item(k).name+'. '+c.item(k).desc)
    if(k==='formLife')c.mark('blood','Kept three incompatible humours alive')
  })
  if(t.length)add('empty','Drain the boiler',{group:'Boiler',hint:'Lose this charge. Receive one spent earth.'},()=>{
    v.mix=vessel();c.give('brewDross');c.log('You wring out the washings through a cloth. A single pea of spent earth.')
  })
  if(count(v.jar)){
    add('exchange','Exchange both vessels',{hours:0,group:'Receiver',disabled:count(v.jar)>size(v)?'Receiver contents exceed boiler capacity. Pour by sign.':''},()=>{
      ;[v.jar,v.mix]=[v.mix,v.jar];c.log('The neck turns on a pair of leather seals. Boiler · '+dump(v.mix)+'.')
    })
    for(const j of types(v.jar)){
      const n=quality(v,2)>=2?1:Math.max(0,Math.min(size(v)-count(v.mix),v.jar[j]))
      add('pour'+j,'Return '+n+' '+signs[j],{group:'Receiver',hours:0,disabled:count(v.mix)>=size(v)?'Boiler full.':''},()=>{
        v.jar[j]-=n;v.mix[j]+=n;c.log('You tap the glass with a fingernail. '+dump(v.mix)+' in the boiler.')
      })
    }
  }
}
export function lab(c,add){
  const f=c.f,v=f.vat
  if(parts(c,add,v))return
  if(f.where==='turn')return slice(c,add,v)
  for(const [i,[name,,hint]]of fittings.entries())add('part'+i,(v.fittings[i]?'Replace ':'Install ')+name.toLowerCase(),{group:'Fittings',hours:0,hint},()=>{
    begin(f,'part'+i);f.started=true;c.log(name+'. '+hint)
  })
  for(const [i,[title,text]]of manual.entries())add('law'+i,title,{group:'Steam manual',hours:0},()=>{c.log(text)})
  if(!ready(v))return
  add('add','Dissolve a material',{group:'Boiler',hours:0,hint:'Immediate use. Skin gives two grains and marrow one to three. A pure salt gives four grains of one sign.'},()=>{
    begin(f,'add');c.log('You lay out the charges on sand. Dry ingredients go in one at a time.')
  })
  add('forge','Work an instrument',{group:'Fittings',hours:0},()=>{begin(f,'forge');c.log('Six iron moulds hang beside the lathe.')})
  slice(c,add,v);take(c,add,v)
}
