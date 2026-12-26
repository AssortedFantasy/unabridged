// banner:storm / banner:truce end the invasion. bannerDrum (tool) survives both.
// The war and the rescue clock advance by explicit orders, never by world ticks.
import {fieldActions,fieldText} from './banner/field.mjs'
import {campaign,map,roster,settle,warn} from './banner/war.mjs'
import {tests} from './banner/tests.mjs'
function after(c,peace){
  const f=c.f
  f.peace=peace
  c.mark(peace,peace==='storm'?'Took the upside palace':'Stopped the upside war at the turning post')
  c.give('bannerDrum')
  c.give('coin',14)
  c.xp(peace==='storm'?'blade':'heart',3)
  c.log((peace==='storm'?'The Regent lays his sword on the table. An upside-down sword has no manners. It falls through the open flap of the tent and is lost among the stars.':'The witnesses come with their hair still full of sparks. All day they repeat the names of the people they fought beside. At dusk their Regent comes to put his name at the foot of the list.')+'\n\n“We have counted thirty years of falling,” he tells you. “It was only at the end we saw you down there.”')
}
export default {
 id:'banner',title:'The upside war',
 guide:{at:'high',text:'Take three armies up the ladders at the Windward Steps to fight an invasion from the sky.'},
 places:{bannerTent:{name:'The tent with two floors',links:['high'],desc:'An acre of felt stretched across the snow line. Above the lamps you see another carpet, and boots walking on it. Wind tugs at a loose thread between the two.'}},
 items:{bannerDrum:{name:'Drum of the long roll',slot:'tool',traits:{heart:2,focus:2},tags:'wood leather',desc:'What one hand strikes, a thousand hear.'}},
 init:()=>({day:1,angle:0,heat:4,own:[true,false,false,false,false,false,false,false],
  forts:[],won:[],spared:[],hosts:[],sel:0,edit:-1,raids:[],extra:0,order:false,battle:null,peace:''}),
 scene(c){
  if(c.at!=='bannerTent')return
  const f=c.f
  if(!f.hosts.length)return 'A line of snow falls upward from the Steps. Tiny dark figures are running down it, trailing ladders. Marshal Edra has a drum between her knees. She offers you the sticks.'
  if(f.peace)return 'The great drum is silent. The two carpets are almost touching now.'
  if(f.battle)return fieldText(f.battle)
  return map(f)
 },
 actions(c,add){
  if(c.at!=='bannerTent')return
  const f=c.f
  if(!f.hosts.length){
    add('start','Take the marshal’s drum',{hint:'Command three hosts. Only ending a watch advances the invasion.'},()=>{
      f.hosts=roster();warn(f)
      c.log('“Seven years ago we saw a thin red ring. Then a wheel with four towns on it. Now their Regent wants our whole side of the mountain.”\n\nEdra takes your hands. “Give one note. The first thousand hear it now, the next a beat later, the third a beat later still. Keep your eyes on the ranks at the back.”\n\n“Try the Kilns. March, Strike, then look for the elk coming up behind you.”')
    })
  }else if(!f.peace){
    if(f.battle)fieldActions(c,add,(c,won)=>settle(c,won,after))
    else campaign(c,add,after)
  }
 },
 journal(c){
  const f=c.f
  if(f.hosts.length)return f.peace?'The sky and the Steps are at peace.':'Tent with two floors, Windward Steps · watch '+f.day+'. Hold two sky towns or all four ground towns, then take Crown. A truce needs five towns and two gate witnesses ('+f.spared.length+').'
 },
 tests
}
