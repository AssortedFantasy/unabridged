import {here,id,tier,title,code,room} from './atlas.mjs'
import {edge,around,dirs,direction,type,depth,locks,spread,outlet,toggle,keys,stateText,lifts,label,chart,plan} from './stone.mjs'
import {section,page,join,put,pressure,hit,stride,riskText,mood} from './base.mjs'
import {on,worn,wake} from './goods.mjs'

const index=(c,d)=>around[here(c)][d]
export const power=c=>1+Math.floor((c.trait('dig')*2+c.trait('might')+c.rank('craft')+Number(c.has('knife')))/3)
const force=(c,k)=>k==='briar'&&on(c,'Saw') || k==='hinge'&&on(c,'Hoof') || k==='glass' && c.trait('might')>=4
const canFloat=c=>on(c,'Shoe') || c.wears('ctLine') || c.trait('speed')>=4
export const free=(c,a,b,k)=>k==='open'||k==='gap'&&(c.f.bridges[edge(a,b)]||canFloat(c))
function headings(c,n,m,x) {
  const f=c.f,k=type(f,n,m)
  return [f.dams[edge(n,m)]?'Sluice shut':'',stateText(x),riskText(c,m,x),
    k==='gap' && !free(c,n,m,k)?'Needs a crossing':'',f.seen.includes(m)?'visited':'unvisited'].filter(Boolean).join(' · ')
}
export function directions(c,add,field) {
  const a=here(c),f=c.f
  for(const [i,b] of around[a].entries()) {
    if(b<0)continue
    const k=type(f,a,b)
    const step=free(c,a,b,k)
    const prefix=step?dirs[i]:locks[k]+' '+dirs[i].toLowerCase()
    const hint=headings(c,a,b,field[b])
    const goal=f.seen.includes(b)||f.survey.includes(b)||step||on(c,'Throat')?title(b):code(b)
    add('go'+i,prefix+' · '+goal,{group:'Paths',hours:step?1:0,hint:(step?'':'Inspect or excavate. Once across · ')+hint},()=>{
      if(!step) {
        f.dir=i
        return page(c,'wall','I put my palm against the obstruction. '+title(b)+' is on the other side.')
      }
      if(k==='gap'||i>=4)wake(c,'cross')
      c.log([ 'I follow the north wall.', 'I turn to the east.', 'I follow the slope south.', 'I bear west.', 'I pull myself up.', 'I climb down.'][i])
      stride(c,b,field)
    })
  }
}
export function fieldText(c,field) {
  const f=c.f,n=here(c)
  if(f.panel==='map')return chart(c,field)
  if(f.panel==='wall') {
    const m=index(c,f.dir)
    if(m<0 || m===undefined)return ''
    const key=edge(n,m),k=type(f,n,m)
    return title(m)+' · '+locks[k]+(k==='open'?'':' · '+depth(f,n,m)+' stone left')+'\n'+headings(c,n,m,field[m])+'\n\n'+
      join([f.bridges[key]&&'bridge',f.wires[key]&&'copper wire',f.dams[key]?'sluice closed':'sluice open'],'')+
      '. Water cannot rise. Smoke and fire cannot descend. Light goes straight. Charge crosses water or wire, including wire behind a shut sluice.'
  }
  if(f.panel==='works')return 'Choose a side, including the roof or floor. Every wall can be breached. A sluice stops flow and troops without cutting off your own route. You may step through it.\n\nHere · '+stateText(field[n])+'.'
  if(f.panel==='sources') {
    const near=keys.map(k=>outlet(f,k,n)&&label[k])
    return 'Local sources · '+join(near)+'. Fields here · '+stateText(field[n])+'. Water travels three rooms. Flame, frost and fumes travel two. Fire and water make steam, fire and ice cancel the flame. Water clears fumes. To stop a distant flow, close a sluice between rooms.'
  }
  return ''
}
export function works(c,add,field) {
  const n=here(c),f=c.f
  const doIt=section(add,'Ground works')
  if(f.panel==='works') {
    for(const [i,b] of around[n].entries()) if(b>=0) doIt('side'+i,dirs[i]+' · '+title(b),locks[type(f,n,b)]+'. '+headings(c,n,b,field[b]),()=>{
      f.dir=i
      page(c,'wall','I take the wall in both hands.')
    },{hours:0})
    doIt('source','Control sources','Add or smother local flows.',()=>page(c,'sources','I follow the little green rivulets between the stones.'),{hours:0})
    return
  }
  if(f.panel==='sources')return control(c,add,field)
  const d=f.dir,m=index(c,d)
  if(m===undefined || m<0)return
  const key=edge(n,m),k=type(f,n,m),gap=k==='gap'
  const left=depth(f,n,m)
  function breach(line,noise=1) {
    f.breaches[key]=true
    f.survey.includes(m)||f.survey.push(m)
    c.log(line+' The way to '+title(m)+' stands open. '+stateText(spread(f)[m])+'.')
    wake(c,'break')
    if(d>=4)wake(c,'cross')
    c.xp('craft',2)
    pressure(c,on(c,'Hoof')?0:noise)
    if(k==='briar')c.give('ctRoot',on(c,'Saw')?2:1)
    if(k==='hinge')c.give('ctPin')
    if(k==='glass')c.give('ctGlass')
    if(k==='stone'||k==='shaft')c.give('ctBlock',2)
    if(k==='shaft')c.mark('shaft','Cut a new road between two ages')
    if(Object.keys(f.breaches).length===12)c.mark('sapper','Broke twelve walls of the Long Funeral')
    page(c,'','I sweep the fragments aside. The blue cord runs through freely.')
  }
  if(k!=='open') {
    if(k==='hinge'&&c.has('cryptSnail'))doIt('pearlHinge','Let the pearl snail eat the pins','A silent breach. Keep the snail.',()=>breach('A trail of silver round each bronze pin. The whole thing comes out in my hand.',0))
    const amount=force(c,k)?left:power(c)
    doIt('dig','Excavate · '+Math.min(amount,left)+' of '+left,'Dig, craft and might. +1 Dread. Creates a permanent passage. '+Math.ceil(left/amount)+' strokes.',()=>{
      if(amount>=left) breach('A block the size of a bread oven falls away into the dark.')
      else {
        f.dug[key]=(f.dug[key]||0)+amount
        pressure(c,on(c,'Hoof')?0:1)
        c.give('ctBlock')
        c.xp('craft')
        c.log('The handle jumps in my hands. '+(left-amount)+' stone left.')
      }
    })
    if(k==='hinge')doIt('pick','Lift the tumblers','Silent with guile 2. Otherwise bend a nail into a rake.',()=>breach('One at a time I let the little brass pins fall.',0),{cost:mood(c,'guile')>=2?{}:{ctPin:1}})
    if(k==='seal')doIt('edict','Assert the old right of entry','Speak the king’s name. Lore 3 or the sign of a deserter.',()=>breach('The stone takes my name instead of the king’s and recedes.',0),{disabled:mood(c,'lore')>=3||c.has('ctMask')?'':'Need lore 3 or the deserter mask'})
    if(k==='briar')doIt('burn','Set the roots alight','Lights a fire here. +2 Dread.',()=>{
      toggle(f,'fire',n,true)
      breach('The roots writhe in the heat. One curls around my wrist and drops off.',2)
    },{cost:field[n].fire||on(c,'Stalk')?{}:{ctCoal:1}})
    if(gap) {
      if(!f.bridges[key])doIt('span','Bridge the gap','Armies and supplies may cross. Personal crossing needs no speed.',()=>{
        f.bridges[key]=true
        c.xp('craft',2)
        c.log('I lie down across the first long timber and walk the rest over underneath me.')
        page(c)
      },{cost:c.rank('craft')>=3?{wood:1}:{wood:1,rope:1}})
      if(!free(c,n,m,k))doIt('leap','Swing across','Keep a rope or take a four-point fall. No permanent bridge. '+riskText(c,m,field[m]),()=>{
        c.log('A running start. The wall comes up to meet me.')
        wake(c,'cross')
        if(!c.has('rope') && hit(c,4,'A bad landing'))return
        stride(c,m,field)
      })
    }
    const blast=field[n].gas||field[m].gas
    doIt('blast','Fire the seam',blast?'Fumes! A six-point blast before fire protection. Scatter flame, +4 Dread.':'Spend coal and flint. +3 Dread. The next chamber catches fire.',()=>{
      if(blast) {
        toggle(f,'gas',n,false);toggle(f,'gas',m,false);toggle(f,'fire',n,true)
      }
      toggle(f,'fire',m,true)
      breach('There is a terrible grip on my chest and then the air goes back the other way.',blast?4:3)
      if(blast)hit(c,Math.max(0,6-c.trait('fire')),'Flash')
    },{cost:blast?{}:{ctCoal:1,ctFlint:1}})
  }
  if(k==='open'||gap)doIt('dam',f.dams[key]?'Lift the sluice':'Lower a sluice','Stop or admit all flows except current carried by wire. Return the stone on lifting.',()=>{
    f.dams[key]=!f.dams[key]
    if(!f.dams[key])c.give('ctBlock')
    c.log('Chains clatter in the slots. Here · '+stateText(spread(f)[n])+'. Beyond · '+stateText(spread(f)[m])+'.')
  },{cost:f.dams[key]?{}:{ctBlock:1}})
  doIt('wire',f.wires[key]?'Pull the copper out':'String a copper contact','Conduct current up to six rooms. Wire works through stone and closed sluices.',()=>{
    f.wires[key]=!f.wires[key]
    if(!f.wires[key])c.give('ctPin')
    c.log('I hear the noise of a tight string. Here · '+stateText(spread(f)[n])+'. Beyond · '+stateText(spread(f)[m])+'.')
  },{cost:f.wires[key]?{}:{ctPin:1}})
  doIt('sides','Choose another wall','',()=>page(c,'works'),{hours:0})
}
const changes={
  water:['Bore for water','Fluke',{ctBlock:1},'I hear it a long way down before I see it.'],
  fire:['Lay a fire','Stalk',{ctCoal:1},'I blow until the little red eyes open.'],
  ice:['Lay a frost','Moon',{salt:2},'The white edges race up the wall.'],
  gas:['Bleed the black root','',{ctRoot:1},'The yellow sap runs out in a hurry. My tongue tastes foul.'],
  volt:['Strike a current','',{ctLeaf:1,iron:1},'A white line runs back and forth along the joint.'],
  sun:['Set a daystone','Torch',{ctLime:1},'The light flows out of the powder and stays there.']
}
function control(c,add,field) {
  const f=c.f,n=here(c)
  const set=section(add,'Sources')
  for(const k of keys) {
    const open=outlet(f,k,n)
    const [name,t,cost,line]=changes[k]
    set('tap'+k,open?'Cap the '+label[k]:name,'Changes how the next crossing behaves. '+(open?'Removes the source here. Distant fields can still reach you.':'No damage until a crossing.'),()=>{
      toggle(f,k,n,!open)
      if(!open&&k==='water')wake(c,'flood')
      const nxt=spread(f)
      const changed=nxt.filter((x,i)=>stateText(x)!==stateText(field[i])).length
      const effect=changed?changed+(changed===1?' room changed.':' rooms changed.'):
        open?'Capped here. The surrounding flows hold steady.':'The source is open. Other flows mask its effect.'
      c.log((open?'I turn the fitting a half turn to the right.':line)+' '+effect+' Here · '+stateText(nxt[n])+'.')
      if(changed>=6)c.mark('river','Changed the weather in six chambers at once')
    },{cost:open || t&&on(c,t)?{}:cost})
  }
}
export function portals(c,add,field) {
  const n=here(c),f=c.f
  if(lifts.includes(n)) {
    const train=section(add,'Stretcher hoist')
    if(!f.lift.includes(n))train('latch','Engage this hoist','Connect this chamber to all other hoists you have engaged.',()=>{
      put(f.lift,n);c.log('The stretcher swings in under my hand. I fit the pin to the bearing.')
    },{cost:c.rank('craft')>=2?{}:{ctPin:1}})
    else for(const m of f.lift) if(n!==m)train('lift'+m,'Hoist to '+title(m),riskText(c,m,field[m]),()=>{
      wake(c,'lift')
      c.log('The floor stays where it is. The whole long shaft moves around me.')
      stride(c,m,field)
    },{cost:on(c,'Turn')?{}:{oil:1}})
  }
  if(f.sky && f.camped.includes(n) && n!==64 && on(c,'Mantle'))add('return','Return to Lower Morning',{group:'Passages'},()=>{
    c.log('I wrap my head in the city and jump.')
    stride(c,64,field)
  })
}
