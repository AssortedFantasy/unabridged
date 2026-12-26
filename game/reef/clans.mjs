import {active} from './port.mjs'
import {bar,captains,clans,clanNames,favor,has,needs,panel,pay,politics,stock,totem} from './common.mjs'

const introduction=[
  'Aunt Silver makes a neat pile of her rings before she answers you. Her hands are marked with pale stripes. “A widow is a person who knows exactly how much a sailor is worth. To the last copper. We keep the papers.”',
  'Manso used to be a customs officer. He wears the little green knife of his office round his neck. “We are still the customs. We just happen to be collecting on our own account.”',
  'Small Opinion has to come part of the way out of her helmet to listen. “We drew lots and the other opinions are at home. It is very difficult for us to agree about what is up.”'
]
const benefits=['One extra rice per tide.','Two extra defence in a raid.','An extra hull on every ship.']
const grievance=[
  'Nine missing men are still drawing full wages at Stump Fort. Their families have seen none of it. Silver has sent a girl in a shell boat to look for them. The girl has a wife, two parrots and no particular wish to be brave.',
  'The watch at the old parade ground keep changing sides with their prisoners. Officially there has never been a single escape. Manso has a little son who must serve his father’s sentence next season.',
  'The Divers have found a building under the red wall. At low water they hear a hammer. A woman with a warm body and a name is reaching out from the other side of the stone.'
]
const choices=[
  [
    ['lamp','Send the lantern fruit','Use a Widow’s lantern to find the lost men. Gain two regard.',
      'One red fruit tied to the girl’s wrist, one long night under the pilings. She finds the men inside the wall, pulling on chains as thick as her thigh. The light brings them home one by one.','rescue'],
    ['fund','Pay the arrears','Four rice and two renown. Gain two regard.',
      'The kitchen opens before sunrise. The girl sets an extra bowl at every table until someone tells her to stop. The men keep their places on the rolls. Nobody has to declare them dead.','kitchen']
  ],
  [
    ['forge','Copy the seal in green iron','One iron. Lose one regard with the Widows.',
      'You give each prisoner a release written in the same narrow hand. The governor signs them all without looking up. Outside, the women waiting for overdue wages watch a hundred supposed dead men go free.','papers'],
    ['abolish','Buy out the inherited sentences','Three pitch and three renown, or show the mill board’s precedent.',
      'Manso is very particular about getting the words “and their issue” struck out wherever they occur. His son is asleep on the floor by the time they come to his own name.','pardon']
  ],
  [
    ['fen','Send a talking pearl through the grate','Spend a talking pearl. See three bends ahead on every voyage. The woman stays inside.',
      'The pearl goes in without a sound. When it comes out it has been taught an entire harbour, right down to the berth of each ship. Your pilots copy down every word. The Divers put the pearl to a grate in the next room. The woman inside would like somebody to take her place.','map'],
    ['air','Sink an air chamber','Four wood and two pitch. Free the woman for good and recover two wood.',
      'When the chamber bobs to the surface it has a woman inside it who speaks the language of stonecutters. She lies flat on the boards and covers both ears. All she wants to hear for the next year is the sound of grass.','builder']
  ]
]
const costs={fund:{rice:4,honor:2},abolish:{pitch:3,honor:3},air:{wood:4,pitch:2}}
const items={lamp:{reefLamp:1},forge:{iron:1},fen:{fenPearl:1}}
const councilReady=f=>f.pacts.every((_,i)=>totem(i,f))
export function councilScene(f) {
  const i=f.audience
  if(!f.founded)return 'Three stools, three empty bowls. The captains are waiting for an invitation from a settled shore.'
  const common=politics(f)+'. '+bar(f)+'.'
  if(i>=0)return common+'\n\n'+captains[i]+' · '+clans[i]+'. '+(f.pacts[i]?benefits[i]+' A sworn clan must stay at zero regard or better.':grievance[i])
  return common+'\n\n'+(f.truce?(f.leviathan?'The great teeth have fallen silent.':'The white boundary is open. Sail from the jetty.'):
    'Reach each clan by sea or bring its flagship to terms. Settle its quarrel to swear an oath. Three oaths can open the white boundary.')
}
export function council(c,add) {
  const f=c.f
  if(c.at==='jade'&&c.has('reefTooth')&&!f.wall) {
    for(const [key,name,hint,story] of [
      ['bite','Break the tooth on the sea wall','End the work. Gain four renown and three gems.',
        'The impact hurts a little even in the soles of your feet. A thousand mallets go quiet. Very slowly the long wall turns back into a working town. For the first time in years you can hear the sea behind it. The masons give you three hard bright chips.'],
      ['seal','Make the tooth a public gate','Open a permanent ferry between Jade and the Lashings.',
        'You set the tooth upright in its old socket. A blue arch opens on the other side of the gate. A hen on a raft immediately attempts the crossing. The first boat follows at a respectful distance.']
    ])panel(add,'Red wall')(key,name,hint,()=>{
      f.wall=key
      c.mark(key,key==='seal'?'Opened the salt road to the Lashings':'Broke the marching wall of Jade')
      if(key==='bite'){c.give('gem',3);f.honor+=4}
      c.log(story)
    },'',2,{reefTooth:1})
    return
  }
  if(f.wall==='seal'&&['jade','fenRafts'].includes(c.at))panel(add,'Red wall')('arch',c.at==='jade'?'Ferry to the Lashings':'Ferry to Jade','The public gate.',()=>{
    c.move(c.at==='jade'?'fenRafts':'jade')
    c.log('A hand takes the rope and the boat slides through. In the gap between the two shores a layer of salt settles on your clothes.')
  })
  if(c.at!=='reefMoot'||!f.founded)return
  const i=f.audience
  const sit=panel(add,'Three stools')
  if(i<0) {
    clans.forEach((name,j)=>sit('sit'+j,'Visit '+name,captains[j]+'. '+benefits[j],()=>{
      f.audience=j
      c.log(introduction[j])
    },'',0))
    if(!f.truce)sit('truce','Call a council of all flags','Four renown. End home raids. Open the white boundary.',()=>{
      f.honor-=4;f.truce=true
      c.mark('truce','Made peace between three pirate fleets')
      c.log('The three captains turn their stools to face the sea. From here you can see the line of the old red wall, and beyond it a second wall, moving very slowly in the opposite direction.\n\n“Everyone has paid for it,” says Manso. “None of us ordered it.” They agree to keep the home waters free. At the jetty a pilot is waiting to take you out to the white boundary.')
    },!councilReady(f)?'Swear three oaths and mend any estrangements.':needs(f,{honor:4}),3)
    return
  }
  sit('leave','Leave the stool','Return to the other captains.',()=>{
    f.audience=-1
    c.log('The next petitioner shuffles forward on a little mat.')
  },'',0)
  if(!f.pacts[i])for(const [id,label,hint,story,result] of choices[i]) {
    const cost=id==='abolish'&&c.done('silk:board')?{}:costs[id]||{}
    sit(id,label,hint+' Swear this clan’s oath.',()=>{
      pay(f,cost)
      f.quests[i]=result
      f.pacts[i]=true
      favor(f,i,2)
      if(id==='forge')favor(f,0,-1)
      if(id==='air')f.wood+=2
      c.xp('heart',2)
      c.mark('oath'+i,'Took the oath of the '+clans[i])
      c.log(story+' '+captains[i]+' lays a little green bough in your hands. Regard rises by two. '+benefits[i])
    },!f.ready[i]&&!f.taken[i]?'Reach their harbour by sea first.':f.rep[i]<0?'Bring regard back to zero.':needs(f,cost),2,items[id]||{})
  }
  if(f.rep[i]<6) {
    sit('meal','Hold a peace meal','Three rice. Gain one regard.',()=>{
      f.rice-=3;favor(f,i,1)
      c.log('One table, two spoons, three bowls. The third is for the one neither side will admit to killing.')
    },needs(f,{rice:3}))
    if(f.taken[i]&&!f.sunken[i])sit('trophy','Return '+['the ribbon','the wheel','the ears'][i],'Gain three regard and an audience.',()=>{
      f.sunken[i]=true;f.ready[i]=true;favor(f,i,3)
      c.log('At the sight of the trophy the room empties in a hurry. When you next look round the captain has both hands pressed over a face wet with tears. “I didn’t think you’d bring it back.”')
    })
  }
  if(totem(i,f)&&f.rep[i]>=2) {
    const actions=[
      ['borrow','Borrow the funeral silk','Lose two regard. Gain a wind flag and two cloth.'],
      ['guardhouse','Take on a company','Lose two regard. Three extra crew until the next tide.'],
      ['salvage','Claim a submerged estate','Lose two regard. Two iron and two pitch.']
    ]
    const [k,name,hint]=actions[i]
    sit(k,name,hint,()=>{
      favor(f,i,-2)
      if(i===0){c.give('silkFlag');c.give('cloth',2)}
      if(i===1)f.crew+=3
      if(i===2){c.give('iron',2);f.pitch+=2}
      c.log(['A long white train unrolls from the roof. They cut away a clean piece for you.','Six bare heels come down together on the boards. One company stands ready for the sea.','The deed says the property extends to the low-water mark. By nightfall you have the hinges and the roof.'][i])
    })
  }
}
