// Frost → taigaHouse. taiga:north unlocks the sunback scale at taigaBay.
// :round opens horn travel, :run wakes the Walking Ice, :redds opens bear
// management. Cloud wool, sunback roe and mammoth quinces are renewable.
import {places,index,ice,short,walk,chart,riverScene,initialLand,sluices,flow} from './taiga/river.mjs'
import {startHerd,herdLine,care,herdActions,booking,fare} from './taiga/herd.mjs'
import {salmonState,fishActions,fishLine,fishRules} from './taiga/salmon.mjs'
import {valleyState,valleyActions,signs,items} from './taiga/valley.mjs'
import {tests} from './taiga/replay.mjs'
import {iceState,iceActions,iceScene} from './taiga/ice.mjs'

function goal(c){
  const f=c.f
  if(f.herd.length)return 'Guide Gun to '+short(f.to)+'. March at '+short(f.herd[0])+'. '+fare(f)
  if(f.run)return fishLine(f)+'.'
  if(!f.journeys)return ''
  if(!f.lens)return 'Lie on the ice with Ul at the Navel, north of the Birch Hospice.'
  if(!c.done('taiga:run'))return 'Lead four home from the Navel or swim a shoal from the Birch Hospice to the ice.'
  if(f.shelf<3)return 'Open the Walking Ice at Drum Head, below the Navel. '+f.shelf+'/3 chambers.'
  if(!f.kin)return 'Find the boatwoman at the Net House.'
  if(!c.done('taiga:round'))return 'The herd waits at the Navel for its southern crossing.'
  if(!c.done('taiga:redds'))return 'Leave salmon pairs in three of Pip’s pools. '+f.redds.length+'/3.'
  if(!f.report)return 'At the Birch Hospice help Ul keep the school path open.'
  return ''
}
function controls(c,add,i){
  const f=c.f,group='Field book'
  if(f.panel){
    add('bank','Return to the bank',{hours:0,group},()=>{f.panel='';f.remote=-1})
    if(f.panel==='works')sluices(c,add,i)
    if(f.panel==='map'&&c.done('taiga:cart')){
      if(f.remote<0){
        for(let j=0;j<12;j++)add('key'+j,'Turn the key at '+short(j),{group:'Verd’s key',hours:0},()=>{f.remote=j})
      }else{
        sluices(c,(id,label,opt,fn)=>{if(id.startsWith('gate'))add(id,label,opt,fn)},f.remote)
        add('unkey','Pick another spill wing',{hours:0,group},()=>{f.remote=-1})
      }
    }
    return
  }
  if(i<ice)add('works','Work on this bank',{hours:0,group,hint:'Divert water, lay logs and tend shelter.'},()=>{f.panel='works'})
  add('map','Read the river chart',{hours:0,group,hint:'All five rows. Depths now and at the next melt.'},()=>{f.panel='map'})
  add('book','Read Ul’s field book',{hours:0,group,hint:'Mammoth care, changing channels and migration rules.'},()=>{f.panel='book'})
  if(!f.run)add('melt','Wait for the next melt',{hours:4,group,hint:'Advance the rivers one step without moving. Costs a melt on the crane clock.'},()=>{
    f.pulse++;if(f.herd.length)f.waits++
    c.log('A million drops gather on a million needles. The whole valley ducks its head.')
  })
}
export default {
  id:'taiga',title:'A River Full of Feet',needs:['wilds'],
  guide:{at:'frost',text:'At the Birch Hospice guide a blind mammoth through five valleys. Her calf can change the course of a river.'},
  places,items:{...items,
    taigaPaddles:{name:'Hare webs',slot:'feet',traits:{sail:2,speed:1},tags:'waterproof',desc:'Wear to leap sideways with the shoal at depth three or more.'},
    taigaShell:{name:'Ear of the first river',slot:'offhand',traits:{sight:1,lore:2},tags:'bone fossil',desc:'A spiral that listens for the oldest voices.'},
    taigaSpool:{name:'Blue scout wire',tags:'tool copper',desc:'The little call that brings a straggler home. Use at the Hartwood Collection’s rescue horns.'},
  },tests,
  init:()=>({...startHerd(),...salmonState(),...valleyState(),...iceState(),land:initialLand(),gate:Array(12).fill(0),pool:[],logs:[],panel:'',remote:-1}),
  journal(c){
    if(c.f.herd.length||c.f.journeys)return goal(c)
  },
  scene(c){
    const i=index(c),f=c.f
    if(i<0)return
    if(f.panel==='map')return chart(f,i)+(f.remote>=0?'\nKey at '+short(f.remote):'')
    if(f.panel==='book')return ['March one row or column at a time. Gun leads, Pip takes her old place, Red takes Pip’s. Call twice at the far end to gather them. Start with four wind each, maximum five.',care(f),'Every call or deliberate melt advances the six-step cycle. Work on a bank to spill up to two water diagonally into the next row south. All the rest runs straight down. Scout or leave by any path. Ordinary time never costs a melt.',f.lens&&fishRules].filter(Boolean).join('\n\n')
    return [riverScene(f,i),herdLine(f),fare(f),fishLine(f),signs(c,i),iceScene(c,i)].filter(Boolean).join('\n')
  },
  actions(c,add){
    const i=index(c),f=c.f
    if(i<0)return
    if(f.panel)return controls(c,add,i)
    herdActions(c,add,i);fishActions(c,add,i);booking(c,add,i)
    valleyActions(c,add,i)
    iceActions(c,add,i,i===7?flow(f).water[i]:0)
    walk(c,add,i);controls(c,add,i)
  },
}
