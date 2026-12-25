// The yard behind the museum is where people bring things that are not
// specimens. Cases use ordinary observations and landscape investments.
// They never require the player to accept a particular career or to kill.
import {animals,lands,habitats,local,clip,size,level,healthy} from './life.mjs'
import {weather,season} from '../weather/climate.mjs'
const field=(f,k)=>f.land[k]
const knows=(f,id)=>!!f.book[id]?.study
const proof=(f,id)=>!!(f.book[id]?.plate||f.book[id]?.draw)
const hunter=c=>c.done('hunt:first')||c.job==='wolf'
const fixed=(f,id)=>f.endings[id]
const answered=(c,id,title,text)=>{
  const f=c.f
  f.endings[id]=true
  c.mark(id,title);c.xp('heart',2);c.log(text)
}
const desk={
  yard:['Behind the henhouse','Sella and her son have lost four hens in as many nights.'],
  stamp:['Two names in the charge book','A gamekeeper faces dismissal over a photograph of an empty trap.'],
  mother:['A returning mother','A marked otter has turned up in the last place her keeper expected.'],
  light:['The eggs under the light','A high-country naturalist wants his photographs published.'],
  colony:['The railway for little things','Can a ground animal follow the old road from the forest to the sea?']
}
function task(f,id){
  const s=f.story[id]
  if(!s)return desk[id][1]
  if(fixed(f,id))return 'Filed. '+f.story[id]
  if(id==='mother'&&['mark','choice','time'].includes(s)&&!f.orphaned&&f.book.fen11?.away)return 'Release '+f.book.fen11.name+' from the Hartwood park for Arlet.'
  return {
    yard:{
      inspect:'Field at Hartwood · inspect Sella’s henhouse.',
      sign:'Study the Red lace fox and the Sloe mouse in Hartwood. Check the sill with Sella, or set a trap for the fox.',
      hands:'Visit Brackenford Green. Find the boy with the blue sleeve.',
      return:'Back to Sella in Hartwood. Decide how to close the hole.',
      pay:'Find Sella at the inquiry desk for the last settlement.'
    },
    stamp:{
      field:'Go to the field at Houndfell and compare the wire with the keeper’s kit.',
      laws:'Obtain a drawing or photograph of the Wall fox. Look in the field at Saint Orra’s Keep for the other end of the fence.',
      trial:'Back to the inquiry desk with the evidence. Whose name belongs on the line?'
    },
    mother:{
      mark:'Mark a Fen otter in Candle Fen. Return to the local field and take a rubbing of the mark.',
      river:'Field at Orr Ferry · look under the landing. A trace of a Blue river dog may help.',
      search:'Track and study the Tar leech or the Arch beaver at Orr Ferry. Then look at the debris under the landing.',
      choice:f.orphaned?'Help Arlet raise the pups in Candle Fen. Bring two fish or stay a night.':'Go back to the field in Candle Fen with the keeper.',
      time:'Let two midnights pass, then see the report at the desk.'
    },
    light:{
      meet:'Visit the field in the Pale Reach to meet Catt by the lighthouse.',
      film:'Bring a record of the Mirror owl to Catt in the Pale Reach. Photographs worth 4 or more can establish ownership.',
      file:'Decide what to put in the catalogue at the inquiry desk.',
      send:'Ask the school to take the unedited notes. Return to the desk with two museum commissions or five wildlife relationships.'
    },
    colony:{
      first:'Put in corridors in Hartwood, Candle Fen, and at Orr Ferry and Shingle Bay. Look for the surveyor in the field at the ferry.',
      watch:'The surveyor is watching through three midnights. Meet her at the Shingle Bay field after the third.',
      result:'Take the result to the desk. A correction is possible if the road failed.'
    }
  }[id][s]||''
}
export function brief(f){
  return Object.keys(desk).filter(k=>f.story[k]&&!fixed(f,k)).map(k=>task(f,k)).join(' ')
}
export function inquiryScene(c){
  const f=c.f,id=f.file
  if(!id)return 'Hanging files · '+size(f.endings)+'/5 closed. '+(f.sales?'Skins sold to the dealers · '+f.sales+'.':'The dealers have no claim against your name.')+'\n\n'+Object.keys(desk).map(k=>desk[k][0]+' · '+(fixed(f,k)?f.story[k]:f.story[k]?'open':'new')).join('\n')
  return desk[id][0]+'\n\n'+task(f,id)+(id==='mother'&&f.story.mother==='time'?' Remaining · '+Math.max(0,f.visitDay-c.day)+' days.':'')+(id==='colony'&&f.story.colony==='watch'?' Counts · '+f.sample.join(', ')+'.':'')
}
const openers={
  yard:c=>{
    c.f.story.yard='inspect'
    c.log('The woman on the seat by the stove has taken off one shoe. She is trying to do something with a broken lace. “Are you '+c.name+'?” she says. “My boy says you know whose prints are whose. I should like you to look at something before my brother-in-law comes back with the dogs.”\n\nFour hens gone. A white mark at the edge of the hole. The birds don’t belong to Sella. She owes one rent in eggs on the first day of each month.'+(c.past==='field'?' You know how to work out what that means in bad months. You do it on the palm of your hand.':''))
  },
  stamp:c=>{
    c.f.story.stamp='field'
    c.log('For six years Kit Down has been cutting the wire traps along the high pasture. Now there is a photograph of him beside one, hacksaw in hand, and a charge in the county book of setting exactly that trap. The picture does not show which way he was bending the wire. “Come and tell me if a man with one hand can even set it.”'+(hunter(c)?' He knows you from the Long Kennel. Without asking he lays the key to the wire box on the table.':''))
  },
  mother:c=>{
    c.f.story.mother='mark'
    c.log('“There was an otter in my house last night.” Arlet’s boots are still tying and untying themselves on the mat. “Nothing in the old lease against otters. But a man from the Ferry came down with a sack this morning. He says she belongs to his employers. Will you mark her so I can tell if she comes back?”')
  },
  light:c=>{
    c.f.story.light='meet'
    c.log('A square envelope with a little shiver in the lining. The glass inside is an image of a nest on a brown ledge high above the ice. Six eggs and a black bead of water on each. Underneath, in a schoolboy’s round hand, “The father turned white on the other side. I think this is quite a new animal.” Signed Catt, assistant to the third lampman.')
  },
  colony:c=>{
    c.f.story.colony='first'
    c.log('“I am here on behalf of very small people.” The surveyor gives you a whole page of addresses along the Orr. “I can get to the water on horseback in an hour. But watch.” She traces a line over your sleeve with one fingertip and stops at the first button. “Insects, mice, small birds. Nothing tall enough to stand up and see where the river is.”')
  }
}
export function inquiries(c,add){
  const f=c.f,id=f.file
  if(!id){
    for(const [k,[name,hint]] of Object.entries(desk))add('file'+k,name,{group:'Cases',hours:0,hint:task(f,k)||hint},()=>{
      f.file=k
      if(!f.story[k])openers[k](c)
      else c.log(task(f,k))
    })
    if(size(f.endings)>=4&&!f.appeal){
      add('appeal','Take the keeper’s depositions',{group:'The next lease',hint:'Four cases heard. Learn who pays for the park.'},()=>{
        f.appeal=true
        c.log('The warden puts a bundle of pink receipts against the light. Each is a payment made to a boy going down to the water with a sack. “There is compensation for a fox killed on an estate,” she says. “There is none for leaving the fence open in one place. Except here.” A small sum irregularly paid to the mother of each boy. The signature is the warden’s.')
      })
    }
    if(f.appeal&&!f.grant){
      const n=3+Math.min(10,f.sales)
      add('bond','Set up a common fence fund',{group:'The next lease',cost:{coin:n},hint:'A base 3 coin plus one per sale up to ten. Corridors become protected ground at midnight.'},()=>{
        f.grant='common';c.mark('fund','Paid the children to keep an opening in the fence')
        c.log('A new line of type on the pink slips. Every boy or girl who can show an occupied run through a hedge will be paid the price of a fox. The warden spends half the first week distinguishing the prints of small animals from those of ingenious sticks.')
      })
      add('contract','Show the accounts to the keepers',{group:'The next lease',disabled:f.applause.wardens?'':'Win the union of gamekeepers at the museum.',hint:'Use public payroll to support a refuge in every country with a completed study volume.'},()=>{
        f.grant='warden';c.mark('union','Brought the small people onto the keepers’ books')
        c.log('Nobody is dismissed. They change the name of the office to make the books balance. The warden has to be photographed in a hat belonging to the office. She looks very serious under it.')
      })
    }
    return
  }
  add('files','Close the file',{hours:0,group:'Cases'},()=>{f.file='';c.log('The metal runner complains a little on the last inch.')})
  if(fixed(f,id))return
  if(id==='yard'&&f.story.yard==='pay'){
    if(!f.silent)add('fees','Accept the price of four hens',{group:'Sella',hint:'Eight coin and a pelt.'},()=>{
      f.story.yard=f.blame?'The missing rent.':'Kept the fox out.'
      c.give('coin',8);c.give('wildsPelt')
      answered(c,id,'Took Sella’s settlement',f.blame?'The hens begin to go missing again the following week. This time Sella locks the pantry.':'Her brother-in-law turns up with the money. It is the first time anybody has persuaded him to pay the real cost of feeding his birds. Sella sends a rabbit skin along with it.')
    })
    if(f.silent)add('workRent','Work off the rent together',{group:'Sella',hours:6,hint:'Keep the boy’s confidence. Gain a free hide in Hartwood.'},()=>{
      f.story.yard='The shutter at the foot of the wall.';f.land.woods.works.hide=true
      answered(c,id,'Paid a family’s rent in labour','The first three hours go on roofing. For the last three you make a shelter for the boy out of the leftover boards. You take it in turns to sit in it on cold mornings with a mug of something hot between your hands.')
    })
    add('terms','Write the rent in hours of work',{group:'Sella',disabled:f.blame?'Find out where the hens went first.':c.rank('heart')+c.trait('speech')<2&&c.past!=='field'&&!c.done('plot:first')?'Heart and speech 2, a lost harvest or a garden crop.':'',hint:'The farm margin becomes a permanent shelter for seed eaters.'},()=>{
      f.shelter=true;f.story.yard='A new rent book.'
      answered(c,id,'Wrote Sella a different sort of tenancy','You put down the number of trips to the market, the hours spent cleaning out the dark corners and the nights when the old bird has to come indoors to keep warm. Against this you put the number of eggs. The landlord is a reasonable man when faced with a column of figures. There is even a little left over for the boy.')
    })
  }
  if(id==='stamp'&&f.story.stamp==='trial'){
    const trusted=f.sales<2||c.job==='oath'||c.fame>=25||f.applause.wardens
    add('alibi','Take the oath in Kit’s place',{group:'The county book',disabled:trusted?'':'A known dealer needs the oath trade, 25 deeds or the gamekeepers’ commission.',hint:'Open a refuge on the heath. Give evidence against the estate.'},()=>{
      f.story.stamp='Kit reinstated.';field(f,'fell').refuge=true
      answered(c,id,'Broke the wire on the moving heath','Kit takes the glove off his bad hand. He puts the stump on the book beside your mark. After the hearing there are three people from Houndfell waiting on the steps with the same glove on the other hand. You walk with them all the way back up the hill.')
    })
    add('trace','Recreate the scene for the jury',{group:'The county book',disabled:f.metal||c.rank('craft')>=2||c.past==='mill'?'':'Have a model from Houndfell, craft 2 or a millwright’s past.',hint:'Protect Kit and teach keepers how to recognise the wire.'},()=>{
      f.story.stamp='The copied change of direction.';f.warn=true
      answered(c,id,'Made the court try to set its own trap','It takes a pair of magistrates, two clerks and all the pencils in the room. When the last twist comes out the wrong way round the chairman puts his pencil down very quietly. The keeper gets six months’ wages in a locked box. After that he goes about with the little model, teaching the next man.')
    })
    add('sealCase','Accept the estate’s offer',{group:'The county book',hint:'12 coin. Kit retires and dealers increase pressure on the heath.'},()=>{
      f.story.stamp='A private retirement.';c.give('coin',12);field(f,'fell').hunt=5
      answered(c,id,'Closed the county book on a wounded hand','Kit gets his pension and a condition that he should never go up on the heath. “Where do they think I’m going to walk the dog?” He waits for you to go before he puts the money in his pocket.')
    })
  }
  if(id==='mother'&&f.story.mother==='time'&&c.day>=f.visitDay){

    add('visit','Take the post from Arlet',{group:'Two mornings later',disabled:!f.orphaned&&f.book.fen11?.away?'Release the mother from the park first.':''},()=>{
      if(f.orphaned){
        f.story.mother='Arlet raised the three pups.'
        f.land.fen.care=clip(f.land.fen.care+2,5)
        answered(c,id,'Helped raise three orphaned otters','A scrap of paper wrapped in a length of old bootlace. Three wet paw prints in a row. “I have to let them feed by themselves now,” Arlet writes. “They know the sound of every footstep on the boards. I want them to forget ours.” She stays on to tend the reed bed. Two care in Candle Fen.')
        return
      }
      f.story.mother=f.moveOtter?'Room at the new landing.':'Mother and young reunited.'
      c.give('wildsWader')
      answered(c,id,'Followed a mother between two rivers',f.moveOtter?'“New house has two rooms,” Arlet writes. “I’ve seen her come in with fish. Once she came to my own door and bit the laces right through. I reckon we are even.” A pair of high boots wrapped carefully in reeds.':'“She is home,” says the note. “Found the smallest last. The hair came off the little tail before it grew back and I thought I was going to lose it, but I saw it swimming right in the middle of the line this morning.” There is a pair of high boots for you in the parcel.')
    })
  }
  if(id==='light'&&f.story.light==='file'){
    add('publish','Publish the ledge and directions',{group:'The mirror plates',hint:'Gain 18 coin. The public visits the nest, raising local pressure to 4.'},()=>{
      f.story.light='The collectors’ edition.';c.give('coin',18);field(f,'frost').hunt=4
      answered(c,id,'Brought the Mirror owl into the papers','A long column of people goes up from the coast. The last third of them see no owl at all, but they are able to buy a souvenir photograph of the first third. Catt sends his share of the money to a sister in the city.')
    })
    add('redact','Remove the bearings from the print',{group:'The mirror plates',hint:'Send the school an unlocatable portrait. You will need patrons to pay for a second edition.'},()=>{
      f.story.light='send';c.log('Catt holds the glass in both hands while you cover the recognisable portion of the cliff face. You leave the black beads of water on the eggs. They are the reason he made the journey in the first place.')
    })
  }else if(id==='light'&&f.story.light==='send'){
    add('patron','Bind the second edition',{group:'The mirror plates',disabled:size(f.applause)>=2||size(f.relations)>=5?'':'Two museum commissions or five recorded relationships.',hint:'Equip a field screen. Keep the light out of nesting season.'},()=>{
      f.story.light='The school edition.';field(f,'frost').works.hide=true;field(f,'frost').refuge=true;c.give('wildsScreen')
      answered(c,id,'Published directions for looking without being seen','The children cut little strips of silver paper and turn the pages back and forth. There it is, the dark wing against snow, the white one against stone. Catt begins a new study. He has taken to drawing the lamps instead of the things that come to them.')
    })
  }
  if(id==='colony'&&f.story.colony==='result'){
    add('maps','Draw the route on a single map',{group:'The four crossings',hint:'Permit small creatures to use the towpath, improving seed and insect stocks.'},()=>{
      f.story.colony='A road beneath the road.';f.smallWay=true
      answered(c,id,'Counted the little feet all the way to the sea','In places the road follows a strip of waste as narrow as a hand. Outside the toll house someone has put up a notice telling the little travellers that no charge will be made for the passage of seed carried on the animal’s own person.')
    })
  }
}
const route=['woods','fen','quay','coast']
const track=(f,k)=>f.land[k].pop.slice(0,4).reduce((a,b)=>a+b,0)
export function morning(c,date){
  const f=c.f
  if(f.story.colony==='watch'&&f.sample.length<3){
    f.sample.push(Math.min(...route.map(k=>track(f,k))))
  }
}
export function locals(c,add){
  const f=c.f,k=f.range,s=f.story
  const offer=(id,title,hint,cb,reason='',cost={})=>add(id,title,{group:'Field cases',hint,disabled:reason,cost},cb)
  if(k==='woods'&&s.yard==='inspect')offer('sill','Examine Sella’s henhouse','Read the two sets of prints.',()=>{
    s.yard='sign'
    c.log('A little flat print where a child has scraped his heel. Below it the mark of a fox, a perfect white star. All round the edges a shower of gnawings. Whatever ate the wood kept going for some time after it had made a hole big enough for itself.'+(c.past==='siege'?' You have seen that same widening breach under a gate. Somebody always helps from the inside.':''))
  })
  if(k==='woods'&&s.yard==='sign'){
    offer('sloe','Compare the sill with the field notes','Read the mouse’s three openings.',()=>{
      s.yard='hands'
      c.log('Two little windows for a mouse’s teeth. Where the third should be the wood has been levered clean away from the inside with a chisel. Under the nail, a tuft of very blue wool. Sella is quiet for some time. “His school coat,” she says.')
    },knows(f,'woods11')&&knows(f,'woods2')?'':'Study the Red lace fox and the Sloe mouse.')
    offer('blame','Settle with the hunter','Lose two fox stock. The dealer will pay the debt.',()=>{
      s.yard='pay';f.blame=true;f.land.woods.pop[11]=clip(f.land.woods.pop[11]-2)
      c.log('The old man puts his smaller dog on the trail. He comes back at night with the empty lead in one hand and the white star of a forefoot in the other.')
    },f.land.woods.refuge?'Refuge ground.':'')
  }
  if(k==='green'&&s.yard==='hands')offer('boy','Wait for the boy in the blue sleeve','Find the fourth hen.',()=>{
    s.yard='return'
    c.log('He has taken the hens a few doors down the row to a house with a fire. Four boxes in a line beside a woman’s bed. “Auntie says she feels the cold too.” One bird gets up at the sound of his voice. There is a chick under each wing. The boy’s face changes when he sees you.'+(c.job==='house'?' He knows you as a person whose door opens. You walk home together.':' You leave the door ajar for him.'))
  })
  if(k==='woods'&&s.yard==='return'){
    offer('patch','Build a shutter the boy can open','Keep the boy’s confidence. Use a scrap of cloth or carpentry training.',()=>{
      s.yard='pay';f.silent=true
      c.log('You put the shutter low down where small hands can reach it on a cold night. Sella tries the latch. She does not ask how it works. “I’ll see you at the museum when it’s time for rent.”')
    },c.rank('craft')>=1||c.job==='join'||c.has('cloth')?'':'Need cloth, craft 1 or a joiner.',c.rank('craft')||c.job==='join'?{}:{cloth:1})
    offer('kin','Bring both women to see the brood','Tell the truth to Sella and her sister.',()=>{
      s.yard='pay'
      c.log('Long after you expect shouting to begin the two women are still standing over the box, each counting heads on her fingers. Somewhere in the counting they have begun adding the next winter’s firewood to the sum.')
    })
  }
  if(k==='fell'&&s.stamp==='field')offer('wire','Trace the wire from the broken post','Go round the fence with Kit.',()=>{
    s.stamp='laws';f.metal=hunter(c)||!!c.state.bag.huntSinew
    c.log('Kit lays the cut ends against each other. One twists to the right, the other to the left. They come from different spools. On the post a faint impression of the seal of Saint Orra’s estate.'+(f.metal?' He lets you take the two pieces for a model.':' He lets you make a little rubbing in your book.'))
  })
  if(k==='ruin'&&s.stamp==='laws')offer('endWire','Pull a length from the estate fence','Match the Wall fox crossing to the fence line.',()=>{
    s.stamp='trial';c.log('One small break in the rotten wood at precisely the height of a brush. You slide your hand in. Several yards of fresh wire come out. The twists at this end run to the left. Behind you a porter at the keep says it’s been a very long time since anyone came to repair the fence.')
  },proof(f,'fell11')?'':'Bring a drawing or photograph of the Wall fox from Houndfell.')
  if(k==='fen'&&s.mother==='mark')offer('otter','Compare the mark on the doorsill','Work with Arlet.',()=>{
    s.mother='river';c.log('A fleck of your own paint. '+f.book.fen11.name+' has been in and out of the house all night. A much smaller track beside it, and a smaller one still. On the other side of the bed a hole big enough for a man’s arm has been cut through the planks.')
  },f.book.fen11?.away?'Release the mother from the park first.':f.book.fen11?.tag?'':'Mark a Fen otter first.')
  if(k==='quay'&&s.mother==='river')offer('landing','Look under the ferry landing','A dog’s trace can save a search.',()=>{
    const ready=f.book.quay11?.shed||c.job==='ford'||c.done('angle:alive')
    s.mother=ready?'choice':'search'
    c.log('The contractors have been cutting a new tie-up below the old. In the water between lies an open sack. Each time the current swings it against the wood something wriggles against the seam.'+(ready?' You recognise the eddy where a river dog hunts. A pole at just that angle brings the sack straight up. Inside are three young otters.':' You need to know which way the current here will take it.'))
  })
  if(k==='quay'&&s.mother==='search')offer('pole','Free the sack from the pilings','Read the upstream face of the pile.',()=>{
    s.mother='choice';c.log('As soon as you see where the water has scoured the wood you know which way to go up under the plank. A single push and the sack falls open. Three little otters tumble out with their feet going madly in every direction.')
  },knows(f,'quay1')||knows(f,'quay14')?'':'Study the Tar leech or the Arch beaver here.')
  if(k==='fen'&&s.mother==='choice'){
    if(f.orphaned){
      for(const feed of [false,true])add(feed?'fosterFish':'foster','Help Arlet · '+(feed?'bring fish':'stay overnight'),{
        group:'Field cases',hours:feed?1:10,cost:feed?{fish:2}:{},hint:'Raise the pups without '+f.orphaned+'. Arlet keeps her boots and tends the fen.'
      },()=>{
        s.mother='time';f.visitDay=Math.floor((c.hour+(feed?1:10))/24)+3
        c.log('You tell Arlet where '+f.orphaned+' went. She puts the three pups into the hollow of your lap. “Keep them warm. I’ll do the cutting.” '+(feed?'She scrapes the flesh off the bones with the back of a knife.':'All night you take turns dipping the little net into the run beside the house.')+' By morning the smallest will eat from your finger.')
      })
      return
    }
    if(f.book.fen11?.away){
      offer('missing','Look for the marked mother','She is with the Hartwood keepers.',()=>{},'Release her from the park first.')
      return
    }
    offer('homeBank','Reopen the old run','Preserve the den under Arlet’s house. Improve cover here.',()=>{
      f.land.fen.cover=clip(f.land.fen.cover+1);s.mother='time';f.visitDay=c.day+2
      c.log('You lift one board of the floor at a time while Arlet lies on her stomach with the little ones on her back. A long nose comes round the corner. Arlet has the presence of mind to lie absolutely still.')
    })
    offer('shift','Build a bank at the new landing','Move the family to the Orr. Two more builders there and a waterside hide.',()=>{
      f.moveOtter=true;f.land.quay.pop[14]=clip(f.land.quay.pop[14]+2);f.land.quay.works.hide=true;s.mother='time';f.visitDay=c.day+2
      c.log('The old bank now stands at the end of a young willow plantation. Almost before you have finished work there is a mother otter giving you a hard look from the other side of the landing.')
    },'',{wood:1})
  }
  if(k==='frost'&&s.light==='meet')offer('catt','Climb to the third lamp','Hear Catt’s theory.',()=>{
    s.light='film';c.log('An oilskin bag full of clipped feathers taken from an old coat. Catt has been pinning them on with one white side and one brown. He makes you stand on the little balcony with the back of the coat to the cliffs. “There, I’ve lost half of you.”')
  })
  if(k==='frost'&&s.light==='film')offer('plates','Place your record against the light','Prove that both wings belong to the same bird.',()=>{
    s.light='file';c.log('The feathers change over in a straight line down the middle. Catt had thought the dark bird the mother of the pale one. He examines the image three times before he lets himself laugh. “You’ve saved me writing something I’d have had to take back.”')
  },(f.book.frost10?.plate>=4||proof(f,'frost10')&&knows(f,'frost10'))?'':'A 4+ photograph of the Mirror owl, or a study and any illustration.')
  if(k==='quay'&&s.colony==='first')offer('survey','Lay a line of white sand','Over three nights the lowest combined stock of tiny animals along the four stops must reach eight at least once.',()=>{
    s.colony='watch';f.sample=[];c.log('You walk the four crossings and lay a strip of fine sand across each. The surveyor sets her tent at the narrowest part of the road with the flap tied open.')
  },route.every(x=>f.land[x].link)?'':'Corridors in Hartwood, Candle Fen, Orr Ferry and Shingle Bay.')
  if(k==='coast'&&s.colony==='watch')offer('check','Read the track trays','Current low count · '+Math.min(...route.map(x=>track(f,x)))+'.',()=>{
    if(Math.max(...f.sample)>=8){
      s.colony='result';c.log('Little drag marks where a burden has been tugged through the sand. On the last tray a seed of the blackthorn that grows up at the head of the coppice.')
    }else{
      s.colony='first';c.log('Empty stretches. Look at the first four species in each census. Reintroduce missing ones or protect the poorest ground, then meet the surveyor at the ferry again.')
    }
  },f.sample.length===3?'':'Wait for three midnight counts. Recorded '+f.sample.length+'.')
}

