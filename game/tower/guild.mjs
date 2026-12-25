// New after founding. Personal goods go through the gate. Purchases do not
// touch the company purse. The works consume resources on local harvests only.
const jobs={
  grain:['Thresher','dates','exWheat',3,{grain:5},'Ada puts her heel on the drive rope. The little iron teeth begin eating their way through a mat of stems.'],
  brick:['Tile factory','oven','exBrick',3,{brick:6},'The broken pieces go into a basket. They will come out as an aggregate in the next batch.'],
  tablets:['Chart room','school','exSeal',1,{tablets:4},'The pilots mark the reach where the flow reverses. The current in the old passage will still take a little boat upstream.'],
  paper:['Writing mill','reed','exPaper',2,{grain:2},'Green sheets cover the walls of the drying house. They go white in the sun.']
}
const improvements=[
  ['fly','Flywheel','exWheel','craft',4,'Keep the water screw turning. +1 flood, no feeding cost.', 'Tum stands astride the new axle with a hammer and a chisel until the rims turn so evenly you can balance a coin on the beams.'],
  ['measure','Water register','exClock','lore',5,'Prevents salting on N and W by timing the gates.','The morning bell and the evening bell, struck by a brass tongue, govern the two oldest channels.'],
  ['dorm','Carriers’ dormitory','exFelt','heart',4,'Two extra family places without using a court.','Ada carries sheets up the ladder and meets a boy coming down on his way to school. Some of the new beds are already warm.']
]
const need=(f,bill)=>Object.keys(bill).every(k=>f[k]>=bill[k])
const describe=o=>Object.entries(o).map(([k,n])=>n+' '+k).join(', ')
export const yards=c=>c.state.flags.exchange?.towns?.sun
export function plan(c,workers){
  const f=c.f,s=yards(c)
  if(!s||!f.industry)return null
  const [name,building,key,n,price,text]=jobs[f.industry]
  const active=workers.find(i=>f.lots[i].use===building)
  const open=active!==undefined&&need(f,price)
  const count=n+(s.health>=7?1:0)
  return {key,count,price,text,active,open,lots:open?{[key]:count}:{},reason:active===undefined?'No working site':open?'':'Need '+describe(price)+' in stores before harvest',label:name+' · '+describe(price)+' → '+count+' '+c.item(key).name}
}
export function settle(c,run){
  if(!run?.open)return
  const f=c.f
  for(const [k,n] of Object.entries(run.price))f[k]-=n
  c.give(run.key,run.count);f.exported++
  c.log(run.text+' '+run.count+' '+c.item(run.key).name+' go to your bag.')
  if(f.exported===3)c.mark('guild','Supplied three trade harvests from Babel')
}
export function factoryText(c,run){
  const f=c.f,t=yards(c)
  if(!t)return 'The road is shut.'
  return 'Ibis Gate · health '+t.health+'/8. At 7 or higher the crews produce one extra unit.\n\nChoose one export line. A staffed district and enough stored supplies at the start let it run in addition to normal production. Wares go to your bag.\n'+
    (run?run.label+(run.reason?' · '+run.reason:''):'No export line running.')+'\n'+
    improvements.filter(([k])=>f[k]).map(([,label])=>label).join(' · ')
}
export function factory(c,add){
  const f=c.f,t=yards(c),group='The gate'
  if(!t)return
  for(const [k,bulk,n] of [['exWheat','grain',4],['exBrick','brick',3],['exPaper','tablets',2],['exClay','brick',2]]){
    if(!c.has(k))continue
    add('use'+k,'Unload '+c.item(k).name.toLowerCase(),{group,cost:{[k]:1},hint:'Into stores · '+n+' '+bulk+'.'},()=>{
      f[bulk]+=n
      c.log('A girl under the awning takes a sample, her little brother a second sample. You add '+n+' '+bulk+' to the yard.')
    })
  }
  if(c.has('exCoal')&&f.lots.some(x=>x.use==='oven'))add('coal','Fire the kilns overnight',{group,hours:3,cost:{exCoal:1},hint:'Get 5 brick.'},()=>{
    f.brick+=5; c.log('You mark the night shift with a crescent on the end of each brick.')
  })
  const shift='Export line'
  if(f.industry)add('hold','Halt production',{group:shift,hours:0},()=>{f.industry=''; c.log('The merchant takes his carts away.')})
  for(const [k,[label,building,id,n,bill]] of Object.entries(jobs))if(f.industry!==k){
    const where={dates:'grove',oven:'kiln',school:'school',reed:'reed marsh'}[building]
    add('line'+k,label,{group:shift,hours:0,disabled:!f.lots.some(p=>p.use===building)?'Build a '+where:'',hint:'Spend '+describe(bill)+' each harvest with a working '+where+' to make '+n+' '+c.item(id).name+'.'},()=>{
      f.industry=k;c.log('You nail the order for the next harvest to the gate. Old slips flutter in the road.')
    })
  }
  for(const [k,label,item,skill,rank,hint,text] of improvements)if(!f[k]){
    const expert=c.rank(skill)>=rank
    const cost=expert?{[item]:1}:{[item]:1,coin:14}
    add('works'+k,label,{group:'Capital works',cost,disabled:c.wears(item)&&c.count(item)<2?'Unequip first':'',hint:hint+' '+skill+' '+rank+' saves the 14 coin installation charge.',hours:5},()=>{
      f[k]=true;c.log(text);c.xp(skill,2)
      if(k==='fly'&&f.pump)f.pump=false
    })
  }
  if(f.exported>=3&&!f.pier)add('foundry','Set the law of the river stairs',{group:'Capital works',cost:{exBronze:1},hours:4,hint:'Post a guaranteed relief rate. When Ibis Gate lacks food, send grain for wages from the treasury.'},()=>{
    f.pier=true
    c.log('On the first step a price in letters. On the second a price in dots. On the third a family at supper. The caster puts a cat under the table.')
  })
  if(f.pier&&t.need.includes('food'))add('emergency','Feed Ibis Gate',{group,disabled:f.grain<6?'Need 6 grain':'',hint:'Spend 6 grain. Gain 12 coin and supply the exchange with bread.'},()=>{
    f.grain-=6;c.give('coin',12);c.xp('heart',2); c.log('The awnings come down from the merchant stalls. With them you make a little shade for the queue.')
  })
}
