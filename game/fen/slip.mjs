import {showList,judge} from './shows.mjs'
import {startRound,board,manifest,disembark,returnFare,waiting} from './passengers.mjs'
import {letters,list,itinerary,available,request,berth} from './letters.mjs'
import {slipInit,growActions,growScene,names,short,glossary,rotate} from './houses.mjs'
import {title,stops,tide,waters,arcs,stock,fleet,toll,step,beatScene,layovers} from './postroad.mjs'
import {houseWork,settleScene,settleActions} from './residents.mjs'

const count=c=>list(c.f.slip).length>=2||c.done('aqueduct:union')||c.f.tribute==='steps'?3:2
const setup=t=>t.boats.map(b=>b.name+' · '+short(b.code)).join('\n')
const detail=k=>letters[k].space+' berths · '+itinerary(k)+'. '+letters[k].lead
const status=t=>Object.entries(t.progress).map(([k,j])=>{
  const rule=letters[k].want?.[j]
  const next=!rule?'':rule==='ten'?'arrive by beat ten':rule==='pair'?'wake a matched pair':rule==='hull'?'keep 2 hull':'wake '+rule
  return letters[k].name+' · '+itinerary(k,j)+(next?' · next stop needs you to '+next:'')
}).join('\n')
const stopAt=(t,k)=>Object.keys(t.progress).filter(x=>letters[x].way[t.progress[x]]===k)
const complete=(t,k)=>t.progress[k]===letters[k].way.length
const rules=[
  'Take a house or two, load letters up to the berth limit, cast off and come back to Low Street. Only letters with every call made pay out. There is no loss on an abandoned trip. The boats wait for you while you travel elsewhere.',
  'At the start of each beat the bracketed rib of every house wakes, filling stores up to their caps. Opposite twins work twice. Then pay the crossing cost. You need at least one hull left. The next rib wakes next beat. A change of lead rib skips ahead on just the first house.',
  glossary,
  'Wait at anchor to advance the ribs and tide, mending one hull. At a landing you may fill one store once per voyage. Letters with special requirements check on arrival, before you can take supplies. If you miss a stamp, leave and come back.',
  'Slack has ordinary fares. Flood discounts drive on outward paths, Ebb on their return. Mist adds one light on dark passages. Gale adds a hull to all fares. Dark adds a light on every passage. The chart shows outward paths first. You can always go both ways.'
].join('\n\n')
function map(t){
  const r=waters(t)
  return 'Read across for the Flood discount, back for Ebb. Every link goes both ways.\n\n'+Object.keys(stops).map(k=>{
    const exits=r.filter(a=>a[0]===k)
    if(!exits.length)return ''
    return title(k)+' → '+exits.map(([,b,d,l,h])=>title(b)+' ('+(toll({drive:d,light:l,hull:h}))+')').join(', ')
  }).filter(Boolean).join('\n')+'\n\n'+(t.beat?'Next beat '+(t.beat+1)+' · '+tide[t.beat%6]+'. ':'')+'All crossings also cost one food.'
}
function homeName(c){
  if(c.done('aqueduct:home'))return 'A house has come to rest in the deep ruts of Low Street. A long strip of yellow paper hangs out of a high window.'
  if(c.done('aqueduct:run'))return 'Behind the slip a line of eel fry curls up into the sky. The travelling house is expected shortly.'
  if(c.done('aqueduct:sky'))return 'The guesthouse in the sky sends down a little rain each day for the mail.'
  return 'A pair of deep ruts runs straight out into the water. Seven years ago an entire house went out with the post.'
}
export function slipScene(c){
  const s=c.f.slip
  if(!s)return homeName(c)+' Valla Freight is growing a letter box. The red flag has already opened into a flower.'
  const t=s.trip||fleet(c)
  if(s.mode==='shows')return 'Exhibit any hitched house by calling at the named landing during a voyage. No registration needed. Judging happens on arrival and you keep the certificate even if the tug brings you in. Six coins per breed.\n\n'+showList(s)
  if(s.mode==='chart')return map(t)
  if(s.mode==='help')return rules
  if(s.mode==='residents')return settleScene(c)
  if(s.mode==='grow')return growScene(c)
  if(s.trip)return [beatScene(t),t.packet?manifest(t):status(t),stops[t.at][1]].join('\n\n')
  const pack=berth(s.loads)+'/'+t.seats+' berths · '+t.boats.length+'/'+count(c)+' houses · '+list(s).length+' letters returned.'
  if(s.mode==='fleet')return pack+'\n\n'+(setup(t)||'No houses hitched.')+'\n\n'+stock(t)+'. '+glossary+'\n\nTwo letters returned, the public stair charter or six public works at Twelve Towers let you hitch a third house.'
  if(s.mode==='letters'&&!available(c).length)return 'The letter rack is empty. You can still sail a passenger packet from the desk. Destinations change with every successful return.'
  if(s.mode==='letters')return pack+'\n\n'+(s.loads.map(k=>letters[k].name+' · '+detail(k)).join('\n')||'Select the letters for this journey. Stamps are collected in order within each letter. You can work on several at once.')
  return [homeName(c),pack+' Best return: '+s.best+' letters together. '+(setup(t)||'Hitch at least one house.'),
    s.loads.map(k=>letters[k].name+' · '+itinerary(k)).join('\n')||(!available(c).length?'All current letters home. Try carrying passengers.':s.best?'The sorter has '+available(c).length+' unsent letters.':'Load your letters. A first run goes from Low Street through Boot Ford to the Tatter Fair and back.'),
    s.stamps&&!s.circuit?'Fares still to land from '+waiting(s)+'.':'',
    s.promise?'The post now carries '+(s.promise==='live'?'cuttings':'displaced families')+' first.':s.done.reply?'Visit Valla on the bank to settle the future of the post.':list(s).length>=3?'Valla has a last letter for you at the desk.':'Return three letters to hear what happened here.'].join('\n\n')
}
export function slipLead(c){
  const s=c.f.slip
  if(!s)return ''
  if(s.trip)return ' Fourth Slip · '+title(s.trip.at)+' · beat '+(s.trip.beat+1)+'/'+s.trip.limit+'.'
  return ' Fourth Slip · '+list(s).length+' post routes complete.'
}
function recede(c,t){
  const s=c.f.slip
  s.trip=null;s.mode='desk'
  if(t.packet){returnFare(c,t);houseWork(c.f,s.promise==='live'?2:1);return}
  const done=s.loads.filter(k=>complete(t,k))
  if(!done.length){c.log('Back in the ruts at Low Street. The letters go back in the bag. No full route this time.');return}
  for(const k of done){
    const l=letters[k]
    s.done[k]=true;c.give('coin',l.cash);c.log(l.home+' '+l.cash+' coin.')
    if(k==='vigil'){c.give('fenWick');c.mark('vigil','Kept seven night bells in the fen')}
    if(k==='reply')c.mark('reply','Brought Valla an answer after seven years')
    if(k==='sky')c.mark('airmail','Served the high door of Twelve Towers')
    if(k==='oath')c.mark('oath','Set aside the Land of the Wet Feet')
  }
  houseWork(c.f,s.promise==='live'?2:1)
  c.xp('wild',Math.min(3,done.length))
  if(!s.best){c.mark('post','Brought the travelling street home');c.log('The chief sorter cuts a notch in the post. Grow more houses in the slips or speak to the families on the bank.')}
  s.best=Math.max(s.best,done.length)
  if(!s.keel&&(s.best>=2||list(s).length>=3)){
    s.keel=true;c.give('fenKeel');c.mark('keel','Grew a reversible keel')
    c.log('A new shoot has grown on the bottom of the leading house. Valla saws it off and files it at both ends. A switch keel. Let it catch the water the other way and you can go backwards at full speed. Take it to the Wet Stair at Twelve Towers.')
  }
  if(s.best>=3&&!s.royal){
    s.royal=true;c.give('fenWax',3);c.give('fenTow',3)
    c.log('A full mailboat earns the old rate for a royal crossing. Three cakes of wax, three bundles of reed tow.')
  }
  s.loads=s.loads.filter(k=>!s.done[k])
}
function preview(t,r,next){
  const ask=stopAt(t,r.k)
  const hints=ask.map(k=>letters[k].name+' · '+(next&&request(t,k,next)||'stamp'))
  return [toll(r)+'.',...hints].join(' ')
}
function move(c,t,r,n){
  const f=c.f,s=f.slip
  s.trip=n
  if(r.k){
    const log=[title(r.k)+'. '+stops[r.k][1]]
    judge(c,n,log)
    disembark(n,log)
    for(const k of stopAt(t,r.k)){
      const msg=request(t,k,n)
      if(msg)log.push('No stamp for '+letters[k].name+'. '+msg+' Leave and return.')
      else log.push(letters[k].log[n.progress[k]++])
    }
    c.log(log.join('\n\n'))
    if(r.k==='home')return recede(c,n)
  }else c.log('The houses turn on the slack of their ropes. The next set of ribs comes forward.')
  if(n.beat>=n.limit){
    s.trip=null;s.mode='desk'
    c.log('The last bell catches you away from home. The post crew comes out with a steam tug. Back at Low Street the letters are still waiting for another attempt.')
  }
}
function sail(c,add){
  const s=c.f.slip,t=s.trip
  if(t.packet)board(c,add,t)
  for(const r of [...arcs(t),{k:null,patch:true}]){
    const {next,error}=step(t,r)
    add('post'+(r.k||'wait'),r.k?'Cross to '+title(r.k):'Wait at anchor',{group:'Post road',hours:1,
      hint:(r.k?preview(t,r,next):'Wake the ribs. Repair 1 extra hull.')+(next&&r.k!=='home'?' End: '+[next.food,next.drive,next.light,next.hull].join('/')+' food/drive/light/hull.':'')+(next?.beat===t.limit&&r.k!=='home'?' Last beat. You’ll miss the return.':''),
      disabled:error||r.k==='home'&&!(t.packet?t.packet.landed.length||t.packet.board.some(x=>x.to==='home'):Object.keys(t.progress).some(k=>complete(t,k)))&&'Finish at least one route, or call the tug.'||''},()=>move(c,t,r,next))
  }
  if(t.brakes)add('postskip','Advance the lead by one rib',{group:'On the water',hours:0,hint:'Skip one rib on '+t.boats[0].name+' only. '+t.brakes+' changes left.'},()=>{
    t.twist=(t.twist+1)%6;t.brakes--;c.log('The leading house shivers. Its forward rib folds up out of the way.')
  })
  if(!t.stops[t.at])for(const [label,key,text] of layovers[t.at]||[])add('postfill'+key,label,{group:'One stop here',hours:0,hint:'Fill '+key+' · '+t[key]+'/'+t.cap[key]+'. Once here per voyage.',disabled:t[key]===t.cap[key]?'Already full.':''},()=>{
    t[key]=t.cap[key];t.stops[t.at]=true;c.log(text)
  })
  add('posttug','Call the tug',{group:'On the water',hours:0,hint:'Abandon this trip. All your letters stay loaded for another attempt.'},()=>{
    s.trip=null;s.mode='desk';c.log('A red flag runs up. The tug comes nosing through a forest of willow poles. There is a tin of biscuits on the deck and a pot of tea in the engine room.')
  })
}
export function slipActions(c,add){
  if(c.at!=='fenLane'&&c.at!=='fenSlip')return
  const f=c.f,s=f.slip
  if(c.at==='fenLane'){
    if(c.items.aqueductFrame&&c.done('aqueduct:casement'))add('slipway',f.slipway?'Pass through to the Wet Stair':'Fit the missing window to the fourth slip',{group:'Fourth slip',hint:f.slipway?'One hour to the town below Twelve Towers.':'Open a two-way door for the travelling post. Keep the window.'},()=>{
      if(f.slipway){c.move('aqueductSea');c.log('A narrow flight of steps runs up the inside of a rain shower. When you look out the window you are looking down at a town on an iron shelf.')}
      else {f.slipway=true;c.mark('door','Opened the fourth slip to the sky');c.log('Put the window where it ought to have been. The sky comes down to fit it. A hand comes out and feels for the catch. The door to the Wet Stair is open.')}
    })
    return
  }
  if(!s){
    add('seedpost','Grow a travelling post office',{hint:'Sail a house down the old roads of the fen. No bank book or charter required.'},()=>{
      f.slip=slipInit()
      c.log('Valla Freight stamps an old envelope with the heel of her boot and folds it round a shoot. By the time you have finished your tea it is big enough to stand up in.\n\n“Walk the street from one end to the other. Six ribs to a house. Each one knows what to do when it touches the water. Your trouble will be getting them to take turns.”\n\nYour first house is ready. Load the red boot, cast off and call at Boot Ford and the Tatter Fair. Come home for your pay.')
    })
    return
  }
  if(s.mode==='grow')return growActions(c,add)
  if(s.mode==='residents')return settleActions(c,add)
  const nav=(id,label,hint,g='Post office')=>add('mail'+id,label,{hours:0,hint,group:g},()=>{
    s.mode=id;c.log(label+'.')
  })
  if(s.mode!=='desk'){
    nav('desk',s.trip?'Return to the voyage':'Return to the desk','Keep your choices.')
    if(s.mode==='letters'){
      const av=available(c)
      for(const k of av){
        const l=letters[k],on=s.loads.includes(k)
        add('load'+k,(on?'Unload · ':'Load · ')+l.name,{hours:0,group:on?'On board':av.indexOf(k)<5?'Letters':'Longer journeys',hint:detail(k)},()=>{
          if(on)s.loads=s.loads.filter(x=>x!==k)
          else s.loads.push(k)
          c.log(l.name+(on?' goes back into the pigeonhole.':' · '+l.lead))
        })
      }

    }
    if(s.mode==='fleet'){
      for(const [i,b] of s.lots.entries())if(b){
        const on=s.chosen.includes(i)
        add('hitch'+i,(on?'Unhitch ':'Hitch ')+b.name,{group:'Convoy',hours:0,hint:names[i]+' · '+short(b.code)+'. The first hitched house leads.',disabled:!on&&s.chosen.length>=count(c)?'Unhitch a house first.':''},()=>{
          if(on)s.chosen=s.chosen.filter(j=>j!==i)
          else s.chosen.push(i)
          c.log(b.name+(on?' swings back to its mooring.':' comes alongside.'))
        })
        if(on)add('turnhouse'+i,'Turn '+b.name,{group:'First wake',hours:0,hint:'Lead with the next rib: '+short(rotate(b.code,1))+'.'},()=>{
          b.code=rotate(b.code,1);c.log(b.name+' · '+short(b.code)+'.')
        })
      }
    }
    return
  }
  if(s.trip)sail(c,add)
  else{
    const t=fleet(c),used=berth(s.loads)
    if(available(c).length)add('castpost','Cast off · '+used+'/'+t.seats+' berths',{hours:0,hint:'Be back within '+t.limit+' beats. A crossing or wait takes one hour.',group:'Post office',disabled:!t.boats.length?'Hitch at least one house.':!used?'Load a letter first.':used>t.seats?'Unload a letter or add beds.':''},()=>{
      s.trip=t;c.log('The office stamps its own floor and takes to the water. First wake: '+t.boats.map(b=>b.code[0]).join(', ')+'.')
    })
    if(s.best)add('packetboat','Run a passenger packet',{group:'Post office',hours:0,disabled:!t.boats.length?'Hitch at least one boat.':'',hint:'Keep the mail ashore. Take fares at each landing. Four in one voyage earn a coracle.'},()=>{
      t.progress={};startRound(s,t);s.trip=t
      c.log('A line forms at the end of the plank. Ask where they’re going. You can pick up a fare at each landing, including this one. Bring home receipts before the last beat.')
    })
    if(available(c).length)nav('letters','Sort the letters','Take more than one if you have room.')
    nav('fleet','Hitch and turn houses','Set the order and starting rib of each house.')
    nav('grow','Grow and splice reed houses','Four slips. Cross any two cuttings. No material cost.')
    if(s.best)nav('shows','Check the house shows','Breed for three working tests. Enter on any voyage.')
    nav('residents','Meet the families','Settle returned letters and visit the new moorings.')
  }
  nav('chart','Read the post chart','Crossings and base fares.','Chart and rules')
  nav('help','Read the travelling rules','Ribs, weather and letters.','Chart and rules')
}
