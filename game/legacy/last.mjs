// The last assembly revisits all six deeds. A permanent gift can still be
// made after the wanderer has left the basin and the cart has gone home.
import {name,wards} from './basin.mjs'
const home=[
  ['Smoke leaves a black line on a white wall.','A little boy carries a cup of hot broth along the path to the fans.','A string of eels is turning on a hook at the end of a wagon.'],
  ['The first orchard is fenced round against the blight and everybody else.','Children are dropping apples into the furrows behind a plough.','There is an apple tree in a tub strapped to the roof. It has one green apple.'],
  ['The guild has just elected a master of sixty-one.','A worn sail comes in for repairs, dated the first year of the new guild.','Half a bolt of broadcloth has gone missing somewhere on the road.'],
  ['Footlights on the paving stones where the graves used to be.','You recognise the dead man on stage. He used to help you with the shopping.','A red curtain blows out across the path like a flag.'],
  ['The old survey marks have been painted white and the little cottages moved.','A girl runs under the cottages, playing scales on the iron gates with a stick.','The travelling crane lifts the lid off a well for the price of a drink.'],
  ['Above the blackboard is a long list of prizes for people born in the district.','The head is looking for another dictionary to sit on.','A procession of children writes the names of towns in the dust.']
]
const modes=['own','share','away']
const closings={
  hearth:'The house gets a number. It is easy to find. All the other numbers in the street go up one side and come down the other, but the foot of the house is number one at either end. The children are always bringing the post round.',
  errand:'The whole house rolls past the gatehouse at a good walking pace. A hundred new legs have grown beneath it in the night. Some of them wear boots and some of them are just sharpened sticks. At the first crossroads it waits for directions.',
  cabinet:'Every cupboard door is open. On the wall a small boy has begun writing corrections to the official account, in chalk. The old keeper of the key comes by and gives him a longer piece.'
}
const benefits={
  hearth:'Keep a kitchen for travellers. A daily visit restores health and supplies one product from the ward you choose.',
  errand:'Put the house on the road. Ride from the kitchen to the Cantons, Hartwood, Orr Ferry or Malt End.',
  cabinet:'Exhibit the house. Reset one travelling key inlay into a different skill once a day.'
}
const stock=['coreCure','coreHare','coreCanvas','corePaper','coreCrook','coreMap']
const skills=['sight','speech','heart','craft']
function lifeText(f){
  const names=f.book.map(r=>r.head).concat(f.head)
  const parent=f.book.filter(r=>r.visits>=2)
  const close=f.book.filter(r=>r.trust[r.choice]>=6)
  const old=f.book.find(r=>r.stone)
  const gone=f.book.flatMap(r=>r.invited?[r.invited.who]:[])
  return names.join(' → ')+'.\n\n'+
    (f.saved===6?'The good cloth has been laid out without one water stain.':f.saved?'Some of the dishes have been down in the water. Each has been repaired with a little staple of gold.':'All the old dishes went down in the flood. The set on the table is new.')+
    (close.length>=3?' The travelling key no longer turns in its own lock. There is too much new work on it.':' The key hangs from the old piece of string.')+
    (parent.length>=2?' Somebody remembered to warm the chairs for the old.':' A rocking chair swings in the draught.')+
    (old?' Over the fire are the words “'+old.stone+'”':'')+
    (gone.length?' There are places set for '+gone.join(', ')+', in case the door to the other year is open.':'')
}
export function assembly(c){
  const f=c.f
  if(f.last)return f.last.name+' · '+name(f.last.i)+'\n\n'+closings[f.last.mode]+'\n\n'+benefits[f.last.mode]+'\n\n'+lifeText(f)
  if(f.site!=null)return 'The people of '+name(f.site)+' take the '+wards[f.site][1]+' sign down off the wall and hand it to you. There is space on the other side for one last name.\n\nChoose a permanent use for the house. You can still visit the works and read the family book.'
  return lifeText(f)+'\n\n'+home.map((a,i)=>name(i)+' · '+a[modes.indexOf(f.map[i])]).join('\n')+'\n\n'+f.head+' brings out the first keeper’s spoon. “Well. Where shall we put the house?”'
}
function service(c,add){
  const f=c.f,{i,mode}=f.last
  if(mode==='errand'){
    for(const n of ['vine','quay','woods',...(c.state.flags.village?['villageEnd']:[])])add('ride'+n,'Walk the house to '+c.place(n).name,{hint:'Ride out in one hour. Return through the Yearwood.'},()=>{
      c.move(n);c.log('The house comes to a stop. You swing down from the kitchen step.')
    })
    return
  }
  if(mode==='hearth'){
    add('breakfast','Sit down to breakfast',{hint:'Recover all health and pick up '+c.item(stock[i]).name+'. Once a day.',disabled:f.last.day===c.day?'Already had breakfast today':''},()=>{
      c.heal(c.maxHp);f.last.day=c.day;c.give(stock[i])
      c.log('A hard boiled egg, two slices of toast and a parcel for the road. The child who brings it to you knows your name.')
    })
    return
  }
  const source=f.last.from
  if(!source){
    for(const k of skills)if(f.inlay[k])add('slide'+k,'Move one point of '+k,{hours:0,disabled:f.last.day===c.day?'The case is locked for today':''},()=>{
      f.last.from=k;c.log('You take the key down from the wall. The metal is soft with handling.')
    })
    if(!skills.some(k=>f.inlay[k]))add('primeKey','Take the curator’s stamp',{hint:'The bare key gains +1 sight.'},()=>{
      f.inlay.sight=1;c.log('A new eye in the bow of the key. You can see farther with it shut.')
    })
    return
  }
  add('cancelSlide','Put it back unchanged',{hours:0},()=>{f.last.from='';c.log('You return the key to its case.')})
  for(const k of skills)if(k!==source&&(f.inlay[k]||0)<4)add('insert'+k,source+' → '+k,{hint:'Transfer one point. Once per day.'},()=>{
    f.inlay[source]--;f.inlay[k]=(f.inlay[k]||0)+1;f.last.day=c.day;f.last.from=''
    c.log('One narrow line of new metal running along the length of the key.')
  })
}
export function finalActions(c,add){
  const f=c.f
  if(f.last)return service(c,add)
  if(f.site==null){
    home.forEach((_,i)=>add('seat'+i,'Choose '+name(i),{hours:0,hint:'A kitchen here supplies '+c.item(stock[i]).name+'.'},()=>{
      f.site=i;c.log('The spoon turns on the table and points towards '+name(i)+'.')
    }))
    return
  }
  add('again','Choose another ward',{hours:0},()=>{f.site=null;c.log('You take up the spoon again.')})
  for(const [mode,title] of [['hearth','Open the kitchen'],['errand','Send the house walking'],['cabinet','Found a museum']])add(mode,title,{
    hint:benefits[mode]+' Final.',input:{label:'Name the house',initial:'The House at '+name(f.site),limit:40}
  },s=>{
    f.last={mode,i:f.site,name:s||'The House at '+name(f.site),day:0,from:''}
    c.mark(mode,title+' at '+name(f.site))
    c.log(closings[mode]+'\n\n'+f.head+' scratches “'+f.last.name+'” into the table. On the underside, where the new children will find it.')
  })
}
