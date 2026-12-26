// The kitchen has its own clock. The state describes what happened seven
// winters ago. A present-day loaf cannot go back through time to feed them.
export const names=['You','Bet','Nell','Will']
export const home=()=>({
  week:0,decided:false,shifts:2,work:[],dry:5,wet:0,fuel:2,seed:3,search:0,credit:0,
  fire:true,bowls:[1,1,1,1],outside:false,life:[4,4,4,4],where:['here','here','here','here'],
  smoke:0,open:false,stove:false,hide:false,sheltered:false,thin:0,
  acts:[],nights:[],hurt:[],sent:[],vow:'',lost:false,
})
export const weeks=[
  ['The measure','The oats are down in the field, grain black inside the husk. The last sound grain is in the loft.\n\nThe soldiers use our own bushel. They measure level on the way in and heaped on the way out. Their captain, Rusk, holds the sack for them. He has a sore on the side of his mouth.\n\nYour mother Bet has sewn three measures of seed inside the bed tick. Your sister Nell nods at the stable where the soldiers have tied their bread mule. Will, the youngest, puts his thumb on the edge of your knife.'],
  ['A man at the door','A man with chalk on the seat of his trousers knocks on the door. He has walked up from the kiln to ask for the salt he lent us at slaughtering. Behind him his wife is leaning on the wall.\n\nHe says he remembers there being meat here. He can remember it very well. He tells us where it hung.'],
  ['Horse week','The army is passing again. This time the men are on foot. There is a horse in the millrace. Its good eye blinks when the water laps over it. A soldier on the bank is shouting that the horse belongs to the king. He is too cold to come down.'],
  ['The loft','Rusk sends word that his flour shed needs a hand to turn the sacks. One meal each shift. His riders have the list of all the houses in Rill. The ones that used to keep cows are underlined.\n\nSomeone has done the arithmetic in a piece of burnt stick on the outside of our door.'],
  ['The dogs','A great howling in the lane. You put your head out and the howling goes on, behind the hills. Now you know what it is. It’s the noise the young men make when they come out of the billet and the families catch hold of their legs.'],
  ['First thaw','The road down to the ford is black again. A woman comes across on a door with a rope tied to it. There are little blue numbers on her wrists. On her way back she can take one of us on the door.\n\n“Don’t take too long,” she says. “Tomorrow the men will be out keeping the banks.”'],
  ['Hare month','The last night of Rill. The roofs begin to go in the early hours. The army has taken every beam that will bear a gun carriage. At the top of the lane Rusk’s men are baking something in a trench. The smoke smells of burnt hair.\n\nThere’s a hare sitting on the hearth. That much you remember quite distinctly. It sits with its paws together and it looks at you.'],
]
const kin=h=>[1,2,3].filter(i=>h.where[i]==='here')
const count=h=>[0,...kin(h)]
const cold=[0,0,1,1,2,1,0]
const visit=[0,0,1,0,1,0,1]
export function action(add,group) {
  return (key,label,hint,effect,options={})=>add(key,label,{group,hours:0,hint,...options},effect)
}
export const calling=c=>['field','ford','bear'].includes(c.job)?c.job:''
export function recollect(c,key,text) {
  const f=c.f
  if (!f.instinct.includes(key)) {
    f.instinct.push(key)
    c.log(text)
  }
}
export const account=h=>[
  h.dry+' dry',h.wet+' raw',h.fuel+' fuel',h.seed+' seed',
  'search '+h.search+'/4',h.credit+' favours',
].join(' · ')
// The outside bowl counts only after supper. Keep it separate from the
// four family slots so the table and the last meetings agree on who ate.
export const shared=h=>h.nights.filter(n=>n.outside).length

