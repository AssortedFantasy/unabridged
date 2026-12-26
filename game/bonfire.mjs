// Sedge off red. :awake permits road play, :races gives the chalk course,
// :rain identifies the first rider, :day opens funeral authorship, :burn
// fixes f.words (three day keys). :common / :split settle the bakers.
// :lastwild / :lasthome / :lastroad record the final memory. See day.mjs
// for road pairs including Su and Penny Stairs. No deadlines or forced travel.
import {items} from './bonfire/items.mjs'
import {body,move,turnVillage} from './bonfire/body.mjs'
import {powers,parts,made,dress,caller,directions,kitchen,offer,preview} from './bonfire/stalls.mjs'
import {judge,races,raceScene,chalkScene} from './bonfire/races.mjs'
import {deep,deepScene} from './bonfire/deep.mjs'
import {done,itinerary,ready,roam,ways,walk,choice,reach,nearby} from './bonfire/day.mjs'
import {legacy,scene as epitaph,funeral} from './bonfire/funeral.mjs'
import tests from './bonfire/tests.mjs'
import {otherScene,shadows,mirror,swap} from './bonfire/other.mjs'
const yard='bonfireYard',mare='bonfireMare',well='bonfireDeep'
const places={
  bonfireOther:{name:'The bed under the bed',links:[],desc:'A room full of feet. I put one of them forward.'},
  [yard]:{name:'The stile at Sedge',links:['red'],desc:'A white horse skull on a stick. Forty yards of black skirt, patched with a hundred different blacks, run back from it into the village. The wind gets under the skirt and the whole animal breathes.'},
  [mare]:{name:'Under the black skirt',links:[],desc:'Hot backs, elbows, the small of a knee. You can see the ground through a hole in the jaw. The rest you feel.'},
  [well]:{name:'Goose’s well',links:[],desc:'On the dry stone a line of tiny black beads, hard as shot.'}
}
function scene(c){
  const f=c.f
  if(c.at==='bonfireOther')return otherScene(c)
  if(c.at===well)return deepScene(c)
  if(c.at===mare)return [body(f),f.rite?epitaph(c):f.chalk?chalkScene(f):f.race?raceScene(f):dress(f)+'\n'+directions(c)].join('\n\n')
  if(c.at===yard){
    if(f.page==='funeral')return epitaph(c)
    if(f.page==='day')return itinerary(c)+'\n\n'+done(f).map(k=>choice(f,k)[2]+'.').join('\n')
    const text=f.awake?f.name+' · '+dress(f)+'\n'+[f.ear,f.belly,f.coat].map(k=>parts[k][2]).join(' / ')+
      (f.out?'\nShe’s with you.':'\nTake her out to use these gifts.'):'A woman at the stile takes your wrists. “We need somebody at the teeth. You can come out whenever you like.”'
    return [text,epitaph(c),f.who?(f.who==='you'?'You’re awake. I’m asleep.':'I’m awake. You’re asleep.'):'',f.message?'Overhead, in white on blue · '+f.message:''].filter(Boolean).join('\n\n')
  }
  if(f.out&&f.question&&ready(c).includes(f.question))return ways[f.question][3]
}
function lift(c,add){
  add('lift','Lift the skirt and step out',{hours:0,hint:'Keep your position.'},()=>{
    c.move(yard);c.log('Daylight. The shape of a hand is red on your shoulder.')
  })
}
function under(c,add){
  const f=c.f
  if(f.rite){
    funeral(c,add);move(c,add,()=>{})
    return
  }
  if(f.menu){caller(c,add);lift(c,add);return}
  if(!f.race&&!f.chalk)offer(c,add)
  if(!races(c,add)){
    if(!f.race)caller(c,add)
    move(c,add,judge,f.race?undefined:preview)
    turnVillage(c,add,judge)
    mirror(c,add,judge)
  }
  lift(c,add)
}
function outside(c,add){
  const f=c.f
  if(f.page==='funeral'){funeral(c,add);return}
  if(f.page==='day'){
    add('fold','Fold the map',{hours:0},()=>{f.page='';c.log('You tuck the map in your sleeve.')})
    return
  }
  add('dance',f.tried?'Back under the skirt':'Take the skull in both hands',{hours:0,hint:'Dance through nine streets. Keep your place if you step out.'},()=>{
    c.move(mare);f.out=false;f.trail=[];f.question=''
    if(!f.tried)c.log('“No names once you’re in. Hold the jaw like this. When I shout ONE you say HORSE. Ready? ONE!”\n\nHORSE.\n\n“Two ends on her. Whatever she steps in with her back feet comes out through her teeth. Start with the Bell at your tail and the Pyre at your teeth. Give her sound. Then feed her and put a coat on her the same way.”')
    else c.log('The skull descends. For a moment a column of ants marching down the nose is the only thing you can see.')
    f.tried=true
  })
  if(f.awake){
    const opts={group:'An afternoon',hours:0}
    if(!f.out)add('out','Take her out on the roads',{...opts,hint:'Carry her gifts. Walk real roads to join places up to '+reach(c)+' apart.'},()=>{
      f.out=true;f.trail=[];f.question=''
      c.log('Instead of a village full of legs, just your two. One of her ears twitches at the sound of the other. A very small step.\n\n“FURTHER.”\n\nTry the Glass Marches straight from Kettle Country. Let her tail touch one place while her teeth touch another. See the afternoon map here for other roads.')
    })
    else add('in','Let her rest at Sedge',{...opts,hint:'Stop tracing roads. Set aside the gifts.'},()=>{
      f.out=false; f.trail=[];c.log('She lies down with her nose on her tail.')
    })
    add('map','Read the afternoon map',opts,()=>{f.page='day';c.log('With the end of her nose she points out where she would like to go.')})
    add('name','Ask what she wants to be called',{...opts,input:{label:'Her answer',initial:f.name,limit:30}},s=>{
      f.name=s||'Sedge';c.log('“'+f.name+',” she says. “Now say yours.”\n\n“'+c.name+'.”\n\nShe practises on the stile until the wood knows your name.')
    })
    funeral(c,add)
  }
  if(c.done('grief:canopy')&&c.items.griefWheel)add('skyDoor','Turn the wheel to Penny Stairs',{group:'Travel',hint:'A shortcut through the cloth. Clears the trail.'},()=>{
    c.move('griefLines');c.log('The mouth of the well tilts as the village turns. You land on the right side of the door at Penny Stairs.')
  })
  kitchen(c,add)
  swap(c,add)
  if(f.goose==='below')add('draw','Lower a jug for Goose',{hours:2,hint:'Gain a bar of iron.'},()=>{
    c.give('iron');c.log('The iron comes up red and cools in the morning air. A new book goes down along with the empty jug.')
  })
}
export default {
  id:'bonfire',title:'We Are the Mare',guide:{at:'red',text:'Take the stile at Sedge in Kettle Country. Somebody has to hold the teeth while the whole village dances.'},
  places,items,tests,
  init:()=>({path:'430',pair:'',steps:[],menu:'',ear:'',coat:'',belly:'',page:'',words:[],name:'Sedge',trail:[],days:{},question:'',best:[0,0,0,0],verse:0,word:'00000'}),
  scene,
  actions(c,add){
    if(c.at==='bonfireOther')return shadows(c,add)
    if(c.at===mare)return under(c,add)
    if(c.at===well)return deep(c,add)
    if(c.at===yard)return outside(c,add)
    if(c.f.out)roam(c,add)
  },
  bonuses(c){
    if(!c.f.out&&!c.f.who)return
    const stats=powers(c.f)||{}
    if(c.f.who==='you')stats.focus=(stats.focus||0)+2
    if(c.f.who==='me')stats.guile=2
    for(const [k,n] of Object.entries(legacy(c.f)))stats[k]=(stats[k]||0)+n
    return stats
  },
  after(c,a,s){
    if(!c.f.tried)return
    if(s.at===yard&&c.at!==yard)c.f.page=''
    walk(c,a,s)
  },
  journal(c){
    const f=c.f
    if(!f.tried)return
    if(!made(f))return 'The stile at Sedge in Kettle Country. Take three gifts to the Pyre. '+dress(f)+'. Ask the caller for steps.'
    if(f.rite)return 'Return under the skirt at Sedge to finish the procession.'
    const count=done(f).length
    let text=f.name+' · '+count+' memories. '+(f.burnt?'The stone stands at Sedge.':count>=3?'Her funeral words are waiting at Sedge.':'Make three memories on the roads. Read the map at Sedge.')
    if(f.out){
      const here=ready(c)
      text+=' '+(here.length?'Here · '+here.map(i=>ways[i][2]).join(', ')+'. ':'')+'Up to '+reach(c)+' roads. Tail · '+(f.trail.slice(-reach(c)).map(i=>c.place(i).name).join(' / ')||'none yet')+'.'+nearby(c)
    }
    return text
  }
}

