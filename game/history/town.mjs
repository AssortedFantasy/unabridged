import { layers, banks, cut, bit, built } from './layers.mjs'
import { service } from './things.mjs'

// Each foundation brings two public services into the present. Households
// keep their private rooms even when the public streets are reconfigured.
const names={F:'food',W:'water',H:'heat',B:'beds',R:'roads',V:'voice'}
const keys=Object.keys(names)
const serves=[
  ['RV','BH','HR','FW'],
  ['RW','WH','WB','FH'],
  ['VR','VB','BF','HV'],
  ['HV','FV','FW','RB'],
  ['FH','WB','BR','BF']
]
const district=[
  ['Clerks lean out of the pigeonholes to whistle up the post.','A painted procession of invalids files down a doll-sized street.','You can feel the big wheels turning through the soles of your shoes.','A row of umbrellas opens under a golden rain of plums.'],
  ['People sit on the painted steps fishing for mail.','A child is wheeled past in a little pot still glowing from the fire.','In the steam you can see the outlines of several very big people.','The walls of the mill are greased with the butter of a thousand scones.'],
  ['The court has adjourned for the inspection of a particularly interesting shoe.','A blind boy is teaching his class the shape of a mountain.','Children and dogs take turns with the marrow bones.','A tent of fine grey fur goes up in a flash. Someone means to fight.'],
  ['A light on a string gravitates towards the most attentive child.','On the branch of a bent tree a cool wind ripens in a pear.','A rain of fish is falling on the market awnings.','At the foot of the stair a man is quietly translating the birds.'],
  ['Against the south wall an orchard of pale little blades is beginning to flower.','Clouds of flies hang like silver fog above the sleeping platforms.','Through the arch you can see the afternoon of a different day.','Four crib-sized hollows in the grass. A human child could sail a boat in one.']
]
const text=s=>[...s].map(k=>names[k]).join(' + ')
function goods(f,d,q){
  if(d<0)return ''
  let services=serves[d][q]
  if(d===3&&f.paint){
    const bank=q===0||q===3?0:1
    for(const [i,right] of f.phrase.entries())if(right===bank&&!services.includes('FHR'[i]))services+='FHR'[i]
  }
  return services
}
const root=(d,q)=>d<0?'bare ground':layers[d].works[q]
const describe=(f,d,q)=>root(d,q)+(d<0?'':' · '+text(goods(f,d,q)))
const people=[
  {
    name:'The night porters', pair:'RV', job:'Run a sorting round', to:'quay', give:'coin',n:5,
    scene:'Vea is teaching her men to sleep upright in a line. Every delivery moves the line along by one.',
    arrive:'Vea comes up the stair with her ledger. “There’s a certain amount of work to do,” she says. “At the very least someone will have to go through the days in the week and see if they’re all there.”',
    work:'Monday is missing again. You find it sulking in the parcels with its pockets full of other people’s money.'
  },{
    name:'Ot’s household',pair:'WH',job:'Glaze waterproof jars',to:'under',give:'salt',n:3,
    scene:'Ot is working on a perfectly ordinary thing. It has a handle and a lip for pouring.',
    arrive:'Ot arrives by barge in the bottom of a huge black pot. “What a pretty little town. I should like to live here and make something that can’t talk.”',
    work:'At the end of the day your apron is stiff with salt. Ot shows you how to chip it off in sheets.'
  },{
    name:'The retired guard',pair:'BF',job:'Walk the night watch',to:'ruin',give:'bread',n:3,
    scene:'Three dogs on a box are accepting visitors.',
    arrive:'Box leads the march, the importance of his position undiminished by the fact that he is being carried. The guard calls for a show of hands on the issue of dinner.',
    work:'The guard stops every few feet. By the time you get to the bakery breakfast is ready.'
  },{
    name:'The river twins',pair:'RB',across:true,job:'Sell a translation',to:'ink',give:'ink',n:2,
    scene:'The two children sit on opposite sides of the same sill, talking to an unseen third party.',
    arrive:'The twins have taken rooms on opposite banks of a little stream that wasn’t here a minute ago. Their voices run back and forth all day along a taut string of words.',
    work:'The ink merchant wanted a translation of the song of a particular blackbird. The blackbird wants half.'
  },{
    name:'The people in the grass',pair:'FW',job:'Comb the first pasture',to:'steppe',give:'herb',n:3,
    scene:'By the last house a little grove of grass shelters a family of five.',
    arrive:'The midwife touches the bottom step with one webbed foot. “Well,” she says. “We did come a long way.” She has brought her entire family, asleep in the folds of her coat.',
    work:'The children empty their pockets of leaves and choose a few sweet ones for you.'
  }
]
// Freight choice marks are exported by fossil/river. Mounted service codes
// remain available even if the wall is absent on a later visit.
const ports=['Horns','Moth Fair','Reeds','Last Post','Barley Island','Summer Bridge','Bell ringers','Strings']
const code='WFBRFHVB'
const line=(f,q)=>f.wharves[q]<0?'':code[f.wharves[q]]
function moor(c,q,a){
  const f=c.f
  if(f.roots[q]<0)return
  for(let i=0;i<8;i++)if(c.done('fossil:freight'+Math.floor(i/2)+(i%2))&&f.wharves[q]!==i){
    a('moor'+i,'Tie up the '+ports[i]+' ferry','Bring '+text(code[i])+' here. One line per street. Replaces any present ferry and clears an unfinished migration.',()=>{
      f.wharves=f.wharves.map(n=>n===i?-1:n);f.wharves[q]=i;f.path=[]
      c.log('A hawser swings out of a clear sky into your arms. A year of trade is tied to the far end.')
      if(f.wharves.every(n=>n>=0)&&!f.flyTown){
        f.flyTown=true;c.mark('flying','Put the Unbuilt Town under sail')
        c.log('The four lines go tight. For one instant the whole town is afloat. The streets have come up out of the earth dripping, with the roots of earlier cities still clinging to them. You can sail to Spillway Farm from the square.')
      }
    },1,'High River')
  }
}
const publicGoods=f=>f.roots.map((d,q)=>goods(f,d,q)+service(f,q)+line(f,q)+(f.annex&&f.annex[1]===q?goods(f,...f.annex):''))
const missing=f=>keys.filter(k=>!publicGoods(f).join('').includes(k))
const settled=(f,i)=>!!(f.settled&bit(i))
const active=f=>people.filter((_,i)=>settled(f,i)).length
const ages=f=>new Set(f.roots.filter(d=>d>=0)).size
function suits(f,p) {
  const streets=publicGoods(f)
  return streets.some((s,q)=>s.includes(p.pair[0])&&streets.some((t,k)=>
    t.includes(p.pair[1])&&(Math.abs(q-k)===2)===!!p.across))
}
const charter=f=>f.roots.includes(-1)?'Raise all four streets':ages(f)<3?'Use at least three distinct layers':missing(f).length?'Missing '+text(missing(f)):active(f)<3?'Welcome at least three households':''
const openAnnex=f=>f.signed&&f.phrase[2]===2
const need=p=>text(p.pair)+(p.across?' in opposite streets':' together or in adjoining streets')
const visitors=f=>people.map((p,i)=>f.finished&bit(i)&&!settled(f,i)?p.name+' need '+need(p)+'.':'').filter(Boolean)

