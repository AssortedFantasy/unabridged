// The Cutting, east of the Meridian. See history/layers.mjs for the strata.
// Deeds: history:book, dated, minute, boy, warrants, tide, gate, hound,
// treaty, both, calf, five, report, charter, guests, map, last.
// history:passage opens the hospital service clock ↔ hs0S. The report
// sets f.postDue to the next morning at eight on the ordinary clock.
// Civic exports: hsBook, hsClay/hsShard, hsCaptain, hsCollar, hsFlute,
// hsStone, hsTrowel, hsStamp, hsMap, hsMinute.
// The interpreters’ names travel from sky to water. Tracing them sets
// f.paint, so the bank recorded in f.phrase supplies that right in town.
// Cabinet of Use at hsSleeve opens after dating the first layer.
// f.wall stores 2*layer + 0 working / 1 echo. history:hands, :echoes,
// :keeper grant the cabinet's legacies. Mounts stay with a street.
import { cabinet, cabinetPlace } from './history/seams.mjs'
import { cupboardInit,cupboardItems,cabinetDoor,cabinetScene,playCabinet } from './history/cabinet.mjs'
import { layers, room, title, banks, bit, cut, town } from './history/layers.mjs'
import { dig, digScene, surface, external } from './history/dig.mjs'
import { post, postScene } from './history/post.mjs'
import { water, waterScene } from './history/water.mjs'
import { gann, gannScene } from './history/gann.mjs'
import { sky, skyScene } from './history/sky.mjs'
import { herd, herdScene } from './history/herd.mjs'
import { townActions, townScene, place, mapTravel } from './history/town.mjs'
import { tests } from './history/tests.mjs'

const data={
  hsBook:['Twenty Windows','The complete section drawings of the Cutting. Take ink to the Lettered Coast to print them.'],
  hsShard:['Royal potsherd','An eyelash of the hard Queen. Her consent to reopen the salt baths, impressed in clay. Bring it to Ot in the Unbuilt Town.'],
  hsClay:['Soft royal clay','Part of a smile. Use as a mouthpiece for the two-voiced flute in the reed pool.'],
  hsCaptain:['Tin negotiator','The officer wears a fur mask and carries the smell of the lost treaty. Show at the sniffing gate.'],
  hsCollar:['Collar of rank','A strip of linen painted with three marks of office. Conveys free passage through the winter park for a carriage of sleepers.'],
  hsFlute:['Flute of the river','It plays the song of the lost. Sound in the earliest grass to move the herd.'],
  hsStone:['Birth stone','Warm as a calf. Its three notches are the first written directions home. Bring to the households in the Unbuilt Town.'],
  hsTrowel:['Black trowel','This trowel has dug through the bottom of the world. Opens a direct stair between the town and any living layer.'],
  hsMap:['Vertical map','Five streets on one folded sheet. Return to the Cutting from Orr Ferry, the Lantern Sea, Saint Orra’s Keep, the Lettered Coast or the Sorrel Sea.'],
  hsStamp:['Little bone stamp','Send yourself to the Cutting from any of the ten survey stations, as often as you like.'],
  hsMinute:['The lost minute','A city packed into the space between two strokes of a clock. You can step into the town at the Meridian.']
}
const items=Object.fromEntries(Object.entries(data).map(([k,[name,desc]])=>[k,{name,desc}]))
for(const [key,tags,slot,traits] of [
  ['hsBook','book paper art','tool',{lore:2,focus:2}],
  ['hsShard','clay ceramic royal','charm',{guard:1,speech:1}],
  ['hsClay','clay royal','charm',{heart:1,spirit:1}],
  ['hsCaptain','tin metal toy','charm',{guile:1,luck:2}],
  ['hsCollar','cloth linen dog','charm',{heart:1,wild:1,speech:2}],
  ['hsFlute','instrument reed','offhand',{spirit:2,heart:1}],
  ['hsStone','stone rock','tool',{wild:2,sight:1}],
  ['hsTrowel','tool steel metal','hand',{dig:4,craft:1}],
  ['hsMap','paper map','tool',{speed:2,focus:1}],
  ['hsMinute','relic','charm',{speed:2,luck:2,spirit:2}]
])Object.assign(items[key],{tags,slot,traits})
const places={[cut]:surface,[town]:place,[cabinet]:cabinetPlace}, locations={}
for(const [d,l] of layers.entries()) for(const [q,[name,desc]] of l.rooms.entries()) {
  const k=room(d,q)
  places[k]={name,desc,links:[]}
  locations[k]=[d,q]
}
const scenes=[postScene,waterScene,gannScene,skyScene,herdScene]
const play=[post,water,gann,sky,herd]
function actions(c,add){
  const f=c.f
  if(c.at===cabinet)return playCabinet(c,add)
  cabinetDoor(c,add)
  if(c.at===cut)return dig(c,add)
  if(!locations[c.at]&&c.at!==town){
    if(!f.hired)return
    external(c,add)
    mapTravel(c,add)
    if(c.at==='clock'&&c.has('hsMinute'))add('minute','Enter the lost minute',{hours:0},()=>{
      c.move(town); c.log('The minute opens along its fold. Every street is exactly where you left it.')
    })
    return
  }
  const act=(id,label,hint,run,hours=1,group='The Cutting',disabled='',cost={})=>
    add(id,label,{hint,hours,group,disabled,cost},run)
  if(c.at===town) {
    townActions(c,act)
    if(c.has('hsTrowel')&&f.street===-1&&!f.locals)for(let i=0;i<5;i++)act('down'+i,'Down to '+layers[i].name,'Open a stair to the north side of this layer.',()=>{
      f.index=i;c.move(room(i,0));c.log('A tap of the black blade and there is daylight under the paving stones.')
    },0,'Black trowel')
    return
  }
  const [d,q]=locations[c.at]
  act('out','Up to the Cutting','Return to Tan. All work below is preserved.',()=>{
    f.index=d;c.move(cut);c.log('Your fingers slip free of the trench wall. For a little while the ground seems soft enough to breathe.')
  },0,'Travel')
  if(c.has('hsTrowel'))act('up','Up to the town','Use the black trowel.',()=>{
    c.move(town);c.log('One tap on the stair and all its future rises up around you.')
  },0,'Travel')
  for(let i=0;i<4;i++)if(q!==i)act('walk'+i,banks[i]+' · '+title(d,i),'Walk across this layer.',()=>{
    c.move(room(d,i));c.log('You follow the line of the trench to '+title(d,i)+'.')
  },1,'Cross town')
  play[d](c,q,act)
}