function chooseEvent(c,add) {
  const f=c.f,h=f.house,offer=action(add,'What you did')
  const pick=(id,label,hint,effect,text,why='')=>offer(id,label,hint,()=>{
    h.acts.push(id)
    h.decided=true
    effect()
    c.log(text)
  },{disabled:why})
  switch(h.week){
    case 0:
      pick('mule','Cut the mule loose','Take 4 dry food. +3 search. The mule will be shot.',()=>{h.dry+=4;h.search+=3},
        'You lift the four army loaves out in a stack and cut the halter. A shot. The weight against the stable door makes it impossible to get back that way.')
      pick('count','Correct the measure','Win 2 favours and a copy of Rusk’s count. No food.',()=>{h.credit+=2;f.paper=true},
        'You take the flat of the knife along the rim. The oats pour off like water. Two men behind you take their hats off.\n\nRusk takes you by the ear and leads you into the road. You still have the tally in your hand.')
      pick('boards','Pull up the floor','A hiding place protects two dry food at every search. +1 fuel.',()=>{h.fuel++;h.hide=true},
        'A little space under the floor, with a white root in it that goes almost the length of the house. You lay the boards back loose, the nails pointing upwards.')
      break
    case 1:
      pick('salt','Pay him in bread','Spend 2 dry. +3 favours. His wife knows the river.',()=>{h.dry-=2;h.credit+=3;f.boat=true},
        'He tries to say something about the difference in value. His wife steps round him and takes the loaves. “If you ever want the water,” she says, “you come to me.”',h.dry<2?'Need 2 dry.':'')
      pick('coat','Take the coat off his back','Gain 1 permanent warmth. +1 search. He goes down the road in a shirt.',()=>{h.stove=true;h.search++},
        'You pay him one of the potatoes he gave you at Michaelmas. He lets you have the coat for it. In the sleeve you find a letter beginning My dear. You don’t read the rest.')
      pick('deaf','Keep very quiet','Lose a favour if you have one. The soldiers move on. −2 search.',()=>{h.credit=Math.max(0,h.credit-1);h.search=Math.max(0,h.search-2)},
        'You hold the cloth tight across the jug to stop the water dropping. Out on the step the man begins to cry, so softly that the woman beside him doesn’t hear.')
      break
    case 2:
      pick('horse','Take what you can carry','Gain 7 raw and +3 search. The horse is killed.',()=>{h.wet+=7;h.search+=3},
        'There are seven of you in the water. You have a piece of meat by the time you can feel your hands again. Heading home you recognise your own footprints going the other way.')
      pick('harness','Trade for the harness','+1 search. Convert leather into 2 dry and 2 fuel.',()=>{h.search++;h.dry+=2;h.fuel+=2},
        'A breast strap as broad as your arm. The men at the tannery pay you for it in pressed cake and oak chips. You go the long way round to avoid the river.')
      pick('drag','Help pull it out','Lose one shift. +3 favours. Earn a way through the pickets.',()=>{h.shifts--;h.credit+=3;f.pass=true},
        'The wet horse gets to its feet. A lad in a forage cap puts his arms round its neck and holds tight. You ask what he’s called. “Brisk,” he says. You meant the lad.')
      break
    case 3:
      pick('inside','Go to work for Rusk','Gain 5 dry. Search falls to zero. Give up the hiding place and your neighbours’ trust.',()=>{
        h.search=0;h.dry+=5;h.hide=false;h.credit=0;f.pass=true
      },'There are rats in the flour. Your work is to dust the tracks away each morning before the captain comes. You take your supper sitting on a sack marked RILL. A good part of you is glad.')
      pick('rot','Turn the wet flour under','Gain 3 favours. +2 search. Spoil the army’s flour.',()=>{h.credit+=3;h.search+=2},
        'You get your hand in the join of the sacks and pull the wet flour up inside the dry. When you get back you wash with sand. Over and over it comes out from under your nails.')
      pick('absent','Let the dogs bark','Bank a third shift this week. No one sees you.',()=>{h.shifts++},
        'You slip out under the west wall and pass the rest of the afternoon picking bits of shell out of the mud. It’s a long time since you had an afternoon to yourself.')
      break
    case 4:
      pick('cut','Cut the billet ropes','Gain 2 dry and 2 favours. +3 search. Lose one shift.',()=>{h.dry+=2;h.credit+=2;h.search+=3;h.shifts--},
        'You pull the knife toward you with the edge turned out. The first man to get loose takes your head between his hands and kisses you. He is old enough to be your father.')
      pick('names','Tell the riders where to look','Take 6 dry. Lose all favours. One name belongs to the house across the lane.',()=>{h.dry+=6;h.credit=0;h.search=0},
        'The first two names come easily. The third is the one you never get rid of. There’s a child on the step of that house eating an onion the size of a watch.'+(shared(h)?' You recognise the little finger bent back at the knuckle. It was her hand at the shutter.':''))
      pick('dogs','Call the dogs into the house','Spend one dry to protect all food from this week’s search.',()=>{h.dry--;h.smoke=h.week+1},
        'By dark there are twelve of them, thin and hot and so delighted to have a floor to lie on that they piss on it. The first soldier to open the door shuts it again.',h.dry?'':'Need 1 dry.')
      break
    case 5:
      for (const who of kin(h)) {
        const price=f.boat||calling(c)==='ford'?0:1
        pick('door'+who,'Put '+names[who]+' on the door',(price?'One favour. ':'')+'They survive on the far bank, alone.',()=>{
          h.credit-=price
          h.sent.push(who)
          h.where[who]='across'
          h.bowls[who]=0
          f.boat=true
        },[
          '', 'Bet calls out that she has left the key under the dish. From the look of her when she says it you know she means to come back.',
          'Nell keeps her good leg in the air, the way she used to do when you played at kings. She holds it till the door strikes the far shore.',
          'Will gets one foot on the door and changes his mind. For the rest of your life you feel the push you give him.'
        ][who],h.credit<price?'Need a favour or a river guide.':'')
      }
      pick('same','Keep the door for firewood','Gain 3 fuel. Lose the crossing. +1 search.',()=>{h.fuel+=3;f.boat=false;h.search++},
        'You buy it for the iron ring off the pig trough. The woman waits for you to break it up before she starts walking down the river.')
      break
    case 6:
      if(f.run)pick('run','Follow the hare under the hedge','Lose one shift to open the run. No search. You can cook and leave together. Remember a way under the wagons.',()=>{
        h.shifts--;h.smoke=h.week+1;h.vow='run'
      },'You lift the latch. The hare goes out past your foot. On the far side of the midden it vanishes. When you get down on your belly the whole field is there in a little arch of light. You start to break the lower branches off, one by one.')
      pick('hare','Kill the hare','Gain 4 raw food. Try to take everyone out together.',()=>{h.wet+=4;h.vow='all'},
        'The legs drum against your wrist. Afterwards, for as long as it takes the pot to come to the boil, there is a small bright space on the hearth where it used to sit.')
      pick('smuggle','Go out with the wagons','A free seat for you. +2 dry food. Relatives left in Rill will leave separately.',()=>{h.dry+=2;h.open=true;h.vow='alone';f.pass=true},
        'You scrape the mud off your boots. It’s absurd, cleaning your boots at a time like this. You do both of them, including the soles.')
      pick('dark','Wait until the guns go through','Forgo the fire. No search tonight. Carry your last seed out if any.',()=>{h.fire=false;h.smoke=h.week+1;h.vow='seed'},
        'You sit in the dark in your coat with an empty sack over your knees. Outside, the earth gives a little jump with each pair of wheels.')
  }
}
function report(h) {
  const raid=h.search>=4||visit[h.week]&&h.search>=2
  const safe=h.smoke===h.week+1
  const seized=raid&&!safe?Math.max(0,Math.min(h.dry,4,h.search)-Number(h.hide)*2):0
  const fire=h.fire&&h.fuel>0
  const freeze=fire||h.sheltered?0:Math.max(0,cold[h.week]-Number(h.stove))
  const dry=h.dry-seized,edible=dry+(fire?h.wet:0)
  const need=h.bowls.reduce((sum,n)=>sum+n,0)+Number(!!h.outside)
  const delta=h.bowls.map((v,i)=>{
    if (h.where[i]!=='here') return 0
    if (i===0&&h.open) v++
    const hunger=v===0?2:v===1?0:-2
    return -hunger-freeze-(i===1&&h.week===3&&!fire?1:0)
  })
  return {seized,raid,fire,freeze,dry,edible,need,delta}
}
export function hearthText(c) {
  const f=c.f,h=f.house
  if (h.week>=7) return survivors(h)
  const [title,scene]=weeks[h.week]
  const lines=['Rill · '+(h.week+1)+'/7 · '+title,account(h)]
  if (!h.decided) return [...lines,scene].join('\n\n')
  const p=report(h)
  lines.push(h.shifts+' shifts left · cold '+cold[h.week]+(h.stove?' · coat':'')+
    (h.sheltered?' · insulated':'')+(p.fire?' · burning 1 fuel tonight':' · no fire')+
    (p.raid?' · search takes '+p.seized+' dry':' · no search')+'.')
  lines.push('Bowls '+p.need+'/'+p.edible+' available. Raw food requires fire. Leftover raw food spoils.'+
    (p.freeze?' Everybody loses '+p.freeze+' strength to cold.':''))
  for (const i of count(h)) {
    const n=Math.min(4,h.life[i]+p.delta[i])
    lines.push(names[i]+' '+h.life[i]+'/4 · '+h.bowls[i]+' bowls'+(i===0&&h.open?' + a free meal':'')+' → '+(n>0?n:i===0?'collapse':'dies'))
  }
  for (const i of [1,2,3]) if (h.where[i]!=='here') lines.push(names[i]+' · '+h.where[i])
  if (h.outside||shared(h)) lines.push('At the shutter · '+(h.outside?'1 bowl tonight':'empty tonight')+' · '+shared(h)+' suppers shared so far.')
  if (h.week===3&&!p.fire&&h.where[1]==='here') lines.push('Bet has a cough. Lose another point without fire.')
  if (h.lost) lines.push('Still shaking after your collapse. A shift gone.')
  if (f.panel==='mind') lines.push('A smell or a gesture in the present brings back something you did in Rill. One shift apiece. Work, trade, eat, sleep or follow the roads for more.')
  return lines.join('\n')
}
function end(c,h,p) {
  const f=c.f,notes=[]
  const used=p.fire?Math.min(p.need,h.wet):0
  h.dry=p.dry-(p.need-used)
  h.wet=0
  if (p.fire) h.fuel--
  if (p.raid) {
    h.search=0
    notes.push(h.vow==='run'?'From the field you see the soldiers stop at the lighted window. One of them lifts the latch. Your fire is the last one burning in Rill.':
      h.vow==='seed'?'The footsteps pass your dark house and keep going.':p.seized?'They empty '+p.seized+' measure'+(p.seized===1?'':'s')+' of food into a bucket. One of them stays to wipe the lip of it clean with his tongue.':'The point of a sword works its way through the bedding. It goes no deeper.')
  }
  h.lost=false
  for (const i of count(h)) {
    h.life[i]=Math.max(0,Math.min(4,h.life[i]+p.delta[i]))
    if (h.life[i]) continue
    if (i===0) {
      h.life[0]=1
      h.thin++
      h.lost=true
      notes.push('You come to with your jaw propped open on the handle of a spoon. There is a day you cannot account for.')
    } else {
      h.where[i]='dead'
      h.hurt.push(i)
      notes.push([
        '', 'Bet dies sitting up against the bed. It takes three tries to get the comb out of her hair.',
        'Nell is dead in the middle of a sentence. The last word, if you heard it right, was “turn”.',
        'Will has a habit of sleeping with his head in the crook of his arm. When you lift the arm his eyes are open and you can see that he has gone.',
      ][i])
    }
  }
  if (!notes.length) notes.push([
    'In the middle of the night you wake to the measured thump of flour sacks hitting the floor of a cart.',
    'A sound in the dark like someone working a file. It is your own teeth.',
    h.acts.includes('drag')?'A lad in a forage cap goes past the house on foot. There are four wet hoofprints for every two of his.':
      h.acts.includes('horse')?'By morning someone has carried away every rib of the horse that died up at the bridge.':
        'At the millrace the water has come up over the bank. The iron ring where they tied the horse is the only thing you can see.',
    'The weathervane falls off the top of the church. There are six people waiting under it.',
    'You stand at the door for a long time in the morning, trying to place the smell of the yard.',
    'The ground by the crossing has been beaten to a black paste. Even the geese are gone.',
    'There is a smell of hot metal. For a moment you think it’s the smell of bread.',
  ][h.week])
  if (h.outside) {
    const n=shared(h)
    notes.push(n===0?'Four fingers come through the shutter. The little one bends back at the knuckle. You push the bowl out level so she won’t spill it.':
      n===2?'Three taps on the shutter. There is a cord tied round the bowl this time. You hang on to one end and she takes in the slack from her side of the lane.':
      h.week===6?'When you try to take in the bowl the cord goes on and on. You leave it paying out behind you in the road.':
      'She gives one tap for thank you and another for the return of the spoon.')
  }
  h.nights.push({food:h.bowls.slice(),outside:!!h.outside,left:h.dry,life:h.life.slice(),text:notes.join(' ')})
  h.outside=false
  h.week++;h.decided=false;h.shifts=h.lost?1:2
  h.open=false;h.fire=true;h.sheltered=false;h.work=[]
  h.bowls=[0,1,2,3].map(i=>Number(h.where[i]==='here'))
  c.log(notes.join('\n\n'))
  if (h.week===7) {
    for (const i of kin(h)) h.where[i]=h.vow==='alone'?'separated':'out'
    if (h.seed) c.give('hungerGrain')
    if (!h.hurt.length) c.mark('four','Got four people out of Rill')
    c.mark('gone','Remembered the last night of Rill')
    c.log(survivors(h)+'\n\nYou are back in the kingdom. Your hands are in your pockets. The things you’ve been holding so tightly are your own fingers.')
    f.panel='now'
  } else {
    f.panel='now'
    c.log('For a moment you can’t stand the smell of anything cooking. Then the voices come back. You are at '+c.place(c.at).name+'.')
  }
}
export function survivors(h) {
  return 'After the last night · '+[1,2,3].map(i=>names[i]+' '+({
    dead:'died in Rill',across:'crossed on the door',out:'walked out with you',separated:'took the road later',
  })[h.where[i]]).join('. ')+'.'+(h.seed?' You got some of the seed through.':' The seed is gone.')
}

