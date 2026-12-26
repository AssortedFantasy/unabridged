import {weather} from './climate.mjs'
import {day} from './crises.mjs'

// Dirt and moisture are independent. The wash reacts hour by hour to the
// same sky used for forecasts and interventions. Stowed loads never decay.
const orders=[
  ['The barber’s sheets',4,3,16,5,
    'Six white sheets stiff with lather. Hett points out the knife slits along the bottom edges. “I mend those for half a penny each. He cuts them open again on purpose. It’s how my brother puts bread on my table without having to mention it.”',
    'The barber sticks a thumb through a hole you have missed. His sister smacks it with the back of her hand. He keeps it there a second longer, just to have the hand on his.'],
  ['A coalman’s sail',9,5,24,8,
    'The black sacking goes under the belly of a collier. They let air in through it to raise the boat over a sandbank. “Shake it outside,” says Hett. “We’ll have enough dust for a pot of tea.”',
    'The coalman patches a little tear with pitch and a hot thumb. He is one of the lodgers up in Thread Row. He shows you how to get soot out of the seams of a shoe.'],
  ['Bridal linen',5,2,18,10,
    'A square of lawn so fine the folded edges go blue. There is a deep yellow mark in the centre where the bride has wrapped up the end of a cheese for her supper.',
    'Two women come to fetch it. They each take a corner. When they put it over their heads they look for a moment like the two little girls who used to play under Hett’s table in the alley.'],
  ['Isolation tents',12,6,30,14,
    'The canvas is stiff with lime. A hand-lettered sign has stuck to one side, PLEASE CALL THROUGH THE FLAP. When it peels away there is a second note underneath. PLEASE CALL.',
    'A porter takes the canvas by the wire loops and makes a narrow roll. You ask what happened to the person inside. He smiles cautiously. “I’ve got a bit of a cough left.”'],
  ['The register coat',8,2,22,18,
    'Hett brings it out wrapped in damp paper. A long white robe, lined with the names of the children who were born in Thread Row. She puts your hand over a little open space. “Something was written there. I’d be glad to see it again.”',
    'You lift the lining to the daylight. There it is in the very pale ink that the poor could only afford by the line. Henrietta, daughter of Moss, born in a storm. Hett copies it onto a square of sugar paper. The next day she goes down to the hall and registers to vote.'],
  ['The poll curtains',6,3,16,9,
    'Hett unrolls a bolt of grey flannel. The voter stands behind it to put a pebble in a jar. Half the parish has been wiping its hands on the hem. “Fog raises the nap,” she says. “Otherwise you can see which way the hand goes.”',
    'The clerk hangs the curtains. Hett tries every booth in turn. She stands in the last one for a very long time.'],
  ['Signal flags',8,3,18,11,
    'A salt line runs diagonally across the flags. The coast crews want to know whether the new seams will hold in a blow. The pilot has left you a paper of pins, point down in a potato.',
    'Captain Lale sends the flags up one after another. The message takes half an hour to fly. Hett reads it to you. “Send back the potato.”'],
  ['The piano cover',10,2,20,12,
    'The black cover is the exact shape of the piano. The hauliers have to get both up the Stair, so Des has asked you to try it as a sail while it dries.',
    'The swifts get the piano airborne. The cover fills like a cheek. Far up the Stair you can hear the pedals clacking.']
]
// First five are personal visits. After registration the yard takes regular
// contracts. Existing saves without a ticket keep the order already in hand.
const ticket=f=>f.load?f.load.ticket??f.index%5:f.index<5?f.index:5+(f.index-5)%3
const finishes=[
  'Wash away the last soil on the line in rain or snow.',
  'Dry the last water on the line in wind of force 2 or more.',
  'Let snow settle on the linen on the line.',
  'Dry the last water on the line in heat of 30° or more. Shade protects the canvas.',
  '',
  'Leave the curtains in fog for one hour on the line.',
  'Leave the flags lashed to the line for an hour in a storm or blizzard.',
  'Dry the last water on the line in wind of force 2 or more.'
]
const premium=(id,a)=>!finishes[id]?'':a?.extra?'Special finish earned. Return on time for 5 extra coin.':'For 5 extra coin on time · '+finishes[id]
const ready=a=>!a.water&&!a.soil
const earnings=(c,a,o)=>c.hour<=a.due?o[4]+(a.extra?5:0):Math.floor(o[4]/2)
const air={
  clear:'a good drying day',cloud:'a dull sky',fog:'a wet fog',rain:'a rinsing rain',storm:'a tearing gale',snow:'a whitening snow',blizzard:'a white gale',heat:'a baking sun'
}
function step(load,w){
  if(load.site==='rack'){
    load.water=Math.max(0,load.water-1)
    return
  }
  if(load.site==='basket')return
  const wet=load.water>0,dirty=load.soil>0
  if(w.wet||w.fog){
    load.water=Math.min(12,load.water+(w.fog?1:3))
    if(w.wet)load.soil=Math.max(0,load.soil-(w.rain?2:1))
    if(w.storm&&!load.tie)load.life--
  }else{
    load.water=Math.max(0,load.water-1-Number(w.wind>=2)-Number(w.temp>18))
    if(w.heat&&load.water===0&&!load.shade)load.life--
  }
  const dried=wet&&!load.water&&!load.soil
  if(load.life&&[
    dirty&&!load.soil&&w.wet,dried&&w.wind>=2,w.snow,dried&&w.heat,false,
    w.fog,w.storm&&load.tie,dried&&w.wind>=2
  ][load.ticket])load.extra=true
}
const status=a=>'Soil '+a.soil+' · water '+a.water+' · strength '+a.life+'/'+a.max+'.'
const wringRate=c=>2+Math.min(3,c.trait('might')+Number(c.wears('weatherMitt')))
// Forecast the next useful stopping point through the same hour-by-hour
// rules as unattended laundry. Stop before damage or a missed deadline.
function lookout(c,site){
  const a=c.f.load,trial={...a,site,ticket:ticket(c.f)}
  const takeIn=(a.site===site&&a.takeIn)||c.hour+48
  const end=Math.min(c.hour+24,takeIn,a.due>c.hour?a.due:Infinity)
  for(let h=c.hour;h<end;h++){
    step(trial,weather(c,'green',h))
    if(trial.life<a.life)return {hours:h-c.hour,description:'Damage starts at '+day(h)+'.'}
    const result=ready(trial)?'Ready':trial.extra&&!a.extra?'Special finish':a.soil&&!trial.soil?'Clean':a.water&&!trial.water?'Dry':''
    if(result)return {hours:h+1-c.hour,description:result+' by '+day(h+1)+'. '+status(trial)}
  }
  return {hours:0,description:'By '+day(end)+' · '+status(trial)}
}
export function washNote(c){
  const a=c.f.load
  if(!a)return ''
  const o=orders[ticket(c.f)]
  const state=!a.life?'Torn. Replace cloth.':ready(a)?'Ready for '+earnings(c,a,o)+' coin.':a.site+' · '+status(a)
  return 'Hett’s washhouse · '+o[0]+' · '+state+' Due '+day(a.due)+'.'
}
export function tickLoad(c,from,to){
  const a=c.f.load
  if(!a||a.site==='basket'||a.life===0)return
  // A completed job goes in the basket automatically. A long absence gets
  // the first two days of washing and then Hett saves what is left.
  a.takeIn??=from+48
  a.ticket??=ticket(c.f)
  for(let h=from;h<to;h++){
    step(a,weather(c,'green',h))
    if(!a.life||ready(a)||h+1>=a.takeIn){a.site='basket';break}
  }
}
export function washScene(c){
  const f=c.f,a=f.load,id=ticket(f),o=orders[id]
  if(!a)return o[0]+' · '+o[1]+' soil, '+o[2]+' strength. '+o[3]+' hours for full pay of '+o[4]+' coin. Late jobs pay half. Ruined fabric can be replaced. '+premium(id)
  const next={...a},w=weather(c,'green')
  step(next,w)
  if(!a.life||ready(a))return washNote(c)
  return o[0]+' · '+a.site+'. Due '+day(a.due)+'. '+status(a)+' '+(c.hour<a.due?premium(id,a):'Late jobs pay half.')+'\n\nNext hour · '+air[w.kind]+'. '+status(next)+' Rain cleans but soaks. Gales tear unless tied. Heat scorches dry fabric unless shaded. The rack dries by one each hour. Clean, dry goods come inside automatically.'
}
export function wash(c,add){
  const f=c.f,a=f.load,id=ticket(f),o=orders[id]
  const act=(id,label,hint,cb,opts={})=>add(id,label,{hint,group:'Washhouse',...opts},cb)
  if(!a){
    act('accept','Take in '+o[0].toLowerCase(),'Begin the deadline now.',()=>{
      f.load={ticket:id,soil:o[1],water:0,life:o[2],max:o[2],due:c.hour+o[3],site:'basket'}
      c.log(o[5])
    },{hours:0})
    if(!f.rack)act('rack','Build a drying rack','Indoor drying at one per hour in any weather.',()=>{
      f.rack=true;c.log('Hett will not let you have the wood above the range. You put the rack above the stairs. Everyone going up to bed gets a clean damp kiss on the forehead.')
    },{cost:{wood:2}})
    return
  }
  if(a.life>0){
    if(!a.soil&&!a.water){
      act('finish','Return the wash','Collect '+earnings(c,a,o)+' coin.',()=>{
        const on=c.hour<=a.due
        c.give('coin',earnings(c,a,o));c.xp('craft',2)
        c.log(o[6]+(!on?' Late delivery. Half pay.':a.extra?' Five extra coins for the finish.':''))
        f.index++;f.load=null
        if(f.index===2)c.give('weatherMitt')
        if(f.index===5){
          c.mark('hett','Restored Hett to the register of Thread Row');c.give('weatherShirt')
          f.keepers.orr=true
        }
      },{hours:0})
      return
    }
    if(a.site!=='basket')act('basket','Bring it inside','Stop exposure. Work on the fabric by hand.',()=>{
      a.site='basket';c.log('You shoulder the weight of water. The basket creaks.')
    },{hours:0})
    if(a.site!=='line')act('line','Hang it in the yard',lookout(c,'line').description,()=>{
      a.site='line';a.takeIn=c.hour+48;c.log('The line bows down into the street.')
    },{hours:0})
    if(a.site!=='rack'&&f.rack)act('inside','Use the rack','Dry indoors at one per hour.',()=>{
      a.site='rack';a.takeIn=c.hour+48;c.log('You hang the long ends through the banisters.')
    },{hours:0})
    if(a.site==='line'&&!a.tie)act('tie','Lash the sheets','Prevent gale damage.',()=>{
      a.tie=true;c.log('Hett shows you how to tie the knot that leaves no mark.')
    },{hours:0,cost:c.trait('sail')>0?{}:{rope:1}})
    if(a.site==='line'&&!a.shade)act('shade','Hang a shade','Prevent heat damage.',()=>{
      a.shade=true;c.log('You pull an old apron tight above the cloth.')
    },{hours:0,cost:c.trait('fire')>0?{}:{cloth:1}})
    if(a.site==='basket'){
      if(a.soil){
        const n=3+Number(c.rank('craft')>=2)
        act('soap','Soap the seams','Remove '+n+' soil. Add 3 water.',()=>{
          a.soil=Math.max(0,a.soil-n);a.water=Math.min(12,a.water+3)
          c.log('The brown fat soap smells of cooking and grass. There is clean cloth under the scum.')
        })
        act('bat','Beat it with a paddle','Remove 6 soil. Add 4 water. Lose 1 strength.',()=>{
          a.soil=Math.max(0,a.soil-6);a.water=Math.min(12,a.water+4);a.life--
          c.log('The water leaps higher than your head. Hett holds the worn place up to the light.')
        })
      }
      if(a.water){
        const n=wringRate(c)
        act('wring','Wring by hand','Remove '+n+' water.',()=>{
          a.water=Math.max(0,a.water-n);c.log('First a brown stream, then a spotted line of drops.')
        })
      }
      const soap=Math.ceil(a.soil/(3+Number(c.rank('craft')>=2)))
      const hours=soap+Math.ceil(Math.min(12,a.water+3*soap)/wringRate(c))
      if(hours>1)act('byhand',soap?'Soap and wring the whole load':'Wring until dry','Finish by '+day(c.hour+hours)+'. '+(c.hour+hours>a.due?'Late delivery.':'Time passes everywhere.'),()=>{
        a.soil=0;a.water=0
        c.log('You work from one end of the basket to the other. The last twist makes a small wet noise. Hett tries a corner against her cheek.')
      },{hours})
    }else{
      const {hours,description}=lookout(c,a.site)
      act('hour','Stay by the wash',description,()=>c.log('A blackbird whistles on the wall.'))
      if(hours>1)act('attend','Tend the wash for '+hours+' hours',description+' Time passes everywhere.',()=>{
        c.log('The light moves from one side of the basket to the other.')
      },{scheduled:true,hours})
    }
  }else act('replace','Replace torn cloth','Restore strength. Keep working.',()=>{
    a.life=a.max;c.log('The patch is a shade brighter than the fabric around it. Hett looks the other way.')
  },{cost:{cloth:1}})
  act('giveup','Return the unfinished load','Start this order again later.',()=>{
    f.load=null;c.log('“There’s always tomorrow.” Hett takes the work off your hands and comes back for the pins.')
  },{hours:0,group:'Orders'})
}
