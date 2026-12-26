// Optional literal readings. A caption describes a current sense or a
// manipulated surface. It does not recommend a move or show unseen gates.
// Snapshots are measurements. Restoring the player's position is separate.
import {anchors,ids,edgeOf,tier,compass,faces,view,read,signs,bits,range,join,pressure,scribe,frame,mod} from './base.mjs'
import {seams,seeDeep} from './ribbon.mjs'
import {needles,needles2,goals} from './hard.mjs'
import {tones,seams as targets,combine,food,mirror} from './soft.mjs'

const triad=['circle','triangle','square']
const ordinary=['faint','near','strong']
const parts={
 otZero:'The slit',otRim:'The circumference',otTooth:'Teeth',otPair:'The two surfaces',
 otKnee:'Hollow joint',otHiss:'Two waves',otCut:'Membrane',otLash:'Absorption',
 otVane:'Three projections',otBody:'Moving points',otCavity:'Three pits',otBelow:'Intersection',
 otSpace:'Distance',otNadir:'Point',outsideUmbra:'The other walker'
}
const part=k=>parts[anchors[k]?.where||k]||k
const trits=v=>[...v].map(k=>triad[Number(k)]).join(', ')
const plain=k=>[...k].map(g=>({'○':'circle','△':'triangle','□':'square','●':'solid circle',
  '▲':'solid triangle','■':'solid square','◆':'filled diamond','◈':'double diamond','◁':'left','▷':'right','↻':'turn','↺':'counterturn',
  '→':'right','←':'left','↑':'up','↓':'down','·':'dot','⊕':'cross','⊞':'grid','⊙':'point','≈':'waves','∴':'triad','⊿':'angle','≀':'fold',
  '∥':'parallel','⬡':'hexagon','⊗':'intersection','◇':'open diamond','│':'bar','＋':'plus','−':'minus','×':'crossing','⟲':'back','⇆':'across','⇄':'exchange','◎':'ring','∶':'pair','↷':'right turn','↶':'left turn','⤵':'down'}[g]||g)).join(' ').replace(/\s+/g,' ').trim()
