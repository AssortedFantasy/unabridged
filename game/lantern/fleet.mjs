import {build,gifts,makeCard,names,relic,weather} from './hulls.mjs'
import {kit} from './house.mjs'
import {square} from './optics.mjs'

// The funerals run in sets of four. Save the deal, never the assembled
// boards or their prose. won and salvaged hulls are finite sets per trip.
const title=id=>build({hull:id,orientation:0}).name
const hull=f=>f.fleet
const doors=['First wake','Second wake','Third wake','Collector’s house']
export const activeBoard=f=>build(hull(f).picked)
export const inFleet=f=>f.run?.stage==='fleet'
function deal(c){
  const v=hull(c.f),boss=v.won.length===3
  const pool=names.filter(k=>!v.won.includes(k))
  const tools=Object.keys(gifts).filter(k=>!v.gifts.includes(k))
  v.choices=[]
  for(let n=0;n<2;n++){
    const id=boss?'window':c.pick(pool),gift=c.pick(tools)
    pool.splice(pool.indexOf(id),1);tools.splice(tools.indexOf(gift),1)
    v.choices.push(makeCard(c,id,n===1,gift))
  }
}
function launch(c){
  const f=c.f,{pad}=kit(c)
  f.fleet={thread:5+pad,won:[],lace:[],choices:[],picked:null,gifts:[],coin:0,echo:[],show:'',mode:'',strikes:0,beats:0,bell:false}
  deal(c)
  c.log('The funeral boats go past one at a time, a single candle at each end. Between them swim the widows in their black dresses. “Anything of his,” says one. “He was on the printing boat.”')
}
function land(c,cut){
  const f=c.f,v=hull(f)
  f.fleet=null
  if(cut&&!v.bell){
    c.log('The widow pulls you out by the cuff. You come away with the smell of old lilies on your hands. Everything still aboard goes down with the ship.')
    return
  }
  if(!v.won.length){c.log('You sit on the pier and watch the last of the candles go out.');return}
  if(cut)c.log('A pilot answers the bell and brings in a little boat heaped with the things you thought you’d lost.')
  const pay=v.coin+v.lace.length*4
  c.give('coin',pay)
  c.xp('guile',Math.min(3,v.won.length))
  c.log('You split the toll with the widows. Your share is '+pay+' coin.')
  for(const id of v.lace)if(!f.heirlooms.includes(id)){
    f.heirlooms.push(id)
    c.log('From '+title(id)+' you bring back '+relic(id)+'.')
    c.give('lanternLace')
  }
  if(v.won.length===4){
    f.victories++
    if(!f.fastest||f.fastest>v.beats)f.fastest=v.beats
    if(c.mark('bailiff','Took the shadows off the collector')){
      c.give('lanternBottle')
      c.log('In the morning the tall man comes ashore carrying his table. It is already laid for breakfast. He stands there shivering until the widows let him sit down.')
    }else{c.give('gem');c.log('Once again a pair of heavy bottles for the tax office. Your cut is a gem.')}
    if(!v.strikes&&c.mark('dry','Crossed the whole funeral fleet untouched')){
      c.give('lanternShoes')
      c.log('One of the swimmers takes a pair of dancing shoes out of her basket. “Dry as the day I made them.”')
    }
  }
  if(f.heirlooms.length===7&&c.mark('seven','Nothing of theirs left on the water')){
    c.give('lanternFolio')
    c.log('They spread it all out on a table and sit for one photograph. The photographer has to ask the dead to squeeze up. They give you the negative.')
  }
}
export function rescued(c,b,won){
  const f=c.f,v=f.fleet
  f.run=null
  c.move('lanternStairs')
  if(!won){land(c,true);return}
  const {hull:id,hard}=v.picked
  v.won.push(id);v.picked=null
  if(b.lace)v.lace.push(id)
  v.echo=b.trace;v.mode='';v.coin+=hard?12:5;v.thread=b.thread;v.strikes+=b.hurt;v.beats+=b.beat
  if(v.won.length===4){land(c,false);return}
  c.log('You slip down the wet side of '+title(id)+'. The lanterns on the next two boats are coming level. The widows hold out a basket.')
  deal(c)
}
function trace(f){
  const v=f.fleet
  return v.source?f.records[v.source].trace:v.echo
}
export function stairs(c){
  const f=c.f,v=f.fleet
  if(!v)return [
    'Three boats, then the collector’s house. Keep one supply of thread. Take a tool on each boarding and keep it until the trip ends. One vessel in each pair faces rough weather and pays more.',
    'Put ashore after any deck or risk the cargo. Recover each vessel’s lace for its heirloom and extra pay. A perfect four-deck crossing earns the widows’ shoes.',
    'Heirlooms '+f.heirlooms.length+'/7'+(f.heirlooms.length===7?'':' · still afloat '+[...names,'window'].filter(k=>!f.heirlooms.includes(k)).map(title).join(', ')),
    f.victories?f.victories+' complete crossings · fastest '+f.fastest+' beats':''
  ].filter(Boolean).join('\n\n')
  if(v.show==='archive')return 'Borrow the steps of your fastest crossing of an old street. The wick follows them exactly, even through stone. Choose bright or black before boarding.'
  return [
    doors[v.won.length]+' · '+v.thread+' thread · '+v.beats+' beats · '+(v.coin+4*v.lace.length)+' coin aboard'+(v.bell?' · pilot standing by':''),
    v.gifts.map(g=>gifts[g].join(' · ')).join('\n'),
    v.lace.length?'Heirlooms aboard · '+v.lace.map(title).join(', '):'',
    trace(f).length?'Double '+(v.mode||'off')+' · '+trace(f).map(square).join(' '):'',
    ...v.choices.map(card=>{
      const d=build(card)
      return (card.hard?'Leeward':'Windward')+' · '+d.name+' · '+(card.hard?12:5)+' coin\n'+
        (card.wind?weather[card.wind][1]+' ':'')+'Door '+d.door+' · '+d.goals.map(g=>g[0]+' '+['shade','light','crosslight'][g[1]]).join(' · ')+
        (d.bailiff?' · bailiff '+d.bailiff:'')+'\n'+gifts[card.gift].join(' · ')
    })
  ].filter(Boolean).join('\n\n')
}
export function mooring(c,add){
  if(!c.f.records.heart)return
  add('stairs','Descend the widow stairs',{group:'The lake',hours:0,hint:'Board the funeral fleet. Four decks share one supply of thread.'},()=>{
    c.move('lanternStairs');c.log('Below the last dry step a brass handrail runs into the water.')
  })
}
export function fleetActions(c,add,begin){
  const f=c.f,v=f.fleet
  if(v?.show==='archive'){
    for(const [id,r] of Object.entries(f.records))if(r.trace)add('trace'+id,'Use '+r.name+' · '+r.trace.length+' marks',{hours:0,group:'Old routes',hint:r.trace.map(square).join(' ')},()=>{
      v.source=id;v.mode='bright';v.show='';c.log('You wind the old steps onto the drum.')
    })
    add('archiveback','Use the previous deck instead',{hours:0},()=>{v.source='';v.mode='';v.show='';c.log('You put away the archive.')})
    return
  }
  if(!v)add('sail','Take the next funeral',{hint:'Start a new four-deck voyage.'},()=>launch(c))
  else{
    v.choices.forEach((card,i)=>{
      const board=build(card)
      add('deck'+i,'Board '+board.name+' · '+gifts[card.gift][0],{group:'The crossing',hint:(card.wind?weather[card.wind][0]:'Calm')+' · '+board.limit+' base beats.'},()=>{
        v.gifts.push(card.gift);v.picked=card
        const load=kit(c)
        load.pad=v.thread-3;load.gifts=v.gifts.slice()
        load.extra+=v.gifts.includes('plume')?2:0
        load.free+=Number(v.gifts.includes('nail'))
        if(v.mode){load.echo=trace(f).slice();load.negative=v.mode==='black'}
        v.source=''
        begin(board,load)
      })
    })
    if(trace(f).length)for(const mode of ['bright','black',''])if(mode!==v.mode){
      add('use'+mode,mode?'Use a '+mode+' double':'Travel without a double',{group:'Ghost light',hours:0,hint:'Replay the displayed steps on the next deck.'},()=>{
        v.mode=mode;c.log(mode?'A second hand takes up the wick.':'The hand goes still.')
      })
    }
    if(f.home||c.done('below:moonvows'))add('archive','Choose an old route',{group:'Ghost light',hours:0},()=>{
      v.show='archive';c.log('Vale fetches a stack of glass strips.')
    })
    if(v.coin>=5)add('patch','Buy two thread',{group:'The basket',hours:0,hint:'Spend 5 coin from this cargo.'},()=>{
      v.coin-=5;v.thread+=2;c.log('The widow knots fresh thread onto the old.')
    })
    if(!v.bell&&c.state.bag.belowBell)add('ring','Hire a pilot',{group:'The basket',cost:{belowBell:1},hint:'On failure land all earlier cargo.'},()=>{
      v.bell=true;c.log('The pilot ties the bell into her hair and dives.')
    })
    add('land',v.won.length?'Land the cargo now':'Give up this voyage',{group:'The basket',hours:0},()=>land(c,false))
  }
  add('landing','Return to the landing',{hours:0,hint:'Keep any voyage in progress.'},()=>{c.move('lanternPier');c.log('You climb back up through the hanging nets.')})
}
