// Four jobs after the vote. These are prospective safety arrangements.
// They do not change the record (or any possible outcome) of an incident.
import {options} from './common.mjs'
import {gates} from './gates.mjs'
export const titles=['Three beds','The air trial','Practice on the steps','The salt cart']
const opening=[
  'The three rooms above the boiler stand empty in a row. One bed apiece. Six people waiting. “You get it right,” says Ness, “there won’t be two people in any one bed at once.”',
  'The man from the mine comes up with two lengths of new yellow hose. He will give a room and wages to a standby crew if Bay can show him how to get a breathing line down and bring both trial weights back.',
  'Otta fills three canvas sacks with offcuts of rope. She wants a crew paid to stand on the wall. The men at the draw say they can do the same job from the steps. She invites them to take their coats off.',
  'There is a whitish line in the wood of the cart. The foreman has been buying a full load from the women and selling a load and a half. It is difficult to get him to explain where the extra half comes from.'
]
function finish(c,w,i,text){
  w.duty=null;w.records.push(i)
  const fired=w.lock.includes(i)
  w.lock=w.lock.filter(k=>k!==i)
  if(!w.faced.includes(i))w.faced.push(i)
  c.log(text+'\n\n'+gates[i].name+' · '+(fired?'The people struck off the list get their places back.':'The places are theirs to keep.')+' The new rate applies from the next shift.')
  if(w.records.length===4){
    c.mark('places','A place again at all four gates')
    c.log('They have brought you the original bench. Four bits of paper under one leg to stop it rocking. At the press they want to know about the other people on the line.')
  }
}
const fresh=(c,w,i)=>{
  const hint=titles[i]+' · return to the bench at '+c.place(gates[i].at).name+'.'
  if(i===0)return {i,hint,beds:[]}
  if(i===1)return {i,hint,depth:0,air:7,pipe:0,load:0,up:0,spent:false}
  if(i===2)return {i,hint,round:0,bank:0,drift:[1,0,0],caught:[],line:false}
  return {i,hint,stage:'coast',load:6,sealed:false,bribe:false,tare:0}
}

