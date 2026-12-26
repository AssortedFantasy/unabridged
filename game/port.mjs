// Port of Weighwater. Enter portGate from coast or rim. Public hooks
// port:west, citizen, speaker, charter, union, weir/salt, chairs, square,
// tongues, crossing, ward, son/horses. The ward and dock laws affect all local households.
// For a public place or a person see port/town.mjs and port/faces.mjs.
// Families who move change their schedules. No action outside the region
// is required. The court and the farm run on absolute time even when away.
import {streets,places,here,site,west,stable,days,menu,close,panel,friend,understands,move,bond,addOnce} from './port/town.mjs'
import {cast,crowd,local,portrait,tracker,talk,directory,onsite,spot} from './port/faces.mjs'
import {checkLives,occupation} from './port/lives.mjs'
import {languageScene,school,interpreter,press} from './port/letters.mjs'
import {items,market,merchant,shift,rooms,roomText,cook,fits,dye,bathScene,furnished} from './port/living.mjs'
import {berths,berthScene,sail,seaText,finish} from './port/passage.mjs'
import {field,beds,dawn,rows} from './port/sluices.mjs'
import {chamber,civicTick,laws,elections,tally,pollText,registerScene} from './port/court.mjs'
import {rites,observance,visit,cliff,reunion,burialNote} from './port/faith.mjs'
import {households} from './port/households.mjs'
import {audit,labour,labourNote,auditNote,result} from './port/labour.mjs'
import {wellItems,wellInit,wellStreet,wellPages,wellScene,wellNote} from './port/well.mjs'
import {wellTests} from './port/welltests.mjs'
import {tests} from './port/tests.mjs'

