import {species,frames,hearts,blushes} from './book.mjs'
import {list,studs,learn,fatigue,tag} from './life.mjs'
import {place} from './tiles.mjs'

// Reverse of the frame to mount map in fairy/play.mjs. A badge is a heart.
// Both integrations are optional, including when importing older saves.
const shape=[3,5,0,2,1,4]
const speciesOf=pair=>shape[Math.floor(pair/6)]*6+pair%6
const notes=[1,8,15,22,29,30,5,6,14]
const dens=[15,11,12,3,14,8]
export const den=kind=>dens[kind%6]
export function borrowed(c){
  if(!c.items.fairyBridle||!c.wears('fairyBridle'))return null
  const g=c.state.flags.fairy
  return g?[shape[g.k],g.l]:null
}
const printsFromHunt=c=>(c.state.flags.fairy?.pairs||[]).map(speciesOf)
export function printScene(c){
  const f=c.f
  return '“A cat will always bring you something small and helpless,” says Mo. “The trick is to get there first.” Choose a dream for the next outing. Bring it to the Hatch. It carries its rescuer’s current roof traits as hidden genes, their current heart as temperament and their waking signature as a lesson.'+
    '\n\nEach keepsake opens a pattern. So does every pair caught in the Wild Hunt. Fold another of the same kind for one dust.'+
    (f.print>=0?' Already folded · '+species[f.print].name+' at '+place(den(f.print))+'.':'')+
    (f.catLaw==='roam'?' The cats have opened the entire book.':'')
}
export function prints(c,add){
  const f=c.f,wild=printsFromHunt(c)
  const open=[...new Set([...wild,...f.attic.map(i=>notes[i]),
    ...(f.catLaw==='roam'?species.map((_,i)=>i):[]),
    ...(f.statute==='charter'?Object.keys(f.album).map(Number):[])])]
  list(c,add,open.sort((a,b)=>a-b),i=>{
    const s=species[i],again=f.invited.includes(i)
    add('fold'+i,'Fold '+s.name,{hours:0,group:'Paper dreams',cost:again&&f.statute!=='strike'?{mothDust:1}:{},
      disabled:f.print===i?'Already folded':f.print>=0?'Unfold the other dream first':'',
      hint:frames[s.frame]+' / '+hearts[s.heart]+' · '+place(den(i))+(wild.includes(i)?' · Wild Hunt':'')+(f.album[i]?'':' · new')},()=>{
      f.print=i;f.pane=''
      c.log('Two diagonal creases and a twist bring up the outline of a '+s.name+'. It flutters off to '+place(den(i))+'.')
    })
  })
  if(f.print>=0)add('unfoldPrint','Unfold the paper dream',{hours:0,group:'Paper dreams',hint:'Cancel this rescue. No refund.'},()=>{
    f.print=-1;c.log('You smooth the paper flat with the back of a spoon.')
  })
}

const endings={
  loft:{title:'Find two beds in the loft',hint:'Train any temperament on an awake familiar for an hour, with one growth.',
    text:'You cut a narrow slit in the coat. Out of it crawls a second cat. Mo lets both of them sniff her fingertips. One puts its paws on her knees and the other goes straight to the window to watch the birds.\n\nThe first lesson of the day in the loft is how to fake a convincing limp when there is milk going round.'},
  roam:{title:'Leave the skylight open',hint:'Fold and rescue any of the 36 species, including the missing natives.',
    text:'In the morning there’s a dead paper mouse on the pillow. The next morning a kite, wings folded with exquisite care. Soon the cats start bringing the little things alive. Some prefer to stay up in the gutters. The others queue politely at the hatch.'},
  quilt:{title:'Give Pip the foot of the quilt',hint:'All nine lives. Let an extra foster parent pass a frame or heart to any unhatched egg.',
    text:'The two cats curl head to tail. One long continuous purr begins. Mo sings the first song she can remember. She gets as far as “When we came over the mountains” before she realises someone under the quilt is singing the next verse.'}
}
export function verdictScene(c){
  const end=endings[c.f.catLaw]
  if(end)return end.title+'. '+end.hint
  return '“This is Pip,” says Mo. “And this is the cat they bought to look like her.” The two cats, squeezed into one coat, are taking turns to wash an ear. “Both came home. I suppose the rest of it is down to us.” Choose one permanent home.'
}
export function verdict(c,add){
  const f=c.f
  for(const [id,d] of Object.entries(endings))add('cat'+id,d.title,{
    hours:0,group:'The tenth life',hint:'Permanent. '+d.hint,disabled:id==='quilt'&&f.attic.length<9?'Find all nine lives':''
  },()=>{
    f.catLaw=id;f.pane='';c.log(d.text);c.mark('cat'+id,d.title)
  })
}
export function catSchool(c,add,p){
  if(c.f.catLaw!=='loft')return
  blushes.forEach((hint,i)=>{
    if(i===p.blush)return
    add('catSchool'+i,'Train '+hint.split(' · ')[0],{hours:1,group:'Pip’s school',hint:hint+'. One growth.',disabled:fatigue(c,p)?'Wake this runner first':''},()=>{
      p.blush=i;learn(c,p,1)
      c.log('Red demonstrates on a dead leaf. White demonstrates on Red. '+p.name+' tries it out on your thumb.')
    })
  })
}

// Copies a visible trait into a chosen donor slot. The other allele still
// passes on hidden. Use only unlocked donors. Keep both original parents.
export function foster(c,add,g){
  const f=c.f
  if(f.catLaw!=='quilt'||!g)return
  for(const [i,label] of ['frame','heart'].entries()){
    const alt=[...new Set(studs(f).filter(p=>!p.stamped&&!fatigue(c,p)&&p.rank).map(p=>i?p.kind%6:Math.floor(p.kind/6)))]
    for(const k of alt)if(!g.genes.some(z=>z[i]===k)){
      const name=(i?hearts:frames)[k]
      add('foster'+i+k,'Foster '+name+' '+label,{hours:0,group:'Pip’s quilt',cost:{mothDust:1},
        hint:'Replace the visible '+label+' only. Keeps the hidden trait. Clears any chosen lesson.'},()=>{
        const donor=studs(f).find(p=>!p.stamped&&!fatigue(c,p)&&p.rank&&(i?p.kind%6:Math.floor(p.kind/6))===k)
        g.genes[i?g.voice:g.body][i]=k;g.memory=''
        c.log(tag(donor)+' noses the little egg along the quilt. By the time it comes back it has learned a new '+label+'.')
      })
    }
  }
}
