// The Western College. stHall is public off court. A clerk at ruin also
// enrols readers. Mark study:<discipline> qualifies in survey/law/ward/
// tide/assay/star. study:college = all six, study:return = the settlement,
// study:circulation = all six copies deposited. Relevant items and materials
// listed in study/common.mjs. Any gear can bear an opt-in personal pattern.
// Older adventures should check c.done for credentials and c.state.bag before
// asking for a local material. No dependency from other games is required.
import {ids,courses,items,title,chairs,count,menu} from './study/common.mjs'
import {record,subjects,subject,read,qualify,fieldView,fieldSummary,fieldHere,supplies,warrants,practice,permit,modify,discharge} from './study/field.mjs'
import {exercise,caseView} from './study/exercises.mjs'
import {engraverPages,inlayText,engraving,respond,inlayBonuses,age} from './study/seals.mjs'
import {shapesView,shapeActions,physicalBenefits,living,routes,shapeName} from './study/forms.mjs'
import {council,councilView,legacy,historyBenefits} from './study/hearing.mjs'
import tests from './study/routes.mjs'

const places={
  stHall:{name:'Western College',links:['court'],desc:'On the north side of the court a strip of land was left for the clerks. Their six rented rooms became a college when the first return of the missing was put into their care.'},
  stForge:{name:'Engravers’ Court',links:['stHall'],desc:'The street ends in a roofed court. On three sides the engravers sit facing outwards for the light. A fourth row of benches stands empty for holders of letters from the college.'},
  stRoll:{name:'Lower Ward Commission',links:['stHall'],desc:'At the far end of the table a portrait in oils shows the old landing before the flood. The painter appears to have been on a boat. You can see under the boards.'}
}
const desktop=c=>Object.hasOwn(places,c.at)
const root=c=>c.f.page||(desktop(c)?'home':'')
function intro(c){
  const f=c.f
  if(c.at==='stRoll')return councilView(c)
  return [
    fieldView(c),
    c.at==='stHall'?(c.done('study:college')?
      'The clerk opens your book at the back. All six examiners have initialled the page. “You’ll have to tell me which chairs you want. I can’t sit you in all of them.” Choose a discipline to change your appointment.':
      'Choose a discipline. Record two sites, or one site and a qualifying object or deed. You can leave a practical unfinished and return to it.') :
    c.at==='stForge'?(f.major?
      'Equip an article in Character, then choose Inscriptions to set your terms. You can prepare materials here.':
      '“Help yourself to the little bench for the amber,” says an engraver. “The big ones are for graduates.” Choose Disciplines to check your sources or sit a practical here.'):'',
    f.shape?shapeName(f)+' · '+(f.shape.until-c.hour)+'h left.':''
  ].filter(Boolean).join('\n\n')
}
function open(c,add){
  const f=c.f
  if(c.at==='stRoll')council(c,add)
  if(c.at==='stHall')read(c,menu(add,'Disciplines'))
  if(c.at==='stForge')supplies(c,add)
  record(c,add)
  legacy(c,add)
  const show=menu(add,'Field book')
  const option=(id,page,label,hint,why='')=>show(id,label,hint,()=>{
    f.page=page;c.log(label+'.')
  },why)
  if(c.at!=='stHall')option('schools','schools','Disciplines','Evidence, examinations and appointments.')
  if(f.major){
    option('practice','practice','Routes and work','Use the privileges of your active chairs.')
    option('warrants','warrants','Warrants',permit(c)||'Buy a single material exemption for a timed action.')
    option('seals','engravings','Inscriptions','Bind a power to equipped gear or manage an existing pattern.')
    if(count(f.degrees)>1)option('shapes','forms','Transformations','Combine the licences of two disciplines.')
    if(c.at!=='stForge')option('supplies','supplies','Materials and instruments','Make an engraver’s rule or use one in the field.')
  }
  if(!desktop(c)){
    show('hide','Close the field book','Return to the present scene.',()=>{f.page='';c.log('You wrap the book in its cover.')})
    show('pack','Stow until the next college visit','Hide the travelling field book. Recover it at the Keep or any college desk. Powers already in force continue.',()=>{
      f.page='';f.packed=true;c.log('The college porters will return your book at the Keep or any college desk.')
    })
  }
}
export default {
  id:'study',title:'The Western College',
  guide:{at:'court',text:'Visit the Western College to take up a discipline, trace the western returns and inscribe powers on your equipment.'},
  items,places,tests,modify,needs:['words','loop','logic','library','sail'],
  init:()=>({
    joined:false,page:'',k:'',degrees:{},records:{},verdicts:{},work:{},sampleDay:{},major:'',minor:'',
    glyphs:[],vows:[],grace:{},moulds:{},shape:null,
    bill:[2,1,1,1],clause:null,capital:0,promises:{},conversed:{},towns:{}
  }),
  scene(c){
    const f=c.f
    if(!f.joined)return
    const page=root(c)
    if(!page)return
    if(engraverPages.includes(page))return inlayText(c)
    switch(page){
      case 'home':return intro(c)
      case 'schools':return 'Choose a tradition. At the college, two sources let you sit for a licence. Only your active chairs provide standing benefits, work, transfers and warrants.'
      case 'course':return subjects(c,f.k)
      case 'case':return caseView(f)
      case 'practice':return fieldSummary(c)
      case 'warrants':return permit(c)||'A warrant supplies one unit on the next eligible timed action that lists that material as a cost. Does not cover college work, buying or selling. You may cancel for a refund at any time before use. A paper of safe conduct is used before a reagent.'
      case 'supplies':return 'Make supplies at the Western College, at the Engravers’ Court or with an engraver’s rule equipped. You can make the rule anywhere. Compare specimens once a day per discipline to receive reagents.'
      case 'forms':case 'shape':case 'destination':return shapesView(c)
    }
  },
  actions(c,add){
    const f=c.f
    if(!f.joined){
      if(c.at==='ruin'||desktop(c))add('join','Sign the western roll',{hint:'Take a free field book. Collect two sources in any of six disciplines to sit for a licence at the Western College off the Last Court.'},()=>{
        f.joined=true;f.page='home'
        c.give('stAmber');c.xp('lore')
        c.log('The clerk gives you a book bound in the grey cloth of the late levy. There is a name under your own on the flyleaf. “You may use the blank pages. Leave the old entries where they are.”')
      })
      return
    }
    routes(c,add)
    const show=menu(add,'Field book')
    if(f.packed&&(desktop(c)||c.at==='ruin'))show('unpack','Recover the field book','Restore the travelling controls.',()=>{
      f.packed=false;f.page='home';c.log('The porter checks the thread across the clasp and lets you have the book.')
    })
    const page=root(c)
    if(!page){
      if(!f.packed){
        const find=fieldHere(c).find(x=>!f.records[x.k+c.at])
        show('book',find?'Field book · '+title(find.k)+' source':'Open field book','College work, equipment and local practice.',()=>{
          f.page='home';c.log('You open the book at '+c.place(c.at).name+'.')
        })
      }
      return
    }
    if(page==='home')return open(c,add)
    show('back','Field book index','Return without spending anything. An examination slate is saved.',()=>{
      f.page='home';f.draft=null;c.log('You turn back to the first leaf.')
    })
    if(engraverPages.includes(page))return engraving(c,add)
    switch(page){
      case 'schools':return read(c,show)
      case 'course':return subject(c,add)
      case 'case':return exercise(c,add,k=>qualify(c,k))
      case 'practice':return practice(c,add)
      case 'warrants':return warrants(c,add)
      case 'supplies':return supplies(c,add)
      case 'forms':case 'shape':case 'destination':return shapeActions(c,add)
    }
  },
  bonuses(c){
    const f=c.f
    if(!f.joined)return
    const stats={}
    const apply=part=>{for(const [k,n] of Object.entries(part))stats[k]=(stats[k]||0)+n}
    if(f.major)apply(chairs(f.major))
    if(f.minor)apply(chairs(f.minor,true))
    inlayBonuses(c,apply);physicalBenefits(c,apply);historyBenefits(c,apply)
    return stats
  },
  tick(c,from,to){
    if(!c.f.joined)return
    age(c);living(c,from,to)
  },
  after(c,a,previous){
    const f=c.f
    if(!f.joined)return
    if(previous.at!==c.at){
      f.page='';f.draft=null;f.clause=null
    }
    discharge(c,a);respond(c,a,previous)
  },
  journal(c){
    const f=c.f
    if(!f.joined)return
    const out=[]
    if(f.packed)out.push('Field book stowed. Recover at the Keep or college.')
    if(!count(f.degrees))out.push('Find two sources in one discipline and take the practical at the Western College, off the Last Court.')
    if(f.practice)out.push('Unfinished practical · '+title(f.practice.k)+'.')
    if(f.major&&f.minor)out.push(title(f.major)+' and '+title(f.minor)+'.')
    if(f.ticket)out.push(permit(c))
    if(f.shape)out.push(shapeName(f)+' · '+(f.shape.until-c.hour)+'h remaining.')
    if(count(f.degrees)>=2&&!f.charter)out.push('You qualify to put the western return before the Lower Ward Commission.')
    if(f.charter&&count(f.towns)<6)out.push('Copies carried to '+count(f.towns)+'/6 districts. Consult the return at the Lower Ward Commission.')
    return out.join(' ')||undefined
  }
}
