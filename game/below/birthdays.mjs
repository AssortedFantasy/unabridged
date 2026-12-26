// Six visits, ten local years apart. The same six crown sectors used by
// below/crown carry the neighbourhoods; no local year passes on a normal
// dive. The first life is canonical. Later readings are counterfactuals.
const districts=['Pearl Orchard','Ink Steps','The Viaduct','Shuttle Cut','White Mountain','Feltdown']
const ages=[
  'Kit is ten. There is a place for a school on the rates map, just above the goat. To pay for it, Kit proposes to hire you as a giant. You show her how small you are down here. She puts a line through “giant”.',
  'Kit is twenty. The children in the morning class are almost as tall as she is. On Sundays she lets down the hem of her coat to get another inch on them.',
  'Kit is thirty. She meets you in her shirtsleeves with a baby strapped to her front. “How long since you last saw me?” You tell her. “Don’t,” she says after a moment, “don’t tell me that again.”',
  'Kit is forty. The baby has your name and a brown front tooth. He has been told you live in a country where people can walk for a whole day without seeing their front door again.',
  'Kit is fifty. Her son has gone to sea on a rain barrel. She lends you his boots for the walk. “His father says the same thing every time he writes. The boy’s gone up in the world.”',
  'Kit is sixty. She has moved the classes downstairs. Once a week she gets the older students to carry her up the hill on the school door so she can check the rain gauge.'
]
// A choice carries a school effect (savings, seats, pages), a durable
// memory tag and its echo years later. Each event can be visited only once.
const tales=[
  ['The windfalls','A girl has rigged a hammock under a tree and put a baby in it. At breakfast the windfalls wake the baby. The baby wakes all the farmhands. A useful arrangement, says the farmer.',
    ['Lease him a school bell',[2,0,0],'bell','The farmer brings two bags of coppers and a small red apple for the girl.','The bell rings before breakfast. A dozen people turn over in their sleep.'],
    ['Take the babies in',[0,2,0],'babies','You hang hammocks over the desks. The whole school learns to turn pages very quietly.','A row of boys taller than Kit still sleep with their cheeks pressed against their books.']],
  ['A fruiting winter','In the middle of each white fruit it is winter. A child has cut one in half and got frostbite. The doctor wants to come and give a talk.',
    ['Draw the section',[0,0,2],'frost','The doctor uses a cut apple for a hand and five icicles for fingers. Everybody gets the picture.','The drawing of the hand has turned up on the labels of the fruit jars.'],
    ['Sell ice to the dairies',[2,0,0],'cream','The milk comes home still sweet. Your fee includes a little pot of cream.','Kit saves you the skin off the cream.']],
  ['Feet in the margin','The children run barefoot through a split ink berry and across six sheets hung out to dry. A washerwoman comes to you with the prints and a bill.',
    ['Print a walking primer',[0,0,2],'steps','The washerwoman knows the prints by name. She writes each name under its feet.','The walking primer gets a fresh page every time a child learns to walk.'],
    ['Make the laundry a classroom',[0,2,0],'wash','On fine mornings you can get almost the whole class into a single tub.','A steam whistle sounds in the middle distance. The school wash is ready.']],
  ['The bottom stair','On the blackest step a man is copying out his daughter’s name in the dark. He would like to be able to sign the book at her wedding.',
    ['Stay to guide his hand',[0,1,1],'name','He gets the downstroke of the last letter just right. He writes it again inside his hat.','In the wedding book the name is written large enough to cover two pages.'],
    ['Open a writing desk for hire',[2,0,0],'desk','By midnight you have written a will, three bills of sale and a very frank account of a neighbour’s hens.','An envelope of stamps arrives from the clerk of the night desk.']],
  ['Noon train','A needle crab has stitched the viaduct to the side of a cloud. When the train comes through, half the lower school runs out to follow it.',
    ['Sell platform tickets',[2,0,0],'ticket','The first customer just wants to feel the wind flatten his hair.','The ticket punch still cuts the little shape of a cloud.'],
    ['Put desks in the last coach',[0,2,0],'coach','The fastest school in the country pulls out of the station at eight. The last boy on the platform sprints after it, waving a piece of chalk.','The last coach writes its own timetable on the board.']],
  ['The unpickers','Under the bridge, small children are making money unpicking the white threads. They are working slowly. The crash, when it comes, will be spectacular.',
    ['Pay them to repair it',[-1,2,1],'gang','They go to school in the mornings and work underneath it in the afternoons.','White thread shows at every seam of the schoolhouse.'],
    ['Publish their warning',[0,0,2],'bridge','The stationmaster borrows the woodcut. No train runs over the loose arch again.','The loose arch is a fine public garden now.']],
  ['Cut price','Ferrymen have a discount for twins. The children go about in pairs, swapping hats and correcting the shape of one another’s ears.',
    ['Commission a school ferry',[-1,3,0],'ferry','A red boat with an empty lunch basket for a cabin. The first passenger is a child with two entirely different ears.','Two long whistles from the Cut. The boat has saved you a place.'],
    ['Make a book of likenesses',[0,1,1],'twins','You print them in pairs. The most alike have never met before.','The children’s portraits have all grown moustaches in the margin.']],
  ['Night ferry','The ferryman’s widow has been running the boat in her husband’s coat. On the books he is still alive. She is still waiting for his pension.',
    ['List the women who work the Cut',[0,0,2],'widow','You put her name on the prow in large letters. Her passengers read it out when she comes in.','The women of the Cut send a proper brass nameplate for the school.'],
    ['Buy shares in her boat',[1,1,0],'stock','Every pupil gets a share. Every shareholder gets a seat.','The dividend comes in a little wooden boat.']],
  ['A very white hill','The bright face of the new tooth has been washed bare by a storm. It is the largest piece of chalk in the world.',
    ['Sell the loose chips',[2,0,0],'chips','For a week the children have white feet. They leave a map of all their shortcuts on the road.','The chalk money still goes in a tin under a flagstone.'],
    ['Write a letter to Paley',[0,0,2],'letter','You cut the letters a yard deep. Up at the pen the old keeper bends down to read.','An enormous reply in Paley’s hand shades the playground.']],
  ['Hammer practice','Six hammer stags are beating the same note over and over again. You can feel it in the fillings in your teeth. A little boy with no hearing has come up here to dance.',
    ['Build a sounding floor',[-1,2,1],'floor','You lay the boards on hollow gourds. He puts a foot down and laughs.','Every Friday the school trembles to a long, slow dance.'],
    ['Sell the rhythm to the mill',[2,0,0],'mill','One of the mill hands learns the beat and teaches it to the pistons.','Flour from the mill arrives in time for breakfast.']],
  ['Soft money','The felt stags shed their antlers in the hot part of the day. Under each one there is a small place where nothing at all can be heard.',
    ['Rent out the silence',[2,0,0],'quiet','At a penny a head, the weary queue right round the field.','A man wakes up in Feltdown with a contented grunt.'],
    ['Open a reading room',[0,1,1],'room','You bury the antlers in the ceiling. Somebody starts a poem, very quietly, in the back row.','The reading room has a waiting list.']],
  ['Black snow','Snow is falling upwards. On the back of one flake a woman is writing a letter to a child lost at sea. She has done it every winter for eleven years.',
    ['Set up a post office',[1,1,0],'snow','The widow shows the children how to get a flake to take the ink. Nobody asks for the postage in advance.','A thousand written flakes go off at once like a flock of black birds.'],
    ['Keep a copy of every letter',[0,0,2],'archive','By dawn a whole family has grown up on the page. Their baby teeth, their prayers, what they had for tea.','A sailor comes to the school to read a volume of the snow letters.']]
]
const sum=(s,t)=>s.map((n,i)=>n+t[i])
const labels=['savings','seats','pages']
const show=values=>values.map((n,i)=>n?(n>0?'+':'')+n+' '+labels[i]:'').filter(Boolean).join(', ')
function next(c,d){
  const {calf:m,birthday:b}=c.f
  const pos=(b.pos+d+6)%6,sun=(b.sun+1)%6
  const day=(pos+6-sun)%6<3,id=m.ring[pos],slot=2*id+Number(!day)
  return {pos,sun,slot,label:districts[id]+(day?' by day':' at night'),tale:tales[slot]}
}
const initial=(m,copy)=>({stats:[1,0,0],pos:m.ring.indexOf(4),sun:m.sun,copy,days:[],choice:null})
const old=b=>b.days.map(([i,j])=>tales[i][2+j])
const school=b=>b.stats[0]>=2&&b.stats[1]>=4
const printed=b=>b.stats[2]>=5
export function notice(c){
  const {calf:m,birthday:b}=c.f
  const title='Kit at '+(10+10*b.days.length)+' · '+b.stats.map((x,i)=>x+' '+labels[i]).join(' · ')+(b.copy?' · second reading':'')
  if(b.days.length===6)return [
    title,'Kit is seventy. You meet her at the school door. She has put on her good hat and is carrying a cardboard suitcase tied up with string.',
    [...new Set(old(b).map(a=>a[4]))].join(' '),
    '“There’s enough here to keep us busy for a lifetime,” she says. “It’s been a pleasure.”'
  ].join('\n\n')
  if(b.choice!==null){
    const n=next(c,b.choice)
    if(b.days.some(([i])=>i===n.slot))return [title,n.label+' · '+n.tale[0],'Kit has brought out the old lesson. This time the students take turns to teach it. They pass the hat.'].join('\n\n')
    return [title,n.label+' · '+n.tale[0],n.tale[1]].join('\n\n')
  }
  return [title,ages[b.days.length],old(b).at(-1)?.[4],
    'You’re at '+districts[m.ring[b.pos]]+'. Each birthday the light moves forward one bed. Choose a walk to see the choices before spending the visit.',
    'For a permanent school finish with 2 savings and 4 seats. For a book gather 5 pages. You can do both. Returning to the pen pauses the story.'].filter(Boolean).join('\n\n')
}
export function birthdayDoor(c,add){
  const f=c.f,m=f.calf
  if(!m.done.includes('post'))return
  add('mini',f.birthday?'Return to Kit':f.school?'Read another life':'Go down to Kit’s school',{hours:0,
    disabled:m.ring.includes(-1)?'Fill all six beds.':'',hint:f.school?'See other choices. The original life and rewards stand.':'Six birthdays a decade apart. Your first reading stands. You can rearrange the crown between visits.'},()=>{
    if(!f.birthday)f.birthday=initial(m,!!f.school)
    c.move('belowSchool');c.log('Paley turns the field glass round. You step through the little end.')
  })
}
export function birthdays(c,add){
  const f=c.f,b=f.birthday
  const leave=()=>c.move('belowPen')
  if(b.days.length===6){
    add('goodbye','See Kit off',{hours:0,hint:(school(b)?'A permanent school. ':'Classes on the road. ')+(printed(b)?'A book of her own.':'A packet of loose papers.')},()=>{
      if(!b.copy){
        f.school=b
        c.mark('life','Six birthdays with Kit')
        if(school(b)){
          c.mark('school','A school that owns its ground')
          c.log('You take the deed to the rates office. Over the little square above the goat the clerk writes IN PERPETUITY. You can now take the school’s specimens to any reef without an ark.')
        }else{
          c.mark('roving','The school on the road')
          c.log('They put two wheels on the school door and take it on the road. From now on the moon starts each voyage with two free turns in the form of snow.')
        }
        if(printed(b)){
          c.mark('pages','Printed Kit’s account of her world');c.give('belowLife')
          c.log('First edition. Six birthday accounts by Kit Pike. The last page is blank. “For the things you remember differently.”')
        }else{
          c.give('ink',2);c.give('coin',8)
          c.log('The publisher returns the loose pages with two bottles of ink and the advance of eight coin.')
        }
        c.xp('heart',3)
      }
      f.birthday=null
      leave()
      c.log('You bend down to look. A speck in a good hat is walking round the equator, and keeps on walking until it is lost to sight.')
    })
    return
  }
  if(b.choice!==null){
    const {tale,pos,sun,slot}=next(c,b.choice)
    const prior=b.days.find(([i])=>i===slot)
    if(prior)add('again','Let the students teach',{hint:'Gain one saving. Commit this birthday.'},()=>{
      b.pos=pos;b.sun=sun;b.days.push([...prior]);b.stats[0]++;b.choice=null
      c.log('The hat comes back with one saving and a little note from an admirer.')
    })
    else for(let i=0;i<2;i++){
      const [label,delta,,line]=tale[2+i]
      add('decide'+i,label,{hint:show(delta)+'. Commit this birthday.',disabled:b.stats[0]+delta[0]<0?'Spend one saving.':''},()=>{
        b.stats=sum(b.stats,delta);b.pos=pos;b.sun=sun;b.days.push([slot,i]);b.choice=null;c.log(line)
      })
    }
    add('rethink','Consider another walk',{hours:0},()=>{b.choice=null;c.log('You walk back to meet Kit.')})
    return
  }
  for(const d of [1,0,-1]){
    const n=next(c,d),used=b.days.some(([slot])=>n.slot===slot)
    const label=['Back','Stay','Forward'][d+1]+' · '+n.label
    add('walk'+(d+1),label,{hours:0,hint:used?'Repeat an old lesson. Gain one saving.':n.tale[0]+' · '+show(n.tale[2][1])+' or '+show(n.tale[3][1])},()=>{
      b.choice=d;c.log('You take the path to '+n.label+'.')
    })
  }
  add('up','Go back to the pen',{hours:0,hint:'Pause between birthdays. Your place on the ring stays fixed if you swap districts.'},()=>{
    leave();c.log('Paley turns the field glass over.')
  })
}
