import {ward,number,weather,grades,reedSource} from './model.mjs'

const streets=[
  {
    text:'Ib saws the lip off a broken jug to make a drinking cup. “The last fever took the glassblower. Come look at his children.” A procession of young geese comes round the corner, each trying to be precisely in the middle of it.',
    win:'Serve Cradle with a porter or the reserve.',ok:r=>r.good&&r.port,
    good:'Ib takes the yoke off the first porter and gently lowers him to a chair. She has been expecting him for six weeks.',
    bad:'At Cradle even the geese queue at the door.',
    works:[
      ['shelf','Install the glass shelves','Enlarge reserve capacity to four.','Twenty medicine bottles make a respectable cistern. Ib boils them in a great black kettle and puts them away according to shade of green.'],
      ['relief','Start the fever round','No ward builds arrears while the round runs. Clear existing arrears.','Ib hangs her coat on the last empty peg and counts the geese. “Look after the children, please.” She is out in the rain before anyone can say yes.']
    ]
  },
  {
    text:'Look up from the row of taps and you can see old handholds cut in the rafters. Tace learned to climb there in the long vacancy. A carrier’s first burden was always another child.',
    win:'Serve Folds through a branch from another ward, with water through its tap.',ok:(r,l)=>r.good&&r.raw&&typeof l.src==='number',
    good:'At Folds the sound of water in the branch interrupts the rent auction. The crowd picks up the chant again, a full penny lower.',
    bad:'Wet sheets divide the rooms at Folds. They leave them hanging for another night.',
    works:[
      ['yoke','Build tandem yokes','Each crew carries three clear measures.','A wicker frame that puts the load where a grown child would sit. The carriers try it out on Tace. When they turn a corner she puts her arms out like a mast.'],
      ['catch','Hang snow cloths','Snow yields two more measures every bell, even when gritty.','The old partitions go up between the roofs. The little ones have the rare pleasure of seeing the backs of their neighbours’ heads at supper.']
    ]
  },
  {
    text:'A man in a fine linen suit is sitting on the floor fixing a toy cow. “Loans? Ask my partner.” He blows through the cow. It bleats twice. “He thinks we can do it.”',
    win:'Serve Kilns and pass four measures through its line in total, including branches.',ok:r=>r.good&&r.passing>=4&&!r.fault,
    good:'At Kilns the row of vessels is full all the way down to the little saucer for the dog.',
    bad:'The unfired cups split down the handle. A new box of seconds for the market.',
    works:[
      ['bank','Borrow against the kilns','Three extra bonds while the loan is active.','The cow has got into banking. It leaves a small hoofprint in a pool of sealing wax.'],
      ['joint','Cast socket joints','All elm pipes gain 1 capacity and 2 proof.','They teach the apprentices to roll clay into rings on their bare knees. The town goes for weeks with matching red stripes.']
    ]
  },
  {
    text:'There is a notebook on a nail here. Each year the drovers record the first white mare of the season. Twelve pictures in the last column show a black mare getting steadily whiter.',
    win:'Serve Steps at pressure 3 or higher through its tap.',ok:r=>r.good&&r.p>=3&&r.raw,
    good:'The Steps run brown for a minute. The mare takes the last of her winter coat off against a post.',
    bad:'A drover at Steps hoists a foal to lick at an empty trough.',
    works:[
      ['gutter','Cut a catch gutter','Bursts also wash Steps, measure for measure. The lake still rises.','All through the cutting of the gutter the drovers save the chips in their pockets. A little dry rock is valuable when you live on a raft.'],
      ['weir','Set a horse wheel','Change lake level at the Wet Stair with a horse and an hour.','The mare is put into a harness of white and black. Round she goes. On her second circuit she remembers where the carrots are.']
    ]
  },
  {
    text:'The masters are paid each time a hook goes up. Coming down is anyone’s guess. A basket of cherries appears over the parapet, goes light for a breath and scatters.',
    win:'Serve Jacks at pressure 3 or more through its tap.',ok:r=>r.good&&r.p>=3&&r.raw,
    good:'For the first time since the old main fell all seven hooks at Jacks come home to their nests.',
    bad:'A load of furniture hangs between floors at Jacks. Someone has climbed out and is sitting on it.',
    works:[
      ['tread','Rig a foot treadle','Jacks can use hand water alone and no longer requires pressure 2.','The stair of the crane runs down under your feet at the speed of a man walking. An easy climb, provided nobody slips.'],
      ['drum','Couple the drums','Each tap measure at a fully supplied Jacks adds a shaft turn.','The engineer takes out his earplugs and gives them to you. It is a compliment.']
    ]
  },
  {
    text:'The cook is drawing the year’s boundary on the inside of the pot with an awl. You can count six rings above the skin of the broth. She has cooked for everyone who lives here and all the sailors who never came back.',
    win:'Serve Broth through a line with a sand bed anywhere on its path.',ok:(r,l,p)=>r.good&&r.raw&&r.path.some(j=>p.lines[j].kit==='bed'),
    good:'The cook pours clear water into the great pot. A ring of fat floats free and breaks into a hundred small islands.',
    bad:'The cook crosses a name off the board every time she ladles out a bowl. At the end there are names left.',
    works:[
      ['steam','Draw off the steam','Learn the sun still fitting permanently. While steaming, stills carry six instead of four.','The cook holds up a white apron. The steam makes a perfect drawing of the lid on the cloth, down to the brush strokes in the enamel.'],
      ['skim','Skim the Beck','Beck always runs clear.','The kitchen takes the grit. The washed sand shines in an hourglass by the stove.']
    ]
  }
]
export function streetScene(c){
  const f=c.f
  if(!f.signed)return 'Tace has taken her baskets up to the Water Table. There’s work there for a steady hand.'
  if(f.street>=0){
    const i=f.street,s=streets[i]
    return s.text+'\n\n'+(f.proved[i]?'The ward has seen your work. One project here at a time. Switch freely.':'To win the ward’s support: '+s.win)+' '+(f.project[i]?'Working: '+s.works.find(a=>a[0]===f.project[i])[1]+'.':'')
  }
  return 'The taps are open for business. '+f.proved.slice(0,number(f)).filter(Boolean).length+'/'+number(f)+' wards will back your projects. '+(f.school?'Fern has a crew of her own.':'A second crew needs a waxed basket and a paying route.')+'\n\n'+(f.open?'Full town bells '+f.clear+' · seasons served '+f.seasons.filter(Boolean).length+'/6 · shaft turns banked '+f.turns+'/12.':'Supply all four wards twice to bring the high streets back into the town.')+(f.burst?'\n\nA strip of yellow wallpaper from the burst is drying on the railing. The little black dots are eels.':'')
}
export function street(c,add){
  const f=c.f,i=f.street
  if(!f.signed)return
  if(i>=0){
    add('row','Return to Basket Row',{hours:0},()=>{f.street=-1;c.log('On the landing the children are playing at a burst.')})
    if(f.proved[i])for(const [k,label,hint,text] of streets[i].works)if(f.project[i]!==k)add(k,label,{hint,group:'Public works'},()=>{
      f.project[i]=k
      if(k==='steam')f.still=true
      if(k==='relief')f.dry.fill(0)
      if(i===0&&k!=='shelf')f.reserve=Math.min(f.reserve,2)
      c.log(text)
      if(f.project.filter(Boolean).length===6&&!f.union){
        f.union=true;c.mark('union','Kept a public work in every street');c.give('aqueductYoke')
        c.log('They give you the oldest yoke in town. On the inside are two deep hollows where it has got to know a succession of shoulders.')
      }
    })
    return
  }
  for(let j=0;j<number(f);j++)add('visit'+j,ward[j].name+(f.proved[j]?' · works open':''),{hours:0,group:'The taps',hint:f.proved[j]?streets[j].works.map(a=>a[1]).join(' or '):streets[j].win},()=>{
    f.street=j;c.log('You go down the row to '+ward[j].name+'.')
  })
  const g='Carriers’ hall'
  const lots=c.state.flags.fen?.slip?.lots
  if(c.done('fen:airmail')&&lots){
    lots.forEach((b,j)=>{
      if(!b)return
      const t=reedSource(b.code)
      add('root'+j,'Root a cutting of '+b.name,{group:'Living main',hours:2,
        hint:'Reed · H'+t.h+' · '+t.left+' measures · '+grades[t.q]+'. Replaces the living source. O adds 2 head, K adds 1. G adds 2 supply, B or W adds 1. W or L cleans one grade.',
        disabled:f.reed?.code===b.code?'Already rooted.':''},()=>{
        f.reed={name:b.name,code:b.code}
        c.log('A crack opens in the wall. The little house takes hold. By evening there is a green branch thick enough to drill. Find Reed among the sources on the Water Table.')
      })
    })
  }
  if(!f.school){
    const run=()=>{
      // Nell can come home before Fern trains. Keep her assignments on
      // every drawing when the roster expands from Tace/Nell to Tace/Fern/Nell.
      if(f.end==='home')for(const p of [f.plan,f.register,...f.book.map(b=>b?.p)]){
        if(p?.crew){p.crew[2]=p.crew[1];p.crew[1]=-1}
      }
      f.school=true;c.xp('heart',2)
      c.log('Tace walks the newcomer to the top of the steps. “When they ask your rate, Fern, have your hand like so.” Her palm is level, like a cup full to the brim. Fern has a crew of her own.')
    }
    add('school','Bind a second set of baskets',{group:g,hours:3,disabled:f.wins<2?'Serve all four wards twice, or bring candle rush wax.':'',hint:'Train Fern to lead a second crew.'},run)
    if(c.state.bag.fenWax)add('wax','Line Fern’s baskets with rush wax',{group:g,cost:{fenWax:1},hint:'Start a second porter crew immediately.'},run)
  }
  if(!f.iris)add('iris','Build an iris valve',{group:g,disabled:f.burst||c.state.bag.oxRule||c.rank('craft')>=4?'':'Study a burst, bring Kitto’s folding rule or reach craft 4.',hint:'A one-bond fitting trims pressure to the proof of any pipe.'},()=>{
    f.iris=true;c.log('A ring of little brass lids overlaps inside the collar. The harder you blow, the narrower it gets. When you stop, a single lid keeps rattling for a very long time.')
  })
  if(!f.underwrite&&f.open)add('bonds','Float a neighbourhood loan',{group:g,disabled:f.proved.filter(Boolean).length>=4||f.turns>=4?'':'Win four wards or bank four shaft turns.',hint:'Two extra building bonds. Keep the turns.'},()=>{
    f.underwrite=true;c.log('Each family puts a chipped cup on the table in guarantee. At the end of the day there are enough for an arch.')
  })
  if(f.open&&f.turns>=2)add('work','Drive the wire bench',{group:g,hint:'Spend two shaft turns for one iron.'},()=>{
    f.turns-=2;c.give('iron');c.log('A coil of iron comes off the bench hot enough to raise steam from the floor.')
  })
  if(f.open&&f.turns>=5&&!f.shell)add('shell','Spin a shell vault',{group:g,hint:'Spend five turns. Unlock a pipe that loses no head.'},()=>{
    f.turns-=5;f.shell=true;c.log('The masons throw a layer of milk-white cement inside a spinning drum of wicker. What comes off the axle is as hard and as light as bone.')
  })
  if(f.open&&f.seasons.every(Boolean)&&!f.badge)add('keys','Return the brass keys',{group:g,hint:'Collect public wages and a permanent key of your own. Keep playing.'},()=>{
    f.badge=true;c.mark('keeper','Served the whole town in six weathers');c.give('coin',18);c.give('aqueductKey')
    c.log('The children have learned the tune. When you come down the steps they are singing the opening notes of each of the six bells in order, one group catching the next. Tace takes back the keys and gives you a seventh, a working copy of her own. “If you hear any trouble in the night, just go right in.”')
  })
}
export function settle(c,d){
  const f=c.f,a=[],full=d.served===number(f),w=weather(f)
  f.runs++
  f.lake=d.lake;f.reserve=d.reserve;f.plan.barrel=-1;f.turns=Math.min(12,f.turns+d.turns)
  for(let i=0;i<d.w.length;i++){
    const r=d.w[i],s=streets[i]
    if(!r.good){
      const was=f.dry[i]
      if(f.project[0]!=='relief')f.dry[i]=Math.min(2,was+1)
      a.push(s.bad+(was<2&&f.dry[i]===2?' Arrears add one at '+ward[i].name+' until served.':''))
    }else{
      if(f.dry[i]===2)a.push(ward[i].name+' clears its arrears.')
      f.dry[i]=0
      if(!f.proved[i]&&s.ok(r,f.plan.lines[i],f.plan)){
        f.proved[i]=true;a.push(s.good+' '+ward[i].name+' will back a project on Basket Row.')
      }
    }
  }
  if(d.spill&&!f.burst){
    f.burst=true;c.mark('burst','Sent a jet through the sky')
    a.push('A collar parts with a flat report. Water jets out through a window. Half a street away a strip of yellow wallpaper falls out of a clear sky, trailing a long black line of eels. Tace catches it. “There’s a room up there.” Study an iris valve on Basket Row.')
  }
  if(d.turns)a.push('The public shaft makes '+d.turns+' turns. Banked '+f.turns+'/12.')
  if(full){
    if(!f.open||!f.seasons[f.bell%6]){c.xp('craft',2);c.give('coin',3);a.push('The carriers pay you three coins.')}
    if(f.open){
      f.clear++;f.seasons[f.bell%6]=true
      if(f.clear===1){c.mark('six','Brought water to the high streets');a.push('From here you can see the length of the town. Every tap has a wet stone under it.')}
      if(f.seasons.every(Boolean)&&!f.badge)a.push('All six weathers. Bring the keys to Basket Row.')
    }else f.wins++
  }
  f.bell++
  if(!f.open&&f.wins===2){
    f.open=true;f.bell=0;f.lake=Math.max(1,f.lake)
    c.mark('lake','Found a sea in the common air')
    a.push('Tace unlocks a door about an inch from the edge of the cliff. Two more wards have bought into the scheme, and a brine main called Pickle. Twenty-two bonds for the six streets. Fern can take a crew on Basket Row.\n\nThrough every window at once you see an oil lamp go by. A family sitting at supper. Then a whole house sails on out into a square mile of common air, on a sea without a shore. Something soft beats at the glass. “Come to the Wet Stair,” says Tace.')
  }
  c.log(w.name+' · '+d.served+'/'+d.w.length+' wards served. '+(a.join('\n\n')||'The taps start and stop in turn. Someone whistles back at the last.'))
}
