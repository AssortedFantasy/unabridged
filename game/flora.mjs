// Public ids: prefix flora to the first column in flora/{woody,field,low}.
// Other games should usually ask for tags. All raw records have tag natural.
// E.g. go:green flora:look flora:pickFlax. Outputs and gear in flora/bench.
// Permanent agreements flora:common or flora:carriers. See also :drain,
// :move, :strip, :nectar, :glass, :homestead, :twelve, :shelf, :flora.
// Fields are local investments outside the public movement graph.
// Root barge: quay/fen/jade → look barge pole. :roots, :skiff (floraBarge
// can tow forest salvage), :circuit, :six, :cartage, :fullbox, :comb,
// :street. A forestPith canopy connects to Sun after forest:sky. Use
// localFlora/range from book.mjs for wild finds after :escaped or :shower.
import {write,shortcut,listScene,listActions} from './flora/card.mjs'
import {sense} from './flora/gaze.mjs'
import {weather} from './weather/climate.mjs'
import {land,records,materials,family,indexed,taxa,turn,pages,why,ids,titleCase,localFlora,range} from './flora/book.mjs'
import {read,summarize,mode,gather,plotScene,stands,works,ground} from './flora/land.mjs'
import {finished,bench,broodScene,apiaries} from './flora/bench.mjs'
import {local,casework,caseScene,lead} from './flora/parish.mjs'
import tests from './flora/replays.mjs'
import ferryTests from './flora/barge-routes.mjs'
import {entry,bargeItems,bargeScene,bargeActions,skyReturn} from './flora/barge.mjs'

for(const id of Object.keys(finished))if(materials[id])throw Error('Raw and finished goods share '+id)

