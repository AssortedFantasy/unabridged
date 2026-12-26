// One empty pony can leave the freight ring. An exposure records the
// location and light at shutter time. No real-time clock or reaction on
// ordinary travel; the player chooses every stop and can retake either.
const lenses={
  S:{speed:2},H:{haul:3},P:{guard:2},B:{speech:2},R:{might:2},F:{sail:2}
}
const views={
  spire:['stairs','the white square between the towers','a porter dragging the moon up a staircase'],
  clock:['hands','a woman holding the minute hand still','the platform clock with no hands'],
  sky:['birds','a nest of sleeping swifts','the shadow of a piano against the moon'],
  high:['tents','a canvas roof bowed by snow','a dark tent stitched to the edge of the sky'],
  red:['steam','a boy selling candles through a cloud','a forge window in a bank of fog'],
  glass:['feet','a barefoot girl on the other side of the sky','two hundred wet footprints leading into a tree'],
  under:['lamps','the crest of a wave under the mountain','a string of lamps trailing below a ship'],
  still:['fruit','a crate of pears on a funeral boat','an orange floating past an empty bowl'],
  court:['chairs','the first king standing in the aisle','a chair waiting for a man who will never arrive'],
  firePump:['smoke','a red leather hose looping across a sill','a smudge of soot where a ladder touched the wall']
}
const subjects={spire:'haul',clock:'speed',sky:'luck',high:'warmth',red:'fire',glass:'sight',under:'sail',still:'spirit',court:'speech',firePump:'guard'}
function qualities({plate:[a,b]}){
  return {[subjects[a.place]]:1,[subjects[b.place]]:1,...(a.day!==b.day?{focus:1}:{})}
}
const printHint=photo=>image(photo)+'. '+Object.keys(qualities(photo)).join(', ')+' +1 each.'
const requests=[
  ['Nim’s other job','Day at Twelve Towers and night at the Meridian. Either order. No more than six hours apart.','spire','clock',6,
    'Nim used to be the porter who took the late shift. “A whole year I was in that square. I never once saw it in the sun.” She puts the picture where the boiler man will see it.', 'foundryLens'],
  ['A wing for the piano','Night at the Blue Stair, then day at the Windward Steps, within three hours.','sky','high',3,
    'The piano hangs from a canvas wing with a tiny figure of the pilot painted into a corner. The hauliers call in to ask whether you think it could actually be done.', 'foundryWing'],
  ['The fruit boat','Day at Stillwater, then night at the Lantern Sea. Exactly two hours apart.','still','under',2,
    'Gell holds the print upside down. “There. Now she’s looking at us.” Among the lamps a face made out of pears smiles a little uncertainly.', 'foundryPear'],
  ['The cross examination','Night at the Last Court, then day in the Glass Marches. At least twelve hours apart.','court','glass',12,
    'A little girl takes the king’s chair and swings her bare feet. Winnie holds up the print in class. “Tell me three good reasons why she shouldn’t have it.”', 'foundryBench'],
  ['Two sides of a window','Night in Kettle Country, then day at the Volunteer pump house, within four hours.','red','firePump',4,
    'Ise hangs the hose across a forge window where the afternoon light can dry it. On the far side of the glass you see Cobb writing something in the soot. His letters run backwards. “HOME AT SIX.”', 'foundryFilm']
]
export const cameraItems={
  foundryFrame:{name:'Fox’s double frame',slot:'offhand',tags:'glass art tool',desc:'Two landscapes in one piece of glass. Inspect and change the print in the brass stable.'},
  foundryRide:{name:'Camera pony',slot:'mount',tags:'mount',desc:'A walking darkroom on the back of a brass pony. Its fittings give travel abilities. Return it to the brass stable.'},
  foundryLens:{name:'Porter’s smoked glass',slot:'head',tags:'glass lens',traits:{sight:2,focus:1},value:12,desc:'A pair of square spectacles on a silver chain.'},
  foundryWing:{name:'Piano wing',slot:'back',tags:'cloth canvas',traits:{rain:2,speed:2},value:16,desc:'Folds up as neatly as a sheet of music.'},
  foundryPear:{name:'Face in the pear',slot:'charm',tags:'art glass',traits:{heart:2,spirit:2},value:19,desc:'Under glass and very nearly alive.'},
  foundryBench:{name:'Travelling throne',slot:'back',tags:'wood furnishing',traits:{speech:2,guard:1},value:15,desc:'A little folding chair with arm rests shaped like feet.'},
  foundryFilm:{name:'Soot negative',slot:'offhand',tags:'glass art',traits:{sight:2,fire:2},value:17,desc:'A sheet of glass carrying the image of a room in black specks.'}
}
export const camera=()=>({rider:-1,plate:[],prints:[],albums:0,gallery:[],frame:null,viewing:false})
export function riding(c){
  const f=c.f
  if(f.rider<0&&!f.frame)return
  const effects=f.frame&&c.wears('foundryFrame')?qualities(f.frame):{}
  if(f.rider>=0&&c.wears('foundryRide'))for(const k of f.team[f.rider].gear){
    for(const [key,v] of Object.entries(lenses[k]))effects[key]=(effects[key]||0)+v
  }
  return effects
}
const caption=s=>views[s.place][s.day?1:2]
const image=f=>f.plate.map(s=>caption(s)+' ('+(s.day?'day':'night')+')').join(' over ')
function matches([a,b],i){
  if(!b)return false
  const [,,first,last,gap]=requests[i],dt=b.hour-a.hour
  if(a.place===last&&b.place===first&&i===0)[a,b]=[b,a]
  return a.place===first&&b.place===last&&a.day===(i%2===0&&i!==4)&&a.day!==b.day&&(i===2?dt===gap:i===3?dt>=gap:dt<=gap)
}
const sponsors=(c,i)=>!c.f.prints.includes(i)&&(i!==4||c.items.fireGovernor)
const target=c=>requests.findIndex((_,i)=>sponsors(c,i)&&matches(c.f.plate,i))
const list=c=>requests.flatMap(([name,hint],i)=>sponsors(c,i)?[name+' · '+hint]:[]).join('\n')
export function roadNote(c){
  const f=c.f
  if(f.rider<0)return ''
  const first=f.plate[0]
  return f.team[f.rider].name+' · '+(first?image(f)+(f.plate.length===1?' · first exposure '+(c.hour-first.hour)+'h ago.':' · return to the brass stable.'):'Find two stops on the camera list. See the jobs at any camera stop, including Twelve Towers.')
}
export function cameraWork(c,add){
  const f=c.f,stable=c.at==='foundryStable',p=f.team[f.pick]
  if(stable&&f.gallery.length){
    add('album',f.viewing?'Close the plate case':'Inspect the plate case',{hours:0,group:'Fox’s studio',hint:f.frame?f.frame.title+' · '+printHint(f.frame):'Frame a print to carry its two subjects. Day and night together give an extra focus.'},()=>{
      f.viewing=!f.viewing;c.log(f.viewing?'The six most recent prints. Fox keeps the glass negatives.':'Fox folds the velvet back over the prints.')
    })
    if(f.viewing)for(const [i,photo] of f.gallery.entries()){
      add('frame'+i,'Frame “'+photo.title+'”',{group:'Fox’s studio',hours:0,cost:c.has('foundryFrame')?{}:{coin:1},hint:printHint(photo)+' Replaces the picture in Fox’s double frame.'},()=>{
        f.frame={title:photo.title,plate:photo.plate.map(s=>({...s}))}
        if(!c.has('foundryFrame'))c.give('foundryFrame')
        c.log('“'+photo.title+'” · '+printHint(photo)+' Equip Fox’s double frame to use it.')
      })
    }
  }
  if(f.rider<0){
    if(stable&&p)add('hitch','Take '+p.name+' on a camera tour',{hours:0,group:'Road work',hint:'Take an empty pony off the ring. Equip Camera pony for fitting bonuses. Photograph two places on one plate. Return here.',disabled:p.load?'Choose an empty pony.':''},()=>{
      f.rider=f.pick;p.out=true;c.give('foundryRide')
      c.log('Fox straps a square tent over the animal’s back and leads it to the door. Four hooves make a steady tripod, he says, if you can persuade one foot to stay in the air.\n\n'+list(c))
    })
    return
  }
  if(!stable&&!Object.hasOwn(views,c.at))return
  const group='Camera pony',t=f.team[f.rider]
  add('book','Read the camera book',{hours:0,group,hint:roadNote(c)},()=>{
    c.log('Day runs from 06 to 17 inclusive by the travel clock. Take the first image, travel, take the second.\n\n'+(list(c)||'All commissions complete.')+'\n\n'+roadNote(c)+'\nStops · '+Object.keys(views).filter(k=>k!=='firePump'||c.items.fireGovernor).map(k=>c.place(k).name).join(', ')+'.')
  })
  if(!stable&&f.plate.length<2){
    const shot={place:c.at,hour:c.hour,day:c.time>=6&&c.time<18}
    add('shoot','Expose '+(shot.day?'day':'night')+' plate · '+views[c.at][0],{hours:0,group,hint:caption(shot)+'. '+(f.plate.length?'Second image.':'First image.'),disabled:f.plate[0]?.place===c.at?'Find a second place.':''},()=>{
      f.plate.push(shot)
      c.log(image(f)+'. '+(f.plate.length===1?'Take the other image at another stop.':target(c)>=0?'A commission! Develop it at the brass stable.':'An original. Keep this pair or try again.'))
    })
  }
  if(f.plate.length)add('wipe','Erase last exposure',{group,hours:0,hint:'Keep earlier work.'},()=>{f.plate.pop();c.log(roadNote(c))})
  if(!stable)return
  if(f.plate.length===2){
    const i=target(c)
    const title=i<0?'Study '+(f.albums+1):requests[i][0]
    add('develop','Develop the glass',{group,input:{label:'Title the print',initial:title,limit:42},hint:(i<0?'Private print.':title+' · 8 coin and '+c.item(requests[i][6]).name+'.')+' '+printHint(f)+(f.gallery.length===6?' Files away “'+f.gallery.at(-1).title+'”.':'')},answer=>{
      c.log('The glass clouds, then clears. You can see '+image(f)+'.')
      if(i>=0){
        f.prints.push(i);c.give('coin',8);c.give(requests[i][6]);c.xp('lore',2);c.log(requests[i][5])
        if(f.prints.length===4)c.mark('camera','Exhibited four double exposures in the Ninth Borough')
      }
      f.gallery.unshift({title:answer||title,plate:f.plate})
      if(f.gallery.length>6)f.gallery.pop()
      f.albums++;f.plate=[]
    })
  }
  add('unhitch','Return '+t.name+' to service',{group,hours:0,hint:'Keep unfinished glass for the next tour.'},()=>{
    if(c.has('foundryRide'))c.take('foundryRide')
    t.out=false;f.rider=-1;c.log('The pony steps into the traces and waits for the next bell.')
  })
}
