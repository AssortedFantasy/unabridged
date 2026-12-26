// The Long Sundays. From Yearwood. cradle:nGrown and cradle:pGrown at 18,
// cradle:family when both are adults. cradleQuilt is wearable and never needed
// in inventory to continue the story. Time here advances on explicit actions.
import {home,initial,picked} from './cradle/common.mjs'
import {growing,growingScene} from './cradle/growing.mjs'
import {away} from './cradle/away.mjs'
import {tour,tourScene,tourNote} from './cradle/tour.mjs'
import {invites,available,squareScene,squareActions} from './cradle/visits.mjs'
import {flats,front,lettersScene,lettersActions,letterNote} from './cradle/children.mjs'
import {promiseNote,promiseScene,promiseActions} from './cradle/promises.mjs'
import {countryScene,countryActions} from './cradle/country.mjs'
import {fairScene,fairActions,fairState} from './cradle/fair.mjs'
import {tests} from './cradle/tests.mjs'
export default {
  id:'cradle',needs:['school','kin'],title:'The Long Sundays',
  guide:{at:'orchard',text:'Help Bena raise two children in the shelter of a Yearwood bathhouse.'},
  places:{cradleDoor:{name:'Upstairs at the children’s',links:[],desc:'A coat under yours on the hook. You find yourself straightening the collar.'},cradleCart:{name:'The travelling baths',links:[],desc:'Two tubs in a wagon. The sky reflected twice.'},cradleRow:{name:'Damson Row',links:['orchard'],desc:'A terrace of bathhouses between two rings of a damson tree. The little front gardens are older than the backs.'}},
  items:{
    cradleTicket:{name:'Child’s fair ticket',desc:'Admit one child and a grown-up. The date is tomorrow.',slot:'charm',traits:{luck:2},tags:'paper'},
    cradleGold:{name:'Golden fair pass',desc:'There’s a little scratch in the gold for each of four remembered wishes.',slot:'charm',traits:{luck:2,heart:1,guile:1},tags:'gold'},
    cradleCrown:{name:'Crown of the little country',slot:'head',traits:{speech:2,spirit:1},tags:'fruit',desc:'A yellow curl of peel, just large enough for a monarch.'},
    cradleSpoon:{name:'The tenth place',slot:'offhand',traits:{heart:2,luck:1},tags:'silver',desc:'A spoon for the person who thought there was no room for them at the table.'},
    cradleButton:{name:'Button from another coat',desc:'Twice as many years behind it as ahead.',slot:'charm',tags:'cloth',traits:{heart:2,focus:2}},
    cradleAlbum:{name:'Bena’s book of bathers',desc:'Quick pen portraits, signed by the artist.',slot:'offhand',traits:{sight:2,heart:1},tags:'book art paper'},
    cradleBrush:{name:'Long bath brush',desc:'A handle long enough to reach a booted toe.',slot:'tool',traits:{vigor:4},tags:'wood tool'},
    cradleCopper:{name:'Copper medal of the laundries',desc:'Every guest on the list got a turn.',slot:'charm',traits:{craft:1,heart:1},tags:'copper metal'},
    cradleQuilt:{name:'The Sunday quilt',desc:'Nine squares of family history. Worn over the shoulders when the nights turn cold.',slot:'back',traits:{warmth:3,heart:1},tags:'bedding cloth'}},
  init:()=>({...initial(),...flats(),...fairState(),words:Array(9).fill(-1),doneToday:[],plan:false,road:[0],best:0,guests:[],guestLeaf:-1,then:-1,who:'',redone:[],tour:false,bath:null,lists:[],meals:[],dinner:false,closed:false,supper:0,aid:false}),
  scene(c){
    if(c.at===home&&c.f.page==='fair')return fairScene(c)
    if(c.at===home&&c.f.page==='promise')return promiseScene(c)
    if(c.at===home&&c.f.page==='country')return countryScene(c)
    if(c.at===front||c.at===home&&c.f.page==='letters')return lettersScene(c)
    if(c.at===home&&c.f.page==='square')return squareScene(c)
    if(c.at===home&&c.f.page==='visitors')return 'The night nursery sends visitors with a little time to spare. Each visitor brings an extra Sunday once. Choose one per leaf.'
    if(c.f.leaf===9)return tourScene(c)
    if(c.at===home)return [growingScene(c),promiseNote(c.f)].filter(Boolean).join('\n\n')
  },
  actions(c,add){
    const f=c.f
    if(f.leaf===9){
      if(c.at===home){
        fairActions(c,add)
        if(f.page==='fair')return
      }
      countryActions(c,add)
      if(c.at===home&&f.page==='country')return
      lettersActions(c,add)
      if(c.at===front||c.at===home&&f.page==='letters')return
      if(c.at===home)squareActions(c,add)
      if(f.page!=='square'||c.at!==home)tour(c,add)
      return
    }
    if(c.at===home&&f.boy&&!f.trip){
      if(picked(f,'table')>=0)promiseActions(c,add)
      if(f.page==='visitors')invites(c,add)
      if(!f.page&&picked(f,'table')>=0&&f.guestLeaf!==f.leaf&&available(c))
        add('visitors','Welcome a nursery visitor',{hours:0,hint:'Gain an extra Sunday and a patch.'},()=>{f.page='visitors';c.log('A knock at the back door.')})
    }
    away(c,add)
    if(c.at===home&&c.f.leaf<9)growing(c,add)
  },
  journal(c){
    const f=c.f
    if(!f.call)return
    if(f.trip)return 'Take the children to '+c.place(f.trip).name+' or unpack at Damson Row.'
    if(f.leaf===9)return [letterNote(c),tourNote(c)].filter(Boolean).join(' ')
    return 'Damson Row, Yearwood · Leaf '+(f.leaf+1)+'/9 · '+(!f.boy?'Name the baby.':picked(f,'table')<0?'A family question at the kitchen table.':f.left+' Sundays. Sew a square to pass two years.')
  },
  tests
}

