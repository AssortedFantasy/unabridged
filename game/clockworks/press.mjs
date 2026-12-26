// Letters index pigment trays, not inventory. Only packed cakes leave.
// Printed dyes are compatible with the Draper's Yard ingredient tags.
import {colors,flight} from './flight.mjs'
import {garden,sketch} from './board.mjs'
import {fruit} from './drive.mjs'
export const tones='RBYPGO'
export const names={R:'red',B:'blue',Y:'yellow',P:'purple',G:'green',O:'rust'}
export const trays=()=>({R:0,B:0,Y:0,P:0,G:0,O:0})
export const pigments=Object.fromEntries([...tones].map(k=>['clockworks'+k,{
  name:'Pear garden '+colors[k],desc:'A pollen cake for the dyehouse at Draper’s Yard.',tags:'dye pigment '+names[k],value:3
}]))
const patterns=[
  ['The butcher’s apron','PPO','Damp indigo gives way to the colour of a new penny. “A clean apron every time my young man comes to the shop,” says the butcher. “Just for the look on his face.”'],
  ['Bank swallows','GPG','A green flag with a violet bar. The sailors on the packet ship take off their hats. From the windows of a house up the hill tiny copies wave back.'],
  ['Midsummer','OGP','Suse threads the three ribbons through her hair and leaps over a smoky handful of leaves. You are obliged to go next.'],
  ['Two mourning bands','PPPP','A pair of violet bands so dark they look black until the sun touches them. One is for the undertaker. The other is measured carefully around the neck of his dog.'],
  ['The calfskin book','RPO','The reader from the temple lets you see the book after it has been bound. The first page is blank. So are the rest. “The words are in the colours,” he explains.'],
  ['Seven liveries','POGO','The dyer rings a bell. A file of footmen goes past the gate, each in the colours of the next house along. A footman’s holiday, it seems.']
]
const tally=f=>[...tones].map(k=>k+' '+f.dye[k]).join(' · ')
export function ledger(f){
  const pending=f.shift?' · '+f.shift.left+'h left on '+f.shift.count+(f.shift.count===1?' flight':' flights'):''
  const lines=['Drying rack (40 each) · '+tally(f)+pending]
  if(f.mode==='orders')lines.push('Make the requested stripe in consecutive landings in your own beds. Other colours before and after are fine. Two bees print in number order if they arrive together. Submit a fresh run of the design for 7 coin and a root cutting each.')
  if(f.mode==='gates')lines.push('Each row takes one bee. '+(f.round?.drops?'Set its delay with a syrup stop. Bees keep their numbers even if the last one leaves first.':'Press syrup at the Six Trees to stagger departures.'))
  if(f.mode==='delay')lines.push('Row '+f.tap+' · The clock still stops at beat 24. The other bees keep their places.')
  if(f.id===7)lines.push('Glasshouse · '+f.roots+' roots · '+f.gates.length+'/'+f.bees+' bees · '+(f.order>=0?patterns[f.order].slice(0,2).join(' · '):'free planting'))
  return lines.join('\n')
}
export function runShift(c,from,to){
  const f=c.f,s=f.shift
  if(!s)return
  s.left-=to-from
  if(s.left>0)return
  for(const [k,v] of Object.entries(s.result))f.dye[k]=Math.min(40,f.dye[k]+s.count*v)
  f.shift=null
  if(c.at==='clockworksYard')c.log('The last bee folds her wings. '+tally(f)+'.')
}
export function production(c,add){
  const f=c.f,m=sketch(f),r=flight(garden(f),m)
  const opt=(id,label,fn,hint,disabled,hours=0,cost)=>add(id,label,{group:'Glasshouse',hours,cost,hint,disabled},fn)
  const open=(id,label,msg)=>opt(id,label,()=>{f.mode=id;c.log(msg)})
  if(f.mode==='press'){
    for(const k of tones){
      opt('pack'+k,'Pack '+colors[k]+' dye · '+f.dye[k]+'/3',()=>{
        f.dye[k]-=3;c.give('clockworks'+k);c.log('You sit on the press until the trickle of juice stops. The '+colors[k]+' cake comes away on the paper.')
      },'Uses 3 measures for a cake to take to the dyehouse.',f.dye[k]<3?'Need three measures':'',1)
    }
    opt('inkpot','Distil writing ink · 2 violet, 2 green',()=>{
      f.dye.P-=2;f.dye.G-=2;c.give('ink');c.log('Feathers stick to your fingers. Suse brings you vinegar to take it off.')
    },'',f.dye.P<2||f.dye.G<2?'Need 2 each of P and G':'',1)
    opt('trade','Sell an assortment for 5 coin',()=>{
      for(const k of 'PGO')f.dye[k]-=2
      c.give('coin',5);c.log('The dyer stacks the crumbling cakes with straw between.')
    },'Sell two measures each of violet, green and orange from the rack. Keep your packed cakes.',['P','G','O'].some(k=>f.dye[k]<2)?'Need 2 each of P, G and O on the rack':'',1)
    return
  }
  if(f.mode==='gates'){
    for(let n=1;n<=5;n++){
      const on=f.gates.find(v=>Math.floor(v)===n)
      opt('gate'+n,(on?'Withdraw from':'Launch on')+' row '+n,()=>{
        f.gates=on?f.gates.filter(v=>v!==on):[...f.gates,n]
        c.log('Bee order · rows '+f.gates.map(Math.floor).join(', ')+'.')
      },on?'Following bees move up in order.':'This bee goes last in the order.',on&&f.gates.length===1?'Keep one flying':!on&&f.gates.length>=f.bees?'Withdraw one first':'')
    }
    if(f.round?.drops)for(const v of f.gates){
      const row=Math.floor(v)
      opt('time'+row,'Time row '+row+' · now beat '+(1+Math.round(10*v)%10),()=>{
        f.tap=row;f.mode='delay';c.log('Suse opens a matchbox full of little amber teeth.')
      },'Fit or remove a syrup stop on this row.')
    }
    return
  }
  if(f.mode==='delay'){
    for(let n=0;n<=fruit.length;n++)if(!n||f.round.drops[n-1]){
      opt('delay'+n,(n?fruit[n-1]+' stop':'No stop')+' · leave on beat '+(1+n),()=>{
        f.gates=f.gates.map(v=>Math.floor(v)===f.tap?f.tap+n/10:v)
        f.mode='gates';c.log('The bee on row '+f.tap+' leaves on beat '+(n+1)+'.')
      })
    }
    return
  }
  if(f.mode==='orders'){
    for(const [i,[name,stripe]] of patterns.entries())opt('pin'+i,name+' · '+stripe,()=>{
      f.order=i;f.mode='play';c.log('Match '+stripe+' anywhere in one flight. The customer pays seven coin.')
    },'',f.paid.includes(i)?'Paid':'')
    return
  }
  if(f.mode==='file'){
    for(let i=0;i<3;i++){
      opt('save'+i,'Copy beds to sheet '+(i+1),()=>{
        f.sheets[i]={g:[...f.gates],m};c.log('Suse sands the wet ink. Sheet '+(i+1)+' now shows '+(r.seq||'a bare walk')+'.')
      },f.sheets[i]?'Replace the sheet.':'')
      if(f.sheets[i]){
        const s=f.sheets[i]
        opt('load'+i,'Plant sheet '+(i+1)+' · '+(flight({gates:s.g},s.m).seq||'no dye'),()=>{
          f.gates=[...s.g];f.maps[7]=s.m;f.mode='play';f.undo='';c.log('You follow the marks, one row at a time.')
        },'Replaces the current design and gates.')
      }
    }
    return
  }
  if(f.mode!=='play')return
  if(!f.shift){
    for(const count of [1,4])opt('work'+count,'Wind for '+count+(count===1?' flight':' flights'),()=>{
      f.shift={result:r.yielded,count,left:2*count};c.log('The weight drops an inch. The bees begin to rise. You can change the drawing or leave them here working.')
    },'Two hours per flight, including winding. Dyes over 40 per colour are lost.',!r.seq?'Make a colour first':r.wreck.length?'Remove the crash before winding':'',1,count===4?{oil:1}:undefined)
  }else opt('finish','Watch until the bees settle',()=>c.log('A small draft lifts your collar as they pass.'),'',null,f.shift.left)
  open('press','Press and trade dyes','Suse has put a pillow on the handle for you to sit on.')
  if(f.id!==7)return
  open('gates','Move the launch gates','The bees are all waiting with their noses to the east.')
  open('orders','Read the dyers’ orders','Suse catches six strips of paper before the wind takes them.')
  open('file','Save or plant a design','Three sheets under a square of lead.')
  if(f.order!==-1){
    const [name,stripe,text]=patterns[f.order]
    opt('pay','Print '+name+' · '+stripe,()=>{
      f.paid.push(f.order);f.order=-1;f.roots=Math.min(12,f.roots+1)
      c.give('coin',7);c.xp('craft',2);c.log(text+' A cutting for your beds and seven coin.')
      if(f.paid.length===6){c.mark('master','Printed all six commissions');c.give('clockworksPin')}
    },'Run this drawing once. No dyes needed.',!r.seq.includes(stripe)?'Match '+stripe:r.wreck.length?'No wrecks allowed':'',2)
  }
}
