// banner:storm / banner:truce end the invasion. bannerDrum (tool) survives both.
// The war and the rescue clock advance by explicit orders, never by world ticks.
import {fieldActions,fieldText} from './banner/field.mjs'
import {campaign,completeTerms,map,roster,settle,warn} from './banner/war.mjs'
import {tests} from './banner/tests.mjs'
import {beginFall,skyActions,skyText,names} from './banner/sky.mjs'
import {items,defaults,cities,cityText} from './banner/cities.mjs'
import {start as winter} from './banner/winter.mjs'
import {school,schoolText} from './banner/school.mjs'
function after(c,peace){
  const f=c.f
  completeTerms(c)
  f.peace=peace
  c.mark(peace,peace==='storm'?'Took the upside palace':'Stopped the upside war at the turning post')
  c.give('bannerDrum')
  c.give('coin',14)
  c.xp(peace==='storm'?'blade':'heart',3)
  c.log((peace==='storm'?'The Regent lays his sword on the table. An upside-down sword has no manners. It falls through the open flap of the tent and is lost among the stars.':'The witnesses come with their hair still full of sparks. All day they repeat the names of the people they fought beside. At dusk their Regent comes to put his name at the foot of the list.')+'\n\n“We have counted thirty years of falling,” he tells you. “It was only at the end we saw you down there.”')
}
export default {
 id:'banner',title:'The upside war',needs:['host'],
 guide:{at:'high',text:'Take three armies up the ladders at the Windward Steps to fight an invasion from the sky.'},
 places:{bannerTent:{name:'The tent with two floors',links:['high'],desc:'An acre of felt stretched across the snow line. Above the lamps you see another carpet, and boots walking on it. Wind tugs at a loose thread between the two.'}},
 items:{...items,bannerDrum:{name:'Drum of the long roll',slot:'tool',traits:{heart:2,focus:2},tags:'wood leather',desc:'What one hand strikes, a thousand hear.'},
 bannerCaps:{name:'Three officers’ clasp',slot:'charm',traits:{guard:2,focus:2},tags:'metal pin',desc:'A stone, a nest and a drum. Three people put down their weapons.'},
 bannerDesk:{name:'Edra’s field desk',slot:'tool',traits:{lore:2,focus:3},tags:'wood tool',desc:'A little table and folding legs. A ring left by a teacup marks the border of the world.'},
 bannerCoil:{name:'The top rope',slot:'back',traits:{haul:3,guard:1},tags:'rope fiber',desc:'A four-strand rope that once bore a kingdom.'}},
 init:()=>({day:1,angle:0,heat:4,own:[true,false,false,false,false,false,false,false],
  forts:[],won:[],spared:[],hosts:[],sel:0,edit:-1,raids:[],extra:0,order:false,battle:null,peace:'',
  commanders:[],promise:-1,sky:[],work:[],pulse:0,finished:false,spark:false,school:false,course:-1,book:{},ruling:'',...defaults()}),
 scene(c){
  if(c.at!=='bannerTent')return
  const f=c.f
  if(!f.hosts.length)return 'A line of snow falls upward from the Steps. Tiny dark figures are running down it, trailing ladders. Marshal Edra has a drum between her knees. She offers you the sticks.'
  if(f.school)return schoolText(f)
  if(f.finished)return cityText(f)
  if(f.pulse)return skyText(f)
  if(f.peace)return 'The great drum is silent. The two carpets are almost touching now.'
  if(f.battle)return fieldText(f.battle)
  return map(f)
 },
 actions(c,add){
  if((c.at==='hostLoft'||c.at==='bannerTent')&&c.items.hostFeather&&c.done('host:postmirror')){
    const to=c.at==='bannerTent'?'hostLoft':'bannerTent'
    add('ladder','Cross the glass to '+c.place(to).name,{hours:0,group:'Travel',hint:'The rookery ladder keeps a window in each camp. Keep both campaigns in place.'},()=>{
      c.move(to)
      c.log('You put a boot on the windowsill, take one step sideways and come down with both hands full of feathers.')
    })
  }
  if(c.at!=='bannerTent')return
  const f=c.f
  if(f.school)return school(c,add)
  if(!f.hosts.length){
    for(const hard of [false,true])add(hard?'winterStart':'start',hard?'Take the winter campaign':'Take the marshal’s drum',{hint:hard?'Advanced campaign. Face three roaming officers and their special field rules. Win two officers by battle or negotiation.':'Command three hosts. Only ending a watch advances the invasion.'},()=>{
      if(hard)f.commanders=winter()
      f.hosts=roster();warn(f)
      c.log('“Seven years ago we saw a thin red ring. Then a wheel with four towns on it. Now their Regent wants our whole side of the mountain.”\n\nEdra takes your hands. “Give one note. The first thousand hear it now, the next a beat later, the third a beat later still. Keep your eyes on the ranks at the back.”\n\n“Try the Kilns. March, Strike, then look for the elk coming up behind you.”')
      if(hard)c.log('A woman in felt armour sets three cups on a bench. “That is for the officers who may yet come in from the cold. Be particular about how you win. Read the winter orders.”')
    })
  }else if(!f.peace){
    if(f.battle)fieldActions(c,add,(c,won)=>settle(c,won,after))
    else campaign(c,add,after)
  }else if(!f.pulse){
    add('ropes','Take command of the fall',{hours:0,hint:'Guide four cities to safety in nine turns. Only letting the wheel fall advances it.'},()=>beginFall(c))
  }else if(!f.finished)skyActions(c,add)
  else cities(c,add)
  if(f.finished&&f.street<0)for(const [i,s] of f.sky.entries())if(s.damage)add('repair'+i,'Rebuild '+names[i],{hours:4*s.damage,hint:'Rally the armies. Repairs cannot change the landing place.'},()=>{
    s.damage=0;c.xp('craft')
    c.log(['The companies strip their wagons for wood to brace the trees. By dawn fruit is knocking at the shutters again.',
      'You drive a wedge under the link. A blind horse, testing the gap with one hoof, dips its head and walks clear.',
      'A palace is surprisingly easy to erect when you have several thousand pikes. The Regent comes out with a painted panel stuck to his face.',
      'You step the masts in their holes again, winding the spilt water back onto them by hand.'][i])
  })
 },
 journal(c){
  const f=c.f
  if(f.hosts.length)return f.finished?'Doors in the Windward Steps tent lead to the four cities. '+(f.settled?'Crown · '+f.settled+'.':'Hear two boys at Crown. Search the wells at Keels.'):f.peace?'Take the ropes at the tent on the Windward Steps. Guide the falling cities.':'Tent with two floors, Windward Steps · watch '+f.day+'. Hold two sky towns or all four ground towns, then take Crown. A truce needs five towns and two gate witnesses ('+f.spared.length+').'
 },
 tests
}
