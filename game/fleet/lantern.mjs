// Lantern programmes use the three faces the family has licensed.
// Other scenes always turn back to their original partners. Numbers in the
// target rows below are positions in alphabet(), not actual scene letters.
import {wallet} from './clock.mjs'
export const lantern=()=>({plates:{},pick:'',act:0})
const family=[['free','Els','K','B'],['fen','Kip','W','A'],['ruin','Till','D','M']]
const signals=[
  {
    name:'Catch the late mail',
    reason:'Fog on the shore road. A watchman has to wave the coach across on a particular beat. He can only see the middle pane until the coach clears the trees.',
    views:['012','?5?','120'],
    success:'The driver stops with the wheels a foot from the landing edge. A hand comes up out of the fog and draws the chain across. The last coach has made the boat.'
  },
  {
    name:'The hand at the window',
    reason:'Bea sees a light in a dark house. Flashes in groups of three. A shutter cutting in across the third pane. Edna knows the answer. She used to flash it back from the attic when their mother had her in by seven.',
    views:['045','???','?23','???','0?1'],
    success:'A hand appears, pulls the blind up. “How much longer before you call on your mother?” Bea and Edna fall about laughing. Then Edna starts to cry.\n\nThe house was pulled down twenty years ago. They agree to keep an eye out for it on the road.'
  },
  {
    name:'The van behind us',
    reason:'A small house is following the vans. It walks on four short iron legs. The two windows are just the size of Bea’s lantern. It asks for the same two pictures at the beginning and at the end.',
    views:['03','??','25','??','??','??','03'],
    success:'Edna waves the house ahead. In its long shadow the horses break into a trot. Every carter on the road knows the lamp in the little kitchen, even the ones who had no kitchen of their own.'
  }
]
const available=(r,k)=>family.find(x=>x[0]===k)
const letter=(r,k)=>available(r,k)[r.cast[k]==='author'?2:3]
const back=(r,k)=>available(r,k)[r.cast[k]==='author'?3:2]
const names=['free','fen','ruin']
const letters=r=>names.map(k=>letter(r,k)).join('')+names.map(k=>back(r,k)).join('')
const fixed={A:'W',W:'A',K:'B',B:'K',M:'D',D:'M'}
const translate=(text,l)=>[...text].map(k=>l[k]||'?').join('')
function projection(c){
  const r=c.f.fair,h=c.f.magic,programme=signals[h.act],l=letters(r)
  let row=translate(programme.views[0],l),ok=true
  const lines=programme.views.map((template,i)=>{
    const target=translate(template,l)
    const hit=[...target].every((k,j)=>k==='?'||row[j]===k)
    ok&&=hit
    const line=i+' · '+row+' / '+target+' '+(hit?'✓':'×')
    row=[...row].map(k=>h.plates[k]||fixed[k]).join('')
    return line
  })
  return {lines,ok}
}
export function lanternScene(c){
  const r=c.f.fair,h=c.f.magic
  const notes=family.filter(([k])=>r.cast[k]).map(([k,who])=>who+' · '+letter(r,k)+' → '+(h.plates[letter(r,k)]||back(r,k))).join(' / ')
  const about='A apple ↔ W wolf · B boxers ↔ K kiss · D drums ↔ M moon.\nA child who reworks the original lends its face. A child who takes the original home lends the other face. Set a new reverse for any lent face. These changes also affect local and through shows.'
  if(!r.printed)return about+'\n\n'+notes+'\nFamily night unlocks the coach lantern.'
  if(h.act>=signals.length)return about+'\n\n'+notes+'\n\nThe walking house follows your company at night. Occupied mail arriving from 18h to 05h earns two extra coin.'
  const g=signals[h.act],p=projection(c)
  return g.name+'\n'+g.reason+'\n\n'+about+'\n'+notes+'\n\nEach beat flips every picture at once. The other three still flip normally. No brake. Match the right side at each beat. ? takes any picture.\nBeat · projected / required\n'+p.lines.join('\n')
}
export function lanternActions(c,add){
  const r=c.f.fair,h=c.f.magic
  add('fairBack','Back to the vans',{hours:0},()=>{c.f.page='fair';h.pick=''})
  for(const [k,who] of family)if(r.cast[k]){
    const a=letter(r,k)
    add('lamp'+a,who+' · change the back of '+a,{hours:0,group:'Reverse plates'},()=>{h.pick=a})
  }
  if(h.pick)for(const k of 'AWBKDM'){
    add('show'+k,h.pick+' → '+k,{hours:0,group:'New reverse'},()=>{
      h.plates[h.pick]=k;c.log('The picture behind '+h.pick+' is now '+k+'.');h.pick=''
    })
  }
  if(Object.keys(h.plates).length)add('lampClear','Restore the ordinary pairs',{hours:0,group:'Reverse plates'},()=>{
    h.plates={};h.pick='';c.log('The original pictures are back in their frames.')
  })
  if(r.printed&&h.act<signals.length){
    add('project','Play the lantern on the road',{hours:2,disabled:projection(c).ok?'':'Match every beat first.',hint:'Pay from the gate goes to the company.'},()=>{
      c.log(signals[h.act++].success)
      wallet(c.f,5);c.xp('lore',2)
      if(h.act===signals.length){
        c.mark('lantern','Brought a walking house into the coach lines')
        c.log('Occupied mail arrivals between 18h and 05h earn two more company coin.')
      }
    })
  }
}
