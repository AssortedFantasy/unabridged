// From fell → fairyFord. fairy:ride0 grants fairyBridle (mount). :ride1..5
// are independent witnesses. :ride6 sets a rewritable law, :term0..2 settle
// the marriage once. f.k and f.l are current steed and badge for Moth House.
import {chases} from './fairy/chases.mjs'
import {count,due,docket,visit,aid} from './fairy/tales.mjs'
import {enter,ringScene,moves} from './fairy/play.mjs'
import {bridle,spells,bridleScene,modify,bonuses,after} from './fairy/bridle.mjs'
import {tests} from './fairy/tests.mjs'
import {letterGoods,border} from './fairy/letter.mjs'

const sites=chases.slice(0,6).map(d=>d.at)
const empty=()=>Array(8).fill(false)
export default {
  id:'fairy',title:'The inconvenient widow',
  guide:{at:'fell',text:'Catch a bride out of the Wild Hunt at Whiteclover Ford. Learn to ride her horses.'},
  places:{
    fairyFord:{name:'Whiteclover Ford',links:['fell'],desc:'Under the wall a black stream runs uphill. There are hoof marks on the underside of the bridge.'},
    fairyRing:{name:'Inside the Wild Hunt',links:[],desc:'A ring of seven stepping stones just under the skin of the river. A thousand years can pass between two hoofbeats.'}
  },
  items:{
    ...letterGoods,
    fairyBridle:{name:'Foxglove bridle',slot:'mount',tags:'mount flower',desc:'Equip to choose a captured mount and badge outside the centre of Brackenford. Armed spells use dew automatically. The road home is always open.'}
  },
  init:()=>({...bridle(),begun:false,won:empty(),writ:false,law:-1,laws:empty(),vow:0,
    learned:empty(),aid:0,race:null,hidden:false,book:'',runners:false}),
  scene(c){
    if(c.at==='fairyRing')return ringScene(c)
    if(c.at==='fairyFord')return [docket(c),bridleScene(c)].filter(Boolean).join('\n\n')
    if(c.at==='veil'&&c.f.won[0]&&c.done('moth:rafter')&&!c.f.hidden&&!c.f.won[7])return ['A woman in a coat of pockets is going through them one by one, looking for a letter. She holds her breath each time she puts her hand in.',bridleScene(c)].filter(Boolean).join('\n\n')
    return bridleScene(c)
  },
  actions(c,add){
    if(c.at==='fairyRing'){moves(c,add);return}
    const f=c.f,id=sites.indexOf(c.at)
    if(c.at==='veil'||id===0)border(c,add)
    if(c.at==='veil'&&f.won[0]&&c.done('moth:rafter')&&(!f.hidden||f.race?.id===7))enter(c,add,7)
    if(id===0||id>0&&f.writ&&(!f.hidden||f.race?.id===id)){
      visit(c,add,id)
      if(!f.book&&f.begun){
        if(!id&&due(f))enter(c,add,6)
        enter(c,add,id)
      }
    }
    spells(c,add)
  },
  after(c,a,prev){
    if(!c.f.begun)return
    if(c.at!=='fairyFord')c.f.book=''
    after(c,a,prev)
  },
  bonuses,modify,
  journal(c){
    const f=c.f
    if(!f.begun)return
    if(f.race)return 'Ride suspended at '+c.place(chases[f.race.id].at).name+' · '+chases[f.race.id].goal
    if(!f.writ)return f.won[0]?'Read the marriage lines at Whiteclover Ford off Houndfell.':'Catch Alis at Whiteclover Ford off Houndfell.'
    if(f.hidden&&f.vow)return
    const names=sites.filter((_,i)=>i&&!f.won[i]).map(id=>c.place(id).name)
    return (f.vow?'Marriage settled. ':due(f)?'Back to Whiteclover Ford for '+(f.won[6]?'the signing. ':'the Queen. '):count(f)+'/3 witnesses. ')+
      (f.hidden?'Crossings hidden at Whiteclover Ford.':names.length?'Rides left · '+names.join(', ')+'. ':'All five witnesses. ')+
      (f.aid?'Help · '+aid[f.aid].name+'. ':'')+f.pairs.length+' pairs caught.'
  },
  needs:['moth'],tests
}
