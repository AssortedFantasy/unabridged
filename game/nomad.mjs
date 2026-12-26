import {outside,text} from './nomad/market.mjs'
// Off steppe. nomadLife contains the four lives and an open-ended pastoral game.
// All time inside the cinder is local. Changing pasture never advances the saga.
// Stable hooks nomad:saga, stud, herd, race, sun, four, dead, seam, garden,
// pots, loop, kites, peace, three, school, plain, longsun and life1..3. Other modules
// can read marks without loading this one. Horse strings never enter the bag.
import {home,join,stocks,title,tabs,common} from './nomad/camp.mjs'
import {land,name,forecast,ride,herd,herdText,market,map} from './nomad/land.mjs'
import {first,mount,horseText,horses,contests,gameText,playing,play} from './nomad/horse.mjs'
import {song,songText,verse,verseText,verseName,pass} from './nomad/saga.mjs'
import {guests,people,path,pathText} from './nomad/trails.mjs'
const sections={ride,herd,market,string:horses,games:contests,play,path,people,song,verse}
const labels={ride:map,herd:herdText,market:stocks,string:horseText,games:gameText,path:pathText,people:guests,song:songText,verse:verseText}

function scene(c){
  if(c.at!==home)return
  const f=c.f
  if(f.page==='play')return playing(c)
  if(f.page==='outside')return text(c)
  if(f.page)return labels[f.page](f,c)
  return stocks(f)+'\n'+forecast(f)+'\n'+mount(f).label+' · '+(4-mount(f).age)+' crossings to retirement.'+
    (f.errand?' A promise to keep · see Other travellers.':'')+
    (f.turn===0?'\n\nRide and explore freely. Only a family decision advances the season. Four crossings tell a life. Make arrangements for a foal before your mare retires.':'')
}
function actions(c,add){
  const f=c.f
  if(c.at==='steppe'){
    add('carry',f.started?'Take up the chimney again':'Help the chimney bearer',{hint:'Live four lives with the wandering house. Step out of the story at will.'},()=>{
      c.move(home)
      if(f.started)c.log('The cinder is still warm. You can feel your way back by the worn place on the reins.')
      else c.log('“You carry the fire,” says the chimney bearer, “and I will carry the rest.” He tips a single cinder into your hand.\n\nYou have a brother called Moth, a mare called Pip and a hole in your left boot. There is a bell ringing down below the hill. You know what it means, which is the first thing to frighten you.')
      f.started=true
      if(f.inherit)f.page='verse'
    })
    if(c.has('nomadDawn'))add('dawn','Unroll the spare dawn',{cost:{nomadDawn:1},hours:0,hint:'Restore all health and receive 5 herbs.'},()=>{
      c.heal(c.maxHp); c.give('herb',5); c.log('For a few minutes there is a second horizon. There are flowers growing on it.')
    })
    return
  }
  if(c.at!==home)return
  if(f.page==='outside')outside(c,add)
  else if(f.page)sections[f.page](c,add)
  else{
    add('cross',verseName(f),{group:'The crossing',hours:f.turn>=16?8:0,hint:f.turn<16?'Consider the next family decision before crossing.':'Graze here, gather produce and advance one season.'},()=>{
      if(f.turn>=16)pass(c)
      else{f.page='verse';c.log('The singer wets her lips. You can see her picking out the next stretch of the story in the patterns on the floor.')}
    })
    tabs(c,add)
    if(c.state.flags.exchange?.open)add('outside','Trade beyond the song',{hours:0,group:'Household',hint:'Pack produce to carry out, provision your camp or haul stock for distant buyers.'},()=>{
      f.page='outside'; c.log('The occasional traveller has become a line of black specks stretching down to the horizon.')
    })
  }
  common(c,add)
}
const steps=spec=>spec.trim().split(/\s+/).map(k=>'nomad:'+k)
const start=['go:green','go:vine','go:steppe','nomad:carry']
function family(choice){
  const script=[start]
  for(let i=0;i<16;i++){
    if(i&&i%4===0)script.push('nomad:heir'+(i/4-1))
    script.push('nomad:cross',c=>'nomad:answer'+choice(i,c.f))
  }
  return script
}
const trained=steps('string walk walk walk train0 train0 train0 train1 walk train1 train1 train2 walk train2 train2 back')
const race=steps('games enter0 pace1 pace1 pace1 pace1 pace1 pace2')
export default {
  id:'nomad',title:'The House in the Grass',needs:['path'],
  guide:{at:'steppe',text:'Carry a cinder through four generations of riders, train a line of mares and follow the herds across a shifting river.'},
  places:{
    [home]:{name:'The wandering house',links:[],desc:c=>join([title(c.f),name(c.f.at)])}
  },
  items:{
    nomadDawn:{name:'Spare dawn',desc:'A folded piece of bright morning. Open it at the Sorrel Sea to heal and gather herbs.'},
    nomadMantle:{name:'Shepherd’s cloak',slot:'back',tags:'wool clothing',traits:{warmth:3,guard:1},desc:'Two fleeces sewn at the shoulder. The back is printed with the names of the people you rode for.'},
    nomadSong:{slot:'offhand',tags:'book textile',traits:{heart:1,lore:1},name:'Felt epic',desc:'Sixteen lines of knots, each line a crossing of the plain. Run a finger down it and feel the road begin.'},
    nomadMap:{slot:'tool',tags:'map',traits:{sight:2},name:'Lined map',desc:'A map of the riding country with twelve pastures on one side and the thirteenth underneath.'},
    nomadBell:{slot:'charm',tags:'bell bronze',traits:{wild:1,speech:1},name:'White herd bell',desc:'Even in tall grass a calf can find its mother by this sound.'},
    nomadSun:{slot:'mount',tags:'tack gold',traits:{speed:2,might:1},name:'Harness of four trials',desc:'Four pierced discs from the riders of the steppe. The one for the hunt is marked with an antler.'},
    nomadStud:{slot:'charm',tags:'wood',traits:{speech:2},name:'Mare tally',desc:'Four generations of mares in a stick the length of your hand.'}
  },
  init:()=>({
    shareBuy:-1,option:null,broker:'',runs:[],customers:[],started:false,at:5,last:5,rider:'Iven',turn:0,talent:'',page:'',inherit:false,
    fields:land.map(l=>l[1]),grassCut:[],sheds:[],planted:[],wells:[],focus:'mares',
    sheep:5,mares:3,oxen:1,hay:3,milk:3,felt:2,values:[0,0,0],laws:[],memories:[],flags:{},
    serial:0,string:[first()],sire:-1,retired:[],races:0,suns:0,play:null,sport:[],
    visits:[],seen:land.map((_,i)=>i===5),first:land.map(()=>false),keys:[],combo:[],sky:[false,false,false,false],
    friend:[0,0,0],jobs:[0,0,0],hosted:[],errand:null
  }),
  scene,actions,
  journal(c){
    const f=c.f
    if(f.started)return join(['Sorrel Sea',title(f),name(f.at),verseName(f)])
  },
  tests:[
    {name:'the barley flood finishes a garden begun on three pastures',steps:[start,
      steps('herd seed back cross answer2 ride to4 herd seed back cross answer2 ride to5 ride to6 herd seed back cross answer2 cross answer2 heir0'),
      Array(4).fill(steps('cross answer2')),steps('heir0 ride to2 cross answer2')],
      check:c=>c.done('nomad:garden')&&c.f.planted.length===7&&c.f.turn===9},
    {name:'round of lives',steps:[family(()=>2),steps('song law2 back cross')],check:c=>c.has('nomadSong')&&c.f.turn===17&&c.f.laws.includes(2)},
    {name:'long table',steps:[family((i,f)=>i===4&&f.milk<2||i===11&&f.hay<2||i===14&&f.felt<2?1:0)],check:c=>c.f.flags.doors},
    {name:'saddle',steps:[family(()=>1)],check:c=>c.f.flags.forward},
    {name:'stud',steps:[start,...Array(3).fill(steps('string walk sire1 back cross answer1'))],check:c=>c.has('nomadStud')},
    {name:'Pip foals on retirement',steps:[start,...Array(3).fill(steps('string walk sire1 back cross answer1')),steps('string lead2 sire0 back cross answer1 out carry heir0')],check:c=>c.f.retired[0]==='Pip'&&c.f.string.length===4&&mount(c.f).story.includes('out of Pip')&&c.f.string.some(h=>h.label==='Acorn')},
    {name:'four prizes',steps:[start,trained,race,'nomad:enter1',Array(3).fill(c=>'nomad:line'+((c.f.play.rival+1)%3)),steps('enter2 run creep tag enter3 gate0 gate0 gate0')],check:c=>c.has('nomadSun')},
    {name:'an outrider at the long gate',steps:[['path:past','path:pastsiege','path:trainblade','path:takewolf'],start,trained,
      steps('games enter1 line2 line1 line0 back cross answer2 games enter1 line1 line0 line1 pass line0'),
      steps('back cross answer2 games enter1 line0 line1 line2 line0 line1 back cross answer2 games enter1 line1 pass line0 line1 line0 line2')],
      check:c=>c.done('nomad:longsun')&&c.f.suns===4&&!c.f.play},
    {name:'a second rider marks Pip',steps:[start,trained,
      steps('games enter1 line2 line1 line0 back cross answer2 games enter1 line0 line0 line0 line0 line0')],
      check:c=>c.f.suns===1&&!c.f.play&&!c.f.sport.includes('sun')},
    {name:'under',steps:[start,steps('ride to6 path trace mark2 mark1 mark0 back ride to12 path star0 star2 stitch2 back ride to6')],check:c=>c.done('nomad:seam')&&c.f.at===6},
    {name:'pot road',steps:[start,steps('ride to4 people tea0 take0 back ride to5 ride to6 ride to10 people leave back ride to9 ride to5 ride to4 people report pact0')],check:c=>c.done('nomad:pots')},
    {name:'pasture',steps:[start,steps('herd seed well cut back path meet1 back cross answer1 out carry')],check:c=>c.f.turn===1&&c.f.wells.includes(5)}
  ]
}
