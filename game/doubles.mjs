// frost → doublesClub. doubles:school grants doublesBoots (speed 2).
// :flags, :bank, :echo are the local cups. :crown wins doublesChain.
// :sedge, :tal, :jory unlock permanent pair techniques (f.path).
// doublesPit: :window gives doublesCoat, :vat bread, :bell doublesPole,
// :door frees Fia’s shadow and gives doublesOar. See game/lists/ for Fia.
// :tour completes the local tour and grants the sleigh. :sisters is the encore.
import {clubActions,clubText,startShow} from './doubles/club.mjs'
import {shows,booking,booked,audition,tourCars} from './doubles/company.mjs'
import {invitations,visitsAt,visitText,lead} from './doubles/partners.mjs'
import {pitActions,pitText,pitLead} from './doubles/pit.mjs'
import {tests} from './doubles/tests.mjs'

export default {
  id:'doubles',title:'Cutwater Ice Club',
  needs:['lists'],
  guide:{at:'frost',text:'At Cutwater Ice Club, take a partner down a frozen millrace and skate for the Chain of Falls.'},
  places:{
    doublesStage:{name:'The travelling ice',links:[],desc:'The company has levelled a strip of ice with a hot iron. A boy in a paper hat holds the flats upright against the wind.'},
    doublesClub:{name:'Cutwater Ice Club',links:['frost'],desc:'Behind the old sawmill a long strip of black ice runs between two stands. A large lady sits on the lid of the boot bin, sewing bells to a pair of trousers.'},
    doublesPit:{name:'The sawing pit',links:[],desc:'You are standing below the millpond. A long glass knife runs over the ice above your head. In the high window of the pit you can see the Fox and Firkin burning.'}
  },
  items:{
    doublesBell:{name:'Company bell',slot:'charm',traits:{heart:2,speech:1},tags:'silver metal',desc:'A little silver bell from the costume room. All the players know the note.'},
    doublesTicket:{name:'A ticket for two banks',slot:'charm',traits:{spirit:2,sail:2},tags:'paper',desc:'Above water the ticket says Row One. In the rain it says Row Two. Wear it to use Two banks in single fencing bouts.'},
    doublesBoots:{name:'Cutwater boots',slot:'feet',traits:{speed:2},tags:'leather metal',desc:'Two sizes and three buckles. With the blades folded up they are excellent for a long stride.'},
    doublesChain:{name:'Boat link',slot:'charm',traits:{heart:1,focus:2},tags:'gold metal',desc:'One fourth of the Chain of Falls. A little boat with four souls aboard.'},
    doublesCoat:{name:'Double coat',slot:'body',traits:{warmth:2,fire:1},tags:'cloth wool',desc:'Two boiled-wool coats sewn back to back. The little pockets are still full of flour.'},
    doublesPole:{name:'Bell fork',slot:'tool',traits:{haul:2},tags:'wood tool',desc:'A pole for staving off half a ton of brass.'},
    doublesOar:{name:'Charcoal oar',slot:'offhand',traits:{sail:2},tags:'wood',desc:'Barely as long as a hand, with a shadow that reaches easily to the water. Signed by a girl at Cutwater.'}
  },
  init:()=>({key:'',run:null,last:null,path:{},visits:{},invited:{},won:{},best:{},result:'',nights:{},cuts:{},sheet:null,taught:'',shows:{},gig:'',coach:false}),
  scene(c){
    if(c.at==='doublesClub'||c.at==='doublesStage')return clubText(c)
    if(c.at==='doublesPit')return pitText(c)
    if(c.at==='high'||c.at==='red'||c.at==='frost')return visitText(c)
  },
  actions(c,add){
    if(c.at==='doublesStage')return clubActions(c,add)
    if(booked(c))audition(c,add,(id,m)=>startShow(c,id,m))
    if(c.f.coach||c.at==='doublesClub'&&c.done('doubles:tour'))tourCars(c,add)
    if(c.at==='doublesClub'){
      clubActions(c,add)
      if(!c.f.run&&!c.f.book){
        invitations(c,add)
        booking(c,add)
        if(c.f.won.school)add('pit','Climb into the sawing pit',{hours:0,group:'Off the ice',hint:'Cut a path through the fire below the millpond.'},()=>{
          c.move('doublesPit')
          c.log(c.done('guild:reda')?'The fire watch lend you a little more ice.':c.done('guild:redb')?'The ink that burns has picked out every window on the ice.':'Down twenty rungs of a ladder with a long glass knife between your teeth.')
        })
        if(c.done('lists:sisters')&&c.items.listsFoil)add('south','Row south with Fia',{group:'Off the ice',hint:'Straight through to the backwater boathouse.'},()=>{
          c.move('listsSlip');c.log('Your oars catch and pull at the cracks in the ice. When you lift them clear the blades are full of yellow leaves. The old weir is just ahead.')
        })
      }
    }else if(c.at==='doublesPit'){
      pitActions(c,add)
    }else if(c.at==='high'||c.at==='red'||c.at==='frost')visitsAt(c,add)
  },
  journal(c){
    const f=c.f
    if(!f.key)return
    return [f.gig?'Play '+shows[f.gig].name+' at the '+shows[f.gig].where+'.':'',f.run&&!f.run.art?'Run paused at Cutwater on leaving.':!f.won.school?'Sunday school at Cutwater, off the Pale Reach.':!f.won.crown?'Win two cups at Cutwater, then enter the Chain of Falls.':'',lead(f),pitLead(f)].filter(Boolean).join(' ')||undefined
  },
  tests
}
