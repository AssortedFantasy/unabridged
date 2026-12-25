// What this view can sense is not the local control state. It only renders
// boundary conditions inherited from the other three scales. Stable sockets
// in f.knots let an aperture be revisited after the pattern has been lost.
import {mod,bits,signs,glyph,bright,join,range,scribe,enter,etch,faces,progress,pressure,prior,
  saveRim,chart,rollBack,fragment,hot,ids,anchors,sealed,allDepth} from './base.mjs'
import {openVault} from './volume.mjs'
import {outside} from './infinite.mjs'
import {exposed,substance} from './soft.mjs'
import {gates} from './ribbon.mjs'

const street=['inn','green','market','quay','coast','woods','fen','mine','pass','ruin','free','vine',
 'high','sun','fell','under','court','sky','still','clock','rim','jade','steppe','frost','red','glass',
 'spire','ink','bone','orchard','veil','brass']
export const nullity=c=>[
  c.f.axis.filter(Boolean).length,
  c.f.world.at.filter(Boolean).length,
  exposed(c).length
]
export function beyond(c){
  c.f.knots.otNadir??=c.f.p
  enter(c,'otNadir')
}
const originScent=f=>[
  'The smaller the opening, the greater the pressure from outside.',
  'Each membrane touches two others in a line. Where the lines cross, something comes apart very slowly.',
  'The interval between two displacements contracts, though neither one has changed its speed.',
  'Behind a thin, dry meniscus, an immense depth of fluid that no longer moves.',
  'Every hollow has become a projection. At the furthest one, no change at all.',
  'There is a depression in the underside of your shadow.'
][mod(f.world.t+f.p,6)]
export function nadirView(c){
  const f=c.f,q=nullity(c)
  return join([
    '⊞　'+q[0]+'　'+(q[0]?'→ ○':'◆')+'\n≀　'+f.world.at.map(n=>signs(bits(n,7))).join(' ∶ ')+'　'+(q[1]?'→ ○':'◆'),
    '∴　'+exposed(c).map(id=>signs(substance(c,id))).join('　')+'　'+(q[2]?'→ ·':'◆'),
    originScent(f),
    !q.some(Boolean)?'·　　 ·　　 ·':'',
    f.null?'A trace still adheres to the surface. It has no length. It casts the whole shadow.':'',
    f.link?f.link.map((k,i)=>bright(i)+'　'+(k?c.place(k).name:'·')).join('\n'):'',
    f.fullOrbit&&f.concord?'⊗　27　⊙':''
  ])
}
export function nadirActions(c,add){
  const f=c.f,q=nullity(c),put=scribe(add,'·')
  if(!f.null&&!q.some(Boolean))put('still','·',()=>{
    f.null=true;c.mark('nadir','·')
    c.give('otRoot')
    etch(c,'The last point has gone through. Nothing replaces it.\n\n·')
  })
  if(f.null&&!f.link)put('thread','·　⇄　│',()=>{
    f.link=['','',''];c.log('●　▲　■')
  },'While wearing ·, fasten any three public roads to this side. A road can be unfastened.')
  if(f.link){
    put('unthread','·　×　│',()=>{
      f.link=null;etch(c,'·　·　·')
    },'Release all fastened roads. They can be bound again.')
  }
  if(f.fullOrbit&&f.concord&&!f.beyond&&allDepth(f)>=18&&f.world.echo.length===6){
    put('divide','∶　⊗',()=>{
      f.beyond=true
      c.mark('through','·　∶　·')
      c.give('otGrain',9)
      c.log('Under the last empty point the same ribbon opens on the other side. The two sides have the same thickness. Whichever one is nearest begins to recede first.')
    })
  }
  if(f.beyond)put('flip','⊞　⇄　⊞',()=>{
    const old=f.axis
    f.axis=f.underside||old.map(v=>mod(-v))
    f.underside=old
    f.hand*=-1
    etch(c,chart(f.axis,f.p))
  })
  put('vane','⇆　∥',()=>openVault(c,'otVane'))
  put('space','⇆　≀',()=>outside(c))
  put('rise','↑　'+faces.otRim,()=>enter(c,'otRim'))
}
export function link(c,add){
  const f=c.f
  if(!f.link||!c.wears('otRoot')||!street.includes(c.at))return
  const put=scribe(add,'·　│')
  const here=f.link.indexOf(c.at)
  if(here===-1){
    const slot=f.link.findIndex(k=>!k)
    if(slot>=0)put('tie',bright(slot)+'　＋',()=>{
      f.link[slot]=c.at;c.log(bright(slot)+'　'+c.place(c.at).name)
    },'Fasten this place.')
  }else{
    put('untie',bright(here)+'　×',()=>{
      f.link[here]='';c.log('│　·')
    },'Release this place.')
    put('inward','·　↦',()=>{
      f.back=c.at;enter(c,'otNadir')
    },'↓　·')
    for(const [i,k]of f.link.entries())if(k&&k!==c.at){
      put('step'+i,bright(here)+'　⇄　'+bright(i),()=>{
        c.move(k);c.log(bright(i)+'　'+c.place(k).name)
      },c.place(k).name)
    }
  }
}
