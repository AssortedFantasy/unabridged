// The three services compete at six public dead drops, indexed in spy/world.
// Hooks spy:leak, :dance, :wire, :accord and one of :people/:child/:choir/:trade.
// :law0 (White), :law1 (Saffron), :law2 (Pots) are permanent charters even
// if the map changes. spyBlue grants free runners, spyCherry cools suspicion.
// The ring only acts when its player explicitly winds the watch at spyDesk.
import {powers,posts,agents,agent,district,office,room,wash,ball,desk,narrow} from './spy/world.mjs'
import {offices,identity,field,reception} from './spy/social.mjs'
import {deskScene,board,tick} from './spy/network.mjs'
import {story,plotScene,plot,next} from './spy/plot.mjs'
import {tests} from './spy/tests.mjs'

export default {
 id:'spy',title:'A Common Air',
 guide:{at:'spire',text:'Run a spy ring from the baths under Twelve Towers. Three services are hunting for a boy who fell out of the sky.'},
 places:{
   spyWash:{name:'The Window Baths',links:['spire'],desc:'A row of great wooden vats at the foot of a tower. Although there is water everywhere nobody seems to be having a bath. A man holds a wet shirt up to a candle. Through it you can see a woman sitting down to eat.'},
   spyDesk:{name:'The Night Map',links:[wash],desc:'A relief map of six neighbourhoods, stretched across a drying frame. A boy on a high stool is flicking crumbs into the spaces between the houses.'},
   spyRoom:{name:'Changing Rooms',links:[wash],desc:'Three occupied pegs. Three empty figures standing waiting inside the clothes. Through a crack in the boards you see drops of water falling up towards the ceiling.'},
   spyNarrow:{name:'Quiet Landing',links:[wash],desc:'The stairs end here, at a table laid for four. Heating pipes rattle on either side. Someone has found exactly the point between them where all the racket stops.'},
   spyBall:{name:'The Long Thursday',links:[],desc:'Through each of twelve windows you see the back of the same fiddler. You can tell how far through the tune he is by the level of water at his feet.'}
 },
 items:{
   spyBlue:{name:'Blue coat of safe conduct',desc:'All three services have signed the lining. Runners collect intelligence for free at the Window Baths.'},
   spyCherry:{name:'A ripe black cherry',desc:'An entire summer in a single stone. At the baths it can set one borrowed life to rights each watch.'}
 },
 init:()=>({
   active:false,field:true,page:'home',selected:-1,people:agents.map(agent),board:posts.map(district),sides:powers.map(office),
   rivals:powers.map((_,i)=>({to:i,benched:false,last:''})),round:0,foiled:0,success:0,alert:0,blockades:0,breakout:-1,failed:-1,
   due:0,map:-1,sender:-1,report:[],news:[],face:0,doubt:[0,0,0],verified:[false,false,false],nextPay:[0,0,0],graft:-1,lost:-1,
   challenged:false,cherry:-1,plot:story()
 }),
 tick,
 after(c,action,before){
   if(before.at===desk&&c.at!==desk)c.f.sender=-1
   if(before.at===ball&&c.at!==ball)c.f.plot.dance=null
 },
 defeat(c){c.f.plot.dance=null;c.f.sender=-1},
 scene(c){
   const f=c.f
   if(!f.active){
     if(c.at===wash)return 'A sign on the bell reads “Wanted, a neutral pair of hands. Cold water provided.”'
     return
   }
   if(c.at===desk)return deskScene(c)
   if(c.at===narrow||c.at===ball)return plotScene(c)
   return offices(c)
 },
 actions(c,add){
   const f=c.f
   if(!f.active){
     if(c.at===wash)add('bell','Ring for cold water',{hint:'Open a spy service. The map only advances on your orders.'},()=>{
       f.active=true
       f.people[0].in=f.people[1].in=true
       f.plot.mole=c.rand(agents.length)
       c.log('Two operatives report for duty. Pell, an acrobat, and Gannet, a sailor’s widow. “Dory used to run the place,” says Pell. “She’s hiding behind the hot pipes. If you’re taking over you’d best let her know.”')
       c.log('Start at the Quiet Landing for Dory’s case. At the Night Map send thieves to unpatrolled drops. Collect the files here and sell them to rival offices. Try a different life in the Changing Rooms.')
       c.mark('bell','Took over the Window Baths')
     })
     return
   }
   if(c.at===desk)return board(c,add)
   if(c.at===ball||c.at===narrow)return plot(c,add)
   if(c.at===room)return identity(c,add)
   if(c.at===wash){
     if(c.has('spyCherry')&&f.cherry!==f.round&&f.doubt[f.face])add('cherry','Turn the cherry stone',{hint:'Clear suspicion without losing recognition. Once per watch.'},()=>{
       f.cherry=f.round
       f.doubt[f.face]=0
       c.log('A little finger, through a crack in the putty. A little mouth, through a crack in time. “For you.”')
     })
     return reception(c,add)
   }
   field(c,add)
 },
 journal(c){
   const f=c.f
   if(!f.active||f.plot.last&&!f.due)return
   return 'Window Baths at Twelve Towers. '+(f.due?'Watch due in '+(f.due-c.hour)+'h. ':'')+next(f)
 },
 tests
}
