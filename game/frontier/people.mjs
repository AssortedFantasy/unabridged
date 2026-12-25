// A deed is a letter of introduction. No off-map NPC is taken out of another
// adventure. These are their compatriots and apprentices. Future unlisted
// letter writers get a name and trade from the origin plus its first mark.
import {you,world,job,plus,give,hand,pool,clip,loyal,memory,record,wet,name,code,spend,tab,list,net,speed,adj} from './basin.mjs'
import {cap,siteName} from './ground.mjs'
export const trades={
  guard:['Watchman','Two defence here.','tower','The mason asks for a bell at the rear gate as well. The last men home are never the ones with free hands.'],
  grower:['Gardener','Two extra food locally.','garden','A crooked row of green comes up in the bed nearest the privy. The next row gets some of the same manure.'],
  pilot:['Lighterman','Protect production from flooding. One salt when wet.','boat','All through winter someone has been teaching the smallest children to swim under a roof.'],
  runner:['Messenger','An extra order for the state while employed.','horse','No one who has ridden for three days wants to sit at a desk. There is a lectern in the stable now.'],
  wright:['Wheelwright','Build roads here without cane. One cane per working roll.','yard','You see a new sort of wheel go by below the window, very light and nearly silent.'],
  healer:['Nurse','Treat all sick guests in this acre and restore local trust.','chapel','The sick no longer have to walk through the main square on the way to be examined. A little lane runs behind the huts.'],
  scout:['Ranger','Reveals two rings of land and warns of approaching enemies.','tower','The ridge lines fit together on the tracing. A low point in one is always a high point on the next.'],
  clerk:['Clerk','One clue per roll. Helps research a nation’s claim.','school','The children sit two to a stool with the same register turned sideways between them. Half the parish learns to read upside down.'],
  smith:['Gunsmith','One free shot per roll.','mill','The balls cast this week are all exactly the same weight. A little black bag of rejects goes down to the fisherfolk for sinkers.'],
  singer:['Orator','One voice each roll. Helps secure a peaceful handover.','hall','The new verses run two beats short on the last line. It leaves just enough time to swear at the magistrate.'],
  factor:['Broker','Two extra silver if road-connected.','hostel','A line is cut in the stable door for the length of cloth that will buy a winter’s lodging. Three small children test their height against it.'],
  delver:['Digger','One ore per roll. Improves mines during a siege.','pit','The shaft comes down precisely on the mark drawn a month before on a board set in the drift below.']
}
const origin={
  local:['Suve','grower','The middle of the lake was a black dot on my father’s maps. I want to put my thumb there.'],
  local2:['Arlen','wright','I had a share in a ferry until the bank went out from under the mooring. Now I can make you a very good cart.'],
  local3:['Drum','guard','I was the last watch in a town that slipped under the ice. The wall stayed up a long time afterwards.'],
  after:['Minor Sev','clerk','In Aul they charge a little more for green ink. It is very difficult to get the colour of life right.'],
  angle:['Daisy Gill','pilot','The Orr is tight enough in the upper reaches to lie down and feel both banks with your toes.'],
  arena:['Rye Small','runner','A ball player needn’t retire. Give me a summer to win the boys over.'],
  atlas:['Gannet Low','scout','We put a hole in every map where the chain passed out of sight. I have packed needles and thread.'],
  bar:['Lark','singer','I used to ask people coming out of court to repeat the best bits. It is a way of getting an education.'],
  below:['Thaw','delver','A harmless looking sketch on the wall of a cellar. I followed it for the best part of three years.'],
  brew:['Len Plum','factor','I boiled my first beer in the Blue Pottle laundry on a Sunday between washes. The head on it!'],
  cards:['Seven','clerk','The turn of a card is very ordinary in itself. You watch the ends of the fingers.'],
  cloth:['Miniver','factor','If a town can keep two colours of wool sorted through a long wet winter I can make its fortune.'],
  colony:['Pin','scout','A whole city once lived under my chopping block. For months I thought I was going deaf.'],
  core:['Perrin','grower','You will laugh, coming from Brackenford. I miss the mud more than the water.'],
  crag:['Tamsin Slack','runner','Two boots in my pack for a flat road. On a cliff face I have always gone barefoot.'],
  deep:['Widow Teal','delver','I still go to sleep listening for the drum. I have not laid eyes on the cage in nine years.'],
  dream:['Amba','healer','There was a narrow bed between my bed and the wall. I took to warming it each night.'],
  engineer:['Rafe','wright','A country built on a moving back has to take the strain in the joints. So does a country built on mud.'],
  exchange:['Psella','factor','Once in the Twelve Yards I sold a claim to a debt that had never been incurred. Not for very much, mind.'],
  feast:['Ben Curd','grower','A cook learns to judge the temper of a house by what gets left in the pan.'],
  fen:['Miri Candle','healer','I cut my hair in the fen and left half of it by a lamp. I think it is still growing.'],
  fire:['Carmine','guard','When the fire heads uphill, get yourself under a lip of earth. I am the one who will get you out again.'],
  flora:['Peat Joe','grower','The plain yellow flower you passed on the verge yesterday? I can give you three different cheeses from that.'],
  gaol:['Grebe','smith','The first tool they let me have was a file with no teeth. I cut them in with a piece of my belt buckle.'],
  guild:['Dolly','runner','I went round the world looking for a post and they kept me in the yard, taking names.'],
  hall:['Rove','healer','I had my own girl at Hare’s End between two births I was seeing to. I like to have a lot on.'],
  heist:['Penn','scout','It is remarkable how far you can get with a clean apron and your arms full of plates.'],
  history:['Cousin Eck','delver','They gave me the bones to wash and told me I would get used to it. I never did.'],
  host:['Kettle','guard','They gave us the front rank because all of us were owed money. I would like to be paid up front.'],
  hound:['Flint','scout','The old dog could find a coin in a hayrick if you had held it in your mouth.'],
  hunt:['Mercy Red','scout','The trick to the Long Kennel is to let the young huntsmen find out who runs it in their own good time.'],
  inn:['Oakum','factor','I can hear when a barrel is down to its last three cups. Ask the folk at the Firkin.'],
  key:['Sister Fie','guard','Once a dead knight’s boot came to the back door and kicked it until I gave it a polish.'],
  kin:['Medlar','healer','The hand I learnt to set belonged to a woman three times my age. She held my other hand to steady it.'],
  kite:['Hollin','runner','A penny cloth will lift you in a gale, and the dearest silk put you down in a midden.'],
  letter:['The Short Post','runner','On the island leg a bag might arrive before the letter in it was written. Best to charge on delivery.'],
  library:['Tett','clerk','No dust comes off a book of verdicts. Somebody is always in to see one.'],
  lists:['Aster','guard','I was very good at the boards as a girl. At my age you have to see where the other fellow will be tomorrow.'],
  logic:['Kip','wright','I can make a latch that only opens on the third try. For a while I had orders coming in every day.'],
  loop:['Postern','singer','Every time I sang the welcome in Little Sunday I put an extra name in at the end.'],
  marrow:['Cob','healer','You can lean on an old rib in Ard and feel the weight of the world lift off for a little while.'],
  mask:['Wren','factor','I washed a thousand windows in Twelve Towers before I saw a family sit down to supper.'],
  mirror:['Hess','clerk','One of me stayed behind the glass. She has the better hand.'],
  monk:['Ino','guard','The House of Weight taught me to put one foot on the right stone. The other follows readily enough.'],
  moth:['Berk','scout','When you sleep keep a shirt outside the blanket. The little one needs a place to perch.'],
  nomad:['Jere','runner','The smell of the grass sea changes before a storm. Bitter as the roots, and then quite sweet.'],
  pack:['Juniper','scout','When the pack came through the fold they knew me. I found that rather more frightening than the teeth.'],
  pair:['Lela','singer','A wedding guest can get through the gates of both houses carrying a sharp knife. I cut the cake.'],
  path:['Pol Cross','wright','At home they said I would have to pick a trade by midsummer. I went north to put it off.'],
  plot:['Marta','grower','I brought a little of the soil from Mallow End. You can have some next year.'],
  press:['Halfpenny','clerk','Small type travels faster. Once we set the entire Little Gull on a sheet you could swallow.'],
  ranch:['Earl','runner','At Cross Sticks my father kept a chair at each end of the fence so he could talk to the neighbours without leaning.'],
  rat:['Thimble','delver','The Little Flood taught me to build with the current. The big one will show us if it worked.'],
  reef:['Ochre','pilot','On the stair you go down as the water goes up, and turn at the first cold touch on the ear.'],
  road:['Reed','factor','When the Five Mouths disagree with one another I take a day off.'],
  sail:['Blue Tom','pilot','My first commission on the Pear Sea was for a bucket of black sand. The purchaser lived on a beach.'],
  school:['Hale','clerk','The little bell at St Virga’s makes my ears hurt. I bought it at auction in case I ever forget the sound.'],
  shrine:['Eul','singer','I know the words that let a sworn person take a little rest from a vow.'],
  silk:['Alder','factor','The good merchants at the Ninth Daughter remember my debt to the last half-crown. I am glad someone will remember me.'],
  song:['Fennel','singer','They still use my grandmother’s insults on the White Steps. The good ones are difficult to translate.'],
  speech:['Strike Kit','singer','In a crowd I like to look for the person listening with their mouth open. That will be the next speaker.'],
  spy:['Bee Minor','scout','I got so good at the imitation I had to listen to my brother to remember how we spoke.'],
  stage:['Orange','singer','I played every sort of animal on the quay, from a white horse to a bit of a fish.'],
  study:['Page','clerk','A tutor at the Western College sent me north with a jar and no instructions. I am making a close study of jars.'],
  tide:['Nell Foam','pilot','I used to race the Knife Tide to the end of the point. Once was quite enough, really.'],
  tower:['Sana','singer','A curse at the foot of the tower might arrive as a prayer by the time it reached the top.'],
  vault:['Stone Bee','smith','I am a gate dwarf from Smallbeer. Look at the edge of this penny. My own work, all the way round.'],
  village:['Rusk','healer','I carried news in Malt End for so long I had to leave the village to get any of my own.'],
  void:['Samphire','runner','I have travelled with nothing under my feet for so long I get a little dizzy on grass.'],
  weather:['Blue Eve','scout','The Weather Yard paid me a copper for every inch of rain. Once I could not lift the money.'],
  wheel:['Dace','wright','I am very nearly certain the crown’s wheels were round when I fitted them.'],
  winter:['Larkspur','grower','My mother counted out the oats in winter. I can still tell you the weight of a meal in grains.'],
  words:['Jem','clerk','I can decline a noun in the local manner and a proposal of marriage in six languages.'],
  wyrm:['Dross','smith','A dragon’s shed tooth will take a good edge if you cut against the grain.']
}
export function candidates(c) {
  const done=new Set(c.f.people.map(p=>p.key))
  const out=['local','local2','local3'].map(k=>[k,'The basin'])
  const seen=new Set(['frontier'])
  for(const [id,mark] of Object.entries(c.state.marks)) {
    const key=id.split(':')[0]
    if(seen.has(key))continue
    seen.add(key);out.push([key,mark.title])
  }
  return out.filter(([k])=>!done.has(k))
}
function originOf(k) {
  if(origin[k])return origin[k]
  const n=Array.from(k).reduce((a,b)=>a*3+b.charCodeAt(0),1)>>>0
  return [['Dell','Tessa','Moss','Ilar','Salt','Abel'][n%6]+' '+k[0].toUpperCase()+'.',Object.keys(trades)[n%12],
    'The road is open again. You put in a word for me once. I should like to work a little of that off.']
}
export const apt=p=>p.gone?'abroad':p.sick?'sick '+p.sick:p.sworn?'settled':'guest'
export const hands=(f,k)=>f.people.filter(p=>p.role===k&&!p.gone&&!p.sick&&f.land[p.tile].flag===you).length
export function rollPeople(c) {
  const f=c.f,roads=net(f),out=[]
  for(const p of f.people)if(!p.gone) {
    const i=p.tile,h=f.land[i]
    if(h.flag!==you){p.gone=true;out.push(p.name+' has fled. Recall at a friendly acre.');continue}
    if(p.sick){p.sick=Math.max(0,p.sick-1-hand(f,i,'healer'));continue}
    p.age++
    if(h.site===trades[p.role][2]) {
      p.lesson++
      if(p.lesson===2)out.push(p.name+' seeks a permanent place at '+code(i)+'.')
    }
    if(p.role==='scout')for(const j of adj[i])for(const k of adj[j])f.land[k].known=true
    if(p.role==='healer')loyal(h,1)
    if(p.role==='pilot'&&wet(f,i))plus(f.bag,'salt')
    if(p.role==='factor'&&i in roads)plus(f.bag,'silver',2)
    const kind={wright:'cane',clerk:'clues',smith:'shot',singer:'voice',delver:'ore'}[p.role]
    if(kind)plus(f.bag,kind,p.sworn?2:1)
    if(p.sworn&&h.loyal<7)loyal(h,1)
    if(h.siege&&c.rand(5)===0)p.sick=2
    if(!p.sworn&&p.age%4===0) {
      if(f.bag.silver)f.bag.silver--
      else {p.gone=true;out.push(p.name+' leaves for want of wages.')}
    }
  }
  return out
}
export function roster(c) {
  const f=c.f,p=f.people[f.member]
  if(f.page==='guest')return [
    p.name+' · '+trades[p.role][0]+' · '+apt(p)+' · '+p.age+' rolls · last home '+name(f,p.tile)+'. '+trades[p.role][1],
    '“'+originOf(p.key)[2]+'”',
    p.sworn?trades[p.role][3]:'To settle, work two rolls at a '+plansName(trades[p.role][2])+'. Progress '+Math.min(2,p.lesson)+'/2.'
  ].join('\n\n')
  if(f.page==='letters')return 'Letters of introduction · '+candidates(c).length+'. Each distinct adventure with a deed can send one new worker. A guest takes one silver every fourth roll until settled.'
  return 'Current acre · '+pool(f,f.i).length+'/'+cap(world(c))+' beds. Choose a worker to move here, swear in, recover or retrain. Settlers need land flying your colours.'
}
const plansName=k=>siteName({site:k})
export function settle(c,add) {
  const f=c.f,h=world(c),i=f.i
  const why=h.flag!==you?'First hold this ground':pool(f,i).length>=cap(h)?'No beds. Build a Charter house.':''
  const kind=f.page
  if(kind==='letters') {
    const letters=candidates(c)
    for(const [k,text] of letters.slice(f.skip,f.skip+6)) {
      const [name,role,line]=originOf(k)
      spend(c,add,'invite'+k,name+' · '+trades[role][0],'Letters',{grain:1},text+'. '+trades[role][1],()=>{
        f.people.push({key:k,name,role,age:0,lesson:0,tile:i,sworn:false,gone:false,sick:0})
        f.member=f.people.length-1;f.page='guest';c.log(name+' comes over the edge of the hill carrying a single bundle. “'+line+'”')
        c.xp('heart')
      },{disabled:why})
    }
    flip(add,f,letters.length)
    tab(add,f,'people','Residents','','Households',{skip:0})
    return
  }
  if(kind==='people') {
    tab(add,f,'letters','Invite a settler',candidates(c).length+' letters including residents of the wider world.','Households',{skip:0})
    for(const [j,p] of f.people.entries())if(j>=f.skip&&j<f.skip+6)
      add('guest'+j,p.name+' · '+trades[p.role][0],{group:'Residents',hours:0,hint:code(p.tile)+' · '+apt(p)+'. '+trades[p.role][1]},()=>{
        f.member=j;f.page='guest'
      })
    flip(add,f,f.people.length)
    return
  }
  tab(add,f,'people','Residents','','Households',{skip:0})
  const p=f.people[f.member]
  if(p.tile!==i||p.gone)spend(c,add,'moveguest','Bring '+p.name+' here','Households',{grain:1},'Assign to this acre.',()=>{
    p.tile=i;p.gone=false;c.log('A little cart follows the messenger home. It is piled to twice the height of the driver.')
  },{disabled:why})
  if(p.gone||p.tile!==i||h.flag!==you)return
  if(p.sick)add('heal','Dress the wound',{group:'Households',cost:{herb:1}},()=>{p.sick=0;c.log('A hot poultice and a little sleep. '+p.name+' can work again.')})
  if(!p.sworn) {
    if(p.lesson>=2)spend(c,add,'swear','Give permanent tenure','Households',{voice:1},'No more wages. Improves loyalty and some yields. Trade becomes permanent.',()=>{
      p.sworn=true;h.pop=Math.min(8,h.pop+1);loyal(h,2)
      record(f,p.name+' settles as '+trades[p.role][0]+' at '+h.name+'.',i)
      c.log(trades[p.role][3]);c.xp('heart',2)
      if(f.people.filter(q=>q.sworn).length===6)c.mark('tenure','Granted six families permanent tenure in Plover Basin')
    })
    if(h.site==='school')for(const [key,[label,hint]] of Object.entries(trades))if(p.role!==key)
      spend(c,add,'retrain'+key,label,'guard grower pilot runner wright healer'.includes(key)?'Outdoor school':'Town school',{clues:1},hint+' Reset tenure progress.',()=>{
        p.role=key;p.lesson=0;c.log('The old tools go on a hook behind the door.')
      })
  }
}
export function flip(add,f,count) {
  if(f.skip>0)add('earlier','Previous six',{group:'Pages',hours:0},()=>{f.skip-=6})
  if(f.skip+6<count)add('later','Next six',{group:'Pages',hours:0},()=>{f.skip+=6})
}
