// Entrance from clothLoom. loom:under allows the cable flight. Once
// cloth:airgull and loom:up both exist the cable works from either end.
import {course,runs,orders,progress,offered} from './courses.mjs'
import {moves,takeoff,clean,viewPost,advance,describeWing,tricks,plus,manoeuvres} from './flight.mjs'
import {equip,frames,frameDescription} from './airframe.mjs'
import {showInit,plans,showChoices,announce,lesson,modelNotice} from './airshow.mjs'

export const skyItems={
  clothYoke:{name:'Little village',desc:'A carved beam. Knock on any of the five doors and you’ll hear a kettle begin to boil.',slot:'charm',traits:{heart:2,spirit:2},tags:'wood art'},
  clothStreamer:{name:'Return ribbon',desc:'It streams into the wind. The end has found its way back to the beginning.',slot:'offhand',traits:{speed:1,sail:2},tags:'textile trim silk'},
  clothAviator:{name:'Suit of twelve markets',desc:'Beautifully stitched, a little loose round the middle.',slot:'body',traits:{speech:2,guile:1,rain:1},tags:'garment textile silk'},
  clothLiftTape:{name:'Lift tape',desc:'A hollow braid. Fit it on a wing at flying school to ride a thermal.',tags:'textile trim cord',value:5},
  clothCloudVeil:{name:'Bee veil',desc:'Yellow net under a wide silk brim. The world looks a good deal sunnier through it.',slot:'head',traits:{wild:1,sight:2},tags:'silk hat'},
  clothCloudBell:{name:'Lamp bell',desc:'A brass handbell for guiding a house in to land.',slot:'offhand',traits:{spirit:1,focus:2},tags:'brass metal'},
  clothGlider:{name:'Kit’s long wings',desc:'A folding pair for short flights. At Gull Lane use the wing to turn the next fall on its side.',slot:'back',traits:{speed:2,sight:2},tags:'textile tool'},
  clothFeather:{name:'Feather of the school',desc:'A single silver feather the length of your arm.',slot:'charm',traits:{speed:1,lore:1,luck:1},tags:'silver metal jewel'}
}
export const schoolInit=()=>({...showInit(),fly:{pick:-1,wings:[],menu:'',air:null,records:{},rescued:[],runs:0}})
const routes='gdcsblr'
const score=(k,id)=>k.records[id]?.gold?' · all stars':k.records[id]?' · landed':''
function state(k){
  return k.air.track.at(-1)
}
function count(k){
  return runs.filter(id=>id!=='gull'&&k.records[id]?.gold).length
}
function airborne(k){
  const a=k.air,p=state(k),path=a.path
  return path.name+' · post '+p.x+'/'+path.sky.length+' · height '+p.y+' · speed '+p.v+' · line '+p.lines+' · stars '+p.rings.length+'/'+Object.keys(path.rings).length+' · moves '+p.turns+'\n'+
    path.tip+'\n\n'+
    'Ahead   '+[...path.sky].slice(p.x).map((_,i)=>viewPost(path,p.x+i+1)).join('   ')+'\n'+
    '↑ +1, ↓ −1, ≈ one towards 5. Stay at 1–8. Brackets give safe heights, ★ the prize height. Land at speed '+path.speed+' or less.\n\n'+
    (a.history.length?'Last move · '+a.history.at(-1):'Change speed and height once, then travel one post per speed. Apply wind at each post before checking height.')
}
function lead(k){
  if(!k.records.green)return 'Kit, the one-handed instructor, has a harness your size. Begin across the drying green. You need no supplies.'
  if(progress(k)<2)return 'Fly any two of the four errands to follow the yellow tape. '+progress(k)+'/2.'
  if(!k.records.star)return 'Follow the yellow tape on The empty bed.'
  if(!k.records.wire)return 'Take Kit up to meet her mother on the wire across the Orr.'
  if(k.rescued.length<5)return 'Under tow · '+k.rescued.length+'/5. Bring down the stars on the Yellow House run. Missing: '+orders.filter(x=>!k.rescued.includes(x[1])).map(x=>x[0]+' at '+x[1]).join(', ')+'. Keep passengers already home.'
  return 'Visit the Yellow House to arrange the flying village and choose a mooring.'
}
export function schoolText(c){
  if(c.at!=='clothSchool')return
  const k=c.f.fly
  if(k.air)return modelNotice(c,k.air.path)+airborne(k)
  if(k.menu==='rig')return frameDescription(c)
  if(k.menu==='show')return plans(c)
  const w=equip(c)
  return w.name+' · '+describeWing(w)+' · '+count(k)+'/8 local gold flights\n'+lead(k)
}
export function skyNote(c){
  const k=c.f.fly
  if(k.air)return 'Resume '+k.air.path.name+' at flying school above the Four-Bar Weaving Shed.'
  if(k.records.green&&k.rescued.length<5)return 'Flying school in the Draper’s Yard. '+lead(k)
  if(k.rescued.length===5&&!c.f.moor.posted.length)return 'At flying school above the Four-Bar Weaving Shed, sling the five houses of the village from a beam.'
}
function ties(c,id){
  if(id==='sheep'){
    if(c.done('cloth:common')){
      c.give('clothWool',3);c.log('The keepers of the common share out the ewe’s fleece. Your lot is three carded wool.')
    }else if(c.f.shepherd){
      c.give('clothFleece',2);c.log('The ewe goes into your private fold. The shepherds stack two fleeces beside the gate.')
    }else c.give('clothFleece')
  }
  if(id==='oven'){c.give('bread',3);c.give('clothSize')}
  if(id==='spool'){c.give('clothThread',2);c.give('clothTape')}
  if(id==='stairs'){
    if(c.done('cloth:picket')){
      c.give('clothLiftTape',2);c.log('With the carts stopped, the hands use the line to send out sewing. They share the first two lengths of lift tape with you.')
    }else if(c.done('cloth:corner')){
      c.give('coin',8);c.log('With both the stairs and the high road in your hands, you collect both fares. Eight coins.')
    }else c.give('clothLace',2)
  }
  if(id==='star')c.give('clothLiftTape')
  if(id==='wire')c.give('clothGlider')
  if(id==='gull')c.give('clothLiftTape',2)
}
function finish(c,p){
  const k=c.f.fly,a=k.air,r=a.path,id=r.id,old=k.records[id],gold=clean(p,r)
  if(id==='tour'){
    announce(c,p,a);k.air=null;k.menu='show';k.runs++
    return
  }
  if(!old){
    c.mark('air'+id,'Flew '+r.name);c.log(r.text);c.xp('wild',2);c.give('coin',3)
    ties(c,id)
  }else c.log('You touch the grass at speed '+p.v+'. '+p.turns+' moves. '+p.rings.length+' stars.')
  if(gold&&!old?.gold){c.give('coin',4);c.xp('craft');c.log('Every star on one flight. Four coins from Kit’s battered tobacco tin.')}
  k.records[id]={gold:gold||!!old?.gold,turns:Math.min(p.turns,old?.turns||Infinity),stars:Math.max(p.rings.length,old?.stars||0)}
  if(id==='yellow'){
    for(const [name,x,,text,item] of orders){
      if(!p.rings.includes(x)||k.rescued.includes(x))continue
      k.rescued.push(x);c.log(name+'. '+text)
      if(item==='herb'){c.give('herb',3);c.give('clothInkYellow')}
      else c.give(item,item==='iron'?2:1)
    }
    if(k.rescued.length===5&&c.mark('village','Landed the whole village of the Yellow House')){
      c.xp('heart',5)
      c.log('Light after light goes on. At the edge of the fields two women sit facing each other on a gate. One is stitching a new lining into a leather socket. The other is holding it open for her.')
    }
  }
  if(count(k)===8&&c.mark('clouds','Brought down all the stars at flying school')){
    c.give('clothFeather');c.log('Kit pins a silver feather through your buttonhole. It catches the light of every star you have ever flown through.')
  }
  k.air=null;k.runs++
}
function pilot(c,add){
  const k=c.f.fly,a=k.air,p=state(k),r=a.path
  for(const m of manoeuvres(a.wing.extra)){
    const [id,name,dv,dy,cost,extra]=m,d=advance(p,r,m)
    const what=tricks[extra]||('Speed '+plus(dv)+' · height '+plus(dy))
    add('fly'+id,name+(cost?' · 1 line':''),{hours:0,disabled:d.block||'',group:extra?'Wing tricks':'Flying',
      hint:what+(d.block?'':' → '+d.trace+(d.end?' · land':' · speed '+d.next.v))},()=>{
      a.history.push(name+' · '+d.trace)
      a.track.push(d.next)
      if(d.end)finish(c,d.next)
      else c.log(a.history.at(-1))
    })
  }
  if(p.x)add('flyundo','Wind back a move',{hours:0,hint:'Restore the previous position and line.'},()=>{
    a.track.pop();a.history.pop();c.log('The practice line comes taut. You catch the wind again.')
  })
  add('flyquit','Return to the roof',{hours:0,hint:'Abandon this run. Keep your wing.'},()=>{
    k.air=null;c.log('You tug the recall line twice. The pupils run you back in.')
  })
  if(r.id==='tour')add('flyadvice','Ask Kit to plot a course',{hours:0,hint:'Shows a route to the most stars in the fewest moves from here.'},()=>{
    c.log(lesson(a))
  })
  else add('flyread','Ask for the demonstration',{hours:0,hint:'Shows a full route through every star from takeoff.'},()=>{
    c.log('Kit’s marks, from the start: '+[...r.route].map(key=>moves[routes.indexOf(key)][1]).join(' → ')+'.')
  })
  if(r.id==='yellow')add('manifest','Read the passenger list',{hours:0},()=>{
    c.log(orders.map(([name,x,gift])=>name+' · post '+x+' at height '+r.rings[x]+' · '+(k.rescued.includes(x)?'Home.':gift)).join('\n'))
  })
}
export function school(c,add){
  if(c.at!=='clothSchool')return
  const k=c.f.fly
  if(k.air)return pilot(c,add)
  if(k.menu==='rig')return frames(c,add)
  if(k.menu==='show')return showChoices(c,add)
  if(k.rescued.length===5)add('voyage','Board the Yellow House',{group:'Travel',hint:'Sling the village from a beam. The middle house sets a two-way mooring.'},()=>{
    c.move('clothBeam');c.log('Two yellow wings beat against the air. A ladder falls into your hands.')
  })
  add('airframe','Cut or rig a wing',{hours:0,hint:'Use four squares from a real roll. The loan wing can fly every course.'},()=>{
    k.menu='rig';c.log('Kit tips out a box of knucklebones and begins sorting them into lefts and rights.')
  })
  if(k.records.green)add('airshow','Plan an air fair',{hours:0,hint:'Model your own hand-cut clothing above the markets on a packet route.'},()=>{
    k.menu='show';c.log('Kit turns over a school atlas. “The merchants take it in turns holding the other end of the string.”')
  })
  if(c.items.loomKite&&c.done('loom:up')&&c.done('cloth:airgull'))add('aircable','Ride the cable to Gull Lane',{group:'Travel'},()=>{
    c.move('loomSill');c.log('Midge whistles you in. A schoolroom window rushes past close enough to see the answers on the slate.')
  })
  for(const id of runs){
    if(!offered(c,id))continue
    const r=course(id),old=k.records[id]
    add('launch'+id,r.name+score(k,id),{group:old?'Practice':'Flights',hint:old?'Best '+old.turns+' moves · '+old.stars+'/'+Object.keys(r.rings).length+' stars. '+r.tip:r.tip},()=>{
      const wing=equip(c)
      k.air={path:r,wing,track:[takeoff(r,wing.lines)],history:[]}
      c.log('“Clear below!” The class throws the chocks off the roof. Your feet run out of tiles.')
    })
  }
}
