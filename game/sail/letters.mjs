// Family errands after the winter tide. One parcel in transit at a time.
// Requests can use newly introduced materials without importing their modules.
import {weather} from '../weather/climate.mjs'
import {base} from './stores.mjs'
const families=[
  {from:'sea',to:'jade',title:'A whole bolt of sailcloth',who:'Fenn’s brother Danny',
    tags:['cloth','canvas','linen','textile'],stock:'cloth',skill:'craft',bonus:'rope',
    take:'Fenn asks you to take a sheet of paper folded four times and sewn through with red thread. “My brother knows what to do. All you have to tell him is that I took in the waist.”',
    give:'Danny unpicks the stitches. He lays a paper pattern on the floor, the size and shape of a man in his Sunday things. “He wore a collar above the coat. I never saw him without it.” He and Fenn will take in the neighbours’ sewing between them.',
    work:'You bring the cutting table out on the veranda and show him how to get two collars from the one ragged edge.'},
  {from:'sea',to:'quay',title:'The widow’s kettle',who:'Dolly Vale',
    tags:['copper','bronze','iron','metal'],stock:'ore',skill:'heart',bonus:'sailTin',
    take:'The widow has been waiting at Orr Ferry for the remains of a household. It has come down to one copper handle and the black shape of a kettle on a piece of board.',
    give:'“Saves a trip.” Dolly sits on her bundle and lets the ferry go without her. You tell her which house to call at in the bay, and to go on a Monday when the money comes in.',
    work:'She was engaged at nineteen. You sit for the better part of the afternoon to hear the story of the engagement, and a very good story it is.'},
  {from:'lake',to:'still',title:'A book for the tallymen',who:'The brothers Pullet',
    tags:['paper','pigment','ink','dye'],stock:'ink',skill:'lore',bonus:'sailFlare',
    take:'The ports have three different ways of spelling the same name. Mallow has pricked through the pages with a sharp pin where two entries agree. She will not close a case for the sake of a letter.',
    give:'The brothers write the three names out on separate scraps of paper. There are two distinct men. One of them is fairly well and would like his pension back.',
    work:'The village index is a nest of paper twists. You begin at the tail end of the name, where the spellings agree.'},
  {from:'lake',to:'mine',title:'The survivor’s lamp',who:'Old Well',
    tags:['wax','oil','fuel','resin'],stock:'oil',skill:'wild',bonus:'sailPatch',
    take:'A little lamp made in the shape of a closed fist. The night shift gave up waiting and went home. Old Well will know the family mark.',
    give:'Well fits her hand round the handle, smaller than the fist cast in iron. “The man whose mark that is was a prentice. There’s a place for him here if he wants it.”',
    work:'You make a fresh wick from the pith of a rush and fill it from the sump. For half a minute the place under your feet glows as if the stone itself were burning.'},
  {from:'road',to:'pass',title:'A carrier’s lunch',who:'Tom Slate',
    tags:['food','fruit','grain','fish'],stock:'bread',skill:'guile',bonus:'sailWrap',
    take:'A ticket for one meal in the works canteen, issued while the roof was falling in. Hester wants it honoured somewhere. Tom Slate, who ran the old hostel on the pass, still has the keys.',
    give:'Under a torn awning in the mountain wind, Tom lays out a table for one. He puts three kinds of pepper on it. When nobody comes, he invites the next man on the road to sit down.',
    work:'You work it out at five full dinners’ worth of interest. The cook laughs so loud she has to sit on a stool.'},
  {from:'road',to:'vine',title:'Side rails for a small bed',who:'Nurse Bent',
    tags:['wood','hardwood','softwood','plank'],stock:'wood',skill:'blade',bonus:'sailTackle',
    take:'The smallest bed went back to the hill ward with both legs broken. Nurse Bent has planted herself in the doorway of the ward until somebody will do something about it.',
    give:'Bent gets you to lie down on it to test the springs. You do your best. She laughs for the first time this week, and they give the bed to a young runner with one foot in a bucket.',
    work:'You trim the ends of two old shutters with a very sharp knife. The little bed stands level at last.'}
]
const names={sea:'Magpie at E3',lake:'Thimble Drydock',road:'Wheel Yard'}
export const casebook=()=>({i:-1,done:[],at:0})
export const postscript=c=>{
  const r=c.f.parcels
  if(r.i>=0){
    const j=families[r.i]
    return j.title+' · '+j.who+' at '+c.place(j.to).name+'. Bring '+c.item(j.stock).name+' or a substitute, or use '+j.skill+'.'
  }
  if(!c.f.winter.read||r.done.length===families.length)return
  return 'Family errands at '+[...new Set(families.filter((_,i)=>!r.done.includes(i)).map(j=>names[j.from]))].join(', ')+'.'
}
export function familiesAt(c,add){
  const f=c.f,r=f.parcels
  if(f.winter.stage!==3||r.done.length===families.length)return
  if(r.i<0){
    const k=base(c)
    if(!k||f.winter.desk!==k)return
    for(const [i,j] of families.entries())if(j.from===k&&!r.done.includes(i)){
      add('family'+i,j.title,{group:'Next of kin',hint:'Find '+j.who+' at '+c.place(j.to).name+'. Bring '+c.item(j.stock).name+' or a similar material, or use '+j.skill+'. One errand at a time.'},()=>{
        r.i=i
        r.at=c.hour
        c.log(j.take+' '+postscript(c))
      })
    }
    return
  }
  const j=families[r.i]
  if(base(c)===j.from)add('undo','Return the family parcel',{hours:0,group:'Next of kin',hint:'Another family can have your help first.'},()=>{
    r.i=-1
    c.log('You hand it back carefully. The same piece of paper has been through the hands of a dozen people.')
  })
  if(c.at!==j.to)return
  const w=weather(c,c.at)
  const rough=w.storm||w.frost||w.heat
  const shelter=!rough||c.trait(w.frost?'warmth':w.heat?'fire':'rain')>=2
  const speed=shelter?1:3
  const finish=manual=>{
    if(manual)c.log(j.work)
    c.log(j.give)
    r.done.push(r.i)
    r.i=-1
    c.xp(j.skill,2)
    const n=c.hour-r.at<=24?2:1
    c.give(j.bonus,n)
    f.winter.fund+=2
    c.log('A contribution of two coin to the settlement, and '+n+' × '+c.item(j.bonus).name+' for the road.')
    if(families.every((other,i)=>j.from!==other.from||r.done.includes(i))){
      const msg={road:'A road crew can now have one dispatch load lashed for free.',sea:'The ferry hands agree to take your express lots for two extra hours.',lake:'The lamp works will light the first plate on each dive.'}
      c.mark('kin'+j.from,'Made provision for the families at '+names[j.from])
      c.log(msg[j.from])
    }
    if(r.done.length===families.length){
      c.mark('families','Delivered the last of the effects')
      c.give('sailScarf')
      c.log('One of the parcels was addressed to you. Six squares of wool with six different borders. The middle of the scarf is still a little warm from the iron.')
    }
  }
  const skill=c.rank(j.skill)
  add('visitkin','Stay to help '+j.who,{group:'Next of kin',hours:speed+Math.max(0,4-skill),hint:'Work it off. '+j.skill+' shortens the job. '+w.kind+' weather.'},()=>finish(true))
  const alt=[...new Set([j.stock,...j.tags.flatMap(tag=>c.tagged(tag))])]
    .filter(k=>c.has(k)&&!c.wears(k)&&!c.item(k).slot)
  for(const [i,k]of alt.slice(0,4).entries())
    add('gift'+i,'Give '+c.item(k).name+' to '+j.who,{group:'Next of kin',cost:{[k]:1},hours:speed,hint:'Consume this to finish the family errand.'},()=>finish(false))
}

