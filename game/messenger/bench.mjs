import {all,relay,give,summary,title} from './roads.mjs'
const items={
  msgSheet:['Bank paper','A sheaf of cream rag paper broad enough for a deed, thin enough to post.','paper material',2],
  msgWafer:['Sealing wafer','A red gum disc between two tissue leaves. Send a reply by express or save stamps at the Post of the Banks.','wax resin material red',2],
  msgThread:['Bag twine','A little card of tightly twisted cord for binding the foot of a mail bag.','fiber yarn thread',2],
  msgCanvas:['Waxed canvas','The colour of middling tea. Water runs off it in large separate drops.','canvas textile cloth waterproof material',5],
  msgSand:['Pounce','Finely ground powder in a horn shaker. Saves the wet ink from a heavy hand.','powder mineral abrasive',2],
  msgBlack:['Lamp soot','Fine black collected on the cold side of a brass plate.','black pigment dye charcoal powder',2],
  msgWaybill:['Carriage warrant','Covers a mail order with a base price up to 5 coin, or the services of an express runner.','paper voucher',5],
  msgSeat:['Road voucher','One ride under cover between adjacent post stops. Free and instant, even in a storm.','paper voucher',5],
  msgGlaze:['Letter glass','A thumbnail of clear rock on a reading card. A lettered gift from the school.','crystal glass lens',5],
  msgBag:['Rocking panniers','Two light baskets on a flexible yoke. Three more places for hand deliveries.','wood textile gear',14,'back',{haul:2,mail:1}],
  msgCoat:['Yarrow’s post cape','Button inside the collar first. The inner pocket lies dry against your chest.','cloth garment waterproof canvas',22,'body',{rain:2,warmth:1,guard:1}],
  msgSoles:['Running clogs','Thick wool in the toes, a strip of stiff hide from bridge to heel.','wood cloth footwear',14,'feet',{speed:2,warmth:1}],
  msgHorn:['Route horn','An oval mouthpiece worn thin on one side. Call a paid runner to change roads.','metal brass instrument',20,'offhand',{speech:1,signal:1}],
  msgFrame:['The second reading','A glass in a sliding frame for faded hands. Read two grades higher in the post office.','glass tool wood',18,'tool',{sight:2,scribe:2,focus:1}],
  msgBrace:['Ink keeper’s band','A row of brass clips holds all your working tools free of the bench.','metal cloth jewelry',14,'charm',{craft:1,focus:1}],
  msgCrown:['The last relay','A brass badge with a revolving pair of wings. Saves express postage and wards off blows.','brass metal jewelry',35,'charm',{signal:1,guard:2,speed:1}],
  msgSash:['Mourning sash','A strip of blue to wear for the families whose messages you carry.','cloth blue garment',22,'back',{heart:1,speech:1,mail:2}],
  msgSlate:['Forecaster’s tablet','A little cloud chart of dark stone. Read the early shifts in a threatened district.','stone slate tool',21,'tool',{sight:1,wild:1,weather:1}],
  msgKey:['Aunt Gilly’s key','The teeth looked ragged even before its long journey. A little grease in the deepest groove.','brass metal',8,'charm',{luck:1,speech:1}]
}
export const stock=Object.fromEntries(Object.entries(items).map(([k,[name,desc,tags,value,slot,traits]])=>[k,{name,desc,tags,value,slot,traits}]))
export const read=c=>c.rank('lore')+c.trait('scribe')
export const voice=c=>c.rank('heart')+Math.max(0,c.trait('speech'))
export const fast=c=>c.trait('signal')>0||read(c)>=9
export const benchNames=['Stationery','Field gear','Work at this stop']
const recipes=[
  // Output, amount, fixed costs, substitute tags, core default, Craft, hours, flavour.
  ['msgSheet',4,{},'fiber bark cloth paper','cloth',0,2,'You draw the sponge over the hot wire and the first sheet lays its edge over your thumb.'],
  ['msgWafer',3,{salt:1},'wax resin honey sap','oil',0,1,'They break clean from the rim of the penny mould.'],
  ['msgThread',4,{},'thread fiber yarn reed','rope',0,1,'A little loop in each end for the benefit of the tired hand going on the night shift.'],
  ['msgSand',3,{},'stone chalk sand clay','ore',0,1,'You sift out all the pieces that could take the top off a letter.'],
  ['msgBlack',3,{},'wood charcoal coal fuel','wood',0,1,'The first pinch goes on your cuff. The rest you manage to get into the little paper sleeves.'],
  ['msgCanvas',2,{msgWafer:2},'cloth textile canvas','cloth',1,2,'You press down the seams on a warm stone and stand your work up in the rain.'],
  ['ink',3,{msgBlack:1},'resin sap dye','oil',2,2,'Three horns of good black fluid. The first stroke goes through the paper onto the wood.'],
  ['msgWaybill',2,{msgSheet:2,msgSand:1,ink:1},'',null,4,2,'The keeper pays you in warrants for copying her books and has you sign across the fold.'],
  ['msgBag',1,{msgThread:2},'reed wood stick','wood',1,3,'The weight tips forward at first. By moving the knot back an inch you can stand up straight.'],
  ['msgCoat',1,{msgCanvas:2,msgThread:1},'wool felt cloth fur','cloth',3,4,'The first coat Yarrow wore was his father’s. There is still a tuck in the pattern for a growing boy.'],
  ['msgSoles',1,{msgThread:1,wood:1},'leather wool felt cloth','cloth',2,3,'You have to walk a little wide, the way the runners do, to allow for the extra length of the foot.'],
  ['msgHorn',1,{msgWafer:2,rope:1},'metal brass copper','iron',5,4,'The old brass worker blows the call for lost baggage and fourteen people come running.'],
  ['msgFrame',1,{wood:1,msgSand:2},'crystal glass lens gem','gem',4,3,'A brass screw turns the line into a river of black ink. Over the bank you can see single fibres.'],
  ['msgBrace',1,{msgThread:2,iron:1},'leather cloth','cloth',2,3,'All your pens up your sleeve. You rattle when you walk.'],
  ['msgSlate',1,{msgBlack:2,msgSheet:1},'slate stone','ore',4,3,'You incise the wind directions with an old penknife. The white lines fill with water at the first sign of rain.']
]
const qty=(c,r)=>r[1]+Number(r[1]>1&&c.rank('craft')>=6)
const time=(c,r)=>Math.max(1,r[6]-Number(c.rank('craft')>=8))
function materials(c,r) {
  const inputs=r[3].split(' ').flatMap(tag=>c.tagged(tag))
  return [...new Set([r[4],...inputs])].filter(k=>k&&k!==r[0]&&k!==r[4]&&!c.items[k].slot&&!(k in r[2]))
}
const name=(c,r)=>'Make '+(qty(c,r)>1?qty(c,r)+' ':'')+c.item(r[0]).name
function make(c,r,mat) {
  const amount=qty(c,r)
  c.give(r[0],amount)
  c.xp('craft',r[1]===1?2:1)
  c.log(r[7]+' Made '+amount+' '+c.item(r[0]).name+(mat?' from '+c.item(mat).name+'.':'.'))
  c.f.patterns[r[0]]=true
  if(Object.keys(c.f.patterns).length>=10)c.mark('maker','Made ten kinds of postal supplies')
}
function options(c,r,mat) {
  const cost={...r[2]}
  if(mat)cost[mat]=(cost[mat]||0)+1
  const gate=c.rank('craft')<r[5]?'Need Craft '+r[5]:''
  return {hours:time(c,r),cost,disabled:gate}
}
export function benchScene(c) {
  const f=c.f
  if(f.page==='bench')return 'A writing slope on loan at '+title(c,c.at)+'. Craft 6 gives an extra piece in batches. Craft 8 saves one hour on long jobs. Open a pattern to choose a substitute for the last ingredient.'
  if(f.page==='pattern'){
    const r=recipes[f.recipe]
    return name(c,r)+' · '+c.item(r[0]).desc+'\n\n'+(r[3]?'Accepts '+c.item(r[4]).name+' or an unequippable material tagged '+r[3].split(' ').join(', ')+'. Each choice spends the named item.':'The bookkeeper needs the exact materials listed.')
  }
  if(f.page==='post')return title(c,c.at)+' · '+(relay(c,c.at)?'Relay horses waiting. Incoming legs take one hour.':'No relay. Equip a house to get one-hour arrivals on this road.')+'\n\n'+(f.wires[c.at]>c.hour?'New road reports cover the next '+(f.wires[c.at]-c.hour)+' hours.':'Send a road report to earn temporary fast service elsewhere.')
}

