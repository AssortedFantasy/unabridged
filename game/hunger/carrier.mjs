// The forty houses, in the present day. A crossing advances only on the
// selected stroke. Cargo, brakes and people stay put while the player is away.
import {fireScene,fireList,fireActions} from './coals.mjs'
import {jobs,arrive,errands,aftermath,hearing} from './errands.mjs'
import {shared} from './hearth.mjs'
export const station='hungerRill'
export const places={
  [station]:{name:'Rill, west bank',links:[],desc:'Every apple tree is in its proper place. Then the lane turns by the chalk kiln and the rest is water. Across a bright quarter mile of it, a willow sticking out through the tiles of the flour shed. Behind that, the roofs of the upland farms. A wire runs all the way across.'}
}
export const goods={
  hungerTongs:{name:'Tongs of the eight hearths',desc:'There is always a live coal between the jaws. Wear when launching a pasture to keep a spare anchoring fire.',tags:'tool iron fire',slot:'hand',traits:{warmth:3,fire:2,craft:1},value:19},
  hungerPulley:{name:'Rill running block',desc:'Cut to the pitch of an old chain. At the Shears, lift part of a hillside clear of the wind.',tags:'metal iron tool',slot:'offhand',traits:{haul:2,craft:1},value:18},
  hungerRye:{name:'Flood loaf',desc:'Baked in a long iron box in the cable house. Pack at the Shears to revive a failing pasture or eat for 6 health.',tags:'bread food ration grain',value:6},
  hungerBells:{name:'Carrier’s bells',desc:'Two cracked brass bells tuned to each other. The wire carries a human voice between them.',tags:'tool brass metal',slot:'tool',traits:{speech:2,sight:1,focus:1},value:21},
}
export function startTown(){
  return {trip:null,done:[],house:'',flour:0,safety:0,slips:0,
    turns:0,clean:0,crew:0,name:''}
}
const signs=n=>(n>0?'+':'')+n

