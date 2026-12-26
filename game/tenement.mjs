// Public entrance spire → tenementYard. tenement:feast grants tenementLadle,
// family binds all pairs. The house clock advances ONLY via serve.
import {home,name,initial,board,summary,detail,settle,choose,back,knock,tend,move,undo,improve,pantry} from './tenement/house.mjs'
import {dishes,dishView,note,customs,active} from './tenement/friends.mjs'
import {livesInit,livesItems,livesAway,livesEnd,atDoor,visitStory,businessView,business,steam,steamRules,errands} from './tenement/lives.mjs'
import {airInit,airItems,airMenu,airNote,airPages,airViews,airEnd} from './tenement/air.mjs'
import {ferryInit,ferryMenu,party,partyView,partyEnd} from './tenement/ferry.mjs'
import tests from './tenement/tests.mjs'
const rules='Six flats, two to a landing. Work out how to meet everyone’s needs. Front flats have trade, yard flats have quiet. Shop has lift, Bridge has company and Loft has sun. Fittings stay in the flat. A door with any strength shares its gift across the landing and directly up and down, never diagonally.\n\nGive favours at individual doors. One kitchen treat covers everyone. Swap freely before supper. Nothing happens while you’re away. Serving earns a tin and one strength for each family with everything. One missing need costs nothing. Two or more lose one strength. At zero the door shuts. Fill all needs or take their shift to reopen it.\n\nAfter supper, landing mates missing at most one need each can become friends at the washing up. Friends give across any distance. Live across the landing again to offer the house a free treat. Help all six in one sitting for Una’s ladle.'
const views={...airViews,party:partyView,
  table:c=>board(c)+'\n\n'+(!c.f.week?'Knock to see needs, offer favours or swap flats. Serve when ready. Only supper settles accounts.':c.f.notes.length?'Stay for the washing up. '+c.f.notes.length+' conversations waiting.':'Look in on a neighbour or bring out supper.'),
  business:businessView,steam:steamRules,visit:c=>detail(c,c.f.who)+'\n\n'+atDoor(c),move:c=>board(c)+'\nTrade with '+name(c.f.who)+'.',
  fit:c=>detail(c,c.f.who)+'\nTin '+c.f.tin+'. Bring a furnishing to copy for quiet and company.',
  pantry:c=>summary(c)+'\nOne treat per supper. A friendly pair on one landing can put one on for free.',
  dishes:c=>'Friends help from any flat. House customs need two open doors across a landing. '+active(c.f).length+' available in the kitchen.',
  note:c=>dishView(c.f),rules:c=>rules+'\n\n'+c.f.history.join('\n')
}
function table(c,add){
  const f=c.f
  add('serve','Serve supper '+(f.week+1),{hours:4,group:'Basket End',hint:'Apply the forecast above. Clear favours and treats, meet the new pairs and heal 3 plus one per full place.'},()=>{
    settle(c,(ctx,r)=>{livesEnd(ctx,r);airEnd(ctx,r);partyEnd(ctx,r)})
  })
  choose(c,add,'pantry','Go to the kitchen','pantry','Treats, paid work and bread.')
  choose(c,add,'dishes','Stay for the washing up · '+f.notes.length,'dishes','Make friends across each landing. Review old friendships.')
  choose(c,add,'rules','House rules and previous suppers','rules')
  ferryMenu(c,add);airMenu(c,add);undo(c,add);knock(c,add)
}
function visit(c,add){
  visitStory(c,add);tend(c,add,c.f.who);back(c,add)
}
const pages={...airPages,party,business,steam,table,visit,move,fit:improve,dishes,note,pantry(c,add){customs(c,add);pantry(c,add)},rules:back}
export default {
  id:'tenement',title:'The House at Basket End',guide:{at:'spire',text:'Take a room at Basket End and make six households into neighbours.'},
  places:{[home]:{name:'Basket End',links:['spire'],desc:'Three pairs of doors, each pair a little nearer the sky. Below them a table in the yard, laid with bowls nested inside one another like the scales of a fish.'}},
  items:{...airItems,...livesItems,tenementLadle:{name:'Una’s deep ladle',desc:'The extra length in the handle is for serving somebody across the table.',slot:'offhand',traits:{heart:1,warmth:2},tags:'tool wood',value:12}},
  init:()=>({...initial(),...livesInit(),...airInit(),...ferryInit(),commons:[],which:'',extraHand:false}),
  scene(c){
    if(c.at===home)return c.f.signed?views[c.f.page](c):'“We have room in the old pantry. Rent is a turn at the table. Six families, six ways of living, and you can’t get a minute’s sleep unless you know what’s troubling the one upstairs.” Una gives you the last dumpling. “Try it for a night.”'
  },
  actions(c,add){
    if(c.at!==home)return livesAway(c,add)
    if(!c.f.signed)add('join','Take the room over the stove',{hours:0,hint:'Free. Keep house at your own pace. You can leave whenever you like.'},()=>{
      c.f.signed=true;c.log('Your room smells of dried beans. You find a pencil and six little boxes drawn on the wall. “Every time we trade rooms,” says Una, “the children rub out the names.”')
    })
    else pages[c.f.page](c,add)
  },
  journal(c){if(c.f.signed)return 'Basket End in Twelve Towers · '+c.f.week+' suppers, '+Object.keys(c.f.friends).length+' friendships, '+c.f.tin+' tin. '+errands(c)+' '+airNote(c)},
  tests
}



