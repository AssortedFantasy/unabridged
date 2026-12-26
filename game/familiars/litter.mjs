// A child keeps one answer per place. Nursery songs can change. Answers cannot.
export const home='familiarsWheel'
export const posts=[home,'woods','fen','quay','coast','pass','mine','ruin','free','vine','high','sun','fell','under','court','sky','still','clock','huntLodge','brewHouse','mothHouse']
export const breeds={
  hare:{kind:'hinge hare',name:'Latch',base:{speed:2,wild:1},adult:{speed:3,wild:2},skill:'wild',
    birth:'Two ears come up through the torn seam. You put a finger between them and find you can feel the other side of the wall.',
    intro:'Jump across the map. On a night run, bound two roads in one beat.',
    grown:'It happens on a perfectly flat stretch of road. The little hare plants two forefeet and pulls a hill up behind you.'},
  bird:{kind:'undertaker’s pie',name:'Clack',base:{speech:2,guile:1},adult:{speech:3,guile:2},skill:'guile',
    birth:'A pie bird in black and white hops out of a pocket. It has been talking for hours in there, arguing the other side of a quarrel you thought you’d won.',
    intro:'Carry a borrowed voice into other bodies. On a night run, fly between belfries.',
    grown:'Your tongue makes a little trip round the outside of your beak. At the back behind the hinge you find a second voice. It is a very good one.'},
  pike:{kind:'well pike',name:'Ninepence',base:{rain:2,guard:1},adult:{sail:2,rain:2,guard:2},skill:'heart',
    birth:'Something tugs at the hem. The pike has found the thin layer of water between the cloth and your hand. It can live on that.',
    intro:'Digest goods into other goods and heal. On a night run, swim through culverts.',
    grown:'The world becomes a series of lovely rooms made of water. The eye of a horse. The inside of a plum. The space between two teeth.'}
}
export const ids=Object.keys(breeds)
export const songs={
  thorns:{name:'The thorn in the turnip',traits:{might:2},trick:'Chase a keeper away.'},
  hush:{name:'Sleep through the banging',traits:{stealth:2},trick:'Hide from keepers.'},
  bells:{name:'Bells before breakfast',traits:{focus:2},trick:'Call a friend across the board.'}
}
export const traits=t=>Object.entries(t).map(([k,v])=>k+' +'+v).join(', ')
export const memories={
  hare:{
    woods:{
      title:'The half-built wall',
      scene:'Six little rabbits have their noses in a neat line against a stone. On the other side a mason is working. Each time he taps with his mallet they strike the ground with their feet. “He’s going to brick up our mother,” says the eldest. “At least that’s what she told us last time.”',
      options:[
        ['Kick until the stones fall','dig',2,'A foot as long as your body. The whole earth for a drum. The wall falls out in little square slices and there through the brown dust goes an adult doe with a cabbage in her mouth. She takes all six away by the ears.'],
        ['Bring the mason round','heart',1,'You lead him by the hem. He sits down and you feel his bones singing to one another through the earth. He has nine of his own. He draws a little low arch on the ground with the point of his trowel.']
      ]},
    high:{
      title:'The boy on the rope',
      scene:'A boy is dangling off the Steps on an excellent rope. The rope is tied round his father’s waist. His father is asleep under eight feet of snow. When the boy sees you he stops shouting and bites his mitten to keep quite still.',
      options:[
        ['Tunnel down to his father','warmth',3,'You work in a little yellow cave until the ice starts to ring. The big man stirs, puts a hand out, says “Your feet are freezing, love,” and tucks you up inside his shirt. Then the rope jerks.'],
        ['Pull him over the lip','haul',2,'It takes three false starts to get the rope right between your teeth. The boy doesn’t scream when you pull. Once on the ice he gets his little spade out and starts to dig. You dig with him.']
      ]},
    sun:{
      title:'The greyhound’s holiday',
      scene:'A greyhound is taking the air. His mistress has gone on a pilgrimage to the tomb of her first husband. “Could we have one?” he asks very politely. “Just a short one. I’m going back to the kennels on Monday and that’ll be it for me.”',
      options:[
        ['Give him a chase','luck',2,'On the first turn you lose a whisker. On the second you find a place where the air is thick enough to take your weight. On the third he lies down and rolls and rolls until the sand is clean over his back.'],
        ['Dig him an escape','craft',1,'You show him how to put his feet. He makes such dreadful work of it that you have to get twice as close as is wise. “Monday,” he says. “Monday. Well. We’ll see.”']
      ]}
  },
  bird:{
    court:{
      title:'The oath of the birds',
      scene:'A boy with a black bag asks if you can say “guilty”. A whole jury of pies is lined up on a rail. They have convicted the same man every spring since the Reversal and now he has gone missing. “This time,” whispers the oldest, “we are trying him for that.”',
      options:[
        ['Demand to hear the charge','lore',1,'You ask in the boy’s own voice. He has no idea, his father always did that bit. Your fellows like the word “charge” so much they all say it together and take flight.'],
        ['Try the bag instead','sight',2,'Something in the lining of the sack makes a rude noise. You peck a hole and an old man with little pinfeathers growing all down his arms comes out, waving a writ of release.']
      ]},
    free:{
      title:'The roof singers',
      scene:'Seven women sing from seven roofs as they wring out the bedsheets of the rich. In the court below, people stop to listen. A little girl on the eighth roof stares angrily at a pile of washing. She mouths every word a second late.',
      options:[
        ['Sing the lead from her shoulder','heart',1,'She is afraid of the first note. You give her that. By the third verse her shoulders are shaking so hard with the force of the song that you have to stand on the chimney.'],
        ['Steal two of the sheets','stealth',2,'The women follow at once, running down flights of stairs all the way out into the yard. They hear a very small, very accurate voice coming from the eighth roof. You let the sheets float down like snow.']
      ]},
    sky:{
      title:'The piano lesson',
      scene:'A piano has come down on the ladder of swifts and a foot is jammed in the soft pedal. One of the hauliers is going blue. “Any tune at all,” begs the other. “It only goes up when it hears music.” Far below you, bells begin to ring.',
      options:[
        ['Play with both feet','focus',2,'Your first chord tips it badly to one side. The men cling on. A series of sprightly hops up the white keys gets you going, and with a last majestic stamp you dislodge the foot.'],
        ['Give it the bells','spirit',2,'The last note dies under you. You wait till you can see each swift’s face. Then you give it both barrels. For two days afterwards, when either man swallows, he can hear the bells.']
      ]}
  },
  pike:{
    under:{
      title:'The farthing submarine',
      scene:'There is a man paddling through the dark in a little vessel made of pennies. From a tube in his hat comes a column of tiny silver bubbles. He has put a price on the bottom of the sea and is waiting for the money to come up.',
      options:[
        ['Tow him to the bottom','dig',2,'A forest of pink fingers, each tipped with a little mouth. They count the pennies very carefully. When you come back a week later his little brass nameplate is waiting on the sand.'],
        ['Break his diving weight','might',2,'He goes up in a line of white fire. For years people on the beach will argue about whether he did it to get closer to the moon or just to see if he could.']
      ]},
    fen:{
      title:'The light on the hook',
      scene:'A lantern fish is trying to put its light out, beating the little bulb against a stone. On the bank a pool of torchlight grows brighter. “They’ll find my children,” it says. “They’re looking for something to put in the church.”',
      options:[
        ['Swallow the light','fire',3,'It burns all the way down. The light goes on shining through the thin skin under your jaw. You swim slowly away from the nest and lead the torches on a three-mile dance.'],
        ['Make a thousand lights','lore',1,'You stir up the bed of the pool. Every fleck of mica, every fragment of shell is a little mirror. By morning the men have put a dozen pails of mud on the altar and are waiting for it to get dark.']
      ]},
    coast:{
      title:'What the tide owes',
      scene:'An old woman wades out over the stones. On a string round her neck is a yellow tooth as long as your head. “You’ve got the right sort of mouth,” she says. “Tell my wife I don’t want it any more. I want her.”',
      options:[
        ['Call into the deep','speech',2,'You call till the water hurts. A shape like a low island comes up in the bay. The woman puts her forehead against a great black nose. Together they stand waiting for the tide to turn.'],
        ['Take the tooth to the islands','blade',1,'It tastes of two lives. On the rocks you find a very old shark, too blind to find the coast. With the string in your mouth and the tooth in its socket you lead her back.']
      ]}
  }
}
export const body=(f,id=f.rider)=>f.pack[id]
export const count=p=>Object.keys(p.mem).length
export const grown=p=>count(p)>=2
export const capacity=p=>2+count(p)
export const breath=(c,p)=>Math.min(capacity(p),p.stock+(p.asleep===null?0:Math.floor((c.hour-p.asleep)/3)))
export const adults=f=>ids.filter(id=>body(f,id)&&grown(body(f,id)))
export function skills(f,id){
  const p=body(f,id),b=breeds[id]
  if(id==='wolf')return {...p.abilities}
  const out={...(grown(p)?b.adult:b.base)}
  function merge(k,n){out[k]=(out[k]||0)+n}
  if(p.song)for(const [k,n]of Object.entries(songs[p.song].traits))merge(k,n)
  for(const [at,answer]of Object.entries(p.mem)){
    const [,k,n]=memories[id][at].options[answer]
    merge(k,n)
  }
  return out
}
export function teach(c,add){
  const f=c.f,id=f.rider,p=body(f),m=memories[id]?.[c.at]
  if(!m||Object.hasOwn(p.mem,c.at))return
  m.options.forEach(([label,skill,n,line],i)=>add('answer'+i,label,{group:m.title,hint:'Permanent while riding this body with the lead. '+skill+' +'+n+'. Refill breath.'},()=>{
    p.mem[c.at]=i;p.stock=capacity(p)
    c.xp(breeds[id].skill,2);c.log(line)
    if(count(p)===2){
      c.log(breeds[id].grown+' '+p.name+' can run the Hunt now. Ask Bette at the Water Spaniel.')
      c.mark(id,'Raised a '+breeds[id].kind)
    }
    if(count(p)===3)c.log('A whole childhood. The smell of '+c.place(c.at).name+' is the smell of coming home. '+p.name+' can lead you here from any post.')
    if(ids.every(k=>body(f,k)&&count(body(f,k))===3))c.mark('nine','Gave three familiars a whole childhood')
  }))
}
