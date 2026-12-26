import {train,shortcuts} from './train.mjs'
import {report} from './pursuit.mjs'

const on=str=>str.split(' ').map(k=>'hound:'+k)
const meet=['go:green','go:woods','go:fen','go:woods','go:green','go:market','buy:rope','go:green','go:inn',on('wake board')]
const loop=on('laygreen laywoods layfen laymarket layinn')
const guests=(n,side=1)=>on('folk guest'+n+' carry settle'+side)
const three=[meet,on('layinn laygreen'),guests(0),on('clear'),loop,guests(1),on('clear laywoods laygreen'),guests(2)]
const four=[three,on('clear'),loop,guests(4),guests(5)]
const final=[four,guests(6),on('clear layinn laygreen layfen laymarket'),guests(3)]
const begin=on('out warrant begin')
const abandoned=[three,begin,'rest','rest','rest',on('talk king'),'go:green','go:market','go:pass','go:ruin',
  on('board clear laywoods flip laypass layruin layinn')]
const noVolunteers=[meet,on('layinn laygreen'),guests(0,2),on('clear'),loop,guests(1,2),on('clear laywoods laygreen'),guests(2,2)]
const roadTown=[noVolunteers,on('clear'),loop,guests(4,2),guests(5,2),guests(6,2),on('clear layinn laygreen layfen laymarket'),guests(3,2)]
export default [
 {name:'sightseeing',steps:[meet,loop,on('ride')],check:c=>c.f.scent.length===5&&c.done('hound:knot')},
 {name:'Reversing a paid circuit cannot refill the gates',steps:[four,guests(6),on('ride board reverse ride')],
   check:c=>c.count('gem')===1&&c.count('fish')===2&&c.count('coin')===17},
 {name:'The fair restocks at midnight',steps:[four,guests(6),on('ride board reverse ride board ride')],
   check:c=>c.count('gem')===2&&c.count('fish')===4&&c.count('coin')===26},
 {name:'shortcut',steps:[meet,on('layinn laygreen laywoods anchor out shortwoods board line cut0 out')],check:c=>c.at==='woods'&&c.has('rope')},
 {name:'A shortcut works both ways on one rope',steps:[meet,on('out'),'go:green','go:market','buy:rope','go:green','go:inn',
   on('board layinn laygreen laywoods anchor out shortwoods board clear laywoods flip laygreen layinn')],
   check:c=>{
     let reason
     train(c,(id,_,options)=>{if(id==='anchor')reason=options.disabled})
     const old={lines:[...c.f.lines,{a:'woods',b:'inn'}]}
     return reason&&c.has('rope')&&shortcuts(old,'woods').size===1&&shortcuts(old,'woods').has('inn')
   }},
 {name:'A missed position shows wounded in the march',steps:[three,begin,'rest','rest'],
   check:c=>c.f.harm===1&&report(c).includes('Hartwood · wounded')},
 {name:'A torn litter road',steps:[abandoned,'hound:flip'],check:c=>{
   let reason
   train(c,(id,_,options)=>{if(id==='litter')reason=options.disabled})
   return reason?.includes('gap')&&c.f.harm===3
 }},
 {name:'Three stretchers after the pension',steps:[abandoned,'hound:litter'],
   check:c=>c.at==='inn'&&c.done('hound:wagon')&&c.done('hound:stretcher')&&!c.done('hound:escorts')&&!c.f.harm&&c.f.scent.length===0},
 {name:'The Yearwood can bring all six home in one wagon',steps:[roadTown,begin,'rest','rest','rest',on('talk trees'),
   'go:green','go:vine','go:free','go:court','go:free','go:quay','go:market','go:pass','go:ruin',
   on('board clear laypass flip layruin layquay laywoods layvine laycourt layinn litter')],
   check:c=>c.at==='inn'&&c.done('hound:roll')&&c.done('hound:escorts')&&!c.f.harm},
 {name:'Sail waits for the last stretcher after the warrant',steps:[noVolunteers,abandoned.slice(1),'hound:litter',
   'go:green','go:vine','hound:mend0','go:free','go:court','hound:mend1','go:free','go:quay','hound:mend2'],
   check:c=>c.done('hound:king')&&c.done('hound:escorts')&&c.done('hound:stretcher')&&!c.f.harm},
 {name:'The Crown can wait for the last stretcher',steps:[three,begin,'rest','rest','rest',on('talk king'),
   'go:green','go:woods','hound:mend3','go:green','go:market','go:pass','hound:mend4','go:ruin','hound:mend5'],
   check:c=>c.done('hound:king')&&c.done('hound:stretcher')&&!c.f.harm&&!report(c).includes('wounded')},
 {name:'the fair',steps:[four],check:c=>c.has('houndToken',5)},
 {name:'apples',steps:[final,begin,'rest','rest','rest',on('talk trees'),'go:green','go:vine','go:orchard','hound:fruit'],check:c=>c.has('houndFruit',8)&&c.f.end==='trees'},
 {name:'rescue',steps:[three,begin,'go:green','go:vine','hound:force0','go:free','go:court','hound:force1','go:free','go:quay','hound:force2','rest','rest','go:market','go:green','go:inn',on('talk child')],check:c=>c.has('houndHeart')&&c.f.harm===0},
 {name:'leave the regiments',steps:[three,begin,'rest','rest','rest',on('talk king pension')],check:c=>c.done('hound:king')&&c.has('coin',45)}
]

