// Optional Wire Loft. Real field specimens can contribute a quiet and a
// warning impression. f.ear.chosen is a species ID, never an inventory ID.
import {animals,lands,local,habitats,clip} from './life.mjs'
import {projected} from './motion.mjs'
import {weather} from '../weather/climate.mjs'

export const earInit=()=>({
  open:false,voices:{},chosen:'',alarm:false,room:'',page:0,answers:{},
  board:null,won:{},settled:{},archive:{},first:'',outcome:'',slide:0,
})
const count=e=>Object.keys(e.voices).length
export const picks=e=>Object.keys(e.voices)
export function ringing(e){
  return e.chosen?(e.alarm?'Warning':'Contact')+' · '+animals[e.chosen].name+' · '+e.voices[e.chosen][e.alarm?'alarm':'call']+'/6':'No wire on the spool'
}
const medium={v:'air horn',h:'air horn',s:'bark needle',q:'earth needle'}
const noises=[
  'a small whirr like a fork spun on a plate','a steady sound of rain in a dry place','three sharp knocks from inside a nut','the noise a hand makes going over a beard',
  'the click of teeth just before they meet','a sigh with some of the ground in it','a hiss that suddenly comes close','a splash followed by bubbles',
  'a dry crack splitting into two','a scuffle of feet on loose stone','a rush of cloth overhead','something heavy brushing past a wall',
  'a very low voice cutting in and out','the wet snap of a seam giving way','a piece of wood settling under a weight','a great many small breaths rising together',
]
function take(c,a,kind){
  const f=c.f,t=f.track,w=weather(c,f.range)
  const tool=t.receiver||'air horn',proper=tool===medium[a.sense]
  const noise=tool==='air horn'?Number(w.wind>=3):tool==='earth needle'?Number(w.wet):Number(!f.land[f.range].cover)
  const kit=Number(!!c.state.bag.taigaShell||c.trait('focus')>=2)
  const know=Number(!!f.book[a.id]?.study||t.marked)
  const peak=kind==='alarm'?Number(t.alert>=1):Number(!t.alert)
  return Math.max(1,Math.min(6,5+2*Number(proper)+know+kit+peak-t.range-noise))
}
export function earNote(c,a){
  const t=c.f.track
  if(!t?.listening)return ''
  const e=c.f.ear
  return '\n\n'+(t.receiver||'air horn')+' · best with '+medium[a.sense]+'. Contact is clear at zero alarm, warning clearer once disturbed. '+ringing(e)+'.'
}
// The projected reaction still uses the animal's ordinary turn. Any species
// can be played to any other species, including relatives in other landscapes.
function effect(c,a){
  const e=c.f.ear,b=animals[e.chosen],t=c.f.track
  const q=e.voices[b.id][e.alarm?'alarm':'call'],strong=q>=4?1:0
  let step=0,noise=0,cover=false,line=''
  if(e.alarm&&(a.defence==='j'||a.defence==='f')){
    step=3+strong;noise=2;line='It rushes to the defence of the absent caller.'
  }else if(a.prey.includes(b.i)){
    step=2+strong;noise=0;line='The call of prey. It moves in with its weight held well back.'
  }else if(e.alarm||b.prey.includes(a.i)){
    step=-1;noise=-3;cover=true;line='It retreats towards shelter. In the confusion you disappear too.'
  }else if(b.i===a.i){
    step=1+strong;noise=-2;cover=true;line='A reply. Then another, aimed more directly at you. It thinks you belong.'
  }else if(a.sense===b.sense){
    step=1;noise=-1-strong;line='It hears a little of itself in the voice. Curiosity wins.'
  }else{
    noise=-1;cover=true;line='The head turns away. You can move while it makes up its mind.'
  }
  return {range:clip(t.range-step,7),alert:clip(t.alert+noise),extra:{cover,answered:true,listening:false},line}
}
export function playOnTrail(c,add,a,beat){
  const f=c.f,t=f.track,e=f.ear,group='Wire recorder'
  if(!e.open)return
  const chosen=e.chosen
  if(chosen&&!t.answered){
    const v=effect(c,a),after=projected(c,a,v.range,v.alert,'',v.extra)
    add('answerWire','Play '+ringing(e),{group,hint:'Range '+after.range+' · alarm '+after.alert+'. Once on this trail.'},()=>{
      const key=chosen+'_'+a.id
      // Bound the lesson book by answering species, not all possible pairs.
      if(!e.answers[a.id]){
        c.xp('wild')
        if(Object.keys(e.answers).length===3){
          c.mark('replies','Heard three answers to borrowed calls')
          c.give('wildsReceiver');c.log('Ro sends you the broad listening disc. Wear it to hear a wire through a gale.')
        }
      }
      e.answers[a.id]=key
      beat(c,a,v.range,v.alert,v.line,v.extra)
    })
  }
  if(!t.listening){
    add('wire','Unfold the listening horn',{group,hours:0,hint:'Make a field recording. No plates or bait required.'},()=>{t.listening=true})
    return
  }
  add('stow','Put away the recorder',{group,hours:0},()=>{t.listening=false})
  for(const [i,key] of ['air horn','bark needle','earth needle'].entries()){
    if(key!==(t.receiver||'air horn'))add('receiver'+i,'Use the '+key,{group,hours:0,hint:['Best for sight and hearing. Wind interferes.','Best for scent. Needs some cover.','Best for vibration. Dampens in rain.'][i]},()=>{t.receiver=key})
  }
  for(const mode of ['call','alarm']){
    const loud=mode==='alarm',q=take(c,a,mode),prev=e.voices[a.id]?.[mode]||0
    const after=projected(c,a,t.range,t.alert+(loud?2:0),'')
    add('cut'+mode,(loud?'Snap a twig for a warning':'Take the contact sound')+' · '+q+'/6',{group,
      hint:'Keep the best ('+prev+'/6). Range '+after.range+' · alarm '+after.alert+'. Loads this wire.'},()=>{
      const rec=e.voices[a.id]??={call:0,alarm:0}
      rec[mode]=Math.max(prev,q);e.chosen=a.id;e.alarm=loud
      if(!prev)c.xp('craft')
      if(c.mark('wire','Caught the first voice on copper wire'))c.log('Back at the Wire Loft you can load this voice on the rescue horns. The spool is ready to play here too.')
      if(q===6&&c.mark('clear','Made a clear wildlife recording'))c.give('wildsPaper',3)
      beat(c,a,t.range,t.alert+(loud?2:0),(loud?'The shape of fear, made from ':'On the wire, ')+noises[a.i]+'. '+q+'/6.',{listening:false})
    })
  }
}
export function loftIntro(c,add){
  const e=c.f.ear
  add('attune','Try on Ro’s headset',{hours:0,hint:'Record animals on any ordinary trail and learn to guide them with sound.'},()=>{
    e.open=true;c.give('wildsWire')
    c.log('“Tell me when you can hear the oak.” Ro tightens the band across your forehead. It is like listening to a ship in heavy weather. You can feel the creak of every joint.\n\nOnce, she says, people used these horns to drive animals onto spears. She has a better use for them. A litter is stranded on the wrong side of the charcoal pits tonight. You can try the rescue now or make your own recordings on any trail.')
  })
}
export function cabinetScene(c){
  const e=c.f.ear,records=picks(e)
  return [count(e)+' species · '+Object.keys(e.answers).length+' have answered · '+ringing(e),
    'Load either impression to play on a trail or in a rescue. A contact call brings a relative closer. Predators follow prey. A warning sends most animals away, but brings a mob or a charging animal straight at you.',
    records.length?'Page '+(e.page+1)+'/'+Math.ceil(records.length/5):'Follow any sign outside and unfold the listening horn.'].join('\n')
}
export function cabinet(c,add){
  const e=c.f.ear,records=picks(e),group='Wire library'
  function turn(n,title){
    add('reel'+n,title,{group,hours:0},()=>{e.page=n})
  }
  if(e.page>0)turn(e.page-1,'Previous five')
  if((e.page+1)*5<records.length)turn(e.page+1,'Next five')
  for(const id of records.slice(e.page*5,e.page*5+5)){
    const a=animals[id]
    for(const mode of ['call','alarm']){
      const q=e.voices[id][mode]
      if(!q)continue
      add('load'+id+mode,(mode==='alarm'?'Warning':'Contact')+' · '+a.name+' '+q+'/6',{group,hours:0,
        hint:habitats[a.home][0]+' · '+a.guild+' · '+(a.prey.length?'hunts '+a.prey.map(j=>local[a.home][j].name).join(', '):a.food)},()=>{
          e.chosen=id;e.alarm=mode==='alarm'
          c.log('You hear '+noises[a.i]+'. '+(e.alarm?'The warning breaks off very sharply.':'The animal is going quietly about its business.'))
        })
    }
  }
  if(records.length>10){
    for(const k of lands){
      const j=records.findIndex(id=>animals[id].home===k)
      if(j>=0&&Math.floor(j/5)!==e.page)add('index'+k,'First wire · '+habitats[k][0],{group:'Index',hours:0},()=>{e.page=Math.floor(j/5)})
    }
  }
}
