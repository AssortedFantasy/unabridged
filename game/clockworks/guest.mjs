// Facing guests contribute one condition and one response. The resulting
// ordinary strips remain valid for the Short Line. The picking hand has
// its own seven-column reader, interpreting different physical sensors.
export const guests=['Clee','Nim','Bas','Viola','Martha','The porter']
const patterns=[
  ['fit','ripe','can fit','back','double turn in place','leap − / dive'],
  ['load','mice or stump','carrying','left','turn left','step −'],
  ['!load','clean','empty','fit','pick right','fit / hook'],
  ['call','spring','call here','ring','stake in place','ring'],
  ['lit','lamp on','lamp on','jump','bird right','leap + / rise'],
  ['yes','always','always','right','turn right','step +']
]
const tests=(i,t,b)=>[t.f,t.m||t.s<0,!t.m&&t.s>=0,t.s===0,b.lit,true][i]
const commands=['D0','T-1','P1','S0','C1','T1']
const order=(k,x)=>patterns.findIndex(p=>p[k]===x)
const tags={on:'light lamp',off:'darken lamp',flip:'toggle lamp'}
export function decideHand(b,rules){
  const t=b.trees[b.q]
  for(const [i,line] of rules.entries()){
    const [cond,verb,write]=line.split(':')
    if(!tests(order(0,cond),t,b))continue
    if(write)b.lit=write==='flip'?!b.lit:write==='on'
    return {code:commands[order(3,verb)],why:'#'+(i+1)}
  }
  return {code:'J0',why:'wait'}
}
function phrase(line,off=0){
  const [cond,verb,set]=line.split(':')
  return patterns[order(0,cond)][1+off]+' → '+patterns[order(3,verb)][4+off]+(set?' · '+tags[set]:'')
}
export const program=rules=>rules.map((line,i)=>(i+1)+'. '+phrase(line)).join('\n')||'No rules yet.'
function sample(h){
  return [patterns[Number(h.chairs[0])][0],patterns[Number(h.chairs[3])][3],h.ending].filter(Boolean).join(':')
}
export function lessonView(h){
  const next=sample(h)
  return (h.name||'The seventh guest')+' · '+h.lessons.length+'/8 lessons\n\n'+program(h.lessons)+'\n\nSeat 1 decides when. Seat 4 shows how. Exchange places at dinner to make other rules. Read from the top and obey only the first match. With no match the hand waits. At the Six Trees, mount these lessons in place of a colour strip.\n\nNext lesson at the trees · '+phrase(next)+'\nAt the Short Line · '+phrase(next,1)+'\n\n'+guests.map((x,i)=>x+' · '+patterns[i][1]+' / '+patterns[i][4]).join('\n')
}
export function teachHand(c,act,add){
  const h=c.f.hen
  if(h.page==='table'){
    act('teach','Invite the seventh guest to work',()=>{
      if(!h.lessons){
        h.lessons=[];h.ending=''
        c.log('The chair creaks. The hand remembers. The little girl took the dining chair to reach the window. She left it in the yard, over the hatching egg. When the hen grew, the chair grew too. The iron held.\n\n“Ask,” says Mina to her daughter. Suse holds out one little finger. The guest takes hold. “Will you stay with us?” It points at the six guests in turn. It would like something to do.')
      }else c.log('A scrap of paper is pushed along the cloth.')
      h.page='teaching'
    },'Use the guests in seats 1 and 4 to teach work at the Six Trees and on the Short Line.','',0,'A living hand')
    return
  }
  const next=sample(h)
  act('leave','Return to the seating plan',()=>{h.page='table';h.first=-1;c.log('The guests rise politely.')})
  for(const above of [false,true])act(above?'top':'bottom',(above?'Teach first · ':'Teach last · ')+phrase(next),()=>{
    if(above)h.lessons.unshift(next);else h.lessons.push(next)
    h.ending='';c.log('The guest tries the movement on the rim of a plate. '+phrase(next)+'.')
  },phrase(next,1)+' on the Short Line.',h.lessons.length>=8?'Eight rules already.':'')
  if(h.lessons.length){
    act('drop','Forget the last rule',()=>{h.lessons.pop();c.log('The thumb unfolds.')})
    act('lift','Forget the first rule',()=>{h.lessons.shift();c.log('The forefinger straightens.')})
  }
  for(const [key,name] of Object.entries({...tags,none:'leave lamp alone'}))act(key,name,()=>{
    h.ending=key==='none'?'':key;c.log('After the next lesson · '+name+'.')
  },'Only the next lesson. The lamp starts dark.','',0,'End a rule')
  add('dineName','Give the guest a name',{group:'A living hand',hours:0,input:{label:'A name of your own',initial:h.name||'Seven',limit:24}},answer=>{
    h.name=answer||'Seven';c.log('The fingers copy “'+h.name+'” in spilled salt.')
  })
}
