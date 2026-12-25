import {weather} from '../weather/climate.mjs'
import {materials,choices} from './stock.mjs'
import {place,angle,arc,mod} from './flight.mjs'
import {v,sky,go} from './routes.mjs'

const jobs={
  hood:['Sew a cook’s hood','fiber wool felt fur cotton silk cloth',['cloth'],'voidHood','Cloth, fur, wool or fibre. Keeps off sparks at Cinder.','Two mitts tied together make a respectable hood. The little tails of string go down the back of your neck.'],
  lens:['Grind a clear horizon','glass gem crystal quartz',['gem','voidGlass'],'voidLens','Glass or crystal. Helps spot a speck of green sailing against the sun.','You turn the blank until the light from one star comes clean through every other. Tot catches sight of her own face in it. “I had teeth when that light set out.”'],
  spoke:['Make a star ratchet','metal bronze copper brass iron',['ore','iron'],'voidRatchet','Ore or metal. In the hand, it turns almost any wheel true.','You give it twelve teeth. It gives itself a thirteenth, much smaller than the others, right where you want the handle.'],
  wick:['Twist a home wick','wax oil resin fat',['oil'],'voidWick','Oil, wax or resin. Spend aboard to send a signal.','Tot holds the end over a candle. A little ring of smoke hangs in the air for exactly as long as it takes you to draw breath.']
}
const drift=t=>mod(t%120*3+75,360)
const gap=c=>Math.abs(arc(drift(c.hour)-angle(c.f.orbit,c.hour)))
const reach=c=>Math.min(90,20+5*c.rank('lore')+10*c.trait('sight')+(c.done('sail:charted')?10:0))
function next(c){
  for(let i=0;i<=240;i++){
    if(Math.abs(arc(drift(c.hour+i)-angle(c.f.orbit,c.hour+i)))<=reach(c))return i
  }
}
function ward(c){
  const w=weather(c,'sky')
  const force=Math.min(6,w.wind+(w.storm?1:0)+Math.min(2,c.trait('sail'))+(c.f.letterHome?1:0))
  return {w,force}
}
const route=c=>c.f.orbit==='Arch'?'Cinder to the left, Loom to the right.':'The scullery door lies very far behind you.'
export const kit={
  voidHood:{name:'Cook’s hood',desc:'A loose helmet made of oven mitts. Keep your head in the white wind at Cinder.',tags:'cloth garment',slot:'head',traits:{fire:2,warmth:1},value:5},
  voidLens:{name:'Clear horizon',desc:'Fits over one eye. Widens the range of the home wick and sharpens fine work.',tags:'tool glass',slot:'offhand',traits:{sight:2,lore:1},value:16},
  voidRatchet:{name:'Star ratchet',desc:'For adjusting the wheels of orbits. Works on more modest wheels too.',tags:'metal tool',slot:'tool',traits:{craft:1,focus:1},value:8},
  voidWick:{name:'Home wick',desc:'A signal visible from any of the smaller moons of March. Spend aboard when searching for the spit boy.',tags:'wax fuel',value:3},
  voidAunt:{name:'Aunt Jean’s sea boots',desc:'Made expressly for walking on the wrong side of a wet roof.',tags:'leather garment',slot:'feet',traits:{sail:2,rain:2,speed:1},value:22}
}
function workshop(c,add){
  const f=c.f
  add('kitchen','Down to the scullery',{hours:0},()=>{c.move('voidArch');c.log('You ease the little door shut behind you. The rafters stop trembling.')})
  if(!f.spit)add('boy','Read the missing person notice',{hours:0},()=>{
    f.spit=true
    c.log('ANTED. Spit boy. Twelve years old. One lazy eye, green coat, answers to Scat. No wages owing.\n\nThe W has been scored out. Underneath in Tot’s hand. “I know you can come back whenever you want. If you don’t want to, send me my good boots.”\n\nScat borrowed the little turnspit from the kitchen, put up a sail and took off into March. He passes every island once in five days by the sun’s clock. Try sending up a home wick from the Small Mercy within signal range.')
  })
  if(f.letterHome&&!f.settledScat)add('post','Give Tot the battery list',{},()=>{
    f.settledScat=true
    c.log('Tot reads it twice, then turns it over. “Not enough flour,” she says. She pulls a reasonable number out of the air and puts it down. “Are you going up again?”\n\nShe puts the flour in a bag, pausing every now and then to rub the corner of her eye on her sleeve. She doesn’t put a letter in. “I wouldn’t want him to think he needed to answer.”')
    c.give('bread',4);c.give('voidAunt')
    c.log('“Take Jean’s good boots. They don’t fit me any more.”')
    c.mark('scat','Brought word home from the turnspit')
  })
  if(!f.recipe){
    for(const [id,[label,,,item,hint]] of Object.entries(jobs))add('make'+id,label,{hours:0,hint,group:'Bench'},()=>{
      f.recipe=id;c.log('You clear a space between the pigeon holes. '+c.item(item).desc)
    })
  }else{
    const [label,tags,base,item,hint,detail]=jobs[f.recipe]
    choices(c,add,{id:'use',label,options:materials(c,tags,base),group:'Bench',hint,hours:Math.max(1,4-c.rank('craft')),effect:(k)=>{
      c.give(item);f.recipe='';c.xp('craft')
      c.log(detail)
    }})
    add('cancel','Clear the bench',{group:'Bench',hours:0},()=>{f.recipe='';c.log('You sweep the shavings down the hole above the stove.')})
  }
  const {w,force}=ward(c)
  if(force>f.gust)add('gust','Reel in a '+force+'-knot wind',{group:'Weather vane',hint:'Use once aboard to shorten a powered transfer. Strength depends on sky weather and sailing gear.'},()=>{
    f.gust=force
    c.log('A '+w.direction+' wind passes into your pocket through a brass thimble. Confinement does not agree with it. You can feel it turning in circles.')
  })
}
function signal(c,add){
  const f=c.f
  if(!f.spit||f.letterHome||!c.has('voidWick'))return
  const wait=next(c)
  if(wait)add('match','Wait '+wait+'h for Scat’s sail',{group:'Turnspit',hours:wait,hint:'Range '+reach(c)+'°. Improve with Lore and Sight.'},()=>{
    c.log('A night of counting. Just as you are about to cross off the next stroke, something green comes over the edge of the sun.')
  })
  else if(wait===0)add('callBoy','Light the home wick',{group:'Turnspit',cost:{voidWick:1}},()=>{
    f.letterHome=true;c.xp('lore',2)
    c.log('It comes in stern first. The spit has a wheel at one end and a cradle at the other, half full of tins. Instead of a boy a woman of about fifty in a green coat calls across.\n\n“Da died before the thaw. I’m Jean. I suppose she wants the boots.”\n\nTot’s turnspit has become a travelling kitchen for the men and women of the outer batteries. Jean tosses over a list of provisions and one last line written in a childish hand. “I am keeping up with my reading.”\n\nYou can take the list home to the loft. Jean shows you a better hitch for catching winds.')
  })
  else add('noSignal','Study the turnspit’s orbit',{hours:0},()=>c.log('The sail stays outside your range from here. Try the Arch or Cinder.'))
}
export default {
  places:{voidLoft:place('Above Tot’s range','A long, hot space with a ridge pole just high enough to sit under. Old pans and family portraits hang cheek by jowl. A little metal crank on the chimney turns the weather vane.')},
  init:()=>({gust:0}),
  items:kit,
  scene(c){
    if(c.at==='voidLoft'){
      const {w,force}=ward(c)
      return 'Above the stair · '+w.kind+', '+w.wind+' wind '+w.direction+'. Catch '+force+' knots · pocket '+c.f.gust+'/6. Sail gear helps. A calm vane will turn again when the weather changes.'
    }
    if(c.at==='voidShip'&&c.f.spit&&!c.f.letterHome)return c.has('voidWick')?route(c)+' Signal range '+reach(c)+'° · green sail '+Math.round(gap(c))+'° away.':'Twist a home wick in the loft above Tot’s range to find Scat.'
  },
  actions(c,add){
    if(c.at==='voidArch'&&c.f.lease)add('loft','Climb the ladder above the range',{hours:0,hint:'Make tools and catch the current wind.'},()=>{c.move('voidLoft');c.log('A puff of flour. You climb into a room full of warm knees and the smell of dinner.')})
    if(c.at==='voidLoft')workshop(c,add)
    if(c.at==='voidShip')signal(c,add)
  },
  tests:[
    {name:'word from the batteries',steps:[v('go:green go:market buy:oil buy:ore buy:cloth go:green go:woods go:fell go:sky go:voidArch cook loft boy makewick useoil makespoke useore wear:voidRatchet makehood usecloth wear:voidHood kitchen cross board'),c=>next(c)?'void:match':'void:land',c=>c.at==='voidShip'?'void:callBoy':'void:board',c=>c.f.letterHome?'void:land':'void:callBoy',c=>c.at==='voidShip'?'void:land':'void:almanac',v('back loft post wear:voidAunt gust kitchen cross board plotCinder gustFly land fuse')],check:c=>c.done('void:scat')&&c.f.gust===0&&c.trait('fire')>=2}
  ]
}
