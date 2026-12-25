import {allied,tale,pay,give,price,need,stores,loyal} from './marrow.mjs'

// A clan is a mode of ownership. Not necessarily a bloodline. Seat and
// ally are different statuses, because a dragon needs visiting rights
// in several parliaments to have any hope of marrying outside the den.
export const clans={
  mask:{
    name:'The Many-Faced',speaker:'Her Poor Majesty',betrothed:'Ornament',body:[0,0,1],
    view:'Several thousand dragons wear the shell of one enormous golden beetle. Look closely. Each scale on the neck is a little face. For official business they take it in turns to be the mouth.',
    history:'Once one dragon owned the faces of all the kings. A century of them died in a single summer plague. She tried to remember the faces until it split her down the middle. “Only way to keep a thing,” says the mouth, “is to find somebody to pass it on to.” She dislodges a small boy from her eye and sets him on the sill. He squints at you. He is very old.',
    test:'Settle the succession at Dun Spear, or hunt the Louse of the Court.',
    valid:f=>f.stories[0]||f.war.amber,
    feast:'The beetle turns right over. On its white belly, among the faces of kings, an imperfect impression of your toes. For the rest of their lives a thousand golden dragons will know you by your walk.',
    benefit:'An extra crown in winter.',gift:[3,0,0],
    wind:[2,3,2,1],steps:'above below below above',
    meet:'Ornament collects things which have been looked at exactly once. You watch a strip of shell on their cheek flower into the face you had in the egg.',
    nest:'Ornament sifts the sand for the little portraits that escaped in the night. On the edge of the nest is yesterday’s sunrise, perfectly rendered on a fish scale.',
    heir:'A small voice in a lordly breast. A child of this clutch keeps the old courts talking. Gain 2 crowns each winter.',
    letter:'I am going to try being very plain today. If you can do the same we shall have a whole hour alone.',
  },
  stag:{
    name:'The Great Graft',speaker:'Needles',betrothed:'Crookback',body:[1,1,1],
    view:'A great living tree thrusts up through the floor. Every flower bears a dragon’s head. At the foot a new one has taken root. Its first two leaves are purple wings.',
    history:'“We are all cuttings of a dragon who tried to eat the sun.” Needles opens a claw. A bead of yellow sap rolls down. “Half her body burned. She planted her head deep in the earth to cool it. We carry the portion she swallowed. At night we come to the top and look at the moon. Sometimes she looks back.”',
    test:'Bring the walking shrines into Summer Wood, or hunt Nine Oxen.',
    valid:f=>f.stories[1]||f.war.ox,
    feast:'Needles cuts a sliver from your shadow and slips it under the bark. In a few hundred years there will be little copies of your black silhouette hanging among the fruit.',
    benefit:'Walking Wood is always guarded while you speak for this house.',gift:[0,3,0],
    wind:[1,2,3,3],steps:'above above below below',
    meet:'Crookback hangs by the tail from a flowering branch. There are two big crocuses under his chin and he has dipped the tips of his claws in pollen.',
    nest:'At night Crookback comes up the chimney roots first. You have learned to leave a space in the bedding. His dreams are mostly green, full of gardens that have never been planted.',
    heir:'The newborn hunts with a walking forest. Gain 2 ivory each winter.',
    letter:'I have been up since before the first bird. You should come and see this. I think the tips of your claws have begun to flower.',
  },
  wake:{
    name:'Those Behind Us',speaker:'The Diver',betrothed:'Milewater',body:[1,2,0],
    view:'The visitors from beneath the sea sit with their backs to the stone bench. Water wells up through their pearl armour and streams off the backs of their heads. The floor is sinking.',
    history:'The words arrive from behind you. “Who put you here? Your mother? Look behind her. Who put her there?” They own the wakes of the moving world. The first fish to wriggle out of the mud is a pointed silver mark in the Diver’s belly. You look over your shoulder. The empty prints leading here still have an unfamiliar tail.',
    test:'Speak to the whales of the Ising, or bring old Sister Sound to ground.',
    valid:f=>f.whale||f.war.bell,
    feast:'You back away. A line of dragons climbs into the empty space behind you and each puts its chin in the cupped claws of the next. They will keep your place for you until the sea boils off.',
    benefit:'The Fleet is always guarded while you speak for this house.',gift:[0,0,3],
    wind:[3,2,1,2],steps:'below above above below',
    meet:'Milewater has brought a lake in the folds of her wings. The reeds make a noise like small hard rain when she flies.',
    nest:'You wake with a hand in cold water. Milewater is telling a fish a very long story about the time you met. “Hush,” she tells it. “Wait till we get to the end.”',
    heir:'The youngest knows the depths of the Ising. Gain 2 lenses each winter.',
    letter:'You were behind me again in the shallows. I could tell by the little ripples. I do not always turn when I hear you, but I always know.',
  },
  twin:{
    name:'Teams of Two',speaker:'Lord and Load',betrothed:'Whippletree',body:[2,1,2],
    view:'A dragon carries another much larger dragon on his back. The big one holds the small one’s reins between her teeth. When he tires they exchange places. It takes three days to unbuckle.',
    history:'Their ancestors carried the mountains out of the west before there was a north. Then they hit on a wonderful trick. Each bought the other. With his own weight off his shoulders the smallest could carry another mountain. To this day a solitary dragon of the Team must carry a stone to keep from flying away.',
    test:'Have two allied peoples, or bring down the Whalebone Warden.',
    valid:f=>loyal(f)>=2||f.war.mill,
    feast:'You are put in harness for one terrible moment. The sensation of being responsible for a whole country and the bliss of somebody else being responsible for you. One morning you will wake and know which you liked better.',
    benefit:'Dun Spear is always guarded while you speak for this house.',gift:[1,1,1],
    wind:[2,1,2,3],steps:'below above above below',
    meet:'Whippletree appears to be alone. A tiny drake, the exact colour of the harness, peers round their neck. “My solicitor,” they explain. The little one bids you a happy flight and goes back to her book.',
    nest:'Whippletree has the mountain on their back. You slip under the bottom ledge with them and straighten your knees. Another half an inch of headroom. “Shall we get a bigger place?”',
    heir:'This child can carry a mountain. Gain one ivory each winter after settlement.',
    letter:'Some mornings I am so cross with you I could shake you from my back. This morning I had to stop and listen for your breathing. You were so very light.',
  },
  pit:{
    name:'The Tar Mothers',speaker:'Widow Seven',betrothed:'Small Mercy',body:[0,2,0],
    view:'A great square of black pitch full of little round holes. Orange light where the molten earth shows through. The whole square moves up to make room for you.',
    history:'“All mothers here,” says a voice under your feet. “Even the men. Even the worms.” They hoard all that is lost in the pools. A twig, a fine knife, the entire left wing of an army. Everything that goes down must come up in time. A row of little black soldiers comes up to salute you. Each has the soft wet face of a newborn.',
    test:'Hunt your Forking Shadow, or build three additions in your hoard.',
    valid:f=>f.war.pair||['pipe','vane','armour','spurs','nest','archive'].filter(k=>f.build[k]).length>=3,
    feast:'They wash the soles of your feet in pitch. “Come back to us if you ever lose your way. By the marks on you now we shall know you on the other side.”',
    benefit:'Strikes against a grounded enemy gain 2 damage.',gift:[2,0,2],
    wind:[1,3,1,3],steps:'above below above below',
    meet:'Out of the black pool comes a dragon pale as milk. Small Mercy has the shape of an old injury you can’t remember. In the sky above her every lost star rises at once.',
    nest:'Small Mercy spends an hour untangling things in the fur at your throat. “Here, this was yours.” It is a little point of shell with the marks of your first tooth in it.',
    heir:'This child brings back what is lost. Gain one lens each winter after settlement.',
    letter:'We found a black ring in the spring. Is it yours? There is a little coloured world inside it, a tiny person standing in the snow.',
  }
}
const post={stag:1,wake:2,twin:0}
// Council voting. Every member has a fixed interest, and either conquest
// or a civic achievement can put a new motion over the line.
export const motions={
  road:['Open the passes','Each ally pays one extra treasure every winter.',f=>[f.stories[0],f.crest==='twin',loyal(f)>=2,f.build.archive,f.war.lance],'Settle Dun Spear / wear the Team / two allied peoples / build the archive / beat the lance.','For the first time in recorded history a human trader walks all the way from the head of the pass to the sea without paying a dragon. So much amber changes hands that yellow goes out of fashion.'],
  oath:['Ban the royal hunt','Protect all three settlements against seasonal raids.',f=>[f.war.ox,f.war.lance,f.council,f.houses.stag===2,f.crest==='wake'],'Beat Nine Oxen / beat the lance / three allies through winter / befriend the Graft / wear the Wake.','All that winter the king’s dog packs wait by the door. Their masters take up winter sports. The hall of spears is turned into a very fine skating rink.'],
  pardon:['Give the dead a seat','Win the right to negotiate with the Deathkeeper.',f=>[f.war.pair,f.crest==='pit',f.witness||f.kingRoad,f.whale,f.cubs.length],'Beat Forking Shadow / wear the Mothers / settle the gate or take the letter / talk to whales / rear a child.','The vote is very close. The new member abstains. You look at the empty prints in the dust at the foot of the bench. Somebody has come a great distance tonight.']
}
const votes=(f,id)=>motions[id][2](f).filter(Boolean).length
export function benchScene(f){
  const h=clans[f.house]
  if(h)return h.view+'\n\n'+h.speaker+' · '+(f.houses[f.house]===2?'ally. '+h.benefit:h.test)+'\n\n'+stores(f)
  if(f.floor)return 'You need three friends on the bench and three votes to carry a motion. Each condition is worth a vote. The law holds even if you change crests.'
  return 'The Bench of Hoarders · '+allied(f).length+'/5 friendly clans. Crest · '+(clans[f.crest]?.name||'none')+'.\n\nKinship here is a question of what you keep. Study a clan and satisfy its claim to gain a friend. Take one crest at a time.'
}
export function bench(c,add){
  const f=c.f,k=f.house,h=clans[k]
  if(f.floor){
    for(const [id,[title,benefit,,why,story]] of Object.entries(motions))if(!f.songs[id]){
      const score=votes(f,id)
      add('pass'+id,title+' · '+score+'/3',{group:'Law',hint:benefit+' '+why,disabled:score<3?'Need three votes.':''},()=>{
        f.songs[id]=true;c.log(story);tale(c,'motion'+id,title);c.xp('heart',2)
        if(Object.keys(motions).every(m=>f.songs[m]))c.mark('speaker','Carried all three laws at the Bench of Hoarders')
      })
    }
    add('leaveFloor','Leave the floor',{hours:0,group:'Law'},()=>{f.floor=false;c.log('Your claws leave little crescents in the marble.')})
  }else if(!h){
    for(const [id,q] of Object.entries(clans))add('house'+id,q.name+' · '+(f.houses[id]===2?'ally':f.houses[id]?'claim':'stranger'),{hours:0,group:'Great houses',hint:q.test},()=>{
      f.house=id;c.log(q.view)
    })
    add('floor','Put a motion to the Bench',{hours:0,group:'Law',disabled:allied(f).length<3?'Befriend three houses.':''},()=>{
      f.floor=true;c.log('An hour’s silence for the first dragon to own an echo. Then the proceedings begin.')
    })
  }else{
    add('back','Visit the other clans',{hours:0,group:'Bench'},()=>{f.house='';c.log('One seat along the curve of the world.')})
    add('speak','Listen to '+h.speaker,{group:'Bench',hours:0},()=>{
      c.log(h.history+' '+h.test)
      if(!f.houses[k]){f.houses[k]=1;c.xp('lore');if(Object.keys(f.houses).length===5)tale(c,'parade','Listened to the five beginnings')}
    })
    if(f.houses[k]===1)add('claim','Ask for a share of the hoard',{group:'Bench',disabled:h.valid(f)?'':h.test,hint:'Gain '+price(h.gift)+' and a permanent ally.'},()=>{
      f.houses[k]=2;give(f,h.gift);c.log(h.feast+' They make you a gift of '+price(h.gift)+'.')
      tale(c,'house'+k,'Friend of '+h.name)
      if(allied(f).length===5){c.give('wyrmGem');c.mark('bench','Sat among the five great hoards')}
    })
    if(f.houses[k]===2&&f.crest!==k)add('wear','Wear this crest',{group:'Bench',hint:h.benefit},()=>{
      f.crest=k;f.post=post[k]??-1;c.log('You leave a broad scale on the bench. A new mark comes up in the hollow. '+h.benefit)
    })
  }
}