const universal={
 exit:'Leave by the last opening',rise:'Return to the circumference',join:'Make contact',reset:'Restore this layer',
 further:'Descend one layer',undo:'Go back one change',unwrite:'Restore previous outer material',press:'Transfer impression in steps of nine',
 incise:'Open the cut on the circumference',reverse:'Undo last outer movement',clear:'Clear three marks',through:'Pass through',
 turn:'Turn',first:'Turn the left pair',last:'Turn the right pair',ends:'Turn the outside pair',
 prev:'Left',next:'Right',down:'Turn backward',reverseHand:'Reverse direction of reading',
 skip:'Forward three',unskip:'Back three',long:'Forward nine',short:'Back nine',trade:'Exchange with the point nine further on',
 full:'Nine by nine',ledger:'Traces and cuts',close:'Return to surface',draw:'Trace a sequence',repeat:'Repeat sequence',opposite:'Trace inverse sequence from here',
 save:'Take impression of whole surface',clearField:'Clear all 81 marks',print:'Place marks by coordinate',transpose:'Exchange axes',shear:'Incline rows',
  drift:'Moving traces',startTide:'Release three traces',quiet:'Change whether the traces move',resetTide:'Restore three traces',
  beat:'Advance traces once',count:'Advance traces nine times',stay:'Turn material under still traces',hand:'Inherited movement',
 pulse:'Move once',run:'Move ten times',back:'Reverse one operation',reseed:'Restore the origin',tracks:'Toggle traces',
 mute:'Disconnect from roads',fold:'Raise a fold',scaleUp:'Three times larger',scaleDown:'Three times smaller',
 scope:'Three cross sections',blank:'Return to zero distance',contact:'Touch the stationary point',echo:'Touch the moving point',
 wait:'Stay while the surface advances',drop:'Take a cross section',spin:'Rotate coordinates',mirror:'Reverse scale order',invert:'Invert all scales',swell:'Shift the levels',homing:'Return to this imprint',
 still:'Touch the point',thread:'Extend to roads',unthread:'Withdraw from roads',vane:'Return to three projections',space:'Return to distance',
 loose:'Let the indentation go',under:'Enter intersection',arc:'Enter distance',null:'Enter point',divide:'Draw apart',flip:'Reverse the two faces'
}
const keys={
  otTooth:{l:'Left',r:'Right',x:'Apply pressure',backlash:'Reverse pressure',still:'Hold the point and press'},
  otPair:{l:'Left',r:'Right',u:'Up',d:'Down',rotate:'Rotate dark square',swap:'Exchange positions'},
  otKnee:{x:'Advance',r:'Turn right',l:'Turn left',u:'Turn up',d:'Turn down',hinge:'Turn about the joint',shield:'Advance through the seam'},
  otHiss:{x:'Let both waves move',r:'Add to wave moving right',l:'Add to wave moving left',r2:'Two to right wave',l2:'Two to left wave',reflect:'Exchange layers'},
  otCut:{turn:'Reverse movement of strips',rotate:'Rotate the membrane',tear:'Draw down the middle'},
  otLash:{x:'Blank impression',pause:'Draw the point backward',turn:'Reverse upper tissue'}
}
function name(c,k,label){
  if(keys[c.at]?.[k])return keys[c.at][k]
  if(universal[k])return universal[k]
  if(k.startsWith('into')||k.startsWith('face'))return 'Enter '+part(k.slice(4)).toLowerCase()
  if(k.startsWith('read')&&c.at==='otLash')return 'Impress '+c.item(k.slice(4)).name
  if(k.startsWith('mouth')&&c.at==='otRim')return 'Return to '+c.place(k.slice(5)).name
  const m=k.match(/^([a-z]+)([0-9]+)$/)
  if(m){
    const i=Number(m[2])
    const text={
      grade:'Return to layer '+(i+1),dot:'Impress '+(i+1),row:'Move row '+(i+1),col:'Move column '+(i+1),catch:'Touch trace '+(i+1),
      echo:'Restore impression '+(i+1),empty:'Discard impression '+(i+1),mouth:'Follow pit '+(i+1),carry:'Connect road to pit '+(i+1),
      drift:['Right','Down','Left','Up'][i],set:i===1?'Turn forward':'Turn backward',feed:'Change material in pit '+(i+1),
      hold:'Hold point '+(i+1),pivot:'Rotate point '+(i+1),plus:'Increase coordinate '+(i+1),minus:'Decrease coordinate '+(i+1),
      aim:'Observe '+part(ids[i]),clamp:'Preserve projection '+(i+1)
    }
    if(text[m[1]])return text[m[1]]
  }
  return plain(label)
}
export function captions(c,add){
  return c.f.audio?(k,label,opts,run)=>add(k,name(c,k,label)+'   '+label,{...opts,group:parts[c.at]+' · '+opts.group},run):add
}
function surface(c){
  const f=c.f,k=edgeOf(c.at)
  if(k){
    const s=f.boards[k]
    const curr=part(k)+' · layer '+(s.grade+1)+' · '+tier(f,k)+' complete.'
    let situation=''
    if(k==='tooth')situation='Tip '+(s.at+1)+', facing '+(s.h===1?'right':'left')+'. Fixed · '+needles[s.grade]+'. Moving · '+s.row.join('')+'.'
    if(k==='pair'){
      const q=needles2[s.grade],p=a=>a.map(n=>n+1).join(',')
      situation='Column, row from top left. Circle '+p(s.a)+' → '+p(q.aim[0])+'. Square '+p(s.b)+' → '+p(q.aim[1])+'. Obstructions · '+q.walls.map(p).join(' / ')+'.'
    }
    if(k==='knee'){
      const g=goals[s.grade][s.hits]
      situation='Face and upper axis numbered 1 to 3. '+s.r.join('')+' · '+s.fwd+' / '+s.up+(g?' → '+g[0].join('')+' · '+g[1]+' / '+g[2]:'')+'.'
    }
    if(k==='hiss')situation='Rightward · '+s.a.join('')+'. Leftward · '+s.b.join('')+'. Combined · '+combine(s).join('')+' → '+tones[s.grade]+'.'
    if(k==='cut'){
      const asRows=v=>range(s.n).map(i=>v.slice(i*s.n,(i+1)*s.n)).join(' / ')
      situation=(s.how>0?'Strips move right or down.':'Strips move left or up.')+' '+asRows(s.arr.join(''))+' → '+asRows(targets[s.grade])+'.'
    }
    if(k==='lash')situation='Impression point '+(s.p+1)+'. Upper · '+s.row.join('')+' → '+food[s.grade]+'.'+(s.grade?' Lower · '+s.skin.join('')+' → '+mirror[s.grade]+'.':'')
    return curr+' '+situation
  }
  if(c.at==='otZero')return 'Upper marks · triangle, square, triangle. Lower marks · '+trits(f.roll)+'. Circle 0, triangle 1, square 2.'
  if(c.at==='otRim'){
    const nearby=ids.find(q=>anchors[q].code===view(f,3).join(''))
    return 'Point '+f.p+' of 0–80. Reading '+(f.hand>0?'forward':'backward')+'. Left, centre, right · '+trits(view(f,3))+'.'+(nearby?' Opening · '+part(nearby)+'.':'')
  }
  if(c.at==='otVane')return 'Column '+f.grid.pos%9+', row '+Math.floor(f.grid.pos/9)+'. '+triad[f.axis[f.grid.pos]]+'.'
  if(c.at==='otBody')return 'Passage '+f.flight.n+'. Positions · '+f.flight.rays.map(p=>p.at%9+', '+Math.floor(p.at/9)).join(' / ')+'.'
  if(c.at==='otCavity')return 'Last three · '+trits(f.matter.stream.slice(-3))+'.'
  if(c.at==='otSpace')return 'Position · '+f.world.at.join(', ')+'. Stride '+3**f.world.exp+'.'
  return parts[c.at]+'.'
}
export function sense(c,body){
  const f=c.f
  const h=f.held
  return join([f.audio?surface(c):'',body,h?('│ '+faces[h.at]+' │\n'+h.text):''])
}
export function measures(c,add,scene){
  const f=c.f
  const put=scribe(add,'·∶·')
  put('audio',f.audio?'○ △ □':'Aa',()=>{
    f.audio=!f.audio;c.log(f.audio?surface(c):faces[c.at])
  },f.audio?'Symbols only':'Add literal readings of the surfaces and controls.')
  if(f.entered){
    if(f.held)put('release',f.audio?'Release the held reading':'│ ×',()=>{f.held=null;c.log('│　·')})
    else put('pin',f.audio?'Hold this reading beside the next':'││',()=>{
    f.held={at:c.at,text:join([f.audio?surface(c):'',scene(c)])}
      c.log('│ '+faces[c.at]+' │')
    },f.audio?'A frozen reading for comparison. Positions and results are unaffected.':'│　…　│')
  }
}
