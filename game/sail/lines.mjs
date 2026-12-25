// Independent working lines share the Magpie with cargo. A working line
// blocks navigation until cut or secured. A tow persists across legs only.
import {active,district,eye,hand,present,stout} from './winter.mjs'
const calls={
  D3:{id:'lantern',name:'The empty lighter',length:12,load:1,demand:0,
    desc:'The tarpaulin has come loose from the stern. Somebody tied an empty lantern to the forestay. The hull is rolling just enough to scoop a little water every time.',
    done:'You lever the locker open. A pair of boots with socks tucked inside, a crust of bread and the orders for the last run of the lift. The dates are seven years old. The bread is fresh.'},
  C2:{id:'lifeboat',name:'Pig Iron Pier',length:16,load:2,demand:1,
    desc:'The road to the pier has gone. Eight people are gathered on a little stage just clear of the tide. Each has a cloth bundle on the left arm, as small as a baby.',
    done:'A boy runs down from the school at Down with a row of mugs hanging from his fingers. They have only six blankets for eight. They sit shoulder to shoulder and share.'},
  B4:{id:'kilnboat',name:'The broken tile boat',length:14,load:1,demand:1,
    desc:'With one oar the steersman is sweeping a little half circle in the chop. Somebody aboard is calling for him to stop it. Half the cargo has shifted and the new waterline runs across the oven door.',
    done:'“Osa would have had us off by breakfast.” They miss her. The steersman hands you the carpenter’s iron and offers to show you how to lock a shear pin into a makeshift axle.'},
  A2:{id:'heavy',name:'The lamp tenders',length:19,load:2,demand:2,
    desc:'The broken tender is hung up by the bows, a cleaning rag still tied round the figurehead’s eyes. A woman lifts one hand from the rail, no more than that. At her side a great black lamp is floating with its wick lit.',
    done:'The woman from the bow is Mat’s daughter. They carry the black lamp ashore between them, coughing at the soot. She comes back for the men, then sends you the oil for a winter’s work.'},
  E1:{id:'shell',name:'The oyster cutter',length:10,load:1,demand:0,
    desc:'With every rise of the water the cutter loses another basket. The growers have tied themselves into the rigging with twine thin enough to move when the wind blows.',
    done:'The youngest of the growers sets a little pink shell in your hand. Something bright rolls about inside it. “You can give it to your girl or sell it. She’d sooner have the cash, I expect.”'}
}
const bound={lifeboat:'D2',kilnboat:'E5',heavy:'B1'}
const available=(c,p)=>p==='D3'?c.done('sail:winter'):p==='C2'?active(c):true
const knots=['calm','lift','roller','breaking']
const seaAt=(x,n)=>[1,2,0,3,2,1,0,2][(x.offset+n)%8]
function adjust(c){
  const f=c.f
  return {
    power:3+Number(hand(c)>=3)+Number(hand(c)>=6)+Number(present(c,'sea'))+Number(f.mate==='smith'),
    cap:6+Math.min(3,c.trait('sail'))+Number(f.mate==='diver')+Number(!!f.kilnboat),
    rescue:1+Number(stout(c)>=3)+Number(f.crew.includes('diver'))+Number(c.trait('warmth')>0||c.trait('rain')>=2)
  }
}
export function loseTow(c){
  const f=c.f
  if(f.towline||f.line)c.log('The other boat goes back on her own anchor. You can try the line again at the original position.')
  f.towline=null
  f.line=null
}
export function deliver(c){
  const f=c.f,k=f.towline
  if(!k)return
  const a=calls[k],id=a.id
  if(bound[id]&&bound[id]!==f.p)return
  f.towline=null
  if(id==='lifeboat'&&(!active(c)||c.hour>f.winter.deadline)){
    c.log('The signal comes too late. The empty boat knocks gently on the stone steps.')
    return
  }
  c.log(a.done)
  f[id]=true
  c.xp('heart',2)
  c.mark(id,'Brought in '+a.name.toLowerCase())
  if(id==='shell'){c.give('gem');c.give('sailFlare')}
  if(id==='heavy'){c.give('oil',5);c.give('sailLamp')}
  if(id==='kilnboat'){c.give('iron',2);c.give('sailGloves')}
  if(id==='lantern'){c.give('sailTackle',2);c.give('coin',6)}
  if(id==='lifeboat')c.give('sailWrap',2)
  if(f.shell&&f.heavy&&f.kilnboat&&c.mark('salvage','Cleared the winter rescue board')){
    c.give('sailSkins')
    c.log('The cutter men have made you a coat. There is a strip of bright white cloth inside each sleeve so a man in the water can wave it.')
  }
}
function preview(c,kind){
  const r=c.f.line,a=calls[r.from],{power,cap,rescue}=adjust(c)
  const swell=seaAt(r,r.turn),double=r.tackle?2:0
  let tension=r.tension+swell,distance=r.distance,wet=r.wet+1+a.demand
  if(kind==='pull'){distance+=power+double;tension+=2}
  if(kind==='hold'){distance+=1+double;tension-=1}
  if(kind==='slack'){distance-=2;tension-=6}
  if(kind==='wave'){
    distance+=swell+1+double
    tension+=swell<=1?-2:1
  }
  if(kind==='bail'){wet-=rescue+4;tension-=2}
  if(kind==='pair'){distance+=power+4;tension-=2}
  if(kind==='hauler'){distance+=power+1;tension++}
  if(r.tackle)tension--
  return {distance:Math.max(0,distance),tension:Math.max(0,tension),wet:Math.max(0,wet),snap:tension>cap,wash:wet>=14,home:distance>=a.length}
}
const labels={pull:'Haul the windlass',hold:'Hold with the pawl',slack:'Pay out two yards',wave:'Roll with the swell',bail:'Bail out the skiff',pair:'Send two fresh hands',hauler:'Brace both feet'}
function turn(c,kind,v){
  const f=c.f,r=f.line
  r.turn++
  if(v.snap||v.wash){
    c.log(v.snap?'The line parts with the sound of a wet shirt tearing. The bight shears two planks out of the skiff.':'A heavy sea fills the skiff. Your people swim back along the line hand over hand.')
    f.line=null
    f.hull=Math.max(1,f.hull-1)
    c.hurt(2)
    return
  }
  if(v.home){
    f.towline=r.from
    f.line=null
    c.log('You get a thick hawser round the bow. Every leg under tow takes an hour longer. Bring the boat into '+(bound[calls[r.from].id]||'any port')+'.')
    c.xp('craft',2)
    return
  }
  if(kind==='hauler')r.used=true
  Object.assign(r,{distance:v.distance,tension:v.tension,wet:v.wet})
  c.log(({pull:'Another full turn on the drum.',hold:'The pawl shakes in its seat.',wave:'You wait for the hull to lift and pull with the weight of your body.',slack:'The rope clears itself in a shower of dirty water.',bail:'A bucket of gritty water over the side. Two more after it.',pair:'The fresh watch puts their shoulders to the bar.',hauler:'You get the load up against the gunwale and lean.'})[kind])
}
export function lineWork(c,add){
  const f=c.f,r=f.line
  if(r){
    for(const [kind,label]of Object.entries(labels)){
      if(kind==='hauler'&&(r.used||c.rank('blade')+c.trait('might')<3))continue
      if(kind==='pair'&&!c.has('sailTin'))continue
      const v=preview(c,kind)
      const warning=v.snap||v.wash?' Lose skiff, 1 hull and 2 health.':v.home?' Secure the tow.':''
      add('line'+kind,label,{group:'Windlass',cost:kind==='pair'?{sailTin:1}:{},hint:'Yards '+v.distance+' · strain '+v.tension+' · water '+v.wet+'.'+warning},()=>turn(c,kind,v))
    }
    if(!r.tackle)add('reeve','Fit a second block',{group:'Rigging',hours:0,cost:{sailTackle:1},hint:'For this attempt gain 2 extra yards on ordinary pulls and reduce all strain gains by 1.'},()=>{
      r.tackle=true
      c.log('The block goes on with a jerk. The line hums half a note lower.')
    })
    add('cast','Cut the working line',{group:'Rigging',hours:0,hint:'End this attempt without penalty.'},()=>loseTow(c))
    return true
  }
  if(f.towline){
    add('cast','Leave the tow at anchor',{hours:0,hint:'Give up the tow. Try again at its original position.'},()=>loseTow(c))
    return false
  }
  const a=calls[f.p]
  if(a&&available(c,f.p)&&!f[a.id]){
    add('throw','Throw a line · '+a.name,{hint:'Pull '+a.length+' yards to take her under tow. Deliver to '+(bound[a.id]||'any port')+'. Keep strain within the limit and water below 14.'},()=>{
      f.line={from:f.p,offset:c.hour%8,turn:0,tension:0,distance:0,wet:0}
      c.log(a.desc)
    })
  }
  return false
}
export function lineText(c){
  const r=c.f.line,k=c.f.towline
  if(k)return 'Under tow · '+calls[k].name+'. Bring to '+(bound[calls[k].id]||'any port')+'. Each leg costs one extra hour.'
  if(!r)return ''
  const a=calls[r.from],{cap}=adjust(c)
  return a.name+'. Yards '+r.distance+'/'+a.length+' · strain '+r.tension+'/'+cap+' · water '+r.wet+'/14. Sea '+knots[seaAt(r,r.turn)]+', next '+knots[seaAt(r,r.turn+1)]+'. Keep water below 14. The skiff takes '+(1+a.demand)+' each turn.'
}
export function deckWork(c,add,capacity,water,port){
  const f=c.f
  const act=(id,label,opts,fn)=>add(id,label,{group:'Watch',...opts},fn)
  if(f.p==='E3'&&(!f.heavy||!f.shell||!f.kilnboat))act('boardlist','Read the rescue board',{hours:0},()=>{
    c.log(['Your own boat comes first. A skiff full of water will sink, whatever the load on the line.',
      !f.shell&&'Oyster growers at E1. Any harbour.',
      !f.kilnboat&&'Tile boat at B4. Bound for E5.',
      !f.heavy&&'Lamp tenders at A2. Take to B1.',
      'A warm coat helps in the skiff. Broaden your stance for a single hard pull with blade and might totalling 3. A rigger’s craft and a pilot’s sea gear help throughout.'].filter(Boolean).join(' '))
  })
  if(c.has('sailPatch')&&f.hull<capacity(f))act('patchkit','Press a pitch patch into the seam',{cost:{sailPatch:1},hours:0,hint:'Recover up to 3 hull, or 5 with combined craft and might of 4.'},()=>{
    f.hull=Math.min(capacity(f),f.hull+(hand(c)>=4?5:3))
    c.log('A wad of warm canvas sharp with the smell of pitch. The thin jet at your knee stops dead.')
  })
  if(!port&&f.water<water(f)&&c.has('sailMug'))act('fill','Decant the water can',{hours:0,cost:{sailMug:1},hint:'Add three jars of water.'},()=>{
    f.water=Math.min(water(f),f.water+3)
    c.log('You wet the cork before you put it back in. Not a drop lost.')
  })
  if(!f.reach&&(c.trait('sail')>=2||eye(c)>=4||c.done('below:sluice')))act('reach','Plot a short reach',{hours:0,hint:'Ignore headwinds and avoid exposed coral on the next leg. Uses one water.',disabled:f.water<2?'Keep a second water for the crossing.':undefined},()=>{
    f.reach=true
    f.water--
    c.log('The chart is quite wrong. A dark thread of water close in under the reef shows where the sea has taken a fresh bite.')
  })
  if(!f.brace&&(c.has('sailTin')||stout(c)>=4&&f.crew.length)&&f.lastBrace!==c.day)
    act('brace','Post a storm watch',{hours:0,cost:stout(c)>=4&&f.crew.length?{}:{sailTin:1},hint:'Once a day. Take no squall damage on the next crossing. A crew and 4 heart plus speech save the tin.'},()=>{
      f.brace=true
      f.lastBrace=c.day
      c.log('Your relief has wrapped a cloth round the answering bell, leaving the sound of the sea sharply clear.')
    })
  if(port&&f.p!=='E3'&&stout(c)>=3&&c.has('sailTin')&&f.saluted!==f.p&&f.hold.some(x=>x.due>=c.hour)){
    act('stamp','Feed the stevedores',{cost:{sailTin:1},hint:'Add 4 hours to every express deadline still open. Must visit another port to repeat here.'},()=>{
      f.saluted=f.p
      f.hold.forEach(x=>{if(x.due>=c.hour)x.due+=4})
      c.log('The gang agrees to work through dinner. The customs woman allows you the time in lieu.')
    })
  }
}

