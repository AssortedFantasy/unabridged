// truce:treaty fixes the current draft until a failed ride, truce:stand
// makes it permanent. truce:aunt, :reins and :wild are mutually exclusive.
// truce:free = federation of all towns, truce:perfect = twelve blows held.
// Study's law licence and the host's peace allow a personal guarantee.
import {gate,camp,places,first,scores,paragraphs,port,town,envoy} from './truce/dominions.mjs'
import {papers,local,localScene} from './truce/envoys.mjs'
import {congress,briefing} from './truce/tent.mjs'
import {muster,ride,warScene} from './truce/ride.mjs'
import {destiny,settlement} from './truce/end.mjs'
import {tests} from './truce/replay.mjs'

export default {
  id:'truce',title:'The Treaty of the Bay Mare',
  guide:{at:'steppe',text:'At the White Picket, draw borders for three empires on the back of a sleeping horse.'},
  places,
  items:{
    truceSpan:{name:'Folding sabre bridge',desc:'Nine steel ribs in a canvas roll. The first one still bears the queen’s mark.',slot:'back',tags:'metal tool',traits:{haul:2,guard:1}},
    trucePony:{name:'Siv’s hill pony',desc:'Very sound on broken ground. The slightest suggestion of pavement puts him in a temper.',slot:'mount',traits:{speed:2,wild:1}},
    truceSail:{name:'Topsail of the Kite',desc:'Fine enough to pack in a purse. Opens in a breath of wind.',tags:'silk cloth',slot:'back',traits:{sail:3,speed:1}},
    truceDance:{name:'Dal’s dancing shoes',desc:'A heel of river stone, worn down as smooth as a pearl.',slot:'feet',tags:'stone leather',traits:{spirit:2,heart:1}},
    truceGlove:{name:'Gold gauntlet of the aunt',desc:'So small you wear it round your neck.',slot:'charm',tags:'gold metal',traits:{speech:3,heart:1}},
    truceRein:{name:'The bridled wind',desc:'In the merest scrap of rein a thousand leagues of speed.',slot:'mount',traits:{speed:4,might:2}},
    truceSwitch:{name:'The white switch',desc:'Flowers at one end, a fresh green root at the other.',slot:'offhand',tags:'wood flower',traits:{wild:2,spirit:2}}
  },
  init:()=>({...papers(),...muster(),met:false,d:first(),page:0,where:0,who:0,surety:-1,pin:null,signed:null,help:false,marching:false,failed:false,victory:false,end:''}),
  scene(c){
    const f=c.f
    if(c.at===camp)return !f.met?'The printer wants someone who can draw a border.':f.victory?settlement(f):f.signed?warScene(f):briefing(f)
    const i=gate.indexOf(c.at)
    if(i>=0)return f.met?localScene(f,i):'Take the white switch at the White Picket to speak for the towns.'
  },
  actions(c,add){
    const f=c.f
    if(c.at===camp)return (f.victory?destiny:f.signed?ride:congress)(c,add)
    const i=gate.indexOf(c.at)
    if(f.met&&i>=0)local(c,add,i)
  },
  journal(c){
    const f=c.f
    if(!f.met)return
    const line=f.victory?f.end?'The treaty stands.':'Decide who rides.':f.failed?'Reform the line or amend the treaty.':f.signed?'Hold eight blows. '+f.held+' held.':scores(f)
    const left=port.flatMap((i,k)=>f.favour[k]?[]:[envoy[k]+' at '+town[i]])
    return 'White Picket, Sorrel Sea · '+line+(left.length?' Embassies · '+left.join(', ')+'.':'')
  },tests
}
