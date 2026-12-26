// The People Who Bring Summer. Public hook summerHouse off fell. Aftermath
// f.land[place] = town/camp/wild/meadow, f.ruins[place] and summer:hand persist.
// The public chart only runs by explicit consent. No changes to road topology.
import {here,home,country,name} from './summer/country.mjs'
import {tick,seasons,openRun} from './summer/fire.mjs'
import {actions as fight,scene as board,headline} from './summer/watch.mjs'
import {hire,relief,bonus,benefit,ledger} from './summer/people.mjs'
import {tests} from './summer/tests.mjs'

const group='The summer watch'
const order=Object.keys(seasons)
const wait=c=>Math.max(0,c.f.next-c.hour)
function invitations(c,add){
 const f=c.f
 if(!f.on){
   add('join',f.year?'Sign back on':'Take the brass whistle',{hours:0,group,hint:'Opt in to an expedition on the public roads. The watch starts when you release a bird.'},()=>{
     f.on=true
     if(!f.year)c.give('summerWhistle')
     c.log('Bee Whiting shows you her left arm. Under the thin skin a little sun rises and sets. “We used to shoot them. Then the orchards stopped bearing.”')
   })
   return
 }
 if(wait(c)){
   add('sleep','Sleep on the bell rope',{group,hours:wait(c),hint:'New birds due in '+wait(c)+'h. Rest and heal.'},()=>{
    c.log('A goat comes up the stairs and eats the corner of the map.');c.heal(10)
   })
 }else if(f.menu==='years'){
   for(const [n,id] of order.entries()){
     if(n>0&&f.best[order[n-1]]==null)break
     const a=seasons[id],points=f.best[id],record=points==null?'':' · best '+points+'/3'
     add('year'+id,a.title+record,{group:'Choose a migration',hours:0,hint:a.story+' '+a.n+' flights, every '+a.beat+'h. Up to '+a.pay+' coin before bonuses.'},()=>{
       f.year++;f.menu='watch';f.run=openRun(c,id)
       c.log('Run '+f.year+' · '+a.story+'\n\nThe run uses real hours everywhere. Pause on the chart to stop the clock. A firebreak stops every spark. Rescue a district before a white nest burns and the people will come home to a meadow.')
     })
   }
   add('no','Leave the birds alone',{group,hours:0},()=>{f.menu=''})
   return
 }else{
   add('years','Choose a migration',{group,hours:0,hint:f.year?'New routes open after each first attempt.':'The first run is a lesson at Houndfell.'},()=>{f.menu='years'})
 }
 if(f.menu==='team'){
   hire(c,add)
   add('enough','Finish choosing hands',{hours:0,group},()=>{f.menu=''})
   return
 }
 if(f.year||c.fame)add('team','Choose two crews',{hours:0,group},()=>{f.menu='team'})
 add('lesson','Ask how to handle a firebird',{group,hours:0},()=>c.log('“See the way she holds her head? She’s counting the roads. One spark to start a nest. Then it turns red, then white. A red nest sends out one spark, a white one throws two before it burns the whole district. Wind and rain change that. Our chart will tell you exactly where they’re going.”\n\n“Signal a bucket line to cool a nest or block a landing. The gong can pull them into a break. If you get there yourself, lift the nest in cloth for a feather. When every nest is gone the run ends. Try it here. This house stands on Houndfell ground.”'))
 if(!c.has('cloth')&&!c.has('summerGlove'))add('linen','Unpick a pair of old flags',{hours:2,group,hint:'Make one cloth to lift a nest.'},()=>{
   c.give('cloth');c.log('The red thread shrivels in your fingers. You get one square of stout linen.')
 })
 if(f.year){
   add('roll','Read the list of burned districts',{group,hours:0},()=>c.log(ledger(c)))
   if(!c.has('summerGlove'))add('glove','Line a fireman’s glove',{group,cost:{summerPin:2,cloth:1},hours:2,hint:'Wear to lift any nest safely without cloth.'},()=>{
    c.give('summerGlove');c.log('The tips of the fingers are almost transparent.');c.xp('craft',2)
   })
   if(!c.has('summerBoots'))add('make','Set three flight feathers in your boots',{group,cost:{summerPin:3,rope:1},hours:3,hint:'Wear for Speed 3 and a short free flight every eight hours.'},()=>{
    c.give('summerBoots');c.log('You come down on the roof of the watch house with your heels smoking.')
   })
 }
 add('retire','Hand in the watch book',{group,hours:0,hint:'Hide relief work, district bonuses and watch notices. You can sign back on here.'},()=>{f.on=false;f.menu='';c.log('A thumbprint on the brass plate. They keep your name.')})
}
export default {
 id:'summer',title:'The People Who Bring Summer',
 guide:{at:home,text:'At Houndfell, learn to drive a flock of firebirds. Read the wind, dispatch crews and decide which towns can burn.'},
 places:{[home]:{name:'The summer watch house',links:['fell'],desc:'A set of brass bells on a hill bare of everything except a few old women in leather coats. Inside the largest bell there is a bed and a very old goat.'}},
 items:{
  summerWhistle:{name:'Watch whistle',desc:'A brass whistle, worn flat on one side by a row of square teeth. Signal a crew from anywhere during a migration.',tags:'brass'},
  summerPin:{name:'Flight feather',desc:'The shaft is made of glass and the vanes are on fire. Work these at the summer watch house on Houndfell.',tags:'feather fire'},
  summerGlove:{name:'Glover’s fist',desc:'Lift nests safely and beat down two shades of fire. Wear it on the left.',slot:'offhand',traits:{fire:2,guard:1},tags:'cloth fire'},
  summerBoots:{name:'Boots of the red kite',desc:'Once every eight hours, take an adjacent public road in an instant. Available on the 32 stations of the fire chart.',tags:'boots feather fire',slot:'feet',traits:{speed:3,warmth:2}}
 },
 init:()=>({on:false,menu:'',run:null,year:0,best:{},next:0,team:[],carried:[],land:{},ruins:{},harvest:{},camps:{},lives:0,taken:0,repaired:0,totalLost:0}),
 tick,modify:benefit,bonuses:bonus,
 actions(c,add){
   const f=c.f
   if(f.run)fight(c,add)
   else if(c.at===home)invitations(c,add)
   if(f.on)relief(c,add)
   if(country[c.at]&&c.wears('summerBoots')&&!(f.nextBoot>c.hour)){
     if(f.wings===c.at){
       for(const k of c.place(c.at).links)if(country[k])add('fly'+k,'Fly to '+name(c,k),{hours:0,group:'Travel'},()=>{
         f.wings='';f.nextBoot=c.hour+8;c.move(k);c.log('For an instant the morning sun is below you.')
       })
       add('fold','Close the wings',{hours:0},()=>{f.wings=''})
     }else add('spread','Open the kite wings',{hours:0,group:'Travel'},()=>{f.wings=c.at})
   }
 },
 scene(c){
   const f=c.f
   if(f.run)return board(c)
   if(c.at===home&&f.on&&f.report)return f.report.line+(f.egg?' A small egg taps in the warming drawer.':'')
 },
 journal(c){
   const f=c.f
   if(!f.on)return
   if(f.run)return f.paused?'Watch paused. Resume at any station on the fire chart.':headline(c)+' Open the fire chart to pause.'
   if(f.carried.length)return 'Find unburnt ground on the 32 main roads for '+f.carried.map(k=>country[k].keeper).join(' and ')+'.'
   const lost=Object.keys(f.ruins)
   if(lost.length)return 'Relief needed at '+name(c,lost[0])+(lost.length>1?' and '+(lost.length-1)+' other districts':'')+'. Consult the list at the watch house on Houndfell.'
   return f.year?'Next migration at the summer watch house on Houndfell. '+f.year+' runs · '+f.taken+' nests lifted.':'At the summer watch house choose a migration. Bring a cloth to lift the nest.'
 },
 tests
}
