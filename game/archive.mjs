// West Bank Library → arStacks → arEar, arTable and arBind. The three
// language qualifications archive:bank / pit / sea extend into library and
// press. All three grant archive:translator and arLexicon. Readings earn
// archive:visit<guest>, archive:listeners (three, arBell). archive:edition
// is the first personal arReader. Its two bound chapters drive bonuses.
// archive:full = all shelves, archive:margins = six annotations studied.
import {books,acts,titles,catalogue} from './archive/books.mjs'
import {school,languages,lessonNote,lessonScene} from './archive/tongues.mjs'
import {stacks,table,post,fieldActions,tableActions,roomScene,guestsNote} from './archive/table.mjs'
import {tests} from './archive/replays.mjs'
import {season,weather} from './weather/climate.mjs'
// arCut off arBind. archive:turn/paid/names + lash/jack/rise (one per town).
// cut + side for a linked pair. blood = sold names. Endings mouths/shaft/ironbox.
import {pit,outlaw,outlawScene,outlawNote,banInit} from './archive/outlaw.mjs'

const bind='arBind'
const rooms=[school,stacks,table,bind,pit]
const shelves=Object.keys(books)
const chapter=id=>titles[id]
const title=id=>chapter(id)[1]
const practice=id=>chapter(id)[3]
const workAt=id=>shelves.find(k=>books[k][1].some(([i])=>id===i))
const readMark=(f,id)=>f.read.includes(id)
const pinned=(f,id)=>f.hold.includes(id)
const annotated=(c,id)=>{
  const note=chapter(id)[5]
  if(note&&c.done(note[0]))return note[1]
}
const keyTitles=f=>f.hold.map(id=>title(id)+' ('+practice(id)+')').join(' and ')||'empty'
const topics={
  Ask:{speech:2},Notice:{sight:2},Wait:{focus:2},Make:{craft:1},Share:{heart:1},Stand:{guard:1}
}
// One extra trade in a collection of two pieces on the same shelf.
const special={
  letters:{speech:1},witness:{guile:1},poems:{spirit:1},annals:{lore:1},botany:{wild:1},
  mines:{dig:2},argue:{focus:1},fiction:{luck:1},house:{warmth:2},tongues:{sail:1}
}
function bindTraits(ids){
  if(!ids||ids.length!==2)return {}
  const a=practice(ids[0]),b=practice(ids[1]),s=workAt(ids[0])
  const out={...topics[a],...topics[b]}
  if(s===workAt(ids[1]))for(const [k,v] of Object.entries(special[s]))out[k]=(out[k]||0)+v
  return out
}
const status=ids=>Object.entries(bindTraits(ids)).map(([k,n])=>'+'+n+' '+k).join(' · ')
const menu=(add,id,label,fn,hint='',group='Card index')=>add(id,label,{hours:0,hint,group},fn)
const point=f=>f.shelf?books[f.shelf][1]:catalogue.filter(r=>r[3]===f.topic)
function indexText(c){
  const f=c.f
  const bed=f.shelf?books[f.shelf][0]:f.topic?'Reading practice · '+f.topic:'The West Bank archive'
  const newNotes=f.read.filter(id=>annotated(c,id)&&!f.comments.includes(id)).length
  return bed+' · '+f.read.length+'/'+catalogue.length+' read. '+(newNotes?newNotes+' fresh notes in books you have read. ':'')+
    (f.open?'Open · '+title(f.open)+'. ':'')+'Bookmarks · '+keyTitles(f)+'. '+
    (f.guest?guestsNote(c):'Use the subject index for the readers at the long table. Bind two bookmarks for skills on the road.')+
    (f.shelf?' Pair on this shelf for '+Object.entries(special[f.shelf]).map(([k,n])=>'+'+n+' '+k).join(' ')+'.':'')
}
const methods={
  Ask:'Find a question that leaves room for the answer.',Notice:'Look again at something easy to miss.',
  Wait:'Give somebody time without demanding a decision.',Make:'Do a small, practical thing together.',
  Stand:'Speak in a room where a voice is missing.',Share:'Arrange for two people to carry the work.'
}
function volume(c,id,review=false){
  const f=c.f,[,heading,by,act,text]=chapter(id),comment=annotated(c,id)
  // The long table asks for the latest passage read on a subject. Keep
  // that order through rereads without awarding first-reading XP twice.
  const previous=f.read.indexOf(id)
  if(previous>=0)f.read.splice(previous,1)
  f.read.push(id)
  if(previous<0){
    if(f.read.length%3===0)c.xp('lore')
    if(f.read.length===catalogue.length){
      c.mark('full','Read every work in the archive')
      c.give('arDesk')
      c.log('Tib draws a little picture of your foot under the table. This time the eyes in the picture of the reader are open. He gives you the sloping board on which he has been doing his writing.')
    }
  }
  if(!review)f.open=id
  if(comment&&!f.comments.includes(id)){
    f.comments.push(id)
    c.xp('lore')
    if(f.comments.length===6){
      c.mark('margins','Collated six new accounts with the old texts')
      c.give('gem')
      c.log('For your account of the additions to six books the proofreaders send you a little hard stone that will draw a line across a sheet of glass.')
    }
  }
  c.log(heading+' · '+by+'\n\n'+text+(comment?'\n\nA later addition — '+comment:'')+'\n\n'+act+' · '+methods[act])
}
function controls(c,add){
  const f=c.f,id=f.open
  if(!id)return
  const g='Open · '+title(id)
  if(!pinned(f,id))menu(add,'mark','Bookmark “'+title(id)+'”',()=>{
    if(f.hold.length===2)f.hold.shift()
    f.hold.push(id)
    c.log('Your bookmarks · '+keyTitles(f)+'. '+status(f.hold))
  },(f.hold.length===2?'Replaces “'+title(f.hold[0])+'”. ':'')+'Take to the long table or the bindery.',g)
  else menu(add,'unmark','Take out the bookmark',()=>{
    f.hold=f.hold.filter(b=>b!==id)
    c.log('Your bookmarks · '+keyTitles(f)+'.')
  },'',g)
  if(f.topic!==practice(id))menu(add,'related','Find other works · '+practice(id),()=>{
    f.topic=practice(id)
    f.shelf=''
    c.log(methods[f.topic])
  },'',g)
  if(f.shelf!==workAt(id))menu(add,'aisle','Go to '+books[workAt(id)][0],()=>{
    f.shelf=workAt(id)
    f.topic=''
    c.log('The backs of the other books give the shelf mark for '+books[f.shelf][0]+'.')
  },'',g)
}
function browse(c,add){
  const f=c.f
  if(f.shelf||f.topic){
    menu(add,'index','Return to the index',()=>{
      f.shelf=f.topic=''
      c.log('The book lies open on the stool where you set it down.')
    })
    controls(c,add)
    for(const [id,name,by,tag] of point(f)){
      const read=readMark(f,id)
      const label=name+(annotated(c,id)&&!f.comments.includes(id)?' · new note':pinned(f,id)?' · marked':read?' · read':'')
      add('open'+id,label,{hours:read||c.rank('lore')>=6||c.has('libFolio')?0:1,
        hint:by+' · '+tag,group:f.shelf?books[f.shelf][0]:shelves.indexOf(workAt(id))>=5?'Later shelves':'Early shelves'},()=>volume(c,id))
    }
    return
  }
  for(const [i,k] of shelves.entries()){
    const [name,works]=books[k]
    const fresh=works.some(([id])=>annotated(c,id)&&!f.comments.includes(id))
    menu(add,'shelf'+k,name+(fresh?' · new note':''),()=>{
      f.shelf=k
      c.log('A drawer pulls out with six slips under the name '+name+'.')
    },works.filter(([id])=>readMark(f,id)).length+' of 6 read.',i<5?'First aisle':'Second aisle')
  }
  for(const tag of acts)menu(add,'theme'+tag,tag,()=>{
    f.topic=tag
    c.log(methods[tag])
  },methods[tag]+' '+Object.entries(topics[tag]).map(([k,n])=>'+'+n+' '+k).join(' ')+' when bound.','Subject index')
  if(f.read.length)menu(add,'fresh','Find all new additions',()=>{
    const more=catalogue.filter(([id])=>annotated(c,id)&&!f.comments.includes(id))
    c.log(more.length?more.map(([id])=>books[workAt(id)][0]+' · '+title(id)).join('\n\n'):
      'No further additions. The people of the valley come here to write in the books when the story has changed.')
  })
  controls(c,add)
}
function free(c){
  return c.rank('craft')+c.trait('focus')>=5||c.done('library:founder')
}
function benchScene(c){
  const f=c.f
  return 'Bookmarks · '+keyTitles(f)+'. '+(f.hold.length===2?'If bound · '+status(f.hold)+'. ':'Select two works in the stacks first. ')+
    'Different practices combine. Two works from one shelf add a trade. Equip your commonplace book as a tool. A new binding replaces the old contents.'+
    (f.bound.length?'\n\nCurrent copy · '+f.bound.map(title).join(' and ')+'. '+status(f.bound)+'.':'')
}
function binding(c,add){
  const f=c.f
  for(const id of f.hold)menu(add,'proof'+id,'Review “'+title(id)+'”',()=>volume(c,id),'','On the block')
  const same=f.hold.every(id=>f.bound.includes(id))
  if(same||f.hold.length<2)return
  const cheap=free(c),skilled=c.rank('craft')>=3
  const stock=cheap?['']:['cloth',...c.tagged('paper'),...c.tagged('leather'),...c.tagged('cloth')].filter(id=>{
    return id==='cloth'||c.items[id].value<=5&&!c.items[id].slot
  })
  for(const id of [...new Set(stock)].slice(0,6)){
    const label=cheap?'Reuse the old binding':'Bind in '+c.item(id).name.toLowerCase()
    add('bind'+id,label,{hours:skilled?1:3,cost:id?{[id]:1}:{},hint:status(f.hold)+'. Craft and focus 5 or a restored black folio saves materials.'},()=>{
      if(!f.bound.length)c.give('arReader')
      f.bound=[...f.hold]
      if(!c.done('archive:edition')||id)c.xp('craft',2)
      c.mark('edition','Bound two works into a personal commonplace book')
      c.log('You draw the thread through the backs of the two gatherings. What had been two separate piles of loose sheets can now be held open on one hand.\n\n'+f.bound.map(title).join(' with ')+'. Equipped · '+status(f.bound)+'.')
    })
  }
}
const stations={woods:['botany','herb','wild'],fen:['botany','herb','wild'],orchard:['botany','wood','wild'],mine:['mines','ore','craft'],brass:['mines','iron','craft'],red:['mines','oil','craft']}
const pages={
  woods:['mud','reed','gall','prune'],fen:['mud','reed','bud','seed'],orchard:['bud','gall','seed','prune'],
  mine:['haul','frog','found','icicle'],brass:['rasp','cage','frog','icicle'],red:['haul','found','rasp','cage']
}
const fieldText={
  mud:'Little upright leaves flatten in the first sun. You feel for the soft growth under the mud with a bent finger.',
  reed:'In the hollow of a reed this morning’s rain has collected in a little shining capsule. You turn it to where the new leaves are coming through.',
  gall:'The oak has laid in a good supply of ink for the winter. A sound inside the first gall keeps you from cutting it open. A tiny creature saws its way into the light.',
  prune:'Two little cuts and there is a good deal of air between the branches. There was a nest after all, easily missed against the grain of the wood.',
  bud:'A bright track of young trees follows the bend in the path where the old flocks went up into the hills. You take the prunings and leave the fruit.',
  seed:'An old bone peg in the ground with a piece of live wood coming up underneath. You put another peg in and take the rooted piece away.',
  haul:'You name the field above you by the smell of the water in the little stream and show a man the way back into his own cellar.',
  frog:'The watch has room for one more boy at the rope now that the frog is lodged in a wet cloth on the ground outside.',
  found:'Biscuit, fish, pears and a long roll of names. At the last name the company keep very quiet and look down into their bowls.',
  icicle:'The mark on the rim of the clock shows it has been round twice. You call the men back from the shaft before they can lose the night.',
  rasp:'You fit an extra piece to the collar. First with great solemnity and then running as hard as she can the little dog takes you up to the surface.',
  cage:'You show the carpenter the place to put the little narrow step at the foot of the seats. Once it is in even the smallest can ride without having to hang on.'
}
const seasons=['spring','summer','autumn','winter']
function fieldwork(c,add){
  const f=c.f,a=c.at,site=stations[a]
  if(!site||!c.wears('arReader')||f.almanac===c.day)return
  const [s,item,skill]=site
  if(!f.bound.some(id=>workAt(id)===s))return
  const i=seasons.indexOf(season(c)), id=pages[a][i]
  const extra=f.read.includes(id)
  const w=weather(c)
  const quick=s==='botany'?c.rank('wild')>=4||c.trait('rain')>0&&w.wet:c.trait('dig')>=1||c.rank('craft')>=4
  const n=(item==='iron'?1:2)+Number(extra)
  add('almanac',title(id),{hours:quick?1:2,group:'Field almanac',hint:'Earn '+n+' '+c.item(item).name.toLowerCase()+' once today. '+(extra?'You read this chapter.':'Read the original in the stacks for one more.')},()=>{
    f.almanac=c.day
    c.give(item,n)
    c.xp(skill,2)
    c.log(fieldText[id]+' You get '+n+' '+c.item(item).name.toLowerCase()+'.')
  })
}