const rules='The basket going down pulls the other one up. Each span adds the draw of the cargo, the wind and your stroke to the last speed. Keep between 1 and 4. The white posts have tighter limits. A miss breaks a slat, resets speed to 2 and costs the parcel at that post. A second miss stops most runs. Nobody falls.\n\nA light pull or brake is free. A hard one costs a hand. Coast within limits to recover a hand. One trim before each stroke. Spill one tub to change draw for the rest of this trip. A heavier downhill basket makes you faster. Pick up both parcels for a clean double.\n\nForecast numbers are winds, followed by safe speeds in brackets. A parcel shows its one exact speed after a star. You can leave the brake tied as long as you like.'
function docket(c,id){
  const f=c.f,b=f.cable,d=jobs[id]
  const bonus=f.house.acts.includes('drag')||f.house.where.includes('across')||c.rank('heart')>=4
  const hands=2+(bonus?1:0)+b.crew
  const rig=(f.house.acts.includes('harness')||b.safety||c.rank('craft')>=4)?1:0
  const start=d.draw||0
  return {id,step:0,speed:2,draw:start,down:1,up:1,
    max:hands,hands,slats:2+rig,clean:true,parcels:0,trim:'',save:false,wind:[...d.wind],sway:0}
}
function section(t,i=t.step){
  const d=jobs[t.id]
  const [lo,hi]=d.gate?.[i]||(i===t.wind.length-1?[1,2]:[1,4])
  const wind=t.wind[i]
  const target=d.parcel?.[i]||0
  return {lo,hi,wind,target,span:i+1}
}
function chart(t){
  return t.wind.map((v,i)=>{
    if(i<t.step)return ''
    const {lo,hi,target}=section(t,i)
    return signs(v)+(lo>1||hi<4?' ['+lo+(lo!==hi?'–'+hi:'')+']':'')+(target?' ★'+target:'')
  }).filter(Boolean).join(' / ')
}
function totals(t,pull){
  const {wind,lo,hi,target}=section(t)
  const speed=t.speed+(t.trim==='cord'?0:t.draw+wind)+pull
  const hit=speed<lo||speed>hi
  const saved=hit&&t.save
  return {speed,hit,saved,parcel:target===speed,next:hit?2:speed}
}
const hword=n=>n+' hand'+(n===1?'':'s')
function summary(t,pull){
  const {speed,parcel,hit,saved}=totals(t,pull)
  return 'Speed '+speed+(hit?(saved?' · guard holds, reset to 2':t.slats===1?' · run stops':' · break one slat, reset to 2'):parcel?' · collect ★':' · safe')+
    (!pull&&!hit&&t.hands<t.max?' · recover a hand':Math.abs(pull)>1?' · costs '+hword(Math.abs(pull)-1):'')
}
function stroke(c,pull){
  const f=c.f,b=f.cable,t=b.trip,d=jobs[t.id]
  const {hit,saved,next,parcel}=totals(t,pull)
  const out=[summary(t,pull)+'.']
  if(hit){
    if(saved)out.push('The pawl catches. A single chip of brass spins into the water.')
    else {t.slats--;t.clean=false;out.push('A sharp crack, like a branch going on a still day.')}
  }else if(parcel){
    t.parcels++
    out.push(d.notes[t.parcels-1])
  }
  t.hands-=Math.max(0,Math.abs(pull)-1)
  if(!pull&&!hit)t.hands=Math.min(t.hands+1,t.max)
  t.step++;t.speed=next;t.trim='';t.save=false
  if(!t.slats){
    b.slips++
    b.trip=null
    c.log(out.join(' ')+' Both brakes go on. The crew go out hand over hand and bring the load back. You can start again.')
    return
  }
  if(t.step===t.wind.length){
    b.trip=null
    b.turns++
    if(t.clean)b.clean++
    const wage=(t.clean?3:1)+t.parcels
    c.give('coin',wage)
    c.xp('craft',t.clean?2:1)
    c.log(out.join(' ')+' The baskets settle into their nests. '+wage+' coin.')
    arrive(c,t)
    return
  }
  if(d.pivot&&d.pivot[0]===t.step){
    t.draw+=d.pivot[1]
    out.push(d.pivot[2]+' Draw changes by '+signs(d.pivot[1])+'.')
  }
  c.log(out.join(' '))
}
function drive(c,add){
  const b=c.f.cable,t=b.trip
  for(const [pull,label] of [[-3,'Stand on the brake'],[-2,'Brake hard'],[-1,'Touch the brake'],[0,'Coast'],[1,'Take a turn'],[2,'Crank hard'],[3,'Heave together']]){
    const n=Math.abs(pull)-1
    add('pull'+(pull+3),label+' ('+signs(pull)+')',{group:'Span '+(1+t.step),hint:summary(t,pull),disabled:n>t.hands?'Need '+hword(n):''},()=>stroke(c,pull))
  }
  if(!t.trim){
    if(b.cord&&!t.called)add('cord','Tap three times for Min',{group:'Trim once before stroke',hours:0,hint:'Once per crossing. Cancel both wind and draw for this span. Start the stroke at speed '+t.speed+'.'},()=>{
      t.called=true;t.trim='cord'
      c.log('On the far bank Min takes up the slack. You could put a full bowl on the line and slide it across.')
    })
    for(const [key,sign,label] of [['down',-1,'downhill'],['up',1,'uphill']]){
      if(t[key])add('spill'+key,'Spill the '+label+' tub',{group:'Trim once before stroke',hours:0,hint:'Draw '+signs(t.draw)+' → '+signs(t.draw+sign)+' for the rest of this trip.'},()=>{
        t[key]--;t.draw+=sign;t.trim='tub'
        c.log('The water comes out in a long stream. You take up the slack. Draw '+signs(t.draw)+'.')
      })
    }
    if(c.has('hungerRye')&&t.hands<t.max)add('shareRye','Share a flood loaf',{group:'Trim once before stroke',hours:0,hint:'Restore all hands.',cost:{hungerRye:1}},()=>{
      t.trim='bread';t.hands=t.max
      c.log('They hand it along the line, one bite each.')
    })
    if(c.state.bag.hungerpitHorn)add('guardRail','Clip on a shell guard',{group:'Trim once before stroke',hours:0,hint:'This stroke can miss without breaking a slat or losing a clean run.',cost:{hungerpitHorn:1}},()=>{
      t.save=true;t.trim='guard';c.log('The shell slips round the wire as if made for it.')
    })
    if(c.wears('hungerpitSail')&&!t.sway){
      add('sail','Blanket the span with your wings',{group:'Trim once before stroke',hours:0,hint:'Cancel the wind this span. Once per trip.'},()=>{
        t.sway=1;t.trim='wing';t.wind[t.step]=0
        c.log('The wet silk pulls you to full stretch. Under the wing, dead calm.')
      })
    }
  }
  add('recall','Recall the baskets',{group:'Carrier',hours:0,hint:'Restart this trip. Lose parcels and any supplies spent.'},()=>{
    b.trip=null;c.log('The catch runs back a tooth at a time.')
  })
}
export function cableScene(c){
  const b=c.f.cable
  if(!b)return 'A woman in a sacking apron has taken the brake to pieces. She sets aside three screws on a piece of chalk and stands up to look at you.'
  if(b.fire)return fireScene(c)
  const t=b.trip
  if(t?.id==='toll'&&t.step===4&&!t.pact)return 'The officer is waiting on the island. Current draw '+signs(t.draw)+', speed '+t.speed+', slats '+t.slats+', flour '+b.flour+'. Forecast · '+chart(t)+'.'
  if(!t)return 'Carrier · '+b.turns+' crossings, '+b.clean+' clean · '+b.flour+' sacks of flour. '+aftermath(c)
  const d=jobs[t.id]
  return [d.name+' · '+(t.step+1)+'/'+t.wind.length+' · speed '+t.speed+' · draw '+signs(t.draw)+' · '+t.hands+'/'+t.max+' hands · '+t.slats+' slats · ★'+t.parcels+'/2.',
    (t.trim==='cord'?'Speed '+t.speed+' + stroke. Min holds against both wind and draw.':'Speed '+t.speed+' + draw '+signs(t.draw)+' + wind '+signs(section(t).wind)+' + stroke.')+' Safe 1–4 unless bracketed. Forecast from here · '+chart(t)+'.',
    d.pivot&&d.pivot[0]>t.step?'After '+d.pivot[0]+', draw changes by '+signs(d.pivot[1])+'.':'',
    t.trim?'Trimmed · '+t.trim+'.':'You may trim once now.'].filter(Boolean).join(' ')
}
function launch(c,add,id){
  const d=jobs[id]
  add('dispatch'+id,d.name,{group:d.group||'Carrier',hours:0,hint:d.hint+' '+d.wind.length+' spans, draw '+signs(d.draw||0)+'.'},()=>{
    const b=c.f.cable
    b.trip=docket(c,id)
    c.log(typeof d.open==='function'?d.open(c):d.open)
  })
}
export function cableActions(c,add){
  const f=c.f,b=f.cable
  if(!b){
    add('ora','Help Ora with the brake',{hint:'Learn the basket line. Your seven suppers stay as you left them.'},()=>{
      f.cable=startTown()
      c.mark('return','Returned to Rill after seven years')
      c.log('“You used to live by the long field.” Ora, from the kiln. She had been almost old enough to go to school. Her father used to shake his trousers out in the yard and all the hens would come running.\n\n'+(f.house.acts.includes('coat')?'Your fingers move of their own accord to fasten a button that belonged to him.':f.house.acts.includes('salt')?'“He lived three days on that bread of yours. Long enough to get me across.”':'“We went right round the village knocking. Yours was the last door.”')+'\n\nAfter you left, the water took the road. The heirs of the upland farms have come down to reopen the mill. She needs someone who can feel what a full basket weighs.')
    })
  }else if(b.trip){if(!hearing(c,add))drive(c,add)}
  else if(b.fire)fireActions(c,add)
  else{
    const meals=shared(f.house)
    if(meals&&!b.metMin)add('shutter','Answer the tapping at the shutter',{group:'Carrier',hours:0,hint:'Someone remembers the bowl you left outside.'},()=>{
      b.metMin=true
      c.log('Four fingers on the sill. The little one bent back the wrong way. The girl it belongs to has a foot on you now. “Min,” she says. “I never told you my name. I could hear you all through the boards.”')
      if(f.house.acts.includes('names'))c.log('“You knew my father’s name all right.” She takes an onion out of her coat. She has been carrying one all these years in case she met you. She puts it down very gently and goes back to her work.')
      else if(meals<3)c.log('“Was that your spoon?” She has carried it with her through three removals, a wedding and two years on the boats. You let her keep it.')
      else{
        b.cord=true
        c.mark('cord','Found the other end of the supper line')
        c.log('“Try pulling now.” At the other end of the cord, a white china bowl comes skimming into your hands. The water in it has risen in a little hump in the middle.\n\nThree taps on the wire and she’ll take the whole strain on the other bank. Once each crossing you can cancel both wind and draw before your stroke.')
      }
    })
    if(b.name&&!b.inquiry)fireList(c,add)
    errands(c,add,id=>launch(c,add,id))
  }
  if(b&&!b.fire)add('basketRules','How to work the line',{group:'Carrier',hours:0},()=>c.log(rules))
  add('rillOut','Follow the lane to Hartwood',{group:'Travel',hint:'Leave any crossing tied off.'},()=>{
    f.panel='closed';c.move('woods');c.log('The wet prints of your shoes darken the lane.')
  })
}
export function invitation(c,add){
  const f=c.f
  if(c.at==='woods'&&f.house.week===7&&!f.raid&&!f.bank&&!f.muted){
    add('rill','Take the flooded lane to Rill',{group:'Hare Month',hint:f.cable?'Work the basket line.':'Visit the village today. The last seven weeks are fixed.'},()=>{
      f.panel='closed';c.move(station)
      c.log(f.cable?'Ora has left a coat over the brake.':'The same turn by the double oak. You find you have been counting your steps, after all these years.')
    })
  }
  if(!f.raid&&!f.bank&&c.has('hungerRye')&&c.hp<c.maxHp)add('eatRye','Eat a flood loaf (+6 health)',{hours:0,group:'Essentials',cost:{hungerRye:1}},()=>{
    c.heal(6);c.log('It tastes slightly of iron. In the palms of your hands you can still feel the wire moving.')
  })
}
