// A boat is moored, at sea (absolute arrival hour), in prison, in the
// shrine, or free. Only the vote on the hour of arrival matters. Later
// rumours do not put somebody in prison a second time.
import {towns,ports,law,shortName,circles} from './tales.mjs'
import {learn,writeBelief,text as poemText} from './verse.mjs'
import {pledge} from './guarantee.mjs'
export function shelter(c,add,p){return pledge(c,add,p,letGo)}
const beach='songCleft'
const crews=[
  {
    ship:'Nine Oars',name:'Thumb',role:'the tally keeper',
    launch:'There are ten of them and only nine oars. Thumb points out that somebody will have to look where they’re going. She has brought a little cushion for the purpose.',
    ask:'Toll and Thumb sit side by side in exactly the same way. The great toes of their inside feet touch. “No, no,” says Toll, “I thought it was you. There’s just something about your chin.” Thumb shows her the little wooden cup under the skin where the old chin used to be. It takes some time to get them to talk about the crossing.',
    want:'“They took a new name for each one of us when we signed. I want them back. Old names will do. My wife will have to vouch for the chin.”',
    free:'Thumb steps up on the third stair, where everybody’s letters used to be read out. She goes through the list of the forty in her little dry voice. Toll has found an old piece of cord and tied their two wrists together with it.',
    later:'The women have got their names back. They have given several to quite undeserving goats.'
  },{
    ship:'Fair Ballast',name:'Mother Boat',role:'the foster mother',
    launch:'Mother Boat gets in last. Plait goes on holding the rope until the very end runs through her hand. Then she puts her wet palm flat on her cheek.',
    ask:'Mother Boat holds Plait on her knee. The girl is half a head taller than her mother even sitting down. “This is my outside girl,” she tells you. “The girl I had before is your age now. I suppose she thinks she’s the youngest. We’re going to have to sort that out.”',
    want:'“Ten of us have children under those roofs. Give us just one night there. I want them to see the way we look when we’re asleep.”',
    free:'They row in with the second best blankets over their heads. The first woman down on her knees is a girl advanced in pregnancy. She goes the length of the room like that and puts her face between her mother’s hands.',
    later:'On every lintel a new mark at the height of a full grown woman.'
  },{
    ship:'A Better Knife',name:'Spar',role:'the weigher of water',
    launch:'Spar makes each woman drink a little from her neighbour’s jar. A tenth mouthful comes to you. The water tastes of the clay it’s been kept in.',
    ask:'“One hundred and twenty jars. I checked the lashings.” Spar hefts one of the little earthen jars. “Forty of water. Forty of brine. Forty of mud. I only found out when we’d been out ten days. And you’ve met the man they paid to fill them.”',
    want:'“The keel’s all right. We can turn her over any day and sail her back into the yard. When we get there I’d like to hit a man. I’ll take the little jar with me.”',
    free:'Spar puts the jar down. A man in a wet shirt is working on the stern of a boat. His head goes down a little lower each time she calls his name. When he’s low enough she takes him by the ears and kisses him. “No, I’ve got a different man in mind,” she tells you.',
    later:'Spar makes a boy drink from every jar before she’ll agree to buy it. He fills the chamber pots with his wages.'
  },{
    ship:'The Officer’s Hand',name:'Grass Knife',role:'the captain',
    launch:'Grass Knife stands up to her waist in water until the last woman is aboard. At a word they pull together. She comes up over the stern without bending a knee.',
    ask:'Her hands have little curls of hair on the backs. In each of them a knot of blue thread has been worked into the skin. “To take out with the knife if I should ever have to sail over my colours.” One of the knots has been pried halfway out.',
    want:'“I ordered the fires lit when we found the spring. The signal was received. No boat came for us. Now I’ve had time enough to wonder which of those two things I should be angry about.”',
    free:'A service of blue sashes is assembled on the cliff. Grass Knife walks right through it and kneels down in the shelter at the foot of the old officer’s bed. They put their heads very close together. They’ve both got the same shape of ear.',
    later:'An officer is teaching the cliff boys the signal for a spring of good water. She makes them send it twice.'
  }
]
const statuses=['waiting','at sea','impounded','under vows','free']
const home='The forty wives'
const bond='Wages of the sea'
const make='Shore work'
const court='The water account'
const well='Water under water'
const returns='On the inner beach'
const clear = f=>f.boats.filter(b=>b.status===4).length
const verdict = (f,p)=>{
  if(f.safety[p]===3)return 4
  const v=law(f,p,3)
  if(v===0&&!f.inquest) return 2
  if(v===2) return 3
  return 4
}
const safe = (f,p)=>verdict(f,p)===4
const forecast = (f,p)=>shortName(3,law(f,p,3))+' · '+statuses[verdict(f,p)]+'.'
function letGo(c,p) {
  const f=c.f
  f.boats[p].status=4
  if(f.page==='bond'&&c.at===ports[p])f.page=''
  c.mark('home'+p,crews[p].ship+' came home')
  c.log(crews[p].free)
  c.xp('heart',2)
  if(clear(f)===4) {
    c.mark('return','Gave the forty wives the freedom of the Pith Sea')
    c.give('songCup')
    c.log('A quiet day. Wherever you go people are busy taking down pictures, putting clean cloths on tables, tying a narrow piece of blue to an oar. At midnight, in the middle of the water, the four boats draw together. Each of the forty puts her mouth to the same cup, and then they give it to you.\n\nYou can cross to the well from any port, and any of them will fill the cup for you.')
  }
}
export function arrive(c,to) {
  const f=c.f
  f.boats.forEach((b,p)=>{
    if(b.status!==1||b.due>to) return
    // The crew sings after the last runner on the quay, before the vote.
    // The women get one dedication even if the poet knows two.
    if(b.chorus){
      const {to}=b.chorus
      const audience=to===0&&f.sold[p]&&!f.refund?'A woman at the water’s edge has both palms over her ears. The moment she sees who’s singing she takes them down.':'The '+circles[to].toLowerCase()+' have come to the water’s edge.'
      c.log(audience+' You give the beat on the thwart. All ten women stand up to sing.\n\n'+poemText(b.chorus))
      writeBelief(c,p,3,3,[to])
    }
    b.status=verdict(f,p)
    c.log(crews[p].ship+' has reached '+towns[p]+'. '+forecast(f,p))
    if(b.status===4) letGo(c,p)
    if(b.status===2) c.log('They have covered the little windows of the customs house with sailcloth. A pair of women inside are working a thumbnail under the edge of a nail. Show a pardon or change the story here and get them out.')
    if(b.status===3) c.log('The shrine has taken in ten living stars. They’re not to come out in daylight. One has already been caught putting a bare foot through the door. Demolish their legend or bring the skin of a light fish.')
  })
}
function release(c,p,add) {
  const f=c.f,b=f.boats[p].status
  if(b===2||b===3) {
    const ok=safe(f,p)
    add('free','Demand freedom for '+crews[p].ship,{group:bond,hint:'The wives are free if they’re hosts, brides or disputed. An inquest also cancels desertion charges.',disabled:ok?'':'Change the local belief about the forty wives.'},()=>{
      c.log(b===2?'You bring a different account of the sailing. The man at the door opens it a crack to see how many people are standing behind you. Then he opens it all the way.':'“You put those women in there when you thought they were stars. Now go take them their shoes.”')
      letGo(c,p)
    })
    if(b===2) {
      add('pay','Pay bail for ten',{cost:{coin:10},group:bond,hint:'Keep the local story intact.'},()=>{
        c.log('One coin each. “I’ve had better offers,” mutters one of the women as she comes blinking into the sunlight.')
        letGo(c,p)
      })
      if(c.has('songSeal')) add('seal','Present the butter seal',{group:bond,cost:{songSeal:1}},()=>{
        c.log('“I can count to one,” you explain. “One crew.” The man walks off to find a knife. By the time he comes back the seal has melted in your hand.')
        letGo(c,p)
      })
    } else if(c.has('songLight')) add('fish','Dissect a living light',{group:bond,cost:{songLight:1},hint:'Demonstrate where the new stars came from.'},()=>{
      c.log('It is a very small hole in the side of a fish. The priest tries it first against his own eye. “I’ll be damned,” he says. He sounds quite relieved.')
      letGo(c,p)
    })
  }
}

