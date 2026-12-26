// One pass through the reed, a list of four-wide rows per gate. Dots are
// real vacancies. A hold can add a row. Nothing ever falls off the register.
export const lanes='ABCD'
export const modes=[
  ['', 'Cross', 'Exchange two neighbours on every row.'],
  ['+', 'Rise', 'Smaller number on the left. A dot counts as 5.'],
  ['-', 'Sink', 'Larger number on the left. A dot counts as 5.'],
  ['~', 'Odd', 'Exchange on rows 1, 3, 5 and so on.'],
  [':', 'Even', 'Exchange on rows 2, 4, 6 and so on.'],
  ['H', 'Hold', 'Delay one shaft by one row. A dot fills its first place.']
]
export const freshReed=()=>({tape:[],mode:'',panel:'',trace:false})
export const show=rows=>rows.join(' / ')
export const ink=tape=>tape.join(' ')||'straight through'
export function parse(s) {
  const raw=s.toUpperCase().replace(/[\s,]/g,'')
  const parts=raw.match(/H[A-D]|[+~:\-]?[ABC]/g)||[]
  return parts.join('')===raw ? parts : null
}
function gate(rows,token) {
  const i=lanes.indexOf(token.at(-1)),op=token.slice(0,-1)
  let tail='.'
  const result=rows.map((row,b)=>{
    const a=[...row],left=+(a[i]==='.'?5:a[i]),right=+(a[i+1]==='.'?5:a[i+1])
    if(op==='H') [tail,a[i]]=[a[i],tail]
    else if(!op||op==='+'&&left>right||op==='-'&&left<right||op==='~'&&!(b%2)||op===':'&&b%2)
      [a[i],a[i+1]]=[a[i+1],a[i]]
    return a.join('')
  })
  if(tail!=='.')result.push('.'.repeat(i)+tail+'.'.repeat(3-i))
  return result
}
export const run=(rows,tape)=>tape.reduce(gate,rows)
export function read(reed,rows,max) {
  let out='Reed '+reed.tape.length+'/'+max+'   '+ink(reed.tape)
  if(reed.trace){
    let list=rows
    for(const token of reed.tape) {
      list=gate(list,token)
      out+='\n'+token+' → '+show(list)
    }
  }
  return out
}
export function editor(c,add,reed,rows,max,tools=6) {
  const {f}=c
  const change=(id,name,hint,fn,disabled='',input,group='Reed')=>
    add(id,name,{hours:0,hint,disabled,group,input},fn)
  function load(tape){
    if(!tape)return c.log('The reed refuses that cut. Use A, B or C with an optional sign, or H followed by A, B, C or D.')
    if(tape.length>max)return c.log('There is room here for '+max+' gates. Your old cut remains in place.')
    if(tape.some(t=>!modes.slice(0,tools).some(([m])=>m===t.slice(0,-1))))return c.log('This frame takes '+modes.slice(0,tools).map(k=>k[1]).join(', ')+' only.')
    reed.tape=tape;reed.panel=''
    c.log(ink(tape)+' → '+show(run(rows,tape)))
  }
  if(reed.panel){
    change('back','Back to the reed','',()=>{reed.panel='';c.log('You swing the reed within reach.')})
    if(reed.panel==='book'){
      for(let i=0;i<3;i++){
        const s=f.book[i]
        change('save'+i,'Copy to strip '+(i+1),s?'Replaces '+s.name+' · '+ink(s.tape):'Empty strip',str=>{
          f.book[i]={name:str||'Strip '+(i+1),tape:[...reed.tape]}
          c.log('You cut '+ink(reed.tape)+' into strip '+(i+1)+'.')
        },'',{label:'Strip name',initial:s?.name||'Strip '+(i+1),limit:26})
        if(s)change('load'+i,'Fit '+(i+1)+' · '+s.name,'Replace current cut with '+ink(s.tape),()=>load([...s.tape]))
      }
    }else modes.slice(0,tools).forEach(([m,name,hint],i)=>{
      change('mode'+i,name+(m?' ('+m+')':''),hint,()=>{reed.mode=m;reed.panel='';c.log(name+'. '+hint)})
    })
    return
  }
  const [op,name,hint]=modes.find(m=>m[0]===reed.mode)
  for(let i=0;i<(op==='H'?4:3);i++){
    const token=op+lanes[i]
    change('add'+lanes[i],token+' · '+name+' '+lanes.slice(i,i+(op==='H'?1:2)),hint,()=>load([...reed.tape,token]),
      reed.tape.length>=max?'Reed full':'',undefined,'Fit a gate')
  }
  if(tools>1)change('mode','Change gate type',modes.slice(0,tools).map(m=>m[1]).join(' · '),()=>{reed.panel='mode';c.log('Choose how the next gates should work.')})
  if(reed.tape.length){
    change('undo','Lift last gate','Remove '+reed.tape.at(-1),()=>load(reed.tape.slice(0,-1)))
    if(reed.tape.length>1)change('clear','Clear the reed','Remove all gates.',()=>load([]))
    change('trace',reed.trace?'Fold up the diagram':'Trace every gate','See the rows after each gate.',()=>{
      reed.trace=!reed.trace;c.log(reed.trace?'A boy drops a handful of marbles down a model of the chutes.':'You fold up the layers of horn.')
    })
  }
  change('cut','Write the whole strip',modes.slice(0,tools).map(([k,n])=>n+' '+k+'A').join(' · ')+'. Spaces and commas are optional.',s=>load(parse(s)),
    '',{label:'Gates, left to right',initial:reed.tape.join(' '),limit:60})
  if(f.best.first)change('book','Three spare strips','Name, save or fit a cut anywhere in the Drop House.',()=>{
    reed.panel='book';c.log('The strips hang beside the door on an old spur.')
  })
}
