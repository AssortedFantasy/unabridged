import {ring,town,flag,choose,phrase,writ,paragraphs,list,townsOf} from './dominions.mjs'
const fates={
  aunt:['Call Ivet by name','Take her down out of the armour. Adopt the office of her aunt.','By the sixth time you say it, it is a child’s name, and the great gold suit, which was fitted to a god, no longer fits. You tuck Ivet in the crook of your arm. She holds her hand very still under the mare’s nose. You can feel the smile coming on before it gets to her face.','truceGlove','Got a god out of her armour'],
  reins:['Take the reins yourself','Cut Ivet loose with the last girth and ride as her successor.','Before the severed leathers can touch the grass, a white tent opens below them. The queen has been waiting to catch a falling god. You step up onto the bare back of the mare. The rush of the air strips away the months you thought you had left to learn to ride.','truceRein','Rode the mare of the Sorrel Sea'],
  wild:['Open your hand','Let the mare choose her own road. Give Ivet to the three envoys.','The mare stands for a long time deciding between two blades of grass. She has never done this before. By the time she picks one, a council of three nations has washed Ivet’s face, disagreed on her bedtime and set up two rival schools.','truceSwitch','Gave the mare her head']
}
export function settlement(f){
  return paragraphs([
    phrase(f),writ(f.d),
    f.end?'The printer’s last plate · '+fates[f.end][4]+'.':'The god slides down one strap at a time. You have a moment to decide who will ride.',
    f.held+'/12 blows held · '+f.heard+' voices · '+f.cut+' cuts. Lost · '+list(ring.filter(i=>f.hits[i]===2).map(i=>town[i]))+'.'
  ])
}
export function destiny(c,add){
  const f=c.f,a=choose(add,'The rider')
  if(f.end)return
  for(const [k,[label,hint,text,id,mark]] of Object.entries(fates)){
    a(k,label,hint+' Receive '+c.item(id).name+'. Permanent.',()=>{
      f.end=k;c.give(id);c.give('coin',f.held);c.xp('heart',3);c.mark(k,mark)
      if(f.held===12)c.mark('perfect','Kept every town of the mare whole')
      if(townsOf(f.d,3).length===6)c.mark('free','United all six towns under their own flags')
      c.log(text+'\n\nThe printer counts out '+f.held+' coin. He has reset the date and left a space below the signatures for the mark of the mare.')
    },k==='aunt'&&f.heard<6?'Hear six voices.':k==='reins'&&f.cut<5?'Cut five straps.':'',2)
  }
}
