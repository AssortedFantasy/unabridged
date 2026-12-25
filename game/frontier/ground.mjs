import { you,house,adj,plus,give,list,tab,spend,open,net,join,road,code,name,plots,local,wet,hand,speed,job,loyal,world,record,memory,balance,mode,ruins,artefacts,strong } from './basin.mjs'

// Locations produce locally. Households eat from their own granary before
// roads supply deficits. A disconnected settlement retains defensive value.
export const plans={
  hall:['Moot barn',{cane:3,lime:2},'One voice per roll. Seat an extra migrant. Councils can move here.'],
  garden:['Raised fields',{cane:2},'Three grain before weather. Two when the fields are wet.'],
  yard:['Coppice',{cane:1},'Two cane. A third in summer. Recovers a stripped plot.'],
  pit:['Deep cutting',{lime:2},'Two ore in scree or ochre, otherwise three lime. Enough spoil for a road.'],
  kiln:['Salt kiln',{ore:1,lime:3},'Turn one cane into three salt. Idle under water.'],
  boat:['Landing',{cane:3,salt:1},'Three grain on water, one otherwise. Adds bridge; relays produce even at high water.'],
  tower:['Stone garth',{lime:4,ore:1},'Extra defence and elevation. Shelters an extra gun crew.'],
  horse:['Horse fair',{grain:3,cane:2},'Sells remounts for two silver. Train cavalry here.'],
  school:['Song room',{lime:2,cane:2},'Teach a migrant trade. Earn a clue each roll. Raises local trust.'],
  chapel:['Place of names',{salt:2,lime:1},'Heals loyalists and lays old grievances to rest. Attracts refugees.'],
  mill:['Stamp mill',{ore:3,cane:2},'Turns two ore into two shot. Free shot on wet land.'],
  hostel:['Charter house',{lime:2,cane:3},'Four guest beds. A source of trust on crowded land.']
}
export const siteName=h=>h.site?plans[h.site][0]:'no works'
export const cap=h=>2+(h.site==='hostel'?4:h.site==='hall'?1:0)
export const seats=f=>f.land.filter(h=>h.flag===you&&h.site==='hall').length
export const realm=f=>f.land.reduce((n,h)=>n+(h.flag===you?h.pop:0),0)
export const pressure=(f,i)=>adj[i].filter(j=>mode(f,f.land[j].flag)==='war').length
export const safe=(f,i)=>i in net(f)
export const post=(f,i)=>hand(f,i,'runner')||f.land[i].bridge
export function support(f,i) {
  const h=f.land[i]
  return strong(h)+h.unit+Math.floor(h.pop/3)+hand(f,i,'guard')*2+Number(h.banks&&wet(f,i))
    +(h.post>0?2:0)+(h.site==='chapel'&&h.loss?1:0)+(f.charter==='watch'?1:0)
}
export function sit(c,i,first=false) {
  const f=c.f,h=f.land[i],old=h.flag
  if(first||f.home===-1||f.land[f.home].flag!==you) {
    f.home=i
    if(!h.site)h.site='hall'
    h.unit+=2;h.wall=Math.max(1,h.wall)
    if(first){f.start=i;c.mark('camp','Put up a roof in Plover Basin')}
  }
  h.flag=you;h.year=f.turn;h.pop=Math.max(first?3:1,h.pop);h.loyal=old?4:6;h.stock=Math.max(h.stock,3)
  record(f,'The first public meal at '+h.name+' under '+house(f,you)+'.',i)
}
function farm(c,i) {
  const f=c.f,h=f.land[i],w=local(c,i),water=wet(f,i)
  const gain={grain:h.pop?1:0}
  if(h.site==='garden')gain.grain+=water?2:w.frost||w.heat?1:3
  if(h.site==='boat')gain.grain+=water?3:1
  if(h.site==='yard'){gain.cane=w.season==='summer'?3:2;h.find=0}
  if(h.site==='pit') {
    if(['scree','ochre'].includes(h.kind))gain.ore=2
    else gain.lime=3
  }
  if(h.site==='school')gain.clues=1
  if(h.site==='hall')gain.voice=1
  if(h.site==='horse'&&!water)gain.silver=2
  if(h.site==='mill'&&water)gain.shot=1
  if(h.kind==='turf'&&!h.spent&&!w.frost&&!water)gain.grain++
  if(h.kind==='orchard'&&w.season==='autumn')gain.grain+=2
  if(f.charter==='parish'&&h.pop<=3)gain.grain++
  if(f.acts.warm&&w.season==='winter')gain.grain++
  if((f.boons.fur||f.acts.boat||f.lastWord==='returnmere')&&water)gain.grain++
  if(h.tools>0){h.tools--;plus(gain,water?'salt':'grain',2)}
  if(water&&!['boat','garden','mill'].includes(h.site)&&!hand(f,i,'pilot')) {
    for(const k of Object.keys(gain))gain[k]=Math.floor(gain[k]/2)
  }
  return gain
}
export function economy(c,ledger) {
  const f=c.f,connected=net(f),notes=[],totals={},starved=[],isolated=[],needs=[]
  for(const [i,h] of f.land.entries())if(h.flag===you) {
    const connectedNow=i in connected&&!h.siege
    const gain=h.siege?{grain:0}:farm(c,i)
    if(h.post)h.post--
    if(h.site==='school'||h.site==='hostel'||h.site==='chapel')loyal(h,1)
    if(h.site==='chapel') {
      if(h.loss){h.loss--;loyal(h,1)}
      if(f.refugees&&h.pop<6){f.refugees--;h.pop++}
    }
    const eat=Math.ceil(h.pop/2)+Math.floor(h.unit/3)
    h.stock+=gain.grain+2*hand(f,i,'grower')
    delete gain.grain
    if(connectedNow) {
      if(h.stock>eat+2){plus(gain,'grain',h.stock-eat-2);h.stock=eat+2}
      if(h.site==='kiln'&&!wet(f,i)&&f.bag.cane){f.bag.cane--;gain.salt=3}
      if(h.site==='mill'&&f.bag.ore>=2){f.bag.ore-=2;plus(gain,'shot',2)}
      if(h.pop>=3&&h.loyal>=4)plus(gain,'silver')
      if(f.tax==='heavy'){plus(gain,'silver',2);loyal(h,-2)}
      if(f.tax==='holiday'){delete gain.silver;loyal(h,1)}
      for(const [key,n] of Object.entries(gain))plus(totals,key,n)
    }else {
      h.stock=Math.min(9,h.stock)
      isolated.push(code(i))
    }
    needs.push([h,i,connectedNow,eat])
  }
  give(f,totals)
  for(const [h,i,route,eat] of needs) {
    const before=h.stock
    if(h.stock<eat&&route) {
      const d=Math.min(eat-h.stock,f.bag.grain)
      h.stock+=d;f.bag.grain-=d
    }
    if(ledger)ledger.push({i,route,eat,local:before,draw:h.stock-before,short:Math.max(0,eat-h.stock)})
    if(h.stock<eat) {
      starved.push(code(i));loyal(h,-2)
      if(f.regimes?.[4].supplied&&h.pop>1)loyal(h,1)
      else if(h.pop>1){h.pop--;f.refugees++}
      else if(h.unit)h.unit--
    }else if(h.loyal<5&&!h.siege&&f.tax!=='heavy')loyal(h,1)
    h.stock=Math.max(0,h.stock-eat)
    if(h.loyal===0&&!h.siege) {
      const old=h.native>0?h.native:0
      h.flag=old;h.loyal=4
      const line=h.name+' breaks away. The gate keys go to '+house(f,old)+'.'
      notes.push(line);record(f,line,i)
    }
  }
  if(list(totals))notes.unshift('Receipts · '+list(totals)+'.')
  if(isolated.length)notes.push('Cut off · '+isolated.join(', ')+'.')
  if(starved.length)notes.push('Hungry · '+starved.join(', ')+'. Reopen roads or feed from your train.')
  if(f.home>=0&&f.land[f.home].flag!==you) {
    f.home=f.land.findIndex(h=>h.flag===you)
    notes.push(f.home<0?'Your last settlement is gone. Claim a free plot to begin again.':'The seat moves to '+name(f,f.home)+'.')
  }
  return notes
}
export function ground(c,add) {
  const f=c.f,i=f.i,h=world(c),own=h.flag===you,water=wet(f,i)
  const first=!c.done('frontier:camp'),restoring=f.home<0
  if(!h.flag) {
    if(restoring) {
      add('stake',first?'Put up the first hall':'Raise your colours again',{hours:3,group:'Settlement',hint:'Two garrison, a wall and a seat. No payment.'},()=>{
        sit(c,i,first)
        c.log(first?'A lark drops out of the sky and disappears into a tuft of grass. You move the first peg three feet to spare the nest. There are three families in the first sitting. They agree to decide who owns the ground later.':
          'One of the old boards turns up in the cart. Somebody has drawn a flower on the side where your name used to be.')
        c.xp('heart',2)
      })
    }else {
      const link=adj[i].find(j=>f.land[j].flag===you)
      const native=h.native
      const friendly=native&&['friend','union'].includes(mode(f,native))
      const bill={orders:1,grain:2,voice:h.pop&&!friendly?2:1}
      if(link===undefined)bill.cane=2
      spend(c,add,'settle',h.pop?'Invite the households':'Settle a new holding','Settlement',bill,
        (link===undefined?'Outpost. Pay two extra cane. ':'')+(native&&!friendly?'A rival seasonal right will cost one trust with '+house(f,native)+'.':''),()=>{
          sit(c,i)
          if(native&&!friendly)balance(f,native,-1)
          c.log('The settlement is reckoned from the first shared meal. At '+h.name+' it is a pot of barley in mare’s milk. Build a road to the seat for trade and supplies.')
          c.xp('heart')
        })
    }
  }
  const cargo=water?{grain:f.acts.net?4:2,salt:1}:{...plots[h.kind][2]}
  if(job(c)==='field'||speed(c,'wild','sight')>=5)plus(cargo,'grain',1)
  if(job(c)==='waste')plus(cargo,'ore')
  if(speed(c,'craft','dig')>=5&&cargo.lime)cargo.lime++
  const hostile=mode(f,h.flag)==='war'
  add('gather',water?'Work a skiff':'Gather · '+plots[h.kind][0],{group:'Field work',hours:2,
    hint:list(cargo)+(h.flag&&!own?' · Taking local stores costs one trust.':''),
    disabled:h.gather===f.turn?'Once a roll':hostile?'Enemy patrols':''},()=>{
      h.gather=f.turn;h.find++
      give(f,cargo)
      if(h.flag&&!own)balance(f,h.flag,-1)
      c.log(water?'The boatman gives you a dry place under the thwart for the sacks.':'The last bundle goes on the high side of the cart. '+plots[h.kind][1])
      if(h.find>=4&&!['scree','chalk'].includes(h.kind)&&h.site!=='yard') {
        h.kind='chalk';h.find=0;memory(h,'Roll '+f.turn+' · Stripped to chalk by supply crews.')
        c.log('There is only white earth underneath. The grove will not come back on its own.')
      }
      c.xp('wild')
    })
  if(h.old) {
    const history=ruins[h.old],item=artefacts[h.old]
    add('date','Inspect the '+history,{group:'Old ground',hours:1,hint:'Read the occupation layers. Once per plot earn clues.'},()=>{
      c.log(h.past.join('\n\n'))
      if(!h.dated) {
        h.dated=true
        const n=1+Math.floor(speed(c,'lore','focus')/4)
        give(f,{clues:n});c.xp('lore',2)
        c.log('A '+item+' from below the ash. '+n+' clues. You copy the marks on the underside before putting it back.')
      }
    })
    if(!h.flag||own) {
      add('quarry','Dismantle the '+history,{group:'Old ground',hours:3,hint:'Gain three lime and two ore. Lose cover and surviving evidence. The former owners will remember.'},()=>{
        const old=h.old
        give(f,{lime:3,ore:2});h.old=0;balance(f,old,-1);h.scar++
        record(f,h.name+' · '+history+' cut for building stone.',i)
        c.log('A clean patch of pale turf. By next spring the shape will be gone.')
      })
      spend(c,add,'save','Conserve the '+history,'Old ground',{lime:1},'Gain two trust with the former owners. Keeps defences.',()=>{
        balance(f,h.old,2);h.saved=true;h.wall=Math.min(3,h.wall+1);c.xp('lore')
        c.log('A low enclosure goes up in the old footing. Within a week there are fresh flowers on the sill.')
      },{disabled:h.saved?'Already conserved':''})
    }
  }
  if(own) {
    if(f.home!==i&&h.site==='hall')spend(c,add,'capital','Move the seat here','Settlement',{voice:2},'Changes road supply across the basin.',()=>{
      f.home=i;c.log('You wheel the town scales here yourself. The clerks arrive in order of seniority.')
    })
    spend(c,add,'ration','Issue three grain','Settlement',{grain:3},'Replenish the local granary. Trust +1.',()=>{
      h.stock+=3;loyal(h,1);c.log('First the old women are served, then the rest in order around the well.')
    })
    const displaced=f.refugees>0
    spend(c,add,'welcome',displaced?'Settle a displaced family':'Offer a croft','Settlement',displaced?{grain:1}:{orders:1,grain:2,cane:1},
      'Grow to '+(h.pop+1)+' households. More taxes and militia, larger appetite.',()=>{
        if(displaced)f.refugees--
        if(f.acts.freedom)h.stock++
        h.pop++;loyal(h,1)
        c.log('They choose a little ground behind the outbuildings. The first thing they plant is a cutting of gooseberry bush.')
      },{disabled:h.pop>=8?'All crofts taken':''})
    spend(c,add,'meet','Call a parish meeting','Settlement',{orders:1},'Restore '+(2+Math.floor(speed(c,'heart','speech')/3))+' trust.',()=>{
      loyal(h,2+Math.floor(speed(c,'heart','speech')/3));c.xp('heart')
      c.log('One man brings up the well. Someone else says the well has been dealt with. In two hours you have a written agreement and a bucket.')
    })
  }
}
export function build(c,add) {
  const f=c.f,h=world(c),i=f.i
  if(f.page==='sites') {
    for(const [n,[key,[title,bill,hint]]] of Object.entries(plans).entries()) {
      const cost={...bill,orders:1}
      if(job(c)==='join'&&cost.cane)cost.cane--
      if(speed(c,'craft','focus')>=6&&cost.lime)cost.lime--
      spend(c,add,'make'+key,title,n<6?'Land use':'Institutions',cost,hint,()=>{
        h.site=key;h.order='';if(key==='boat')h.bridge=true
        c.log('The opening of the '+title+' is recorded on the back of a washing list. '+hint)
        record(f,title+' opened at '+h.name+'.',i)
        c.xp('craft',2);f.page='works'
      },{hours:3})
    }
    return
  }
  if(h.flag===you) {
    if(!h.site)tab(add,f,'sites','Choose a building','One primary building on a plot.','Improvements')
    else add('strip','Close '+siteName(h),{group:'Improvements',hours:2,hint:plans[h.site][2]+' Reclaim one cane. A bridge survives.'},()=>{
      h.site='';plus(f.bag,'cane');c.log('The benches are the first things the neighbours ask for. You leave them out by the road.')
    })
    if(!h.banks)spend(c,add,'bank','Raise the banks','Improvements',{lime:2,cane:1},'Lift this ground by one water level.',()=>{
      h.banks=true;c.log('The full circuit is walked in single file to tread the new earth down.')
    })
    if(!h.bridge)spend(c,add,'bridge','Lay a causeway','Improvements',{cane:2,lime:1},'Carry supplies even when this plot is flooded.',()=>{
      h.bridge=true;c.log('A line of stakes, whitewashed at the tips, shows where the footing holds in deep water.')
    })
    if(h.wall<3)spend(c,add,'wall','Build wall '+(h.wall+1),'Improvements',{orders:1,lime:2},'Adds one defence. More time to answer a siege.',()=>{
      h.wall++;c.log('Two people can pass abreast on the walk. At one corner a child has scored a board for playing at foxes.')
    })
    if(h.kind==='chalk')spend(c,add,'plant','Restore a damson brake','Improvements',{grain:2,cane:1},'Fruit and timber instead of chalk.',()=>{
      h.kind='orchard';h.find=0;c.log('Small lumps of clay protect the grafts from frost. The whole bank has the look of a fairground.')
    })
  }
  for(const j of adj[i]) {
    const l=f.land[j],path=road(f,i,j)
    if(path)add('cut'+code(j),'Break road to '+name(f,j),{group:'Roads',hours:1,hint:'Stop supplies and fast movement. May cost diplomatic trust.'},()=>{
      join(f,i,j,false);balance(f,l.flag,-1);balance(f,h.flag,-1)
      record(f,'Road cut between '+h.name+' and '+l.name+'.',i);h.scar++
      c.log('You lever up the paving stones and tip them into the dyke.')
    })
    else {
      const bill={cane:1,lime:1}
      if(h.site==='pit'||speed(c,'craft','dig')>=4)delete bill.lime
      if(hand(f,i,'wright')||job(c)==='join')delete bill.cane
      spend(c,add,'road'+code(j),'Road to '+name(f,j),'Roads',bill,'One hour travel. Share supplies across connected land.',()=>{
        join(f,i,j);c.log('They come from the other end to meet you. The two lines are a yard out so you put in a bend.')
        c.xp('craft')
        if(Object.keys(net(f)).length>=8)c.mark('road','Joined eight acres by a common road')
      },{hours:2,disabled:!open(f,i)||!open(f,j)?'Requires free land, friendship or ownership at both ends':''})
    }
  }
}
