import {bond,friend,loc,site,move,ward,tongue,understands,social,here,addOnce,west,food,route,close} from './town.mjs'
import {lifeAddress,introduction,followup,occupation} from './lives.mjs'
// Schedule = night, morning, afternoon, evening. The first entry is also
// the address of record. Recruitment perks are tied to the person's trade.
const cast={}
function person(id,name,job,l,seat,trade,likes,track,voice,quiet){
  cast[id]={id,name,job,l,seat,trade,likes,track:track.split(' '),voice,quiet}
}
export const trades={
  hand:'A pair of hands. Shorter shifts at the Rope Walk and better pay.',
  fish:'Knows the grounds. Brings an extra fish at market and on the Strait.',
  pen:'Writes a clear hand. Help at the press and with language lessons.',
  cook:'Knows the oven. An extra portion from the common pot.',
  oar:'Sea legs. Less water over the gunwale on a crossing.',
  court:'Has the ear of the chair. Counts as extra support on a council vote.',
  field:'Farm experience. Moves an extra measure of silt in the White Quarter.',
  nurse:'Keeps a night watch. The hospital pays double for tending its beds.'
}
person('ia','Ia Len','seamstress','osi','table','pen','cloth','Kitchen Works Works Stairs',
  '“Back home I could tell you the name of a girl by the way she stitched the end of a cuff. Here they all sign their name in exactly the same place and sew as fast as they can.”',
  '“My daughter had her first tooth while I was in another country. The letter said they kept it in a box for me. I wrote back not to make me a present of a rotten tooth. Now I wish I’d kept quiet.”')
person('ava','Ava Finch','rooming-house keeper','orr','table','cook','fish','House House Market Kitchen',
  '“One month you have too many cooks, next month you have a whole crew and not a hand among them knows how to get into a crab.”',
  'She shows you an old scrap of paper headed Money they owe me. Each name has one or two crosses against it. “I like to see which ones went on to do better.”')
person('nel','Nel Basket','night lighterman','orr','hand','oar','oil','Bank House Gate Bank',
  'His head is down on a pile of sacking. When you ask if he is awake the ear you can see goes bright red.',
  '“Used to be I’d wake up on the water and listen for my father’s oar. Now my little girl sleeps in the bows and I listen for my own.”')
person('toma','Toma Silk','hospital steward','orr','lamp','nurse','herb','Chapel Chapel Hill Kitchen',
  '“The sisters put the beds on the cold side. The cold side has the nicer windows. That was some time ago, when the houses opposite had gardens.”',
  'She turns the blue sleeve inside out. The lining is very smart. “Twenty-two years I’ve been waiting for them to say I can go back to wearing my good dress.”')
person('cole','Dame Cole','widow and shipowner','orr','keel','court','ink','Hill Bank Court Hill',
  '“Every name I give a ship is a name I once expected to give a child. Believe me, I’ve taught quite a few of them how to swim.”',
  'She has kept her husband’s list of people to see in the event of his death. “It was thoughtful of him to put his mistress first. She’s a clever woman with money.”')
person('vez','Vez Inar','bond clerk','mar','keel','pen','salt','Hill Court Bank Press',
  'He slips a lead weight under the corner of his work. “In Mard a wife can own a ship without ever having to acknowledge that there is a sea.”',
  '“My father sold his law books to get me across. Then I used what was left of the passage money to buy them back. He had a fine straight hand and wrote on just about every page.”')
person('darm','Darm Halfpenny','rope spinner','orr','hand','hand','bread','Lane Mill Mill Lane',
  '“A turn in the wrong direction makes a rope fit to hang pictures from. And you have to use very little pictures.”',
  'When he puts down his pipe you see the yellow marks on the two teeth he holds it between. “I saw the whole town from the top of a mast once. Only time I ever knew which side of the river I was on.”')
