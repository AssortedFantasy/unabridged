// truce:treaty fixes the current draft until a failed ride, truce:stand
// makes it permanent. truce:aunt, :reins and :wild are mutually exclusive.
// truce:free = federation of all towns, truce:perfect = twelve blows held.
// Study's law licence and the host's peace allow a personal guarantee.
// truce:move locks the slate of new homes, :posts opens the school route,
// :grown fixes Ivet's career. Rye Gate exports are in truce/mothers.mjs.
import {gate,camp,places,first,scores,paragraphs,port,town,envoy,flag,list} from './truce/dominions.mjs'
import {papers,local,localScene} from './truce/envoys.mjs'
import {congress,briefing} from './truce/tent.mjs'
import {muster,ride,warScene,fieldScene,watch} from './truce/ride.mjs'
import {destiny,settlement} from './truce/end.mjs'
import {migration,aftermath,pack,civicScene,conference,sites,mapReport} from './truce/mothers.mjs'
import {office,postPlace,officeScene,officeActions,stop,hubScene,hub} from './truce/posts.mjs'
import {tests} from './truce/replay.mjs'
import {supper} from './truce/supper.mjs'

export default {
  id:'truce',title:'The Treaty of the Bay Mare',needs:['frontier'], // cross-replay only
  guide:{at:'steppe',text:'At the White Picket, draw borders for three empires on the back of a sleeping horse.'},
  places:{...places,[office]:postPlace},
  items:{
    truceBannerCloth:{name:'Pennon of the road families',desc:'It takes two hands to fold it and four to shake it out.',slot:'back',tags:'cloth silk',traits:{guard:2,speech:2}},
    truceBag:{name:'The first saddlebag',desc:'On the flap, in her best writing, Ivet has begun to set out the names of everyone she expects ever to write to.',slot:'back',tags:'leather',traits:{haul:3,heart:1}},
    truceWhistle:{name:'Gold post whistle',desc:'A signal that can be heard from one end of a horse to the other. Even this horse.',slot:'tool',tags:'gold tool',traits:{speed:2,speech:2}},
    truceSpan:{name:'Folding sabre bridge',desc:'Nine steel ribs in a canvas roll. The first one still bears the queen’s mark.',slot:'back',tags:'metal tool',traits:{haul:2,guard:1}},
    trucePony:{name:'Siv’s hill pony',desc:'Very sound on broken ground. The slightest suggestion of pavement puts him in a temper.',slot:'mount',traits:{speed:2,wild:1}},
    truceSail:{name:'Topsail of the Kite',desc:'Fine enough to pack in a purse. Opens in a breath of wind.',tags:'silk cloth',slot:'back',traits:{sail:3,speed:1}},
    truceDance:{name:'Dal’s dancing shoes',desc:'A heel of river stone, worn down as smooth as a pearl.',slot:'feet',tags:'stone leather',traits:{spirit:2,heart:1}},
    truceGlove:{name:'Gold gauntlet of the aunt',desc:'So small you wear it round your neck.',slot:'charm',tags:'gold metal',traits:{speech:3,heart:1}},
    truceRein:{name:'The bridled wind',desc:'In the merest scrap of rein a thousand leagues of speed.',slot:'mount',traits:{speed:4,might:2}},
    truceSwitch:{name:'The white switch',desc:'Flowers at one end, a fresh green root at the other.',slot:'offhand',tags:'wood flower',traits:{wild:2,spirit:2}}
  },
  init:()=>({...supper(),...migration(),...papers(),...muster(),met:false,d:first(),page:0,where:0,who:0,surety:-1,pin:null,signed:null,help:false,marching:false,failed:false,victory:false,end:''}),
  scene(c){
    const f=c.f
    if(c.at===office)return officeScene(c)
    if(c.at===camp&&f.end)return f.landed?hubScene(c):civicScene(c)
    if(c.at===camp)return !f.met?'The printer wants someone who can draw a border.':f.victory?settlement(f):f.signed?warScene(f):briefing(f)
    const i=gate.indexOf(c.at)
    if(i>=0)return f.met?paragraphs([fieldScene(f,i),!f.landed&&localScene(f,i),aftermath(c,i)]):'Take the white switch at the White Picket to speak for the towns.'
  },
  actions(c,add){
    const f=c.f
    if(c.at===office)return officeActions(c,add)
    if(c.at===camp&&f.end){
      add('archive','Read the signed treaty',{hours:0,group:'The printer',hint:'Recover the borders, passages, signatories and cost of the campaign.'},()=>{
        c.log(paragraphs([settlement(f),'Signed · '+list(f.signed.map(k=>flag[k]))+'.'+(f.surety>=0?' Your guarantee · '+flag[f.surety]+'.':''),
          f.exile>=0?'Asylum for the '+flag[f.exile]+' train.':'',f.landed?mapReport(f):'']))
      })
      return (f.landed?hub:conference)(c,add)
    }
    if(c.at===camp)return (f.victory?destiny:f.signed?ride:congress)(c,add)
    const i=gate.indexOf(c.at)
    if(f.met&&i>=0){
      watch(c,add,i)
      if(!f.landed)local(c,add,i)
      if(f.end)pack(c,add,i)
    }
    if(f.landed)stop(c,add)
  },
  journal(c){
    const f=c.f
    if(!f.met)return
    if(f.landed)return (f.kin?'Ivet the '+f.kin+' · best '+f.record+' rides.':f.training?'Continue the first post at '+sites[f.roost]+'.':f.greeted.length===6?'Meet Ivet at the White Picket.':'Visit each remount office. '+f.greeted.length+'/6 towns open.')+'\n'+mapReport(f)
    if(f.end)return 'White Picket · choose three new homes for the six towns. Finish any embassy work before moving.'
    const line=f.victory?f.end?'The treaty stands.':'Decide who rides.':f.failed?'Reform the line or amend the treaty.':f.signed?'Hold eight blows. '+f.held+' held.':scores(f)
    const left=port.flatMap((i,k)=>f.favour[k]?[]:[envoy[k]+' at '+town[i]])
    return 'White Picket, Sorrel Sea · '+line+(left.length?' Embassies · '+left.join(', ')+'.':'')
  },tests
}
