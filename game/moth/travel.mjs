import {weather} from '../weather/climate.mjs'
import {hearts,frames} from './book.mjs'
import {pet,row,note,fatigue,tag,learn,nap,party} from './life.mjs'

export const enrich={
  mothSilk:{tags:'material silk thread fiber',value:8},
  mothDust:{tags:'powder pigment scent dream',value:3},
  mothHour:{tags:'dream luxury',value:25}
}
export const cloth={
  mothHarness:{name:'Shoulder harness',slot:'back',tags:'cloth garment',value:11,traits:{haul:1},
    desc:'With a travelling familiar, double the frame and heart bonuses. The passenger sits up out of the spray.'},
  mothCase:{name:'Embroidery case',slot:'tool',tags:'cloth tool',value:12,traits:{craft:1,focus:1},
    desc:'The needle runs along the thread by itself. Lets a parent pin a trait on the quilt free of charge.'},
  mothMantilla:{name:'Coat of sleep',slot:'body',tags:'cloth silk garment waterproof',value:19,traits:{spirit:2,rain:1},
    desc:'Dreams of sleeping out under warm rain. Allows one extra touch in a wild dream.'}
}
const patterns=[
  ['mothHarness','fiber','rope','A narrower loop adjusts to the breadth of the smallest mouse.'],
  ['mothCase','wood','wood','A few turns of silk bring the two hinged halves together.'],
  ['mothMantilla','cloth','cloth','Mo lines the cloth with stories of summer told in January.']
]
const framesGive=['sight','speed','guard','stealth','fire','spirit']
const tonesGive=['warmth','rain','dig','might','focus','luck']
const skills=['heart','wild','craft','blade','lore','guile']
export function escort(c){
  const f=c.f,p=f.escort&&pet(f,f.escort)
  return p&&!p.away&&!fatigue(c,p)&&f.team.includes(p.id)?p:null
}
export function bonuses(c){
  const p=escort(c)
  if(!p)return
  const n=c.wears('mothHarness')?2:1
  return {[framesGive[row(p)]]:n,[tonesGive[note(p)]]:n,...(p.rank>=4?{[skills[note(p)]]:1}:{})}
}
export function patron(c){
  const p=escort(c)
  return p?p.name+' rides along · '+Object.entries(bonuses(c)).map(([k,n])=>k+' +'+n).join(', ')+'.':
    c.f.escort?'Your companion is resting or off the team.':'Choose a travelling companion from the team.'
}
export function mind(c){
  const w=weather(c,'veil')
  return w.wet?1:w.fog?5:w.frost?4:w.heat?3:w.wind>=2?2:0
}
export const extraTouches=(c,i)=>Number(c.wears('mothMantilla'))+Number(mind(c)===i)+Number(c.trait('spirit')>=3)
export function sewingScene(c){
  const f=c.f
  if(f.pattern)return 'Sew a '+cloth[f.pattern].name+' with one lunar silk and a second material. Choose from unworn supplies. '+cloth[f.pattern].desc
  return patron(c)+' A resting runner gives no bonuses. Wear a shoulder harness for twice the frame and heart traits. Rank 4 adds a skill.\n\n'+
    'The weather at the Velvet Border favours '+hearts[mind(c)]+' hearts. A matching curtain gives an extra touch. A sleeping coat and Spirit 3 each add another.'
}
export function sewing(c,add){
  const f=c.f
  if(!f.pattern){
    for(const p of party(f))if(p.id!==f.escort){
      const a=row(p),b=note(p)
      add('ride'+p.id,'Travel with '+p.name,{hours:0,group:'Companion',hint:frames[a]+' gives '+framesGive[a]+', '+hearts[b]+' gives '+tonesGive[b]+'. Rank 4 adds '+skills[b]+'.'},()=>{
        f.escort=p.id;c.log('You tuck a scrap of warm cloth inside the fold of your coat. '+patron(c))
      })
    }
    if(f.escort)add('down','Leave the perch empty',{hours:0,group:'Companion'},()=>{
      f.escort=0;c.log('The light weight on your shoulder lifts. You keep reaching up to check.')
    })
    for(const [id,tag]of patterns)add('cut'+id,'Sew '+cloth[id].name,{hours:0,group:'Sewing',hint:cloth[id].desc+' Lunar silk and '+tag+'.'},()=>{
      f.pattern=id;c.log('Mo cuts out a paper pattern for the '+cloth[id].name+'.')
    })
    return
  }
  const [id,tagName,base,text]=patterns.find(([k])=>k===f.pattern)
  const options=[...new Set([base,...c.tagged(tagName)])].filter(k=>!c.wears(k))
  for(const item of options.slice(0,8))add('sew'+item,'Use '+c.item(item).name,{hours:c.rank('craft')>=4?1:3,
    cost:item==='mothSilk'?{mothSilk:2}:{mothSilk:1,[item]:1},group:'Material'},()=>{
    c.give(id);f.pattern='';c.xp('craft',2);c.log(text+' Wear it from Character.')
  })
  add('uncut','Put the pattern away',{hours:0},()=>{f.pattern='';c.log('The paper goes into the bottom drawer.')})
}

// Remember a real road at the preserve. A different, permanent improvement
// in each climate, learned from a passage of migrating wild animals.
export function echo(c,i){
  const h=c.state.flags.hunt?.passage
  if(!h)return null
  const ground=['pass','quay','woods','red','frost','steppe'][i]
  const n=h.sites[ground]
  return {ground,available:!!n?.watches}
}
export const imprints=[
  ['Follow the milk cart','A pair of butter-yellow ears watches you spoon curds into a wooden bowl. At the end of milking the animals take their old places by the gate. They have learned which way the cart turns.','Two extra growth on every collection.'],
  ['Float a bundle of rushes','The animals hesitate in a tight knot at the shallows. A raft goes by. They follow its course with their heads until it touches the opposite bank. Then they swim.','All rain curtain deliveries include salt.'],
  ['Leave the path unmown','Feet part the tall grass from below. By evening one track becomes a braid of paths of different widths. Grass springs up in the unused spaces.','Preserve deliveries double.'],
  ['Rake back the ash','The first green tips draw every grazing mouth on the slope. You walk the fringe of the burn and watch the calves find their mothers among a hundred smoke-dark coats.','Tag one extra coal bell touch.'],
  ['Cut a sight line in the ice','The old cow sees a familiar break in the ice wall. She walks steadily all afternoon. Each of the yearlings puts its feet precisely in the pits she leaves.','At home, Glass runners cost no dust to copy from.'],
  ['Repeat the night count','You count by the click of hoof against hoof. A red spark crosses the black grass, then a dozen, then a whole front of small, low eyes. The old paths are in use again.','Every collection brings another lunar silk.']
]
export function teachWild(c,add,d){
  const i=d.i,f=c.f,r=echo(c,i)
  if(!r||f.imprints.includes(i))return
  const [name,text,hint]=imprints[i]
  add('imprint',name,{group:'Tracks from waking',hours:3,hint,
    disabled:!r.available?'Watch a band on passage at '+c.place(r.ground).name:''},()=>{
    f.imprints.push(i);c.xp('lore',2);c.log(text+' '+hint)
    if(f.imprints.length===6)c.mark('bridges','Taught the six sleepers a real road')
  })
}