export const place={
  name:'The Unbuilt Town', links:[],
  desc:c=>c.f.charter?'A green branch hangs over the gate. Light comes and goes in windows so high that the curfew will take all night to reach them.':'Beyond the half stair, at the exact height of the old hillside, streets of every conceivable date meet under a sky of pale green glass.'
}

export function townScene(c) {
  const f=c.f
  const lines=f.roots.map((d,q)=>banks[q]+' · '+describe(f,d,q)+(service(f,q)?' + '+text(service(f,q))+' from the cabinet':'')+(line(f,q)?' + '+text(line(f,q))+' from '+ports[f.wharves[q]]:''))
  if(f.annex)lines.push('Shared · '+banks[f.annex[1]]+' · '+describe(f,...f.annex))
  if(f.street>=0){
    const q=f.street,d=f.roots[q]
    lines.push(banks[q]+' · '+(d<0?'The wind comes straight up through the floor.':district[d][q]))
    lines.push('Choose another foundation here. Public services change. Settled families keep their homes.'+(openAnnex(f)?' The treaty lets you keep a second building on one street.':''))
  } else if(f.locals) {
    lines.push(...people.map((p,i)=>settled(f,i)?p.scene:'').filter(Boolean))
    if(f.trail)lines.push('Route of the returning calf · '+(f.path.map(i=>banks[i]).join(' → ')||'No streets marked yet')+'. Trace three different streets, from food to water to a road. No crossing the square. Rebuild streets if needed.')
    if(f.waterway)lines.push('All morning animals have been coming out of the spring. The children have gone down with paper and pencil to count the ones with wings.')
  } else {
    lines.push(...visitors(f))
    if(!f.charter)lines.push('Town charter · four streets, three layers, all six services and three households. '+(charter(f)||'Ready to sign')+'.')
    if(active(f)<5)lines.push('Finish the crises below to invite more households.')
  }
  return lines.join('\n')
}