person('sen','Sen of the Bow','contract hand','osi','hand','hand','cloth','Kitchen Mill Bank Market',
  'He shows you a bit of pale iron in the palm of his hand. “A finger guard for a fellow with fingers twice the size of mine.”',
  '“I’d like to make a door. Stand it up in a house, see if it swings. A rope goes round and round you for weeks and in the end it leaves the country.”')
person('lise','Lise Dow','fish dealer','orr','hand','fish','salt','House Gate Market Lane',
  'A board across two tubs. She takes little slanting cuts behind the gills. “Wherever you get off the ship there’s always work for somebody who doesn’t mind the smell.”',
  '“It was my brother who went to school. He’s been sending his eldest round here to pick up the sums they do there. I’d be glad if they’d send round the master instead.”')
person('quin','Quin Hail','journeyman printer','orr','hand','pen','ink','Press Press Press Stairs',
  'He turns the little piece of metal over. “It’s the capital W. We had the lower part of the city spelled wrong in a whole run of baptism slips.”',
  '“My voice goes when I stand up to say anything. All my life I wanted to be in a business where it wouldn’t signify. Three times they’ve asked me to speak for the workers.”')
person('sa','Sarra Nine','well mistress','orr','table','nurse','oil','House Lane House House',
  '“I know what every baby born in this yard weighed at a week. It was a condition of the trust that we kept the scales in working order.”',
  'She knows perfectly well which two men have been taking water away to sell. She also knows how long it is since the older of the two was allowed on a ship.')
person('idel','Idel Sand','colour mixer','mar','hand','hand','herb','Lane Works Market Works',
  '“The red in this town has a proper stink to it. I am the first to admit it. But see how it does this when you wet it.” A deep purple runs across the wool.',
  'She snips the corner off her apron. “My mother taught this to seven people and they all took it to seven different places and called it after her. You can ask for Renn red in every shop from Dar to the inland sea.”')
person('ova','Ova Cross','dock constable','orr','keel','court','bread','Gate Gate Bank Chapel',
  '“No knives out on the quay. If the parcel won’t open on its own, take it to a public table.”',
  '“I used to take a bribe if they were going to be fined anyway. Then I got to wondering who I was taking it off. Nobody argues about the law with their luggage in the gutter.”')
person('pete','Petrel','lamplighter','orr','lamp','oar','oil','Lane Chapel Stairs Gate',
  'A thin man with a considerable reach. On the end of the pole is a small blue flame shielded by two little sheets of horn.',
  '“There was a time I could go along the whole quay without the lamp catching. The wind would come in through the holes in the back. I had a wife then who could stop the wind with a word. ‘Enough.’ She was a ferrywoman.”')
person('una','Una Pool','public reader','osi','table','pen','bread','Kitchen Press Stairs House',
  'She is reading out the same six lines for the third time. The man with the letter says his wife would never use that word.',
  '“She’d written him a beautiful letter. I could imagine her sitting up all night waiting for somebody to leave her alone long enough to finish it. He ought to have been the happiest man in the world.”')
person('fox','Fox Tallow','factor','orr','keel','court','iron','Hill Hill Market Court',
  'He has two different pairs of cuffs. When he goes to see the men on the river he buttons on the frayed ones. “Everybody likes to feel you understand their circumstances.”',
  '“I had a red coat made with my first money. I put it on and went up and down the village fifty times in the rain. I’ve spent all the money since on keeping it a secret which village.”')
person('rose','Rose Dark','keeper of the oven','osi','lamp','cook','salt','Kitchen Kitchen Kitchen Chapel',
  '“When you get settled I’ll teach you to make soup my mother’s way. Until then you’ll eat the soup I can make with what I’ve got.”',
  'Every few weeks she buys a piece of very white sugar. “My old house had a white wall. In the evening it would get hot enough to sit against with your shirt off.”')