function work(c,p,add) {
  const f=c.f, tide=law(f,p,1),tooth=law(f,p,2)
  if(tide===0) add('drink','Drink from the laundry stream',{group:make,hint:'Wash your hands and heal 6.',disabled:c.hp===c.maxHp?'Already at full health.':''},()=>{
    c.heal(6)
    c.log('Just where the water goes over the edge you put your hands together. The first mouthful tastes a little of soap. The second tastes of snow.')
  })
  if(tide===1) add('wood','Gather the boy’s toys',{group:make,hint:'One piece of driftwood.'},()=>{
    c.give('wood')
    c.log('A little red wheel turns as the water runs out under it. You break off the shaft and leave the wheel spinning.')
  })
  if(tide===2) add('salt','Pan the dregs',{group:make,hint:'One twist of salt.'},()=>{
    c.give('salt')
    c.log('While the earth is drinking you hold a fine net over its mouth. The salt is a dark pink.')
  })
  if(tooth===0) add('shape','Let the boat shape an oar',{group:make,cost:{wood:1},hint:'Sell the oar for 4 coin.'},()=>{
    c.give('coin',4)
    c.xp('craft')
    c.log('With a little care you can have a perfectly balanced blade by the time the teeth meet. Four coin from an old sailor who tests it on your backside.')
  })
  if(tooth===1) add('iron','Crack a nail between the teeth',{group:make,cost:{iron:1},hint:'Break one iron bar down to two ore and a pin for the press.'},()=>{
    c.give('ore',2)
    c.give('songPin')
    c.log('Out of one side of the mouth two lumps of raw iron. Out of the other a thin blue pin, just right for pricking a dotted line in a sheet of cloth.')
  })
  if(tooth===2) add('pearl','Pull a loose milk tooth',{group:make,cost:{bread:1},hint:'Feed a boat. Her tooth hardens to pearl.'},()=>{
    c.give('songPearl')
    c.log('One sharp tug while you distract her with a heel of crust. Slip the tooth into the cold sea. When it comes out it shines.')
  })
  if(c.has('songPearl')) add('price','Sell a little pearl',{group:make,cost:{songPearl:1},hint:'Pearls fetch 4 coin or serve for eyes at sea.'},()=>{
    c.give('coin',4)
    c.log('The jeweller wears a string of dark shells to show off the whiteness of his teeth. Your pearl goes straight into a gap in the upper row.')
  })
  if(c.has('songCup')&&c.hp<c.maxHp) add('cup','Pass the cup round',{group:make,hint:'Your friends restore your health.'},()=>{
    c.heal(c.maxHp)
    c.log('It comes back brimming with a sweet thick drink that runs down your throat like warm wax.')
  })
  if(p===3&&c.has('songQuill')) add('ink','Drain the quill',{group:make,hint:'Gather a horn of ink.'},()=>{
    c.give('ink')
    c.log('The feather has filled up with the night again. You blow down the length of it until a drop of day comes out.')
  })
}

