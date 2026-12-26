// The public recording covers eight bells. Store only immutable strips of
// commands. Replay from zero for previews, rewind and undo. Earlier strips
// get first claim on cargo. No bell ever plays outside the Wire Loft.
import {local,habitats} from './life.mjs'
const place=['Jetty','Bell tower','Pump','Ward','Sickroom','Mews','Loft']
const adjacency=[[1,2,3],[0],[0],[0,4,5,6],[3],[3],[3]]
const cargo=['','','','','Doy','dormice','register']
const labels={stay:'wait',ring:'bell',pipe:'whistle',pump:'drain',collect:'take',land:'land',dampen:'muffle'}
const sound={ring:1,pipe:2,pump:2}
const name=k=>labels[k]||place[Number(k)]
const state=()=>({p:0,bundle:0})
const missing={4:'Ring the bell on this beat to move the bed.',5:'The bell will frighten them. Wait for silence.',6:'Someone at the Pump must drain the box on this beat.'}
const threshold=8
export const beginWard=()=>({tapes:[],steps:[],saved:[],full:false,opened:false,stamp:false,kin:false})
function play(w,extra){
  const strips=[...w.tapes,extra?[...w.steps,extra]:w.steps]
  const crew=strips.map(state),me=crew.at(-1),got=[],taken=[]
  let why='',log='',cue=[]
  for(let j=0;j<strips.at(-1).length;j++){
    const orders=strips.map(t=>t[j]||'stay')
    const cues=orders.filter((op,i)=>sound[op]===crew[i].p)
    const bell=cues.includes('ring'),pipe=cues.includes('pipe'),pump=cues.includes('pump')
    cue=cues.map(name)
    for(const [i,actor] of crew.entries()){
      const {p,bundle}=actor,op=orders[i],own=actor===me
      let fail='',note=''
      if(op==='collect'){
        if(!cargo[p]||bundle)fail='This hand is full.'
        else if(taken.includes(p))fail='Already carried by an earlier voice.'
        else if(p===4&&!bell||p===5&&bell||p===6&&!pump)fail=missing[p]
        else{
          actor.bundle=p;taken.push(p)
          note={4:'The medicine bed shivers off its stops and rolls into your hands. The woman on it opens one eye. “A little more slowly, please.”',
            5:'One small bristle dormouse clings to the back of the next. You lift the whole chain like a handful of little purses.',
            6:'Water roars out of the iron box. You clip the drying line to the spine of the old register and swing it onto your back.'}[p]
        }
      }else if(op==='land'){
        if(p!==0||!bundle)fail='Nothing to set on the jetty.'
        else{got.push(bundle);actor.bundle=0;note='Safely on the jetty · '+cargo[bundle]+'.'}
      }else if(op in sound){
        if(sound[op]!==p)fail='Wrong station.'
        else note={ring:'The note lifts everything in the ward an inch from the floor.',pipe:'A whistle of escaping air. You feel it in your teeth.',pump:'The leather cups suck the water down. The iron box springs open.'}[op]
      }else if(op==='stay')note='One stroke of the tide under the boards.'
      else if(!adjacency[p].includes(Number(op)))fail='No passage from here.'
      else if(p===0&&op==='3'&&!(bell&&pipe))fail='The bell and whistle must sound together on this beat.'
      else{
        actor.p=Number(op)
        note=['A boat waits, its stern made fast to the outer pile.','A great brass cup upside down. A rope wet all the way up to the ceiling.','Two handles. One blows a whistle, the other drains the register box.','The doors spring apart. In the middle of the ward, three exits and a pool of water putting on a white skin.','A bed on iron wheels, all four held fast by little brass stops. Doctor Doy has drawn a circle round the bell on her chart.','A patch of very soft breathing in a basket. The string on the lid reads DO NOT RING.','The iron box is just under the water. A tube from the lid goes all the way back to the pump.'][actor.p]
      }
      if(own){why=fail;log=note}
    }
  }
  return {crew,me,got,taken,why,log,cue}
}
function list(arr){return arr.map(i=>cargo[i]).join(', ')||'none'}
const line=t=>t.map(name).join(' → ')
export function wardScene(c){
  const w=c.f.ear.ward
  if(!w)return 'A voice on a loose end of wire keeps asking what you can carry.'
  const {me,got}=play(w),j=w.steps.length
  const cue=play(w,'stay').cue
  return [
    place[me.p]+' · '+(j===threshold?'Last bell sounded':'Next beat '+(j+1)+'/8 · '+(cue.join(' + ')||'no signal'))+' · carrying '+(cargo[me.bundle]||'nothing'),
    'On the jetty now · '+list(got)+'. Already through · '+list(w.saved)+'.',
    ...w.tapes.map((t,i)=>'Voice '+(i+1)+' · '+(t[j]?name(t[j]):'wait')+' next. '+line(t)),
    w.steps.length?'Your strip · '+line(w.steps):'Every new strip starts at the Jetty. Record a bell on beat two, then a whistle over it, then wait one beat before going through.',
    'Enter the Ward on bell + whistle. Collect Doy on a bell, the dormice in silence and the register on a drain. Get back to the Jetty and set down your load by beat eight. Earlier voices repeat their strips, then wait.'
  ].join('\n')
}
function payout(c,got){
  const e=c.f.ear,w=e.ward
  for(const x of got){
    if(w.saved.includes(x))continue
    w.saved.push(x)
    if(x===4){
      c.mark('doy','Got Doctor Doy out of the flood')
      c.give('wildsPurse')
      c.log('A woman in a white coat comes through the wall of the Loft, hat first, then one boot, then the rest of her. She looks very cross.\n\n“I said a little more slowly.”\n\nRo has been putting aside her mother’s share of the rent for seven years. When Doy opens the drawer she sits down rather hard. Take her instrument roll to the keeper’s ground to settle a nervous pen.')
    }
    if(x===5){
      c.mark('mice','Carried a living chain of bristle dormice')
      const l=c.f.land.woods
      l.pop[9]=Math.min(9,l.pop[9]+4);l.form[9]=3
      c.log('Somebody shuts the door. Too late. Four stormproof colonies of bristle dormice go out through the letter slot to Hartwood. One spends most of the first week asleep in the cuff of Ned’s coat.')
    }
    if(x===6){
      c.mark('register','Salvaged the register of the drowned ward')
      c.log('All through the night you turn the leaves. Lovely steady handwriting. Inside the back cover are instructions for making a release call that can bring an absent species out of hiding. Bring a clear wire to its old ground.')
    }
    c.xp('heart',2)
  }
  if(got.length===3&&!w.full){
    w.full=true;c.mark('eight','Emptied the ward on one tide')
    c.give('wildsTide')
    c.log('Eight strokes. Then a ninth. A man sits on the jetty with his trousers rolled up, dangling his bare feet over the water. Ned, young enough to run. He grins at the empty rooms. “I suppose we’ll have to put the museum somewhere else.”\n\nWhen you have stopped laughing you find his spare key inside the headset. It fits the travelling cabinets at all sixteen field stations.')
  }
}
export function ward(c,add){
  const e=c.f.ear,w=e.ward,group='The drowned ward'
  if(!w){
    add('needle','Drop the needle on the loose wire',{group,hint:'An eight-beat rescue. Record your own actions and work beside your earlier selves.'},()=>{
      e.ward=beginWard()
      c.log('“What can you carry? What can you carry?”\n\nThe loose wire came from the collection’s old infirmary at Pearcross, taken by water in the Reversal. Ro puts a hand to the breast of her coat. “That’s my mother.”\n\nThere are eight strokes on the wire. You can step inside. Record a strip, play it back from the beginning and work alongside your own voice. The machinery will hear each of you.')
    })
    return
  }
  const now=play(w),p=now.me.p
  if(w.steps.length<threshold){
    const step=(op,title,hint)=>{
      const v=play(w,op)
      add('ward'+op,title,{group,hours:0,hint,disabled:v.why},()=>{w.steps.push(op);c.log(v.log)})
    }
    for(const j of adjacency[p])step(String(j),'Go to the '+place[j],p===0&&j===3?'Needs bell and whistle on this beat.':'One beat.')
    if(p===1)step('ring','Ring the bell','Opens the Ward with the whistle. Releases Doy’s bed. Prevents collecting the dormice this beat.')
    if(p===2){
      step('pipe','Blow the whistle','Opens the Ward with the bell.')
      step('pump','Drain the register box','Someone in the Loft can collect the register now.')
    }
    if(cargo[p]&&!now.me.bundle)step('collect','Collect '+cargo[p],missing[p])
    if(p===0&&now.me.bundle)step('land','Set down '+cargo[now.me.bundle],'Leave the load on the jetty.')
    step('stay','Wait one beat','Let the earlier voices act.')
  }
  if(w.steps.length){
    add('unwind','Undo the last beat',{group:'Cut the wire',hours:0},()=>{w.steps.pop()})
    if(now.got.length)add('haulWire','Bring through '+list(now.got),{group:'Cut the wire',hint:'Keep every rescue and continue editing the same strips. All three on one tide earns the travelling key.'},()=>{
      payout(c,now.got)
      if(w.steps.length&&w.tapes.length<5)w.tapes.push(w.steps)
      w.steps=[]
    })
    if(w.tapes.length<5)add('double','Record this voice',{group:'Cut the wire',hours:0,hint:'Keep these movements as a helper. Start a fresh strip on the same eight beats.'},()=>{
      w.tapes.push(w.steps);w.steps=[]
      c.log('A turn of the crank and you are back at the beginning. Somebody on the jetty clears their throat exactly the way you do.')
    })
    add('rewind','Restart my strip',{group:'Cut the wire',hours:0,hint:'Keep every earlier voice.'},()=>{w.steps=[]})
  }else if(w.tapes.length)add('editVoice','Edit the newest voice',{group:'Cut the wire',hours:0,hint:'Move it to your strip. Undo beats or restart to remove it.'},()=>{w.steps=w.tapes.pop()})
}
export function onGround(c,add){
  const f=c.f,k=f.range
  if(!f.ear.ward||f.track||f.target||f.works)return
  if(c.has('wildsTide'))add('toLoft','Go through the travelling cabinet',{group:'Wire Loft',hours:0,hint:'Travel to the Hartwood Collection. You can come back here from the Loft.'},()=>{
    f.ear.stop=k;f.ear.room='';c.move('wildsLoft');c.log('A smell of old varnish. You step out between two rows of brass tins.')
  })
  if(!f.ear.ward.saved.includes(6))return
  for(const a of local[k]){
    const rec=f.ear.voices[a.id]
    if(!rec||Math.max(rec.call,rec.alarm)<4||f.land[k].pop[a.i])continue
    add('recall'+a.i,'Call back '+a.name,{group:'Doy’s register',hours:3,hint:'Bring back one group with its own recorded voice.'},()=>{
      f.land[k].pop[a.i]=1
      c.log('You wind the handle until your whole arm aches. A reply in the distance, then another so close that you drop the horn.')
    })
  }
}
export function returnCabinet(c,add){
  const f=c.f,k=f.ear.stop
  if(c.has('wildsTide')&&k)add('fromLoft','Return to '+habitats[k][0],{group:'Wire Loft',hours:0,hint:'Go through the travelling cabinet to the field visit.'},()=>{
    f.range=k;f.target='';f.works=false;f.leaf=0;f.landPage='';c.move('wildsBlind')
  })
}
