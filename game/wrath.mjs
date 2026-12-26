// From veil. Private places are disconnected from the road graph. Every
// arena has a direct way back. No global effects before the destruction
// of Amar by typed confirmation. That sacrifice (wrath:ash) permanently
// gives +2 might and −1 heart, removes the city and all further rescues.
// Stable marks wrath:gate, windM/Z/O/B/F, hand, rain, torrent, mouth,
// round, heart, dead + wheel/mace/flood, world. No one survives ash.
// A successful assault is permanent. A defeat resets only an active fight.
// After death, wrath:high opens the drives. drive{rise,silver,rain,field,
// red,dark}, black<id>, open, calf. wrathYoke uses herd.youth. wrathEmber
// returns to Mother Dight after the optional red drive with curse:dog.
import {sky,loft,enterSky,openScene,skyActions} from './wrath/migration.mjs'
import {riding,rangeGoods} from './wrath/rearing.mjs'
import {where,ready,border,map,leave} from './wrath/incense.mjs'
import {blast,blastScene,ship,companions} from './wrath/storm.mjs'
import {hand,handScene} from './wrath/hand.mjs'
import {rain,rainScene} from './wrath/rain.mjs'
import {mouth,mouthScene} from './wrath/mouth.mjs'
import {fight,crownScene,breached} from './wrath/crown.mjs'
import {items,destroy,cityAfter,epilogue} from './wrath/end.mjs'
import {tests} from './wrath/replays.mjs'