person('ad','Ad East','warehouse boy','orr','hand','fish','fish','Lane Market Works Mill',
  '“I get a little extra for carrying things that can get away. Ducks. Eels. Dead or alive you can’t keep an eel where you put it.”',
  'He would like to see a person his own age without the orange stripes of the carrying company on his back. He asks you what else there is to see across the water.')
person('jem','Jem Alder','older apprentice','orr','hand','hand','wood','Mill Mill Works Gate',
  'He has a yard of string with a knot at each end, and is measuring the distance from the first knuckle on his thumb to the second.',
  '“My mother put me to work at thirteen. I told her I’d bring home a chest for her linen when I was out of my time. She has the linen in a bag in the corner of the room. Newly washed every Monday.”')
person('sil','Sil Thread','singer','mar','table','cook','cloth','House Stairs Press Market',
  '“If you can read a page backwards you can sing a Mard round. Somebody should have told me that before I went into the choir.”',
  'She lays two fingers at the base of your throat and asks you to say her name. “There. That little movement is how I can still tell that you come from upriver.”')
person('lorn','Lord Clay','customs farmer','orr','keel','court','wine','Hill Court Hill Bank',
  '“These accounts are public. You may not touch them, but you may stand there as long as you like and observe me working on them.”',
  'He keeps a row of wooden horses behind the inkstand, each with one foot up. His son sent for them from beyond the water and the day he packed them was the day he learned of the fever.')
person('cara','Cara Tame','foundling nurse','orr','lamp','nurse','herb','Chapel Kitchen Chapel Chapel',
  '“People expect it to be terribly quiet in the hospital. The first thing they do in the morning is fight over whose turn it is to choose a story.”',
  '“I used to think I’d remember the faces. What comes to me is the way they laughed. I can stand at the door in the dark and get half their names right.”')
person('rack','Rack Reed','master of the packet','orr','keel','oar','rope','Bank Bank Gate Lane',
  '“There’s room for a fist between that rail and the water at high load. When I first went to sea it was the length of my arm.”',
  'He says on his first trip back from Tarsa they spent ten days off the headland waiting for a wind in. “Close enough to see somebody else thatching my roof.”')
person('ot','Otta Wood','sister of Saint Even','orr','lamp','nurse','bread','Chapel Court Chapel Stairs',
  '“The saint went hungry so her brothers could eat. She died at nineteen. I have always felt it was an invitation to ask what her brothers did next.”',
  'Sister Otta has received word of an order of women on the western coast who go down to the fish market with little scales to see nobody cheats the poor. She would like to know how they get on with the constable.')
person('dill','Old Dill','night porter','orr','table','fish','salt','Gate House Lane Kitchen',
  '“Don’t carry the two light ones. That big trunk will be all the lady cares to count when you get up to the cart.”',
  'He has a sister married to a clerk in the shipping office. The last page in the big book is blank so he will always have somewhere respectable to sit while he waits for work.')
person('nora','Nor of the Keys','western broker','mar','keel','court','ink','Hill Stairs Court Hill',
  '“It’s quite unusual to walk into a room and find another woman with the same seal. But there are three of us in Dar with the rights to a single chair.”',
  'She would like to know if she has acquired the eastern accent. Before she made her first journey she thought in the language of her house. She has dreamed whole nights since in the language of the counting room.')
person('tui','Tui Glass','night baker','osi','table','cook','wood','Kitchen Lane House Mill',
  '“The morning baker has the best of everything. I get to open the shutters and fill the place with flour.”',
  'She makes what was once a marriage loaf for ordinary dinners. “At home I’d need a bishop’s leave to put the two ropes of dough together.”')
person('ari','Ari Still','invalid soldier','osi','lamp','field','oil','Chapel Hill Chapel Lane',
  'He makes a good living patching wicker with one hand. “You need a steady knee and two or three teeth, really.”',
  '“The officer said it was possible I’d be entitled to land. I heard him tell the man in the next bed he’d probably be entitled to the same land.”')