export default {
  id:'history',title:'The Cutting',guide:{at:'clock',text:'Date a buried city, walk five layers of its past and build a town from the things you save.'},
  places,items:{...items,...cupboardItems},actions,tests,
  init:()=>({
    ...cupboardInit(),
    index:0,depth:[0,0,0,0],samples:[0,0,0,0,0],open:0,order:'',tool:'trowel',
    roots:[-1,-1,-1,-1],works:[0,0,0,0,0],street:-1,rubbing:[],path:[],
    post:[-1,-1,-1,-1],cargo:0,flow:[0,0,12,0],pass:'',gann:0,phrase:[-1,-1,-1],
  }),
  scene(c) {
    if(c.at===cabinet)return cabinetScene(c)
    if(c.at===cut)return digScene(c)
    if(c.at===town)return townScene(c)
    if(locations[c.at]) {
      const [d,q]=locations[c.at]
      return layers[d].name+' · '+layers[d].age+' · '+banks[q]+'.\n'+scenes[d](c,q)
    }
  },
  journal(c) {
    const f=c.f
    if(!f.hired)return
    const twins=f.name&&!f.paint?'Trace the interpreters’ names on the Low Harbour steps in the city in a pot.':''
    const mail=f.report&&!f.letter?'Tan’s post at the Meridian · '+(c.hour<f.postDue?'due in '+(f.postDue-c.hour)+'h.':'ready.'):''
    if(f.last)return [mail,twins].filter(Boolean).join(' ')
    const waiting=layers.filter((_,i)=>i<f.open&&!(f.finished&bit(i))).map(l=>l.name)
    const text=['The Cutting at the Meridian · '+f.open+'/5 layers dated.']
    if(f.open<5)text.push('Record three sections of '+layers[f.open].soil.toLowerCase()+' and interpret them.')
    if(waiting.length)text.push('Living layers still in crisis · '+waiting.join(', ')+'.')
    if(twins)text.push(twins)
    if(mail)text.push(mail)
    if(f.works.some(Boolean)&&!f.charter)text.push('On the stair raise four streets, attract three households and sign a town charter.')
    if(f.finished===31)text.push(!f.report?'Give Tan the account of the Reversal.':f.settled!==31?'Bring all five households to the unbuilt town.':f.charter?'Open the last parcel in the square.':'')
    return text.join(' ')
  },
}