const places={
  [sky]:loft,
  wrBlast:{name:'Sea of the Furnace',desc:'He has a ship of two wet shutters and a broken lance for a mast. His name for the sea of the furnace is the road home. I take the helm in both hands.'},
  wrCity:{name:'Amar',desc:c=>c.f.ash?'There is no bottom to the pit I have made. I walk on the bright edge of it.':c.f.end?
    'I stand on the sloping roof of the city that never saw the day. All the way down the long white steps the flowers are open. My enemy is dead.':
    'You who said a fire is a great confluence of blind little particles, come out here on the roof. Tell me the name of this woman with the copper pan. Tell me how she knows the name of the man in the yellow shirt. They are all here. Every one of them. Just as I knew they would be.'},
  wrCourt:{name:'The Slaughter Yard',desc:'Doru has five fingers on the hand he kills with. Each wears a city on the tip like a thimble. The people name them Kiln, Gibbet, Prow, Wedding and Cradle. I can run round all five of them before he closes his fist.'},
  wrFall:{name:'The Upside of Rain',desc:'A great flat shore high above the city. In the stone I see my face and the face of a buffalo looking out through mine. I can hear the water calling me.'},
  wrCry:{name:'Street of My Mouths',desc:'I listen at the door. Someone inside is saying the words I am about to say. When I go down on one knee to listen at the crack the whole house gives out the sound of my knee coming down on the stone.'},
  wrCrown:{name:'The Height of Him',desc:c=>c.f.end?'The forest of hair is down. The road to the sky goes up through the bare place where I pulled the crown away.':'A harp with strings of black iron. The whole forest of his hair stands right on end as I approach.'}
}
const routes=[
  ['wrCourt','fist','Break the Bronze Hand','Stop the mailed fist at the crown. Claim a nerve hook and use it to anchor rivers.'],
  ['wrFall','rain','Turn the king’s rivers on him','Break the spouts to his body. Give the roofs in the slaughter yard a rising spray.'],
  ['wrCry','voice','Free the lives in his throat','Steal his command. Recover the strength of the people I might have been.']
]
const arenas={
  wrBlast:[blastScene,blast],
  wrCourt:[handScene,hand],
  wrFall:[rainScene,rain],
  wrCry:[mouthScene,mouth],
  wrCrown:[crownScene,fight]
}
function init(){
  return {
    started:false,origin:'',cry:'',seen:[],gate:false,rescued:[],ship:ship(),vowed:false,
    hand:null,fist:'',tide:null,streams:[],rain:false,canon:null,voice:'',harmony:false,twin:false,
    host:-1,war:null,collapse:false,ash:false,finish:false,end:'',morn:[],opened:[],herd:null
  }
}
function doors(c,add){
  const f=c.f,group='The war in the light'
  const move=(k,label,hint,line)=>add('to'+k,label,{group,hint},()=>{c.move(k);c.log(line)})
  if(f.end) {
    cityAfter(c,add)
    enterSky(c,add)
    return
  }
  if(!f.vowed) {
    add('swear','Swear the destruction of Doru',{group,hours:0,hint:'Take up the war. There is no peace with him. I can step out through the candle at any time.'},()=>{
      f.vowed=true
      c.log('“He took us up into his wedding fire,” says the woman with the shutters. “He wanted one town that would burn forever, so that he might lie down every night with his new bride and it always be the first night of the world.”\n\n“Who was the bride?”\n\nThe woman tears her sleeve the rest of the way down. A circle of gold as thick as a wrist goes right through her arm. “All of us.”\n\nI go to the child on the steps. I kneel and whisper into the hot cup of her ear. “Hear me, hammerer. I am '+c.name+'. I will so utterly destroy the husband of fire that a single spark of him shall not be found between here and the last black mountain at the back of the sky.”')
    })
    return
  }
  if(!f.ash&&!f.finish) {
    for(const [k,result,label,hint] of routes)if(!f[result])move(k,label,hint,'“'+f.cry+'!” On the far side of the square a door flies open. '+c.place(k).name+'. I go in at a run.')
    const rescue=f.rescued.length<5
    if(rescue||!c.done('wrath:untouched'))move('wrBlast',rescue?'Rescue those left in the storm':'Cross the furnace unburned',
      (f.ship.i>=0?'Resume this crossing.':'Set out again.')+' Earlier rescues hold. Earn snow feathers for a crossing without heat or hull damage.',
      rescue?'Down the spiral of white steps with a loose board under each arm. I want them all. I want every swimmer.':'I have seen something white in the trough of the last wave. I take Tam by the sleeve and point. He gets up and goes for the shutters.')
  }
  if(breached(f)>=2)move('wrCrown',f.finish?'Destroy the last of Doru':f.war?'Return to the fight':'Climb the king','Reach him after two victories. All three weaken his armor.','I set my hand on the lowest black hair of his head. I look down all the way into the heart of Amar. I look up the length of the god. “Come down to me,” I say. “I’ll meet you halfway.”')
}
function scene(c) {
  const f=c.f
  if(c.at===sky)return openScene(c)
  if(c.at===where&&!f.started)return 'For the space of a single breath I can see a woman running up a flight of stairs inside a lit candle.'
  if(c.at==='wrCity'){
    if(f.end)return f.ash?'There is only the light.':'“'+f.cry+'!” They are shouting it now for the pleasure of it.'
    if(!f.vowed)return 'Red Tam’s daughter is out in front of all the men and women of Amar, beating my name on the pan. Now I must give her something to beat out to the rest of the world.'
    if(f.ash)return 'The great god hangs over the shining pit. There is nothing here but the way to kill him.'
    return '“'+f.cry+'!” '+breached(f)+'/3 wounds. Open the climb with two. Strike all three to weaken the armor. Raised from the storm · '+(f.rescued.map(k=>companions[k][0]).join(', ')||'none')+'.'
  }
  if(arenas[c.at])return arenas[c.at][0](c)
  if(c.at===where&&f.cry&&!ready(c))return map(c)
}
function actions(c,add) {
  const f=c.f
  if(!places[c.at]){
    border(c,add)
    epilogue(c,add)
    return
  }
  if(c.at===sky)skyActions(c,add)
  else if(c.at==='wrCity')doors(c,add)
  else {
    arenas[c.at][1](c,add)
    if(c.at==='wrCrown')destroy(c,add)
    if(!['wrCity','wrBlast'].includes(c.at))add('back','Down to Amar',{group:'Return',hours:1,hint:'Keep the position of this fight.'},()=>{
      f.collapse=false
      c.move('wrCity');c.log(f.ash?'Down into my own fire.':'I go down the long white stair as fast as the sound of my name.')
    })
  }
  leave(c,add)
}
function journal(c) {
  const f=c.f
  if(!f.started)return
  const at='At the Velvet Border I can go back through the candle.'
  if(!f.cry)return 'I have seen Amar. I must give it a battle cry at the Velvet Border.'
  if(!ready(c))return 'I hear them through the fires. '+map(c)+'. Return to the Velvet Border.'
  if(f.end)return (f.ash?'Amar is gone. −1 Heart, +2 Might forever. ':'')+(f.opened.length===4?'Every door stands open.':'I look for the fires at the Fox and Firkin, Copper Delve, Shingle Bay and Blue Stair. '+f.opened.length+'/4.')+
    (f.herd?.drive?' My herd waits at the Upper Fire.':f.herd?.book.dark?' I took the herd through the dark.':' Reach the Upper Fire through Amar.')
  return at+' '+(f.gate?f.ash?'I burned Amar. −1 Heart, +2 Might forever. Take the last fight to Doru.':breached(f)+'/3 wounds. At two I can climb to the crown.':'Ride Red Tam’s ship to the far side. The wind blows first. Steer against it.')
}
export default {
  id:'wrath',title:'Every Fire Is Amar',guide:{at:where,text:'Look into a candle at the Velvet Border. Follow three fires beyond the edge of the world and tear a god out of the sky.'},
  places,items:{...items,...rangeGoods},init,actions,scene,journal,tests,needs:['path','curse'],
  bonuses(c){
    if(!c.f.herd||!c.wears('wrathYoke'))return c.f.ash?{heart:-1,might:2}:undefined
    const t=riding(c.f.herd)
    if(c.f.ash){t.might=(t.might||0)+2;t.heart=(t.heart||0)-1}
    return t
  },
  after(c,a,prev){if(prev.at==='wrCrown'&&c.at!=='wrCrown')c.f.collapse=false},
  defeat(c,at){
    if(at==='wrCrown'&&c.f.war)c.f.war=null
    if(at==='wrCourt'&&c.f.hand)c.f.hand=null
  }
}