function office(c,p,add) {
  const f=c.f
  if(f.boats[p].status<2&&law(f,p,3)===0&&!f.inquest&&!f.sold[p]){
    add('denounce','Name a missing wife to the office',{group:court,hint:'Seven coin. In four hours two circles in '+towns[(p+1)%4]+' will call the wives cowards. The hearths here will ignore your performances until you buy the names back after the inquest.'},()=>{
      const q=(p+1)%4
      f.sold[p]=true
      c.give('coin',7)
      f.rumours.push({p:q,k:3,v:0,rows:[0,2],due:c.hour+4})
      c.log('“No further questions.” The man puts a black tick against the name of '+crews[p].name+'. Your seven pieces arrive wrapped in a printed sheet which begins, in large type, FORTY HEELS. More copies are on their way to '+towns[q]+'.')
    })
  }
  if(p===0&&c.done('song:land')&&!f.inquest){
    const witness= c.has('songSnail')||f.friends[1]||f.boats[2].status===4
    add('inquest','Open Talar’s water account',{group:court,hours:2,hint:'Cancel all desertion warrants. Give proof from the comb, Little Copper or the crew from Peg. Two crews must be free.',
      disabled:clear(f)<2?'Free two crews first.':!witness?'Find a witness.':''},()=>{
      f.inquest=true
      c.mark('hearing','Broke the supply office on forty jars of mud')
      c.log('They open the water account at the foot of the steps. Forty good jars. Eighty paid for and spoiled. Talar’s seal at the bottom of the column.\n\n'+
        (c.has('songSnail')?'At one end of the wire a snail puts out two horns. At the other end a woman is counting out the jars she had to empty. She’s naming the things that grew in them.':f.friends[1]?'Little Copper opens his case of weights. As a special favour he has brought the seals of all three captains who offered to buy Talar’s spare water.':'Spar steps forward with a little empty jar. With the heel of her hand she strikes Talar just once, very hard, between the eyes.')+
        '\n\nTalar takes his sash off and starts rolling it up on his thigh. “If you’d been where I was, you’d know what a country will pay to have a spring of its own.”\n\nThe clerk crosses out every charge of desertion, down to the last woman on the last boat.')
      c.give('songBlock')
      c.log('The press is in your care. At the telling post you can put a tale in two circles with one horn of ink.')
      for(const [i,b] of f.boats.entries()) if(b.status===2) letGo(c,i)
    })
  }
  if(f.inquest&&p===0&&!f.refund&&f.sold.some(Boolean)){
    const n=f.sold.filter(Boolean).length
    add('refund','Buy the names back',{group:court,cost:{coin:n*7},hint:'Pay the families what the office gave you. The hearths will listen again at '+towns.filter((_,i)=>f.sold[i]).join(', ')+'.'},()=>{
      f.refund=true
      c.mark('refund','Bought the missing names back')
      c.log('Three quick cuts with a little knife, one cut the long way round. A name comes away on the surface of the page. The family will use the little slip to start the cooking fire. “Come and sit by it,” says the woman with the knife. “I never heard how that one ended.”')
    })
  }
}

