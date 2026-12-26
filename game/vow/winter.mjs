import {name,word,lovers} from './hours.mjs'
import {singer,skill} from './country.mjs'
import {priceLead,round,concert} from './round.mjs'
const room='The fever watch'
const coast='The way to the water'
const end='An account of myself'
const duration=f=>(f.care==='free'?20:f.care==='lend'?15:11)+(f.fed?4:0)+(f.boat?6:0)
const remove=f=>f.release||f.testimony==='truth'&&f.peace||f.sanctuary
const rancour=f=>f.published&&f.published!=='told'&&!f.peace
const jealous=f=>f.spoke==='yes'&&!f.published
export function sign(c){
  const f=c.f
  if(f.chapter==='watch'&&c.hour>=f.until)return 'The watch has ended. I am waiting for word of Luc.'
  if(f.chapter==='watch')return 'The watch has '+(f.until-c.hour)+'h left. '+(f.station?'Get to Shingle Bay by the ferry and launch before the hour is up.':'Stay with Luc at the Fox or get him ready for the journey.')
  if(f.chapter==='sea')return 'We owe each other one last conversation at Shingle Bay.'
  if(f.chapter==='grave')return 'I must go to Stillwater to hear what is left of him.'
  if(f.chapter==='after')return [f.epitaph,priceLead(c)].filter(Boolean).join(' ')
}
const atBed=['It came on just after we had eaten. He asked me, very civilly, to run down to the cellar and tell whoever it was who was down there turning that great wheel to take the weight off. There is no cellar in that part of the house.',
  'There was a wet line of blood at the roots of his hair. Sabine brought me my cloak. “It’ll be cold on the boat,” she said. “Put it round him. You can wear mine.”']