export function bench(c,add,show) {
  const f=c.f
  if(f.page==='bench'){
    const category=f.category
    add('change','Show '+benchNames[1-category].toLowerCase(),{hours:0,group:'Writing bench'},()=>{
      f.category=1-category
      c.log('You turn the pattern sheet over.')
    })
    recipes.forEach((r,i)=>{
      if((i<8?0:1)!==category)return
      const cost=summary(c,options(c,r,r[4]).cost)
      add('make'+i,name(c,r),{group:benchNames[category],hours:0,hint:'Craft '+r[5]+' · '+cost+'. '+(r[3]?materials(c,r).length+' substitutes in Pack. ':'')+time(c,r)+'h.'},()=>{
        f.recipe=i;f.mat=0
        show('pattern','The pattern is pinned through at the corners.')
      })
    })
  }
  if(f.page==='pattern') {
    const r=recipes[f.recipe]
    const others=materials(c,r)
    add('work',name(c,r),{group:'Standard materials',...options(c,r,r[4])},()=>make(c,r,r[4]))
    const start=f.mat*6<others.length?f.mat*6:0
    for(const k of others.slice(start,start+6)){
      add('use'+k,'Use '+c.item(k).name,{group:'Substitutes',...options(c,r,k)},()=>make(c,r,k))
    }
    if(others.length>6)add('moremat','Next materials',{group:'Substitutes',hours:0},()=>{
      f.mat=(Math.floor(start/6)+1)%Math.ceil(others.length/6)
      c.log('There is more under the table.')
    })
    add('bench','Return to patterns',{group:'Writing bench',hours:0},()=>show('bench','You put the pins in a dish.'))
  }
  if(f.page!=='post')return
  if(!relay(c,c.at)){
    const paid=voice(c)>=5?3:7
    const finish=()=>{
      f.relays.push(c.at)
      c.xp('craft',2)
      c.log('A wet bridle under the eaves. The man on duty comes out to meet the next rider. The transfer takes as little time as a walk across the yard.')
    }
    add('hire','Hire the local stable',{group:'Relay house',cost:{coin:paid},hours:1,hint:'Permanent. Heart + speech 5 reduces the fee.'},finish)
    add('brace','Fit a change rail and mail shelf',{group:'Relay house',cost:c.rank('craft')>=4?{wood:1,msgThread:1}:{wood:2,rope:1,iron:1},hours:2,hint:'Permanent. Craft 4 saves hardware.'},finish)
  }
  add('shift','Copy the day book',{group:'Window work',hours:2,hint:'Earn 2 coin and a sheaf of bank paper. At Lore 3 also earn a sealing wafer.'},()=>{
    give(c,{coin:2,msgSheet:1})
    if(c.rank('lore')>=3)c.give('msgWafer')
    c.xp('lore',2)
    c.log('Half the work is copying names. The other half is finding someone who remembers how to spell them.')
  })
  add('deskwork','Listen at the letter window',{group:'Window work',hours:2,hint:'Earn 2 Heart XP and a bowl of soup (+3 health).'},()=>{
    c.heal(3);c.xp('heart',2)
    c.log(c.pick(['An old man wants you to listen while he reads his letter. His daughter will tell at once if the words are not his own.','The queue parts for a girl carrying a wax seal on a saucer. Two people walk her home.','A boy has come to post the names of all the families on the lane to the king. You make quite sure he hasn’t left anybody off.']))
  })
}
export const allRelays=c=>all.filter(k=>relay(c,k)).length

// The pier and its counters also open relays, sometimes before registration.
// Recount distinct public stops when either network grows, including old saves.
export function recogniseRelays(c) {
  const f=c.f, banks=c.state.flags.letter
  const size=f.relays.length+(banks?.posts?.length||0)+Number(c.done('letter:office'))
  if(f.relaySources===size)return
  f.relaySources=size
  if(size<6)return
  const n=allRelays(c)
  if(n>=6)c.mark('six','Brought fresh horses to six roads')
  if(n>=20&&c.mark('twenty','Supplied twenty mainland relay houses')){
    c.give('msgCrown')
    c.log('The smallest post on the road sends you a badge with two brass wings.')
  }
}
