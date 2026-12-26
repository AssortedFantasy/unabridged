import {ways} from './fall.mjs'
import {goals,fly,map,describe,nextStorm,execute,tricks,maxBreath,has} from './sky.mjs'
const talents={
  line:['Bess’s reel','Free hooks throughout the flight.'],
  twins:['Two-faced crown','Swap with another body for 1 breath instead of 3.'],
  armour:['Lapped steel','Spread wings for 1 breath. Start each field protected.'],
  chest:['Bellows','Up to 6 breath. Hold course to refill 2.'],
  gun:['Swivel gun','Shoot the first falcon in a straight, open line for 1 breath.'],
  keel:['Sea anchor','Cancel the second fall in every gale.'],
  barb:['Iron plucker','Recover 1 hull per falcon destroyed during a fall, before damage.'],
  bell:['Diver’s bell','Three more falls per field.'],
  cloth:['Double skin','Three extra hull and mend 3 now.']
}
export const fleetItems={
  descentJesses:{name:'Jesses of Harrow',desc:'Iron tipped with blue enamel. They can turn a load of stone in midair.',slot:'hand',tags:'rope tool metal',traits:{might:2,haul:3}},
  descentWing:{name:'Merlin flight engine',desc:'A little brass lever marked DOWN. Nell knows what to do with it below Copper Delve.',slot:'back',tags:'machine tool brass',traits:{speed:2,focus:1,dig:2}}
}
const startRig=(c,a,id)=>{
  if(has(a,id))return
  a.mods.push(id)
  if(id==='cloth'){a.max+=3;a.hull+=3}
  if(id==='chest')a.breath=6
  c.log(talents[id][0]+' fitted. '+talents[id][1])
}
function draft(c,a,qty=3){
  const pool=Object.keys(talents).filter(t=>!has(a,t))
  a.draft=[]
  while(pool.length&&a.draft.length<qty)a.draft.push(pool.splice(c.rand(pool.length),1)[0])
  a.tab='draft'
}
function launch(c,mode){
  const f=c.f
  const hull=6+Math.min(2,Math.floor(c.trait('guard')/2))+Number(f.wings.length>=5)
  const a=f.air={mode,leg:0,length:mode==='run'?7:4,hull,max:hull,breath:4,score:0,mods:[],tab:'',cargo:0,saves:0}
  a.escorts=f.recalled
  c.log(mode==='hunt'?'“Take the little ship,” says Bess. “If the big one comes after you, turn it over.”':mode==='lift'?'A safety net under the little ship. A pocket of warm air inside your shirt. The whistling of people trapped far above the clouds.':'At the starter’s gun a ribbon tears in seven places. Your name goes on the first length.')
  if(c.state.bag.deepBathysphere)startRig(c,a,'bell')
  if(c.state.bag.deepHorn)startRig(c,a,'chest')
  if(c.state.bag.cragPlumb)startRig(c,a,'keel')
  if(f.deal==='state')startRig(c,a,'gun')
  if(f.deal==='safe')startRig(c,a,'line')
  if(f.deal==='stand')startRig(c,a,'twins')
  if(f.taming==='free')startRig(c,a,'barb')
  if(f.taming==='kept')startRig(c,a,'armour')
  draft(c,a,9)
  c.move('descentSky')
}
function plan(c,a){
  const last=a.leg===a.length-1
  const goal=last&&a.mode!=='lift'?'both':a.mode==='lift'?'lift':a.leg%2?'mail':'dive'
  const hard=last&&a.mode!=='lift'||a.mode==='run'&&a.leg>=3
  const field=last&&a.mode!=='lift'?5:c.rand(5)
  a.choices=[{goal,field,danger:hard?2:a.leg>0?1:0}]
  if(!last||a.mode==='lift')a.choices.push({
    goal:a.mode==='lift'?'lift':goal==='mail'?'dive':'mail',field:(field+1+c.rand(4))%5,danger:2
  })
  a.tab='plan'
}
export function setField(c,a,choice){
  const {goal,field,danger}=a.choices[choice]
  Object.assign(a,{goal,field,danger,b:map(c,field,goal),turn:0,pin:-1,last:'',tab:'',waves:0,ward:has(a,'armour'),limit:(goal==='both'||goal==='lift'?13:10)+(has(a,'bell')?3:0)})
  a.breath=maxBreath(a)
  a.cover=false
  a.called=false
  nextStorm(c,a)
  c.log('Bess tugs the brake. The horizon comes free.')
}
const modeNames={hunt:'Hunt Harrow',lift:'Sky ambulance',run:'Seven flags'}
function boardText(a){
  const mods=a.mods.map(k=>talents[k][0]).join(', ')
  const head=modeNames[a.mode]+' · '+(a.leg+1)+'/'+a.length+' · '+a.hull+'/'+a.max+' hull · '+a.breath+'/'+maxBreath(a)+' breath · '+a.score+' points'
  return [head,a.tab==='draft'?(a.leg?'The crew have been dragging the field behind you with a great fine net. Take one find.':'Choose one fitting for the little Merlin. Complete a field to choose another.'):a.tab==='plan'?'The steep route carries a double barrage every other turn and a gale every third. It pays two extra crowns of salvage.':describe(a),mods&&'Aboard · '+mods].filter(Boolean).join('\n\n')
}
export function airScene(c){
  return boardText(c.f.air)
}
function returnHome(c,a,success,loss=false){
  const f=c.f
  f.air=null
  c.move('descentCrane')
  if(!success){
    f.crashes+=Number(loss)
    c.log(loss?'The brake catches. You hang upside down with a perfect view of the top of Bess’s head. “Got you,” she says. A moment later, from somewhere below, you hear the salvage hit the ice. The next flight starts at the first field.':'The ship settles on the snow. The crew strip off the temporary fittings and unload the salvage. Nobody gets a share for a short flight.')
    return
  }
  f.best[a.mode]=Math.max(f.best[a.mode]||0,a.score)
  c.give('coin',6+a.cargo)
  c.xp('wild',3)
  c.log('Back at the crane. '+a.score+' points · best '+f.best[a.mode]+'. The crew pay your share, '+(6+a.cargo)+' coin.')
  if(a.mode==='hunt'&&!f.harrow){
    f.harrow=true
    c.give('descentJesses')
    c.mark('harrow','Caught the iron bird in its own jesses')
    c.log('The little bell inside the breast of Harrow has stopped. When you draw on his jesses he opens his great hooked beak and allows you to take the battered thing out. In its place a wet pink heart beats madly. He’s alive.')
  }
  if(a.mode==='lift'&&!c.done('descent:ambulance')){
    c.give('descentWing')
    c.mark('ambulance','Flew the ambulance through four storms')
    c.log('The four pilots are drinking tea in the lee of a shed by the time you come in. One takes the engine out and puts it in your arms. “Water’s just very thick air. Try it on the drowned railway.”')
  }
  if(a.mode==='run'){
    c.mark('flags','Passed through all seven flags')
    c.give('gem',2)
    c.log('They string the seven ribbons through your hair. Two white stones hang from the ends, tinkling very disagreeably whenever you turn your head.')
  }
}
function fieldWon(c,a){
  const n=a.limit-a.turn
  a.score+=n*2+10+(a.b.got?5:0)+a.danger*3
  a.cargo+=Number(a.b.got)+(a.danger===2?2:0)
  if(a.goal==='lift')a.saves++
  a.leg++
  c.log(a.goal==='lift'?'A pilot rolls into the net. The crew put a blanket over her.':'The field clears. '+n+' falls in hand.')
  if(a.leg===a.length)return returnHome(c,a,true)
  if(a.b.got&&a.hull<a.max){a.hull++;c.log('You melt down the bell for 1 hull.')}
  draft(c,a)
}
export function airActions(c,add){
  const a=c.f.air
  function option(id,label,hint,fn,group='Flight',hours=0,disabled=''){add(id,label,{group,hours,hint,disabled},fn)}
  if(a.tab==='draft'){
    for(const id of a.draft)option('fit'+id,...talents[id],()=>{startRig(c,a,id);plan(c,a)})
    if(a.leg||!a.draft.length)option('patch','Patch the hull','Recover 4 hull in place of a fitting.',()=>{
      a.hull=Math.min(a.max,a.hull+4);c.log('A kettle of hot glue and a piece of old underclothing.');plan(c,a)
    })
  }else if(a.tab==='plan'){
    a.choices.forEach(({goal,danger},i)=>{
      option('route'+i,(i?'Steep':'Direct')+' · '+goals[goal][0],goals[goal][1]+' '+['One gun.','One gun and a gale.','Crossfire and a gale.'][danger],()=>setField(c,a,i),'Course',1)
    })
  }else{
    if(!['pin','trade','kick'].includes(a.tab)){
      for(const [d,label] of Object.entries({...ways,stay:'Hold course'})){
        const r=fly(a,d)
        option('fly'+d,label,r.loss||r.hint,()=>{
          execute(c,a,d,r)
          c.log(label+' · '+r.hint+'.')
          if(r.end)returnHome(c,a,false,true)
          else if(r.wins)fieldWon(c,a)
        },'Fall',0,r.loss?'Fatal to passenger':'')
      }
      option('airhelp',a.tab==='help'?'Fold chart':'Read flight chart','How turns, damage and breath work.',()=>{
        a.tab=a.tab==='help'?'':'help';c.log('The chart is inked on the back of a glove.')
      })
    }
    tricks(c,add,a)
  }
  option('moor','Moor at the winch','Pause with the entire flight intact.',()=>{
    c.move('descentCrane');c.log('The little Merlin holds still in the ice.')
  },'Travel')
  option('land','Abandon this flight','Lose this flight’s salvage and temporary fittings. Moor instead to resume here.',()=>returnHome(c,a,false),'Travel')
}
export function hangar(c,add){
  const f=c.f
  if(f.tab)return
  if(f.air){
    add('resume','Resume '+modeNames[f.air.mode],{hours:0,group:'Flights'},()=>{c.move('descentSky');c.log('The anchor comes aboard.')})
    return
  }
  if(f.rescue[6]||f.rescue[14])add('lift','Fly the sky ambulance',{group:'Flights',hint:'Four rescues under fire. Bring home a flight engine.'},()=>launch(c,'lift'))
  if(!f.rescue[14])return
  if(f.birds.length===3&&!f.recalled)add('recall',f.harrow?'Fly the young birds together':'Call Harrow home',{group:'Flights',hint:(f.harrow?'':'Gain Harrow’s jesses and open the race without a hunt. ')+'The young birds can draw one barrage away per field.'},()=>{
    f.recalled=true
    c.mark('recall','Brought the three young hawks together')
    c.log('Three little birds ride the wind up from the mews. The smallest catches a bright spot of sunshine on her back and throws it across the snow. Where the light runs, the guns turn. She can lead their fire anywhere.')
    if(!f.harrow){
      f.harrow=true
      c.give('descentJesses')
      c.mark('harrow','Called Harrow home to his young')
      c.log('Eyebrow calls once. Her father drops out of the sun with his feet drawn up, terrified of landing on her. Tom unbuckles his jesses while the three little birds clamber into the warm place under his chin.')
    }
  })
  add('hunt',f.harrow?'Hunt the loose flock':'Hunt Harrow',{group:'Flights',hint:'Four fields. Take bells and fight iron falcons. Every fall counts.'},()=>launch(c,'hunt'))
  if(f.harrow)add('run','Race the seven flags',{group:'Flights',hint:'Seven fields for gems and a score. Best '+(f.best.run||0)+'.'},()=>launch(c,'run'))
}