person('nia','Nia Len','schoolgirl','osi','table','pen','bread','Hearth Palm Field Hearth',
  'She is old enough to keep a list of birthdays on the back of a wooden spoon. You get a brief look before it disappears up a sleeve.',
  '“If my mother and my aunt were here at once, it would save me writing the same thing twice. I’d have time to learn to do pictures.”')
person('aunt','Ren Len','water seller','osi','table','field','cloth','Hearth Field Jetty Palm',
  '“Pay me for the walk up the hill, you’re welcome to the water.” She wears two blue knots at the base of her neck to catch the weight of the pole.',
  '“It’s the little girl’s decision when she’s old enough. You tell her mother I’m doing the best I can to see she gets there.”')
person('lio','Lio Tom','keeper of the sluices','mar','hand','field','iron','Field Banker Field Cliff',
  'He takes a little wooden plate from the front of his coat and turns it over. A map of eighteen fields, the smallest no larger than a grain of rice.',
  'He can put his foot on a board and tell you whether the water below it is drinkable. He would be grateful if somebody told him what to do with this accomplishment when it all turns to salt.')
person('fara','Fara Tor','pottery carrier','osi','table','field','fish','Jetty Jetty Hearth Palm',
  '“My house had blue on the outside. Look where it broke. It goes all the way through.” She is selling bits of a wall to people coming off the ships.',
  '“You want to know if I’d stay here, you’ll have to tell me what’s going to be here. My boy would like a yard where he can have a dog.”')
person('oro','Oro Tor','tenant farmer','osi','hand','field','wood','Field Field Palm Field',
  'He lives in a turf house with the clean end facing the water. In the salt fields the clean end is always the one behind your back.',
  '“I came out to work my mother’s piece of land the summer she gave it up. I’ve known it thirty years now. It’s been good to me twice.”')
person('wey','Wey of the Steps','public notary','mar','keel','court','ink','Banker Palm Banker Light',
  'At the start of any negotiations he takes the pen out of its sheath and puts it down on the table. “To give us all some sense of where we are.”',
  'He has sealed eight thousand contracts. He has fought only one, to stop his first husband being sold for debt. He leaves it to you to work out where the husband is now.')
person('mis','Missa Bell','mourner','osi','lamp','nurse','oil','Hearth Hearth Cliff Jetty',
  '“You can pay for the water and the candles and so on. The time is my own. You can’t pay me for the time.”',
  'She pours out a little water into a wooden bowl. “I’d be glad of somebody to show the next bit to. It’s a heavy bowl when it’s full. You have to know where to put your hands.”')
person('set','Set Burn','grain captain','orr','keel','oar','salt','Light Cliff Light Jetty',
  '“I’d give the whole of this place for a ten-minute walk up the Orr. No offence. I grew up just where the bend comes under the church wall.”',
  'He has a child in every port, people say. “I have the same rather expensive child who likes to go before me and put the dinner down to my account.”')
person('ben','Benna Clay','student','orr','hand','pen','herb','Palm Light Hearth Cliff',
  'He has a pair of thick glass lenses screwed to the end of a stick. “My father used to hunt with these. They are very useful for watching a small animal without bothering it.”',
  '“I believe I’ve been dead back home for six months. There’s a fellow on the customs roll with the same name as me and he’s in the ground. I’d write but then they might want me back.”')
person('ko','Ko Amber','guide','mar','hand','fish','bread','Jetty Light Jetty Cliff',
  '“That’s the first place I take the pilgrims. There where the paint is coming away. The wall’s been the same height for four hundred years. There’s nowhere else in the world you can say that.”',
  'She takes out her hairpins one by one and straightens them in the salt. Until she was sixteen she thought nobody was allowed to leave this continent, which kept her quite happy until her seventeenth birthday.')
