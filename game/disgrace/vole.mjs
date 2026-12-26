import {folk,owner,taste,hand,clerk,job,steal,act,menu,page,target,prop,tongue,trophies,id,stolen} from './common.mjs'

// Lord Vole's debt is personal to a clerk. Other crooks meet him because he
// caught them at work. Never assume somebody has chosen both past and job.
export function opening(c,a){
  const f=c.f
  if(f.heard||!clerk(c))return
  let cue=''
  if(a.id==='wear:pathCoat')cue='Something alive at the nape of your neck just swallowed a pin.'
  else if(a.id==='rest')cue='You wake with somebody’s hot ear pressed to your breastbone. Somebody is checking you for a pulse.'
  else if(a.id==='path:use')cue=({palm:'You find a second hand inside the same purse. It shakes yours very cordially.',barter:'Underneath the large seal on your papers a tiny face appears in the wax. It winks.',salt:'A noise in the parcel. Three brisk knocks and an intake of breath.'})[c.job]||'An odd sound behind you. Someone is applauding very softly.'
  else if(a.id==='bake')cue='You break the burnt edge off the last loaf. Every dog on the green turns its head towards you and says, in the same deep male voice, “A moment, if I may.”'
  else if(a.id==='key:turn'||a.id==='key:ask')cue='A small cold tongue comes out of the keyhole and wets the knuckle of your thumb.'
  else if(a.id.startsWith('buy:'))cue='With the change you receive a very small human tooth. It’s the one you spat onto the stones on the day they whipped you.'
  else if(a.id.startsWith('eat:'))cue='You take a second bite. There are teeth marks on the other end.'
  else if(a.id.startsWith('disgrace:')||!a.id.startsWith('go:')&&a.hours>0)cue='A particularly handsome man passes you going in the opposite direction. On your next step you walk straight into the back of him.'
  if(!cue)return
  f.heard=true
  c.log(cue+'\n\n“Very glad you’re still with us, '+c.name+'.” A man with a small black carnation steps out from behind your left shoulder. Before you see his face you hear the slow, uneven beat of his heart. You know it better than your own.')
  c.log('“You’ve had the use of my coat since they whipped you. Now I want something dreadful in return.” Call on the stranger under Good company.')
}
export function seek(c,add){
  const f=c.f
  if(f.vow||!f.heard&&!stolen(f))return
  const call=act(c,add,'The black carnation')
  call('meet',clerk(c)?'Ask the stranger what you owe him':'Meet the gentleman who saw you at work','He wants a best man. No promise required.',()=>{
    f.vow='asked';f.post=[]
    c.log(clerk(c)?'“Valentine Vole,” he says. “A thousand apologies for the delay. I was in the side pocket for two years before I discovered how to get the flap up.”\n\nHe straightens his cuffs. In the space where he ought to have a shadow, a small black shape like a man leaning over a whipping post.':'A carnation is curling in the heat of a man’s breath at your shoulder. “Very workmanlike,” he says. “A little more surprise on the way out, perhaps. I’m Valentine Vole. May I have your ear? Just the one?”')
    c.log('“Tomorrow I marry Rosemary Quick. Tomorrow will wait. Her father left her the income from every unnecessary funeral in the country. Her husband is to have the hearse, the horses and all the money left over from the flowers.”')
    c.log('“There’s one stipulation. He must be an absolute pig. If he’s done a good turn in his life he goes down through the floor of the dining room. She married a man in March who once moved a snail off a hot path. We still hear him sometimes.”')
    c.log(clerk(c)?'“I was quite the little hero at your whipping. Heard you choke. Put my coat over your face. I need you to turn that kindness into a filthy trick. Think of what you owe me.”':'“I once gave a coat to a clerk in disgrace. A moment’s weakness. I need someone to steal the memory or else make a bloody good story out of it.”')
    c.log('“I shall be on Brackenford Green. Or if you’d rather sell me to my bride, she spends the morning at Orr Ferry looking at the husbands as they come off the boat.”')
    c.mark('vole','Met the man with the black carnation')
  },{hours:0})
}
const cons={
  horse:['Make him a recruiting officer','The man had a perfectly good reason for concealing the face in the stocks. That face was doing duty on the muster rolls of three mounted regiments. “Charming,” says Valentine. “Do we get the horses?”'],
  widow:['Make your whipping his funeral','A coat over the face of the deceased and a crown into the hand of the chief mourner. All along the line the money went first to you and then to him. You show him how to cry with his mouth open.'],
  church:['Make him the saint’s accomplice','The coat carried the confession. You were supposed to swallow the silk on which it was written. “I should have made it a good deal smaller,” he says with a look of alarm.']
}
const schemes={
 palm:['Take the good deed out of his pocket','As he tells you about it a little lump moves from the middle of his chest to the pit of his stomach. You fish it out under his belt. A split second of yourself, doubled up at the blow. He has quite forgotten what he was going to say.'],
 barter:['Sell his kindness to the highest bidder','The bid comes from a lady who has recently taken to breeding greyhounds for fur. You have seldom heard anyone spend twelve coins with such sudden, heartfelt relief.'],
 salt:['Arrange a substitute for the beating','“Why else should you have covered the face?” you ask. “There was a parcel sewn into the shirt. You couldn’t let them see there wasn’t a whole person in it.” Valentine, to his credit, turns green at once.']
}
function rehearse(c,add){
  const f=c.f,g=act(c,add,'A suitable lie')
  if(!f.post.includes('green')){
    g('walk','Observe the remains of the whipping post','Any past or profession. Find an evil motive.',()=>{
      f.post.push('green')
      c.log('A short post by the troughs where the donkeys rub themselves. The wood is quite thickly studded with the coins they used to throw. The part everyone wanted a piece of was the cloth that stopped a man screaming.')
      c.log('Valentine holds up a square of bloodstained linen. “Could I have been selling it? How perfectly awful. A strip of cloth, then. You show me where to cut.”')
    },{hours:0})
  }
  if(f.lie)return
  function yes(k,extra=''){
    f.lie=k;c.log(extra+' The trick will pass at the wedding. Valentine slips you the name of the inn in Lorn where the family have taken the whole ground floor.')
    c.xp('guile',2)
  }
  if(f.disgrace){
    const [name,line]=cons[f.disgrace]
    g('old',name,'Tie Valentine to your own first fraud. Keep a blackmail letter.',()=>{
      yes('old',line);f.pressure=true
    })
  }
  if(job(c)!=='cell'){
    const j=job(c),[name,line]=schemes[j]
    g('new',name,'Your calling gives you a way in. '+({palm:'Take his golden memory and a key to the hearse.',barter:'Take twelve coin.',salt:'Leave a live surprise in the cake.'})[j],()=>{
      yes(j,line)
      if(j==='barter')c.give('coin',12)
      if(j==='palm')c.give('disBell')
      if(j==='salt')f.cake=true
    })
  }
  if(f.post.includes('green'))g('rag','Sell holy rags from the post','Set up shop with a little cloth. Five coin for your trouble.',()=>{
    c.give('coin',5)
    yes('rag','By the time the afternoon crowd has thinned you have sold the shirt off a man’s back twice and his prospective bones at a guinea an inch.')
  },{cost:{cloth:1}})
}
function bride(c,add){
  const f=c.f,g=act(c,add,'The woman in yellow')
  if(!f.rose){
    g('rose','Point out a likely husband to Rosemary','She has already had twelve. Learn the other half of the proposition.',()=>{
      f.rose=true
      c.log('“That one? No. He had a boy with a harelip put out on the road and then took the trouble to keep the dog. It was that last little bit.” She blows a raspberry at the boat. Three gentlemen take off their hats.')
      c.log('“Valentine has a catch in his heart,” she says. “Every seventh beat it’ll miss a stroke. I mean to have it set in a brooch. If you can get him through the first two courses I can get him through the floor on the third.”')
      c.log('“Bring me anything that’s been close to somebody’s heart or in a man’s pocket. I’ll have the band strike up as he falls. Half the coach money for you.”')
    },{hours:0})
    return
  }
  if(f.bargain)return
  const gift=trophies(c)[0]
  if(gift)g('promise','Promise her the groom','Give '+prop(gift)+'. Gain her help at dinner and the chance to betray him.',()=>{
    f.bargain=true
    c.log('She puts it in her mouth to mark it with her teeth. “One doesn’t like to be cheated. Not on a big day.”')
  },{cost:{[id(gift)]:1}})
  g('ring','Put a stone on the engagement','A gem secures her help in place of a stolen prize.',()=>{
    f.bargain=true
    c.log('She sets the stone in an old socket of her jaw. There are a great many rings about her person and very few of them on her fingers.')
  },{cost:{gem:1}})
  if(f.lie)g('tell','Sell her the exact lie','Eight coin and her help. The band will expose the lie. Saving Valentine now takes 12 infamy. Irrevocable.',()=>{
    f.bargain='sold';c.give('coin',8)
    c.log('She writes it down in her little book and tears the page into small squares for the band to play. “The music will follow his story right up to the point of departure.”')
  })
}
const props={
  market:['Rent a pair of uncles','Two great rosy men at the back of the wedding party. They know “For he’s a jolly good fellow” as far as the adjective. In place of the missing word they can reliably produce a very convincing sob.','Add one infamy without losing a course.',{coin:3}],
  woods:['Teach a wolf to applaud','Three days’ work for a regular beast master. The wolf had a career on the stage before she retired. She gives you the slow clap the first time you try the bit about the magistrate.','Add two to any cruel gesture.',{bread:1}],
  coast:['Steal a gull’s appetite','As the bird goes for your bait throw the little hood over its head. It’s an old spell. Take the hood off and put it away. At supper the first person to wear it will start stealing food.','Start a food fight at dinner.',{fish:1}],
  gaolHouse:['Hire a professional mourner','The mourner shuts himself in a wardrobe to find his pitch. In half a minute the paint is coming off the door in long curling strips.','Add one infamy without losing a course.',{}],
  knLoft:['Borrow a battalion of wedding guests','The sergeant gives you a severe look. It is very clear where you must be in relation to his men when they begin firing the rice.','Stop the clock for an extra course.',{}],
  heistDen:['Put the dress on the wrong person','The old woman agrees to be the bride for as long as it takes the real bride to take a running start at the carriage. She has been in that dress since it went out of fashion.','A second way to steal the wedding carriage.',{}],
  spire:['Arrange a drop from a great height','A young man with a bright red nose picks a balcony eight floors up. “Into water or just deep straw?” You leave off the last word in your answer.','An extra charge of mischief at dinner.',{rope:1}]
}
export function courtship(c,add){
  const f=c.f,k=c.at
  // :pall leaves the original wedding and every theft on the record.
  if(k==='free'&&['fail','drop'].includes(f.ending)&&!f.pall){
    const price=f.loot+(f.ending==='drop'?30:4)+(f.bargain==='sold'?8:0)
    act(c,add,'Under the wedding floor')('pall','Buy thirteen unnecessary funerals',
      'Give up the wedding payout, including silver and any fee for selling the lie. Bring Valentine and twelve husbands out alive. They’ll take one stool in Patience’s case together.',()=>{
        f.pall=true
        c.log('“I’ve been thinking about the income from unnecessary funerals,” you tell Rosemary. “What would you take for one where nobody died?”\n\nShe lets you have the lot for exactly what you got out of the wedding. You have to make up the little heaps on the table in front of her.')
        c.log('They come up the back stairs in order of seniority. The fellow who moved the snail has a fine set of horns by now. He puts the tips of two fingers on the hot boards before he lets it out of his breast pocket.\n\n'+
          (f.ending==='drop'?'Valentine stops by the door. “I thought I heard you give the sign.” You say you did. He waits quite a long time for the rest of your excuse.':'Valentine takes off his hat. Another man puts his hand up out of the hole and asks for it back.')+
          '\n\nThe thirteen of them agree to speak for you at meetings, on the understanding that they are unanimously opposed to whatever has just been said.')
        c.mark('pall','Brought thirteen husbands to their own funerals')
      },{hours:4,cost:{coin:price}})
  }
  if(!f.vow||f.ending)return
  if(k==='green')rehearse(c,add)
  if(k==='quay')bride(c,add)
  if(props[k]&&!f.post.includes(k)){
    const [label,line,hint,cost]=props[k]
    act(c,add,'Wedding arrangements')('prop',label,hint,()=>{
      f.post.push(k);c.log(line)
    },{cost})
  }
  if(k==='free'){
    if(f.lie&&f.course===0)act(c,add,'At the reception')('join','Enter the wedding as best man','The feast waits if you leave. Make Valentine look a bigger swine than any of the guests.',()=>{
      f.course=1;f.table=[0,1,2,3];f.clatter=0;f.loot=0;f.favours=[]
      page(f,'feast')
      c.log('The inn at the foot of the stairs is lit by six hundred candles, each one stolen from a different corpse. In the middle of the table a gold hearse with a roof of whipped cream. Below the groom’s chair, in a square of new wood, a black iron ring.')
      c.log('He rises and you tell your lie. Rosemary smiles with all her jewellery showing. “Now for the speeches.”')
    },{hours:0})
    if(f.course)menu(c,add,'feast','Go back to the wedding','Humiliate the guests or let the floor open.','At the reception')
  }
}
const guests=[
 ['Aunt Hem','a notorious beauty','vanity','One of her two chins is a pearl. The other is indignant.'],
 ['The creditor','a man with a velvet rope','greed','He has his right hand buried in the model hearse up to the wrist.'],
 ['Rosemary’s first husband','an unexplained noise under the boards','fear','At each clink of a glass the little hatch in the floor opens an inch.'],
 ['The maid of honour','an expert on the groom','spite','She has quoted his last love letter on the ribbons in her hair.']
]
const course=['','The soup','The boar','The wedding cake','The cheese cart']
const cut=f=>f.post.includes('knLoft')?4:3
const required=f=>f.bargain==='sold'?12:9
const sitting=f=>f.table.map(n=>guests[n][0]).join(' → ')
const front=f=>guests[f.table[0]]
const guest=f=>front(f)[0]
const played=(f,k)=>f.favours.includes(k)
const spent=f=>f.favours.filter(x=>!x.startsWith("used")).length
const count=f=>f.post.includes('spire')?4:3
export function feastScene(c){
  const f=c.f
  if(f.page!=='feast')return
  const goal=required(f)
  if(f.course>cut(f))return (f.bargain==='sold'?'The band sings the story exactly as you sold it. By the last verse even the footmen know where you lied. ':'The band holds a note. ')+'Valentine’s hand is halfway into the model hearse. Infamy '+f.clatter+'/'+goal+' · table money '+f.loot+'. Rosemary looks at you. A long, perfectly unnecessary pause.'
  const [who,role,vice,line]=front(f)
  return course[f.course]+' · course '+f.course+'/'+cut(f)+' · infamy '+f.clatter+'/'+goal+' · table money '+f.loot+' · distractions '+(count(f)-spent(f))+'.\n\n'+
    sitting(f)+'. '+who+', '+role+' · '+vice+'. '+line+'\n\nOne insult per course. The next guest then steps up. '+(f.bargain==='sold'?'The band knows your lie. ':'')+'At '+goal+' infamy the groom inherits the carriage. Distractions cost no course. Your thefts from the table pay out at the end.'
}
const jokes={
 vanity:['Propose a toast to the original teeth','Valentine holds his wineglass under the chair. The footman crawling round to clink it finds the old set in a saucer. The applause is rather longer than the speech.'],
 greed:['Serve the money in a tureen','By the time the fourth diner gets a ladleful of hot silver the first has discovered how little a coin is worth with all the king’s features melted off.'],
 fear:['Have the boar sit up','The suckling pig turns in the midst of its apples, gives a formidable wink and asks in a tender falsetto for Mother. The man at the carving board needs three hands to put down the knife.'],
 spite:['Read out the genuine love letters','The handwriting is the groom’s. Three women and one of the coachmen begin reciting the words with you. Every one of them has been promised the same cottage.']
}
function actUp(c,key,n,money,line){
  const f=c.f
  f.loot+=money;f.clatter+=n
  c.log(line+' +'+n+' infamy. '+money+' coin for the bag.')
  f.course++
  if(f.table.length>1)f.table.push(f.table.shift())
}
function finish(c,key,line,prize,cash){
  const f=c.f
  f.ending=key;page(f,'here')
  c.give('coin',f.loot+cash);c.give(prize)
  c.xp('guile',3)
  c.log(line+'\n\n'+(f.loot+cash)+' coin and '+c.item(prize).name+'.')
  if(key==='drop'||key==='fail')c.log('Thirteen knocks under the floor. After a short interval, one more. “Sorry,” says Valentine. “Still adding myself in twice.”')
  c.mark(key,'A wedding to remember · '+({marry:'the villain of the piece',drop:'an unexpected vacancy',take:'the carriage thief',double:'a divided heart',fail:'a very fine funeral'})[key])
}
function end(c,add){
  const f=c.f,actn=act(c,add,'The happy couple')
  if(f.clatter>=required(f)){
    actn('marry','Raise the glass to Valentine','He keeps the carriage. You take twenty coin and the evening suit.',()=>{
      finish(c,'marry','The ring in the floor comes up in the porter’s hand. Absolutely nothing happens. For the first time in her life Rosemary shows a trace of uncertainty. “I believe I’m going to enjoy myself.” They are three streets away before the innkeeper discovers the spoons have gone.','disGold',20)
    })
    if(f.pressure||f.lie==='palm'||f.post.includes('heistDen')||f.shame>=3)actn('take','Drive off with the wedding carriage','Cheat both of them. Claim the fastest hearse in the country.',()=>{
      finish(c,'take','You fold up the back of the carriage with the pair of them already inside it and pull the release as the horses go into a canter. You get the wheels and six thoroughbreds. They get a small upholstered room in the heart of the busiest intersection in Lorn.','disWheel',12)
    })
  }else{
    actn('fail','Put your hands behind your back','Let the groom fall. Keep the golden bell clapper.',()=>{
      finish(c,'fail','There is a little knock at the door. “Come in,” says Valentine. The floor does so. His top hat hangs a moment at the height of a respectable citizen, then follows him down. A young fellow from the stables gets up to play the funeral march. You put the bell out of commission as you pass.','disBell',4)
    })
    actn('again','Pay to rewind the organ','Start dinner over. Forfeit the table money. If broke, wash the plates instead.',()=>{
      f.course=1;f.favours=[];f.table=[0,1,2,3];f.loot=0;f.clatter=0
      c.log('All six hundred candles draw a long black breath. The cook stands on a chair to push the steam back into the stockpot. A second chance.')
    },c.has('coin',2)?{cost:{coin:2}}:{hours:3})
  }
  if(f.bargain)actn('drop','Give Rosemary the sign','Go through with the betrayal. Thirty coin and her hatpin.',()=>{
    finish(c,'drop','At the first note of the private tune the band goes up on its toes like a line of dancers. The groom goes down. In the sudden silence Rosemary reaches through your lapel to pin something to your shirt, and you feel the point of it exactly over your heart. “Next time I expect you to make more of an effort.”','disBride',30)
  })
  if(clerk(c)&&(f.bargain||f.clatter>=required(f)))actn('double','Pull him inside the coat again','Keep the heart you once heard. Twenty-four coin. A dangerous new travelling companion.',()=>{
    finish(c,'double','“I think we’ve misunderstood one another,” you say. You turn the coat over his head as he once did for you. He goes down to the size of a little blue knot on the lining. For a long time after that you can feel the two heartbeats trying to outpace one another. Once a day, on the inside of the coat, a fresh red carnation.','disVole',24)
  })
}
export function feast(c,add){
  const f=c.f
  if(f.page!=='feast'||f.ending||c.at!=='free')return
  if(f.course>cut(f))return end(c,add)
  const target=front(f)[2],g=act(c,add,'Make a scene')
  const [label,line]=jokes[target]
  g('insult',label,'Aim at '+guest(f)+' · +2 infamy and 1 coin.',()=>actUp(c,target,2,1,line))
  g('spoon','Empty the family silver into your lap','+1 infamy and 9 coin.',()=>actUp(c,'greed',1,9,[
    'You catch the spoons as the bowls go by. The last has a little soup in it. You feel it go all the way to your ankle.',
    'The chair groans and the music covers it. The second fork on the left is a little too long for comfort.',
    'They send round a little silver pair of tongs for the sugar roses. You leave the roses and take the tongs. It catches on with the other guests.',
    'You get a good grip on the edge of the tray. The cheese goes on round the table by itself.'
  ][f.course-1]))
  const article=trophies(c).find(k=>taste(k)===target)
  if(article)g('ruin','Produce the '+prop(article).toLowerCase(),'Spend the stolen prize on a matching guest. +5 infamy and 5 coin.',()=>{
    actUp(c,target,5,5,'“Perhaps you can explain,” you begin. '+guest(f)+' cannot. '+folk[article][4]+' They try to pay you to put it away. You take the money, then pass it round.')
  },{cost:{[id(article)]:1}})
  const j=job(c)
  if(!played(f,j)&&spent(f)<count(f)){
    const [label,text]={
      palm:['Swap the rings with the cook','“I hear you’re marrying the head of the household,” you tell the cook. He has the order read out in front of the soup. “Which head?”'],
      barter:['Put up the bride for a subscription','“A single participant need not take up the whole offer,” you explain. The first nine hands up are members of the clergy.'],
      salt:['Untie the small parcel under the table','At the sound of the first little feet the women lift their skirts. At the sound of the second lot the men lift the table.'],
      cell:['Circulate the household accounts','You read the names of the women under Maintenance to a slow, appreciative tapping on the table. Halfway down the list the bride asks you to go back and repeat the names of the men.']
    }[j]
    g('speech',label,'An insult from your calling. +4 infamy and 3 coin. Costs one distraction.',()=>{
      f.favours.push(j);actUp(c,j,4,3,text)
    })
  }
  const trick=act(c,add,'Distractions')
  if(spent(f)<count(f)){
    trick('turn','Send this guest to the foot of the table','Move the next guest up. Spend one distraction.',()=>{
      f.table.push(f.table.shift());f.favours.push('turn')
      c.log('A chair scrapes hard enough to leave pale curls of wood on the boards.')
    },{hours:0})
    if(f.clatter>=2&&!played(f,'theft'))trick('watch','Take advantage of the applause','Spend one distraction for six extra coin.',()=>{
      f.loot+=6;f.favours.push('theft')
      c.log('Six nice heavy pieces come away under your cuff. One has the toothmarks of its last owner.')
    },{hours:0})
  }
  for(const [k,n,name,line] of [
    ['woods',2,'Call for a round of applause','Midway through the slow clap the wolf changes her mind and goes for the priest.'],
    ['coast',3,'Put the hood over Rosemary’s head','Six hands go in to retrieve the bride. Four come out with boots on. The gull contemplates the destruction from a cornice.'],
    ['salt',2,'Cut the bottom layer of the cake','A great many sharp little teeth work their way up through the cream.'],
    ['market',1,'Have an uncle disown the groom','The two men get up at once and sing into each other’s faces.'],
    ['gaolHouse',1,'Ask for a moment of silence','The mourner stands on a chair and slowly takes the room apart with a single note.']
  ])if((f.post.includes(k)||k==='salt'&&f.cake)&&!played(f,'used'+k)){
    trick('call'+k,name,'+'+n+' infamy. Once per sitting. No course lost.',()=>{
      f.clatter+=n;f.favours.push('used'+k)
      c.log(line)
    },{hours:0})
  }
}
