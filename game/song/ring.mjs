// Navigation is a six-place ring. The law of each harbour travels in a
// water jar. Lifting a jar uses it up, even if the crew lands nowhere.
import {towns,ports,rules,shortName} from './tales.mjs'
const water='songBight', inside='songCleft'
const names=['Salt Gate','The white boy','The comb','Spindrift','The red mouth','The cold lamp']
const sights=[
  'Two hills of salt lean to meet one another. A girl on a swing at the top of the arch can look down the whole length of your boat. “Nothing coming in? Anything to declare coming out?” She takes names on a piece of butter.',
  'A column of white rock right up out of the sea. It has the sunken belly of a little boy who has breathed all the air out of his lungs. Barnacles cover him almost up to the nostrils. His skinny arms are raised over his head.',
  'A long row of thin black rocks. As the water goes out you can see a stout silver wire at the base of each. Garden snails with striped shells crawl along them, leaving a brilliant trail of slime. This is a long way out for a snail.',
  'A snow of white feathers, each as large as a bedsheet, covers the sea. Underneath it something is working its way back and forth, very slowly, very thoroughly. From time to time a pair of horns break the surface.',
  'A narrow opening in a mass of bloody weed. The current runs out of it cold and fast. At the end of every strand of weed a small black fruit is growing. The fruit has nails.',
  'Something on the bottom is giving out a greenish light. The men who drew these waters on the map have put a lump of tallow here with a human face on it. You can see the likeness even from the boat.'
]
function view(c) {
  const s=c.f.sail
  if(!s)return 'A boat noses in from the shore.'
  if(s.pos===1&&c.done('song:eyes'))return c.done('song:family')?
    'The boy has worked out how to spin his top with one hand. When he gets it just right every boat on the ring turns a little to the left.':
    'Two bare feet on a white rock. Between his upraised arms the boy is following a tern with his eyes, all the way round the ring.'
  if(s.pos===3&&c.done('song:wings'))return 'In the lee of a great white feather two little fish have made a nest of iron hooks. On a clear day you can see all the way to the Long Eye.'
  return sights[s.pos]
}
export const bight={name:'The Pith Sea',links:[],desc:view}
const tools=['Spit the wood','Bite on iron','Drink milk']
const nav='Pilot the ring'
const ashore='Over the side'
const route='The four jars'
const wrap = n=>(n+6)%6
const mark = i=>i+' '+names[i]
const way = ([beast,tide])=>(([3,1,2][beast]||0)+(tide===2?1:0))*(tide===1?-1:1)
const show = n=>(n>=0?'+':'')+n
const logbook = s=>s.dump.map((j,p)=>j?'':towns[p]).filter(Boolean).join(', ')
function glance(ss,p) {
  const r=ss.jars[p], normal=way(r),to=wrap(ss.pos+normal),t=r[2]
  const extra=t===0?-Math.sign(normal):t===1?Math.sign(normal):0
  const target=wrap(to+extra)
  return {to,t,target,normal,extra}
}
function cast(c,p) {
  const f=c.f
  f.page=''
  const jars=ports.map((_,i)=>rules(f,i))
  const light=jars.some(r=>r[3]===2)
  f.sail={jars,pos:0,start:p,dump:[false,false,false,false],wake:[],paddle:1+Number(f.friends[0])+Number(light)+Number(c.done('sail:pilot')),held:false,stones:[],blank:false}
  c.move(water)
  c.log((c.done('song:land')?'Toll taps four corks home with the flat of her hand. '+(c.done('song:return')?'“Thumb says to bring her back a little bag of that white sand.”':'“Still room for one more in this boat.”'):
    'Toll takes the forward bench. She lays a jar of seawater from each of the four harbours in a nest of grass under it. “Unstop one, let a little out, go where it goes. It’s their sea.”\n\n“For the lost boats, try the comb at 2, then the red mouth at 4. Don’t bother to bring me home for tea.”')+
    (light?' There is one bright star directly overhead. One extra paddle.':''))
}