export const instincts={
  crust:['The oven floor','Scrape four dry meals from the emptied oven.','Even the hard stuff stuck to the hot bricks comes up if you use a square of broken slate.',h=>{h.dry+=4}],
  hem:['The skirt seam','Sew in a permanent layer of warmth and hide two dry meals from each raid.','A little bag just where you sit. You can feel the shape of the grain under you when they come.',h=>{h.stove=true;h.hide=true}],
  root:['The root plate','Find 3 fuel and 2 raw.','The stump has lifted half the garden with it. You knock the frozen earth off the bulbs.',h=>{h.fuel+=3;h.wet+=2}],
  tide:['The backwater','Fish under a bank. 6 raw and a way across the ford.','No float. You run the line over your lower lip to feel the pull.',(h,f)=>{h.wet+=6;f.boat=true}],
  price:['The false weight','Trade with a carter. 3 dry. Knock two off search.','You know exactly how much the man in the peaked cap expects to be robbed of.',h=>{h.dry+=3;h.search=Math.max(0,h.search-2)}],
  bed:['The big bed','Warm everyone without fire this week. +1 favour. You eat free.','You tuck in the ends of the blankets so tightly you can hardly breathe. Heat builds up at the small of your back.',h=>{h.sheltered=true;h.open=true;h.credit++}],
  tooth:['The bad tooth','Eat someone’s leavings. Restore 2 strength to the weakest and take 2 dry.','You go through the straw the soldiers slept in, handful by handful. The pieces too hard for a man with a bad tooth are still quite large.',h=>{const i=count(h).sort((a,b)=>h.life[a]-h.life[b])[0];h.life[i]=Math.min(4,h.life[i]+2);h.dry+=2}],
  hook:['The standing ends','Go over the ditch with a reaping hook. +2 seed and 2 dry.','You cut close, your forearms stinging where the nettles catch the skin.',h=>{h.seed+=2;h.dry+=2}],
  ash:['The buried clamp','Steal live coals. +4 fuel. Bank one free meal for you.','They come up as red as fresh wounds. You sit in the hole and eat the man’s supper while you’re at it.',h=>{h.fuel+=4;h.open=true}],
  herbs:['The green strip','Make a bitter mash. Give everyone 1 strength.','You take the top inch of green from the ditch and cut till your hand goes numb. It tastes of old coins.',h=>{for(const i of count(h))h.life[i]=Math.min(4,h.life[i]+1)}],
}
export function memory(c,add) {
  const f=c.f,h=f.house
  if (!h.decided) return chooseEvent(c,add)
  const p=report(h),job=calling(c)
  const work=action(add,'A shift in Rill'),eat=action(add,'Supper')
  const spend=(id,label,hint,fn,text,why='')=>{
    if (!h.shifts||h.work.includes(id)) return
    work(id,label,hint,()=>{
      h.work.push(id);h.shifts--
      fn(h,f)
      c.log(text)
    },{disabled:why})
  }
  if (f.panel==='mind') {
    for (const k of f.instinct) {
      const [label,hint,text,fn]=instincts[k]
      spend('use'+k,label,hint,(h,f)=>{
        fn(h,f)
        f.instinct.splice(f.instinct.indexOf(k),1)
        f.panel='then'
      },text)
    }
    return
  }
  if (h.shifts) {
    const glean=job==='field'||c.wears('pathSickle')
    spend('scrape','Glean the potato ground','+'+(glean?5:3)+' raw. Requires a fire tonight.',()=>{h.wet+=glean?5:3},
      glean?'You count the distance between hills, even where there’s nothing sticking out of the ground. You know exactly where to dig.':'The top of each potato is green with frost. You pare it down till you come to something white.')
    spend('rafters','Take down a partition','+3 fuel. +1 search.',()=>{h.fuel+=3;h.search++},
      'The plaster breaks off in handfuls. You find a little leather shoe in the gap over the door. That goes in too.')
    spend('rob','Rob the wagon tail','+4 dry, +3 search.',()=>{h.dry+=4;h.search+=3},
      'You step in between the man in front and the man behind, shoulder a sack and turn off into the yard. Someone calls after you by name.')
    spend('beg','Knock at the kiln','Spend one favour for 3 dry and 1 fuel.',()=>{h.credit--;h.dry+=3;h.fuel++},
      'There is a line of men down the lane. The woman at the kiln passes the food out of a little window at knee height.',!h.credit?'No favours left.':'')
    spend('turnip','Work for the priest','Gain 1 dry, 1 favour and lose 2 search.',()=>{h.dry++;h.credit++;h.search=Math.max(0,h.search-2)},
      'You carry his sister down the hill in his best sheet. When you get home you can still feel the knot over the bone of your shoulder.')
    if (job==='bear') spend('bank','Lay the fire under ash','Keep warm with no fuel tonight. You eat free. +1 fuel.',()=>{h.sheltered=true;h.open=true;h.fuel++},
      'You know the narrow space above the embers where the palm can bear to stay. You set the little stones down just there.')
    if (job==='ford') spend('net','Net the overflow','Gain 4 raw, lose 2 search and find the crossing.',()=>{h.wet+=4;h.search=Math.max(0,h.search-2);f.boat=true},
      'All night long you can feel the movement of the water along the inside of your ankles. You take fish in a sleeve of a shirt.')
    if (f.instinct.length) work('mind','Remember another way · '+f.instinct.length,'Use a shift on something brought back by a present-day action.',()=>{
      f.panel='mind';c.log('The smell comes first. Then the place and then the bitter taste of what happened in it.')
    })
  }
  if (h.seed) eat('seed','Mill a measure of seed','Spend one seed for two dry. Keep at least one to carry it out. No shift.',()=>{
    h.seed--;h.dry+=2
    c.log('Stone on stone. The noise goes through your wrists and up into your teeth. Two bowls today and one less chance of a harvest.')
  })
  if (h.fuel&&h.vow!=='seed') eat('fire',h.fire?'Save the fuel':'Light the fire',h.fire?'Leave raw food uncooked.':'Burn one fuel to cook and keep warm.',()=>{
    h.fire=!h.fire
    c.log(h.fire?'You blow gently into the heart of the little red coal.':'You pinch the wick with your fingers.')
  })
  for (const i of count(h)) eat('bowl'+i,names[i]+' · '+h.bowls[i]+' → '+(h.bowls[i]+1)%3,'One bowl maintains strength. Two restore 2. None costs 2.',()=>{
    h.bowls[i]=(h.bowls[i]+1)%3
    c.log(h.bowls[i]?'You make room at the table for '+(h.bowls[i]===2?'a double helping.':'one bowl.'):'You turn the bowl upside down.')
  })
  eat('outside',h.outside?'Take the bowl back inside':'Set a bowl outside the shutter',
    h.outside?'Return one helping to the pot before supper.':'One helping for a child across the lane. She comes after dark.',()=>{
    h.outside=!h.outside
    c.log(h.outside?'You slip the catch. A little cold air comes in over your wrists.':'You pull the shutter to and drop the bar.')
  })
  eat('empty','Turn all bowls down','Clear the table and shutter before dividing what you have.',()=>{h.bowls.fill(0);h.outside=false;c.log('The spoons go in a pile at one end.')})
  const atRisk=kin(h).filter(i=>h.life[i]+p.delta[i]<=0).map(i=>names[i])
  eat('night','End week '+(h.week+1)+(atRisk.length?' · lose '+atRisk.join(', '):''),'Permanent. '+(h.shifts?h.shifts+' unused shifts. ':'')+'Uncooked food spoils.',()=>{
    end(c,h,p)
  },{disabled:p.need>p.edible?'Short by '+(p.need-p.edible)+' bowls. Shift the rations, work or mill seed.':''})
}
