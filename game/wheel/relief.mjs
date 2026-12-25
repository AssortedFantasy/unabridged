// Field work and driver specialities. No advantage on the Common Race.
// Specialities and crew equipment are assessed at departure, never mid-turn.
import {stats,ship,terrain,controls,situation,state,report,brief} from './drive.mjs'
import {district,active,present,stout,hand,eye} from '../sail/winter.mjs'
export const prizes={
  wheelCoat:{name:'Quilted road coat',desc:'A coat from the relay crews, stuffed with sheep’s wool. A train of brass buttons on the left.',tags:'coat cloth wool',slot:'body',value:23,traits:{warmth:3,guard:1,heart:1}},
  wheelRatchet:{name:'Hester’s ratchet',desc:'A sprung lever with two handles. Stamp on one, lift with the other.',tags:'tool metal lever',slot:'tool',value:18,traits:{craft:2,might:1}},
  wheelVisor:{name:'Cutting visor',desc:'Two pieces of blue glass cut to shade the eyes of a running driver.',tags:'glass visor',slot:'head',value:17,traits:{focus:2,sight:1,fire:1}},
  wheelCart:{name:'Tyne’s handcart',desc:'With the grips adjusted to your reach it will clear half a door with an awkward load.',tags:'cart wood',slot:'mount',value:24,traits:{haul:3,speed:1}}
}
const methods={
  plain:['Ordinary crew','Drive on the boat’s own merits.'],
  care:['Careful rigging','Craft and might · extra timber and stronger repairs.'],
  chart:['Survey line','Lore and sight · gain lengths on clean turns.'],
  sing:['Crew cadence','Heart and speech · higher spring capacity and more initial spring.'],
  sprint:['Running start','Blade and speed · higher speed limit, lose 1 grip.'],
  carry:['Lighten the load','Wild and haul · ignore some cargo burden and cool on rough roads.'],
  lean:['False start','Guile and focus · faster out of the gate but start with heat.']
}
export const methodName=f=>methods[f.method||'plain'][0]
function evaluate(c,id){
  const value={care:hand(c),chart:eye(c),sing:stout(c),sprint:c.rank('blade')+c.trait('speed'),carry:c.rank('wild')+c.trait('haul'),lean:c.rank('guile')+c.trait('focus')}[id]||0
  const n=Math.min(3,Math.floor(value/2))
  return {id,n}
}
function description({id,n}){
  if(id==='plain')return methods.plain[1]
  const tips={care:'+'+2*n+' timber, +'+n+' repair',chart:'+'+n+' on clean turns',sing:'+'+n+' spring and capacity',sprint:'+'+n+' speed limit, −1 grip',carry:'ignore '+n+' load, +1 cooling',lean:'+'+2*n+' starting speed, 2 heat'}
  return methods[id][1]+' One grade per two points, up to three. '+(n?tips[id]+'.':'Need two points.')
}
export function training(c,add){
  const f=c.f
  if(!f.school){
    add('learn','Practise a driving style',{group:'School',hours:0,hint:'Apply your equipment and skills at the start of each event. Except the Common Race.'},()=>{
      f.school=true
      c.log('A board held up before the start. Every hand sees it. Every hand knows what to do.')
    })
    return
  }
  for(const [id,[title]]of Object.entries(methods)){
    const test=evaluate(c,id)
    add('method'+id,title,{group:'Driving style',hours:0,hint:description(test),disabled:id!=='plain'&&!test.n?'Need 2 combined points. '+methods[id][1]:undefined},()=>{
      f.method=id
      f.school=false
      c.log('New instructions. '+description(test))
    })
  }
}
export const trained=c=>evaluate(c,c.f.method||'plain')
export function apply(t,style){
  const {id,n}=style||{}
  if(!n)return t
  if(id==='care'){t.wood+=2*n;t.repair=(t.repair||0)+n}
  if(id==='chart')t.map=(t.map||0)+n
  if(id==='sing'){t.charge+=n;t.capacity+=n}
  if(id==='sprint'){t.limit+=n;t.grip--}
  if(id==='carry'){const removed=Math.min(t.load,n);t.limit+=removed;t.wood-=removed;t.load-=removed;t.cool++}
  if(id==='lean')t.rush=2*n
  return t
}
export function outfit(c,load=0){
  const f=c.f
  return apply(stats(f.build,f.crew,f.vets,load),trained(c))
}
// Three ordinary sectors and a road fork selected behind the first gate.
// The beds must reach the end with at least one lashing and enough distance.
const jobs={
  locate:{
    name:'The tally office',pay:7,limit:25,load:1,ropes:5,max:12,
    leg:['d3=0','s2=7','d1=6'],
    fork:[['Take the swing bridge','y3=7','d3-0'],['Skirt the basin','s1+8','d2=6']],
    start:'On one side of the cart a six-foot box for company papers. On the other a slight man who has kept those papers his whole adult life. He puts on a clean white collar before he gets aboard.',
    signs:['First a blackened post, then a stone chimney standing all alone.','The ballast under your left wheel gives a long sigh.','A pale blue sign directs you to two gates, both marked Private.','The clerk reads out names as the old houses come into sight.','One house is still standing. A man sits with his back to it guarding a box.'],
    end:'One of the two men stands up. The other sits down. The exchange of papers takes place in absolute silence. In the end the clerk puts the iron box down and carries the pages home in his arms.'
  },
  pumps:{
    name:'The double pump',pay:10,limit:32,load:2,ropes:4,max:11,
    leg:['a1+0','d3-8','p2=7'],
    fork:[['Use the tar road','f4-0','a1=5'],['Follow the towpath','r2=7','y3=6']],
    start:'Under the tarpaulin are two pumps on the same shaft. The village made one and the firm made the other. They do not entirely agree on the size of an inch.',
    signs:['The shaft begins to work in the cradle.','The big end knocks twice on the floor.','A red flag goes up at the quarry.','The smaller pump rings quietly like a clock.','A crew from the drydock waits at the barge.'],
    end:'You drive the long shaft through on a bed of tallow and put a pin at either end. The pumps turn. At Thimble Drydock every hull can now work one more pressure rating.'
  },
  lamps:{
    name:'Six crates of lanterns',pay:11,limit:34,load:1,ropes:3,max:10,
    leg:['p3=6','d2=0','a1+7'],
    fork:[['Rattle through the pass','b3-7','t3=0'],['Let down the skids','h1=5','r4=7']],
    start:'The glass is not expensive. What the port cannot spare is the winter it would take to grind it to the right curve again.',
    signs:['One of the cases starts to tap under your seat.','The road down the back of the kiln is newly paved.','An old railway sleeper works up between the ruts.','There is a whiff of brine in the air.','The sand under the wheels begins to turn to mud.'],
    end:'The shore men hang lamps at the head of every reef. A spring-loaded hood drops over each one at low water. On the Magpie the lookout can now pick a way through coral once per day.'
  },
  outbound:{
    name:'Hospital cart',pay:0,limit:28,load:2,ropes:4,max:10,
    leg:['s2=7','h3-7','y1=5'],
    fork:[['Cross the quarry','a3=0','b1=5'],['Take the kitchen road','p2=6','r3=8']],
    start:'There are eight passengers at West Cutting. Two need stretchers. They insist on carrying their own shoes. Nurse Bent rests them toe to toe on a little shelf where everyone can see.',
    signs:['A man holds his hand over the wheel of a stretcher to stop it rattling.','The back of the hill. The rain is warm.','Nurse Bent checks the buckle on the last bed.','You can see the white line of the oyster banks.','The man nearest the rail raises himself up to look.'],
    end:'The eight seats on the stern are empty. At the yard they lift the mattresses off the slats and lay them all along the wall in the sun.'
  },
  stone:{
    name:'The cutting stone',pay:18,limit:38,load:3,ropes:3,max:10,
    leg:['d2+0','a4=7','p3=6'],
    fork:[['Jump the last rail','b4-0','t3=0'],['Carry over the boards','y1=5','y3=7']],
    start:'The letters on the stone are very slightly wrong. The cutter has brought her tools with her to put it right. The letter she has to cut is the last one of her father’s name.',
    signs:['The mason runs her thumb along the chisel.','A stone in a sack. A stone big enough to talk to.','A line of men stands back from the road.','Whoever is carrying the flags lowers them.','There is a place in the wall exactly the shape of the stone.'],
    end:'One by one the men give the mason a hand up. A small pile of fresh white grit collects on the new stone at the foot of the names. The last letter is an R.'
  }
}
const record=(r)=>jobs[r.job]
const daily=(c,key)=>!c.done('wheel:'+key)||c.f.sentDay[key]!==c.day
function depart(c,key){
  const f=c.f,j=jobs[key],t=outfit(c,j.load)
  const relief=present(c,'road')
  const brace=key==='outbound'&&district(c)?.tasks.includes('bed')
  const lashing=j.ropes+Number(relief)+Number(f.crew.includes('ma'))+Number(!!brace)+Number(c.trait('haul')>=2)
  if(c.done('below:engine')) t.charge=t.capacity
  f.dispatch={job:key,i:0,t,s:ship(t),course:[...j.leg],safe:lashing,extra:brace?1:0,first:true,repair:relief,help:c.done('below:isla'),used:[],after:false}
  c.move('wheelFreight')
  c.log(j.start)
  c.log('Keep the load tied down. Skidding, overheating or exceeding the posted cargo limit each costs a lashing. A breakdown costs two. Miss the distance target and you can buy an extra sector.')
}
export function departures(c,add){
  const f=c.f
  training(c,add)
  if(!f.freight){
    add('freight','Check the dispatch board',{hours:0,group:'Winter traffic',hint:'Carry working loads over the cutting. Deliver pumps and lamps to help other crews.'},()=>{
      f.freight=true
      c.log('A length of white cotton pinned across the board shows how deep the water was last night. Two new loads have come in above the line.')
    })
    return
  }
  add('freightBack','Leave dispatch',{hours:0,group:'Winter traffic'},()=>{
    f.freight=false
    c.log('The dispatcher puts your card on top.')
  })
  for(const [key,j]of Object.entries(jobs)){
    if(key==='locate'&&(!c.done('sail:winter')||c.done('wheel:locate')))continue
    if(key==='outbound'&&(!active(c)||c.done('wheel:outbound')))continue
    if(key==='stone'&&(!c.done('sail:verdict')||c.done('wheel:stone')))continue
    add('load'+key,j.name,{group:'Winter traffic',hint:j.limit+' lengths · cargo speed '+j.max+' · '+j.ropes+' basic lashings · load '+j.load+'. '+(j.pay?j.pay+' coin.':'Bring all eight back.'),disabled:!daily(c,key)?'Already delivered today.':undefined},()=>depart(c,key))
  }
}
function finish(c){
  const f=c.f,r=f.dispatch,j=record(r)
  const key=r.job
  const first=!c.done('wheel:'+key)
  c.move('wheelYard')
  f.dispatch=null
  if(key==='outbound'&&!active(c)){
    c.log('The dispatcher takes the old time card off the hook. The road is under water. She asks you to put the cart away.')
    return
  }
  c.log(j.end)
  if(j.pay)c.give('coin',j.pay)
  if(first){
    c.mark(key,'Delivered · '+j.name)
    const gift={pumps:'wheelRatchet',lamps:'wheelVisor',outbound:'wheelCoat',stone:'wheelCart',locate:'sailPatch'}[key]
    c.give(gift)
    c.log('The dispatch box has a gift in it. '+c.item(gift).name+'.')
    c.xp('craft',2)
  }
  f.sentDay[key]=c.day
}
function abandon(c){
  c.f.dispatch=null
  c.move('wheelYard')
  c.log('The yard sends the old wagon back with the load. You can try this dispatch again.')
}
const penalty=(r,out)=>out.wreck?2:Number(out.spill>0)+Number(out.boil===true)+Number(out.v>record(r).max)
export function dispatchText(c){
  const r=c.f.dispatch,j=record(r),code=r.course[r.i]
  const fork=!code&&r.i===3
  const note=code?(j.signs[r.i]||'The dispatchers have opened another stretch of road.'):
    fork?'Choose a road for the last two sectors.':'Short of the target. Borrow the pit pony for one more run.'
  return j.name+' · '+r.s.x+'/'+j.limit+' lengths · '+r.safe+' lashings · safe speed '+j.max+'. '+note+
    '\n\n'+state(r.s,r.t)+(code?'\n'+terrain(code)+' · '+brief(situation(r.s,r.t,code))+(r.course[r.i+1]?'. Next '+terrain(r.course[r.i+1]):''):'')
}
export function dispatch(c,add){
  const f=c.f,r=f.dispatch,j=record(r),code=r.course[r.i]
  if(code){
    const b=situation(r.s,r.t,code)
    controls(add,b,(m,out)=>{
      const loss=penalty(r,out)
      r.safe-=loss
      r.s=out
      c.log(report(out)+'. '+(loss?loss+' lashings part.':'The load rides easily.'))
      if(r.safe<=0){
        c.log('The back of the load lifts. The whole crew goes to the brake. You will have to put it all on again at the yard.')
        abandon(c)
        return
      }
      if(++r.i>=5&&r.s.x>=j.limit)finish(c)
      else if(r.i===6)abandon(c)
    },out=>{const left=r.safe-penalty(r,out);return left>0?' · '+left+' lashings left':' · load will come loose!'})
  }
  else if(r.i===3){
    for(const [i,[name,first,last]]of j.fork.entries())
      add('fork'+i,name,{hint:terrain(first)+' → '+terrain(last),hours:0},()=>{
        r.course.push(first,last)
        c.log('A switchman waves his big iron hook. The way is clear.')
      })
  }
  else if(r.i===5)add('pony','Hire a pony for the last stretch',{cost:{coin:2},hint:'One more sector. Hardpan with a tailwind.'},()=>{
    r.course.push('d3=0')
    c.log('The pony pulls back its upper lip and plods down to the towing ring. For a furlong or two there is a new sound among the wheels.')
  })
  const service=(id,label,cost,hint,fn)=>{
    if(!r.used.includes(id))add(id,label,{group:'Dispatch crew',cost,hint,hours:0},()=>{
      r.used.push(id)
      fn()
    })
  }
  service('rope','Double lash the load',c.done('sail:kinroad')?{}:{rope:1},'Once. Add 2 lashings.',()=>{
    r.safe+=2
    c.log('Two turns across the load. The half hitch settles in the join.')
  })
  if(r.repair||c.has('sailPatch'))
    service('pack','Fit a cushion',r.repair?{}:{sailPatch:1},'Once. Add 2 lashings and 3 timber.',()=>{
      r.safe+=2
      r.s.wood=Math.min(r.t.wood,r.s.wood+3)
      c.log('A pad above the crossbar leaves the load resting as if on a paper spring.')
    })
  if(r.help||c.has('sailMug'))service('ice','Cool the bearings',r.help?{}:{sailMug:1},'Clear all heat and regain one spring.',()=>{
    r.s.heat=0
    r.s.spring=Math.min(r.t.capacity,r.s.spring+1)
    c.log('A fringe of cool water round the collar. The rims spin freely.')
  })
  if(c.done('sail:lantern')||eye(c)>=4)service('atlas','Use the railway survey',{},'Once. Gain 3 lengths through the shortcut.',()=>{
    r.s.x+=3
    c.log('You spot a patch of iron slag among the roots. Here, under the bank, is the place where the little railway used to cut the corner.')
    if(r.i>=5&&r.s.x>=j.limit)finish(c)
  })
  add('shed','Turn the cart back',{hint:'End the run. No charge for trying again.'},()=>abandon(c))
}
export function trackKit(c,add,r,s,t,eligible=true){
  if(!eligible)return
  const spend=(id,label,item,hint,fn)=>{
    if(r[id]||!c.has(item))return
    add(id,label,{cost:{[item]:1},hours:0,hint:'Once per event. '+hint,group:'Pit bag'},()=>{
      r[id]=true
      fn()
    })
  }
  if(s.wood<t.wood)spend('pitPatch','Bind the hub','sailPatch','Recover up to 3 timber.',()=>{
    s.wood=Math.min(t.wood,s.wood+3)
    c.log('The cloth tightens as the hub spins.')
  })
  if(s.heat)spend('pitWater','Cool the drive','sailMug','Reduce heat to zero.',()=>{
    s.heat=0
    c.log('A cloud of white steam. The runner hurls the empty jug into the waiting hands of the water boy.')
  })
  if(s.spring<t.capacity)spend('pitTin','Change the watch','sailTin','Gain 2 spring.',()=>{
    s.spring=Math.min(t.capacity,s.spring+2)
    c.log('Two hands on, two hands off. They wind the spring as they pass.')
  })
}

