import {home,sea,field,known,rank,first,crossing,jump,span,setLog,week} from './log.mjs'

export const rigs={
  water:['Reserve keg','Eight more days before thirst.',{wood:1,rope:1},'You wedge the barrel low in the bilge and get in to try for the list. A slow lean that you can correct with one foot.'],
  lead:['Split sounding weight','Take a fix on the bottom anywhere without spending a watch.',{iron:1},'The two halves bear exactly on one another. When you heave it up you get a whole slice of the floor.'],
  line:['Twice-laid warp','One more point of breaking strain on the long line.',{rope:2,oil:1},'You pay it out the length of the beach and walk it twice. Coming back you find a strand thicker than a hair but finer than the others. You splice it out.'],
  strap:['Cross belt','Six extra grip. Once during the fight hang on the belt to recover.',{cloth:2,rope:1},'You sew sitting in it. Where the weight will come on the inside of the hip you double over the cloth.'],
  skeg:['Deep skeg','Keep the boat on course a point farther to either side.',{wood:2,iron:1},'One extra foot of hard oak under the stern. It must go through the groove in the old hauling slip with an inch to spare.'],
  drum:['Shoulder drum','Two turns on the winch take in an extra length each.',{iron:2,oil:1},'A piece of the collar just touches your cheek every time you turn it. You file it away.'],
  eye:['Oblique glass','See the weight of a pull before learning the sign.',{gem:1,cloth:1},'Set at an angle it shows you the length of line just under the water, where the colour is still coming out of it.'],
  float:['Blown float','One free lift. Clip to the line to carry it up two lengths and ease the strain.',{oil:1,cloth:1},'You blow into it till your ears sing and put your thumb over the hole. Somewhere inside it now is the breath you will need.'],
  stay:['Iron knees','Four extra hull. Keep the boards on the bow from opening.',{iron:1,wood:2},'Each rib has to be pared to a flat to take the plate. The last one creaks when you run down the screw.'],
  gaff:['Crooked iron','An extra chance on the leader and a longer reach at the very end.',{iron:2,wood:1},'The hook fits round your arm just above the elbow. You leave it under a weight until the next high tide, hoping to find a bend.']
}
const yardNames=Object.keys(rigs)
export function shore(c,add){
  const f=c.f
  if(!f.start){
    add('first','Stand still for a minute',{hours:0,hint:'Watch the water beyond the birds.'},()=>{f.start=c.hour;first(c)})
    return
  }
  if(!f.ready)add('build',f.wrecks?'Build another hull':'Build a boat for one',{hours:f.wrecks?168:240,hint:'Work the drift line. '+(f.wrecks?'Seven':'Ten')+' days pass everywhere. No supplies needed.'},()=>{
    f.ready=true;c.xp('craft',3)
    c.log(f.wrecks?'You set the boards on the old marks that remain on the shale. It’s strange putting the very same hole in a new piece of wood. You shift your weight and put it in a different place.':'You haul up enough wood in a day and a night of working by the tide. It takes a long time to sort it. Some of it comes from the same boat. When you start finding pieces that go together you keep two from the bow and throw the rest back.\n\nYou step the mast off centre so that the longest thing in the boat on the way back will have room to lie straight. On the morning of the tenth day you take a hammer and knock out the second seat.')
  })
  if(f.ready){
    const launch=add('launch','Push off for the hollow latitude',{hours:144,hint:'Sail alone to the north spring. '+(12+8*Number(known(c,'water'))+f.prep)+' days of water on arrival. Risk the boat, your gear on it and your life.'},()=>{
      const hull=10+4*Number(known(c,'stay'))+Number(c.job==='join')
      const days=12+8*Number(known(c,'water'))+f.prep
      f.trips++;f.tab='';f.prep=0
      const extra=c.done('angle:champion')||c.done('angle:folio')
      f.boat={i:0,fit:[...f.fit],hull,max:hull,water:c.hour+launch.hours+days*24,bait:[2,2,2],mark:2,lure:0,fix:0,patch:2,
        rested:false,grip:10+Number(c.past==='siege')+Number(extra)+2*Number(c.trait('might')>=3)+6*Number(known(c,'strap'))}
      c.move(sea)
      c.log(crossing(c)+(extra?'\n\nA little callus left by your years on the Orr rests in exactly the right place on the hand line.':''))
    })
    add('plan','Fit out the boat · '+f.fit.length+'/3',{hours:0,hint:'Up to three alterations from ten patterns. All optional.'},()=>jump(c,'shop','The boat has three pairs of iron eyes. No room for a fourth.'))
    if(!f.prep)add('stock','Lay in extra stores',{cost:{bread:1,fish:1},hours:6,hint:'Four more days on this crossing.'},()=>{
      f.prep=4;c.log('You wash the salt out of the flesh, then dry it again in the sun, in strips like shoelaces. You can chew them without getting thirsty.')
    })
  }
  add('next','Let a season pass on the slip',{scheduled:true,hours:336,hint:'Fourteen days. Mend the boat in place. Time passes throughout the world.'},()=>{
    c.log('Grease in the runners. Every evening you fetch up the same stone from the tide line and sit with your back against it, looking out.')
  })
  if(f.trips)add('long','Work through a full year',{scheduled:true,hours:1344,hint:'56 days pass everywhere. Rebuild a lost boat, refit any lost fittings and lay in four days of extra stores.'},()=>{
    f.prep=4;f.ready=true
    if(f.lostKit){f.fit=[...new Set([...f.fit,...f.lostKit])].slice(0,3);f.made=[...new Set([...f.made,...f.lostKit])];delete f.lostKit}
    c.log('The blade goes in at the end of the old cut. You pare back just as far as the split and plug it again with a piece of white wood. In the course of the winter it takes the colour of the rest of the boat.\n\nWhen it is done you count up the days and find one missing. You give it to the sea and start again.')
  })
}
export function shop(c,add){
  const f=c.f
  for(const [i,key] of yardNames.entries()){
    const [name,hint,cost,line]=rigs[key],made=f.made.includes(key),on=known(c,key)
    const scarce=Object.keys(cost).some(k=>!c.has(k,cost[k]))
    const skill=c.job==='join'||c.job==='clock'||rank(c,'craft','focus')>=7
    const free=key==='line'&&c.done('angle:ring')||key==='eye'&&c.state.bag.ranchScope||key==='strap'&&c.done('ranch:carrier')
    const hours=made?0:free?6:scarce?skill?48:96:skill?4:12
    add('fit'+key,(on?'Remove ':made?'Fit ':free?'Adapt ':scarce?'Scavenge for ':'Make ')+name,{group:i<5?'Aft stores':'Forward stores',hours,cost:made||free||scarce?{}:cost,hint,disabled:!on&&f.fit.length===3?'Free a pair of eyes first.':''},()=>{
      if(on){f.fit=f.fit.filter(k=>k!==key);c.log('You lift the '+name+' free. The marks on the gunwale stay a little lighter than the rest.');return}
      if(!made)f.made.push(key)
      f.fit.push(key)
      c.log((scarce&&!made&&!free?'Several tides turn in the search for a missing piece. ':'')+(made?'The old fastenings take the weight.':line))
    })
  }
}
export function yardScene(c){
  const f=c.f,kit=f.fit.map(k=>rigs[k][0]).join(', ')
  return [field(c),f.ready&&!f.end?'Fittings · '+(kit||'bare boat')+' · '+(12+f.prep+8*Number(known(c,'water')))+' days on station.':'',f.tab==='shop'?'Missing materials can be salvaged with time. Three fittings at once. Removing one keeps it on the beach. All fittings aboard go down in a wreck.':''].filter(Boolean).join('\n\n')
}
export const resources=c=>{
  const b=c.f.boat
  return 'Hull '+b.hull+'/'+b.max+' · water '+span(Math.max(0,b.water-c.hour))+' · grip '+b.grip+' · '+b.patch+' patches.'
}
export function loss(c,why,damage=0){
  const f=c.f,b=f.boat
  if(!b)return
  setLog(c,why)
  c.log(why)
  if(f.fight||f.take||f.landing){
    f.shy=Math.max(week(c.hour),f.shy)
    if(f.fight||f.landing){f.cut++;f.clefts=Math.min(3,f.clefts+1)}
    f.fight=null;f.take=null;f.landing=null;f.tab=''
  }
  b.hull-=damage
  if(b.hull<=0)wreck(c)
}

