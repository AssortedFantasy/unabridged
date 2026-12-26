// Public entrance confessionRoom from brass. A permanent pair of court marks
// (:life/shift/free/owner, :same/safe/house/shut/hands), then :inside and
// :walk/witness/let/own. A later :petition can release a convicted Nell.
// confessionEar marks an operator. confessionPlease and confessionBootleg
// are physical copies, not prerequisites for remembering the evidence.
import {hearing,hearingScene,verdict} from './confession/hearing.mjs'
import {pipe,pipeScene} from './confession/minute.mjs'
import {roof,roofScene,journey,errands} from './confession/roof.mjs'
import tests from './confession/tests.mjs'

const places={
  confessionRoom:{name:'Long Laundry exchange',links:['brass'],desc:c=>'Four speaking pipes come up through the counting desk. Three have little flaps to keep the dust out. '+(c.f.end?'The fourth has a sprig of pear blossom in it.':'In the fourth a man draws breath, again and again.')},
  confessionPipe:{name:'Punishment room',links:[],desc:'It takes a great mass of brass to keep a minute still. All round the base of the machine, a dark line where the water once came to.'},
  confessionRoof:{name:'The drying roof',links:[],desc:'The sheets are in for the night. From the hooks that held them swing little hurricane lamps. At the far end of the table the cloth comes untucked and streams away over the black chimneys.'}
}
const items={
  confessionBox:{name:'Eleven negatives',tags:'wax art',value:22,desc:'A small girl grows up on eleven wheels of wax. Her contract gives you a share of the proceeds. Keep for the laundry’s new cutting bench.'},
  confessionEar:{name:'Operator’s earpiece',tags:'tool brass',slot:'head',traits:{sight:2,focus:1},value:18,desc:'A brass trumpet with something to tell you. A useful introduction to the rogues who trade in voices.'},
  confessionLung:{name:'Travelling lung',desc:'A very small, very talkative part of Ames Pike. Take him to Hartwood or the high places.',slot:'offhand',traits:{speech:2,spirit:1},tags:'glass',value:20},
  confessionPlease:{name:'The missing please',desc:'A courteous word hidden under two hundred chairs.',tags:'proof wax',value:17},
  confessionWindow:{name:'Speaking window',desc:'Room for the view from the inside.',slot:'charm',traits:{sight:3,heart:1},tags:'glass',value:22},
  confessionRibbon:{name:'Inspector’s ribbon',desc:'By order of the kings, people must be allowed to hear themselves.',tags:'proof silk',slot:'charm',traits:{lore:2,speech:1},value:16},
  confessionCuff:{name:'The good cuff',desc:'A little rice starch still holding it together.',tags:'cloth garment',slot:'hand',traits:{focus:2,heart:1},value:15},
  confessionCoat:{name:'Ames’s coat',desc:'One deep pocket for a man of some conversation.',slot:'body',traits:{warmth:3,guard:1,vigor:4},tags:'cloth garment',value:23},
  confessionBootleg:{name:'Stolen minute',desc:'A night at the theatre on a wafer no thicker than a fingernail. A specimen for a dealer in voices.',tags:'wax art',value:9}
}
export default {
  id:'confession',title:'If he calls again',
  guide:{at:'brass',text:'Take the speaking pipes at Long Laundry. A prisoner wants to correct one word of her confession.'},
  places,items,tests,
  init:()=>({
    heard:[],cut:'',leave:[],lost:[],desk:'',order:'',sentence:'',
    visit:0,cam:'',holes:{},edit:0,select:0,aid:'',gift:0,proof:0,quiet:0,leaks:0,
    amends:[],places:[],clients:{},splices:[]
  }),
  scene(c){
    if(c.at==='confessionRoom')return hearingScene(c)
    if(c.at==='confessionPipe')return pipeScene(c)
    if(c.at==='confessionRoof')return roofScene(c)
  },
  actions(c,add){
    if(c.at==='confessionRoom')hearing(c,add)
    else if(c.at==='confessionPipe')pipe(c,add)
    else if(c.at==='confessionRoof')roof(c,add)
    else if(c.f.end)journey(c,add)
  },
  bonuses(c){if(c.f.lodging==='away')return {vigor:5}},
  journal(c){
    const f=c.f
    if(!f.start)return
    if(!f.done)return 'At Long Laundry in the Ninth Borough, take replies or draft the court orders. '+f.heard.length+' cylinders on file.'
    if(!f.end)return 'Long Laundry · '+verdict(f)+'. Visit '+(f.visit+1)+' of 3 in the punishment room. '+(f.answer?'Ames is waiting on the line.':'')
    return 'Long Laundry · '+(f.company?'The family meets on the drying roof.':'Return to the drying roof above the exchange.')+' '+errands(f)
  }
}