function civic(c,a) {
  const f=c.f
  if(settled(f,1)) {
    if(!f.baths)a('baths','Open a free bathhouse','Give up a piece of the Queen. A place to heal the sick and hear petitions.',()=>{
      f.baths=true
      if(c.has('hsClay')) {
        c.take('hsClay')
        c.log('Under Ot’s hands the piece of her daughter becomes a fountain with a thousand mouths. Each drinks from the next. “See how she gets round everything,” says Ot, with evident satisfaction.')
      } else {
        c.take('hsShard')
        c.log('Mortared in above the door of the bathhouse, the eyelash keeps the water at precisely the temperature of a warm hand. Ot comes to sit under it in the evenings.')
      }
      c.heal(c.maxHp)
    },2,'The Queen’s gift',c.has('hsClay')||c.has('hsShard')?'':'Bring royal clay or potsherd')
    else {
      if(c.hp<c.maxHp)a('soak','Soak in the Queen’s bath','Restore all health.',()=>{
        c.heal(c.maxHp); c.log('In the water the weight of your own body comes back to you slowly, one finger at a time.')
      },1,'The Queen’s gift')
      if(!f.petition)a('petition','Hear the bathers’ petition','About the water supply on the far side of the Reversal.',()=>{
        f.petition=true
        c.log('A delegation of small people the exact colour of the bath tiles would like to know why the water is running out of their world into yours. They came along the pipe to ask. Your world has, they admit, the better soap.')
      },0,'The Queen’s gift')
      else if(!f.pipes)a('pipework','Run a pipe back to the other side','Return their share of the water. Permanent supply of local salt.',()=>{
        f.pipes=true;c.give('salt',5)
        c.log('As the water pours through you see little gardens leaping into life through the windows between the tiles. There is a little window in the gardeners’ wall through which you can see yourself looking in.')
        c.mark('spring','Gave the bathwater a way home')
      },2,'The Queen’s gift','',f.waterway?{}:{iron:1})
      else a('scrape','Collect salt from the pipes','Take two measures of salt.',()=>{
        c.give('salt',2);c.log('The minute gardeners are upstream today. In the water trails of clean white salt follow their boats.')
      },1,'The Queen’s gift')
    }
  }
  if(!settled(f,4)||f.waterway||!c.has('hsStone'))return
  if(!f.trail)a('trail','Sound the birth stone','Open a way through town for the long migration. Trace a route of three streets.',()=>{
    f.trail=true;f.path=[]
    c.log('One knock on the stone brings a knock in reply. Each of the three notches on it has filled with a different substance. A little loose grain, a drop of water and a line of dust from a road.')
  },0,'Migration')
  else {
    const k='FWR'[f.path.length]
    for(let i=0;i<4;i++)if(!f.path.includes(i)) {
      const blocked=f.path.length>0&&Math.abs(f.path.at(-1)-i)===2
      a('path'+i,'Mark '+banks[i]+' Street','Follow '+names[k]+'. '+text(publicGoods(f)[i]),()=>{
        f.path.push(i)
        c.log(['The grain blows out of the stone straight into the open mouths of the children.','The water runs out in a long thin line, uphill. It pools at the foot of a door leading into the rock.','You rub the road dust into the seam of the door. It swings back to reveal a procession of tall black animals crossing the plain. Each of them is carrying something on its head. A lamp, a boat, a tower. Entire cities, on their way to summer.'][f.path.length-1])
        if(f.path.length===3) {
          f.trail=false;f.waterway=true
          c.mark('summer','Let the cities go to summer')
          c.give('gem',2)
          c.log('As they pass, a few bright stones fall at your feet. The door closes on an empty plain. When you turn, the light falling across the town comes from quite a different sun.')
        }
      },0,'Migration',blocked?'Cannot cross the square':!publicGoods(f)[i].includes(k)?'Need '+names[k]+' here':'')
    }
    if(f.path.length)a('restart','Clear the trail','Try a different starting point.',()=>{
      f.path=[]; c.log('A shower of rain washes the dust away.')
    },0,'Migration')
  }
}