const badges={
  portUrn:{name:'Eastern carrier’s urn',desc:'Take this to Saint Even’s Hospital.',tags:'urn ash clay'},
  portWick:{name:'Long lamp of Saint Even',desc:'An ear of linen in the rim of a tin saucer.',tags:'light lamp tin',value:13,slot:'offhand',traits:{spirit:1,sight:2}},
  portBowl:{name:'Traveller’s bowl',desc:'A small bowl with a worn lip. Pass it from hand to hand.',tags:'ceramic bowl',value:18,slot:'offhand',traits:{heart:2,warmth:1}},
  portLinen:{name:'Clean ward linen',desc:'Issued by the public ward. Cut for a long shift.',tags:'cloth linen garment',value:16,slot:'body',traits:{vigor:6,heart:1}},
  portMat:{name:'Salt reed mat',desc:'Use two to face a weir in the White Quarter.',tags:'reed fiber mat shelter',value:4},
  portHoe:{name:'Oro’s field hoe',desc:'An iron head turned and tempered in the salt works.',tags:'tool iron metal',value:15,slot:'tool',traits:{dig:3,wild:1}},
  portWings:{name:'Master’s ticket',desc:'Three sound passages on the Lesser Swan. Permits fast passage alone.',tags:'pass paper'},
  portCompass:{name:'Strait compass',desc:'The needle is best trusted when well out of sight of land.',tags:'compass brass tool',value:18,slot:'tool',traits:{sail:2,sight:1}},
  portSash:{name:'Four-colour sash',desc:'Colours of the four benches on one piece of silk.',tags:'garment silk cloth',value:20,slot:'back',traits:{speech:2,guile:1}},
  portCitizen:{name:'Fire cloth',desc:'The red strip worn by a citizen of Weighwater.',tags:'cloth red badge',slot:'charm',traits:{fire:2,heart:1},value:9},
  portGlass:{name:'Blue moon glass',desc:'A little scrap of window glass from the sleeping room in Dar Light.',tags:'glass blue',value:9,slot:'charm',traits:{lore:1,focus:1}},
  portLead:{name:'Worn lead',desc:'Soft from years of service at a riverside inn.',tags:'leather strap',value:5,slot:'hand',traits:{wild:1,heart:1}},
  portTile:{name:'Blue wall tile',desc:'The first cut of a new batch of glaze, blue all the way through.',tags:'clay blue ceramic luxury',value:12},
  portBench:{name:'Door maker’s plane',desc:'Round grip, broad blade. Worn to fit the hand.',tags:'tool steel',slot:'tool',traits:{craft:2},value:17},
  portCup:{name:'Two-handled cup',desc:'Passed down the street on the anniversary of the first muster.',tags:'silver cup',value:23,slot:'offhand',traits:{speech:1,heart:2}}
}
function initial(){
  return {
    ...wellInit(),been:false,panel:'',panelAt:'',track:'',company:'',lookup:null,met:[],bonds:{},heard:[],served:[],gifts:[],invited:[],secrets:[],
    lives:{},news:[],nextChange:Number.MAX_SAFE_INTEGER,
    chair:'keel',fame:{keel:0,hand:0,table:0,lamp:0},laws:{wage:false,open:false,rent:false,voice:false,tithe:false},papers:{},cool:0,passed:0,polls:0,sessions:0,issues:0,member:'',captain:'',speaker:false,permit:false,mission:false,
    words:{osi:[],mar:[]},exams:{osi:0,mar:0},gloss:{},cases:[],editions:[],form:'',readings:0,medals:[],
    shifts:{},jobs:0,turns:0,nights:0,meals:0,rent:0,furniture:[],housemates:[],recipes:[],order:0,sales:{},
    devotion:{bowl:[],lamp:[]},alms:0,lamps:0,bless:0,vow:'',
    garden:'',strip:0,pans:beds(),tank:6,brine:0,bales:0,fine:[],
    bookedAt:'',moves:{},ready:[],reserved:[],landed:[],letters:[],homeward:[],visits:0,clean:0,
    lockout:'',strike:0,stop:0
  }
}
function residents(c,add){
  const f=c.f,current=local(c)
  for(const [i,k]of current.entries()){
    const p=cast[k],speech=understands(f,p.l)
    menu(c,add,'face'+k,p.name+' · '+occupation(f,p),portrait(c,k)+(speech?'':' An interpreter would help.'),i<7?'Neighbours':'Also here')
  }
  add('later','Wait until the next watch',{scheduled:true,hours:6-c.time%6,hint:crowd(c)},()=>c.log('The shadows shift. New voices in the street.'))
  if(f.track&&!current.includes(f.track)){
    const hours=Array.from({length:28},(_,i)=>6-c.time%6+6*i).find(h=>spot(f,f.track,c.hour+h)===here(c))
    if(hours)add('waitfor','Wait for '+cast[f.track].name,{scheduled:true,hours,hint:'Keep an eye on pending deadlines. A change of address can change the schedule.'},()=>{
      c.log('You find a little spot where it is possible to watch the two ends of the street at once.')
    })
  }
}
function browse(c,add){
  const f=c.f,k=here(c)
  const opt=(id,label,hint,group)=>menu(c,add,id,label,hint,group)
  if(k==='Gate'||k==='Light')opt('passage','Take ship for '+(k==='Gate'?'Dar Light':'Weighwater'),berthScene(c))
  if(merchant(c))opt('goods','Visit the stalls','Buy local goods or fill a standing order. Each market keeps its own daily count.')
  if(['Palm','Stairs','Hearth'].includes(k))opt('school','Go to the letter school','Learn the languages of home and office in Tarsa. Reading is free.')
  if(k==='Gate'&&(f.exams.osi===3||f.exams.mar===3)&&f.cases.length<6)opt('hearings','Interpret at the harbour','Six disputes. Your decision stands, even when the parties disagree.')
  if(k==='Press')opt('press','Use the printing press','Set type for an appeal, a passenger list or the shipping news. Bring ink for the final run.')
  if(k==='House'){
    opt('living','Manage the house',roomText(c))
    if(stable(c))opt('fit','Furnish the room','The work can be done in stages. Your improvements stay if the lease lapses.')
  }
  if(k==='Kitchen'||k==='Hearth'||k==='House'&&stable(c)&&furnished(f,'oven'))
    opt('cook','Cook at the common stove','Try fish and salt, fruit and vetch or herbs and bread. Look for ingredients at Vetch Market or Lower Dar.')
  if(k==='Works')opt('bath','Work the dye vats',bathScene(f))
  if(k==='Field')opt('field','Open the sluice house','Grow a crop over three dawns. Water moves downhill. The salt goes with it.')
  if(k==='Court'){
    opt('council','Attend the council',f.run?pollText(c):tally(c))
    if(!f.run&&!f.bill)opt('roll','Visit the register',registerScene(f))
    chamber(c,add)
  }
  if(k==='Hearth'||k==='Chapel')opt('prayers','Keep the hours',observance(c))
  if(k==='Cliff')cliff(c,add)
  if(k==='Hearth')visit(c,add)
  if(k==='Chapel')reunion(c,add)
  shift(c,add)
  households(c,add)
  wellStreet(c,add)
  labour(c,add)
  audit(c,add)
  opt('people','Meet people here',crowd(c),'City life')
  opt('directory','Find an address','Choose a shore and bench. Look up a name to follow it in the journal. Each seventh afternoon is a holiday.','City life')
  if(f.news.length)opt('news','Read the neighbourhood letters','Friends have written since your first meeting.','City life')
  opt('guide','Ask the public crier for directions','The crier knows the two shores and where to find work.','City life')
}
const tours={
  labour:'Try a shift at the Long Quay or the Rope Walk. Visit the spinning floor to follow a dispute. Vetch Market, the tanners and the rope works have an uninterrupted path between them.',
  table:'Go to Vetch Market, then Narrow Hill. At the Eight Doors you can rent a bed, buy the place or earn it with meals at the Old Rope Kitchen. A neighbour with three trust can join you. Bring them home to offer them a bed.',
  west:'Board the Swan at the Long Quay or Dar Light. Taking a shift aboard gets you over for nothing. On the far shore the stairs by the water go up to the salt fields and the court of palms. Ask about a girl at number 103 before leaving Weighwater.',
  word:'The Writing Steps are between the market and the Song House. Look for the letter school there, in the Courtyard of Palms and at the Mothers’ House. A child or an adult can teach you something here if you can follow the words.',
  benches:'The four benches sit just off the Long Quay. Work shifts to earn standing. When you know two people well, secure an address and work three shifts to join the roll. Propose any article of law, citizen or not.',
  gods:'Saint Even’s Hospital sits behind Kingside. The Mothers’ House has its door on Lower Dar. At both you can attend four offices a day or help with particular needs.'
}
function pages(c,add,id){
  const f=c.f
  add('back','Back to the street',{group:'District',hours:0},()=>{
    close(f)
    f.lookup=null
    c.log(site(here(c))+'. '+crowd(c))
  })
  if(id.startsWith('face')){
    const k=id.slice(4)
    talk(c,add,k)
    menu(c,add,'people','Other neighbours',crowd(c),'District')
    return
  }
  if(id==='guide')for(const [k,text]of Object.entries(tours))
    add('about'+k,({labour:'Work',table:'A home',west:'The crossing',word:'Language',benches:'City hall',gods:'Religion'})[k],{hours:0},()=>c.log(text))
  if(id==='directory'&&f.track)add('forget','Stop following '+cast[f.track].name,{hours:0,group:'District'},()=>{
    f.track=''
    c.log('You let the page fall back in the book.')
  })
  const handler={
    passage:berths,people:residents,directory,goods:market,school,osi:school,mar:school,hearings:interpreter,press,living:rooms,
    fit:fits,cook,bath:dye,field,council:laws,roll:elections,prayers:rites
  }[id]
  if(handler)handler(c,add)
  wellPages(c,add,id)
}
function scene(c){
  if(c.at==='portSwan')return seaText(c)
  if(!Object.hasOwn(places,c.at))return
  const f=c.f,id=panel(c),k=here(c)
  if(id.startsWith('face'))return onsite(c,id.slice(4))?portrait(c,id.slice(4)):cast[id.slice(4)].name+' has gone to '+site(spot(f,id.slice(4),c.hour))+'.'
  if(id==='passage')return berthScene(c)
  if(['school','osi','mar'].includes(id))return languageScene(c)
  if(id==='living'||id==='fit')return roomText(c)
  if(id==='bath')return bathScene(f)
  if(id==='field')return f.farm?rows(c):'Three strips lie one below the other. The head tank is full of frogs.'
  if(id==='council'||id==='roll')return f.run?pollText(c):id==='council'||f.bill?tally(c):registerScene(f)
  if(id==='prayers')return observance(c)
  if(id==='news')return f.news.join('\n\n')
  if(id==='people')return crowd(c)
  if(id==='directory')return tracker(c)||'Choose a shore and a bench.'
  if(id)return wellScene(c,id)
  const text=[]
  if((k==='Gate'||k==='Light')&&!f.visits)text.push('The packet crosses the Strait in five watches. You can work for passage.')
  if(k==='House'&&f.square)text.push('A new sign · '+f.square+'.')
  if(f.lockout==='standing'&&['Gate','Mill'].includes(k))text.push(labourNote(f,c.hour))
  if(k==='Field'&&f.garden)text.push(f.garden==='open'?'A strip of bright green at the head of the fields.':'The new rail fence cuts the grazing land in two.')
  if(k==='Chapel'&&f.ward)text.push('In the inshore ward a man bends his head low over a page of letters.')
  if(k==='Mill'&&f.lockout==='union')text.push('Above each door a length of red rope for stopping the walk.')
  if(f.company)text.push(cast[f.company].name+' walks beside you.')
  return text.join(' ')
}
function journal(c){
  const f=c.f,a=[]
  if(!f.been)return
  a.push(wellNote(c),burialNote(f))
  if(f.run)a.push(pollText(c))
  if(f.bill)a.push('Division in '+(f.bill.due-c.hour)+'h. '+tally(c).split('.')[0]+'.')
  if(f.rent>c.hour&&!f.deed)a.push('Eight Doors · lease '+(f.rent-c.hour)+'h.')
  if(f.vow)a.push('Promise at '+(f.vow==='bowl'?'the Mothers’ House':'Saint Even’s')+(f.bless>c.hour?' · '+(f.bless-c.hour)+'h.':' needs renewal.'))
  const waiting=f.ready.filter(k=>!f.reserved.includes(k)&&!f.sailing?.friends.includes(k))
  if(waiting.length)a.push('Book passage with '+waiting.map(k=>cast[k].name).join(', ')+'.')
  if(f.reserved.length)a.push('Reserved · '+f.reserved.map(k=>cast[k].name).join(', ')+'. Choose your own passage.')
  if((f.notice||f.alias)&&!f.aliasEnd){
    if(f.alias&&!f.matched)a.push('Check Benna’s ticket at the Salt Exchange above Forty Stairs.')
    else a.push('Find Benna Clay · '+(f.company==='ben'?'travelling with you.':site(spot(f,'ben',c.hour))+'.'))
  }
  if(f.moves.ben&&!f.explain)a.push('Meet Benna at his father’s door on Narrow Hill.')
  if(f.reply)a.push('A reply from Lord Clay is due in '+(f.reply-c.hour)+'h.')
  else if(f.letters.includes('set')&&!f.ready.includes('set'))a.push('Invite Set Burn at Dar Light. Lord Clay paid the passage.')
  if(f.button&&!f.sewn){
    a.push(!f.sleeve?'Find Ia Len, usually at the works by day.':!f.list?'Check the list on the Writing Steps.':!f.found?'Take ship to Dar Light. Visit the Courtyard of Palms.':!f.promise||!f.aunt?'Speak to Nia and Ren on the western shore.':!f.destination?'Offer a home to Nia in Dar or ask Ia about returning.':f.moves.nia||f.moves.ia?'Place the chairs in the new home at the Eight Doors or Mothers’ House.':'Take the Len family across the Strait.')
  }
  if(f.lockout==='standing'||Object.hasOwn(places,c.at)){
    a.push(labourNote(f,c.hour),auditNote(f),tracker(c))
    const active=Object.entries(f.lives).filter(([,v])=>!v.closed&&!v.help)
    if(active.length)a.push('Neighbours · '+active.map(([k,v])=>cast[k].name+' '+(v.due-c.hour)+'h').join(', ')+'.')
  }
  return a.filter(Boolean).join(' ')||undefined
}
export default {
  id:'port',title:'The Long Quay',guide:{at:'coast',text:'Walk into Weighwater to find work and lodgings, learn Osi and Mard, or take ship for Tarsa.'},
  needs:['path','tenement'],
  places:{...places,portSwan:{name:'The Lesser Swan',links:[],desc:'Five watches across the Strait. Bilge above five costs timber. A broken hull costs cargo, never passengers.'}},
  items:{...items,...badges,...wellItems},init:initial,scene,journal,tests:[...tests,...wellTests],
  actions(c,add){
    if(c.at==='portSwan')return sail(c,add)
    if(!Object.hasOwn(places,c.at))return
    const id=panel(c)
    if(id)pages(c,add,id)
    else browse(c,add)
  },
  bonuses(c){
    const f=c.f
    if(f.bless>c.hour)return f.vow==='bowl'?{heart:1,speech:1}:{focus:1,spirit:1}
  },
  tick(c,from,to){
    const f=c.f
    if(!f.been)return
    if(f.nextChange<=to)checkLives(c)
    if(f.run||f.bill)civicTick(c)
    if(f.lockout==='standing'&&f.stop<=to)result(c)
    if(f.reply&&f.reply<=to){
      f.reply=0
      bond(f,'lorn',2)
      c.mark('horses','Brought Lord Clay a letter from the dead')
      const paid=f.landed.includes('set')||f.letters.includes('set')
      if(!paid)f.letters.push('set')
      else bond(f,'set',2)
      c.log('A letter from Benna with a little picture of a wooden horse. “My father will pay for the next year.” '+(paid?'Set Burn has already settled his fare. The captain sends his thanks.':'Tucked inside is a paid passage for the captain who brought the good news. Invite Set Burn at Dar Light.'))
    }
    if(f.farm&&Math.floor(from/24)!==Math.floor(to/24))dawn(c,from,to)
  },
  after(c,a,old){
    const f=c.f
    if(c.at==='portSwan'&&f.sailing?.leg===5)finish(c)
    if(c.at===old.at)return
    if(f.panelAt&&f.panelAt!==c.at){close(f);f.lookup=null}
    if(!f.been&&Object.hasOwn(places,c.at)){
      f.been=true
      c.log('“Keep walking, '+c.name+'. Leave the middle free.” The first words you hear in Weighwater are addressed to someone else with the same name. The second time the woman shouts them she is unmistakably talking to you.')
    }
  },
  defeat(c,at){
    if(at!=='portSwan')return
    c.f.sailing=null
    c.f.reserved=[]
    c.log('Your blue passage slips are safe. Book them again before you board.')
  }
}
