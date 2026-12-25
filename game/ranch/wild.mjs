// Stock margins. Each observation spends daylight, not the animal.
// Letter sequences are behavioural beats (scent, sight, sound, cover).
import {weather} from '../weather/climate.mjs'
import {go,room,breeds,stock,fields,rank} from './base.mjs'
import {cap} from './graze.mjs'
export const margin={}
function record(place,rows){
  margin[place]=rows.trim().split('\n').map((line,j)=>{
    const [name,pattern,goods,sign,note]=line.trim().split('|')
    return {id:place+j,place,j,name,pattern,goods:'ranch'+goods,sign,note}
  })
}
record('green',`
White sparrow|veh|Goose|A trail of husks from the oats bin to the horse trough.|White only underneath. It dries its wings in the steam rising from the horses.
Bandicoot mouse|nsen|Hair|The long ends of all the horse tails have been bitten off.|One litter to each braid. The smith moves them in a handkerchief when the horses go.
Garden fox|nhsvn|Pelt|Straw pressed flat against the wind. No shell left in the hens’ nest.|She carries a whole egg in her cheek, two if she keeps her mouth open. The bald patch over her eye is from checking her clearance under the wall.
`)
record('pass',`
Field lark|vev|Goose|A little song like a stone hopping down the slope.|It sings on one breath till it reaches the bottom, then labours back up a foot at a time in silence.
Crookhorn|shvn|Horn|Two lines scored in chalk where the gate turns.|When the boys are off duty it comes down and rubs its horns on the cattle gate. Half a turn and it’s in.
Copper marmot|ehsvh|Kemp|Pea-sized pellets of tin ore laid on the threshold of a crack.|Its grandparents occupied the old smithy. There are enough yellow shavings under the bedding to go round a kettle.
`)
record('woods',`
Graft bird|eeh|Goose|A flowering twig of cherry in a beech fork.|It brings its food tree with it when it moves. A hundred years of crooked orchards lie behind.
Moss badger|snve|Pelt|Clumps of moss turned up on edge like the pages of a book.|It has made a little winter house. A second set of scraping sounds comes from the other side of the path where the larder is.
Tawny hart|svhns|Horn|A track set far too closely after another one.|In front of it goes a little barefoot girl. It waits for her to put her feet down before setting its own over the marks.
`)
record('fen',`
Rush rat|snh|Pelt|Wet reeds caught three feet up inside a chimney.|The chimney is a useful way into the house for a creature that can run straight up through a fire.
Great snipe|henv|Goose|Little holes in a row where the water came up to last night.|It goes the length of the cut, testing each after a new tide. Out of the last one comes a ring bright enough to signal with.
Flood moose|nvsen|Horn|A perfect fan of dead water lilies.|When it comes up from feeding, the water runs out of its ears in little threads, then a fish jumps out.
`)
record('mine',`
Tram bunting|hev|Goose|A strip of paper is being let down from the lamp hook.|The pages of lost time books make good nests. This one shows a record of twelve men turning up on a Sunday.
Blue bat|eenh|Dung|White bars high up on a blue wall.|The thirsty colony hangs by its teeth on a narrow seam of water.
Anvil mole|eshen|Pelt|A sound of blows answering the shots in the lower workings.|A wide flat head with a brass tip. In repose it hums like a struck bell.
`)
record('coast',`
Wine gull|vhe|Egg|Half of a napkin folded over a cold chip.|The beach bird tries three nests before remembering which one owns the egg. The others take a dim view.
Limpet dog|shev|Bone|Round white marks down a black stack.|It raises one paw as the water goes out. A dozen limpets have attached themselves in the night.
Shore leopard|hsenh|Pelt|A seal’s back pitted with the marks of little teeth.|The young have been taking rides on the big bulls. The mothers with their long whiskers float in a ring around the reef.
`)
record('quay',`
Mud martin|vnv|Goose|A lump of mud on a crossing rope swings against the wind.|Two litters have already hatched between the banks. Which parish is the question.
Boat beaver|snhe|Hair|Pegs bitten off flush at the water line.|It floats on a skiff made out of the important bits of three larger boats.
Dipper cat|vhsne|Pelt|Five long scratches in the paint of the new stair.|One paw fishes, the other holds its tail out of the water. A parish grayling gets away with most of an ear.
`)
record('vine',`
Grackle|evh|Goose|Black stains on the dust of the press house.|It leans its head back to sing and falls off the twig. In the other rows half the flock lie asleep under the vines.
Quarter fox|ssne|Pelt|One quarter of a chicken at each corner of the yard.|It likes everything in its proper place. Two of its cubs are sorting bits of straw by length.
Stilt hind|hsven|Kemp|The leaves on the bower have been stripped from above.|On a ladder of its own making the animal walks quietly through the tops of the vines.
`)
record('fell',`
Brindle curlew|hvh|Goose|A broken whistle above a wagon rut.|She has three young to get across the road before the hill on the other side walks away.
Weather hare|svhe|Kemp|Scraps of white hair in a drift of brown.|Half red, half white, it turns the appropriate cheek towards you as the weather changes.
Heath boar|nsevs|Horn|Whole squares of heather rolled back and left to dry.|The oldest of the boars has a ring in his nose. Perhaps he belongs to someone. No one round here wants him back.
`)
record('high',`
Blue pipit|hve|Goose|Blue pinpricks in the fall of snow.|It steps down into a footprint to sleep. At dawn the little holes sing all the way up the gully.
Cloud goat|esvn|Kemp|A fine powder of horn below the hanging rocks.|It has been sharpening its horns with a little stone it carries under its tongue.
Vane eagle|evhsv|Goose|A fine line drawn backwards across the snow.|It has come in low to study your trail. The fine line was left by its longest feather.
`)
record('frost',`
Candle owl|ehv|Goose|Black ash round the hole in a dead larch.|Four very small flames open their eyes in the trunk.
Slow yak|hssv|Kemp|A wall of snow, upright, facing the wind.|The wall opens a small gate. From it emerges a calf with both horns still pointing down.
Winter wolf|nhesv|Pelt|Small bare footprints inside great ones.|The children of the keepers walk the paths in empty wolf tracks. The wolves keep a sharp eye out for stragglers.
`)
record('sun',`
Glass hen|hve|Egg|A line of perfectly round shadows on an empty stone.|The eggs are perfectly clear in strong light. She covers them with sand at sundown.
Sand ass|svne|Hair|A line of dung on the crest of a dune.|The animal has lain down on the other side in a depression full of cold air. Every so often it raises an ear above the sand.
Pale lion|shnes|Pelt|A deep and regular rise and fall in a sheet of dry grass.|There are two of them. They sleep facing out, tails caught in a hard knot.
`)
record('steppe',`
Spur partridge|hnh|Goose|Beaten grass in a spur shape, open at the heel.|Two birds, full brothers down to the last red feather, are pacing out a very small duel.
Fine ankle|nsvh|Horn|Paired little commas across the plain.|The herd avoids passing between two shadows without putting a scout through first.
River mare|snevs|Hair|A set of hoof marks on floating weed.|She walks on it as if it were the grass. On the far bank a boy with a length of rope decides against the attempt.
`)
record('jade',`
Mango dove|vhv|Goose|A fruit stone inside a second fruit.|She carries a stone just the right weight for dropping on soft fruit. Every spring she chooses a new one.
Sail hog|snvh|Horn|A pink flap showing just above the water.|A whole sounder beats to windward on their ears. Mothers have a soft patch above the tail to take a rider.
Reading monkey|eenhs|Hair|A little pile of folded leaves under a low branch.|He licks a finger before turning each one and stops to explain the pictures to his children.
`)
record('under',`
Lamp shrimp|heh|Kid|A little shaft of light moving slowly inland.|Each string of tiny lights is a shrimp carrying the eggs of her sister.
Tunneller|ensv|Bone|Mud slumped in a fine arch over a ditch.|The white back comes up through the silt. Little windows in the armour open for air.
Footfall bear|ehevs|Pelt|Parallel marks in the dust, like two rungs missing from a ladder.|The bear has stopped to listen. You stop too. It takes a good long while for the two of you to work it out.
`)
const species=Object.values(margin).flat()
const habit={
  s:['sniffs the air','circle','Circle downwind','nose'],
  v:['raises its head','freeze','Freeze in place','eyes'],
  e:['turns an ear','pause','Move between calls','ears'],
  h:['ducks into cover','low','Go under cover','cover'],
  n:['lowers its head','walk','Walk straight in','feeding']
}
const home={green:'grey',quay:'snow',woods:'layer',mine:'ox',fen:'peat',coast:'runner',pass:'hill',high:'fork',fell:'peatface',frost:'snowhorn',vine:'apple',jade:'reed',steppe:'sun',sun:'dune',under:'lace'}
const seen=(f,x)=>Boolean(f.drawn[x.id])
const complete=(f,place)=>margin[place].every(x=>seen(f,x))
const current=(f,at)=>margin[at][f.trail.j]
function beat(c,x,b,key){
  const w=weather(c)
  const now=x.pattern[b.step],right=habit[now][1]===key
  const gain=right?key==='freeze'?1:2:key==='walk'?2:key==='freeze'?0:1
  const loss=right?0:key==='walk'?3:key==='freeze'?1:2
  const cross=now==='s'&&w.wind>=3&&key!=='circle'
  const hidden=w.fog&&now==='v'||w.wet&&now==='e'
  return {gain,noise:Math.max(0,loss+Number(cross)-Number(hidden)),right}
}
export function signsScene(c){
  const f=c.f,b=f.trail
  if(f.tab==='signs')return 'Field notes · '+Object.keys(f.drawn).length+'/'+species.length+'. '+(margin[c.at]?'Make three drawings here to meet the keeper.':'Take your field book to a listed bank and look under Stock agents.')
  if(f.tab!=='trail'||!b)return
  const x=current(f,c.at)
  if(b.left<=0)return x.name+'. '+x.note
  const w=weather(c),code=x.pattern[b.step]
  return 'It '+habit[code][0]+'. '+b.left+' paces to drawing range · alarm '+b.noise+'/5 · '+(x.pattern.length-b.step)+' moves left. '+w.kind+', wind '+w.wind+' towards '+w.direction+'.\n\n'+x.sign+(rank(c,'lore','sight')>=3?' Next · '+(habit[x.pattern[b.step+1]]?.[0]||'gone')+'.':'')
}
export function signs(c,add){
  const f=c.f,here=margin[c.at],b=f.trail
  if(f.tab==='signs'){
    add('read','Read the margins',{hours:0,hint:'All fifteen watching grounds and a key to the signs.'},()=>{
      c.log('Close the gap before your quarry leaves. Alarm 5 sends it running. A strong wind carries scent. Fog covers movement, rain masks sound. Stealth 2 grants a pace, sight and lore 3 show what comes next.\n\n'+Object.values(habit).map(([a,,label])=>'It '+a+' → '+label).join('\n')+'\n\n'+Object.entries(margin).map(([k,row])=>c.place(k).name+' · '+row.filter(x=>seen(f,x)).length+'/3 · '+row.map(x=>seen(f,x)?x.name:'?').join(', ')).join('\n'))
    })
    if(here)for(const x of here){
      add('stalk'+x.j,(seen(f,x)?x.name:['Close tracks','Broken trail','Distant sign'][x.j])+' · '+x.pattern.length+' moves',{hours:1,hint:x.sign},()=>{
        f.trail={j:x.j,step:0,noise:0,left:Math.max(2,x.pattern.length*2-2-Number(c.trait('stealth')>=2)-Number(c.wears('ranchScope'))-Number(c.done('hunt:cradle')))}
        go(c,'trail',x.sign+' Close to drawing range before the tracks run out. Keep alarm below five.')
      })
    }
    if(here&&complete(f,c.at)&&!f.kept[c.at]){
      const k=home[c.at],y=breeds[k]
      add('adopt','Take a keeper’s orphan',{hint:'Young domestic '+y.name+'. Two well-fed nights before adulthood.',disabled:!room(f)?'Need a spare stall.':''},()=>{
        const a=stock(f,k,{young:2,bag:0});f.kept[c.at]=true
        if(!f.lines.includes(k))f.lines.push(k)
        c.log('The keeper lets you look into the warmth of her coat. “I can manage this lot. See to the little one in the barn.”\n\nYou send '+a.name+' to the '+fields[a.land]+' with a bundle of dry clothes and the old stocking that serves for a teat.')
      })
    }
    if(!here){
      const spots=Object.keys(margin).filter(k=>complete(f,k))
      if(spots.length)add('exhibit','Lend the completed plates',{hint:'Three coin per complete set, once every seven days.',disabled:f.lent+7>c.day?'Return on day '+(f.lent+7)+'.':''},()=>{
        f.lent=c.day;c.give('coin',spots.length*3);c.log('The schoolmaster puts the ones with teeth up highest. For the smaller children he gets a ladder.')
      })
    }
    return
  }
  if(!here||!b)return
  const x=current(f,c.at)
  if(b.left<=0){
    const record=()=>{
      if(!seen(f,x)){
        f.drawn[x.id]=true;c.xp('lore',2);c.give('coin',3)
        if(Object.keys(f.drawn).length===species.length){c.mark('naturalist','Drew forty-five animals of the pasture margins');c.give('ranchAtlas')}
      }
      f.trail=null;f.tab='signs'
    }
    add('sketch','Draw and follow the track',{hint:'Retrieve discarded '+c.item(x.goods).name+' from an old den. Once per day per ground.'},()=>{
      record()
      if(f.pickups[c.at]!==c.day){
        f.pickups[c.at]=c.day;c.give(x.goods)
        c.log('Long after it’s gone you explore the old den. Under a layer of footmarks lies a '+c.item(x.goods).name+'.')
      }else c.log('The drawing nearly fills the page. Behind the creature you make out the dark line of the mountains.')
    })
    add('quiet','Draw from a distance',{hint:'Improve the refuge in one pasture by one soil and three grass.',hours:0},()=>{
      record();const y=breeds[home[c.at]],p=f.fields[y.land]
      p.soil=Math.min(5,p.soil+1);p.grass=Math.min(cap(p,y.land),p.grass+3)
      c.log('You draw the nest in relation to the slope. Back at Cross Sticks, Marn leaves a strip of ground like it uncut in the '+fields[y.land]+'.')
    })
    return
  }
  for(const [code,[,key,label]] of Object.entries(habit)){
    const {gain,noise,right}=beat(c,x,b,key)
    add(key,label,{hours:0,group:'Close the distance',hint:'Gain '+gain+' · +'+noise+' alarm.'+(right?' Matches the sign.':'')},()=>{
      b.step++;b.noise+=noise;b.left-=gain
      if(b.noise>=5||b.step===x.pattern.length&&b.left>0){
        f.trail=null;go(c,'signs','A small sound under your foot and the place is blank. Try again from the beginning of the trail.');return
      }
      if(b.left<=0)c.log(x.name+'. '+x.note)
      else c.log(right?'It leaves you just enough room to move.':'The head goes up. A thin sound comes out.')
    })
  }
}
export function watchMenu(c,add){
  if(!margin[c.at])return
  add('wild','Watch the field edges',{hours:0,hint:margin[c.at].filter(x=>seen(c.f,x)).length+'/3 species drawn here.'},()=>go(c,'signs','You put a piece of bread in your pocket and take the long way round the pasture.'))
}
