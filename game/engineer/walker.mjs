import {carry,legs,bearings,span,signed,meets,moves,preview,moment} from './gait.mjs'
import {surveys} from './rungs.mjs'

const labels={ahead:'ahead',astern:'back',lean0:'centre',lean1:'tank Blue',lean2:'tank Red'}
const describe=id=>labels[id]||legs[+id[4]]+' to '+id.split('x')[1]
export const yellow={group:'Marguerite',hours:0}
export const begin=(no,kind='test',cargo={})=>({no,kind,now:carry(),history:[],help:false,tools:true,cargo})
export const assistance=c=>({
  jack:Number(c.f.motors[0]||c.f.trials.length>=2)+Number(c.f.bridges[2]===2)+Number(c.f.parishes[0]===0)+Number(!!c.f.walk?.cargo.homes?.includes(0)),
  sail:Number(c.done('machine:sea0'))+Number(c.done('machine:relief'))+Number(!!c.f.walk?.cargo.homes?.includes(6))
})
const home=c=>c.f.walk.kind==='test'?'engineerBuckle':'engineerStreet'
const solution=(w,r)=>{
  const path=r.plan?.split(' ')||[]
  return w.help&&w.history.every(([k],i)=>path[i]===k)?path[w.history.length]:null
}
export function walkerScene(c,road){
  const w=c.f.walk,s=w.now,gear=assistance(c)
  const stop=key=>(s.calls.includes(key)?'✓ ':'○ ')+key
  const calls=road.stops.length?'Calls: '+road.stops.map(stop).join(', ')+'. ':''
  const wind=Array.from({length:road.end},(_,i)=>(i+1)+' ('+signed(road.wind[i+1]||0)+')').join(' · ')
  const hint=solution(w,road)
  const tools=(gear.jack||gear.sail)?(w.tools?'Jacks '+(gear.jack-s.jack)+', sails '+(gear.sail-s.sail)+' left.':'Tools off.'):''
  return [
    road.title+' · Cabin '+s.x+' of '+road.end+' · '+s.steps+' lifts, pace '+road.pace+'. '+tools,
    'Blue '+s.feet[0]+'—'+s.feet[1]+' · Red '+s.feet[2]+'—'+s.feet[3]+' · Tank '+bearings[s.lean]+'.\nLoad '+moment(road,s)+' in '+span(s).join('–')+' · cargo '+signed(road.bias||0)+'.',
    calls+'Optional: '+stop(road.extra)+'. Missing pins: '+(road.gaps.join(', ')||'none')+'.\nWind by position: '+wind,
    meets(road,s)?'Ready to land. You may keep walking for an optional call.':w.help?(hint?'Kitto suggests '+describe(hint)+'.':'Restart to follow Kitto’s route.'):road.brief
  ].join('\n\n')
}
function accept(c,r){
  const f=c.f,{no:i,now:s}=f.walk
  if(!f.trials.includes(i)){
    f.trials.push(i)
    c.log(r.landing+' Five coin for the survey.')
    c.xp('craft',2);c.give('coin',5)
    if(f.trials.length===1){
      c.mark('hitch','Taught a house to walk')
      c.log('Kitto fits a spare running plate in a blue envelope. “For the drying loft on Black Beach. I hear the post is very good there.”')
    }
    if(f.trials.length===2)c.log('A portable jack now lets you step on a missing pin once each crossing.')
    if(f.trials.length===3){
      c.mark('stride','Laid out a street on four legs')
      c.log('The man in his socks has brought the spare keys to every house on the street. “Right,” he says. “Where do we start?” Enter Number Forty from the works. You also have a commission for the Comb and a new crossing in the drying loft on Black Beach.')
    }
    if(f.trials.length===5){
      c.give('engineerBoots')
      c.mark('boots','Walked the full length of the buckle')
      c.log('Ankle joints like Marguerite’s, in miniature. You can almost feel the ground coming before it arrives.')
    }
  }else c.log('Marguerite wipes her feet at the door.')
  if(s.calls.includes(r.extra)&&!f.mementos.includes(i)){
    f.mementos.push(i);c.log(r.gift);c.give('cloth')
    if(f.mementos.length===5)c.mark('lost','Stopped for all five lost articles')
  }
  if(s.steps<=r.pace&&!f.paces.includes(i)){
    f.paces.push(i);c.give('iron');c.log('Under the wear allowance. One iron bar left for you.')
  }
}
function rules(c){
  c.log('Roll the cabin to its destination. To make a call, step on that pin with either foot on its rail. B means Blue and R means Red. Missing pins need a jack. Extra calls and the pace award are optional. Only foot lifts count.\n\nRear feet reach from three behind to one ahead of the cabin. Front feet reach from one behind to three ahead. The rear must stay behind its own front. Roll as far as you can without leaving feet out of reach, then bring them up. You can also roll back.')
  c.log('The tank puts two shares of weight on each rail, or three shares on its own rail and one opposite. For the low limit, multiply each rear position by its shares and add up. Use front positions for the high limit. While one foot is up, its partner counts as both. The load (four times cabin position plus wind and cargo) must stay between these limits, including the ends.\n\nIf lifting a foot tips you, try moving the tank to the other rail or rolling towards the remaining foot. A sail can carry the load during a lift but you must land in balance. Jacks and sails reset each journey.')
}
export function walk(c,add,r,finish=accept){
  const f=c.f,w=f.walk,s=w.now,gear=assistance(c),hint=solution(w,r)
  if(c.at!==home(c))return
  if(finish&&meets(r,s))add('landWalk','Land at '+r.end,{...yellow,hours:2,hint:'Accept the crossing. Finish optional calls first if you want them.'},()=>{
    finish(c,r);f.walk=null
  })
  for(const q of moves(r,s,w.tools?gear:{})){
    if(q.leg!==undefined&&q.n<s.feet[q.leg]&&!w.reverse)continue
    if(q.leg!==undefined&&q.n>s.feet[q.leg]&&w.reverse)continue
    const group=q.leg===undefined?'Cabin':legs[q.leg]
    add('walk'+q.id,q.label+(hint===q.id?' · Kitto':''),{group,hours:0,disabled:q.blocked,hint:preview(r,q)},()=>{
      w.history.push([q.id,s])
      if(w.history.length>36)w.history.shift()
      w.now=q.next
      c.log(q.label+'. '+(q.visits?'The bell at '+q.mark+' rings. ':'')+preview(r,q))
    })
  }
  if(w.history.length)add('walkUndo','Undo last move',yellow,()=>{w.now=w.history.pop()[1];w.reverse=false;c.log('The last mark comes off the survey sheet.')})
  add('walkReverse',w.reverse?'Show steps forward':'Show steps backward',yellow,()=>{w.reverse=!w.reverse;c.log(w.reverse?'Back steps. The cabin can still move either way.':'Forward steps.')})
  if(gear.jack||gear.sail)add('walkTools',w.tools?'Turn off automatic tools':'Allow jacks and sails',{...yellow,hint:'Automatically use a jack for a missing pin or a sail to balance during a difficult lift.'},()=>{
    w.tools=!w.tools;c.log(w.tools?'Tools on.':'Tools off.')
  })
  add('walkRules','How Marguerite walks',yellow,()=>rules(c))
  if(r.plan&&!w.help)add('walkHint','Show Kitto’s plan',{...yellow,hint:'Reveals the full survey solution including the extra call.'},()=>{
    w.help=true;w.reverse=false
    c.log('From the start: '+r.plan.split(' ').map(describe).join(' · ')+'.')
  })
  if(w.history.length)add('walkReset','Start the crossing again',yellow,()=>{
    w.now=carry();w.history=[];w.reverse=false;c.log('Back on the doorstep with all tools restored.')
  })
  add('walkStop','Abandon crossing',yellow,()=>{f.walk=null;c.log('Kitto pulls the two ends of the measuring tape together. The street comes home.')})
}