function meeting(c,add){
  const f=c.f
  if(!f.council){
    add('council','Attend the council of buckets',{group:home,hint:'Find out why the boats are upside down.'},()=>{
      f.council=true
      c.log('The rule is that anyone coming to speak has to carry her share of the water. There are forty buckets and a little one with a handle on the side for the girl. When the buckets are full they sit down in a ring. You stand.\n\n“On the eleventh day we ran out of water. On the twelfth we came in here. On the fourteenth we saw the sails of the supply office standing off. What would you have told them?”\n\nToll has been thinking about that question for nine years. “I’d have said you found nothing. I’d have sunk the boats for good measure.”\n\n“Which we did.” The captain gets up. “But you wouldn’t have gone and told them we were dead. Or worse. We want to go and see our people. A few of us have little things to say.”')
      learn(c,3,3)
      c.log('“Make us a poem of that at a telling post,” says Thumb. “Bring it back and sail with us. We’ll sing it to the people you put first.”')
    })
    return
  }
  crews.forEach((s,i)=>{
    const b=f.boats[i]
    if(b.status!==0) return
    if(!b.talk) add('crew'+i,'Sit with '+s.name+', '+s.role,{group:returns,hours:0,hint:s.ship+' sails for '+towns[i]+'. '+forecast(f,i)},()=>{
      b.talk=true
      c.log(s.ask+'\n\n'+s.want)
    })
    else {
      const launch=()=>{
        b.status=1
        b.due=c.hour+6
        c.log(s.launch)
      }
      add('launch'+i,'Send '+s.ship+' to '+towns[i],{group:returns,hours:1,hint:'Arrives in six hours. If nothing changes · '+forecast(f,i)},()=>{
        launch()
        c.log('The vote in '+towns[i]+' will decide the crew’s fate in six hours.')
      })
      if(f.poem?.k!==3||f.poem.v!==3)return
      const row=f.poem.to
      const other=f.beliefs[i][3].filter((_,j)=>j!==row)
      const hazard=other[0]===other[1]&&!safe(f,i)
      add('escort'+i,'Sail with '+s.name+' to '+towns[i],{group:returns,hours:6,
        hint:'The crew turns the '+circles[row].toLowerCase()+' to Forty hosts just before the vote. '+(hazard?'The other two still agree. The crew risks detention.':'Safe if nothing else changes.')},()=>{
        launch()
        b.chorus={k:3,v:3,to:row,image:f.poem.image}
        c.move(ports[i])
        c.log('Halfway across you lose your voice. You sit there with your mouth open like a landed fish, listening to the words coming out just as you wrote them.')
      })
    }
  })
  if(!f.well){
    add('well','Let them lower you into the well',{group:well,hint:'Find out what makes the stories come true.'},()=>{
      f.well=true
      c.log('Halfway down the wall changes from stone to something like the inside of a cheek. Here and there a hard white seed embedded in the flesh. When you breathe a little too hard the whole column of air rises, taking you with it. You come out of the hole with a noise like somebody being very sick.\n\n“You don’t have to tell it anything twice,” Plait says. “Two people have to tell it once.” She has a stick of sweet wood and she is carving a tooth on the end of it.\n\n“Sometimes when everybody is busy I go down and hear what it says about us.”')
    })
    return
  }
  if(!f.echo){
    add('echo','Take a second mouth down the well',{group:well,hint:'The snail from the comb or Plait can repeat what you say. Hear the old people under the water.',
      disabled:c.has('songSnail')||f.friends[4]?'':'Walk the wire at 2 or make a friend of Plait.'},()=>{
      f.echo=true
      c.mark('echo','Heard the children of the great mouth')
      c.log((f.friends[4]?'Plait sits on your shoulders. Her boots go on down long before the rest of her.':'The snail is cool against your ear. Its little weight is almost enough to turn you upside down.')+
        '\n\nAt the bottom, where there ought to be a tongue, you find a nursery. The water runs straight through the plaster. On one side four children are standing in a row with their hands up. On the other four shadows do the same.\n\n“What is your mother?” you ask. Another mouth repeats it.\n\nA few seconds later all eight say together, “My mother is a very great fish.” For an instant the whole island swings clear of the water.\n\n“What is your father?”\n\n“Gone fishing.”')
    })
    return
  }
  if(!f.son){
    const need=[0,1,2].filter(v=>!ports.some((_,p)=>law(f,p,0)===v))
    add('fifth','Ask the children about their brother',{group:well,hint:'Make all three beasts real at once in different ports. The old family will hear the call.',
      disabled:need.length?'Missing · '+need.map(v=>shortName(0,v)).join(', '):''},()=>{
      f.son=true
      c.log('“Come here,” the children call. “We’ve seen your eel and your little turtle and your monster with ten arms.”\n\nBy the time the fifth child comes into the room you’re quite prepared to recognise him. Very thin through the ribs. '+(c.done('song:eyes')?'He blinks at the four of them in turn, trying out his new eyes.':'Two pale gaps in the face like the holes in a loaf of good bread.')+' Two little hands held up over his head.\n\n“Tell them I have to hold the sky up just a little longer.”')
    })
  } else if(!c.done('song:family')){
    add('family','Put the sky down for a moment',{group:well,disabled:!c.done('song:eyes')?'Give the boy eyes at mark 1.':clear(f)<4?'Forty people will have to take the weight.':'',hours:3,
      hint:'Call the wives back for one last turn at the oar.'},()=>{
      c.mark('family','Gave the boy who held the sky a day off')
      c.give('songSky')
      c.log('At noon they come, ten each to a corner. At two they put their oars through the loops. At three, after a meal of yellow fish and cold rice, the women stand up.\n\nThe sky comes up with them like a very light, very clean sheet off a sleeping person. Underneath, in the fierce cold, nobody has a shadow. The boy puts his hands down. His brothers and sisters have saved a spinning top for him.\n\nFor six hours the children play. In all that time, astonishingly, nobody asks for anything at all.\n\nWhen you wake there’s a small blue square tucked into the neck of your shirt. A fold of sky. Hereafter you may put your own two hands under it and lift yourself to the Blue Stair.')
    })
  }
}
export function ashore(c,add,p) {
  if(c.at===beach) return meeting(c,add)
  if(p<0) return
  const f=c.f
  if(f.page==='work') {
    add('stop','Leave the shore gangs',{hours:0,group:make},()=>{f.page='';c.log('You hand back the tools.')})
    work(c,p,add)
    return
  }
  add('work','Join the shore gangs',{hours:0,group:make,hint:shortName(1,law(f,p,1))+' · '+shortName(2,law(f,p,2))+'. The local stories decide the work.'},()=>{
    f.page='work'
    c.log('They give you a little net, a ripping iron and a mallet of soft pine. “Return them when you’re done.”')
  })
  office(c,p,add)
  release(c,p,add)
}
export function landScene(c,p) {
  const f=c.f
  if(c.at===beach&&clear(f)===4)return c.done('song:family')?
    'Plait has taken a turn at holding up the sky. With one finger. The little ones are trying to make her laugh.':
    'Four pale places on the sand where the boats used to lie. Only the little bucket left by the well. The children are still down there.'
  if(c.at===beach) return f.council?
    crews.map((s,i)=>s.ship+' · '+towns[i]+' · '+(f.boats[i].status===0?'if sent, '+forecast(f,i):statuses[f.boats[i].status])).join('\n')+
      '\n\n'+(f.inquest?'Only the shrine can still claim a crew as lights.':'Brides, hosts and disputed crews walk free. Cowards are arrested and lights go to the shrine.')+' The local vote counts on arrival. You can still free them later.':
    'Four boats, ten women to a boat. A bucket of water passes from hand to hand.'
  if(p<0) return
  const b=f.boats[p]
  if(b.status===4&&f.sold[p]&&!f.refund)return 'The family of '+crews[p].name+' has put a place out for every one of the ten. When you draw up a stool a child takes it from you. Your seven coins still stand against their name.'
  if(b.status===4) return crews[p].later
  if(b.status===2) return 'Ten of the wives are under arrest in the customs house.'
  if(b.status===3) return 'Behind a screen, ten women are learning to be stars.'
  if(b.status===1) return crews[p].ship+' arrives in '+(b.due-c.hour)+' hours. '+forecast(f,p)
}
export function housing(c) {
  const f=c.f
  return clear(f)===4?'Forty wives free.'+(f.inquest?'':' Open the water account at White Steps.'):
    f.boats.map((b,i)=>towns[i]+' · '+(b.status===1?'due in '+(b.due-c.hour)+'h':statuses[b.status])).join(', ')+'.'
}