export function townActions(c,a) {
  const f=c.f,q=f.street
  if(f.flyTown&&c.items.fossilKite&&q<0&&!f.locals)a('sailTown','Sail to Spillway Farm','Take the town ferry to the Running Wall.',()=>{
    c.move('fossilFarm');c.log('The kitchen gardens dip beneath a bank of cloud. You catch the down line as it sweeps by.')
  },1,'Travel')
  const back=()=>{f.street=-1;f.locals=false}
  a('leave','Descend to the Cutting','Return to the dig.',()=>{
    back(); c.move(cut);c.log('Halfway down you meet Tan going up. He shifts a stack of drawings to let you past.')
  },0,'Travel')
  if(q>=0||f.locals)a('square','Back to the square','Manage streets and new households.',()=>{
    back(); c.log('Below the coloured glass of the sky it is impossible to tell the time.')
  },0,'Travel')
  if(q>=0) {
    moor(c,q,a)
    for(let d=0;d<5;d++)if(built(f,d,q)&&f.roots[q]!==d){
      a('raise'+d,'Raise '+root(d,q),text(goods(f,d,q))+'. Replaces the main building.',()=>{
        f.path=[]
        if(f.annex&&f.annex[1]===q&&f.annex[0]===d)f.annex=[f.roots[q],q]
        f.roots[q]=d
        c.log(district[d][q])
      },1,'Foundations')
      if(openAnnex(f)&&!(f.annex&&f.annex[1]===q&&f.annex[0]===d))a('annex'+d,'Share '+root(d,q),text(goods(f,d,q))+'. Moves the shared building here.',()=>{
        f.path=[]
        f.annex=[d,q];c.log('The landings rise by half a step. There is a new front door between floors. '+district[d][q])
      },1,'Shared rights')
    }
    if(f.roots[q]>=0&&!f.rubbing.includes(f.roots[q]+':'+q))a('rubbing','Take an impression of the street','Preserve this form of the city in your field book. Find five on different layers to draw a vertical map.',()=>{
      f.rubbing.push(f.roots[q]+':'+q)
      const n=new Set(f.rubbing.map(v=>v[0])).size
      c.log('A sheet of paper held to the wall takes the shape of the whole street. '+n+' of 5 layers copied.')
      if(n===5&&!f.map) {
        f.map=true;c.give('hsMap');c.mark('map','Drew a map with five horizons')
        c.log('When you fold the streets up they form a complete and very shallow stair. You can now enter the Cutting from any of the five households’ destinations.')
      }
    },1,'Field book')
    return
  }
  if(f.locals){
    civic(c,a)
    for(let i=0;i<5;i++)if(settled(f,i)){
      const p=people[i]
      a('work'+i,p.job,p.name+' · earn '+p.n+' '+c.item(p.give).name.toLowerCase()+'.',()=>{
        c.give(p.give,p.n);c.log(p.work)
      },2,'Work')
      a('trip'+i,'Out to '+c.place(p.to).name,p.name+' know the road.',()=>{
        back();c.move(p.to); c.log('You take the stair in two strides. There is a different smell to the air where it touches down.')
      },1,'Family roads')
    }
    if(f.first)a('migration',f.first==='home'?'Walk the road back to grass':'Walk the road out to summer','Follow the choice you made for the calf.',()=>{
      back();c.move(f.first==='home'?'green':'sun');c.log('For a few moments the shade of the great mother passes over your head.')
    },1,'Family roads')
    return
  }
  for(let i=0;i<4;i++)a('street'+i,'Visit '+banks[i]+' Street',layers.flatMap((_,d)=>built(f,d,i)&&f.roots[i]!==d?[describe(f,d,i)]:[]).join('. ')||'No other foundations here yet.',()=>{
    f.street=i;c.log(banks[i]+' Street. '+(f.roots[i]<0?'Unbuilt.':district[f.roots[i]][i]))
  },0,'Streets')
  for(let i=0;i<5;i++)if(f.finished&bit(i)&&!settled(f,i)){
    const p=people[i]
    a('invite'+i,'Welcome '+p.name.toLowerCase(),'Opens work and a road to '+c.place(p.to).name+'.',()=>{
      f.settled|=bit(i);c.log(p.arrive)
      if(f.settled===31)c.mark('guests','Reunited the five households')
    },1,'Households',suits(f,p)?'':'Need '+need(p))
  }
  if(f.settled)a('locals','Visit the households','Local jobs and family roads.',()=>{
    f.locals=true;c.log('At this hour all the doors are open.')
  },0,'Households')
  if(!f.charter)a('charter','Sign the town charter','The town will stand even if you change the streets.',()=>{
    f.charter=true;c.mark('charter','Built a town on the unbuilt side')
    c.log('The oldest inhabitant puts a wet foot on the charter. The youngest puts a thumb. Somewhere below the street you hear a long sigh as the first weight settles on the foundations. The town will stay.')
    c.give('coin',18)
  },1,'Charter',charter(f))
  if(f.charter&&f.report&&f.settled===31&&!f.last)a('last','Open the last unclaimed parcel','Have a final word with Tan. You can keep visiting the city afterwards.',()=>{
    f.last=true
    c.log('Vea comes to your door with a little parcel, the last of the consignment. The paper is black with age. There is a surprising amount of string.\n\nInside is a model of the Cutting as it was when you came, the four trenches pegged out, a little man leaning on a spade. You are there as well. In the moment before either of you spoke.')
    c.log(f.boy?'A boy leans over your shoulder. “I’d forgotten that coat,” he says. He turns and puts a hand up against the other Tan’s wooden hand, finger for finger. “Shall we give the minute back?”\n\nThey put the model in the ground together.':'Tan sits down and looks at it for a very long time. At last he asks you for a trowel. “I want someone else to find this,” he says. “I want them to have to work it out.”')
    c.log('Over it you lay five thin layers. A little black earth, a bed of shells, red clay, the mud out of a harbour. At the last you scrape some soot off the underside of a bucket. The morning train is whistling in the distance.')
    c.mark('last','Made a sixth layer')
    c.give('hsMinute')
  },1,'The lost minute')
}
export function mapTravel(c,add) {
  if(c.has('hsMap')&&people.some(p=>p.to===c.at))add('fold','Climb the folded map',{group:'The Cutting',hours:0},()=>{
    c.move(cut); c.log('One crease after another takes your weight. You emerge behind the spoil bags.')
  })
}
