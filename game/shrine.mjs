// Public starts at shNave off glass. Stable marks shrine:night, wing, coal,
// ox, ear, coin (any completion), parted/heretic, saint/saint<life>,
// founder, council, church, province and stir/sleep/walk. Branch-specific
// marks live at their finish() calls. shBook, shTract and the six relics
// identify leaders, published dissenters and initiates. No passive membership.
// Back Wash at shLaundry off shFaces. shrine:linen0..5 free the printed
// streets, errand0..5 leave permanent gifts, ordinary grants shDay.
// A character may switch accounts at any time without losing their stories.
import {gods,ids,bySite,items,account,modify,after,tick,status,page,bonuses} from './shrine/vows.mjs'
import {liturgy,prayers} from './shrine/office.mjs'
import {night,wing,nightScene,wingScene,migrate,lineActions,seaGifts} from './shrine/waters.mjs'
import {coal,ox,coalScene,oxScene,stamps,urban} from './shrine/weight.mjs'
import {ear,coin,earScene,coinScene,inland} from './shrine/speech.mjs'
import {canon,canonScene,field,intercede} from './shrine/lives.mjs'
import {govern,councilScene,parish} from './shrine/church.mjs'
import {tests} from './shrine/replays.mjs'
import {laundry,emptyLinen,wash,washScene} from './shrine/linen.mjs'
import {streetGifts,streetScene,streetsActions} from './shrine/streets.mjs'
import {linenTests} from './shrine/linenTests.mjs'
import {birthday,birthdayNote,ordinary} from './shrine/birthday.mjs'
const rites={night,wing,coal,ox,ear,coin}
const scenes={night:nightScene,wing:wingScene,coal:coalScene,ox:oxScene,ear:earScene,coin:coinScene}
const room=(name,desc)=>({name,desc,links:['shNave']})
const places={
  ...laundry,
  shNave:{name:'The Division',links:['glass'],desc:'At the end of a walk between two ranks of white pears you step into a paving of enormous blue and yellow tiles. Far below, through a crack in the glaze, you see the outline of a sleeping boy with a city on his back. A priest in a plain brown apron is serving soup.'},
  shTide:room('Ula’s Quay','Waves slap the upper windows of the fish market. Six stories below them the fishermen are playing a game of bowls in the dry.'),
  shMews:room('Mews of the Kite','Long poles sway against the blue. From each hangs a white ribbon with a date of birth and a weight in pounds and ounces.'),
  shKiln:room('The Aunt’s Grate','A church of clinker and melted glass. On the lectern is a book in which someone has been keeping a record of the price of coal since the world began.'),
  shYoke:room('Steps of Old Carry','From the top step you can see all the way down to the bright wet nose of the ox. A fleet of little barges is tied up on the lip.'),
  shShell:room('The Tenant’s Ear','The last red curtain is drawn aside. You stand at the opening of a great shell, listening to the footsteps of the people you left outside.'),
  shScale:room('Dowry’s Wedding Hall','In the middle aisle the carpet is a foot deep in confetti. It crunches like snow.'),
  shFaces:room('Hall of Faces','A row of low windows lets light fall directly on the work. At the far end an apprentice is learning to draw the underside of a chin.'),
  shChapter:room('Chapter House','The draught from the open roof sends little scraps of dogma flying over the heads of the congregation. A long table has been set with bread and butter.')
}
const item=(name,desc)=>({name,desc})
const allItems={
  shDay:{name:'A square of ordinary time',desc:'There are a few drops of blue dye left in it. On the Broad Lip off Rimhaven they put it into the wash with the sails.',tags:'cloth linen sacred',slot:'charm',traits:{spirit:2,focus:1}},
  ...streetGifts,
  ...items,
  shConch:item('The captain’s conch','Tells you stories with its mouth full. Visit the coasts while vowed to press a fish for oil.'),
  shCork:item('Melt’s ring','A little cork gasket. Doubles the product of the three trading dies.'),
  shDeposition:item('Complete deposition','The snail’s copy of the hearing. Recognized as a work of scholarship in the Chapter House.'),
  shWhistle:item('The Boy’s whistle','A bird of clay. The founding congregation can settle a dispute over language with this.'),
  shBlanket:{...item('Quilt of the intended','When you rest at the Fox and Firkin while serving a faith, a square comes loose. Gain one cloth.'),slot:'back',traits:{warmth:3},tags:'relic sacred'},
  shTract:item('In defense of heresy','A warrant to write your own rule at the Chapter House of the Division.'),
  shBook:{...item('The founding hand','Your own religion, in Maya’s handwriting. Establish houses at the Green, Orr Ferry, High Drovers’ Road, Stillwater, Lorn or the Lantern Sea while leading it.'),slot:'offhand',traits:{speech:2,spirit:1},tags:'book sacred'},
  shShoe:item('The Boy’s first shoe','The size of a barn. While vowed, visit the Glass Marches to receive gifts from his travels.')
}
const count=f=>ids.filter(k=>f.accounts[k].end).length
function nave(c,add) {
  const f=c.f,group='The Division'
  if(!f.body)add('soup','Ask why they took him apart',{group,hours:0},()=>{
    c.log('“To take the weight off,” says the priest. “One set of bearers for the eye, one for the teeth, one for the blood. And at each house you came to, you’d knock, and someone would come out with a bowl. You’d take the bowl. You’d set down your burden. There would be a little crowd round it. You’d find they had quite decided to keep it.”\n\nHe has come a long way with this pot of soup. He was with the bearers at the very first house. “It was my son,” he says. “I want to ask him a question.”')
  })
  if(!f.order)for(const k of ids)add('seek'+k,'Ask about '+gods[k].name,{group:'Choose a temple',hours:0,hint:gods[k].vow},()=>{
    const g=gods[k]
    c.log(c.place(g.site).name+' · '+g.gift+' '+g.quest+'\n\n'+g.myth)
  })
  if(f.body||count(f)!==6||!f.order)return
  if(!f.answer) {
    add('assemble','Bring the six relics to the crack',{group,hours:2},()=>{
      f.answer=true
      c.log('You arrange the pieces on a blanket. His father takes off his apron. For a moment there is just the sound of his knees cracking as he kneels.\n\n“Did we do right by you?” he asks.\n\nThe answer comes from the crack. “I was dreaming I was going somewhere. Where was it?”\n\nYou turn to the six little gods on their blanket. The eye is rolled back. The tooth is chattering. They seem very much afraid.')
    })
    return
  }
  for(const [k,label,hint,text] of [
    ['stir','Give him the six dreams','Extend devotion by two in every faith.','“It was here,” you say. He turns over on his side. The shock of the city settling into the prepared hollow of the world wakes sleepers as far away as the moon. When they sit up they remember their dreams perfectly. His father kneels by the edge and tells him how he is getting on in the soup business.'],
    ['sleep','Keep him company in the dark','While vowed, erase one heresy with every rest at the inn.','“You could stay here a little,” you say. “I’m here.” His chest goes up and down. From time to time in the years that follow you wake in your own bed with the feeling that you have just been told a very good joke. At the other end of the bed a man with his apron still on has fallen asleep in a chair.'],
    ['walk','Show him how to get up','Bring a faith of your own with a constitution. A traveler brings gifts to Glass.','You lay out the book. It begins, of course, with something a person can do. The Boy does it. Then he does it again. At the end of the book is an advertisement in a stranger’s hand for a cheap room in the city of Lorn.\n\nHis father puts a little of the soup in a jar. “Write when you get there.” The Boy nods. He has already begun to get smaller.']
  ])add('body'+k,label,{group,hint,disabled:k==='walk'&&!f.policy?'Leave a constitution for your church':''},()=>{
    f.body=k;c.mark(k,label)
    if(k==='walk')c.give('shShoe')
    c.log(text+'\n\nNext time you look at the blanket it is empty. In each of the six temples a god is washing its face.')
  })
}