export default {
  id:'archive',title:'The reading rooms',
  guide:{at:'still',text:'Pass through the West Bank Library into its archive. Read with other people, learn their languages and bind books to carry with you.'},
  needs:['library','press','path'],
  places:{
    [pit]:{name:'The cuttings cellar',links:[bind],desc:'A sweatbox under the library. Somebody is running a press down here on the old mains from the public baths. Each stroke shakes a little more of the white crust off the walls.'},
    [stacks]:{name:'West Bank archive',links:['libHall',school,table,bind],desc:'A straight flight down from Tib’s desk. Light wells set among the roots of the pears cast a green glow over the pages of the index. Heavy chains keep the ladders close to the walls.'},
    [table]:{name:'The long table',links:[],desc:'Little squares of sunlight, moving very slowly, divide up the wood between the cups. A boy has come in with an armful of cushions.'},
    [school]:{name:'The Ear Room',links:[],desc:'Tier on tier of small curved benches right up under the eaves. At a table in the pit a woman is tapping the backs of two spoons together. The people in the top row are copying down every word.'},
    [bind]:{name:'The library bindery',links:[],desc:'A great bed of oak with a strap and a treadle to hold down the pages under the knife. Goose quills roll about in a sieve over a pot of clear glue.'}
  },
  items:{
    arLicence:{name:'Wholesale water licence',desc:'Bought with the rights to fifteen banned works.',slot:'charm',traits:{guile:2,haul:3},tags:'paper'},
    arBite:{name:'Loose End tooth',desc:'A striped canine kept under the tongue for public speaking.',slot:'charm',traits:{speech:3,spirit:2},tags:'bone'},
    arWeight:{name:'Weight of the Nine',desc:'Three lives crossing one another on the body of a brass cylinder.',slot:'offhand',traits:{guard:2,sight:2},tags:'brass metal'},
    arLexicon:{name:'Dictionary of three languages',desc:'Indexed by the movement of a hand, a mouth or a spoon.',slot:'offhand',traits:{speech:2,lore:1},tags:'paper leather'},
    arReader:{name:'Commonplace book',desc:'Bound in the archive. Check its current skills at the bindery. Plant and mining chapters give seasonal work when equipped.',slot:'tool',tags:'paper'},
    arBell:{name:'Library hand bell',desc:'Ring for a hand with heavy books.',slot:'charm',traits:{heart:1,haul:2},tags:'metal brass'},
    arDesk:{name:'Tib’s writing board',desc:'A sloping piece of pear with a little keeper for the pen.',slot:'offhand',traits:{focus:2,craft:1},tags:'hardwood wood'}
  },
  init:()=>({...banInit(),read:[],comments:[],shelf:'',topic:'',hold:[],open:'',bound:[],almanac:0,guest:'',visits:{},heard:[],
    course:'',lessons:{},spoken:[],exercise:null,paid:{},expelled:[],deposit:{},vouched:{}}),
  bonuses(c){
    if(c.wears('arReader'))return bindTraits(c.f.bound)
  },
  scene(c){
    if(c.at===stacks)return indexText(c)
    if(c.at===table)return roomScene(c)
    if(c.at===bind)return benchScene(c)
    return [lessonScene(c),outlawScene(c)].filter(Boolean).join(' ')
  },
  actions(c,add){
    languages(c,add)
    if(c.at===pit||c.f.load)outlaw(c,add)
    if(c.at===stacks)browse(c,add)
    else if(c.at===bind)binding(c,add)
    else if(c.at===table)tableActions(c,add,volume)
    else if(!rooms.includes(c.at)){
      fieldActions(c,add)
      fieldwork(c,add)
    }
  },
  tick(c,from,to){if(Object.keys(c.f.visits).length)post(c,to)},
  journal(c){
    const f=c.f
    if(!f.course&&!f.exercise&&!f.guest&&!f.outlaw&&!Object.keys(f.visits).length)return
    return [outlawNote(c),lessonNote(c),guestsNote(c)].filter(Boolean).join(' ')||undefined
  },tests
}
