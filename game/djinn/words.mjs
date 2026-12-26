// One copy of each adjective. "wear" is the player's skin, other keys are ongoing enchantments.
// Sources are public. A guest can always come out where the lamp was left.
export const laws={
  light:['Light','No time on roads between far survey hubs.','Your hair grazes the ceiling. One of your heels is still firmly planted on yesterday.'],
  deep:['Deep','Draw bread, rope, iron or gems from your sleeve. Water the walking city. Uses breaths.','When you reach into your sleeve you can feel the weeds against your ankles.'],
  swift:['Swift','Day work in Brackenford takes one hour less. +2 speed, +1 craft.','Your hands have put the jug away. You are still pouring.'],
  true:['True','+2 lore, +3 sight and +2 focus.','For a moment every false tooth in the room shines green.'],
  many:['Many','Brackenford day work yields two extra goods, or one when spinning, pressing oil or working metal.','Your second pair of hands have scars from an entirely different life.'],
  hush:['Silent','+3 stealth, +2 guile and +1 guard.','The ends of spoken words break off and flutter about your head.']
}
export const law=k=>laws[k]?.[0]||'plain'
export const hubs='free vine high sun fell under court sky still clock rim jade steppe frost red glass spire ink bone orchard veil brass'.split(' ')
export const stations=[...hubs,'djinnKiln']
const powers={
  swift:{speed:2,craft:1},true:{lore:2,sight:3,focus:2},hush:{stealth:3,guile:2,guard:1}
}
const output={bake:'bread',spin:'cloth',wood:'wood',herb:'herb',salt:'salt',oil:'oil',ore:'ore',fish:'fish',smelt:'iron',forge:'knife'}
const borne=c=>!c.f.entered||!c.wears('djinnLamp')?null:[c.f.seats.wear,c.wears('djinnYoke')&&c.f.seats.second]
const job=a=>a.module==='core'&&Object.hasOwn(output,a.id)
const extra=a=>['smelt','forge','spin','oil'].includes(a.id)?1:2
export function bonuses(c){
  const keys=borne(c)
  if(keys)return {...powers[keys[0]],...powers[keys[1]]}
}
export function modify(c){
  const keys=borne(c)
  if(!keys)return
  const fly=keys.includes('light')&&hubs.includes(c.at)
  return a=>{
    if(fly&&a.id.startsWith('go:')&&hubs.includes(a.id.slice(3))&&a.hours){
      a.hours=0;a.hint+=' Light as lamp smoke.'
    }
    if(!job(a))return
    if(keys.includes('swift')&&a.hours){a.hours--;a.hint+=' Swift hands save an hour.'}
    if(keys.includes('many'))a.hint+=' Many hands add '+extra(a)+' '+c.item(output[a.id]).name.toLowerCase()+'.'
  }
}
export function after(c,a,prev){
  if(!c.f.entered)return
  if(c.f.breath<6&&c.wears('djinnMantle')&&a.id==='go:'+c.at&&hubs.includes(c.at)&&hubs.includes(prev.at))c.f.breath++
  if(borne(c)?.includes('many')&&job(a)){
    c.give(output[a.id],extra(a))
    c.log('A second you hands in a little more work and goes out the back way.')
  }
  if(c.at!==prev.at)c.f.menu=''
}
const sources={
  sun:['swift','Catch the wind in a running bird’s footprint','A ragged scarlet flock parts down the middle. For the first time in your life you see a bird’s footprint touch down in advance of the bird.'],
  vine:['many','Ask for the same grape in all the hill languages','By the seventh wall the bunch is so heavy that it takes a pair of black oxen to draw it. You slip the plural off like a ring.'],
  glass:['true','Find the one tree with no reflection','You go about on hands and knees until you see the little white root putting down into the air. All the other trees were telling the truth about this one.'],
  under:['hush','Sink until the last sound goes out','The boatman shoves you off his plank with his bare heel. Deep down a shoal of drowned bells go by, their mouths wide open. You come up coughing silence.']
}
export function missing(c){
  return Object.entries(sources).filter(([at,[k]])=>!c.f.known.includes(k)).map(([at,[k]])=>law(k)+' at '+c.place(at).name).join(' · ')
}
export function learn(c,k,story){
  c.f.known.push(k);c.log(story+' You can now lend the word '+law(k)+'.')
  c.xp('lore',2)
  if(c.f.known.length===6)c.mark('six','Held all six words of Qes')
}
const targets={second:'the yoke',sail:'the sail',wear:'your skin',tower:'the bell tower',net:'the net',tomb:'the shroud',heart:'the heart',feet:'the feet',tusk:'the tusks'}
export function weave(c,add,target,options,group='Lend a word'){
  const {known,seats}=c.f, old=seats[target]
  for(const [k,advice] of Object.entries(options)){
    if(!known.includes(k)||old===k)continue
    const used=Object.keys(seats).find(t=>seats[t]===k)
    const losses=[used?'Pulls it from '+targets[used]:'',old?'returns '+law(old):''].filter(Boolean).join(', ')
    add('word'+target+k,'Make '+targets[target]+' '+law(k).toLowerCase(),{group,hours:0,hint:advice+(losses?' '+losses+'.':'')},()=>{
      if(used)delete seats[used]
      seats[target]=k
      c.log((used?law(k)+' takes leave of '+targets[used]+'. ':'')+(target==='wear'?laws[k][2]+' '+laws[k][1]:'The word sinks in. '+advice))
      c.f.menu=''
    })
  }
  if(old)add('un'+target,'Release '+law(old),{group,hours:0,hint:'Free the word for other uses.'},()=>{
    delete seats[target];c.log('The word '+law(old)+' leaps onto the tip of your tongue.')
  })
}
export function skin(c,add){
  const f=c.f
  weave(c,add,'wear',Object.fromEntries(Object.entries(laws).map(([k,v])=>[k,v[1]])),'Your skin · equip the lamp to use')
  if(borne(c)?.includes('deep')){
    const multiple=c.wears('djinnMantle')?2:1
    const sleeve=(price,hint='')=>({group:'The deep sleeve',hint:price+(price===1?' breath. ':' breaths. ')+f.breath+' left. '+(hint||'Breathe at the kiln or in Qes.'),disabled:f.breath<price?'Catch your breath first.':''})
    for(const [k,base,price] of [['bread',3,1],['rope',1,1],['iron',1,2],['gem',1,3]]){
      const n=base*multiple
      add('sleeve'+k,'Draw '+n+' '+c.item(k).name.toLowerCase()+' from your sleeve',sleeve(price),()=>{
        f.breath-=price;c.give(k,n);c.log('The current slipping through your fingers smells of the black mud of Qes. You bring up '+c.item(k).name.toLowerCase()+'.')
      })
    }
    if(f.awake&&f.water<12){
      const n=Math.min(4*multiple,12-f.water)
      add('sleevewater','Pour '+n+' water down the wick for '+f.mount,sleeve(1,'City water '+f.water+' → '+(f.water+n)+'/12.'),()=>{
        f.breath--;f.water+=n
        c.log('You tip your cuff over the mouth of the lamp. At the far end of a very small rainbow, '+f.mount+' lifts her trunk to drink. Water '+f.water+'/12.')
      })
    }
  }
}
export function publicLamp(c,add){
  if(!stations.includes(c.at)||!c.f.entered)return
  const f=c.f,home=c.at==='djinnKiln', source=sources[c.at]
  if(source&&!f.known.includes(source[0])){
    const [k,label,story]=source
    const expert={sun:c.trait('speed')||c.rank('wild')>=3,vine:c.rank('heart')>=3||c.done('atlas:finish'),glass:c.tagged('glass').length||c.done('mirror:split'),under:c.rank('lore')>=3||c.trait('sail')}[c.at]
    add('find'+k,label,{hours:expert?1:3,group:'The six words',hint:'Learn '+law(k)+'. '+(expert?'Your experience shortens the search.':laws[k][1])},()=>learn(c,k,story))
  }
  if(!home&&!c.wears('djinnLamp'))return
  const inside=f.menu==='open'
  add('rub',inside?'Close the lamp':'Rub the lamp'+(f.seats.wear?' · '+law(f.seats.wear):''),{hours:0,hint:inside?'Put away the lamp’s controls.':'Enter Qes, call up a word or lend one to yourself.'},()=>{
    f.menu=inside?'':'open';c.log(inside?'You thumb the cap shut.':'Something inside the wick is ringing for a ferry. '+(missing(c)||'All six words answer.'))
  })
  if(!inside&&!home)return
  add('enter','Slip down the wick to Qes',{hours:0,hint:'Come back here or travel with the whole city.'},()=>{
    f.door=c.at;c.move('djinnSquare');c.log('Your feet come apart in the warm air. A hawk flies straight through your chest to land on a roof in Qes.')
  })
  if(inside)skin(c,add)
}
