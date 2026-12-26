// From spire. gryphon:pair makes a knight. gryphon:bride with f.captive
// keeps Hester alive, gryphon:crown opens the lining. The standard is a
// whole bolt for the Draper’s Yard. Optional kit reads list, kite and cloth gear.
import {launch,describe,fly} from './gryphon/flight.mjs'
import {charts} from './gryphon/charts.mjs'
import {enter,hem,hemScene,finalKit,settle} from './gryphon/hem.mjs'
import {pacts,sign} from './gryphon/pacts.mjs'
import {label} from './gryphon/map.mjs'
import {broods,broodScene,progress,roost} from './gryphon/cub.mjs'
import tests from './gryphon/tests.mjs'

const fronts=['bells','brine','bride']
const stars=f=>Object.keys(f.stars).length
function kit(c) {
  const f=c.f,bag=c.state.bag
  return {
    pad:(f.pad?2:0)+(c.rank('wild')>=4?1:0),
    time:f.bells==='alarm'?2:0,
    hook:!!bag.listsSash||c.rank('blade')>=4,
    slant:f.silk||!!bag.kiteHarness,
    dash:(f.bells==='saddle'?2:0)+(bag.kiteBone?1:0),
    shield:(f.brine==='watch'?3:0)+Number(f.pet?.home==='mews'),mercy:f.brine==='pardon',
    cub:f.pet&&!f.pet.away?f.pet:null
  }
}
function gear(c){
  const k=kit(c)
  return [k.pad&&'+'+k.pad+' nerve',k.time&&'+'+k.time+' leaps',k.hook&&'Crumb’s bend hits for 2',k.slant&&'diagonal gold',k.dash&&k.dash+' straight runs',k.shield&&k.shield+' wards',k.mercy&&'one reprieve',k.cub&&k.cub.name].filter(Boolean).join(' · ')
}
function home(c){
  c.f.flight=null;c.f.job='';c.move(c.f.base||'gryphonCote')
}
function finish(c,r){
  const f=c.f,id=f.job,d=charts[id]
  if(!f.won[id]){
    f.won[id]=true
    if(id==='bride')f.captive=r.prisoner
    if(id==='crown')f.lord=r.prisoner
    c.xp(id==='brine'?'heart':'wild',2)
    c.give('coin',id==='school'?2:5)
    if(id==='pair')c.give('gryphonSpur')
    if(id==='crown')c.give('gryphonBolt')
    c.mark(id,d.name)
    c.log(d.end)
    if(broods.includes(id))progress(c,id,r)
    if(pacts[id])sign(c,id)
    if(id==='tree'||id==='ring')settle(c,id)
    if(id==='bride')c.log(r.prisoner?'Hester hangs from your gold by her knees. “I request the honours due a knight.”':'The eagle circles an empty saddle. At dusk it folds its wings and drops like a stone.')
  }else c.log('The squires let go the painted targets. Your first victory still stands.')
  f.records[id]=Math.min(f.records[id]||Infinity,r.n)
  if(r.bonus&&!f.stars[id]){
    f.stars[id]=true;c.give('coin',3)
    c.log('A little gold star for your collar and three coin. Three different stars earn a diagonal standard.')
  }
  home(c)
}
function start(c,id){
  const f=c.f,d=charts[id],k=kit(c)
  f.base=c.at
  if(broods.includes(id))k.cub=f.pet
  if(id==='tree'||id==='ring'){
    const m=finalKit(c,id)
    k.time+=m.extra;k.pad+=m.hpBonus;k.slant||=m.slant
    f.flight=launch({...d,fruit:m.fruit},k)
  }else f.flight=launch(d,k)
  f.job=id;f.practice=false
  c.move('gryphonAir');c.log(f.won[id]?'The squires lay out a copy in painted silk.':d.intro)
}
function open(c,add,id){
  const f=c.f,d=charts[id]
  add('ride'+id,(pacts[id]?label(id)+' · ':'')+d.name,{group:f.won[id]?'Practice':pacts[id]?'Charters':'Sallies',hours:0,
    hint:f.won[id]?'Best '+f.records[id]+' leaps. '+(d.star&&!f.stars[id]?'Star still there.':'For honour only.'):(id==='ring'?'Final on victory. Win a silk and gem pension. ':'')+d.intro},()=>start(c,id))
}
function council(c,add){
  const f=c.f
  const choose=(id,key,label,hint,text)=>add(key,label,{group:'Household',hint},()=>{
    f[id]=key;c.log(text)
  })
  if(f.won.bells&&!f.bells){
    choose('bells','alarm','Hang the bells in Feast','Permanent. Two extra leaps each sortie.','The folk of Feast ring them for every little thing. A pie comes out of an oven and the kingdom thunders.')
    choose('bells','saddle','Sew bells into the saddles','Permanent. Two straight runs each sortie.','The smiths make tiny silver stirrups to go inside the bells. At a kick both birds go straight as arrows.')
  }
  if(f.won.brine&&!f.brine){
    choose('brine','watch','Give the gaoler a post','Permanent. Block one hit on each of your first three damaging leaps in formation.','She takes to guard duty with astonishing zeal. At night she sits on the rampart and scratches the names of her old charges into the stones.')
    choose('brine','pardon','Give the gaoler a horse','Permanent. Once a sortie, survive a fatal volley with one nerve.','She rides hard. From time to time she sends you a parcel of the blue salts used to wake the drowned.')
  }
  if(f.won.bride&&!f.heard)add('witness',f.captive?'Eat with Dame Hester':'Read Hester’s marriage lines',{group:'Household',hours:0},()=>{
    f.heard=true;c.xp('lore',2)
    c.log(f.captive?'“The groom was my brother. I chased him because I wanted out too.” Hester sits with her bread dipped in the broth until it breaks off. “If ever you go below, look for my husband. His name is Small May.”':'Two ceremonies on the same day. Hester was to marry a man called Small May. At the foot of the paper, in her neat stiff hand, somebody has added “please let me out”.')
  })
}
function tack(c,add){
  const f=c.f,bolt=c.tagged('bolt').find(k=>!c.item(k).slot&&k.startsWith('cloth'))
  if(!f.pad)add('pad','Pad the breastbands',{group:'Tack',hint:'+2 nerve permanently. A craft rank of 3 saves one cloth.',cost:{cloth:c.rank('craft')>=3?1:2}},()=>{
    f.pad=true;c.log('Thimble insists that the seams face out. She is right.')
  })
  if(!f.silk){
    const spin=cost=>{f.silk=true;c.log('Berwin pulls the silk across the bias. It takes both your weights. Gold will stretch on a diagonal now.')}
    add('bias','Cut a diagonal standard',{group:'Tack',hint:'Stretch gold along diagonals as well as rows and files.',disabled:stars(f)<3&&!c.done('cloth:design')?'Earn three stars or design a draft in the Draper’s Yard.':''},spin)
    if(bolt)add('tailor','Cut up '+c.item(bolt).name,{group:'Tack',cost:{[bolt]:1},hint:'Use this bolt to stretch gold along diagonals permanently.'},spin)
  }
  if(!f.lesson)add('gear','Ask about outside tack',{group:'Tack',hours:0},()=>{
    f.lesson=true;c.log('“Bring a Hornet wing from Six Pier for a straight run, a Loft harness for diagonal gold or the Three-knot sash from the fencing yard for a stronger bend on Crumb. Carry them. They’re safe with us. Or get your hands on a bolt from the Draper’s Yard and we’ll cut a standard.”')
  })
}
function cote(c,add){
  const f=c.f
  if(!f.won.school)return open(c,add,'school')
  if(!f.won.pair)return open(c,add,'pair')
  if(f.practice){
    for(const id of Object.keys(f.won))open(c,add,id)
    add('close','Back to the court',{hours:0},()=>{f.practice=false;c.log('The targets roll up.')})
    return
  }
  for(const id of fronts)if(!f.won[id])open(c,add,id)
  if(!f.won.crown&&fronts.every(id=>f.won[id]))open(c,add,'crown')
  if(f.won.crown)add('hem','Climb through the hem',{hint:'Visit the country behind the sky.'},()=>enter(c))
  add('roost',f.pet?'Visit '+f.pet.name:'Investigate a fallen nest',{hours:0,hint:'Raise a third gryphon for your flights.'},()=>{
    c.move('gryphonRoost');c.log('You climb up through the rafters of the great stable. Somebody has been sharpening little claws on the ladder.')
  })
  council(c,add)
  tack(c,add)
  add('practice','Replay a victory',{hours:0,hint:'Hunt stars or improve your record. Original decisions stand.'},()=>{
    f.practice=true;c.log('Berwin puts the smallest children in charge of the biggest monsters.')
  })
}
export default {
  id:'gryphon',title:'The Knights of Cloth of Gold',
  needs:['kite'], // Cross-replays below. Play tolerates the absence of Kite.
  guide:{at:'spire',text:'Ride a pair of gryphons over a country sewn into a king’s cloak.'},
  places:{
    gryphonCote:{name:'The high mews',links:['spire'],desc:'Two gryphons crouch on the battlements. One is the colour of a loaf pulled too late from the oven. The other has dark little beads for eyes and the white fur of a mouse. A gold thread runs from tail to tail.'},
    gryphonHem:{name:'The king’s embroidery frame',desc:'A kingdom you can reach across with your hand. Under the glass a fox is digging in a hedge.'},
    gryphonRoost:{name:'The white rookery',desc:'A heap of fleeces, a bucket of warm water and an embroidered stool with three legs. The fourth has been chewed to splinters.'},
    gryphonAir:{name:'The twenty-five parishes',desc:'A swallow flies under the sun. Down here its shadow covers three farms.'}
  },
  items:{
    gryphonSpur:{name:'Crooked spur',desc:'The gold badge of a rider of Burel.',tags:'metal gold award',slot:'feet',traits:{speed:1,focus:1},value:10},
    gryphonPearl:{name:'Mourner’s pearl',desc:'Voices come through it clearly underwater.',tags:'gem pearl shell',slot:'charm',traits:{sail:2,focus:1},value:18},
    gryphonDown:{name:'White gryphon down',desc:'A tuft of down so warm it will hatch a stone.',tags:'feather fur white',slot:'head',traits:{warmth:3,rain:1},value:8},
    gryphonWings:{name:'Gryphons of Burel',desc:'A pair of winged lions joined by a single gold thread.',slot:'mount',traits:{speed:3,haul:3,sight:2}},
    gryphonCoat:{name:'Small May’s walking coat',desc:'Dances a tolerable minuet. Let it lead.',slot:'body',tags:'cloth silk garment',traits:{heart:2,speed:2},value:23},
    gryphonBolt:{name:'Royal cloth of gold',desc:'Heavy silk with a pattern of small black birds. A whole bolt for the Draper’s Yard.',tags:'bolt cloth textile gold silk',value:16}
  },
  init:()=>({won:{},stars:{},records:{},job:'',flight:null,signed:{},due:0}),
  scene(c){
    const f=c.f
    if(c.at==='gryphonAir'&&f.flight)return describe(f.flight,charts[f.job])
    if(c.at==='gryphonHem')return hemScene(c)
    if(c.at==='gryphonRoost')return broodScene(c)
    if(c.at!=='gryphonCote')return
    if(!f.won.school)return 'The brown one, Crumb, has appointed you a knight. She makes this clear by lifting you onto her back by the seat of your trousers.'
    if(!f.won.pair)return 'The white one is Thimble. Berwin can ride her if you tell him where to go. He points out a gold star at A3. “For style, if you like.”'
    const ready=fronts.every(k=>f.won[k]),count=stars(f)
    const state=f.won.crown?'At the open gates of the palace the sea stands on end.':
      ready?'Three parishes have answered. The road to the palace stands open.':'Burel needs help in three parishes before you can storm the palace.'
    return [state,count+(count===1?' star.':' stars.'),gear(c)].filter(Boolean).join('\n')
  },
  actions(c,add){
    if(c.at==='kiteDeck'&&c.f.won.crown)add('dock','Fly to the high mews',{group:'Travel',hint:'Crumb knows the way back to Twelve Towers.'},()=>{
      c.move('gryphonCote');c.log('Crumb snatches you from under an umbrella. The country ahead is so small you could cover it with your thumb.')
    })
    if(c.at==='gryphonCote'&&c.f.won.crown&&c.items.kiteChair&&c.done('kite:harbour')&&c.state.flags.kite?.whale){
      const k=c.state.flags.kite
      add('barge','Fly to Kettle’s promenade',{group:'Travel',hint:'Reach the moving harbour on the Wheel.',disabled:k.parcel||k.rider||k.race||k.laying?'Finish your delivery, rescue or race on the Wheel first.':''},()=>{
        c.move('kiteDeck');c.log('An umbrella opens to receive you. Under it is the smallest doorman in the world.')
      })
    }
    if(c.at==='gryphonCote')cote(c,add)
    if(c.at==='gryphonRoost')roost(c,add,open)
    if(c.at==='gryphonHem')hem(c,add,open,start)
    if(c.at==='gryphonAir'&&c.f.flight)fly(c,add,charts[c.f.job],finish,home)
  },
  journal(c){
    const f=c.f
    if(f.won.school)return 'High mews at Twelve Towers. '+(f.realm?'Your pension waits behind the hem.':f.won.crown?'Climb through the hem. '+Object.keys(f.signed).length+'/9 charters.':f.won.pair?fronts.filter(k=>f.won[k]).length+'/3 parishes before the palace.':'Learn to fly with Thimble.')
  },
  tests
}
