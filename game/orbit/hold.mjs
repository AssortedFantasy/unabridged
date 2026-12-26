import {chart,complete,directions,first,reached,replay,report,same,tilt} from './bottle.mjs'
import {flasks,traces} from './flasks.mjs'
import {mouths} from './oceans.mjs'
import {begin,fund,o,opt,place} from './common.mjs'

// Independent progress in the barge's hold. A witness and a memory
// are separate. Tipping the glass back never revokes an earlier rescue.
export const holdState=()=>({glass:-1,pours:'',phase:0,freed:[],remember:[],best:{},
  crew:[],routes:[],songs:[],friends:[],boat:null,coalition:[],settled:false,visits:[0,0,0]})
const keys='NESW'
const asMove=(key,phase)=>phase===2?String(1+keys.indexOf(key)):phase===1?key.toLowerCase():key
function description(b){
  return ['Tilt until enough drops enter H. Stop on * to collect a memory. Edges and # stop drops. Drops never cross.',
    (b.steam.length||b.furnaces.length?'V rises against gravity. ':'')+(b.furnaces.length?'Finish on F to boil. ':'')+(b.cold.length?'Finish on C to condense. ':''),
    b.keys.length?'Start a tilt on + to open | for that tilt.':'',
    b.pits.length?'! takes a drop out of play.':''].filter(Boolean).join(' ')
}
function opened(z,i){return i<4||z.freed.length>=Math.floor(i/4)*2}
function volume(c){
  const z=c.f.brine
  return z.freed.length+'/12 voices back · '+z.remember.length+' with their memories · '+c.f.fund+' in the purse.'
}
function chamberScene(c){
  const z=c.f.brine,i=z.glass,b=flasks[i],s=replay(b,z.pours)
  return [mouths[i][0]+' · '+mouths[i][1]+'. '+description(b),chart(b,s),report(b,s),
    z.pours?'Tilts · '+z.pours+(z.phase?' · moving '+(z.phase===1?'water only':'vapour only'):''):'',
    reached(b,s)?complete(b,s)?'Ready with memory.':'Ready. You can still save the memory by keeping every drop and touching each star.':s.n+s.w.length+s.v.length<b.target?'Undo the loss or set the glass upright.':''].filter(Boolean).join('\n\n')
}
function settle(c,s){
  const z=c.f.brine,i=z.glass,b=flasks[i],d=mouths[i]
  if(!z.freed.includes(i)){
    z.freed.push(i);fund(c.f,1);c.xp('heart')
    c.log(d[0]+' tumbles into the waiting cup. “Have they found the ship?” A penny rolls out after the water and lands on the lid of the common purse.')
    if(z.freed.length===2){
      c.mark('mouths','Found two voices in the ballast')
      c.give('orbitSpirit')
      c.log('Where the waters touch, a narrow river runs between two little hills. You can see blue smoke rising. Somebody down there has made a fire. You take a little of the water away in a spirit level.')
      if(c.items.signalRadio)c.log('The two currents run in different directions. At Sleet Four, off the Pale Reach, you can give separate orders to two heads now. Bring passengers back to ride the river.')
    }
    if(z.freed.length===12)c.mark('twelve','Gave twelve voices back to the sea')
  }else c.log('You put the cup back on its mark.')
  if(complete(b,s)){
    if(!z.remember.includes(i)){
      z.remember.push(i);c.give('orbitRain');c.xp('lore')
      if(z.remember.length===12){
        c.mark('whole','Recovered the entire memory of the drowned ship')
        c.give('orbitCoast')
      }
    }
    c.log(d[3])
  }
  const saved=z.best[i]
  if(!saved||(!saved.full||complete(b,s))&&(saved.full!==complete(b,s)||saved.tape.length>z.pours.length))z.best[i]={tape:z.pours,full:complete(b,s)}
  z.glass=-1;z.pours='';z.phase=0;c.move('orbitHold')
}
function glass(c,add){
  const z=c.f.brine,i=z.glass,b=flasks[i],s=replay(b,z.pours)
  const group='Gravity'
  for(const [k,title] of Object.entries(directions)){
    const code=asMove(k,z.phase),t=tilt(b,s,code)
    opt(c,add,'pour'+k,title+' · '+code,()=>{
      z.pours+=code
      c.log(t.n>s.n?'A mouthful of water in the cup.':t.lost>s.lost?'One little cry from the drain.':t.m.length<s.m.length?'A name comes back.':'The whole sea tips.')
    },{group,hint:report(b,t),disabled:z.pours.length>=64?'Up to 64 tilts. Undo or reset.':same(s,t)?'Nothing moves.':''})
  }
  if(c.done('signal:life')||z.phase){
    const next=(z.phase+1)%3
    opt(c,add,'splitSequence','Edit separate currents',answer=>{
      const moves=answer.replace(/\s/g,'')
      if(!/^[NESWnesw1234]+$/.test(moves))return c.log('Use NESW for both, nesw for water or 1234 for vapour.')
      z.pours=moves;z.phase=0
      c.log('One hand under the bottle and one above it. The pilot counts the turns aloud.')
    },{group:'Pilot',input:{label:'Both NESW · water nesw · vapour 1234',initial:z.pours||z.best[i]?.tape||'',limit:64},hint:'Replay from the start. Digits tilt north, east, south, west. Vapour rises against the tilt.'})
    opt(c,add,'phase',['Move both phases','Move water alone','Move vapour alone'][next],()=>{
      z.phase=next;c.log(['The two voices are singing together.','Vapour waits. Use lowercase directions.','Water waits. 1, 2, 3, 4 tilt north, east, south, west.'][next])
    },{group,hint:'Sleet Four can tell the two voices apart. Fire and cold still work.'})
  }
  if(z.pours){
    opt(c,add,'unpour','Undo a tilt',()=>{z.pours=z.pours.slice(0,-1);c.log('One turn back.')},{group})
    opt(c,add,'upright','Set the bottle upright',()=>{z.pours='';z.phase=0;c.log('Everything runs back to the beginning.')},{group})
  }
  add('decant','Pour into the waiting cup',{group,hint:complete(b,s)?'Return the voice and its memory.':'Come back to recover memories whenever you like.',disabled:reached(b,s)?'':'Get '+b.target+' to H.'},()=>settle(c,s))
  opt(c,add,'sequence','Try a sequence',answer=>{
    const moves=answer.toUpperCase().replace(/\s/g,'')
    if(!moves||/[^NESW]/.test(moves))return c.log('Use the compass letters N E S W.')
    z.pours=moves;z.phase=0;c.log('The pilot takes the bottle in both hands and follows your lead.')
  },{group:'Pilot',input:{label:'Gravity directions from the start',initial:'',limit:64},hint:'Replace the whole attempt. Capitals move both.'})
  opt(c,add,'pilot','Ask the pilot for a hint',()=>{
    const route=traces[i],len=route.startsWith(z.pours)?z.pours.length:0
    c.log('“From the start, I’d go '+route.slice(0,len+1)+'.”')
  },{group:'Pilot',hint:'One more step on a route with all memories.'})
  opt(c,add,'putback','Put the bottle back',()=>{z.glass=-1;z.phase=0;z.pours='';c.move('orbitHold');c.log('The pilot puts it back between two straw dividers.')},{group:'Back',hint:'Discard this attempt.'})
}
function hold(c,add){
  const z=c.f.brine
  if(z.freed.length>=2)opt(c,add,'river','Step into the river between cups',()=>{
    c.move('orbitMouth');c.log('You run a finger along the white seam. All at once you are lying on your stomach in a field of wet grass. The banks tower over you.')
  },{hint:'Search inside the sea for the missing ship.'})
  for(const [i,[name,subtitle,,,power]] of mouths.entries())if(opened(z,i)){
    const saved=z.best[i]
    opt(c,add,'glass'+i,name+' · '+subtitle,()=>{
      z.glass=i;c.move('orbitBottle');c.log(mouths[i][2])
    },{group:['The upper shelf','Behind the ballast','In the bilge'][Math.floor(i/4)],hint:(saved?(saved.full?'Restored':'Memory missing')+' · '+saved.tape:'Unopened')+' · '+power})
  }
  opt(c,add,'deck','Climb to the barge',()=>{c.move('orbitBarge');c.log('The Orr is running the colour of tea.')},{group:'Back'})
}
export const twoGlasses=o('hold glass0 pourN pourE pourS decant glass1')
export const pairOfSeas=[twoGlasses,{id:'orbit:sequence',answer:'ESWNW'},'orbit:decant']
export const fillUp=(ids)=>ids.map(i=>['orbit:glass'+i,{id:'orbit:sequence',answer:traces[i]},'orbit:decant'])
export default {
  init:()=>({brine:holdState()}),
  places:{
    orbitHold:place('The ballast room','Rows of dark bottles in straw. Each contains one sea with its own little tide. Your pilot, an old woman the size of a spoon, is walking up and down the top shelf.'),
    orbitBottle:place('The sea in your hands','A thumb over the neck. Tiny waves break on the far shore.')
  },
  items:{
    orbitSpirit:{name:'Spirit level',desc:'Two seas in a glass tube. Can bridge the two phases of a radio signal at Sleet Four.',slot:'tool',traits:{focus:2,sail:1},tags:'glass water tool'},
    orbitCoast:{name:'A private coastline',desc:'Sand wherever you put your feet, and on the other side the sea.',slot:'feet',traits:{sail:3,rain:3,wild:1},tags:'shell'}
  },
  scene(c){
    if(c.at==='orbitBottle')return chamberScene(c)
    if(c.at==='orbitHold')return volume(c)+'\n\nEach sea carries part of the same wreck. Stand a drop on every star and lose none to return a memory too. Two voices open the middle shelf and the river. Four open the bilge.'
  },
  actions(c,add){
    if(!c.f.landed)return
    if(c.at==='orbitBarge')opt(c,add,'hold','Go down into the ballast room',()=>{
      c.move('orbitHold');c.log('“An entire transport disappeared on the crossing,” says Ven. “The last they saw of it was the top of the mast, going down my throat. You’ll have to ask the rest of me what happened.”')
    },{hint:'Tip bottled seas to recover an entire ship.'})
    if(c.at==='orbitHold')hold(c,add)
    if(c.at==='orbitBottle')glass(c,add)
  },
  tests:[
    {name:'Twelve mouths',steps:[begin,pairOfSeas,fillUp([2,3,4,5,6,7,8,9,10,11])],check:c=>c.done('orbit:whole')&&c.has('orbitCoast')&&c.f.fund===18},
    {name:'Second telling',steps:[begin,o('hold glass1 pourN pourW decant'),fillUp([1])],check:c=>c.f.fund===7&&c.has('orbitRain')}
  ]
}