person('ray','Ray Beck','eastern exile','orr','table','cook','rope','Cliff Light Field Hearth',
  'He has a little iron pot on a fire. Whatever he is boiling smells very much of the inside of an old-fashioned ferry.',
  '“I have never regretted coming out. Only I gave the dog away and he came up to the launch to see me off. No other country in the world could have got that right.”')
person('east','Tavish Hoy','shipwright','mar','hand','hand','wood','Cliff Jetty Cliff Banker',
  '“On the eastern side I’m a shore hand. Here they call me the carpenter.” He shows you the underside of the boat where every tool in his shop has a place of its own.',
  'He once built two identical boats. “They were nothing alike after a week in the water. I think that’s the point at which the thing leaves my hands.”')
person('tea','Tea Blue','spice seller','osi','table','cook','salt','Palm Field Banker Jetty',
  'She puts a little dried pod in your hand and shows you the side that opens easily. The inside is lined with a rich dark velvet.',
  'She has a palmful of a spice that came over the mountains just before the war. “I’d give up selling if I cooked it. I’d have nothing left that I wanted to sell anybody else.”')
person('sol','Sol of the Arch','hospital scholar','mar','lamp','nurse','cloth','Hearth Hearth Palm Banker',
  'He keeps two wooden models of the human ear. One is painted with the names used in Tarsa, the other with the names used up the Orr.',
  '“The difference between me and a street magician is that when I put one cup on top of the other I have to be able to tell you where the bean is going.”')
export {cast}