export function buckleScene(c){
  const f=c.f,w=f.walk
  if(w)return w.kind==='test'?walkerScene(c,surveys[w.no]):'A whole street is on the move. Return to Number Forty to continue.'
  return 'Survey crossings '+f.trials.length+'/5 · lost articles '+f.mementos.length+'/5 · pace awards '+f.paces.length+'/5. '+
    (f.trials.length>=3?'Number Forty is open.':'Three different crossings earn a commission and the keys to a moving street.')+
    (c.done('machine:sea0')?' Sen’s sails can carry a foot through an unbalanced lift.':'')
}
export function buckleActions(c,add){
  const f=c.f
  if(c.done('machine:sea6')&&c.state.flags.machine)add('stitch','Cross the silver strap to Black Beach',{},()=>{
    c.move('machineLaundry');c.log('The world thins out to a hair. A little pressure and the water gives way to the beach.')
  })
  if(f.walk){if(f.walk.kind==='test')walk(c,add,surveys[f.walk.no]);return}
  add('meetKitto','Ask Kitto to wake the house',yellow,()=>{
    c.log('“The trick with a walking house,” says Kitto, “is knowing when to stop.” He knocks on the door. Four steel legs come down from under the eaves, the house gets up on tiptoe and the man in the upstairs window empties a pot into the street.\n\n“Marguerite,” Kitto calls up. “Company.”\n\nThe man ducks back in. The house sinks, a little forward, a little to the right. She is offering you a seat on the front step.')
    c.log('“We’ll need a way of moving houses without taking them apart. Try her on the short surveys. I keep a set of footmarks if you need a hand.”')
  })
  surveys.forEach((r,i)=>{
    add('survey'+i,r.title+(f.trials.includes(i)?' · clear':''),{...yellow,group:'Buckle surveys',hint:r.brief+' '+[f.paces.includes(i)?'Pace won.':'Pace '+r.pace+'.',f.mementos.includes(i)?'Found.':'Extra '+r.extra+'.'].join(' ')},()=>{
      f.walk=begin(i);c.log(r.scene)
    })
  })
}
