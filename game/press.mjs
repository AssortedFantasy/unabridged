// Lettered Coast → pressRoom (Little Gull), pressBench, gated pressCistern.
// Items pressCard (publisher), pressDie (Sile convicted), pressType (all 9 reports upheld).
// Deeds press:publisher, issue, appeal, record. press:reply<lead> marks a
// published source's answer. Each upheld report earns its file id:
// votes, flood, loan, march, captain, fleet, rights, road, type. See press/copy.mjs.
// ord/vetch on gaining office, recall if overturned. Ratified regime (exclusive):
// press:captaincy, fleetRule or wards, also settlement. Permanent laws: deeds/iron/rent,
// immunity/charge, open/close. Rescue: brake (safe), broken (flooded).
import {office,bench,vault,start,field,pages,deskScene,tick,leadText,onTheRoad,openVault} from './press/editor.mjs'
import {chamber,chamberScene,tasks,below,belowScene} from './press/politics.mjs'
import {tests} from './press/replays.mjs'
// Sunday supplement · press:letters, :reader (three). pressSatchel improves
// haul and speech. Letter dates use absolute mark hours in press/letters.mjs.
import {lettersInit,lettersNote,lettersScene,letters} from './press/letters.mjs'
// Newsprint war. press:butcher (first deliberate libel), riot, venom (3).
// press:own/free/pulp + lash/jack/rise. baron (two owned). Last issue:
// empire, quiet, rivals or fury. Controlled venues in press/war.mjs.
import {mediaInit,ventures,warScene,warNotes} from './press/war.mjs'
import {greet} from './press/company.mjs'

export default {
  id:'press',title:'The Little Gull',
  needs:['path','exchange'],
  guide:{at:'ink',text:'Take over a coastal newspaper, follow the trail of a stolen vote and decide who speaks for the Sounding.'},
  places:{
    [office]:{name:'Office of the Little Gull',links:['ink',bench],desc:'A shop with its wooden front let down into the street. A long counter, a press screw standing up through the ceiling, three large trays of tiny type. A girl with a dark mark on her wrist tips a black dog off the only chair.'},
    [bench]:{name:'Parliament of the Sounding',links:['ink'],desc:'On the dry side of the pier a boat shed divided into five by green tapes. There is a large kitchen at the back. Each bench has its own lamp, its own bell and a door immediately behind it opening on the sea.'},
    [vault]:{name:'The reservoir under the pier',links:[],desc:'Water welling up through the joints of a black tank. Ranks of little doors, numbered in white, reach away in long perspective. The beat of a drum feels like a finger tapping you between the shoulder blades.'}
  },
  items:{
    pressGlass:{name:'Reporter’s rear glass',desc:'Faces behind you, arranged by motive.',slot:'offhand',traits:{sight:3,guard:1},tags:'glass'},
    pressStud:{name:'Publisher’s jet stud',desc:'An old man’s eye in a ring of silver.',slot:'charm',traits:{guile:2,speech:1},tags:'silver jewel'},
    pressBand:{name:'Ribbon of the three papers',desc:'The width of a black strip across a pair of eyes.',slot:'head',traits:{speech:3,guile:2},tags:'silk'},
    pressVisor:{name:'Reporter’s green visor',desc:'Worn down over the eyes in the glare of a prize fight.',slot:'head',traits:{sight:2,focus:2},tags:'cloth leather'},
    pressRail:{name:'Press train pass',desc:'Take the express from the Little Gull to Twelve Towers, the Ninth Borough or Lorn.',tags:'paper'},
    pressCard:{name:'Publisher’s card',desc:'A gilt gull against a strip of grey sand. Follow your leads from the Little Gull at the Lettered Coast.',slot:'charm',traits:{speech:1},tags:'paper'},
    pressSatchel:{name:'Reader’s satchel',desc:'A little pocket for a strip of addresses. A very large one for everything else.',slot:'back',traits:{haul:2,speech:2},tags:'leather cloth'},
    pressDie:{name:'Sile’s plate',desc:'Print a fresh sheet of bank paper at the Little Gull once a day for 8 coin.'},
    pressType:{name:'Golden alphabet',desc:'Set a letter of credit daily at the Little Gull for a gem.'}
  },
  init:()=>({start:false,vote:0,recall:false,law:{},bill:'',petition:{},teeth:[],rescue:'',final:'',replies:{},...lettersInit(),...mediaInit()}),
  tick,
  journal(c){return [lettersNote(c),leadText(c)||tasks(c),warNotes(c)].filter(Boolean).join(' ')||undefined},
  scene(c){
    const f=c.f
    if(!f.start){
      if(c.at===office)return greet(c)||'“Elver Fine, forewoman. We print the Little Gull when we can afford to run it.” She offers you the chair. “Can you read a poll sheet? I think somebody’s had this election twice.”'
      if(c.at===bench)return 'There is a seat in the gallery reserved for the publisher of the Little Gull.'
      return
    }
    if(c.at===bench)return chamberScene(c)
    if(c.at===office)return warScene(c)||lettersScene(c)||deskScene(c)
    if(c.at===vault)return belowScene(c)
    if(c.at==='ink'&&f.rescue)return f.rescue
    return onTheRoad(c)
  },
  actions(c,add){
    const f=c.f
    if(!f.start){
      if(c.at===office)add('start','Take the publisher’s chair',{hint:'Learn about the two parties and get your first exhibit.'},()=>start(c))
      return
    }
    field(c,add)
    letters(c,add)
    ventures(c,add)
    if(c.at==='ink'&&(openVault(f)||f.vote))add('down','Go below the pier',{hint:'The reservoir and the machines of the old rescue service.'},()=>{
      c.move(vault)
      c.log('The watch lets your card fall through a slot. It is waiting for you at the bottom, with a little round bite taken out of one corner.')
    })
    if(c.at===vault){
      add('up','Climb to the Lettered Coast',{group:'Travel'},()=>{
        c.move('ink')
        c.log('The man at the trapdoor gives you a hand up. The air is so still outside you have to look at the water to make sure you can hear.')
      })
      below(c,add)
    }
    if(c.at===bench)chamber(c,add)
    if(c.at!==office)return
    if(f.tab==='war'||f.tab==='desk'&&f.papers)return
    pages(c,add)
    if(f.tab!=='desk')return
    if(c.has('pressDie')&&f.die!==c.day)add('sell','Print bank paper',{hint:'8 coin once today.'},()=>{
      f.die=c.day
      c.give('coin',8)
      c.log('A new sheet in the case of the man with the brass ear. Eight coin from a collector upstairs before the paper has dried.')
    })
    if(c.has('pressType')&&f.alphabet!==c.day)add('credit','Set a golden letter of credit',{hint:'One gem each day.'},()=>{
      f.alphabet=c.day
      c.give('gem')
      c.log('Under the pressure of the screw a little grit from the beach comes clear as glass. You take it in a fold of your sleeve to the light.')
    })
  },tests
}
