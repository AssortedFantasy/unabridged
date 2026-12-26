import {weather} from '../weather/climate.mjs'
import {sites,initPassage,seasonName,launch,local,ranking,exposure,guests,trail,growth} from './bands.mjs'
import {stations,host,neighbour,neighbourScene} from './stations.mjs'
import {observe,observations,take,takeScene,causes,knowledge,trust} from './readings.mjs'
import {dry,habitat,fauna,useGround,build,projectScene} from './range.mjs'
import {testimony,report,title} from './kinship.mjs'
import {isFlood,floodView,floodActions} from './flood.mjs'

export const campID='huntCamp'
export const campPlace={name:'The white road',links:[],desc:'The moving camp of the rag-ox drovers. A tall striped pole marks the last wagon.'}
const lodge='huntLodge'
const here=(p,b)=>!b.done&&b.at===p.stop
const waiting=p=>p.returning?'pass':'steppe'
const heading=(c,p,b)=>b.done?'settled':c.place(b.at).name+' · '+(b.depart-c.hour)+'h'
const selected=p=>p.bands[p.pick]
const targets=['read','take','course','animal']
const menu=p=>targets.includes(p.menu)&&!here(p,selected(p))?'ground':p.menu
const heads=b=>b.adult+' adults and '+b.calf+' calves'
const landName=(c,p)=>c.place(p.stop).name
export function bookTitle(c,p){
  return seasonName(p)+' · '+guests(p)+' head · '+(p.active?'towards '+trail(p):'completed')+'. '+p.watch+' field watches, '+p.pacts.length+'/20 agreements. '+p.pay+' coin waiting.'
}
function directions(c,p,b){
  return b.name+' · '+heading(c,p,b)+'. '+heads(b)+'. '+b.lead+' · '+trust(b)+'. Reserve '+b.fat+'/9. Fear '+b.fear+'/6. '+
    (b.done?'':(ranking(c,p,b)[0]?'Next '+c.place(ranking(c,p,b)[0].id).name+'.':'At the destination.'))+
    (b.cart?' '+(b.cart.hay?'Hay':'Watchers')+' waiting at '+c.place(b.cart.at).name+'.':!b.done&&b.issue.relief?' '+b.issue.relief+'.':'')
}
function missing(c,b){
  return b.losses.map(l=>c.place(l.at).name+' · '+[l.calves&&(l.calves===1?'1 calf':l.calves+' calves'),l.adults&&(l.adults===1?'1 adult':l.adults+' adults')].filter(Boolean).join(', ')+
    ' lost. Danger '+l.pressure+' + shortage '+l.shortage+' − help '+l.defence+'.').join('\n')
}
function relief(c,add,b){
  if(!b.done||b.cart)return
  for(const {at} of b.losses){
    for(const hay of [true,false]){
      const place=c.place(at).name
      add((hay?'haycart':'watchcart')+at,(hay?'Send hay':'Hire watchers')+' · '+place,{group:b.name,hours:1,cost:hay?{bread:1}:{coin:3},
        hint:(hay?'Four extra feed.':'Two extra help.')+' One cart for '+b.name+'. Waits until the band returns here.'},()=>{
        b.cart={at,hay}
        c.log('Sidra makes a small cut across the old notch. “'+place+'. I remember.” '+(hay?'The carter weighs your loaf against the sacks of hay and puts one more on the cart.':'Two of the drovers who walked that stretch last time take the reins.'))
      })
    }
  }
}
function nextClock(p){return p.bands.filter(b=>!b.done).sort((a,b)=>a.depart-b.depart)[0]}
function header(c,p){
  const n=local(p,p.stop)
  return landName(c,p)+' · '+weather(c,p.stop).kind+'. '+(n.length?n.map(b=>directions(c,p,b)).join('\n'):'No moving band here. '+(p.sites[p.stop].last||'Check the route book.'))
}
export function campScene(c,p){
  const q=p.sites[p.stop],b=selected(p)
  const urgent=floodView(c,p)
  if(urgent)return urgent
  switch(menu(p)){
    case 'route':return bookTitle(c,p)+'\n\n'+p.bands.map(v=>directions(c,p,v)+'\n'+v.walk.map(k=>c.place(k).name).join(' → ')).join('\n\n')
    case 'missing':return directions(c,p,b)+'\n\n'+missing(c,b)+(b.cart?'':b.done?'\n\nSend one cart ahead before starting the next passage. It waits even if the band changes course.':'\n\nOnce the band settles, you can send a cart ahead for its return.')
    case 'ground':return header(c,p)+'\n\n'+stations[p.stop].land+' '+(p.watch?'':"Choose a band, read a sign and intervene before it moves. Time passes even away from the camp.")
    case 'course':return directions(c,p,b)+'\n\nA band takes its highest scoring road. It remembers past feeding and an elder can remember the way out. Crowds, fences, wolves and hard weather count against a road. Gain trust or wear double leading strings to lead it elsewhere.\n\n'+ranking(c,p,b).map(x=>c.place(x.id).name+' · '+x.score+' points · memory '+x.memory+', grazing '+x.graze+', other bands '+x.kin).join('\n')
    case 'read':return observations(c,p,b)
    case 'animal':return report(c,p,b)
    case 'take':return takeScene(p,b)
    case 'neighbour':return neighbourScene(c,p,q)
    case 'habitat':case 'fauna':return useGround(c,p,q)
    case 'project':return projectScene(p)
    case 'accounts':return bookTitle(c,p)+'\n\n'+(p.years.map(y=>'Trip '+y.number+' · '+y.heads+' through, '+y.bags+' taken, '+y.lost+' lost, '+y.seen+' watches.').join('\n')||'First crossing in progress.')+'\n\n'+p.notes.slice(-6).join('\n')
    case 'book':return 'Recorded '+knowledge(p)+'/10 dangers. Each morning the school buys your observations for the younger drovers. To learn a danger read a sign and choose the right response on a watch.\n\n'+
      'Each band moves about twice a day. Observe a band at the camp, follow its next move, or leave the camp and take the public roads. The herd moves in your absence. The return and later journeys require a new order. The bands grow between complete circuits.'
    case 'records':return causes[p.subject][0]+'\n\n'+p.studies[p.subject].evidence.map(j=>causes[p.subject][j+2]).join('\n')+'\n\n'+(p.studies[p.subject].right?causes[p.subject][6]:'Unconfirmed.')
    case 'kit':return 'Winter coat comes away on thorn bushes. Take a blade of bone from a kill site or a hide from a camp meat share. Worn kit helps outside the camp as well.'
  }
}
function choosePath(c,add,p,b){
  for(const x of ranking(c,p,b)){
    if(b.crossing===x.id)continue
    const able=c.wears('huntReins')||c.state.bag.nomadBell||b.trust>=1||c.rank('heart')+c.trait('speech')>=4||
      b.i===1&&p.jobs[1]?.side===0||c.job==='wolf'
    add('steer'+x.id,'Lead to '+c.place(x.id).name,{hours:1,group:'Set a route',hint:'Keep this choice until you change it. A forced change adds one fear.',
      disabled:!able?'Need trust, leading strings or Heart + speech 4':''},()=>{
      if(x.id!==ranking(c,p,b)[0]?.id)b.fear=Math.min(6,b.fear+1)
      b.crossing=x.id;c.log('The drover puts a rag on the road you chose. Two cows go up to investigate. The rest come a few yards after them and stop.')
    })
  }
  if(b.crossing)add('loose','Let the lead cow choose',{hours:0},()=>{b.crossing='';c.log('You take up the marker and stand clear.')})
}
function go(c,p,at){
  p.stop=at;p.menu='ground';p.pick=local(p,at)[0]?.i??0
  c.move(campID)
}
function begin(c,p,onSite){
  launch(c,p)
  if(onSite||p.stop==='pass')go(c,p,p.stop)
  else {p.stop='pass';c.log('The rider carries your order to the Sorrel Sea. The homeward bands are on the move. Meet them along the road.')}
}
export function passageBoard(c,add){
  const f=c.f,p=f.passage
  if(c.at===lodge&&f.page==='home'){
    if(!p)add('joinroad','Take the drovers’ count',{hours:1,group:'The white road',
      hint:'Begin an independent migration. Three bands travel to the Sorrel Sea, even when you are away. You can leave at any time.'},()=>{
      const state=initPassage(c);state.show=true
      c.log('A rag ox is a small, heavy cow with a second coat of long white hair. Once the drovers took them up from the barley lands on ropes. Then the roads came back, the oxen broke out of the pens and took a road of their own.\n\nSidra gives you a split stick. “Count them. Which calves belong to which cows. What they eat. Where they cross. My father led two hundred into the water at the bend. Nine came out on the other side. If they take that road again I want to be there.”')
      begin(c,state,true)
    })
    else{
      add('road','Join the camp on the pass',{hours:1,group:'The white road',hint:bookTitle(c,p)},()=>{p.show=true;go(c,p,'pass');c.log('The striped pole is out on the road.')})
      if(!p.active&&(!p.flood||p.flood.done))add('send','Send word for the next passage',{hours:1,group:'The white road',
        hint:'Begin at '+c.place(waiting(p)).name+'. '+(waiting(p)==='pass'?'Leave with the herd.':'The riders will bring it to you.')},()=>{p.show=true;begin(c,p,false)})
      if(p.show)add('mute','Put away the tally',{group:'The white road',hours:0,hint:'Hide public camp stops and the road journal. The oxen keep moving.'},()=>{
        p.show=false;c.log('You leave the tally by the kennel stove. Sidra will keep the count.')
      })
    }
  } else if(c.at===campID)camp(c,add,p)
  else if(p?.show&&p.sites[c.at]){
    add('camp','Visit the drovers at '+c.place(c.at).name,{hours:0,group:'The white road',hint:local(p,c.at).map(b=>b.name+' · '+(b.depart-c.hour)+'h').join(', ')||'Enter here to view movements, meet a household or manage the ground.'},()=>{
      go(c,p,c.at);c.log(stations[p.stop].land)
    })
  }
}
function camp(c,add,p){
  const b=selected(p),q=p.sites[p.stop],page=menu(p)
  const nav=(id,label,to,hint='',disabled='',fn=null,group='Camp')=>add(id,label,{hours:0,group,hint,disabled},()=>{
    p.menu=to;fn?.();c.log(label+'.')
  })
  function follow(v){
    const hours=v.depart-c.hour,next=ranking(c,p,v)[0]
    if(!next)return
    add('follow'+v.i,'Follow '+v.name,{hours,group:'Onward',hint:'Stay with this band until its next halt. Currently heading for '+c.place(next.id).name+'.'},()=>{
      p.follow=v.i;c.log('You wait to see which way the head of the column turns and fall in beside the stragglers.')
    })
  }
  const exit=()=>add('out','Return to '+landName(c,p),{hours:0,group:'Leave the camp',
    hint:isFlood(p)?'The flood continues while you are away.':''},()=>{
    c.move(p.stop);p.menu='ground';c.log('The pole swings out of sight. You are on the public road.')
  })
  floodActions(c,add,p,nav)
  if(isFlood(p)){exit();return}
  if(page==='ground'){
    for(const v of local(p,p.stop)){
      const x=exposure(c,p,v)
      nav('study'+v.i,'Watch '+v.name+' · '+(v.depart-c.hour)+'h','read',heads(v)+'. '+(x.loss?'Risk of losing '+x.loss+'.':'No losses expected.'),'',()=>{p.pick=v.i},'The herds')
      follow(v)
    }
    nav('route','Open the route book','route','Find the other bands, check likely movements and advance time.')
    nav('neighbour','Visit '+host(p,q).person,'neighbour','Agree how to use this stop. Each choice has lasting effects.')
    nav('habitat','Inspect the ground','habitat','Wolves, nesting birds, turf, lost wool and habitat work.')
    nav('kit','Make camp gear','kit')
    nav('readbook','Read the field notes','book')
    if(!p.active&&p.stop===waiting(p)&&(!p.flood||p.flood.done))add('again','Begin the next passage',{hours:1,group:'Onward',
      hint:'Return from here. New calves are born between full circuits.'},()=>begin(c,p,true))
  }
  if(page==='route'){
    for(const v of local(p,p.stop))follow(v)
    nav('accounts','Check the running count','accounts')
    const e=nextClock(p)
    if(e)add('nextband','Wait for the next movement',{scheduled:true,hours:e.depart-c.hour,hint:e.name+' at '+c.place(e.at).name+'. You stay here.'},()=>c.log('You tend the fire until the next horn sounds.'))
    if(p.pay)add('paid','Collect '+p.pay+' coin',{hours:0,hint:'Wages for the watch and your market shares.'},()=>{
      c.give('coin',p.pay);p.pay=0;c.log('The paymaster bites a piece of lead flat and seals your account with it.')
    })
  }
  if(page==='route'||page==='accounts'){
    for(const v of p.bands)if(v.losses?.length)nav('losses'+v.i,v.name+' · trace the losses','missing',
      'See where animals died this passage. Send aid once the band settles.','',()=>{p.pick=v.i},'The missing')
  }
  if(page==='missing')relief(c,add,b)
  if(page==='missing'||page==='accounts')nav('route','Back to the route book','route')
  if(page==='read'){
    observe(c,add,p,b,nav)
    nav('animal',title(p),'animal','Identify an animal across different stops.')
    if(ranking(c,p,b).length>1)nav('course','Consider the fork','course')
    follow(b)
  }
  if(page==='course')choosePath(c,add,p,b)
  if(page==='animal')testimony(c,add,p,b)
  if(page==='take')take(c,add,p,b)
  if(page==='neighbour')neighbour(c,add,p,q)
  if(page==='habitat')habitat(c,add,p,q,nav)
  if(page==='fauna')fauna(c,add,p,q)
  if(page==='project')build(c,add,p,q)
  if(page==='kit')dry(c,add)
  if(page==='book'){
    for(const [i,k]of Object.keys(p.studies).entries())nav('page'+k,causes[k][0]+(p.studies[k].right?' · confirmed':''),'records','','',()=>{p.subject=k},i<5?'Field notes':'More notes')
  }
  if(page==='records')nav('readbook','Other field notes','book')
  if(page!=='ground')nav('ground','Back to the fire','ground')
  exit()
}
export function trackLead(c,p){
  if(!p?.show)return
  if(p.flood&&!p.flood.done)return 'The water is rising at '+c.place(p.flood.site).name+'. Return to the drovers’ camp now.'
  const b=nextClock(p)
  return b?b.name+' moves from '+c.place(b.at).name+' in '+(b.depart-c.hour)+'h. Visit the drovers at a road stop to check the other bands.':
    'Next passage starts at '+c.place(waiting(p)).name+' or by order from the Long Kennel.'
}