function death(c,way){
  const f=c.f
  f.dead=true
  f.chapter='grave'
  c.mark('grave','Heard the last breath of Luc of the Vine Road')
  c.log((way==='wait'?'The first news I had was a small parcel containing a pair of buckles. How mean, to send those ahead of the letter! They had come off the shoes I had fastened for him. I went the rest of the way with one in either hand.':
    'He gave a little push with both feet as if against a wall. I was sitting at the foot of the bed with my hand round the bone of his ankle and felt him go like a fish going out between the fingers.')+
    '\n\n'+(f.want===1?'There are people to whom I am obliged to say only that I was fond of him. I hurt myself all day long framing the words.':
      'Sabine had the sheet over her own head when I came in. I knew better than to take it off.')+
    '\n\nThey tell me that at Stillwater there’s a place near the landing where they can still hear us putting a question to them.')
}
export function expiry(c){
  const f=c.f
  if(f.chapter==='watch'&&c.hour>=f.until)death(c,'wait')
}
function sick(c,treatment){
  const f=c.f
  f.saved=treatment
  f.chapter='sea'
  c.xp('heart',3)
  c.mark('alive','Sat with Luc through the turn of the fever')
  const story={
    case:'There were two voices in the room. We had only to discover which of us had been listening all those years. When the two strings stopped shivering Luc turned his head towards the washstand. “Evelin,” he said in a voice so like his own that I had to fetch her letter to be sure I had heard him rightly.',
    cut:'I got my hand down under the thing that was calling out inside him. The thread came away, black as a drowned hair, with a little star at the end. It lay in my palm cooling. I had no sensation whatever in the hand until noon, when he kissed it.',
    name:'I laid the three names against his ear. “You were asked to hold her,” I said to him. “Let her go now. She will hold herself.” He wept all the water there was in him and went to sleep like a man gone off in a chair after dinner.',
    rest:'With an indignation that made her lips white I put Sabine out of the room. I stopped the door against every voice he knew in the world. I lay there on the floor in a piece of borrowed blanket. After a great while I heard him begin to snore.',
    song:'I gave it back to him in my own voice. Whatever you have loved and whatever you have thought it was your duty to love. At that last bit his hands came up to cover his face. Under them, a little regular movement in the hollow by the wrist.',
    sea:'We got him into the boat on the strength of a lie. He thought we were going to fetch a letter for him. When the boat was a cable’s length out we lowered his hands on either side into the cold black water. On the shore the trees began coming up green, tree after tree, a whole season in half an hour. And he sat up to look.',
    give:'I set my heart against his, close enough to feel the two of them trying to agree. It was he who did it for me at the last. He put his lips to my ear and said, “You may go.” I did not go.'
  }
  c.log(story[treatment]+'\n\nThe man will live. My hand shakes as I put it down. The man will live. We shall have to go down to the sea and tell each other what that means.')
}
export function watch(c,add) {
  const f=c.f
  if(f.chapter==='summer'&&c.at==='inn'&&f.care) {
    const hours=duration(f)
    add('watch','Begin the last night of the fever',{group:room,hours:0,
      hint:'End the summer. Unfinished letters and visits will lapse. You have '+hours+' hours of play to act or Luc will die. You can stay with him here.'},()=>{
      f.chapter='watch'
      f.until=c.hour+hours
      c.log(atBed.join('\n\n')+'\n\nI have '+hours+' hours. If I leave him now the time will go on.')
    })
    return
  }
  if(f.chapter!=='watch'||c.hour>=f.until)return
  if(c.at==='inn') {
    if(!f.station) add('journey','Wrap him for the passage',{group:room,hours:1,hint:'Then walk to Shingle Bay via the Green, Cloth Market and Orr Ferry. Launch there. Watch the remaining hours.'},()=>{
      f.station=true
      c.log('The beauty of a man’s body wrapped up like a child. One foot stuck out. I begged Sabine to find me something for it. She brought a little cap embroidered all over with oak leaves.')
    })
    const offer=(id,label,hint,disabled='',cost={})=>add(id,label,{group:room,hours:2,hint,disabled,cost},()=>sick(c,id))
    if(c.has('vowCase'))offer('case','Set Evelin’s box on the pillow','Separate the voices without giving strength. Keep the box.')
    if(c.job==='hand')offer('cut','Take out the black thread','Bring him through by hand. You will keep the star for your bag.')
    if(c.job==='oath'||f.release)offer('name','Speak the names in their order','A witness’s release. Give the two of them their separate lives.',f.testimony==='truth'?'':'You need the words of Evelin’s release.')
    if(c.job==='house'||f.sanctuary)offer('rest','Put everyone out and bar the door','Break the fever by making him a stranger to the house.')
    if(singer(c))offer('song','Give the blessing backwards','Answer as the person who sang their vows. Wear the witness ring or find enough Heart.',c.wears('pathRing')||c.rank('heart')>=4?'':'Wear your witness ring or reach Heart 4.')
    if(c.hp>=6)add('give','Spend the night against his heart',{group:room,hours:3,hint:'Give up to 5 health to bring him through safely.'},()=>{
      c.hurt(5)
      sick(c,'give')
    })
    add('letDie','Agree to let him die at home',{group:room,hours:4,hint:'No further attempt to save him. His death is permanent.'},()=>death(c,'home'))
  }
  if(c.at==='coast'&&f.station){
    const pilot=c.done('sail:pilot')||c.job==='house'||f.boat||c.trait('sail')>0
    add('launch','Put off from the beach',{hours:2,group:coast,hint:'Bring him through the fever. A sailor, keeper of open doors or favour at the landing secures a free launch.',cost:pilot?{}:{coin:3}},()=>sick(c,'sea'))
  }
}
const afters={
  secret:['Our nights apart','I let him go on believing in the purity of our friendship. I let her go on believing it. Whichever one of them was looking at me I had a little private room reserved in my head for what I had been doing with the other.\n\nI have, at this advanced age, an excellent reputation. There are as many as six persons in the town willing to tell you how I came to have it.'],
  alone:['My own affairs','I went home by the long road, counting the milestones in the fashion of a person who has a very great deal of thought to keep off until it is safe to think it. At the last stone I turned and looked back.\n\nNobody. The gleam of a wet field. It will surprise you how happy I was to see it.'],
  together:['The divided house','Luc kept the rooms nearest the stair. The women who came in to do for him regarded me with a degree of suspicion which I found very much to my taste. Sabine acquired a little worktable with a secret drawer. I am the only one of us required to knock on every door.\n\nFor years I believed I had made an entirely new life. Then I heard the woman next door calling the people in to supper. She called three names, with exactly the same little intervals between them that I did.'],
  go:['Two on the road','We agreed not to settle anything until the sun was down. Within the hour I had disposed of half my possessions and acquired a second pillow. Our quarrel about the weight of that pillow has continued through several winters.'],
  widow:['The lesser bed','Sabine took a room with me. On the first night she sat in a chair with a book open on her knee and looked in my direction once or twice with an expression of the utmost astonishment. In the early hours she came to bed.\n\nYou will have heard hard things about us. I could tell you worse.'],
  faithful:['An appointment at Stillwater','The dead have a little landing quite out of sight of the houses. I go down in the evening. The old boatman is very discreet, the other callers have their own affairs and Luc has given up wearing that dreadful blue coat.\n\nIf I should be found there some morning in the water I beg you to have the kindness to remember it is a difficult step down.'],
  household:['The narrow chair','I put the little chair as close as I could to the fire. I should like to be able to say I took care of them for the rest of their lives. There was a year, and a bad one, in which I could not even turn my head on the pillow and it was they who cared for me.\n\nI have had to alter my ideas of happiness more than once.'],
  open:['Their separate lives','She took the good sheets and he the pillows. What a thing it is, to have undone with an hour of decent temper the work of half their people for three generations.\n\nShe wrote from the islands in the spring. The letter was for both of us, for economy, and I was obliged to ask him in to hear it. He had brought a little cake and a surprise for the dog.'],
  left:['Two on one shore','We stood up on the boat as long as they would let us. The woman on the bank had both hands over her ears. I thought that I could not cry any more, until I saw her with them up like that.\n\nI have kept the paper they brought me from the house in the Cantons. I unfold it carefully. I put it where I can see the hand.']
}
export function finish(c,k){
  const f=c.f
  f.outcome=k
  f.chapter='after'
  f.epitaph=afters[k][0]+'. '+(k==='faithful'?'Luc waits for me at Stillwater.':k==='go'||k==='widow'?'I can ask for a little of our time together on the road.':'I still have a key to the room at the Fox.')
  c.mark(k,afters[k][0])
  c.mark('end','Finished my account of the wedding')
  c.give('vowLeaf')
  if(f.saved==='cut')c.give('vowStar')
  c.log(afters[k][1]+(k==='go'?'\n\nThe name on the second pillow is '+name(f)+'.':'')+'\n\n'+(singer(c)?'I have never again taken money for speaking a vow I should have liked to hear addressed to me.':'I folded up Adela’s pages with my own account. There is room at the end of it still for my name.'))
}
export function decide(c,add) {
  const f=c.f
  const choice=(k,title,hint)=>add('end'+k,title,{group:end,hours:1,hint:hint+' Ends this account.'},()=>finish(c,k))
  if(f.chapter==='grave'&&c.at==='still'){
    if(!f.over){
      add('boat','Take Luc his glass of water',{group:end,hours:1},()=>{
        f.over=true
        c.log('He was standing with his feet in the river. He wanted me to come down to where the water would come over the tops of my shoes so I should have to give them to him. Oh my heart, I had forgotten the malicious little glint that he got in his eye at the beginning of a pleasure!\n\n“Tell Sabine she was free that first morning,” he said. “She could have gone at any time.”\n\nAnd having given me that for her he asked quite seriously if I could arrange to come again.')
      })
      return
    }
    if(f.want===1&&f.spoke==='yes')choice('faithful','Promise to meet him here again','Keep an assignation with the dead.')
    if(f.spoke==='yes'&&!f.want)choice('widow','Go home to Sabine','Take a room together.')
    if(f.boat||f.spoke==='kin')choice('left','Take the boat all the way across with Sabine','Leave the old country as friends.')
    choice('alone','Give his message and go my own way','Make a life apart.')
  }
  if(f.chapter==='sea'&&c.at==='coast'){
    if(!f.said){
      add('beach','Sit down with them on the shingle',{group:coast,hours:1},()=>{
        f.said=true
        c.log('We agreed each to say aloud the words that the other two remembered.\n\n“'+word[f.word][1]+'”\n\n'+
          (f.testimony==='truth'?'At the end we said very softly, all together, “For so long only as both shall desire it.”':f.testimony==='ash'?'I could have given them the name of the woman I had seen in the arcades. I thought of the pieces of white paper and held my tongue.':'Somebody was missing from our little party. We had all been conscious of it for years.')+
          '\n\n'+(rancour(f)?'We could speak to the sea, all three of us, very clearly. There was a difficulty in speaking across the little distance of the space between two hands.':jealous(f)?'A single word from me now and the whole thing might come crashing down. I looked at '+name(f)+' and put the tips of my fingers against my eyes.':'Then Sabine got up and dusted the back of her skirt and said she would like to have things settled before supper.'))
      })
      return
    }
    if(jealous(f))choice('secret','Say nothing of the affair','Keep the secret. Nobody leaves tonight.')
    if(f.spoke==='yes'&&!rancour(f)&&(remove(f)||f.saved==='name'||f.published==='told'))choice('go','Ask '+name(f)+' to go away with me','Tell the other spouse, then leave as lovers.')
    if(f.spoke==='kin'||f.spoke==='no'&&f.roof)choice('household','Take the little chair','Stay in the house as family.')
    if(f.peace&&f.roof&&f.spoke==='yes')choice('together','Risk living together','Keep all three names on the door.')
    if(f.testimony==='truth'||f.saved==='name'||f.sanctuary)choice('open','Give each their freedom','Part the household without taking a lover away.')
    choice('alone','Leave them to it','Give up my place in their lives.')
  }
  if(f.chapter==='after'){
    round(c,add)
    concert(c,add)
  }
  if(f.chapter==='after'&&(!f.reunion||f.reunion<=c.hour)){
    const k=f.outcome
    const whom=k==='widow'||k==='go'?name(f):k==='faithful'?'Luc':'the house'
    if((k==='faithful'&&c.at==='still')||k==='go'||k==='widow'||(!['faithful','go','widow'].includes(k)&&c.at==='inn'))add('reunion','An hour with '+whom,{group:end,hours:1,hint:'Once a day. Receive a small remembrance and recover 8 health.'},()=>{
      f.reunion=c.hour+24
      c.heal(8)
      c.give(k==='faithful'?'vowSeal':k==='go'||k==='widow'?'vowLace':'vowLatch')
      c.log(k==='faithful'?'His hand is colder at the first meeting than it seems through the rest of the evening. I have had him lay it on my forehead when I am hot.':k==='go'||k==='widow'?'I came back to the pile of packs and found '+name(f)+' asleep with a hand on the very place I intended to put my cheek.':'The catch on the door lifts very easily after all these years. A little shake of dust from the curtain. Someone setting out two cups in the room below.')
    })
  }
}