// Opposite shifts only. Multiple arrangements work, and changing the
// building can relax constraints without ever evicting a current occupant.
const people=[
  ['Seth','day','Can’t climb stairs.'],['Nor','day','Needs open air.'],['Amos','day','Brings a dog.'],
  ['Rye','night','Needs a lamp.'],['Kit','night','Can’t sleep in a room where the dog has been.'],['Moll','night','Works in pitch. Needs open air.']
]
const rooms=['Yard','Window','Attic']
function objection(d,j,k){
  const here=d.beds.filter(b=>b[1]===k).map(b=>b[0])
  if(here.some(i=>people[i][1]===people[j][1]))return 'Already taken on that shift.'
  if(!k&&j===3&&!d.lamp)return 'No lamp in the yard room.'
  if(k===2&&[1,5].includes(j)&&!d.air)return 'No open air in the attic.'
  if(k&&j===0&&!d.lift)return 'Steps to this room.'
  if(j===4&&here.includes(2))return 'The dog was in this bed.'
  return ''
}
function house(c,add,w,d){
  const pick=options(add,'Three beds'),j=d.beds.length
  for(let i=0;i<3;i++){
    const note=objection(d,j,i)
    pick('bed'+i,'Put '+people[j][0]+' in '+rooms[i],people[j][2],()=>{
      d.beds.push([j,i])
      if(d.beds.length===6)finish(c,w,0,'Ness goes through at noon on Tuesday and comes back twenty minutes later to see if the beds are still warm. They are. A child in the passage is writing the names of the people who will be up next.')
      else c.log(people[j][0]+' ties a little bit of white string round the bedpost at '+rooms[i]+'.')
    },{disabled:note})
  }
  if(d.beds.length)pick('unbed','Take back one name','Reconsider the last placement.',()=>{d.beds.pop();c.log('There’s plenty of room on the slate.')})
  if(!d.lamp)pick('light','Hang an oil lamp in Yard','Rye can sleep there too.',()=>{d.lamp=true;c.log('You have to go down on your belly to get the oil in.')},{cost:{oil:1}})
  if(!d.air)pick('vent','Open up the attic','Both rooms upstairs will have air.',()=>{d.air=true;c.log('You ease up the middle three slates and put a bit of stick under each.')},{hours:c.rank('craft')>=3?1:3})
  if(!d.lift&&!j&&(w.vote==='keys'||c.done('necro:townpass')))pick('lift','Rig the chair lift','Seth can have any of the beds.',()=>{d.lift=true;c.log('Seth makes them take him all the way to the top first, for the view.')})
}
const shafts=['Mouth','Ledging','Face','Sump']
function trial(c,add,w,d){
  const pick=options(add,'The air trial')
  const shift=(id,label,cost,fn,detail='')=>pick(id,label,cost+' air. '+detail,()=>{
    d.air-=cost;fn()
    if(d.depth===0&&d.load){
      d.up+=d.load;d.load=0
      if(d.up===2){finish(c,w,1,'The second weight comes over the lip. A great shout of “Again!” Bay lifts the sleeve of his shirt to show the owner exactly how much time has gone under the cuff. The owner goes off to fetch the other two men.');return}
    }
    c.log('At '+shafts[d.depth]+'. Air '+d.air+'. '+d.up+' weights up.')
  },{disabled:d.air<cost?'Not enough air in the line.':''})
  if(d.depth<3)shift('lower','Lower to '+shafts[d.depth+1],1,()=>d.depth++)
  if(d.depth>0)shift('haul','Haul up to '+shafts[d.depth-1],1+d.load,()=>d.depth--,'One air plus one per weight.')
  if(!d.depth&&d.air<7)pick('pump','Start a fresh bag','Restore seven air at the surface. Keep the hose.',()=>{
    d.air=7;c.log('Bay watches the end of the line bulge. “That’s quite far enough.”')
  })
  if(d.depth===1&&!d.pipe)shift('pipe','Lead the spare hose down',1,()=>{d.pipe=1},'Open the fresh air valve at the Face.')
  if(d.depth===2&&d.pipe&&d.air<7)pick('fill','Fill the bag at the Face','Restore seven air. Free once the spare hose is down.',()=>{
    d.air=7;c.log('The mouth of the hose is warm and quite clean.')
  })
  if(d.depth===3&&d.up+d.load<2)shift('weight','Fasten a trial weight',1,()=>d.load++,'Bring both to the Mouth. Separate trips are fine.')
  if(!d.spent&&d.air<7&&(c.trait('dig')>=2||c.f.saw.ore==='word'||c.job==='clock'))pick('fault','Find the old air break','Refill once anywhere in the shaft.',()=>{
    d.spent=true;d.air=7;c.log('You put an ear to the cold seam in the rock. The crack at the other end of it goes out into a barley field.')
  })
}
const banks=['steps','wall','pier']
const bags=['oakum','flax','coal']
const flow=[[1,0,1],[1,1,0],[0,1,1],[1,0,1],[1,1,0],[0,1,1],[1,1,1]]
const lane=[0,2,1]
function drill(c,add,w,d){
  const pick=options(add,'The throwing drill')
  if(d.round>=7)return
  function advance(){
    for(let i=0;i<3;i++)if(!d.caught.includes(i))d.drift[i]+=flow[d.round][i]
    d.round++
    if(d.caught.length===3)finish(c,w,2,'The men on the steps get one and go after another before the bend takes it. Otta’s crew get all three. It costs the company forty pennies a week to put somebody on the wall. The boy who used to take the money at the gate gets the first place.')
    else if(d.drift.some((n,i)=>n>4&&!d.caught.includes(i))||d.round===7){
      d.round=7;c.log('They fish the missing weight out below the bend. Try the drill again.')
    }else c.log('The water is still moving. '+(7-d.round)+' beats left.')
  }
  for(let i=0;i<3;i++)if(i!==d.bank)pick('move'+i,'Run to the '+banks[i],'Change stations. Current advances one beat.',()=>{
    d.bank=i;advance()
  })
  const range=(c.trait('haul')>=2||c.trait('sail')>=2||c.job==='ford'||d.long)?4:3
  for(let i=0;i<3;i++)if(!d.caught.includes(i)){
    const n=d.drift[i]+2*Math.abs(d.bank-lane[i])
    pick('cast'+i,'Hook the '+bags[i]+' sack','Needs reach '+n+' of '+range+'. One beat.',()=>{
      d.caught.push(i);advance()
    },{disabled:n>range?'Move closer or extend the pole.':''})
  }
  if(range===3)pick('pole','Lash two poles together','Reach 4 for the rest of this trial. One beat. Keep the rope.',()=>{
    d.long=true;advance()
  },{disabled:c.has('rope')?'':'Bring a rope.'})
}
function salt(c,add,w,d){
  const pick=options(add,'The salt cart')
  const next=()=>{
    d.stage='quay';d.hint='The salt cart · look round after work at Orr Ferry.'
    c.log('The cart goes on to Orr Ferry. You can meet it there in your own time.')
  }
  if(c.at!==d.stage)return
  if(d.stage==='coast'){
    pick('seal','Wax the six baskets shut','No salt can be taken on the road. Spend oil and salt.',()=>{
      d.sealed=true;next()
    },{hours:1,cost:{oil:1,salt:1}})
    pick('hand','Let the driver take his portion','Send five measures. The driver will testify about the tare weight.',()=>{
      d.load--;d.driver=true;next()
    },{hours:1})
    pick('free','Send the full load unsealed','One measure will go to the person weighing it at the ferry.',next)
    return
  }
  if(d.stage==='quay'){
    const inland=()=>{
      d.stage='pass';d.hint='The salt cart · meet the scales at the short bench on High Drovers’ Road.'
      c.log('The weighing comes to '+d.load+' measures. The clerk enters eight on the slip. He runs a nail along the edge of the scale. “Take it up the hill. They’ll explain it to you at the press.”')
    }
    pick('record','Take the usual weight','Expect '+(d.load-Number(!d.sealed))+' measures, no record of the empty cart.',()=>{
      if(!d.sealed)d.load--;inland()
    })
    pick('empty','Weigh the empty cart as well','Record two measures of wood. Pay the clerk or bring the driver.',()=>{
      d.tare=2;inland()
    },{cost:d.driver||w.records.includes(2)||c.job==='barter'?{}:{coin:2}})
    pick('wet','Throw the load in the shallows','Bring wet salt up to eight measures. You’ll be selling water to the next crew.',()=>{
      d.load=8;d.bribe=true;inland()
    })
    return
  }
  const gap=8-d.load-d.tare
  if(!d.bribe)pick('right','Make good the weight',gap?'Replace the shortfall of '+gap+' salt. The clerk has to honour the slip.':'Prove the baskets and the cart weigh exactly eight.',()=>{
    finish(c,w,3,d.tare?'You weigh the wood and then the salt. In the silence between weighings Ness makes sure the woman with the last basket is standing where the foreman can see her. He has to count out her money twice.':'The cart goes over the scale at exactly the agreed weight. That is the end of this case. The women are still making up the difference with salt of their own.')
  },{cost:gap?{salt:gap}:{}})
  if(d.bribe)pick('water','Sell it wet','Gain six pennies. The job stays open and the next cart must be weighed from the start.',()=>{
    if(!w.wet){c.give('coin',6);w.wet=true}
    w.duty=null;c.log('There is a fine white line left on the road where the cart stopped. The people in the yard have been told to tip the first bucket of water on the next lot themselves.')
  },{disabled:w.wet?'The buyers have learnt this trick.':''})
  if(d.driver||w.pairs.includes('23')||c.rank('guile')>=4)pick('open','Ask for the original purchase book','Compare what went out with what the women were paid. Have the scales changed.',()=>{
    finish(c,w,3,'The first five entries in the purchase book have been written with part of a white feather stuck to the nib. You find five white lines at the start of the empty column where the wages should be. “That’s a good pen,” says the driver. “I had it off you for a year.”')
  })
}
export function contract(c,w,i){
  w.duty=fresh(c,w,i)
  c.log(opening[i]+(i===2&&c.f.saw.fish?'\n\nNobody suggests that a practice with sacks will change what happened at the draw.':''))
}
export function detail(c,w,d){
  if(d.i===0){
    const j=d.beds.length
    return rooms.map((r,i)=>r+' · '+(d.beds.filter(b=>b[1]===i).map(b=>people[b[0]][0]).join(' / ')||'empty')).join('\n')+
      '\n\nPlace '+people[j][0]+' ('+people[j][1]+'). '+people[j][2]+' One day and one night sleeper per room. Only Yard has no steps. Window has all facilities. Yard lacks a lamp, Attic lacks open air unless improved.'
  }
  if(d.i===1)return 'Cage at '+shafts[d.depth]+' · air '+d.air+'/7 · '+d.load+' aboard · '+d.up+'/2 raised\nMouth → Ledging → Face → Sump. Fit spare hose on the Ledging. Air at the Mouth'+(d.pipe?' and Face.':'.')+' Run out and you can start over.'
  if(d.i===2)return d.round===7?'Practice over. Restart the drill to try again.':
    'At the '+banks[d.bank]+' · '+(7-d.round)+' beats left. Catch all three before any drift past 4. Each station away costs two reach.\n'+
    bags.map((n,i)=>n+' · '+(d.caught.includes(i)?'ashore':banks[lane[i]]+', drift '+d.drift[i]+' (next +'+flow[d.round][i]+')')).join('\n')
  return d.hint+' Load '+d.load+' · tare recorded '+d.tare+'.'
}
export function relief(c,add,w){
  const d=w.duty,pick=options(add,'Field work')
  if(d.i===3||gates[d.i].at===c.at)[house,trial,drill,salt][d.i](c,add,w,d)
  if(d.i!==3&&c.at===gates[d.i].at)pick('restart','Restart this job','Keep other jobs and decisions. Spent materials stay spent.',()=>contract(c,w,d.i))
  pick('let','Give up this job for now','Discard this attempt. Start again at the original gate.',()=>{w.duty=null;c.log('They take the board down for the night.')})
}