const panels={
  hand:'Gathering by hand',sweep:'Loading the cart',study:'Study in place',
  home:'Field margin',groups:'Local index',list:'Local finds',tags:'Material guide',
  results:'Where to look',book:'Your field book',bag:'Your basket',recipe:'At the bench',
  stands:'Managed stands',works:'Improve the ground',stock:'Keeper’s stand',plant:'Local nursery',
  uproot:'Remove a stand',tonic:'Preparations',estate:'Holdings',case:'Parish records'
}
function overview(c,s,w){
  const f=c.f,z=land[c.at],p=f.panel
  if(p.startsWith('barge'))return bargeScene(c,s)
  const count=Object.keys(f.book).length
  const here=z.title+' · '+w.season+' · '+w.kind+' · '+ground(c.at,s)+' · '+summarize(s)
  if(['card','sheet','choices'].includes(p))return listScene(c)
  if(p==='soil')return here+'\n\nLocal ground · '+z.soil+'. Loam favours crops, peat favours fungi, chalk favours flowers and grit favours herbs. A native soil match adds one unit at the harvest of each managed stand.'
  if(p==='case')return caseScene(c)
  if(p==='home')return here+'\n\n'+sense(c,z,s)+' '+panels[f.mode]+'. '+localFlora(c.at,s).length+' local materials. Search out of season for smaller lots.'
  if(p==='groups'||p==='list')return here+'\n\n'+panels[f.mode]+'. Groups share reserves. Recovery at 00, 06, 12 and 18. A loaded cart lowers fertility and heavy woodcutting admits sun.'
  if(p==='book')return 'Recorded '+count+'/'+taxa.length+' kinds · '+f.studied+' examined in place. The society sends a hand lens for 24 studies.'
  if(p==='tags'||p==='results')return 'Material guide · '+(p==='results'?f.tag+' · '+indexed[f.tag].length+' records. Select a local find to gather it.':'Choose a use to see sources across the country.')
  if(p==='stock')return here+'\n\n'+broodScene(c,s,w)
  if(p==='plant')return here+'\n\n'+'A nursery accepts a sample for planting stock. The closer the water and shade match its usual ground, the better the crop.'
  if(p==='works')return here+'\n\n'+(Object.keys(s.work).length?'In place · '+Object.keys(s.work).join(', ')+'. ':'')+'Fertility recovers by one every twelve hours. Reserves by group · '+
    Object.entries(s.bank).map(([k,n])=>family[k]+' '+n).join(', ')
  if(p==='stands'||p==='uproot')return here+'\n\n'+(plotScene(s)||'Nothing planted here yet.')+'\n\nGrowth every six hours in suitable conditions. Water speeds it up. Thin soil and a poor match can stop it.'
  if(p==='bag')return 'Select a raw material for work or sale. '+(ids(c).length?'Costs include the work of local trades.':'Your field basket is empty. Gather something by hand first.')
  if(p==='recipe'){
    const d=records[f.pick]
    return d.name+' ×'+c.count(d.item)+' · '+d.tags.join(' ')+'\n\n'+d.note
  }
  if(p==='estate')return 'The last inspection is updated when you visit. Select a holding for a current report.'
  return panels[p]
}
const searchKeys=['wood','herb','fiber','fruit','flower','fungus','grain','scent','food','dye','spice','medicine','seed','resin','poison','pollen']
const allKeys=[...searchKeys,...Object.keys(indexed).filter(k=>!searchKeys.includes(k)).sort()]
function home(c,add,s,w){
  const f=c.f,z=land[c.at],go=turn(c,add,'Field book')
  if(s.warrant||f.mode!=='hand')mode(c,add)
  for(const id of z.first)gather(c,add,s,w,records[id],'Nearby')
  shortcut(c,add)
  go('groups','Browse all local finds','groups','You open the local list at '+z.title+'.',{group:'Nearby',hint:'Choose a material group, or change how you gather.'})
  go('bag','Work or sell a sample','bag','You shake the basket open. A few seeds roll into the seam.')
  go('stands','Plant and tend','stands','You walk the length of the margin.')
  go('works','Manage water and shade','works','You take the level of the ground with a weighted string.')
  go('stock','Keep bees and insects','stock','You check the legs of the nearest stand for signs of ants.')
  go('tags','Find a material','tags','The guide is ordered by use. Most of it is in the hands of different writers.',{hint:'Write a collecting list by name or use, or browse all materials.'})
  go('book','Read your field book','book','A folded leaf marks the last entry.')
  if(local(c))go('case','Ask about the parish road','case',caseScene(c))
  entry(c,add)
}
function reference(c,add,s,w){
  const f=c.f,z={...land[c.at],all:localFlora(c.at,s)},go=turn(c,add)
  if(f.panel==='tags'){
    write(c,add)
    pages(c,add,allKeys,12,(k,i)=>go('tag'+k,titleCase(k)+' · '+indexed[k].length,'results','You turn to '+k+'.',{group:i<6?'Material guide':'More materials'},()=>f.tag=k))
  }
  if(f.panel==='results'){
    go('tags','All material types','tags','Back to the thumb index.')
    const list=indexed[f.tag].slice().sort((a,b)=>Number(z.all.includes(b))-Number(z.all.includes(a)))
    pages(c,add,list,6,id=>{
      const d=records[id],places=range(c,d).filter(k=>k!=='plotYard'||c.state.flags.plot).map(k=>c.place(k).name)
      if(z.all.includes(id))gather(c,add,s,w,d,'Found here')
      else add('locate'+id,d.name,{group:'Further afield',hours:0,hint:places.join(', ')},()=>{
        c.log(d.name+' · '+places.join(', ')+'. Best in '+d.months.join(', ')+'. '+d.note)
      })
    })
  }
  if(f.panel==='groups'){
    mode(c,add)
    for(const [k,label] of Object.entries(family)){
      const list=z.all.filter(id=>records[id].group===k)
      if(list.length)go('group'+k,label+' · '+list.length,'list',label+'. '+s.bank[k]+' reserves left.',{group:'Local index',hint:list.map(id=>records[id].name).join(', ')},()=>f.group=k)
    }
  }
  if(f.panel==='list'){
    go('groups','All local groups','groups','You close the specimen folder.')
    mode(c,add)
    pages(c,add,z.all.filter(id=>records[id].group===f.group),6,id=>gather(c,add,s,w,records[id],family[f.group]))
  }
  if(f.panel==='book'){
    go('estate','Inspect your holdings','estate','The survey runs from the first verge you worked to the last.',{disabled:why(!Object.keys(f.sites).length,'Harvest or tend the land first.')})
    pages(c,add,Object.keys(f.book).reverse(),6,id=>{
      const d=records[id],v=f.book[id]
      add('read'+id,d.name+(v.study?' · studied':''),{hours:0,group:'Records',hint:'First noted on day '+v.day+' · '+v.total+' gathered.'},()=>{
        c.log(d.name+'. '+d.note+' '+d.tags.join(' · ')+'. First seen at '+land[v.where].title+'.')
      })
    })
  }
  if(f.panel==='estate'){
    pages(c,add,Object.keys(f.sites).filter(k=>k!=='plotYard'||c.state.flags.plot),6,k=>{
      add('view'+k,c.place(k).name,{hours:0,group:'Holdings',hint:land[k].title},()=>{
        const a=read(c,k)
        c.log(c.place(k).name+' · '+summarize(a)+'\n\n'+(plotScene(a)||'No managed stand.'))
      })
    })
  }
}
export default {
  id:'flora',title:'Field margins',needs:['path'],
  guide:{at:'green',text:'Work the commons for flax and herbs, carry a field book across the country and improve the land wherever you settle.'},
  items:{...materials,...finished,...bargeItems},
  init:()=>({panel:null,offset:0,mode:'hand',sites:{},runs:[],book:{},studied:0,dose:null}),
  bonuses(c){
    const d=c.f.dose
    if(d&&c.hour<d.until)return {[d.key]:d.n}
  },
  after(c,a,before){
    if(c.f.panel&&c.at!==before.at){
      c.f.panel=a.id.startsWith('flora:rootTo')?'barge':null
      c.f.mode='hand'
    }
  },
  journal(c){
    const f=c.f,d=f.dose
    const boost=d&&d.until>c.hour?'+'+d.n+' '+d.key+' for '+(d.until-c.hour)+'h.':''
    const b=f.barge
    const ferry=b&&!b.town?'Call the root barge from any field margin. '+(b.house?'Look under the cottages for landing conditions.':'Find the drowned street at Candle Fen.'):''
    return [boost,lead(c),ferry].filter(Boolean).join(' ')||undefined
  },
  scene(c){
    if(c.f.panel&&land[c.at])return overview(c,read(c),weather(c))
  },
  actions(c,add){
    if(c.at==='forestSun')return skyReturn(c,add)
    if(!land[c.at])return
    const f=c.f,go=turn(c,add)
    if(!f.panel){
      go('look','Work the land','home',sense(c,land[c.at],c.f.sites[c.at]||land[c.at]),{hint:land[c.at].title+' · gather, tend, find materials or use your basket.'})
      return
    }
    if(f.panel!=='home')go('home','Back to the margin','home','You step back to the edge of the ground.')
    go('close','Close field book',null,'You wind the string twice round the cover.',{},()=>f.mode='hand')
    const s=read(c),w=weather(c)
    if(f.panel.startsWith('barge'))return bargeActions(c,add,s)
    switch(f.panel){
      case 'card':case 'choices':case 'sheet':return listActions(c,add,s,w)
      case 'home':return home(c,add,s,w)
      case 'plant':case 'stands':case 'uproot':return stands(c,add,s,w)
      case 'soil':case 'works':return works(c,add,s)
      case 'stock':return apiaries(c,add,s,w)
      case 'bag':case 'recipe':case 'tonic':
        if(f.panel==='bag')write(c,add)
        if(f.list)shortcut(c,add)
        return bench(c,add)
      case 'case':return casework(c,add,s)
      default:return reference(c,add,s,w)
    }
  },tests:[...tests,...ferryTests]
}
