// Public entrance: bone → ratkingJaw. Ratking uses the Little Flood's train
// or ratKey for an extra pull. Names of external items are checked in bag.
// ratking:wishIxJ = petitioner J won suit I in suits.mjs. DinnerN and lawN
// follow gauntlet and court order respectively (lowercase IDs).
import {braid,court,courtScene,solved,doneMeals,bills} from './ratking/court.mjs'
import {hearingScene,hearings,newCoaches} from './ratking/hearing.mjs'
import {suits} from './ratking/suits.mjs'
import {seaActions,seaScene} from './ratking/river.mjs'
import {hasLine,spoken} from './ratking/vessels.mjs'
import {openTo,desk,bench} from './ratking/understudy.mjs'
import {trialAvailable,trialScene,trial,docket,verdicts} from './ratking/inquest.mjs'
import {tests} from './ratking/proofs.mjs'

const at='ratkingJaw'
const summary=f=>f.cash+' silver · '+f.air+' royal breath'+(f.air===1?'':'s')+' · '+solved(f)+' of '+suits.length+' wishes · '+doneMeals(f)+' private dinner'+(doneMeals(f)===1?'':'s')
const intro='Six rats sit on a jawbone, their tails tied together with a piece of old red tape. Five are asleep. The sixth is slicing a boiled egg into six very thin rounds.\n\n“We are the Low King,” says the rat. “You are our seventh hand. We know because the other six are occupied.” She indicates a row of little levers. Above you, a single gold tooth turns on its axis.\n\nEvery year people come here to make a wish on the tongue of a dead giant. Your job is to keep out all but one.'
function shop(c,add){
  const f=c.f
  const trade=(id,n,label,fn)=>add(id,label+' · '+n+' silver',{disabled:f.cash<n?'Not enough silver.':''},()=>{
    f.cash-=n;fn();c.log('Chop initials the receipt with the end of her tail.')
  })
  trade('cash',4,'Change for 3 coin',()=>c.give('coin',3))
  trade('wire',3,'Buy a coil of rope',()=>c.give('rope'))
  trade('ink',3,'Buy a bottle of ink',()=>c.give('ink'))
  if(f.winners[0]===1)add('loaf','Bake with Yen',{hours:2},()=>{c.give('bread',2);c.log('Two loaves with the smell of the long road about them.')})
  if(!f.bait)add('bait','Lay a crumb trail for one extra pull',{cost:{bread:1},hint:'Next audience, up to five pulls.'},()=>{f.bait=true;c.log('A little path, three crumbs wide.')})
  if(f.winners[3]===3)add('tide','Ride an eggshell to the Lantern Sea',{},()=>{c.move('under');c.log('Half a shell is a very fair coracle.')})
}
export default {
  id:'ratking',title:'The Low King',
  needs:['rat'], // Only the two-way understudy replay needs Lorn.
  guide:{at:'bone',text:'Take the levers of a living dungeon. Six rats share a crown and only one visitor can have a wish.'},
  places:{ratkingJaw:{name:'The Parliament of Teeth',links:['bone'],desc:'Far below the hunters’ soup pots, a little golden staircase descends into a mouth big enough to swallow a town.'}},
  items:{
    ratkingCap:{name:'Watchman’s kettle',slot:'head',tags:'iron metal',traits:{guard:2,focus:1},desc:'The straps have been cut to fit a human head.'},
    ratkingStove:{name:'Duff’s travelling stove',slot:'back',tags:'iron tool',traits:{warmth:3,fire:1},desc:'It runs on last year’s nests and the crusts of bread.'},
    ratkingAxe:{name:'Jun’s stone axe',slot:'hand',tags:'stone tool',traits:{dig:3,might:1},desc:'For cutting away the parts of a giant that have begun to set.'},
    ratkingCoat:{name:'Three coats in one',slot:'body',tags:'garment cloth',traits:{guile:1,speech:2,stealth:2},desc:'The night coach inside out is the gold wagon. Turn up the collar and you’re a saint.'},
    ratkingBelt:{name:'Wick’s belt',slot:'body',tags:'leather',traits:{haul:3,vigor:6},desc:'A length of leather once used to hold up a mountain.'},
    ratkingShell:{name:'The schoolroom conch',slot:'offhand',tags:'shell',traits:{sail:3,focus:1},desc:'Put it to your ear to hear children learning their letters.'},
    ratkingFace:{name:'A nameless face',slot:'head',tags:'garment',traits:{stealth:3,guile:1},desc:'It fits. It has always fitted.'},
    ratkingRing:{name:'The champion’s ring',slot:'charm',tags:'metal gold',traits:{heart:2,sail:2},desc:'For the little champion. For coming up again.'},
    ratkingLead:{name:'Herald’s egg',slot:'offhand',tags:'metal lead',traits:{guard:2,might:2},desc:'A royal breakfast heavy enough to sink a small boat.'},
    ratkingNight:{name:'The crown of the night shift',slot:'head',tags:'gold metal',traits:{speech:2,sight:2},desc:'Worn on the stroke of midnight once a year.'},
  },
  init:()=>({begun:false,seat:[0,1,2,3,4,5],deals:Array(6).fill(0),ready:Array(6).fill(false),laws:bills.map(()=>false),
    decisions:[],partners:[],hearing:null,puppet:-1,deep:null,pack:false,lumber:false,immune:false,docks:Array(9).fill(false),lex:Array(7).fill(false),speech:[-1,-1,-1],again:0,question:-1,reading:-1,
    winners:suits.map(()=>-1),medals:[false,false,false],coat:false,cash:0,air:0,page:'',plays:0,which:-1,who:-1,bill:-1,fix:-1,run:null,before:null,coaches:[],bait:false}),
  scene(c){
    if(c.at!==at)return
    const f=c.f
    if(!f.begun)return intro
    if(f.page==='puppet')return desk(c)
    const body=trialScene(f)||seaScene(c)||hearingScene(c)||courtScene(f)
    if(f.run||f.deep)return body
    if(body)return summary(f)+'\n\n'+body
    if(f.page==='shop')return summary(f)+'\n\nA kitchen, a countinghouse and a tin tray of foreign cheeses. Bread buys a pull. A clockwork rat’s hairpin key or a ride on Lorn’s rat train adds one free every time. So does Guile plus Focus 4.'
    if(f.page==='record')return [
      suits.map((s,i)=>s.name+' · '+(f.winners[i]<0?'open':s.wishes[f.winners[i]][0])).join('\n'),
      bills.filter((_,i)=>f.laws[i]).map(([name,hint])=>name+' · '+hint).join('\n'),
      verdicts(f),
    ].filter(Boolean).join('\n\n')
    return [summary(f),braid(f),f.last||'Start with A house on a cart. A single survivor gets the wish. Turn everyone away instead for a breath to spend on laws.',solved(f)===1?'Resolve a second wish. Somebody under the floor is beginning to stir.':''].filter(Boolean).join('\n\n')
  },
  actions(c,add){
    if(c.at==='coast'&&hasLine(c.f,0,5))add('mouth','Walk through the summer beach to Parliament',{},()=>{c.move(at);c.log('Three dresses flutter on the tree.')})
    if(c.at!==at)return
    const f=c.f
    if(!f.begun){
      add('join','Take the seventh hand',{hours:0},()=>{f.begun=true;f.coaches=newCoaches(c);c.log('A copper lever settles into your palm. “Mind the enamel.”')})
      return
    }
    const goto=(page,label)=>add(page||'home',label,{hours:0,...(page==='trial'?{group:'The inquest'}:{})},()=>{
      f.page=page;f.who=-1
      f.question=f.reading=-1
      if(!page) {f.bill=-1;f.fix=-1}
      c.log(label+'.')
    })
    if(f.run){hearings(c,add,goto);return}
    if(f.deep){seaActions(c,add,goto);return}
    if(!f.page){
      if(trialAvailable(f))goto('trial','Investigate · '+docket[f.decisions.length].title)
      if(solved(f)>=2)goto('well','The boat below · '+spoken(f)+'/3 sentences')
      goto('cases','Hear a petition')
      goto('seat','Rebraid the King')
      goto('table','Private dinners · '+f.ready.filter((a,i)=>a&&!f.deals[i]).length+' waiting')
      goto('laws','Put a law to the vote')
      goto('shop','Kitchen and exchange')
      if(f.plays)goto('record','Review wishes, laws and verdicts')
      if(hasLine(f,0,5))add('beach','Walk to Shingle Bay',{},()=>{c.move('coast');c.log('You walk through Wick’s last summer.')})
      return
    }
    hearings(c,add,goto)
    trial(c,add)
    if(f.page==='seat'&&openTo(c).length)goto('puppet','Invite a wax rat from Lorn')
    bench(c,add)
    seaActions(c,add,goto)
    court(c,add,goto)
    if(f.page==='shop')shop(c,add)
    goto('','Return to Parliament')
  },
  journal(c){
    const f=c.f
    if(f.begun)return 'Parliament of Teeth, off the Rib Roads. '+summary(f)+'. '+(f.run?'An audience is waiting in room '+(1+f.run.acts.length)+'.':solved(f)<2?'Get two visitors through alone, in separate audiences.':'Wick has spoken '+spoken(f)+'/3 sentences. '+(f.deep?'The boat waits at pulse '+f.deep.round+'.':''))
  },
  tests,
}

