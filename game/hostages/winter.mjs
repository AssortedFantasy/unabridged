import {gate as g,mark as m,caught as has,count,launch,flightActions,flightScene} from './flight.mjs'
const ledge='hostagesPins'

const goods={
  cup:'a cup of summer',teeth:'the key teeth',ice:'the ice lantern',
  horse:'the first wooden horse',song:'an unfinished song',fig:'a green fig',
  owl:'the owl',stair:'the stair',veil:'the bridal veil'
}
const keepsakes={
  arrival:['cup','teeth','ice'],
  garden:['horse','song','fig'],
  belfry:['owl','stair','veil']
}
const star=(pos,k,t)=>m(pos,k,goods[k],t)
const trip=(n)=>m('X'+n,'wire','avoid','')
export const winterCourses={
  arrival:{
    title:'A thousand mornings',
    task:'Bring back any two relics of the royal nursery.',
    gates:[
      g(0,0,'The sun comes up for the hundredth time since you left the sill.',[star('E3','cup','The summer in it is only two days old.')]),
      g(1,1,'The big windows slide by with the blind speed of the spokes of a wheel.',[m('S0','seam','trade sides','The pilots pass so close that their clothes change colour.'),trip(6)]),
      g(0,-1,'A little mouth in the ceiling is singing through a set of brass teeth.',[star('T3','teeth','The little mouth goes on humming.')]),
      g(-1,1,'A crack in the wall shows a glimpse of the next century.',[m('S0','jump','trade sides','A century slips behind you.'),trip(0)]),
      g(-1,-1,'There is a bed here, the size of a ploughed field, empty except for two small dents.',[star('D2','ice','The lamp throws a cold light on the dents. One has the exact shape of Eren’s wooden doll.')])
    ]
  },
  garden:{
    title:'The winter orchard',
    task:'Catch two keepsakes and trade sides on at least one marked pass.',
    gates:[
      g(0,1,'Branches rattle against the glass.',[star('B5','horse','A little wooden horse kicks Bay in the stomach. “You brute,” he says, delighted.')]),
      g(1,-1,'It rains for seven years in the space of a breath.',[m('S0','seam','trade sides','They split the rain like curtains.'),trip(2)]),
      g(1,0,'A gardener has hung something out of reach among the pears.',[star('E6','song','Only a verse. They both know how it goes on.')]),
      g(-1,-1,'The queen at eight sits in the orchard wearing both crowns. The weight bends her almost double.',[m('S0','jump','trade sides','She looks up and sees them exchange places. A hand starts to lift.')]),
      g(0,0,'She throws you the last fruit on the tree.',[star('T3','fig','The fig is full of fine white stones that might grow into little palaces.')])
    ]
  },
  belfry:{
    title:'The noon bell',
    task:'Catch two relics and meet on the last stroke to take the queen away.',
    gates:[
      g(1,0,'The bell is lined with white feathers. Something blunders out of the dark.',[star('T4','owl','Eren takes a handful of feathers in the face. The owl is stuffed.')]),
      g(1,1,'In the throat of the bell, a dizzy stair rises without support.',[star('B5','stair','Bay locks his fingers round the newel post. The whole stair comes with him.')]),
      g(-2,0,'A bride is standing just above you, getting younger with every turn.',[m('S0','seam','trade sides','As they pass she tosses the bouquet.'),trip(6)]),
      g(1,-1,'A train of silk a thousand years long.',[star('E3','veil','The silk streams behind, white as a waterfall in the dark.')]),
      g(0,-1,'The clock strikes eleven. The queen gives you her hands.',[m('D3','noon','Daughter Noon','The three of them hit the ledge together. For a long time there is only the sound of breathing.')])
    ]
  }
}
function awards(r){
  const gifts=count(r,keepsakes[r.k])
  const crossings=count(r,['seam','jump'])
  const hours=Math.max(0,gifts-2)+crossings+Number(!r.scars)
  return {gifts,crossings,hours}
}
export function winterCourse(c,k){
  const d=winterCourses[k],w=c.f.winter
  return {...d,job:d.task+' Trade sides means the higher pilot becomes the lower one, with no ties.',
    hint:r=>'Keep the finds and gain '+awards(r).hours+' spare hours. Each third relic, marked trade and clean flight earns one.',
    report:r=>'Relics '+awards(r).gifts+'/3 · Trades '+awards(r).crossings+' · Spare hours '+awards(r).hours+'. A wire costs the clean flight bonus.',
    block:r=>awards(r).gifts<2?'Need two relics.':k==='garden'&&!awards(r).crossings?'Need a marked trade.':k==='belfry'&&!has(r,'noon')?'Meet at 3 on the last stroke.':'',
    resolve(r){
      w[k]=r.hits;w.hours+=awards(r).hours
      c.xp('wild',1)
      if(k==='arrival')c.log('On the sill, surrounded by toys, a woman in a wedding dress. The left half of her face is old and the right half young. “I am the hour that passed between the departure of Eren and the arrival of Bay. My name is Daughter Noon. Please will you tell me whether the carriage has come?”')
      if(k==='garden')c.log('The children touch hands in the orchard. You see them on the day of the exchange, two strangers stopping at the same gate. Their governors went on ahead, leaving one hour quite unguarded.\n\n“I have spent nine hundred years,” says Noon, “waiting to see what you did with me.”'+(has(r,'song')?' Eren finishes the little song for her. It is about an extremely rude pig.':''))
      if(k==='belfry'){
        c.mark('noon','Stole an hour from the noon bell')
        c.log('Noon looks first at Eren and then at Bay. She turns in a very slow circle, drinking in the steady light. “Would you mind,” she asks, “if I spent my first hour quite by myself?”')
      }
    }
  }
}
const winterNote=w=>w.law?'Daughter Noon · '+({host:'a free house',court:'a new kingdom',orchard:'the open road'})[w.law]+'.':w.belfry?'Daughter Noon waits for you to wind the clock at the Two Pins.':w.arrival&&w.garden?'Fly to the noon bell at the Two Pins.':'Enter the winter palace at the Two Pins.'
export const winterLead=f=>f.winter?winterNote(f.winter):''
export function winterScene(c){
  const f=c.f,w=f.winter
  if(f.run)return flightScene(c,winterCourse(c,f.run.k))
  if(!w)return ''
  return winterNote(w)+' Spare hours '+w.hours+'. '+(w.root?'A porcelain root anchors the palace.':'An empty niche under the stair fits a grain of porcelain.')
}
function seed(c,root){
  const f=c.f
  if(!f.winter){
    f.winter={hours:0}
    c.log('The palace begins as a little hairline crack in the ledge. In half a minute it has a hundred windows. Snow falls inside them. Something terrible is happening to the clocks. Each time you blink it is morning again.\n\nEvery hour the hostages have spent away from home has been spent again here. A whole court comes to the window to see you. They are waiting for the two pilots.'+(f.final==='rift'?' For this one job they agree to come back.':''))
  }
  if(root){
    f.winter.root=true;f.winter.hours+=3
    c.mark('kernel','Planted a grain of porcelain on the flying ledge')
    c.log('The seed from the potters’ table has put down roots into the stone. The great dial slows. There is time enough to turn a wingbeat backwards, once each flight. You gain three spare hours.')
  }
}
function change(c,add){
  const f=c.f,w=f.winter,group='The saved hours'
  const grant=(id,title,fee,hint,fn)=>{
    add(id,title,{hours:1,group,hint:'Spend '+fee+' spare hours. '+hint,disabled:w.hours<fee?'Need '+fee+' spare hours.':''},()=>{
      w.hours-=fee;fn()
    })
  }
  if(!w.past)grant('past','Give the pilots their first meeting back',2,'Recover two trust each and two friendship. Reopen correspondence after a parting.',()=>{
    w.past=true;f.E+=2;f.B+=2;f.ties+=2
    if(f.final==='rift'){f.final='letters';c.give('hostagesCord')}
    c.log('You let them sit together again in the dusty road. For a moment there are four of them, the two already taller than you and the two with grazed knees. “I thought you were crying,” Bay says. “I was,” Eren tells him.')
  })
  if(f.children==='bound')grant('cancelWard','Steal the hour the heirs were signed away',3,'Send the heirs to a free village. Their lost time stays lost.',()=>{
    f.children='village';f.ties++
    c.mark('reprieve','Shortened a second generation’s captivity')
    c.log('You open the door of the exchange carriage. The jam has gone hard and brown on their boots. Nim asks whether his aunt is still alive. She is outside, taking the horses out of harness.')
  })
  if(f.mother!=='well')grant('lastWatch','Set the heart to palace time',3,f.mother==='debt'?'Discharge the prison rota.':'Release the watch and free Pava.',()=>{
    const rota=f.mother==='debt'
    f.mother='well';f.E++
    c.mark('pava','Gave the great swan back her heart')
    c.log(rota?'The prisoner on duty has fallen asleep on the pillow. A clock takes up the beat without waking him. Outside, Pava reads the roll right down to the last name and lights the stove with it.':'You lend the heart one of the thousand clocks. What takes time is getting through to the woman who has been holding the beat for so long that she no longer hears you call.')
  })
  if(f.union==='officer')grant('lastDance','Pay out the last year of Sol’s commission',2,'Reunite Bay and Sol.',()=>{
    f.union='home';f.B++
    c.mark('home','Made Sol and Bay a household')
    c.log('Sol is early. Bay is late. They both wait two hours at the appointed place, on different sides of a chestnut tree. When they find one another they sit down in the road and laugh.')
  })
}
export function winterActions(c,add){
  const f=c.f,w=f.winter
  if(f.run)return flightActions(c,add,winterCourse(c,f.run.k))
  const group='The winter palace'
  if(!w?.root&&c.state.bag.gaolCup)add('plant','Plant the porcelain kernel',{group,hint:'Anchor the winter palace. Gain three hours and undo a wingbeat each flight.'},()=>seed(c,true))
  if(!w){
    if(!c.state.bag.gaolCup)add('germ','Grow a palace from a pot of ink',{group,hours:3,cost:f.final==='school'?{}:{ink:1},hint:'Open a new flight. A school supplies ink. A porcelain kernel from Broken Cups can still take root here later.'},()=>seed(c,false))
    return
  }
  if(!w.belfry){
    for(const k of (w.arrival&&w.garden?['belfry']:['arrival','garden']))if(!w[k]){
      const d=winterCourses[k]
      add('winter'+k,'Fly · '+d.title,{group,hint:d.task+' Bonus hours for a third relic, each trade and no wires.'},()=>{
        launch(c,k);c.log('An entire season passes in the instant it takes them to undo a shutter.')
      })
    }
    return
  }
  change(c,add)
  if(!w.law){
    const option=(k,label,hint,log)=>add('queen'+k,label,{group,hint:'Permanent. '+hint},()=>{
      w.law=k;c.mark('winter','Gave the winter palace a future');c.log(log)
    })
    option('host','Leave the door on the latch','A free house. Once daily, rest here in one hour for full health.','Daughter Noon takes the key out of the lock and leaves it under the step. Her first guests are two children who refuse to give any names and order sausages with everything.')
    option('court','Crown the missing hour','A new kingdom. Once daily, spend a spare hour for a gem.','The coronation is over almost before it begins. You have to look very closely to see what she has done with her sceptre. It holds the door open.')
    option('orchard','Lay the clock face in the road','A passage to the Last Court.','A hundred and twenty thousand little wheels go running one after another down the mountain. When the last of them stops there is a bright road all the way to the king.')
  }else if(w.law==='orchard')add('winterRoad','Walk the clock face to the Last Court',{group},()=>{c.move('court');c.log('It takes you an hour and no time at all. The last tick finds you in the king’s colonnade.')})
  else if(w.date!==c.day){
    if(w.law==='host')add('winterRest','Sleep a winter in an hour',{group,hint:'Full healing once daily.'},()=>{w.date=c.day;c.heal(c.maxHp);c.log('In the morning there are tiny white hairs on your pillow.')})
    else add('winterGem','Condense an hour into amber',{group,disabled:!w.hours?'No spare hours.':'',hint:'Keep one gem. Spend a spare hour.'},()=>{w.date=c.day;w.hours--;c.give('gem');c.log('There is a tiny court in the amber. Nobody moves.')})
  }
}
export function winterRoad(c,add){
  if(c.at==='court'&&c.f.winter?.law==='orchard')add('winterBack','Take the clock road to the Two Pins',{},()=>{c.move(ledge);c.log('You come up through the floor of the palace with one foot wet from the orchard grass.')})
}