function init() {
  return {
    accounts:Object.fromEntries([...ids,'own'].map(k=>[k,account()])),
    order:'',open:'',warn:true,wind:0,guard:0,sale:0,sparks:0,tutor:'',loan:0,lamp:0,
    steps:0,prints:[],verse:[],song:[],tithe:0,
    boat:null,rescued:[],line:null,flocks:[],forge:null,dies:[],city:null,casebook:null,auction:null,
    saints:{},bio:'',sources:[],rule:null,draft:null,seats:{},meeting:'',houses:[],round:0,goods:[4,4,4],tally:[0,0,0],policy:'',
    body:'',answer:false,invested:false,linen:emptyLinen(),course:'bread',tables:[]
  }
}
function scene(c) {
  const f=c.f,k=bySite[c.at]
  if(c.at==='shLaundry')return [washScene(c),birthdayNote(c)].filter(Boolean).join('\n\n')
  if(c.at==='shLining')return streetScene(c)
  if(c.at==='shNave')return [
    f.order?status(c):'Read a chapter and take a vow at any of six temples. Outside acts can earn devotion or heresy. Leave freely through Prayer. At the Hall of Faces, make saints. At the Chapter House, found a faith.',
    f.body?'The soup is free, to anyone who will sit and talk with the priest.':f.answer?'“Where was I going?” asks the City Boy.':count(f)+'/6 mysteries. Bring the six relics together to hear the Boy speak.'
  ].join('\n\n')
  if(c.at==='shFaces')return canonScene(c)+(f.order?'':' Take a vow at a temple to start a life.')
  if(c.at==='shChapter')return councilScene(c)
  if(k)return (f.order===k?status(c):gods[k].name+' · '+gods[k].gift)+'\n\n'+(f.accounts[k].end|| (f.order===k?scenes[k](c):gods[k].quest))
  if(c.at==='glass'&&!f.order)return 'A barefoot priest invites you to share his soup at the Division. Six little gods sit down to table there.'
  if(f.open)return status(c)
}
function journal(c) {
  const f=c.f
  const washNote=birthdayNote(c)||(f.linen.started&&!f.linen.birthday?'Back Wash off the Hall of Faces · '+f.linen.town.filter(Boolean).length+'/6 wards, '+f.linen.walks.length+'/6 errands. Lem wants a normal day for her son.':'')
  if(!f.order)return washNote||undefined
  const lines=[status(c)+' · Pray anywhere to leave. The Division lies off the Glass Marches.']
  if(washNote)lines.push(washNote)
  if(f.order==='wing'&&f.line)lines.push(wingScene(c))
  if(f.bio)lines.push(canonScene(c))
  if(f.order==='own')lines.push(f.rule.text+' Chapter House · '+f.round+' councils, '+f.houses.length+' houses.')
  else if(!page(f).end)lines.push(c.place(gods[f.order].site).name+' · '+gods[f.order].quest)
  if(!f.body&&count(f)===6)lines.push('Bring the six relics to the Division.')
  return lines.join('\n\n')
}
function actions(c,add) {
  const f=c.f,k=bySite[c.at]
  prayers(c,add)
  intercede(c,add)
  if(c.at==='shNave')nave(c,add)
  if(c.at==='shFaces')canon(c,add)
  if(c.at==='shChapter')govern(c,add)
  if(c.at==='shLaundry')wash(c,add)
  if(c.at==='shLining')streetsActions(c,add)
  if(f.linen.started)birthday(c,add)
  if(k) {
    liturgy(c,add,k)
    if(f.order===k&&!page(f).end)rites[k](c,add)
  }
  if(!f.order)return
  lineActions(c,add);field(c,add);parish(c,add)
  stamps(c,add);urban(c,add);inland(c,add);seaGifts(c,add)
  if(c.at==='glass'&&f.body==='walk'&&f.tithe!==c.day)add('travelgift','Unpack a box from the Boy',{group:'Temple gifts',hint:'Two random imports. One temple gift per day.'},()=>{
    const pick=c.pick(['gem','iron','rope','ink'])
    f.tithe=c.day;c.give(pick,2)
    c.log('“Doing well,” the enclosed note says. “Did he ever get a good price for the cart?” You find two '+pick+' underneath.')
  })
}
function react(c,a,prev) {
  const f=c.f
  if(f.linen.triptych)ordinary(c,a,prev)
  if(!f.order)return
  after(c,a,prev)
  migrate(c,a,prev)
  if(a.id!=='rest'||prev.at!=='inn')return
  if(c.has('shBlanket')){c.give('cloth');c.log('A square of Dowry’s quilt works loose. You have a length of cloth.')}
  if(f.policy==='refuge'&&f.order==='own'){c.give('bread');c.give('herb');c.log('Your house provides a loaf and a bundle of herbs.')}
  if(f.body==='sleep'&&page(f).fault){page(f).fault--;c.log('A long conversation with a sleeping child. One less heresy on waking.')}
}
export default {
  id:'shrine',title:'The Division',guide:{at:'glass',text:'Take a vow to one of six little gods, write a faith of your own or lift a city off a sleeping boy.'},
  items:allItems,places,init,scene,journal,actions,modify,after:react,tick,bonuses,tests:[...tests,...linenTests]
}
