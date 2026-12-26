import {order,species} from './cases.mjs'
import {chambers} from './chambers.mjs'

export const creations={
  curseFace:{name:'Mask of the unbitten',desc:'One face inside, one outside. Wear at Houndfell, the Lantern Sea or the Velvet Border after meeting your double.',tags:'magic mask bone',slot:'head',traits:{heart:1,guile:1}},
  curseSpark:{name:'White spark of Amar',desc:'A wish for a life like yours. Take it to the upper fire after Doru’s fall.',tags:'fire magic light',slot:'offhand',traits:{fire:3,spirit:2}},
  curseHook:{name:'Hook of witch ivory',desc:'You can reach into a person with this and pull out the little end of a wish.',slot:'tool',tags:'bone tool hook',traits:{focus:2,craft:1}},
  curseComb:{name:'Mother’s comb',desc:'The gaps close up immediately behind it.',slot:'charm',tags:'bone magic',traits:{guard:1,speech:2}},
  curseGlass:{name:'Eyetooth mirror',desc:'You can see your own heels in it.',slot:'offhand',tags:'mirror bone',traits:{stealth:2,sight:2}}
}
const cuts={
  hook:['curseHook','Two extra backward sowings per dream.'],
  comb:['curseComb','Scatter a tooth into every bowl once per dream.'],
  mirror:['curseGlass','Reverse the order of the teeth once per dream.']
}
export function carve(c,add){
  const f=c.f
  if(!c.has('curseIvory')&&!f.clean.dog&&!Object.keys(f.proved).length)return
  for(const [id,[gift,hint]] of Object.entries(cuts))if(!f.carvings.includes(id)){
    add('carve'+id,'Carve '+c.item(gift).name,{group:'Witch ivory',hint:hint+' Permanent, even unworn.',cost:{curseIvory:1}},()=>{
      f.carvings.push(id);c.give(gift);c.xp('craft',2);c.log('Mother Dight works the treadle. You put a light pressure on the knife. A curl of white shaving coils up round your wrist. '+hint)
    })
  }
}
const homes={
  fell:{
    title:'Give her the key to the rookery',text:'Your sister looks across the wall at the slow green hills. She wants the house, a patch of grass, and one day, if she can find some, a few ordinary birds. She thinks she might be a very good witch. You were waiting for her to ask.',
    cost:'She keeps the children. A fourth bite will empty the line without breaking it.',
    ending:'The next winter, where there used to be a stretch of open sky over your bed, you find twelve nesting boxes with a little ledge in front of each. Underneath them in a cot with one leg shorter than the others a small child is sleeping. On the tag tied to his wrist she has written “May you never grow old”.'
  },
  under:{
    title:'Give the children both your names',text:'In the shadow of the boats the water is black as writing ink. You could put your names on the two sides of a sheet and give it to the children, so that a child caught between a wish and its victim need never be alone again.',
    cost:'Stay together. At three teeth a second creature written in the margin will also give its gift on a paying release.',
    ending:'You both sign at the same time. There is only a faint difference between the hands. In the morning the writing has gone from the paper. You take up a lantern and hold it over the water. A vast school of small names changes direction all together and heads for the sea.'
  },
  veil:{
    title:'Trade places at the curtain',text:'You always had the feeling you got the easy side. She never did care for the thought of dying. You could change your minds together, step through the red curtain and each at last know what you had missed.',
    cost:'She walks the world. With the mask and book worn together, exchange the bite and release events of any line.',
    ending:'At breakfast you catch sight of yourself in the blade of a knife. You wave. She waves back. For the first time you are sure she can be trusted to take care of things. You give her a list of all the people you hope she will fall in love with and lie down in the red book between two very warm pages.'
  }
}
export const destination=f=>!f.won.nest?'':f.twins?homes[f.twins].cost:'Wear the mask at Houndfell, the Lantern Sea or the Velvet Border to meet your other half.'
export function meeting(c,add){
  const f=c.f,k=c.at
  if(!f.won.nest||f.twins||!Object.hasOwn(homes,k)||!c.wears('curseFace'))return
  const d=homes[k]
  if(f.pledge!==k)add('listen','Let your other self speak',{group:'The two of you',hours:0,hint:d.cost},()=>{
    f.pledge=k;c.log(d.text+'\n\n'+d.cost+' You can hear the other offers before you decide.')
  })
  else add('promise',d.title,{group:'The two of you',hint:'Permanent. '+d.cost},()=>{
    f.twins=k;f.pledge=''
    c.log(d.ending);c.mark('sister'+k,d.title);c.xp('heart',4)
  })
}
export const kin=f=>f.names.map(id=>order[chambers[id].wish])
export function gloss(f){
  return f.mate?' Margin · '+species[f.mate].name+' lends its traits at half strength, rounded up.':''
}
export function margin(c,add){
  const f=c.f
  if(!f.vow||f.draft||f.broken||!f.names.length)return
  const option={hours:0,group:'Write in the margin'}
  for(const k of kin(f))if(f.vow.kind!==k&&k!==f.mate){
    add('margin'+k,'Add the '+species[k].name, {...option,hint:'A second set of traits. Replaces the previous name in the margin.'},()=>{
      f.mate=k;c.log('A hand half the size of yours signs in the margin. '+gloss(f))
    })
  }
  if(f.mate)add('rub','Erase the margin',option,()=>{f.mate='';c.log('The little hand goes still.')})
}
