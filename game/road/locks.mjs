// Split Cup. The lower water watch hands the two full reaches to Fold and Pans.
// A flush sells the entire selected stack at the far end, transferring one full
// reach in the process. Only the four requested cargoes count for road:level.
const towns=['roadFold','roadKilns','roadHair','roadPool']
const board=['Fold','Kilns','Longhair','Pans']
const goods=['fleece','tiles','bowstrings','blue salt']
const needs=[1,0,3,2]
// The two forks meet each of the two tails. Indices follow wagon goods, not telegraph posts.
const neighbours=[[1,2],[0,3],[0,3],[1,2]]
const cargo=[
  'The schoolchildren hand the tiles down the bank to one another. They have built a staircase to a place where they remember the water being.',
  'In the Kilns a drummer goes on beating time while the little mares stamp the wet fleece into the cracks in the dam.',
  'Overnight the plaits stiffen with salt. The women throw whole hanks from the rooftops and haul buckets up from the bottom of the well.',
  'A pony stands knee deep in a puddle while a boy fits a bowstring to the scoop wheel. “It has to come up all that way,” he says. “I want to be there when it does.”'
]
const open=f=>f.belfry.includes('canal')
const full=f=>f.reaches||(open(f)?[0,3]:[1,2])
const high=(f,i)=>f.level||full(f).includes(i)
export function waterPrice(f,t,g){
  if(f.rule!=='canal')return 0
  const i=towns.indexOf(t)
  if(i<0)return 0
  return high(f,i)?(i===g?-1:0):(needs[i]===g?3:0)
}
export function waterLine(f){
  if(f.rule!=='canal')return ''
  if(f.level)return 'Level water · local produce −1 everywhere. Freight floats either way.'
  return 'Full (local −1) · '+full(f).map(i=>board[i]).join(', ')+'. Low (+3) · '+
    board.flatMap((n,i)=>high(f,i)?[]:[n+' wants '+goods[needs[i]]]).join(', ')+'. '+
    (!open(f)?'Ask for “The lower water” at a belfry.':f.measures?.length===4?'Return to the Cup to divide the flow.':'Water marks '+(f.measures?.length||0)+'/4.')
}
export function lockScene(c){
  const f=c.f
  return waterLine(f)+'\n\n'+(f.level?'Every reach has a counterweight.':'A flush gives the receiving town your full reach. Send its requested goods to record a water mark there.')+
    ' Each raft carries every lot of one kind. Downstream buyers pay today’s bids, one coin less per extra lot, minimum one. Your wagon stays here.'+
    (f.level||f.measures?.length===4?'':'\nStill to measure · '+board.filter((_,i)=>!f.measures?.includes(i)).join(', ')+'.')
}
export function locks(c,add,quote){
  const {f,at:t}=c,i=towns.indexOf(t),group='Lock keepers'
  if(!open(f))return
  if(i<0){
    if(f.measures?.length===4&&!f.level)add('level','Set the four weirs to equal shares',{group,hours:4,
      hint:'Permanent. Lose all scarcity premiums. Every town gains full water and rafts can travel both ways.'},()=>{
      f.level=true;c.mark('level','Gave every foal a step down to the water')
      c.log('Princess Lather comes to hold the other end of the line. You can see the four water marks on it, each one a child’s muddy hand. The lowest has to belong to a human.\n\n“You know what I miss?” she says. “The way everybody waited to see where I was going to put my foot.” Together you bring the line down until that smallest hand is wet.')
    })
    return
  }
  const next=neighbours[i].filter(j=>f.level||!high(f,j))
  if(f.lockside!==t){
    add('rafts','Float freight from the lock',{group,hours:0,disabled:!high(f,i)?'Send water here from a full town first':!f.cargo.some(Boolean)?'Load freight first':'',
      hint:high(f,i)?'Sell all lots of one good at '+next.map(j=>board[j]).join(' or ')+'. No wagon crossing, bills or Ford fan credit.':
        'Water can come from '+neighbours[i].filter(j=>high(f,j)).map(j=>board[j]).join(' or ')+'.'},()=>{
      f.lockside=t;c.log('The rafts are made of old shutters. The lock pony is standing on a treadle with one hoof raised, waiting for the word.')
    })
    return
  }
  for(const j of next){
    const target=towns[j]
    for(let g=0;g<goods.length;g++){
      const count=f.cargo[g]
      if(!count)continue
      const bid=quote(f,target,g,c.hour),wanted=!f.level&&needs[j]===g
      let pay=0
      for(let k=0;k<count;k++)pay+=Math.max(1,bid.sell-k)
      add('float'+j+g,'Float '+count+' '+goods[g]+' to '+board[j]+' · '+pay+' coins',{group:'Downstream',hours:2,
        hint:(wanted?'Requested here. ':'')+(f.level?'Both locks stay open.':board[i]+' runs low. '+board[j]+' fills.')},()=>{
        f.cargo[g]=0;f.arrived[g]=0;f.lockside=''
        f.balance[target][g]=bid.delta-count;f.stamp[target][g]=c.hour
        c.give('coin',pay)
        c.log('The pony puts her foot down. The shutters go by on a standing wave and the money comes back along the wire. '+pay+' coins.')
        if(f.level)return
        f.reaches=full(f).map(a=>a===i?j:a)
        c.log(board[i]+' runs low. '+board[j]+' fills.')
        if(!wanted||f.measures?.includes(j))return
        f.measures??=[]
        f.measures.push(j)
        c.log(cargo[j]+' The lock keeper takes a water mark.'+(f.measures.length===4?' Bring the four measurements to the Cup. Lather is waiting.':''))
      })
    }
  }
  add('quay','Back to the wagon yard',{group,hours:0},()=>{
    f.lockside='';c.log('The pony scratches behind her ear with the stem of a reed.')
  })
}
