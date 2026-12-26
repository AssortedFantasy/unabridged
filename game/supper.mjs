// Sefe's table, through Twelve Towers. Key milestones supper:first, five,
// family, all, lis, room. f.lines holds sorted pairs of indices into folk.
// supperPicnic is food grain ration. Portable gear from home visits or rounds.
import {newMeal,table,tableScene} from './supper/table.mjs'
import {home,homeScene,invitations} from './supper/homes.mjs'
import {lines,lineScene} from './supper/windows.mjs'
import {tests} from './supper/replays.mjs'
import {galaIntro,galaList} from './supper/galas.mjs'
import {tripPlace,tripItems,tripNote,arrange,roadScene,road} from './supper/road.mjs'

const kitchen='supperKitchen',loft='supperLoft'
const gear=(name,slot,tags,traits,desc)=>({name,slot,tags,traits,desc,value:17})
export default {
 id:'supper',title:'The Orange Kitchen',needs:['feast'],
 guide:{at:'spire',text:'Borrow Sefe’s kitchen at Twelve Towers. Sit the neighbours down to supper and see who asks you back.'},
 places:{
  [tripPlace]:{name:'A table for three',links:[],desc:'A piece of good cloth folded into a square. Three spoons.'},
  [kitchen]:{name:'The Orange Kitchen',links:['spire'],desc:'A room painted the colour of ripe oranges. A long bench against the wall. A little white sail billows in through the window, tethered by a loop of string.'},
  [loft]:{name:'The Ninth Window',links:[],desc:'A room full of light. Around the walls the half-scraped paintings of other people’s houses. A pair of boots hangs from a hook by each window.'}
 },
 items:{
  ...tripItems,
  supperAlbum:gear('Life of the stair','offhand','paper art',{lore:2,heart:1},'Cor has given each household its own typeface.'),
  supperBell:gear('Glazier’s dinner bell','charm','brass metal',{focus:2,heart:1,haul:2},'One ring for breakfast above the city.'),
  supperBill:{name:'Stamped touring bill',tags:'paper art',value:8,desc:'Cash in at the Revolving Range in the White Apron.'},
  supperBoat:gear('Cradle boat basket','offhand','wood tool',{haul:2,sail:1},'Wear when starting a breakfast plan to add two portions.'),
  supperSky:gear('Painted sky cloth','back','cloth garment',{stealth:2,rain:2},'In a flat light you disappear against the weather.'),
  supperPicnic:{name:'Window picnic',tags:'food grain ration',value:8,desc:'Five small parcels tied up together. Heal 9 anywhere or send up the lines for breakfast.'},
  supperHarness:gear('Lis’s safety harness','back','tool rope leather',{haul:3,guard:1},'A wide seat of oiled leather. For eating very high up.'),
  supperKey:gear('Kitchen door key','charm','metal brass',{heart:2,warmth:2},'Eight different hands have engraved your name here.'),
  supperIrons:gear('Bina’s heel irons','feet','iron metal',{speed:1,might:1},'Set the teeth against the brick and shift your weight.'),
  supperTile:gear('Hedd’s warming tile','offhand','ceramic red',{warmth:4,vigor:3},'Red as a slice of sunset. Hot to the touch.'),
  supperGlove:gear('Queen’s white glove','hand','cloth silk',{guile:1,speech:2},'Two little ink dots for her eyes.'),
  supperLace:gear('Window lace','body','cloth garment',{heart:2,focus:3,vigor:5},'A shawl of twenty-eight threads. Every crossing is a knot.')
 },
 init:()=>({open:false,meal:null,count:0,invited:[],listened:[],lines:[],home:{},visit:null,window:false,plan:null,sent:[],last:0,shows:{},
  board:false,trip:'',halts:{},trips:{},rye:false,ryeDay:0,mintDay:0,shifts:[],shiftDay:0,news:[],lastSeats:[]}),
 scene(c){
  if(c.at===tripPlace)return roadScene(c)
  if(c.at!==kitchen)return
  const f=c.f
  if(f.board)return tripNote(c)
  if(!f.open)return 'Hedd the landlady holds the door. “Sefe died four months ago. She used to feed this whole stair. I can’t bear to have the place sit empty. Can you cook?”'
  if(f.meal)return tableScene(c)
  if(f.visit)return homeScene(c)
  if(f.window)return lineScene(c)
  return (f.count?f.count+' suppers · '+Object.keys(f.home).length+'/8 return visits · '+f.lines.length+' lines · '+f.sent.length+'/7 breakfasts.':'The larder is a common one. A handful from each house is enough.')+
    (f.lines.length&&!f.sent.length?' A little bowl taps at the sill.':'')
 },
 actions(c,add){
  const f=c.f
  if(f.open)road(c,add)
  if(c.state.bag.supperPicnic&&c.hp<c.maxHp)add('eat','Eat a window picnic',{hours:0,group:'Essentials',cost:{supperPicnic:1},hint:'Recover 9 health.'},()=>{c.heal(9);c.log('You unfold five small parcels and spread them round you like a flower.')})
  if(c.at===loft){
   if(c.day!==f.last)add('breakfast','Sit down with the night shift',{hours:1,hint:'Full healing and a picnic, once a day.'},()=>{
    f.last=c.day;c.give('supperPicnic');c.heal(c.maxHp);c.log('They tell you the news of the upper air. Two more swifts have hatched in the chief glazier’s hat. A pair of trousers has come loose in the wind and found a new owner.')
   })
   add('down','Climb down to the Orange Kitchen',{},()=>{c.move(kitchen);c.log('You drop through the window, feet first.')})
   return
  }
  if(c.at!==kitchen)return
  if(!f.open){
   add('open','Ask to borrow the kitchen',{hours:0},()=>{f.open=true;c.log('“You’ll want pepper,” Hedd says, and hands you an enormous tin. “Sit us side by side. See if you can get us talking again.”')})
   return
  }
  if(f.meal)return table(c,add)
  if(f.visit)return home(c,add)
  if(f.window)return lines(c,add)
  if(f.board)return arrange(c,add)
  add('host','Invite people to supper',{hours:0,hint:'No provisions needed. You can leave at any time and return.'},()=>{f.meal=newMeal();c.log('You find a clean cloth for the table.')})
  if(f.lines.length)add('window',f.sent.length===7?'Run double shifts · '+f.shifts.length+'/4':'Look out at the breakfast lines',{hours:0,hint:'Plan a delivery through people you’ve introduced.'},()=>{
   f.window=true;c.log('Out there the city is beginning to stir.')
  })
  if(f.sent.length===7)add('up','Climb up to the common room',{},()=>{c.move(loft);c.log('Lis throws down a loop for your foot.')})
  arrange(c,add)
  if(f.trips['35']==='mint'&&f.mintDay!==c.day)add('pick','Pick bath mint',{hint:'One herb once a day.'},()=>{f.mintDay=c.day;c.give('herb');c.log('The scent will stay on your fingers for hours.')})
  if(f.trips['35']==='cream')add('salve','Stir up two tins of oyster balm',{cost:{herb:1,oil:1},hint:'Each tin heals 10 health.'},()=>{c.give('supperSalve',2);c.log('The skins on the tins wrinkle a little as they cool.')})
  invitations(c,add)
  for(const g of galaList(c))add('gala'+g.k,'Stage '+g.title,{hours:0,group:'Special occasions',hint:g.story+' '+g.gift},()=>{
   f.meal=newMeal();f.meal.gala=g;c.log(galaIntro(g))
  })
 },
 journal(c){
  const f=c.f
  if(!f.open)return
  if(f.trip)return tripNote(c)+' Change plans at the Orange Kitchen, Twelve Towers.'
  if(f.meal)return 'Supper waits in the Orange Kitchen at Twelve Towers. Serve a shared course, then introduce neighbours or listen to one.'
  if(f.visit)return 'Finish your visit in the Orange Kitchen, Twelve Towers.'
  return 'Orange Kitchen, Twelve Towers · '+(f.invited.length-Object.keys(f.home).length)+' invitations waiting. '+(f.sent.length===7?'The common room serves breakfast daily.':f.lines.length?f.sent.length+'/7 breakfasts sent. Link neighbours over supper to make new routes.':'Introduce two neighbours over a shared course.')
 },
 tests
}
