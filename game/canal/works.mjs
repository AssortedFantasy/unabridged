/* The works are in parallel with the locks. A mill works on the bow lot (two
   with a long bed). The drum and all the manual controls share step(). */
export const towns=['Rook','Bleach Green','High Hole','Furnace Row']
export const wharves=[
  'An older staircase is visible through the water. The steps are worn into two grooves by the feet of people carrying something between them.',
  'From bank to bank the wet shirts hang in companies, each with its arms out. When the rope slackens a boy wades in and props it with a bone.',
  'They have dug down on both sides of the canal. A boy on a work pony trots across level with the weathercock on the chapel.',
  'Houses go cheap on the inside of the bend. There is a trick of the wind here that makes all the chimneys draw backwards.'
]
export const lifts=['A · Stones','B · Hammers','C · Ovens','D · Treads']
export const up=[0,1,3,0]
export const down=[1,2,2,3]
export const goods={
  corn:'rye', flax:'flax', ore:'bloom', chalk:'chalk',
  flour:'meal', bread:'ship bread', beer:'small beer', tow:'tow', rope:'cable',
  paper:'rag paper', foil:'iron plate', iron:'iron', wire:'wire', nails:'nails',
  lime:'quicklime', soap:'soap', dust:'chalk dust', sticks:'pencils'
}
export const raw=['corn','flax','ore','chalk']
export const cost=[1,1,2,1]
export const mills=[
  {corn:'flour',tow:'paper',wire:'nails',dust:'sticks'},
  {flax:'tow',ore:'foil',lime:'soap'},
  {ore:'iron',chalk:'lime',flour:'bread'},
  {corn:'beer',tow:'rope',iron:'wire',chalk:'dust'}
]
export const bids=[
  {paper:8,rope:9,wire:9,dust:4},
  {flour:4,foil:5,soap:8,nails:13,sticks:8},
  {tow:4,lime:4,bread:8,nails:11},
  {iron:6,beer:4,bread:10,rope:7}
]
export const bid=(f,g)=>g==='bread'&&f.pacts.includes(0)?12:g==='nails'&&f.pacts.includes(7)?16:bids[f.port][g]
export const rate=(f,g)=>Math.max(1,bid(f,g)-(f.last===g&&!f.pacts.includes(1)?Math.min(2,f.repeat):0))+(f.deck.length===1&&f.pacts.includes(3)?2:0)
const list=xs=>xs.map(g=>goods[g]).join(' › ')
export const loads=f=>f.deck.length?'Bow › '+list(f.deck)+' › stern':'Empty'
export const maxHead=f=>f.tank?7:4
export const maxLoad=f=>f.stretch?5:3
export const ends=f=>[f.port,(f.port+3)%4]
const money=n=>n+' slip'+(n===1?'':'s')
export const keyFor=(f,k)=>({load:'Load '+goods[raw[f.port]],sell:'Sell '+(goods[f.deck[0]]||'bow lot'),cut:'Fifth Cut',forward:'Pull stern to bow',rotate:'Roll bow to stern',turn:'Wind round',pump:'Work pumps',dump:'Land bow lot'}[k]||lifts[Number(k[1])]+(k[0]==='m'?' · mill':' · pass'))
export function gate(f,i) {
  const rising=f.port===up[i]
  const target=rising?down[i]:up[i]
  const wrong=f.chambers[i]!==f.port
  const draw=rising||wrong&&!f.pacts.includes(5)?1:0
  const refund=!rising&&(f.wheels[i]||f.pacts.includes(8))?1:0
  const hours=1+(wrong&&!f.twins[i]&&!f.supper?1:0)
  const deck=f.deck.map((g,n)=>n<(f.bed[i]||f.pacts.includes(4)?2:1)&&mills[i][g]||g)
  const work=deck.flatMap((g,n)=>g===f.deck[n]?[]:[goods[f.deck[n]]+' → '+goods[g]]).join(', ')
  return {target,wrong,rising,draw,refund,hours,deck,work}
}
const block=disabled=>({disabled,hours:0})
// Buyers remember the previous commodity, even on the opposite bank.
export function step(f,k) {
  const g=f.deck[0],p=f.port
  if(k==='cut'){
    if(!f.cut||p!==1&&p!==3)return block('The Fifth Cut joins Bleach Green and Furnace Row.')
    f.port=4-p
    return {hours:1,text:'The boat coasts through the dark. Daylight at '+towns[f.port]+'.'}
  }
  if(k==='load'){
    if(f.deck.length>=maxLoad(f))return block('Hold full. Sell or land a bow lot.')
    if(f.purse<cost[p])return block('Work a bank shift or put in coin under Accounts.')
    f.purse-=cost[p];f.deck.unshift(raw[p])
    return {hours:0,text:'The derrick sets '+goods[raw[p]]+' at the bow. Paid '+money(cost[p])+'.'}
  }
  if(k==='sell'){
    if(!g||!bid(f,g))return block('No buyer at '+towns[p]+' for '+(goods[g]||'an empty hold')+'.')
    const value=rate(f,g)
    f.purse+=value;f.repeat=f.last===g?Math.min(2,f.repeat+1):1;f.last=g
    f.sold[p]=true;f.deck.shift()
    return {hours:0,text:'The buyer clips your card for '+money(value)+'. Off comes the '+goods[g]+'.'}
  }
  if(k==='forward'){
    if(!f.pacts.includes(6)||f.deck.length<2)return block('Need the breakfast line and two lots.')
    f.deck.unshift(f.deck.pop())
    return {hours:0,text:'The crane lifts the stern lot over your head. '+loads(f)+'.'}
  }
  if(k==='rotate'){
    if(!f.cradle||f.deck.length<2)return block('Need a rotary cradle and two lots.')
    f.deck.push(f.deck.shift())
    return {hours:0,text:'The cradle carries the bow lot overhead and sets it down astern. '+loads(f)+'.'}
  }
  if(k==='turn'){
    if(f.deck.length<2)return block('Needs two or more lots.')
    f.deck.reverse()
    return {hours:f.capstan?0:1,text:'The stern sweeps round. '+loads(f)+'.'}
  }
  if(k==='dump'){
    if(!g)return block('Hold empty.')
    f.deck.shift();f.purse++
    return {hours:1,text:'The ragman pays one slip for the '+goods[g]+', including its wrapping.'}
  }
  if(k==='pump'){
    f.head=maxHead(f)
    return {hours:f.piston?1:3,text:'The horse goes round till the overflow runs.'}
  }
  const i=Number(k[1])
  if(!ends(f).includes(i))return block(lifts[i]+' is out of reach from '+towns[p]+'.')
  const m=k[0]==='m',a=gate(f,i)
  if(m&&!a.work)return block('Nothing for '+lifts[i]+' to work on at the bow.')
  if(f.head<a.draw)return block('Need one head of water. Work the pumps.')
  f.port=a.target; f.chambers[i]=a.target;f.passed[i]=true
  f.head=Math.min(maxHead(f),f.head-a.draw+a.refund)
  if(m)f.deck=a.deck
  return {hours:a.hours,text:(a.hours>1?'Turn the lock. ':'')+(a.rising?'Rise':'Drop')+' at '+lifts[i]+(m?' · '+a.work:'')+'. Made fast at '+towns[f.port]+'.'}
}
// Copy just the mutable structures involved in one trial or a whole score.
export function copy(f){
  return {...f,chambers:[...f.chambers],deck:[...f.deck],sold:[...f.sold],passed:[...f.passed]}
}
export function trial(f,score,count=1) {
  const next=copy(f)
  let hours=0,float=0
  const trace=[]
  for(let i=0;i<count;i++)for(const k of score){
    const label=keyFor(next,k)
    const a=step(next,k)
    if(a.disabled)return {disabled:'Lap '+(i+1)+' · order '+(trace.length%score.length+1)+' · '+a.disabled,hours:0,trace}
    hours+=a.hours
    float=Math.max(float,f.purse-next.purse)
    trace.push(label)
  }
  return {next,hours,trace,net:next.purse-f.purse,float}
}
export function book(f) {
  return towns.map((t,i)=>t+' · load '+goods[raw[i]]+' '+cost[i]+' · sell '+Object.entries(bids[i]).map(([g,v])=>goods[g]+' '+v).join(', ')).join('\n')+
  '\n\n'+lifts.map((t,i)=>t+' ('+towns[i]+' ↔ '+towns[(i+1)%4]+') · '+Object.entries(mills[i]).map(([g,h])=>goods[g]+' → '+goods[h]).join(', ')+' · set at '+towns[f.chambers[i]]).join('\n')+
  '\n\nMills work the bow lot. Pass keeps the load intact. Selling the same good in a row cuts its bid by one slip, then two, until you sell another kind.'
}
