// Entry at spire → maskWell. The gated lift goes via maskWalk, maskApron,
// maskDoves, maskMirror, maskMile. Standing and money are local. Households
// re-rank on rent night. Outside writers can check mask:washer, :mile, :circle,
// :express, :couture, :master, :empire, :trust, :names, :elector, :hours,
// :law0…5 and :equal / :night / :turn. See items below for transferable goods.
import {init,places,streets,districts,floor,home,names,gates,tenants,
  sum,worth,standing,friends,owned,badge,outlook,settle,free,open,show,optional} from './mask/town.mjs'
import {workScene,jobActions,work} from './mask/work.mjs'
import {person,personScene,supper,supperScene} from './mask/people.mjs'
import {bookScene,capital,capitalScene,manage,manageScene,auction,auctionScene} from './mask/capital.mjs'
import {sky,skyScene,vote,vault,vaultScene} from './mask/sky.mjs'
import {tests} from './mask/tests.mjs'
import {exchange,exchangeScene} from './mask/exchange.mjs'

const items={
  maskSoap:{name:'Black soap',desc:'Four matching signs in a window. Wash a gem out of raw ore at the Rag Well.'},
  maskHook:{name:'Trumpet hook',desc:'One more beat on each bell post route.',tags:'metal tool',slot:'tool',traits:{haul:3}},
  maskCoat:{name:'Coat of samples',desc:'Ride the lift to the highest address among your last six exact fits.',tags:'cloth silk garment',slot:'body',traits:{speech:2,heart:1}},
  maskBell:{name:'Little market bell',desc:'Ring it once per Old Clothes session to post a notice of mourning.',slot:'charm',tags:'brass metal',traits:{guile:1}},
  maskKey:{name:'Triple key',desc:'The three guilds allow an extra stroke in the treasury.'},
  maskRoll:{name:'Roll of the twelve',desc:'Every household in the towers. Grants an extra stroke in the treasury.'},
  maskShade:{name:'Unfolded shadow',desc:'A piece of shade cut to the shape of an orchard. Trade it at Ibis Gate.'},
  maskTown:{name:'Twelve Towers in miniature',desc:'Proof of sole ownership. The people in it are even smaller than you remember.',tags:'art luxury furnishing',value:90},
  maskSeal:{name:'Elector’s seal',desc:'Enter any floor of Twelve Towers. The seal smells of laundry soap.',slot:'charm',traits:{speech:3}},
  maskLevel:{name:'Glass level',desc:'A balance that always reads true. Check a parcel of ore at Copper Delve.',tags:'glass tool',slot:'tool',traits:{craft:1,focus:2}},
  maskCrown:{name:'Night crown',desc:'The long evening of the rich. Rent it to the keepers of the Blue Stair.',slot:'head',traits:{sight:3,spirit:1}},
  maskWatch:{name:'Backward watch',desc:'Tells the hours since your last good deed. Show it to a watchmaker at the Meridian.',slot:'charm',traits:{lore:1,speed:1}}
}
function bonus(c,add) {
  if(c.at==='mine' && c.has('maskLevel')) add('assay','Assay ore with the glass level',{cost:{ore:1},hours:2,hint:'Pick out a bar of iron.'},()=>{
    c.give('iron'); c.log('The ore falls one way and its iron the other. The bubble stands dead level.')
  })
  if(c.at==='sun' && c.has('maskShade')) add('sellShade','Sell a scrap of orchard',{cost:{maskShade:1},hint:'18 coin for shelter from the sun.'},()=>{
    c.give('coin',18); c.log('The merchant pitches the shadow like a tent. By nightfall the whole block smells of pears.')
  })
  if(c.at==='sky' && c.has('maskCrown') && c.time>=18) add('lendCrown','Lend the crown till morning',{scheduled:true,hours:24-c.time+6,hint:'8 coin for an evening of extra light.'},()=>{
    c.give('coin',8); c.log('The lamplighters lean back against the walls and smoke all through the long evening.')
  })
  if(c.at==='clock' && c.has('maskWatch') && !c.done('mask:repairs')) add('repair','Show a watchmaker the backward watch',{hint:'Ask what it remembers.'},()=>{
    c.mark('repairs','Had the backward watch put right'); c.xp('lore',5); c.give('gem')
    c.log('“It’s running perfectly,” she says. “I’ll have to turn the others round.” She hands you a jewel that ticks once every several years.')
  })
}
function scene(c) {
  const f=c.f,d=floor(c)
  if(c.at==='spire' && !f.joined) return 'A basket on the end of a line comes down to street level. Someone has chalked a wage on the side. Outside washers wanted. No address necessary.'
  if(d<0) return
  const ledger='Floor '+d+' · '+f.cash+' faces'+(f.debt?' · owe '+f.debt:'')+' · standing '+worth(f)+' · quarter '+(1+f.season)+' · '+f.shift+'/4 shifts'
  if(f.job) return ledger+'\n'+workScene(c)
  const special={person:personScene,supper:supperScene,capital:capitalScene,manage:manageScene,exchange:exchangeScene,
    book:bookScene,auction:auctionScene,sky:skyScene,vote:skyScene,vault:vaultScene,clockwork:vaultScene}[f.menu]
  if(special) return ledger+'\n'+special(c)
  if(f.menu==='lift') return ledger+'\nSilver weighs twice while people remember you spending it. Your standing is cash '+f.cash+
    ' + last three public expenses '+(f.spends.join(' + ')||'0')+' + signatures '+(friends(f)*4)+' + guilds '+(sum(f.permits)*8)+' + deeds '+(owned(f)*6)+
    '. The lift looks only on the way up. '+(f.fare?'Gilt passes: '+f.fare+'.':'')
  if(f.menu==='work') return ledger+'\nA paid job uses one shift. Three matching signs earn a confidence about a tenant. Learn another trade at a higher address.\n'+
    'Best post run '+f.records[0]+' · recent clients dressed '+f.records[1]+' · policies without a claim '+f.records[2]+' · falls covered '+f.rescued
  if(!f.washed) return ledger+'\n'+(f.shift===4?'The poles are all chained to the rack. Close the rent book for a fresh quarter.':'A woman in wooden shoes shows you the pole rack. “We spend their money. They spend our time. You can have either window.”')
  return ledger+'\nNeighbours: '+tenants(f,d).map(i=>badge(f,i)).join(' · ')+
    '\n'+outlook(f)[0]+' — '+outlook(f)[1]+' '+(f.shift===4?'Close the rent book to move the households and open the next quarter.':'Four paid shifts to a rent night. Time away costs nothing.')+
    (f.peak<5?'\nNext address: '+districts[f.peak+1]+' at '+gates[f.peak+1]+' standing.':'')
}
function lift(c,add) {
  const f=c.f,d=floor(c)
  const costume=c.has('maskCoat')?Math.max(-1,...f.styles.map(i=>home(f,i))):-1
  const access=Math.max(d,standing(f),costume, f.laws[2] || f.reign?5:0)
  for(let k=0;k<6;k++) {
    if(k===d) continue
    const need=access<k
    add('ride'+k,k+' · '+districts[k],{group:'Lift',disabled:need && !f.fare?'Need '+gates[k]+' standing':'',
      hint:tenants(f,k).map(i=>names[i]).join(' and ')+(need && f.fare?' · uses a gilt pass':'')},()=>{
      if(need) f.fare--
      f.peak=Math.max(k,f.peak)
      c.move(streets[k][0]); open(f,'')
      if(k===5 && c.mark('mile','Stood on the lawn of the upper city'))
        c.log('On the way up you see all the empty rooms kept ready in case a rich man has a poor relation. On the way out you have to step round the shoe of a sleeping window washer.')
      else c.log('The lift boy looks first at your cuffs, then at your face. “'+districts[k]+'. Mind the step.”')
    })
  }
  if(!f.fare && (optional(c,'stageMask') || optional(c,'silkFlag')) && !c.done('mask:visitor'))
    add('guest','Pose as a visiting dignitary',{group:'Lift',hint:'One gilt pass for your costume or mill flag. Keep the item.'},()=>{
      f.fare++; c.mark('visitor','Bowed into the wrong lift'); c.log('The lift boy salutes with both hands. You salute with one.')
    })
}
function front(c,add) {
  const f=c.f,d=floor(c)
  if(f.shift===4) add('settle','Close the rent book',{group:'Rent night',hours:4,hint:'Collect rents, settle claims, move households and start a new quarter.'},()=>settle(c))
  if(!f.washed) {work(c,add);return}
  show(f,add,'work','Find paid work','work','Wash windows or learn the guild trades.')
  show(f,add,'lift','Call the lift','lift','See how your standing is calculated and travel to another street.')
  show(f,add,'book','Read the rent book','book','Find people, check their fortunes and see who might move.')
  if(d>=2) show(f,add,'capital','Visit the Exchange','capital','Buy streets, borrow or convert money.')
  if(d>=3 && !f.invited.length) add('supper','Give a supper',{group:'Street directory',...free,hint:'Arrange six seats and win friends. One supper per quarter.'},()=>{
    f.saloon=[];open(f,'supper')
  })
  if(d===5) show(f,add,'sky','Sit in council','sky','Propose laws or seek office.')
  for(const i of tenants(f,d)) show(f,add,'visit'+i,'Visit '+names[i],'person',f.cases[i]?(f.paths[i]?'An old acquaintance.':'Unfinished business.'):'Hear a household problem.',i,'Neighbours')
  if(d===0 && c.has('maskSoap')) add('polish','Wash ore with black soap',{group:'Neighbours',cost:{maskSoap:1,ore:1},hint:'Leave a single gem in the basin.'},()=>{
    c.give('gem'); c.log('The last of the black froth goes down the plug. A star sits in the bottom of the basin.')
  })
}
function actions(c,add) {
  const f=c.f,d=floor(c)
  if(d<0) {
    if(c.at==='spire') add('start',f.joined?'Return to '+districts[f.room||0]:'Take the washer’s basket',{hint:f.joined?'Your shift waits for you.':'Start at the Rag Well, floor 0. Climb to a seat in council.'},()=>{
      c.move(streets[f.room||0][0])
      if(!f.joined) c.log('The basket descends. You catch a shirt, a bar of soap and the sliding end of a rope. “The trick,” says a voice above, “is to make them think you’re on the inside.”')
      f.joined=true
    })
    else if(f.joined) bonus(c,add)
    return
  }
  if(f.job) jobActions(c,add)
  else if(!f.menu) front(c,add)
  else {
    const handler={lift,work,person,capital,manage,auction,supper,sky,vote,vault,clockwork:vault,exchange}[f.menu]
    handler?.(c,add)
    if(!['auction','clockwork'].includes(f.menu) && !f.pit) {
      const back={manage:'capital',exchange:'capital',vote:'sky',vault:'sky'}[f.menu]||''
      show(f,add,'back',back==='capital'?'Back to the Exchange':back?'Back to council':'Back to the street',back,'',0,'Return')
    }
  }
  add('out','Take the basket down to Twelve Towers',{group:'Return',hint:'Pause this business. Come back at any time.'},()=>{
    f.room=d; c.move('spire')
    c.log('The basket goes down through eleven separate breakfasts. A heel of bread bounces off your shoulder.')
  })
}
function journal(c) {
  const f=c.f
  if(!f.joined) return
  return 'Twelve Towers · '+f.cash+' faces · standing '+worth(f)+' · '+friends(f)+' signatures. '+
    (f.shift===4?'Close the rent book to start another quarter.':!f.washed?'Wash your first four panes.':
    !f.reign?'Use the lift to reach the council at 99 standing. The Exchange opens on floor 2.':
    !c.done('mask:hours')?'The keeper of the clocks waits beyond the council.':'Every clock has had its turn.')
}
export default {id:'mask',title:'The Going Rate',guide:{at:'spire',text:'Wash windows, buy a street and rise to the council of Twelve Towers.'},places,items,init,scene,actions,journal,tests}