// Transfers replace the schedule without erasing bonds. Migrants can move
// again. The seventh afternoon is a half-holiday for the entire town.
const resettled={
  nia:'House Press House Kitchen',ia:'Hearth Jetty Palm Hearth',ava:'Palm Jetty Palm Field',fara:'House Market Kitchen Market',oro:'House Works Mill Kitchen',
  sen:'Field Field Jetty Palm',ad:'Jetty Light Cliff Jetty',ben:'Lane Hill Chapel Lane',ray:'Lane Gate Kitchen Chapel',darm:'House Mill Court Kitchen',
  set:'House Bank Mill Chapel',vez:'Banker Banker Palm Cliff',mis:'Chapel Chapel Stairs Kitchen',nel:'Bank Lane Court Bank'
}
export function schedule(f,k){
  return f.moves[k]&&resettled[k]?resettled[k].split(' '):lifeAddress(f,k)||cast[k].track
}
export const namesOf=keys=>keys.map(k=>cast[k].name).join(', ')
export const starts=[0,6,12,18]
export const watches=['night','morning','afternoon','evening']
export function spot(f,k,h){
  const a=schedule(f,k),i=Math.floor(h%24/6)
  if(i===2&&Math.floor(h/24)%7===6)return a[0]
  if((f.deed||f.rent>h)&&f.housemates.includes(k)&&(i===0||i===3)&&!west(a[0]))return 'House'
  if(f.lockout==='standing'&&['sen','darm','jem'].includes(k)&&[1,2].includes(i)&&!west(a[0]))return 'Gate'
  if(f.garden==='open'&&k==='lio'&&i===3)return 'Field'
  if(f.vigil&&k==='mis'&&i===3&&!f.moves.mis)return 'Cliff'
  if(f.permit&&k==='ova'&&i===2)return 'Court'
  return a[i]
}
export function onsite(c,k){
  return c.f.company===k||spot(c.f,k,c.hour)===here(c)
}
export function local(c){
  return Object.keys(cast).filter(k=>spot(c.f,k,c.hour)===here(c)||c.f.company===k)
}
export function settleHere(c,k,yes=true){
  const f=c.f
  if(yes)f.moves[k]=true
  else delete f.moves[k]
  f.housemates=f.housemates.filter(x=>x!==k)
  if(f.company===k)f.company=''
  c.log(cast[k].name+' can now be found at '+schedule(f,k).map(site).join(' / ')+' (night to evening).')
}
export function companion(c,trade){
  return cast[c.f.company]?.trade===trade
}
export function crowd(c){
  const f=c.f,k=here(c),t=c.time
  const wait=6-(t%6)
  const next=Object.keys(cast).filter(x=>spot(f,x,c.hour+wait)===k&&x!==f.company)
  return 'Next watch in '+wait+'h · '+(next.length?namesOf(next):'the place empties')+'.'+(f.company?' With you · '+cast[f.company].name+'.':'')
}
export function directory(c,add){
  const f=c.f
  const show=(k,label,fn,hint='')=>add(k,label,{group:'Street directory',hours:0,hint},fn)
  if(!f.lookup){
    for(const key of Object.keys(ward))for(const w of [false,true]){
      const p=Object.keys(cast).filter(k=>cast[k].seat===key&&west(schedule(f,k)[0])===w)
      if(!p.length)continue
      show('list'+key+Number(w),(w?'Tarsa':'Weighwater')+' · '+ward[key],()=>{
        f.lookup={key,w}
        c.log(namesOf(p)+'. Your address follows you to the other side when you settle there.')
      },namesOf(p))
    }
    return
  }
  show('again','See other addresses',()=>{
    f.lookup=null
    c.log('The directory lists the four benches on both shores. Schedules begin at midnight.')
  })
  const {key,w}=f.lookup
  for(const k of Object.keys(cast)){
    const p=cast[k]
    if(p.seat!==key||west(schedule(f,k)[0])!==w)continue
    const now=spot(f,k,c.hour)
    add('find'+k,p.name+' · '+occupation(f,p),{group:w?'Tarsa':'Weighwater',hours:0,hint:site(now)+' · '+tongue[p.l]+'.'},()=>{
      f.track=k
      c.log(p.name+', '+occupation(f,p)+'. '+tongue[p.l]+' · '+ward[p.seat]+'. Bond '+friend(f,k)+'/7. '+starts.map((hour,i)=>watches[i]+' at '+site(spot(f,k,Math.floor(c.hour/24)*24+hour))).join(', ')+'. '+route(c,now)+' Every seventh afternoon people go home.')
    })
  }
}
export function tracker(c){
  if(!c.f.track)return ''
  const k=c.f.track,a=spot(c.f,k,c.hour)
  return cast[k].name+' · '+(c.f.company===k?'travelling with you.':site(a)+'. '+route(c,a))
}
function presents(c,k){
  const p=cast[k],sub=p.likes==='wine'?'gem':p.likes
  return food(c,[p.likes],[sub]).slice(0,2)
}
const favour={
  cook:['Help with the cooking','bread',4,'Someone very carefully ties the two ends of the biggest loaf back together. “It helps keep the inside fresh.”'],
  oar:['Help with the rigging','rope',2,'Two good lines, already bent to the ring. A clean dry coil is worth more than you get for it in this town.'],
  fish:['Ask what’s running','fish',4,'A little fine netting. You lift it by two loops of string and a whole family of fish comes up into the air.'],
  nurse:['Ask for a bed at the hospital','herb',3,'Hot water, a little cup of broth and an afternoon in a place where nobody minds if you sleep through a conversation.'],
  pen:['Ask for help with the letters','ink',3,'Together you write a dozen short letters to people you might never meet, telling them that somewhere some person they love is doing well.'],
  hand:['Work a double shift','iron',2,'There is a fine satisfaction in carrying a weight together. Each knows when it is time to shuffle the load from one hand to the other.'],
  field:['Ask for a bag of seed','portGrain',3,'Enough for three drills. You carry the bag up inside your shirt to keep it clear of the wet.'],
  court:['Speak for my petition','coin',8,'Two stools move apart. There is a place for you now at a small table. They take down your name very carefully.']
}
export function talk(c,add,k){
  const f=c.f,p=cast[k],n=friend(f,k),clear=understands(f,p.l)
  const act=(id,label,opts,fn)=>add(id,label,{group:p.name,...opts},fn)
  if(!onsite(c,k))return
  if(!f.met.includes(k)){
    act('hello','Introduce yourself',{hours:0},()=>{
      f.met.push(k)
      bond(f,k)
      c.log(p.name+' · '+p.job+'. '+(clear?p.voice:'You manage to exchange names. Your new acquaintance speaks '+tongue[p.l]+'. A grammar lesson or the right companion would help.'))
      if(clear)f.heard.push(k)
      introduction(c,p)
      if(f.met.length===12)c.mark('streets','Learned a dozen names on the Long Quay')
    })
    return
  }
  followup(c,add,p)
  if(!f.heard.includes(k)){
    act('interpret','Listen again in '+tongue[p.l],{hours:0,disabled:clear?undefined:'Learn five words, hire an interpreter or bring a bilingual friend.'},()=>{
      f.heard.push(k)
      bond(f,k)
      c.log(p.voice)
    })
  }
  const extra=c.has('portStew')
  if(!f.invited.includes(k))act('share','Share a meal',{cost:extra?{portStew:1}:{bread:1},hint:'Bond +2. A bowl from the kitchen makes three.'},()=>{
    f.invited.push(k)
    bond(f,k,extra?3:2)
    c.log(p.name+' breaks off the first piece and sets it down in front of you. By the end of dinner you know where '+p.name+' keeps the key when the door is locked.')
  })
  if(!f.gifts.includes(k))for(const id of presents(c,k)){
    act('present'+id,'Give '+c.item(id).name,{cost:{[id]:1},hours:0,hint:'A useful present for '+p.name+'. Bond +2.'},()=>{
      f.gifts.push(k)
      bond(f,k,2)
      c.log('There is a little ceremony of turning out pockets to find something to give in return. In the end you settle for being called by your first name.')
    })
  }
  if(n>=2&&!f.secrets.includes(k)&&clear){
    act('walk','Go for a walk together',{hours:social(c)>=4?1:2,hint:'Learn something private. Gain standing with the '+ward[p.seat]+'.'},()=>{
      c.log(p.quiet)
      bond(f,k)
      f.secrets.push(k)
      move(f,p.seat)
      c.xp('heart',2)
      if(Object.values(ward).every(v=>f.secrets.some(a=>ward[cast[a].seat]===v)))c.mark('trusted','Walked with friends of all four benches')
    })
  }
  if(n>=3&&clear&&f.company!==k){
    const special=k==='ia'?' Also interprets Osi.':k==='vez'?' Also interprets Mard.':k==='ava'?' Also adds one to your local heart and speech total.':''
    act('invite','Ask '+p.name+' to come along',{hours:0,hint:trades[p.trade]+special+' Replaces your current companion.'},()=>{
      f.company=k
      c.log('You agree to divide your work until one of you has to go home. '+trades[p.trade]+special)
    })
  }
  if(f.company===k)act('part','Part company',{hours:0},()=>{
    f.company=''
    close(f)
    c.log(p.name+' sets out for '+site(spot(f,k,c.hour))+'.')
  })
  if(n>=4&&!f.served.includes(k)){
    const [label,item,amt,text]=favour[p.trade]
    act('favour',label,{hours:2,hint:'A favour once from this friend. '+amt+' × '+c.item(item).name+'.'},()=>{
      f.served.push(k)
      bond(f,k)
      c.give(item,amt)
      if(p.trade==='nurse')c.heal(12)
      if(p.trade==='court')move(f,p.seat,2)
      c.log(text)
    })
  }
}
export const portrait=(c,k)=>{
  const p=cast[k]
  return p.name+' · '+occupation(c.f,p)+' · '+tongue[p.l]+' · '+ward[p.seat]+'. Bond '+friend(c.f,k)+'/7. Can use '+(p.likes==='wine'?'a gem':c.item(p.likes).name.toLowerCase())+'. '+trades[p.trade]
}

