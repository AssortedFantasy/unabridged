// Wave, membrane, absorption. Interference compares the third trace only.
// Changing equipment changes the available imprint operators in place;
// no article is consumed or silently equipped.
import {range,mod,same,signs,glyph,bright,join,slide,pressure,prior,fill,frame,bits,sums} from './base.mjs'
export const combine=s=>s.a.map((v,i)=>mod(v+s.b[i]))
export const tones=['10101','0010110','000111201']
function wave(s,which=0,strong=1){
  const n=s.a.length
  const av=slide(s.a,1),bv=slide(s.b,-1)
  if(s.grade===2){
    for(let i=0;i<n;i++){
      if(av[i]&&bv[i]){
        const a=av[i]
        av[i]=mod(bv[i]+a);bv[i]=mod(bv[i]-a)
      }
    }
  }
  const m=s.grade===0?0:s.p
  if(which>0)av[m]=mod(av[m]+strong)
  if(which<0)bv[m]=mod(bv[m]+strong)
  s.a=av;s.b=bv;s.p=mod(m+1,n)
  s.time++
}
export const hiss={
  create:grade=>({grade,p:0,a:fill(5+2*grade),b:fill(5+2*grade),time:0}),
  view(s,c){
    const a=combine(s)
    return join([
      '▷  '+signs(s.a)+'\n◁  '+signs(s.b),
      '≈  '+signs(a)+'\n·  '+signs(tones[s.grade]),
      s.grade?'　'+range(a.length).map(i=>i===s.p?'╵':'·').join(''):'',
      pressure(c,'hiss')?'≈  '+a.map((v,i)=>v===Number(tones[s.grade][i])?'◆':'◇').join(''):'',
      ['Two layers. At the crease they occupy the same space.','The place where the layers touch moves. A fresh displacement always comes after the old ones have travelled.','An overlap pinches each advancing front into two different shapes. Even below the level of the surface the pinches continue.'][s.grade]
    ])
  },
  options(s,c,put){
    const push=(k,label,n,power=1)=>put(k,label,()=>{
      wave(s,n,power)
      return label+'　'+signs(s.a)+'＋'+signs(s.b)+'　'+signs(combine(s))
    })
    push('r','▷ ＋',1);push('l','＋ ◁',-1);push('x','· → ·',0)
    if(pressure(c,'hiss')===2){push('r2','▷ ＋＋',1,2);push('l2','＋＋ ◁',-1,2)}
    if(prior(c,'hiss'))put('reflect','⇄',()=>{
      ;[s.a,s.b]=[s.b,s.a];return signs(s.a)+' ⇄ '+signs(s.b)
    })
  },
  solved:s=>combine(s).join('')===tones[s.grade],
  shade:combine
}

// A cut supports cyclic shifts, not individual changes. An active column
// moves the next row with it below the first skin. All twists are reversible.
export const seams=['110112202','0222101201011210','0012121201102220020121110']
function rotate(s,kind,i,dir,quiet=false){
  const n=s.n
  const ix=(a,b)=>kind==='row'?a*n+b:b*n+a
  const send=(j,m)=>{
    const strip=range(n).map(p=>s.arr[ix(j,p)])
    for(let k=0;k<n;k++)s.arr[ix(j,k)]=strip[mod(k-m,n)]
  }
  send(i,dir)
  if(!quiet&&s.grade>0&&kind==='col')send(mod(i+1,n),-dir)
  if(!quiet&&s.grade===2&&kind==='row')send(mod(i-1,n),dir)
}
const sheet=(v,n,extra)=>range(n).map(j=>range(n).map(i=>{
  const m=i+j*n
  return extra&&String(v[m])===String(extra[m])?bright(v[m]):glyph(v[m])
}).join(' ')).join('\n')
export const cut={
  create:grade=>{
    const n=grade+3
    const a=range(n*n).map(k=>mod(Math.floor(k/n)+k%n*2+Number(k===0)))
    return {grade,n,arr:a,how:1}
  },
  view(s,c){
    const near=pressure(c,'cut')
    return join([
      sheet(s.arr,s.n,near?seams[s.grade]:null),
      '↓\n'+sheet(seams[s.grade],s.n),
      s.how>0?'→　↓':'←　↑',
      ['Water comes out of one side dry on the other.','Moving down pulls up the strip next to it. The two edges of the membrane adhere.','Across, two strips move alike. Down, in opposition. The underside is continuous with the top.'][s.grade]
    ])
  },
  options(s,c,put){
    const dir=s.how
    put('turn','→ ⇄ ←',()=>{s.how=-dir;return s.how===1?'→　↓':'←　↑'})
    const field=(k,i)=>range(s.n).map(j=>j===i?k==='row'?dir===1?'→':'←':dir===1?'↓':'↑':'·').join(' ')
    for(const key of ['row','col'])for(let i=0;i<s.n;i++){
      const label=field(key,i)
      put(key+i,label,()=>{
        rotate(s,key,i,dir)
        return label+'　'+signs(s.arr)
      },key==='row'?'⇄':'⇅')
    }
    if(pressure(c,'cut')===2)put('rotate','⊞　↻',()=>{
      const n=s.n
      s.arr=range(n*n).map(k=>s.arr[(n-1-k%n)*n+Math.floor(k/n)])
      return signs(s.arr)
    })
    if(prior(c,'cut')&&s.grade)put('tear','│　↓　│',()=>{
      rotate(s,'col',Math.floor(s.n/2),dir,true);return signs(s.arr)
    })
  },
  solved:s=>s.arr.join('')===seams[s.grade],
  shade:s=>s.arr.slice(0,s.n+1)
}

