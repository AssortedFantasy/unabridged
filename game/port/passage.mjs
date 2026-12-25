import {weather} from '../weather/climate.mjs'
import {friend,bond,move,work,social,money,here,west,close,price,stable,addOnce} from './town.mjs'
import {cast,companion,settleHere,namesOf,schedule} from './faces.mjs'

// Passage contracts last until used. A cancelled berth cannot strand a family.
// f.ready lists passengers who independently decided to resettle.
// f.sailing is the crossing in progress, including its freight, crew and damage.
export function book(f,k,back=false){
  if(!f.ready.includes(k))f.ready.push(k)
  if(back)f.homeward.push(k)
}
const routeNames=['In the Roads','The Long Swell','The Bank','The Deep Crossing','Off the Bar']
const passages=[
  ['A boy in the bow pays out a piece of string with a knot in it every ten feet. He sings out the depth as the knots pass under his fingers.',
    'The harbour slides out of sight behind the headland. A little black shape on the last rock goes on waving a handkerchief long after anyone can recognise the face.'],
  ['The water is the colour of the inside of an oyster. Each time the bow comes up it is dragging a white blanket of foam behind it.',
    'Three ships outward bound, the tops of the sails above the horizon like teeth. When you see them again you are well under the same sky.'],
  ['At the edge of the bank an ocean of very clear water ends in a line of mud. The mud is moving quickly to the north.',
    'A school of small fish comes up silver on the lower side of the hull, all pointing towards the last patch of sunlight.'],
  ['A man opens a trap in the bottom of a barrel and a rope with a little iron bell on the end runs through it. By nightfall there is still rope to spare.',
    'The man at the wheel asks everybody to be quiet. A voice comes up through the water, counting very steadily in a language you have never heard.'],
  ['Land before the bow. A tree and a church and a little crowd of people reduced by distance to a stain on the stone.',
    'The bed straw goes over the side and for almost an hour you can tell where the boat has been by the birds.']
]
const manifests={
  fruit:['Wooden cases of dates','Light',5,13,'The straps have bitten into the lids. The bottom layer is sweet and almost liquid.'],
  flint:['Gunflint and chalk','Light',9,22,'The chalk for the children is all the way at the bottom. It comes up grey and hard as flint.'],
  linen:['Hospital linen','Gate',5,13,'One clean white sheet for every bed. The inspector unrolls a bolt and holds it up against the morning.'],
  type:['A box of letters','Gate',9,22,'Each piece of type has been packed in a hole of its own in a square of felt. They have sent over two alphabets.']
}
export const eligible=(c,k=here(c))=>c.f.ready.filter(id=>west(schedule(c.f,id)[0])===west(k))
const bounds=c=>c.f.laws.open?3:2
const deposit=c=>Math.max(1,5-2*Number(c.f.permit)-Number(c.done('sail:inquest'))-Number(c.f.mission))
const pending=c=>c.f.reserved.length
const fares={
  hand:['Sign on as crew','No fare. Earn 6 coin after arrival. Start with no rations.'],
  ordinary:['Take a hammock','One ration in the common hold.'],
  cabin:['Take a cabin','Three rations and two extra points of hull. One extra freight space.']
}
const cost=(c,id)=>id==='hand'?0:price(c,(id==='cabin'?11:5)-Number(c.f.laws.open)+Number(c.f.laws.wage))
const until=c=>(6+8-c.time%8)%8
const knowsSea=c=>c.done('sail:charted')||c.done('tide:packet')||c.trait('sail')>=2
export function berthScene(c){
  const f=c.f
  return 'Next departure in '+until(c)+'h. Sails at 06, 14 and 22. '+(west(here(c))?'East to Weighwater.':'West to Dar Light.')+
    ' Reserved · '+(namesOf(f.reserved)||'none')+'. Waiting · '+(namesOf(eligible(c).filter(k=>!f.reserved.includes(k)))||'none')+'.'
}
function launch(c,id){
  const f=c.f,k=west(here(c)),t=c.hour+until(c)
  const crew=companion(c,'oar')||knowsSea(c)
  f.sailing={
    to:k?'Gate':'Light',id,leg:0,food:{hand:0,ordinary:1,cabin:3}[id],
    timber:id==='cabin'?8:6,wet:0,hold:[],friends:[...f.reserved],deck:crew,
    space:(id==='cabin'?3:2)+Number(c.trait('haul')>=2),
    launch:t,trust:0,stopped:false,variant:Array.from({length:5},()=>c.rand(2)),lost:false
  }
  f.reserved=[]
  c.move('portSwan')
  close(f)
  c.log('The Lesser Swan comes to the berth. The first mate collects half a dozen handkerchiefs from people who want a particular person on the other side to know they are coming. You have five watches at sea.')
}
export function berths(c,add){
  const f=c.f,ok=west(here(c))===west(f.bookedAt||here(c))
  for(const [k,[label,hint]] of Object.entries(fares)){
    const n=cost(c,k)
    add(k,label,{group:'Book passage',hours:until(c),hint:hint+' Leave in '+until(c)+'h.',
      cost:n?{coin:n}:{},disabled:!ok&&pending(c)?'Release the reservations on the other shore.':undefined},()=>launch(c,k))
  }
  for(const k of eligible(c)){
    if(f.reserved.includes(k))continue
    const waived=f.letters.includes(k)||f.laws.open&&friend(f,k)>=3
    const n=waived?0:deposit(c)
    add('book'+k,'Book '+cast[k].name,{group:'Travelling together',hint:waived?'Sponsored passage.':'Good until used. Tickets are transferable back to the owner, without refund.',
      cost:n?{coin:n}:{},disabled:pending(c)>=bounds(c)?'No more passenger places.':undefined},()=>{
      f.reserved.push(k)
      f.bookedAt=here(c)
      if(!f.letters.includes(k))f.letters.push(k)
      c.log('A little blue slip for the trunk and a second one for the traveller. Both are marked '+cast[k].name+'.')
    })
  }
  if(pending(c))add('cancel','Return the slips to the passengers',{hours:0,group:'Travelling together',hint:'They keep their paid passages. Book again without charge.'},()=>{
    f.reserved=[]
    c.log('The steward leaves the corner unclipped. Their places on the waiting list are safe.')
  })
  if(f.visits>0&&c.has('portWings')&&!pending(c))
    add('skip','Sail on the master’s ticket',{hours:32+until(c),hint:'Fast passage alone, no cargo or passenger events.'},()=>{
      const k=west(here(c))?'Gate':'Light'
      close(f)
      c.move('port'+k)
      c.log('Thirty-two hours in the pocket of an old sail. You wake with the line of the rope across one cheek.')
    })
}
const weatherAt=c=>{
  const r=c.f.sailing
  return weather(c,(r.to==='Gate')===(r.leg>=3)?'coast':'jade')
}
const danger=c=>{
  const w=weatherAt(c),r=c.f.sailing
  return Math.max(1,[1,2,2,3,1][r.leg]+(w.storm?2:w.wet||w.wind>=4?1:0)-Number(r.deck))+Number(r.hold.length>=3)
}
const watchCost=c=>c.f.sailing.id==='hand'?6:5
const allowance=r=>r.cart?19:38
function cargoClock(c,r){
  if(!r.hold.length)return ''
  const h=r.launch+allowance(r)-c.hour
  const left=h+'h left'+(r.cart?', +4 per lot if caught':'')
  return ' '+(r.cart?'Post cart':'Freight')+' · '+(h<0?'late, −4 coin per lot':left)+'.'
}
export function seaText(c){
  const r=c.f.sailing,w=weatherAt(c)
  return routeNames[r.leg]+' · watch '+(r.leg+1)+'/5. '+passages[r.leg][r.variant[r.leg]]+
    '\n\n'+w.kind+' · '+w.direction+' wind '+w.wind+' · incoming water '+danger(c)+'. Hull '+r.timber+' · bilge '+r.wet+'/5 · rations '+r.food+' · cargo '+r.hold.length+'/'+r.space+'.'+cargoClock(c,r)+' Shipmates '+(namesOf(r.friends)||'none')+'.'
}
// Called after the clock advances, including the fifth watch and any modifiers.
export function finish(c){
  const f=c.f,r=f.sailing
  const late=c.hour-r.launch>allowance(r)
  c.move('port'+r.to)
  f.visits++
  for(const k of r.friends){
    settleHere(c,k,!f.homeward.includes(k))
    f.homeward=f.homeward.filter(a=>a!==k)
    f.ready=f.ready.filter(a=>a!==k)
    f.letters=f.letters.filter(a=>a!==k)
    f.landed.push(k)
    bond(f,k)
    move(f,cast[k].seat)
    c.log({
      nia:'Ia kneels on the stone and says her daughter’s name. The girl takes a pair of black shoes out of her bag. “These are the ones I had on when you left.”',
      ia:'There are two people waiting on the harbour wall, a woman in a sleeveless coat and a girl almost as tall as the woman. Ia looks at neither for a moment. She is watching their two shadows become one on the wet wall.',
      oro:'Oro’s farm for the first week is a sack of red grain in the corner of the works yard. He turns it over every morning.',
      fara:'Fara gathers the smallest of her possessions under one arm. Her whole house has come to less than the fee for a second bag.',
      ad:'Ad steps out with the little strutting walk of a man who has paid for his own passage. He comes back for his other shoe.',
      sen:'They are already building the door on the white fields. Sen greets his uncle with the first of three long embraces.',
      ben:'At the back of the welcoming crowd Lord Clay is standing by himself. One of the little wooden horses from his desk is visible in his hand.',
      ray:'He knows at once which way the river runs under the houses. He tells you, quite calmly, that he has missed even the smell of it.',
      mis:'The first thing Missa does is find a place where the eyes of the dead will be out of the sun.',
      set:'He has been promising himself this walk for ten years. He has to stop three times on the first short stretch uphill.',
      vez:'Vez sends the trunk of books ahead on a little cart. There are enough volumes to start a school on the stairs of the exchange.',
      nel:'The first person to help with the bag is one of the men from the hospital. He tells Nel where the old slip used to be.'
    }[k]||'A name is called on the steps and a hand goes up. '+cast[k].name+' is home.')
  }
  if(r.hold.length&&r.cart){
    if(late)c.log('Two wheel ruts shine in the mud. The carter has gone on with the mail. Your freight goes into storage at four coin a lot.')
    else{
      c.mark('postcart','Caught the Strait post cart')
      c.log('The carter has one foot on the step. He holds it there until the last case is aboard. Four extra coin a lot for the fast passage.')
    }
  }else if(r.hold.length&&late)c.log('Over thirty-eight hours out. The warehouse deducts four coin a lot.')
  for(const key of r.hold){
    const [, , ,gross,line]=manifests[key]
    const left=gross+(late?-4:r.cart?4:0)+Number(f.permit)-Number(f.laws.open)*2
    money(c,left,line)
  }
  if(r.id==='hand')money(c,6,'Your wages are counted out by the stone.')
  if(r.trust>=2){move(f,'hand');bond(f,'rack',2)}
  if(!r.lost){
    f.clean++
    if(f.clean===3){
      c.give('portWings')
      c.log('The captain signs the master’s ticket. From now on you can sleep through a passage when travelling alone.')
    }
  }
  if(r.to==='Light'&&c.mark('west','First sight of the Tarsan cliffs'))c.log('You stand in a different country. The first thing you notice is that the gulls know exactly where to stand to be fed.')
  if(f.landed.length>=4)c.mark('crossing','Brought four people to new homes')
  c.log('The passenger book closes. A dock dog has been counting the new smells with its nose in the air.')
  f.sailing=null
}
function advance(c,mode){
  const r=c.f.sailing
  let incoming=danger(c)
  if(mode==='bail'){
    incoming-=3+Number(work(c,'blade','might')>=3)
    r.trust++
  }
  if(mode==='trim'){
    incoming--
    r.timber-=Number(work(c,'wild','sail')<4)
  }
  if(mode==='sound') incoming-=2+Number(work(c,'lore','sight')>=4)
  if(mode==='sit'){
    r.trust++
    for(const k of r.friends)bond(c.f,k)
    if(social(c)>=3)incoming--
    c.log('A little boy gets out the clay animals he keeps in a shoe. A farmer shows him which ones will live in the same field.')
  }
  if(mode==='cast'){
    c.give('fish',companion(c,'fish')?3:2)
    r.food++
    c.log('You hang a pair of little fish over the rail and let them beat the wood until they are still.')
  }
  if(mode==='eat'){
    r.food--
    r.timber=Math.min(8,r.timber+2)
    incoming-=4
    r.trust++
  }
  r.wet=Math.max(0,r.wet+incoming)
  if(r.wet>5){
    r.timber-=r.wet-5
    r.wet=4
    c.log('You put the whole company to the pumps. The deck works up and down. You lose timber.')
  }
  if(r.timber<=0){
    r.lost=true
    r.timber=4
    r.wet=0
    r.hold=[]
    c.log('Everything on the foredeck, including your cargo, goes in the sea. The hands put a spare sail against the hole and lash a door over it. Your people are safe.')
  }else c.log('Bilge '+r.wet+'/5. Sound timber '+r.timber+'.')
  r.leg++
}
export function sail(c,add){
  const r=c.f.sailing,d=watchCost(c)
  const act=(k,label,hours,hint)=>add(k,label,{group:'Stand a watch',hours,hint},()=>advance(c,k))
  act('bail','Man the pumps',d,'Keep out 3 water, or 4 with blade and might totalling 3.')
  act('sound','Sound for a safe lane',d-1,'Keep out 2 water, or 3 with lore and sight totalling 4.')
  act('trim','Carry extra sail',3,'Keep out 1 water. Costs 1 timber unless wild and sailing total 4.')
  act('cast','Set a fishing line',d+1,'Gain fish and a ration, take the full sea.')
  if(r.friends.length)act('sit','Stay with the passengers',d,'Improve every travelling friendship. With 3 heart and speech keep out 1 water.')
  if(r.food>0)act('eat','Feed an extra watch',d,'Spend 1 ration, keep out 4 water and recover 2 timber.')
  if(c.has('portBun')||c.has('bread')){
    const item=c.has('portBun')?'portBun':'bread'
    add('pack','Add bread to the watch chest',{cost:{[item]:1},group:'Purser',hours:0},()=>{
      r.food+=item==='bread'?1:2
      c.log('The deck boy reports '+r.food+' spare rations.')
    })
  }
  if(!r.leg){
    for(const [k,[name,from,buy,pay]]of Object.entries(manifests))if(from!==r.to)
      add('freight'+k,'Take '+name,{cost:{coin:buy},hours:0,group:'Purser',hint:'Base pay '+(pay+Number(c.f.permit)-2*Number(c.f.laws.open))+' coin intact. '+(r.cart?'Catch the cart for 4 extra or lose 4.':'After 38 hours lose 4 coin.')+' Three lots add one water each watch.',disabled:r.hold.length>=r.space?'Full':undefined},()=>{
        r.hold.push(k)
        c.log('The weight is shifted until both rails lie level. The mate takes your mark on the manifest.')
      })
    if(r.hold.length&&!r.cart&&c.hour-r.launch<=4)
      add('cart','Promise the freight to the post cart',{group:'Purser',hours:0,hint:'Replace the 38h deadline for every lot. Arrive within 19h of sailing for 4 extra coin per lot. Miss it and lose 4 per lot. Extra sail takes just 3h per watch.'},()=>{
        r.cart=true
        c.log('The signalman hangs a red coat from the yard. At the next headland another red coat goes up. Somewhere across the Strait a boy goes to fetch the horses.')
      })
  }
  if(!r.stopped&&r.leg===2)add('boat','Go down to the upturned skiff',{group:'In the water',hours:4,hint:'Stop for survivors. Give up 1 timber and risk late delivery.'},()=>{
    r.stopped=true
    r.timber=Math.max(1,r.timber-1)
    r.trust++
    c.xp('heart',2)
    if(c.mark('skiff','Turned back in the middle of the Strait')){
      c.give('portCompass')
      c.log('There are two men sitting on the keel, long past waving. One is holding a little compass out over the water in a frantic effort to keep it dry. When he comes aboard he gives it to you, saying only that it is not to be trusted.')
    }else c.log('There is nobody with the boat. The mate makes you stand by while he writes down the number and the colour of the paint.')
  })
}

