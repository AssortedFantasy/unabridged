// The three keys are also used in milestone suffixes and saved calendars.
export const people={
  c:{
    name:'Caz', age:38, job:'cook at the salt baths', pronoun:'he',
    door:'Caz Marn has put a board across his bath and set it for five. One plate is for a very small dog. He has a strong wide back and a face rather spoilt by shaving round a moustache that isn’t there any more.',
    hello:'“You can tell me what you think of the set-up once you’ve fed a few people.” Caz puts a spoon in your mouth. “I wasn’t always a criminal. The baths used to let us take home the ends. When they stopped, the widows on my street had all got used to a bit of meat in the evening.”',
    ask:'“I like a person who’ll put a frying pan on the table and say, right, I’ve cooked, you can do the rest. And I know this sounds awfully old-fashioned. With anyone else in the house I want you to be friends.”',
    interest:'Caz likes nerve and a fair division of work. He wants just one sweetheart at Cuplight.',
    kiss:'He makes a small, quite precise correction to the position of your hand on his jaw. The kiss lasts just as long as it takes the iron at the base of the stove to go from black to pink.',
    friend:'“Perhaps we can be the sort of friends who can sit quite happily for an hour apiece with a book.” He goes and gets one to see.',
    old:'“What shall we do with the last spoonful?” He has asked this question every day for thirty-one years.',
    dream:'a kitchen with its own door', craft:'wild', gift:'affairsSpoon',
    success:'On a white cloth by the door of the new restaurant lie thirty-seven knives. Each belongs to a cook. One at a time they walk in and claim them.',
    loss:'His last shift at the baths ends without ceremony. He leaves a little stock on for the night boy. The boy pours it down the drain, thinking it’s the water he washed up in.',
    separate:'Caz sets a pot of broth on the step between the rooms. Half for him, half for you. It is the first thing you’ve shared in weeks.',
    motto:'“Anyone else can go to the devil. I mean that warmly.”'
  },
  l:{
    name:'Liv', age:47, job:'letter cutter', pronoun:'she',
    door:'Liv Frome is sitting on an upturned bucket in the yard, asleep with a small stone in her left hand. It slips. She wakes at the clatter with the alert and rather pleased face of a hawk.',
    hello:'“A quarter hour, see? If I lie down it’s good night until next Wednesday.” A grey stripe crosses her dark face from the dust on her sleeve. “I have a commission from the Seamen’s Institution. Come and be a sailor. You may keep your boots on.”',
    ask:'“I had a lover once who thought we ought to find all the same things beautiful. So much conversation lost! I like being surprised. I want my own room. And I’d like to know who else has a key.”',
    interest:'Liv likes close attention and disagreement. She’s happy for you to court others openly.',
    kiss:'She asks if you mind her rough hands. They catch at the nap of your collar and linger there, making a little rasping sound. For years a match struck close to your ear will give you a quite unreasonable thrill.',
    friend:'Liv gives a pleased nod. “A friend. Good. You’ll be wanting the long story then.”',
    old:'There is a white crescent in the sole of your left shoe where you have spent thirty-one years working the treadle of her wheel.',
    dream:'a school where hands are taught to see', craft:'craft', gift:'affairsThumb',
    success:'One of her pupils has a trick of making marble cattle seem to be turning towards a noise. It quite escapes Liv how the thing is done. “That’s it,” she says delightedly. “I’ve nothing left to teach.”',
    loss:'She spends her last winter renewing the gilt on a series of admirals. Lorn has so many dead admirals that she can walk ten streets with the sun in her face all the way.',
    separate:'For a while Liv sends up rough little studies of the day’s work on the dumbwaiter. One morning you send it down full of pear blossom.',
    motto:'“Better come and show me what I got wrong.”'
  },
  p:{
    name:'Pip', age:30, job:'racing correspondent', pronoun:'they',
    door:'Somebody with bright brown eyes and a good many gold rings has a pigeon up the front of their shirt. “Listen,” they say. There are two quite different heartbeats.',
    hello:'“Pip Sand, of the Illustrated Sporting Pink. You’ll know my work by the dash under the S. This is Milk, three times winner of the Market Mile. And this is Milk.” The second bird steps from the lining of a hat. “A ringer. I have to get the right bird home first.”',
    ask:'“I’m hopelessly susceptible to a bit of showing off. I’m good at being in love. I don’t want to go through life being the only person another person tells things to. Have you someone else? Tell me if you do.”',
    interest:'Pip likes play and a person who can keep their head. Open courtship suits them.',
    kiss:'Pip tugs you very lightly by the ear to see if you’ll come. You will. When you pull apart you find they’ve kicked a shoe right over the edge of the roof.',
    friend:'“I’m relieved. You can be the first person in this city to hear about my appalling taste in lovers while it’s still funny.”',
    old:'Pip has learnt to whistle a curlew through a gap between two teeth. For thirty-one years you have known that call means Come quick, there’s something worth seeing.',
    dream:'an independent sporting paper', craft:'guile', gift:'affairsRing',
    success:'Every girl on the quayside has the Pink tucked up the back of her skirt. Pip can see from the creases they all start at the inside page. That’s where the girls’ league tables are.',
    loss:'The last letter addressed to the Sporting Pink is a bill for lamp oil. Pip files it under the left front leg of the table, where it fits exactly.',
    separate:'“Sent you a pigeon. Got it back. Sent it again. Got it back. Then I thought, Sand, the bird’s got more sense than you. Better go yourself.”',
    motto:'“Take my arm. We’ll go and tell them it’s a dead heat.”'
  }
}
export const keys=Object.keys(people)
export const fresh=()=>({step:0,ease:0,spark:0,kind:'',dates:[],sights:[],favours:[],trial:null,end:'',after:0})
export const holder=c=>c.f.people[c.f.focus]
export const person=c=>people[c.f.focus]
export const met=r=>r.step>=4
export const sweet=r=>r.kind==='love'
export const pairLove=c=>{
  const p=c.state.flags.pair
  return p?.partner&&!p.friend&&!p.split?({S:'Sella',J:'Joa',M:'Moth'})[p.partner]:''
}
export function responsive(c,r,spark,ease,story){
  r.spark=Math.min(6,r.spark+spark)
  r.ease=Math.min(6,r.ease+ease)
  c.log(story+(spark?' There’s a spark.':'')+(ease?' You’re easier together.':''))
}
export function finish(c,r,success,story){
  r.step=4
  r.win=success
  c.log(story+'\n\n'+person(c).ask)
  c.xp(person(c).craft,success?3:1)
  c.mark('first'+c.f.focus,'Spent an afternoon with '+person(c).name+' at Cuplight')
}
export const nameOf=k=>people[k].name
export const stars=r=>r.end||({love:'sweethearts',friend:'close friends'}[r.kind])||(met(r)?'acquainted':r.step?'first outing':'')
export const label=k=>people[k].name+', '+people[k].age+' · '+people[k].job
