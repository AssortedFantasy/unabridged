// Public climate API in weather/climate.mjs (no dependency on this entry).
// Start at green. Watch actions at the ten public stations below.
// Deeds weather:watch (first safe verdict, an extra hour in hunt's flood),
// network, chain, book, master, reach, tilt, true, hett,
// rescuer, works, all. Inventory exports in items and weather/still.mjs.
// Regional damage affects local weather work only. No ambient bystander tax.
import {weather,zones} from './weather/climate.mjs'
import {districts,nextEvent,note,localBrief,warn,protect,settle,day} from './weather/crises.mjs'
import {jars,instrument,release,verify,progress,laboratory,steer,changes} from './weather/still.mjs'
import {wash,washScene,washNote,tickLoad} from './weather/wash.mjs'
import {tests} from './weather/replays.mjs'
import {room,hall,goods,society,mutualScene,mutualNote,settleMutual,patron} from './weather/mutual.mjs'
const items={
  weatherNeedle:['Pressure needle','Linked to three stations. Read changes in the air over a battlefield or a flight.','tool',{sight:2,focus:1},'metal glass instrument',18],
  weatherCape:['Nine-seam cape','One seam between every pair of reporting stations on the journey home.','back',{warmth:3,rain:3,sail:1},'cloth waterproof',30],
  weatherLens:['Eight-sky glass','Turn it on edge to find the bright line in a fog.','offhand',{sight:3,lore:1},'glass lens',26],
  weatherSign:['Roofmaster’s whistle','The whistle the glassworkers answer.','charm',{speech:2},'metal instrument',12],
  weatherMitt:['Collier’s mitts','A padded pair of gloves. Extra leverage in the washhouse.','hand',{might:1,fire:1},'cloth leather',8],
  weatherShirt:['Register coat','Every name is stitched through both thicknesses.','body',{heart:1,warmth:2,rain:1},'cloth coat',20],
  weatherPump:['Pressure bellows','Use the intake at a district weather watch.','tool',{spirit:1},'wood instrument',10],
  weatherRush:['Ice rushes','The white winter stems make a close, dry lining.','',{},'plant fibre reed',4],
  weatherFruit:['Windfall pears','Small and hard. Good for cooking.','',{},'fruit food',3],
  weatherSalt:['Suncake','A pressed block of white mineral from a summer pan.','',{},'salt mineral spice',5],
  weatherBloom:['Meltwater flower','The first spring bloom, bitter and astringent.','',{},'flower leaf medicine herb',5]
}
const equipment=Object.fromEntries(Object.entries(items).map(([k,[name,desc,slot,traits,tags,value]])=>[k,{name,desc,...(slot?{slot,traits}:{}),tags,value}]))
const sites=Object.fromEntries(districts.map(z=>[zones[z][0],z]))
const main='weatherYard'
const spaces={
  weatherYard:['The Weather Yard','A raw patch of ground behind Thread Row. A woman with the sleeves of her coat rolled up to the elbows chalks a line on a wet board. She tests the wind with a pair of men’s drawers.',['green','weatherLab','weatherWash']],
  weatherLab:['The pressure still','Ten speaking pipes, one for each weather district. The little door at the back opens onto a long room. The curtains are blowing in opposite directions at the two ends.'],
  weatherWash:['Hett’s washhouse','The water is warm enough to turn your wrists red. On a nail by each tub a little paper twist holds the things that came out of the pockets.']
}
const jobs={
  clear:['Glaze the south roofs','craft','wood','The glazier pays by the pane. Some panes are the size of a penny. She pays for those too.'],
  cloud:['Cut sod for the poorhouse','haul','herb','The little bricks of turf are damp underneath. You stand them in pairs like tents.'],
  fog:['Call the road home','sight','bread','You call out the bends in the road as you go by. At the far end there are seven children and an old blind dog walking behind you.'],
  storm:['Lower the hanging signs','rain','iron','A piece of the iron sun over the money changer’s door comes off in your hand. He weighs it out to you in lieu of a tip.'],
  rain:['Clear gutter traps','rain','salt','Every bend of the gutter has a handful of last year’s leaves in its throat. The last one holds a whole nest, perfectly dry inside.'],
  snow:['Lead the snow horses','warmth','rope','You take a handful of mane and walk them over the snow wherever it sounds hollow. The foreman marks each weak spot with a stick.'],
  blizzard:['Dig out a chimney','warmth','cloth','A thin thread of wood smoke goes up and disappears. Someone inside the house begins to clap.'],
  heat:['Carry water to the pits','fire','ore','At the last handoff the bucket comes back brim full of stony brown nodules. The women at the pump show you the yellow seams inside.']
}
const picking={
  spring:['Collect meltwater flowers','weatherBloom','You dry the little flowers between two pages of a book.','herb'],
  summer:['Rake the salt pans','weatherSalt','A thin white crust breaks over your toes.','salt'],
  autumn:['Gather windfalls','weatherFruit','You have to race the bees to the last few.','bread'],
  winter:['Cut ice rushes','weatherRush','A rime of white beads rattles in the roots.','cloth']
}
function livelihoods(c,add,z){
  const f=c.f,a=weather(c),[title,key,item,text]=jobs[a.kind],damage=f.damage[z]||0
  const protection=key==='craft'?c.rank('craft'):c.trait(key)
  const safe=protection>0||!a.storm
  const pay=Math.max(1,4+Math.min(2,protection)-damage)
  add('labour',title,{group:'Day work',hours:2,hint:pay+' coin and '+c.item(item).name+'. '+key+' helps.'+(safe?'':' Risk 2 health in a storm.')},()=>{
    c.give(item);c.give('coin',pay)
    if(!safe)c.hurt(2)
    c.xp(key==='craft'?'craft':'wild')
    c.log(text+' '+pay+' coin.'+(safe?'':' Two health at risk in the open.'))
  })
  const [label,fruit,story,output]=picking[a.season]
  if(f.pick[z]!==c.day)add('gather',label,{hours:2,group:'Day work',hint:'Once per district per day. Two extra with Wild 3.'},()=>{
    f.pick[z]=c.day;c.give(fruit,c.rank('wild')>=3?4:2);c.log(story);c.xp('wild')
    f.harvest[a.season]=true
    if(Object.keys(f.harvest).length===4)c.mark('harvest','Provided for the household in every season')
  })
  if(c.has(fruit))add('cook','Prepare '+c.item(fruit).name.toLowerCase(),{group:'Day work',hint:'Gain two '+c.item(output).name+'.',cost:{[fruit]:1}},()=>{
    c.give(output,2);c.log('You trade the prepared share for two lots of '+c.item(output).name.toLowerCase()+'.')
  })
}
function forecastScene(c){
  const f=c.f,z=f.atlas||'orr'
  const list=districts.filter(k=>f.stations[k]).map(k=>zones[k][1])
  const climate=f.belts[z]
  return [changes(c,z),climate?'Paired with '+zones[climate.other][1]+' · '+climate.temp+'° / wind '+climate.wind+'.':'',list.length?'Linked · '+list.join(', ')+'.':'Visit a district watch to link its post.',localBrief(c,z)].filter(Boolean).join('\n\n')
}
function atlas(c,add){
  const f=c.f,z=f.atlas||'orr',a=nextEvent(c)
  if(f.jars){release(c,add,z,true);return}
  add('close','Put the instruments away',{hours:0,group:'Forecast'},()=>{f.map=false;c.log('The needles fall still.')})
  for(const k of districts)if(k!==z)add('read'+k,zones[k][1]+' · '+c.place(zones[k][0]).name,{group:f.stations[k]?'Linked posts':'Weather chart',hours:0,hint:'Read forecast.'},()=>{
    f.atlas=k;c.log(changes(c,k))
  })
  if(f.stations[z]&&f.bellows)add('remote','Change the air here',{group:'Forecast',hours:0,hint:'Send a captured weather pot to '+zones[z][1]+'.'},()=>{
    f.jars=true;f.delay=false;c.log('A runner sets out with the insulated basket.')
  })
  if(a.z===z)warn(c,add,a,true)
}
function yard(c,add){
  const f=c.f,a=nextEvent(c)
  if(f.map)return atlas(c,add)
  add('map','Read the district forecasts',{group:'Yard',hours:0,hint:'Forecast, warn distant communities or send a spell by courier.'},()=>{
    f.map=true;f.jars=false;f.atlas=a.z;c.log(changes(c,a.z))
  })
  if(f.signed){
    if(f.pay)add('cash','Collect '+f.pay+' coin',{group:'Yard',hours:0},()=>{
      c.give('coin',f.pay);f.pay=0;c.log('Hett counts out each coin on the back of a hot iron. “If it bends you may have another.”')
    })
    add('history',f.reports?'Close the reports':'Read the last four reports',{hours:0,group:'Yard'},()=>{
      f.reports=!f.reports;c.log(f.reports?f.recent.join('\n')||'No reports yet.':'You put a stone on the papers.')
    })
    add('quiet',f.quiet?'Show field watches':'Hide field watches',{hours:0,group:'Yard',hint:'Keep your appointments and continue resolving storms.'},()=>{
      f.quiet=!f.quiet;c.log(f.quiet?'You stow your ledger.':'You put the ledger where you can reach it.')
    })
    warn(c,add,a,true)
  }else add('sign','Take a district watch',{group:'Yard',hours:0,hint:'Show weather work at ten public stations. Disasters every three days affect local payouts. You can hide watches here.'},()=>{
    f.signed=c.hour;c.give('coin',2)
    c.log('“There are ten of us on this board.” Hett takes a hot iron off a map. “When the hammer taps you may be the only one close enough to help.” Two coins for expenses. Open your field watch on Brackenford Green or at another district station.')
  })
}
function forecastWait(c,add,z){
  const a=nextEvent(c)
  if(z===a.z&&c.hour<a.start)add('approach','Wait for the onset',{group:'Watch',scheduled:true,hours:a.start-c.hour,hint:'Wait until '+day(a.start)+'. Time passes everywhere.'},()=>{
    c.log('The air moves. Someone at the end of the street begins to run.')
  })
  if(z===a.z&&c.hour>=a.start)add('decide','Wait for the verdict',{group:'Watch',scheduled:true,hours:a.peak-c.hour,hint:'Resolution at '+day(a.peak)+'. Time passes everywhere.'},()=>c.log('You lay out the register and wait.'))
}
export default {
  id:'weather',title:'The Weather Yard',needs:['giant'],
  guide:{at:'weatherYard',text:'Help Hett forecast storms, put weather in a jar, or underwrite the rain and rig a claim.'},
  places:{...Object.fromEntries(Object.entries(spaces).map(([id,[name,desc,links]])=>[id,{name,desc,links:links||[]} ])),[room]:hall},
  items:{...equipment,...jars,...goods},
  init:()=>({
    signed:0,pay:0,saves:0,field:'',plans:{},keepers:{},works:{},damage:{},stations:{},recent:[],kept:[],pick:{},harvest:{},
    seen:{},belts:{},shifts:[],draws:{},proofs:0,index:0,atlas:'orr'
  }),
  scene(c){
    const f=c.f,z=sites[c.at]
    if(c.at===room)return mutualScene(c)
    if(c.at===main){
      if(f.map)return forecastScene(c)
      return [note(c,nextEvent(c)),f.signed?progress(f)+' Held '+f.saves+' crises.':'The little brass hammers begin to twitch before a storm.',f.reports?f.recent.join('\n'):''].filter(Boolean).join('\n\n')
    }
    if(c.at==='weatherLab')return f.steer?'Pair two linked districts to exchange heat or wind. Release the pair to restore their original climates.':progress(f)+' Capture natural weather outdoors, or distil it here. Rain or a gale can be sent ahead to a linked region from the Yard.'
    if(c.at==='weatherWash')return washScene(c)
    if(z&&f.field===c.at)return [changes(c,z),localBrief(c,z),f.promise?'Glassworks expects '+f.promise.kind+' at '+zones[f.promise.z][1]+' on '+day(f.promise.hour)+'.':''].filter(Boolean).join('\n\n')
  },
  journal(c){
    const f=c.f
    if(f.quiet)return
    return [f.signed?note(c,nextEvent(c)):'',f.pay?f.pay+' coin at the yard.':'',
      f.promise?'Glassworks expects '+f.promise.kind+' at '+zones[f.promise.z][1]+' on '+day(f.promise.hour)+'.':'',
      washNote(c),mutualNote(c)].filter(Boolean).join('\n')||undefined
  },
  actions(c,add){
    const f=c.f,z=sites[c.at]
    if(c.at===room)return society(c,add)
    if(z)patron(c,z,add)
    if(c.at===main)return yard(c,add)
    if(c.at==='weatherLab'){
      if(f.master)add('jet',f.steer?'Return to the still':'Enter the jet room',{hours:0,group:'Steering'},()=>{f.steer=!f.steer;c.log('Hot air runs up the stair.')})
      return f.steer?steer(c,add):laboratory(c,add)
    }
    if(c.at==='weatherWash')return wash(c,add)
    if(!z||!f.signed||f.quiet)return
    const open=f.field===c.at
    add('watch',open?'Close the field watch':'Weather watch · '+zones[z][1],{group:'Weather',hours:0,hint:open?'':localBrief(c,z)||'Local work, forecasts and weather magic.'},()=>{
      f.field=open?'':c.at;f.jars=false;f.delay=false
      c.log(open?'You close the book.':changes(c,z))
    })
    if(!open)return
    if(f.jars)return release(c,add,z,false)
    protect(c,add,z);forecastWait(c,add,z);instrument(c,add,z);livelihoods(c,add,z)
  },
  after(c,a,before){
    if(c.at!==before.at&&(c.f.field||c.f.map)){
      c.f.field='';c.f.map=false;c.f.jars=false;c.f.delay=false
    }
  },
  tick(c,from,to){
    if(c.f.mutual)settleMutual(c,from,to)
    if(c.f.signed){
      const due=c.f.promise?.hour
      if(due<=to){
        settle(c,from,due)
        verify(c,from,due)
        settle(c,due,to)
      }else settle(c,from,to)
    }
    if(c.f.load)tickLoad(c,from,to)
  },
  tests
}