// Absorption reads distributions of matter. The same physical kind always
// imprints the same three signs. It remains fully usable and can be removed.
const matter=[
  ['metal','brass','iron','glass','gem','stone','mineral','silver','crystal','rock','tool'],
  ['herb','wood','food','plant','fiber','leather','rope','cloth','bone','paper','shell'],
  ['spirit','ink','oil','salt','water','wax','book','silk','key','charm','scent']
]
export const substance=(c,id)=>{
  const item=c.item(id)
  return matter.map((tags,i)=>{
    const overlap=item.tags.filter(k=>tags.includes(k)).length
    const term=item.traits?Object.keys(item.traits).length:0
    return mod(overlap+(id==='key'&&i===1?2:0)+(i===0?Number(!!item.slot):0)+(i===2?term:0))
  })
}
export const food=['101','0210','21210']
export const mirror=['012','2210','20012']
function digest(s,a){
  const n=s.row.length, at=mod(s.p,n)
  const v=s.row.slice()
  for(let k=0;k<3;k++) v[mod(at+k,n)]=mod(v[mod(at+k,n)]+a[k])
  s.row=v
  if(s.grade){
    const z=s.skin
    s.skin=z.map((v,i)=>mod((s.grade===1?v:z[mod(i-1,n)])+Number(i===at)*s.row[at]+Number(i===mod(at-1,n))*a[0]))
  }
  s.p=mod(s.p+1+a[1],n)
  s.count++
}
export function exposed(c){
  return [...new Set(Object.values(c.state.gear))].filter(id=>c.state.bag[id])
}
export const lash={
  create:grade=>({grade,row:fill(grade+3),skin:fill(grade+3),p:0,count:0}),
  view(s,c){
    const visible=exposed(c)
    return join([
      frame(s.row,s.p)+'   →   '+signs(food[s.grade]),
      s.grade?signs(s.skin)+'   →   '+signs(mirror[s.grade]):'',
      visible.length?visible.map(id=>signs(substance(c,id))).join('  ·  '):'∴　…',
      pressure(c,'lash')?s.row.map((x,i)=>glyph(Number(food[s.grade][i])-x)).join('  '):'',
      ['The material inside is soft. It keeps an impression of anything held against it. The object remains whole.','Under the first layer another retains the pressure of the point and its trailing edge.','The inner surface revolves under the outer one. Without a new impression nothing changes on either side.'][s.grade]
    ])
  },
  options(s,c,put){
    for(let i=0;i<3;i++){
      const a=fill(3);a[i]=1
      put('dot'+i,signs(a),()=>{digest(s,a);return signs(a)+'　'+frame(s.row,s.p)})
    }
    put('x','○○○',()=>{digest(s,[0,0,0]);return frame(s.row,s.p)})
    if(pressure(c,'lash')===2)put('pause','∴ │',()=>{
      s.p=mod(s.p-1,s.row.length);return frame(s.row,s.p)
    })
    exposed(c).forEach((id,i)=>{
      const a=substance(c,id)
      put('read'+id,'∴ '+(i+1)+'　'+signs(a),()=>{
        digest(s,a);s.input=id
        return signs(a)+'　'+frame(s.row,s.p)
      },i<5?'∴':'∴ ∴',c.item(id).name+' → '+signs(a))
    })
    if(prior(c,'lash'))put('turn','∴ ⇄',()=>{
      s.row.reverse();return frame(s.row,s.p)
    })
  },
  solved:s=>s.row.join('')===food[s.grade]&&(!s.grade||s.skin.join('')===mirror[s.grade]),
  shade:s=>s.row.concat(s.skin)
}