function reach(c,p,mode) {
  const s=c.f.sail
  if(p===null) {
    s.paddle--
    s.pos=wrap(s.pos+mode)
    s.blank=true
    c.log('A stroke against the weight of the water. Night has come up over your shoulder by the time the blade comes out.')
  } else {
    const a=glance(s,p)
    s.dump[p]=true
    s.pos=mode?a.target:a.to
    if(mode&&a.t===2) s.paddle++
    s.wake.push([p,mode])
    // A stroke is evidence for the beast and tide in the jar as filled.
    // The tooth counts only if the player actually used the extra effect.
    const learned=[]
    for(let k=0;k<(mode?3:2);k++){
      const v=s.jars[p][k]
      if(v===null||c.f.example[k]===v)continue
      c.f.example[k]=v
      learned.push(shortName(k,v))
    }
    if(learned.length)c.log('Toll cuts the stroke into the handle of the oar. At a telling post she can vouch for '+learned.join(' and ')+'. Keep one example per subject.')
    c.log('Out of the jar from '+towns[p]+', '+shortName(0,s.jars[p][0]).toLowerCase()+' and '+shortName(1,s.jars[p][1]).toLowerCase()+'. '+(mode?[
      'A little splinter catches the tide. You come up short.',
      'The teeth meet. You go skimming on the surface one extra reach.',
      'Milk long gone cold. It puts some life back into your arms.'
    ][a.t]:'A little way behind you the sea closes up again.'))
  }
  if(s.wake.length===4&&!s.blank&&s.pos===0&&c.mark('lap','Returned through Salt Gate without dipping a blade')){
    c.give('songSeal')
    c.log('The customs girl points to your dry oars. The expression on her face as she does the long division is wonderful to see. “You owe us less than nothing. It’s quite a bit less, actually.” She gives you a cake of sea butter stamped with the arms of the fleet. It will buy a pardon for any one prisoner.')
  }
}
function dock(c,p,back=false) {
  const f=c.f
  c.move(ports[p])
  f.sail=null
  f.page=''
  c.log(back?'The reef has two sides. From this side the way back is no more complicated than the threading of a needle.':'Toll hauls on a little cord and the wind comes up. The boat goes home. “I married a very good sailmaker.”')
}
function home(c) {
  const f=c.f
  f.sail=null
  c.move(inside)
  if(c.mark('land','Found the forty wives of the water expedition')){
    c.log('You nose between the fruits. One opens a little finger, hooks it over the gunwale and draws you in.\n\nIn a tiny bay, through the clearest water you have ever seen, four boats lie keel up on the white sand, with the copper letters of the supply office still on their bows. Forty women stand on a shelf of rock above you. Forty, because Toll counts under her breath and begins again each time she reaches the right number.\n\n“Which one of you is my wife?” she says at last.\n\nFour start down the hill. Then a young person in a pair of boots comes tearing through them like a fish through a shoal.')
    c.xp('wild',3)
  } else c.log('A bare hand catches the painter. The smell of water on very hot stone.')
}

