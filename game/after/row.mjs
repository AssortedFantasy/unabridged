// Shared materials from Aul. The workshop uses the same selection and lining
// rules as Nell and Rusk. Satchel goods only become inventory after crossing.
import {bench,stock,benchInit} from '../marrow/kit.mjs'
import {weather} from '../weather/climate.mjs'

export const stockroom={
  afterSeed:stock('Pip of the dead','Plant in Hartwood for a tree that remembers its future.','seed fruit herb',5),
  afterMinute:stock('Minute in a bottle','Unstopper at the Cloth Market for a whole shift’s wages in an instant.','glass time',8),
  afterLung:stock('Spare breath','Keep for your next defeat or use to return Malt. Automatically spent at the inn when you fall.','charm remedy',17,'charm',{vigor:5,spirit:1}),
  afterCandle:stock('Tallow hand','A candle with five wicks. Use below Copper Delve or give to the displaced at Tarry Row.','wax fuel oil lamp',6,'offhand',{sight:2,warmth:1}),
  afterGold:stock('Burial leaf','Thin gold beaten from coins left on the eyes of the dead.','gold metal precious luxury yellow',11),
  afterGauze:stock('Widow’s lace','A strip of cloth with passages broad enough for a voice to get through.','silk fiber cloth textile',8),
  afterDust:stock('Red tooth powder','Scrub silver with it to see where the solder lies.','abrasive powder red pigment dye',4),
  afterTea:stock('Ferry tea','Leaf tea. It smells of the river on a cold morning. A comfort on both banks.','tea leaf herb food medicine',4),
  afterReed:stock('Old reed paper','Tough, and less susceptible to damp than the new rag paper.','material reed paper fiber',4),
  afterTile:stock('Ul roof tile','A little fired brick with a socket for the next one.','tile brick clay ceramic material',4),
  afterMask:stock('Face for a stranger','An ordinary face. A slight and persistent smell of bad soap.','garment mask',17,'head',{stealth:2,guile:1}),
  afterQuill:stock('Widow’s pen','Writes in brown ink, except when signing its own name.','tool feather',14,'tool',{lore:1,focus:2,speech:1}),
  afterBook:stock('Pocket almanac','A private guide to the river crossings.','paper book',15,'offhand',{lore:1,sail:1,luck:1}),
  afterCoat:stock('Washerwoman’s jacket','The sleeves come off at the shoulder. One is deep enough to conceal a bottle.','garment cloth waterproof',17,'body',{warmth:1,rain:2,stealth:1}),
  afterSash:stock('Clerk’s chain','Links as soft as bread. A stamp hangs from the end.','metal collar',25,'charm',{speech:3,heart:1}),
  afterMule:stock('Sumpter’s blanket','A patched blanket with pockets just behind the shoulder blades.','cloth bedding wool',21,'back',{haul:3,warmth:2}),
  afterSeal:stock('Signet of Ul','The old courts accept an impression without asking for the name of the wearer.','seal jewel brass',25,'hand',{guile:1,spirit:3,lore:1}),
  afterLetter:stock('An unsent letter','Folded into a narrow strip. Give it to Sol’s widow at the Fox and Firkin.','paper key',1),
  afterProof:stock('Certified pit roll','A black ribbon tied across the impression. File it in Copper Delve.','paper key record',1),
  afterLocket:stock('Dene’s locket','Two scratched portraits. A strip from the shirt Sol wore to work.','key silver charm',16,'charm',{heart:2,focus:1}),
  afterPail:stock('Landlady’s pail','A copper bucket with marks on the inside for a day’s rations.','copper container',20,'offhand',{craft:1,heart:1,haul:2})
}
export const contraband=[
  ['afterCandle',2,1,'Improves sight and warms your hands. Emergency light in the mines.'],
  ['afterGold',4,2,'Gold for metalwork and sale.'],
  ['afterGauze',3,1,'Fine cloth for Merel or Rusk.']
]
const patterns=[
  ['afterMask',{afterDust:1},['cloth','silk','leather'],'Seams behind the ears. A little powder on the chin. Easy to wear, hard to get used to.'],
  ['afterQuill',{ink:1},['reed','feather','stick'],'You split the nib with a nail and sand it down on the pavement.'],
  ['afterBook',{afterReed:1},['ink','pigment','dye'],'You press the pages between two boards to get the river to lie flat.'],
  ['afterCoat',{afterTea:1,cloth:1},['wax','oil','resin'],'Three hours in a bath of leaves, then one long winter under the bench. Merel produces a jacket she put away last year.',1],
  ['afterSash',{afterGold:1},['rope','fiber','silk'],'The first stamp you make is on the workbench. Merel swears at you and lays a towel over the mark.',2],
  ['afterMule',{afterReed:1,cloth:1},['fur','wool','bedding','cloth'],'The patches are the best parts of four old blankets. You get a fair copy of their history with the bill.',1],
  ['afterSeal',{afterTile:1,afterDust:1},['gem','precious','crystal'],'The face of the ring bears the signature of an official removed from office on the day his city fell.',2]
]
export const block=()=>({
  ...benchInit(),tenants:false,woodpile:0,pots:0,roof:0,sickroom:false,sponsors:[],
  lodgers:[],placed:[],street:[],warmPot:false,beds:0,
  issue:'',supplyPage:0,ordinance:''
})
export function workshop(c,add,desk) {
  const f=c.f
  if(c.at==='afterHouse' && (f.family.includes(0)||f.deed)) bench(c,add,patterns,'Merel’s table')
  const work=desk(c,add,'Aul supplies')
  if(c.at==='afterClay') work('kiln','Fire tiles in the old kiln',{season:true,hint:'Two roof tiles and one tooth powder. Fire protection or craft 3 adds a tile.'},()=>{
    c.give('afterTile',2+Number(c.trait('fire')>=2 || c.rank('craft')>=3))
    c.give('afterDust')
    c.xp('craft')
    c.log('The tiles go in wet and grey, the colour of a bruise. A boy with a long peel slides them out into the sun the colour of his hair.')
  })
  if(c.at==='afterReed') work('mill','Press reed paper',{season:true,hint:'Two sheets. Three at lore 3 or with Ossa’s help.'},()=>{
    c.give('afterReed',2+Number(c.rank('lore')>=3 || f.family.includes(2) && f.friends.includes(2)))
    c.xp('craft')
    c.log('Pulp sticks to the hairs all up your arm. The press drops. There is a bitter smell from the water that runs out.')
  })
  if(c.at==='afterBridge') work('leaf','Buy the sweepings under the tea bench',{price:1,hint:'Three packets of ferry tea.'},()=>{
    c.give('afterTea',3)
    c.log('What drops through the cracks is often the best of it. The kitchen girls throw in a few leaves for luck.')
  })
}
// Improving an occupied room diverts resources from the unplaced. Once
// accepted, a house ages on civic shifts only. Nobody dies from a pause.
const rooms=[
  ['Nim and the baby',2,'baby','“Put us near the stairs. I get the feeling here he needs more air.” She shifts her elbow and you see an old man’s face under the blanket. “He was born there. Fifty years went by before I got here.”',
    'The old man lets his mother carry him downstairs. In the street he straightens up. He is very tall.'],
  ['Hob',1,'hands','He keeps his gloves on at the table. A long time ago he worked on the big water wheel. The man in the next bed was in charge of the brake.',
    'Hob tries to shake your hand and lets it fall. When he turns round again he is holding out the crook of his arm.'],
  ['Six rafters',3,'raft','Three brothers are ashore for the first time in their lives. They have each brought a wife and a wide flat board to sleep on.',
    'The wives recut one of the boards into a splendid long table. You see it through the window every time you go past the rope shop.'],
  ['Gerda Lime',1,'lime','An elderly woman in an enormous black hat. “I used to own these houses.” She unfolds a letter from her son informing her of the new arrangements.',
    'She stays behind after the others have gone to show you where the rain comes in. “I was going to see to that in the spring.”'],
  ['Hal and Etta',2,'twins','They are nearly the same age. He keeps saying they are from out of town. She unfolds the map and draws a circle around the site of the old prison.',
    '“We thought,” he says, “you’d ask us about it.” Etta underlines their new address twice and pushes it across the table.']
]
const roomFor=f=>2+f.beds
const dry=f=>f.roof>=2
const bedroll=i=>rooms[i][0]
// Each friend signs once. The undertaking survives a move out of Eight Ladles.
// It can stand in for a placement requirement OR save a family facing eviction.
const introductions=[
  [0,0,'Merel lays out a sheet. Nim holds up one end and her son the other. “There,” says Merel. “A wall you can take down whenever you please.” She knows two rooms across the hall from the laundry.'],
  [0,1,'“Will you turn the mangle for me?” Hob goes white. Merel looks at his gloves. “Good,” she says. “I need somebody who knows when to stop it.” She has a shop to let under the laundry.'],
  [1,1,'Kite puts his knife and fork down inside his sleeves and finishes his supper that way. After a while he and Hob get to talking about the kind of spoon you could tuck in a cuff. Kite offers to pay for the first dozen in advance.'],
  [1,2,'Kite interrupts the first brother’s story about a fish. The second brother interrupts Kite. By the time the dishes are done the wives have got the name of his old landing and the offer of a berth.'],
  [2,3,'Ossa holds Gerda’s letter over the steam. The gum gives way. Sure enough there is an older deed under the letterhead. “I used to teach him to paste,” says Gerda.'],
  [2,4,'Ossa uncurls a strip of her own collar. “Prisoners?” she asks. Etta shakes her head. “We kept the keys.” Ossa draws a precise little box on the form for people nobody thought would come.']
]
const signers=['Merel','Uncle Kite','Ossa']
const backing=(f,id)=>f.sponsors?.find(p=>p.id===id&&!p.spent)
export function introductionsAtHome(c,add,desk){
  const f=c.f
  for(const [host,id,story] of introductions){
    if(!f.family.includes(host)||!f.friends.includes(host)||!f.lodgers.some(r=>r.id===id))continue
    if(f.sponsors?.some(p=>p.host===host||p.id===id))continue
    const cost=1+rooms[id][1]
    desk(c,add,'Tarry Row')('sponsor'+host+id,'Introduce '+bedroll(id)+' to '+signers[host],{
      season:true,disabled:f.stew<cost?'Need '+cost+' stew':'',
      hint:cost+' stew. Your friend can sign only once. Waive the placement requirement after a good year, or spend the promise automatically to prevent one eviction.'
    },()=>{
      f.stew-=cost
      f.sponsors??=[]
      f.sponsors.push({host,id,spent:false})
      c.log(story+' '+signers[host]+' signs the back of the rent book.')
    })
  }
}
const people=f=>f.lodgers.reduce((a,x)=>a+rooms[x.id][1],0)
const unseen=f=>rooms.map((_,i)=>i).filter(i=>!f.placed.includes(i)&&!f.street.includes(i)&&!f.lodgers.some(r=>r.id===i))
function need(c) {
  const f=c.f,w=weather(c,'still')
  return {
    kind:w.kind,
    food:Math.max(0,Math.ceil(people(f)/2)-Number(f.warmPot)),
    heat:Math.max(0,Number(f.lodgers.length>0)*(1+Number(w.frost)+Number(w.wet))-Number(dry(f)))
  }
}
export function year(c) {
  const f=c.f
  if(!f.tenants || !f.lodgers.length) return
  const n=need(c)
  const shortage=f.pots<n.food||f.woodpile<n.heat
  f.pots=Math.max(0,f.pots-n.food);f.woodpile=Math.max(0,f.woodpile-n.heat)
  if(!shortage) {


    c.log('The coal man and the grocer have both been paid at Tarry Row. Settling in earns a neighborhood vote for each household.')
    f.public+=f.lodgers.length
  }
  const leaving=[]
  for(const r of f.lodgers) {
    if(shortage) {
      if(++r.cold>=2) {
        const p=backing(f,r.id)
        if(!p)leaving.push(r.id)
        else {
          p.spent=true
          r.cold=1
          c.log(signers[p.host]+' tears the promise out of the rent book and puts it into the coal man’s hand. One more year for '+bedroll(r.id)+'. The signature is gone.')
        }
      }
    } else {
      r.cold=0;r.years++
    }
  }
  if(shortage) c.log('Not enough to go round. Tarry Row goes cold this year. Households leave after a second bad year in a row.')
  if(leaving.length) {
    f.street.push(...leaving)
    f.lodgers=f.lodgers.filter(x=>!leaving.includes(x.id))
    c.log(leaving.map(bedroll).join(', ')+' went back to the station. They can be persuaded to return.')
  }
}
function stocks(f) {
  return 'Beds '+people(f)+'/'+roomFor(f)+' · Stores '+f.pots+' meals, '+f.woodpile+' fuel · Settled '+f.placed.length+'/'+rooms.length
}
export function rowText(c) {
  const f=c.f
  if(!f.tenants) return 'Merel has the keys to three rooms above a candle shop. She is looking for someone to do the books and turn the people away when the beds are full. The rooms can stay shut while you decide.'
  const n=need(c)
  return stocks(f)+'\n\nAt New Year · '+n.food+' meals, '+n.heat+' fuel at present ('+n.kind+' on the west bank). Fuel rises in wet or freezing weather. With empty stores a family will endure one bad year. Filling the pantry or settling families takes no season.'+
    (f.lodgers.length?'\n\n'+f.lodgers.map(r=>{
      const p=backing(f,r.id)
      return bedroll(r.id)+(p?' · backed by '+signers[p.host]:'')+(r.cold?' · cold, '+(p?'next shortage spends the signature':'will leave on next shortage'):'')+(r.years?' · eligible for placement':' · needs a good New Year')
    }).join('\n')+'\nFriends at Eight Ladles Lane can sponsor lodgers over supper.':'')+
    (f.street.length?'\nOutside · '+f.street.map(bedroll).join(', '):'')
}
const projects=[
  ['addBed','Make a bunk',['wood','furnishing','bedding'],2,'Another two beds, maximum ten.',f=>f.beds<8,f=>{f.beds+=2},'You fold the bunks into the wall. At mealtimes the children push them up and play at shops in the space under the pillow shelf.'],
  ['roof','Patch the roof',['tile','resin','canvas','leather'],1,'At two patches reduce fuel use by one.',f=>f.roof<2,(f,c)=>{f.roof+=c.rank('craft')>=4?2:1},'You follow a wet patch up through the house to a nail hole in the lead. A little plug above stops a great deal of grief below.'],
  ['kitchen','Hang a public pot',['metal','ceramic','iron'],2,'One less meal needed each year.',f=>!f.warmPot,f=>{f.warmPot=true},'At first there is resistance to the idea of eating together. By the end of the week they are arguing about salt.'],
  ['ward','Set up a quiet room',['medicine','herb','bedding'],2,'Help Nim and Hob find homes.',f=>!f.sickroom,f=>{f.sickroom=true},'It takes most of a day to get the paint off the window. Morning light comes in across the threshold.'],
  ['coal','Stack fuel',['fuel','wood','coal','charcoal','wax'],1,'Supply three fuel.',()=>true,(f,c,id)=>{f.woodpile+=c.item(id).tags.includes('coal')?6:3},'You stack the dry stuff away from the wall and pull the doors to.'],
  ['food','Fill the pantry',['food','grain','fish','vegetable','fruit'],1,'Two meals. Three if your heart rank is at least four.',()=>true,(f,c)=>{f.pots+=2+Number(c.rank('heart')>=4)},'You turn the largest pot round on the stove so its crack faces away from the fire.']
]
// Only offer actual stock. The chosen item and count are displayed by the engine.
function donate(c,add,desk) {
  const f=c.f, give=desk(c,add,'Renovation and supplies')
  const choice=projects.find(x=>x[0]===f.issue && x[5](f))
  if(!choice) {
    for(const [key,label,tags,n,hint,enabled] of projects) if(enabled(f)) give('supply'+key,label,{hint:n+' × '+tags.join('/')+'. '+hint},()=>{
      f.issue=key;f.supplyPage=0
      c.log('You take stock of what you can use. Worn gear stays with you.')
    })
    return
  }
  const [key,label,tags,n,,enabled,apply,line]=choice
  const stock=[...new Set(tags.flatMap(t=>c.tagged(t)))].filter(k=>!c.wears(k) && (!c.item(k).slot || k==='afterCandle') && !c.item(k).tags.includes('key'))
  const pages=Math.max(1,Math.ceil(stock.length/6)),page=f.supplyPage%pages
  for(const id of stock.slice(page*6,page*6+6)) give('bring'+id,label+' · '+c.item(id).name,{cost:{[id]:n},hours:['coal','food'].includes(key)?0:1},()=>{
    apply(f,c,id);f.issue=''
    if(!['coal','food'].includes(key)) c.xp('craft',2)
    c.log(line)
  })
  if(pages>1) give('tray','More goods',{hint:(page+1)+'/'+pages},()=>{
    f.supplyPage=(page+1)%pages;c.log('Another basket.')
  })
  give('cancel','Choose another project',{hint:'Needs '+n+' × '+tags.join('/')+'.'},()=>{
    f.issue=''
    c.log('You leave the work for another day.')
  })
}
const needs=[
  ['Find Nim a pair of facing rooms','Quiet room or heart 4.',(f,c)=>f.sickroom || c.rank('heart')>=4],
  ['Fit out Hob’s new shop','Quiet room, craft 4 or a jointed hand from Ard.',(f,c)=>f.sickroom || c.rank('craft')>=4 || !!c.state.bag.mrJoint],
  ['Move the families to a mooring','Bring the lease on reed paper or show sail 2.',()=>true],
  ['Get Gerda back into her house','Two roof repairs or lore 3.',(f,c)=>dry(f) || c.rank('lore')>=3],
  ['Stand surety for Hal and Etta','Three votes or a new start at Nine Chimneys.',(f,c)=>f.public>=3 || c.done('marrow:citizen')]
]
export function blockActions(c,add,desk) {
  const f=c.f, a=desk(c,add,'Tarry Row')
  if(!f.tenants) return a('lease','Take the keys to Tarry Row',{price:2,hint:'Manage a refuge. Occupied rooms need food and fuel each New Year.'},()=>{
    f.tenants=true;f.woodpile=3;f.pots=3
    c.log('The previous manager has taken the bed linen down to the market to buy gin. For the first night you put your coat over the little bed nearest the door.')
  })
  if(f.placed.length<rooms.length) {
    a('stew','Carry supper over from home',{disabled:f.stew?'':'Need one stew',hint:'Supply two meals.'},()=>{
      f.stew--;f.pots+=2
      c.log('The bowls leave a line of bright rings on the windowsill.')
    })
    a('briquette','Buy a sack from the coal man',{price:2,hint:'Three fuel.'},()=>{
      f.woodpile+=3
      c.log('The coal man stamps his feet in the passage. The black snow comes off in clods.')
    })
    if(f.lodgers.length) a('stay','Spend a season on the stairs',{season:true,hint:'Earn one bowl on watch. New Year uses supplies.'},()=>{
      f.bowls++
      c.log('An argument in the yard. Footsteps that stop one landing below yours. Near morning the heavy sleep of a house that has stayed awake all night.')
    })
    donate(c,add,desk)
    for(const i of [...unseen(f),...f.street]) {
      const [name,n,,story]=rooms[i]
      const back=f.street.includes(i)
      add('house'+i,(back?'Bring back ':'Take in ')+name,{group:'People waiting',hours:1,hint:n+' bed'+(n>1?'s':'')+'.'+(back?' One bowl for the cab.':''),disabled:roomFor(f)<people(f)+n?'Need '+n+' free beds':back && !f.bowls?'Need a bowl':''},()=>{
        if(back) {
          f.bowls--
          f.street=f.street.filter(x=>x!==i)
        }
        f.lodgers.push({id:i,years:0,cold:0})
        c.log(story)
      })
    }
    for(const {id,years} of f.lodgers) {
      const [label,hint,test]=needs[id]
      const p=backing(f,id)
      add('place'+id,label,{group:'Permanent homes',hint:p?signers[p.host]+' has signed for them.':hint,disabled:!years?'Stay through one good New Year':!p&&!test(f,c)?hint:'',cost:!p&&id===2&&c.trait('sail')<2?{afterReed:1}:{}},()=>{
        if(p)p.spent=true
        f.lodgers=f.lodgers.filter(x=>x.id!==id)
        f.placed.push(id)
        f.bowls+=3;f.public++
        c.log(rooms[id][4]+' Three bowls from the rent fund.')
        c.xp('heart',2)
        if(f.placed.length===5) {
          c.give('afterPail')
          c.mark('street','Found five households a home in the city of the dead')
          c.log('You can shut the door of every room now. You walk the passage once more and open every one of them. The house smells of bread and cabbage and unwashed hair. Take a decision on its future at Small Mercies.')
        }
      })
    }
  } else if(!f.ordinance) {
    a('notice','Read the notice on the door',{hint:'An offer from the city. Visit Small Mercies.'},()=>{
      c.log('The address has become famous since the last family moved out. The council wants to keep it. The neighbors want to keep it too. On the last page is a blank for your signature.')
    })
  } else if(f.ordinance==='lease') a('rent','Inspect the new tenants’ accounts',{season:true,hint:'Three bowls.'},()=>{
    f.bowls+=3
    c.log('A table for a carpenter. A shelf for the seamstress. One coat hook and a tin basin for a man whose name you remember from the queue. You do the sums twice.')
  })
  else a('washday','Supervise wash day',{season:true,hint:'Two cloth and one ferry tea.'},()=>{
    c.give('cloth',2);c.give('afterTea')
    c.log('You take turns pounding the sheets clean. When it comes to your own the woman next to you shows you where the dirt always catches.')
  })
}
export function finalOrder(c,add) {
  const f=c.f
  if(f.placed.length!==5 || f.ordinance) return
  for(const [key,label,hint,line] of [
    ['lease','Lease the house to its workers','Earn three bowls per season of account work.','The paper goes all the way around the room, picking up thumbprints as it goes. The last person to sign is the terrier.'],
    ['wash','Open the public baths','Run wash days for cloth and tea.','By morning the big room is full of steam. Somebody has drawn a dog on the window with a clean finger.']
  ]) add('rent'+key,label,{group:'Tarry Row',hint},()=>{
    f.ordinance=key
    c.log(line)
    c.mark(key,'Settled the future of Tarry Row')
  })
}