export function wreck(c,thirst=false,rescue=false){
  const f=c.f,b=f.boat
  if(!b)return
  // Rebuilding a bare hull (or losing it too) does not erase the patterns
  // owed from previous wrecks. Restore the most recent rig first.
  f.ready=false;f.wrecks++;f.lostKit=[...new Set([...b.fit,...(f.lostKit||[])])]
  if(f.fight||f.landing){f.cut++;f.clefts=Math.min(3,f.clefts+1)}
  f.made=f.made.filter(k=>!b.fit.includes(k));f.fit=[];f.prep=0
  f.boat=null;f.fight=null;f.take=null;f.landing=null;f.tab=''
  // A later after-hook can fell us at sea. The engine has already
  // recovered the player at the inn. Lose the boat exactly once.
  if(rescue){
    setLog(c,'Picked up at sea. Boat lost.')
    c.log('There is a strip of paper pinned to your shirt. PICKED UP CLINGING TO AN OAR. Below it, in another hand, PLEASE SEND THE OAR BACK. The hull and its fittings are gone.')
    return
  }
  c.move(home)
  setLog(c,thirst?'Dry. Boat lost.':'Open seam. Boat lost.')
  c.log((thirst?'A little wedge of hard flesh under your tongue. You try to swallow it and it is still there. The wide end of the water keg breaks out when you lift it. You hear the last of the water running into a crack.':'A white line suddenly appears between two of the planks. You put your hand over it. The fingers go through. The water behind your knees is so cold that you stop breathing.')+'\n\n'+(f.wrecks===1?'What you remember of the way back is a board pushing up under your cheek and being sick on the same board. The second thing you find on the shale is a strip of skin an inch wide that has come off your hand. The first is your knife.':'When you wake there is sand under your eyelids. Your shoulders both slip a little as you haul yourself up the beach.')+' The hull and its fittings are gone.')
  c.hurt(14+Math.min(10,f.wrecks*2))
}
export function outbound(c,add){
  const f=c.f,b=f.boat
  const back=add('shore','Make for the shale',{hours:96,group:'Off station',hint:'The boat and fittings come home.'},()=>{
    f.returned++;c.move(home);f.tab='';f.boat=null
    setLog(c,'Turned back with '+b.hull+' hull.')
    if(b.water<c.hour+back.hours)c.hurt(8)
    c.log((b.water<c.hour+back.hours?'The last day with a dry mouth the size of a fist. ':'')+(f.sets?'You walk badly on the first day home. The hands are the worst because they keep opening out all the way. You curl them hard round the thole pins to go to sleep.':'At first you take the land to be a piece of dirt in your eye. Then it separates into two hills. At high water you can bring the boat right up beside the stumps.'))
  })
  if(b.water<c.hour+back.hours)back.hint+=' Run dry on the way. Risk 8 health.'
  if(b.hull<b.max&&b.patch)add('patch','Pay the open seams',{hours:12,group:'Off station',hint:'One patch. Recover 4 hull.'},()=>{
    b.hull=Math.min(b.max,b.hull+4);b.patch--;c.log('You pare off a piece of the seat, bend it over a little steam and hold it down with both feet while you work in a plug of waste.')
  })
  if(!b.rested)add('reset','Soak and bind the fingers',{hours:12,group:'Off station',hint:'Recover 4 grip once per voyage.'},()=>{
    b.grip+=4;b.rested=true;c.log('For twelve hours you keep the hand flat, changing the piece of cloth every time it turns stiff.')
  })
}