export function sailing(c,add,p) {
  const f=c.f
  if(p>=0){
    add('sea','Take Toll’s boat to the ring',{group:route,hint:'Four jars, one stroke from each port. You can always sail home.'},()=>cast(c,p))
    if(c.done('song:land')&&(f.friends[4]||c.has('songCup'))) add('path','Follow Plait’s path to the well',{group:route,hours:2,hint:'Return directly to the inner shore.'},()=>{
      c.move(inside)
      c.log('A path of warm stones under a skin of sea. A pair of heavy boots hung on a post. You climb up the last few steps on your hands.')
    })
    if(c.has('songRope')) ports.forEach((k,i)=>{
      if(p!==i) add('rope'+i,'Tie up at '+towns[i],{group:route,hours:0,hint:'Pull one knot of the friendship rope.'},()=>{
        c.move(k)
        c.log('You haul the town in hand over hand. When the shore is near enough you step on to it.')
      })
    })
    return
  }
  if(c.at===inside) {
    ports.forEach((k,i)=>add('return'+i,'Sail home to '+towns[i],{group:'Outward passage',hours:i===0?1:2},()=>dock(c,i,true)))
    return
  }
  if(c.at!==water) return
  const s=f.sail
  if(!s) {
    add('rescue','Hail the boat',{group:nav},()=>dock(c,0))
    return
  }
  s.jars.forEach((j,i)=>{
    if(s.dump[i]) return
    const {normal,to,target,t,extra}=glance(s,i)
    const hint=j.slice(0,3).map((v,k)=>shortName(k,v)).join(' · ')+'.'
    add('jar'+i,towns[i]+' '+show(normal)+' → '+to,{group:route,hint:hint+' Reach '+names[to]+'.'},()=>reach(c,i,false))
    if(t!==null&&(t===2||extra)) add('bite'+i,towns[i]+' · '+tools[t]+' → '+target,{group:route,hint:hint+' Reach '+names[target]+(t===2?' and regain 1 paddle.':'.')},()=>reach(c,i,true))
  })
  if(s.paddle>0) for(const step of [-1,1]) add('row'+(step>0?'Up':'Down'),'Paddle '+show(step)+' → '+wrap(s.pos+step),{group:nav,hint:'Spend one paddle to reach '+names[wrap(s.pos+step)]+'.'},()=>reach(c,null,step))
  add('port','Sail back to '+towns[s.start],{group:nav,hours:2,hint:'Return safely and refill all jars.'},()=>dock(c,s.start))
  add('chart','Study the reef',{group:nav,hours:0,hint:'See the marks and the crossings.'},()=>c.log(names.map((n,i)=>mark(i)+' · '+[
    'Try to return on your last jar without ever using a paddle.',
    c.done('song:eyes')?'The boy can see you coming.':'The boy needs a pair of eyes.',
    f.bearing?'Follow the wire under the reef with the boy’s gaze or a cold lamp.':'Only the wires know the way to the wives.',
    c.done('song:wings')?'The searcher has gone home to her daughter.':'A girl watches this place from the Long Eye. A child of the air has business here.',
    'Pass between the black fingers with the bearing of the comb.',
    'Under the water a light burns without oil.'
  ][i]).join('\n')))
  if(s.pos===0&&!f.duty){
    add('duty','Find out what the girl is taxing',{group:ashore},()=>{
      f.duty=true
      c.log('“Distance. If you go all the way round and come out here you’ve used up all the distance. So that’s four jars. But all the unused strokes come off the bill and they forgot to put in a bottom. Now if you went all the way round without paddling at all I’d have to give you something I’ve been keeping for a special occasion.”')
    })
  }
  if(s.pos===1){
    if(!f.boy) add('boy','Climb up to his mouth',{group:ashore},()=>{
      f.boy=true
      c.log('The lips are moving. “I went down for an eye. Then I went back for the other one. Now I’ve been here so long I can’t remember what they looked like.” When you put a finger in the wide socket above it comes out sticky with mother-of-pearl.')
    })
    else if(!c.done('song:eyes')) {
      const eyes=()=>{
        c.mark('eyes','Gave back the eyes of the tide')
        c.give('songGaze')
        c.log('The tears bring him down to your size in less than a minute. Two little feet touch bottom, the arms come down, the belly comes up, the boy makes a noise a life beginning again is bound to make. He presses something like an eyelash into your hand. “Tell them I’ll be wanting my top back.”\n\nNow you can follow the wires at the comb without a light.')
      }
      add('pearls','Give the boy two loose teeth',{group:ashore,cost:{songPearl:2},hint:'Look for the milk tooth at Wife’s Mat.'},eyes)
      add('eyes','Make glass eyes',{group:ashore,cost:{gem:1},hint:'An alternative to the milk teeth.'},eyes)
    }
  }
  if(s.pos===2){
    if(!f.bearing) add('comb','Put your ear to the wires',{group:ashore,hint:'Learn the way to the inner shore. You keep the bearing for every later crossing.'},()=>{
      f.bearing=true
      c.xp('lore',2)
      c.log('“Is that the pot?” a voice asks through the wire. A little farther along, another woman is asking for the salt. Then you hear quite plainly the noise of a bucket going down a long way to the water. Toll puts a wet thumb on the wire. Where her nail points, a patch of red. “Four,” she says. “Mark four. Can you see how I’m holding it?”')
    })
    else if(!f.wire) add('wire','Walk the silver wire',{group:ashore,hint:'Find out what the snails are doing at sea. Bring a light from mark 5 or the boy’s gaze.',
      disabled:c.has('songGaze')||c.has('songLight')?'':'Too dark under the reef.'},()=>{
        f.wire=true
        c.give('songSnail')
        c.mark('snail','Found the head of the messenger line')
        c.log('You climb down the wire until the air goes thick and dark. A snail the size of a saddle is reeling it in, inch by inch. Under the shell the words of the women are passing slowly over a broad wet tongue. You lift one of the little ones. “Is that the pot?” it says. “Is that the pot?” You have a witness the supply office can’t intimidate.')
      })
    if(f.friends[3]) add('sight','Take Sil’s short bearing',{group:ashore,hint:'Slip through to the inner shore.'},()=>home(c))
  }
  if(s.pos===3){
    if(!f.bird) add('horn','Wait for the pair of horns',{group:ashore},()=>{
      f.bird=true
      c.log('They’re the ends of a bow, bent almost double. A woman swims between them with a great pair of wings held up out of the water. There’s a line of iron hooks through the feathers. She’s looking for somebody with no hair, she tells you. No hair and a very bad squint in one eye. She was too high up to see how the child was growing.')
    })
    else if(!c.done('song:wings')) add('unhook','Cut the searcher loose',{group:ashore,disabled:f.friends[3]?'':'Make a friend of Captain Sil at the Long Eye first.',hint:'Tell her where her daughter is watching.'},()=>{
      c.mark('wings','Brought a sea bird home to her daughter')
      c.give('songQuill')
      c.log('At her daughter’s name the great wet wings come down. You walk along the leading edge cutting the feathers free with a little piece of shell. A line of tiny pink pearls of blood rises along each cut. “She still rubs her eyes, does she?”\n\nThat night there is a new constellation over the cliff. It consists of two stars, very close together, going round and round. A hollow quill falls lightly into the boat. At the Eye it will hold ink for a hundred broadsides.')
    })
  }
  if(s.pos===4){
    add('land','Slip between the fingers',{group:ashore,hours:2,hint:'Enter the red mouth and look for the wives.',disabled:f.bearing||c.done('song:land')?'':'Listen at the comb on mark 2 first.'},()=>home(c))
    if(!s.held) add('fruit','Gather the hand fruit',{group:ashore,hint:'Medicine for the cuts of the reef. Two herbs.'},()=>{
      s.held=true
      c.give('herb',2)
      c.log('The smallest fruits have yet to grow nails. They close in your fist, making a cool poultice of themselves.')
    })
  }
  if(s.pos===5&&!c.has('songLight')){
    add('light','Dive to the cold lamp',{group:ashore,hint:c.done('sail:bones')||c.rank('wild')>=3?'You know how to equalise the pressure.':'Lose 3 health to pressure, or learn the trick at Wild 3.',disabled:c.hp<=3&&!c.done('sail:bones')&&c.rank('wild')<3?'Recover your strength first.':''},()=>{
      if(!c.done('sail:bones')&&c.rank('wild')<3) c.hurt(3)
      c.give('songLight')
      c.log('At first you think it’s the face of the woman in the hammock at the Eye. Then a whole school of faces passes your hand, with fins of green fire. You bring up one empty skin. It shines brightly enough to light your way under the comb at mark 2.')
    })
  }
}
export function seaScene(c){
  const s=c.f.sail
  if(!s||c.at!==water) return
  return mark(s.pos)+' · '+s.paddle+(s.paddle===1?' paddle':' paddles')+' · jars left · '+(logbook(s)||'none')+'\n\nThe ring wraps from 5 to 0. Each jar takes one stroke under the laws of its port. Choose its usual stroke or use its tooth. The boat can always go home.'+
    (!c.done('song:land')?' '+(c.f.bearing?'Find the red mouth at 4.':'Listen at the comb at 2.'):'')
}
