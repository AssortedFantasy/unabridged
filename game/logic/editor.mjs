import {groups,tests,verbs,ends,describe,listing,textTest,imitate,matchScore} from './wheel.mjs'
export const names=['Oak','Ash','Elm','Rowan','Pear','Plum','Alder','Thorn']
export const broken=['pick:take','load:right','yes:left']
export const plain=['pick:take','give:give','load:right','yes:left']
const samples={
  broken:['The missing tooth',broken,'The first strip Tay gave you. It walks straight past the dock.'],
  plain:['Carrier',plain,'Collect, deliver, walk + with cargo, back empty.'],
  punch:['Boxer',['near:jab','ahead:right','yes:left'],'Close the distance, then jab. Keep in mind that you can cross sides.'],
  bell:['Metronome',['odd:ring','yes:wait'],'Ring on alternate beats.'],
  clear:['Uncut',[],'A clean strip for your own rules.']
}
export const manual=[
  'Read from the top on every beat. Only the FIRST matching rule runs. Always matches anything, so keep it last. If nothing fits, wait. A full strip holds twelve rules.',
  'A rule can test one or two things. Choose Invert before a test to require its absence. Choose Also test to require both. A rule ending changes your private lamp even if its command fails. Each run starts dark.',
  'Step + goes to higher stop numbers. Step − goes lower. A leap moves two stops and skips steam on the middle stop. A closed shutter blocks a leap through it. A leap or spring punch winds down the spring. Allow two other beats to wind it up, or one with the short-return spring.',
  'Bodies decide together from the same view. On rails A acts first over a contested parcel or tool. Bells have their effect after both bodies act. A second body can share your strip and test “second body” to find its part.',
  'Try a single beat. #3 means rule 3 ran. A dash means no rule matched. You can watch the next choice in Read sensors. Editing resets the test. It never changes a paid shift in progress.',
  'Strip A goes first. Set B to any slot, even the same slot as A. Only jobs with two bodies use B. B in a tournament is always the opponent. Each colour of wood is a separate save slot.'
].join('\n\n')
const idx=f=>f[f.editor.slot]
const active=f=>f.racks[idx(f)]
export function recordStrip(f,i,strip){
  f.undo={i,old:f.racks[i].slice()}
  f.racks[i]=strip.slice()
  f.s=null;f.panel=''
}
export function begin(f,slot){
  f.editor={slot,page:'list'}
}
const title=f=>'Strip '+f.editor.slot.toUpperCase()+' · '+names[idx(f)]
const draft=f=>{
  const e=f.editor
  return (e.at+1)+'. '+[...e.conds.map(textTest),e.page==='ops'?'':(e.neg?'no ':'')+'…'].filter(Boolean).join(' and ')+' → …'+(e.set?' · '+ends[e.set]:'')
}
export function editScene(f){
  const e=f.editor, strip=active(f)
  const intro=title(f)+' · '+strip.length+'/12'
  switch(e.page){
    case 'manual':return manual
    case 'cond':case 'category':case 'ops':return [intro,draft(f),e.page==='ops'?'Choose a command to finish. You can add a second test or a lamp ending first.':'Choose a test. Invert requires absence.',listing(strip)].join('\n\n')
    case 'confirm':return 'Replace '+names[e.to]+' with '+e.what+'?\n\n'+listing(e.strip)+'\n\nYou can undo the last edit.'
    case 'teacher':return lessonSummary(f)
    case 'move':return intro+'\n\nSelected · '+(e.at+1)+'. '+describe(strip[e.at])+'\n\n'+listing(strip)
    default:return intro+'\n\n'+listing(strip)+'\n\n'+(e.page==='list'?'First matching rule wins. Changes rewind your current test. The last edit can be undone.':'Each kind of wood holds a separate strip. A and B share changes if set to the same wood.')
  }
}
export function lessonSummary(f){
  return 'Wool’s copy · '+f.accuracy+' of '+Object.keys(f.memory).length+' distinct examples reproduced.\n\n'+listing(f.learned)+'\n\nWool looks for the simplest tests that separate your examples, then tries pairs. It uses the commonest remaining action as a last resort. The result can behave differently when it meets something new.'
}
export function teach(f,s,source){
  // Retain recent demonstrations; a correction replaces an earlier reading.
  const merged=new Map(Object.entries(f.memory))
  for(const [sample,op] of Object.entries(s.school[0])){
    merged.delete(sample);merged.set(sample,op)
  }
  f.memory=Object.fromEntries([...merged].slice(-96))
  f.sources[source]=true
  f.learned=imitate(f.memory)
  f.accuracy=matchScore(f.memory,f.learned)
}
export function editor(c,show){
  const f=c.f,e=f.editor,i=idx(f),strip=active(f)
  const list=()=>begin(f,e.slot)
  const change=(data,msg)=>{ recordStrip(f,i,data);list();c.log(msg) }
  const page=(key,msg)=>{e.page=key;c.log(msg)}
  const add=(id,label,hint,run,disabled='',group='Strip editor')=>show(id,label,hint,run,disabled,group)
  function offer(data,what,to=i){
    e.to=to;e.strip=data.slice();e.what=what
    page('confirm','You set the trimming knife on the line.')
  }
  function cut(at,replace=false){
    Object.assign(e,{at,replace,set:'',conds:[],neg:false})
    page('cond','Choose a test for rule '+(at+1)+'.')
  }
  function choose(k){
    e.conds.push(e.neg?'!'+k:k)
    e.neg=false
    page('ops','Now choose what happens. '+draft(f))
  }
  if(e.page==='list'){
    add('close','Finish editing','Return to the job.',()=>{f.editor=null;c.log('You thread '+names[i]+' through the reader.')})
    const full=strip.length>=12?'All twelve rules in use.':''
    add('top','Add a rule at the top','The first matching rule wins.',()=>cut(0),full)
    if(strip.length) add('tail','Add a rule at the end','Use for fallbacks. Rules below Always never run.',()=>cut(strip.length),full)
    if(strip.length) add('select','Change an existing rule','Move, replace, insert or delete a rule.',()=>page('select','Which tooth?'))
    add('slots','Choose another strip','Eight slots. Changes save immediately.',()=>page('slots','You spread the strips on the worktop.'))
    add('copy','Copy this strip to another slot','Make a spare before experimenting.',()=>page('copy','Choose a destination. You can inspect the copy before replacing anything.'))
    add('samples','Load a pattern','See the examples and any work Wool has learned from you.',()=>page('samples','You open the tin of patterns.'))
    if(f.undo) add('undo','Undo last edit to '+names[f.undo.i],'Restores the last changed slot, including replacement by a pattern.',()=>{
      const u=f.undo
      f.racks[u.i]=u.old; f.undo=null; f.s=null;c.log('The cuttings fit back into '+names[u.i]+'.')
    })
    add('manual','How to read a strip','Timing, memory, motion and crews.',()=>page('manual','Tay turns up a dog-eared page in a grubby booklet.'),'','Help')
    return
  }
  add('cancel','Back to strip','Cancel any unfinished changes.',()=>{list();c.log('You set down the knife.')})
  const group='Rules'
  if(e.page==='select') strip.forEach((r,j)=>add('row'+j,(j+1)+'. '+describe(r),'Select this rule.',()=>{e.at=j;page('move','Selected rule '+(j+1)+'.')},'',j<6?group:'Rules 7–12'))
  if(e.page==='move'){
    const n=e.at, data=strip.slice()
    const move=j=>{data.splice(j,0,...data.splice(n,1));change(data,'Rule moved to '+(j+1)+'.')}
    add('replace','Replace this rule','Leave its priority unchanged.',()=>cut(n,true))
    if(strip.length<12) add('insert','Insert above this rule','Keep all existing rules.',()=>cut(n))
    if(n>1) add('fore','Move to first','Highest priority.',()=>move(0))
    if(n>0) add('up','Move up one','Raise priority.',()=>move(n-1))
    if(n<data.length-1) add('down','Move down one','Lower priority.',()=>move(n+1))
    add('remove','Remove this rule','Undo is available after deletion.',()=>{data.splice(n,1);change(data,'A little curl of wood falls to the floor.')})
  }
  if(e.page==='slots'||e.page==='copy') names.forEach((name,j)=>{
    const copying=e.page==='copy'
    add('wood'+j,(copying?'Copy to ':'Use ')+name+' · '+f.racks[j].length+' rules',listing(f.racks[j]),()=>{
      if(copying) return offer(strip,names[i],j)
      f[e.slot]=j; f.s=null;list();c.log('Strip '+e.slot.toUpperCase()+' set to '+name+'.')
    },j===i?'Current slot.':'','Strip cabinet')
  })
  if(e.page==='samples'){
    for(const [id,[name,r,hint]] of Object.entries(samples)){
      if(id==='plain'&&!f.wins.cradle) continue
      add('pattern'+id,name,hint,()=>offer(r,name))
    }
    if(f.learned.length) add('teacher','Wool’s own work','Inspect the last strip learned from your runs.',()=>page('teacher','Wool feeds a strip back out, still warm.'))
    if(f.free&&f.apprentice)add('keepsake','The pupil’s gift · '+f.apprentice.name,'A copy of the first lesson Wool passed, kept even as Wool learns new rules.',()=>offer(f.apprentice.strip,'The pupil’s gift'),'','Gifts')
  }
  if(e.page==='teacher') add('imitate','Make a copy of Wool’s strip','Put the learned rules in this slot.',()=>offer(f.learned,'Wool’s work'))
  if(e.page==='confirm') add('yes','Replace '+names[e.to],'Keep one undo.',()=>{
    recordStrip(f,e.to,e.strip);list();c.log('Cut '+names[e.to]+' to the new pattern.')
  })
  if(e.page==='cond'||e.page==='category'){
    add('not',e.neg?'Remove inversion':'Invert next test','Require a sensor to be off instead of on.',()=>{
      e.neg=!e.neg;c.log(e.neg?'The next test is inverted.':'Inversion removed.')
    })
    if(e.page==='cond'){
      if(!e.conds.length&&!e.neg) add('testyes','Always','Unconditional fallback.',()=>choose('yes'))
      for(const [k,[label,words]] of Object.entries(groups)) add('group'+k,label,Object.values(words).map(a=>a[0]).join(', '),()=>{
        e.category=k;page('category','Choose a test from '+label.toLowerCase()+'.')
      },'','Test category')
      for(const k of ['pick','give','load','fit','jam','call','stop','lit']) add('test'+k,(e.neg?'No ':'')+tests[k][0],tests[k][1],()=>choose(k),'','Common tests')
    }else{
      add('other','Change test category','Keep the rest of this rule.',()=>page('cond','You compare the gauges.'))
      for(const [k,[label,hint]] of Object.entries(groups[e.category][1])) add('test'+k,(e.neg?'No ':'')+label,hint,()=>choose(k),'',groups[e.category][0])
    }
  }
  if(e.page==='ops'){
    if(e.conds.length===1&&e.conds[0]!=='yes') add('and','Also test …','Both conditions must hold.',()=>page('cond','Choose a second test.'))
    for(const [k,v] of Object.entries(ends)) add('set'+k,(e.set===k?'Remove ending · ':'End by · ')+v,'Applies on this rule only. Choose the command afterwards.',()=>{
      e.set=e.set===k?'':k;c.log(draft(f))
    })
    for(const [k,[label,hint]] of Object.entries(verbs)) add('do'+k,label,hint,()=>{
      const rule=[e.conds.join('&'),k,e.set].filter(Boolean).join(':')
      const data=strip.slice()
      data.splice(e.at,e.replace?1:0,rule)
      change(data,'Rule '+(e.at+1)+' · '+describe(rule)+'.')
    },'',k in {jab:1,hook:1,brace:1,punch:1}?'Bouts':k==='jump'||k==='back'?'Leaps':'Commands')
  }
}
