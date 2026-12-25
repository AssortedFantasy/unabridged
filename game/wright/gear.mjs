// One saved machine per physical mounting. Slot items are the attachment
// itself. Static traits are on item definitions, variable ones on bonuses.
// No changes to global item records. Recovering a machine needs its mount.
import {active,open} from './bench.mjs'
import {title,prove,details,badge} from './model.mjs'
const mountings={
  head:['wrCrown','Wright’s browband',10,{sight:1},'Two small padded brackets bear on the bone just above the ears.'],
  body:['wrJacket','Wright’s rib jacket',22,{warmth:1},'A working frame hung from seven broad straps.'],
  hand:['wrWrist','Wright’s gauntlet',12,{might:1},'A loose wrist ring leaves the fingers free to move.'],
  offhand:['wrBuckler','Wright’s arm rest',17,{haul:1},'The working end sits in the crook of your elbow.'],
  feet:['wrSkates','Wright’s overshoes',13,{speed:1},'Paired clogs linked through little eyelets.'],
  charm:['wrBrooch','Wright’s little theatre',6,{luck:1},'Behind a door of clear horn the miniature work turns and turns.'],
  tool:['wrBlock','Wright’s bench block',20,{focus:1},'A heavy, flat base and a folding table the width of your hand.'],
  back:['wrPack','Wright’s shoulder cradle',24,{haul:1},'The load rides high enough for you to turn your head without hitting it.'],
  mount:['wrCart','Wright’s running cart',50,{haul:2},'A fine pair of wheels and the seat of a very old chair.']
}
export const gearItems=Object.fromEntries(Object.entries(mountings).map(([slot,[id,name,,traits,desc]])=>[id,{name,slot,traits,desc:desc+' Check Personal gear at the Open Bench for the fitted mechanism and bonuses.',tags:'fitted'}]))
export const gearInit=()=>({mounted:{},bearing:'',tailor:''})
const text=t=>Object.entries(t).map(([k,n])=>(n>0?'+':'')+n+' '+k).join(', ')
const merge=(dst,src)=>{for(const [k,v] of Object.entries(src))dst[k]=(dst[k]||0)+v;return dst}
const stats=(c,k)=>c.f.mounted[k]
const worn=(c,k)=>c.wears(mountings[k][0])
const occupied=(c,k)=>c.has(mountings[k][0])&&stats(c,k)
const present=c=>Object.keys(c.f.mounted).filter(k=>occupied(c,k))
function traits(m,k){
  const t={}
  const add=(key,n=1)=>{if(n)t[key]=(t[key]||0)+n}
  const strong=Number(m.pull>=10),clear=Number(m.clarity>=9),fast=Number(m.pace>=24),light=Number(m.mass<=8),wet=Number(m.skin>=6)
  switch(k){
    case 'head':add('sight',clear);if(m.sound<=3)add('stealth');if(m.shine||m.shake===0)add('focus');if(m.addon==='star')add('lore');break
    case 'body':add('rain',wet*2);if(m.addon==='shield'||m.mass>=16)add('guard');add('vigor',strong*2);if(m.bed==='arch')add('fire');break
    case 'hand':add('might',strong);add('blade',Number(m.tip.h>=6&&m.pull>=6));add('craft',clear);if(m.turns>=4)add('dig');break
    case 'offhand':add('guard',Number(m.addon==='shield'||m.pull>=11));add('sail',wet);add('dig',strong);add('haul',Number(m.reach>=6));break
    case 'feet':add('speed',fast);add('stealth',Number(m.sound<=3));if(light&&fast)add('wild');add('rain',wet);break
    case 'charm':add('spirit',Number(m.shine||m.drive==='pulse')+clear);if(m.sound<=2)add('guile');if(m.turns>=4)add('heart');break
    case 'tool':add('craft',Number(m.pull>=8||m.shake===0));add('lore',clear);add('dig',strong);if(m.reach>=7)add('sight');break
    case 'back':add('haul',strong);add('warmth',Number(m.addon==='pad'||m.addon==='shield'));add('rain',wet);add('sail',Number(m.drive==='sail'));break
    case 'mount':add('speed',fast+Number(m.forward>=32));add('haul',strong);if(m.mass>=22)add('might');if(m.addon==='keel')add('sail',2);break
  }
  const tools={water:'rain',lift:'haul',forge:'fire',signal:'speech',garden:'wild',shelter:'warmth',road:'speed',study:'focus'}
  if(m.grade>=2)add(tools[m.kind])
  return t
}
export function gearTraits(c){
  const out={},matched={}
  for(const [k,g] of Object.entries(c.f.mounted)){
    if(!worn(c,k))continue
    merge(out,g.traits)
    matched[g.drive]=(matched[g.drive]||0)+1
  }
  const count=Math.max(0,...Object.values(matched))
  if(count>=2)out.focus=(out.focus||0)+1
  if(count>=3)out.vigor=(out.vigor||0)+3
  return out
}
export function gearScene(c){
  const f=c.f,r=active(f),p=present(c),k=f.bearing
  if(f.page==='wearable'&&occupied(c,k)){
    const m=stats(c,k)
    return mountings[k][1]+' · '+title(m.rig)+' · '+(worn(c,k)?'equipped':'in bag')+'. '+text(merge({...mountings[k][3]},m.traits))+'.\n\n'+details(prove(m.rig))
  }
  if(f.page==='mount'&&r)return 'In hand: '+title(r)+' · mass '+prove(r).mass+'. Fitting straps cost no stock. Use Equipment to put on the result. Bonuses reflect both the mounting and the motion.'
  return (p.length?p.map(k=>mountings[k][1]+(worn(c,k)?' ✓ ':' · ')+title(stats(c,k).rig)).join('\n'):'No machines fitted yet.')+'\n\nVariable bonuses worn: '+(text(gearTraits(c))||'none')+'. Added to the base traits in Equipment. Wear two matching drivers for +1 focus and three for another +3 vigor.'
}
export const gearPages=['gear','mount','wearable']
export function gearActions(c,add){
  const f=c.f,r=active(f),s=f.bearing
  function a(id,label,hint,cb,g='Personal gear',options={}){add(id,label,{group:g,hours:0,hint,...options},cb)}
  if(f.page!=='gear')a('gear','Back to personal gear','',()=>open(c,'gear','You lay the equipment out on the mat.'))
  if(f.page==='wearable'&&occupied(c,s)){
    const [id,name]=mountings[s],g=stats(c,s)
    a('detach','Unstrap '+title(g.rig),'Removes '+name+' and returns the machine to your rack.',()=>{
      c.take(id);f.pack.unshift(g.rig);delete f.mounted[s]
      open(c,'gear','The quick-release pins come free. You have the complete machine back in hand.')
    },'Personal gear',{disabled:f.pack.length>=4?'Make space in the travelling rack.':''})
    a('pattern','Trace the fitted machine','Replace the current drawing without disturbing the gear.',()=>{
      f.undo=f.rig;f.rig=structuredClone(g.rig);open(c,'board','You copy the section through the base and the angle of the brackets.')
    })
    return
  }
  if(f.page==='mount'&&r){
    const m=prove(r)
    Object.entries(mountings).forEach(([k,[id,name,limit,base]],i)=>{
      const extra=traits(m,k)
      a('strap'+k,name+' · '+k+' ≤'+limit,text(merge({...base},extra)),()=>{
        f.mounted[k]={rig:f.pack.shift(),traits:extra,drive:m.drive}
        c.give(id);f.bearing=k
        c.mark('outfit','Made a wearable machine')
        open(c,'wearable','You pack the lining around the machine until you can stand and turn with it. Equip '+name+' in Equipment.')
      },i<5?'On the body':'Accessories',{hours:1,disabled:c.has(id)?'Unstrap this mounting first.':m.mass>limit?'Reduce mass by '+(m.mass-limit)+'.':''})
    })
    return
  }
  if(r)a('mount','Fit '+title(r),badge(prove(r)),()=>open(c,'mount','You unroll a strip of leather marked off in hands.'))
  a('guide','Compare the mountings','Trigger values for unusual benefits.',()=>{
    c.log('Pull 10 adds might, digging, carrying or vigor. A hard tip of 6 with pull 6 gives a gauntlet blade skill. Clarity 9 helps the brow, gauntlet, charm and tool. Travel 24 helps feet and carts. Skin 6 keeps the wearer dry. Sound at most 3 helps sneaking. Arm rests block a blow at pull 11. A shield fitting protects the arm or body.\n\nGrade 2 or 3 adds the trade too. For example a road wheel speeds you up and a signal helps speeches. Read each fitting’s total before you cut the straps.')
  })
  present(c).forEach((k,i)=>{
    const g=stats(c,k)
    a('wearable'+k,mountings[k][1]+(worn(c,k)?' · worn':''),text(merge({...mountings[k][3]},g.traits)),()=>{
      f.bearing=k;open(c,'wearable','You check the stitching on the '+k+' fitting.')
    },i<5?'First roll':'Second roll')
  })
}
