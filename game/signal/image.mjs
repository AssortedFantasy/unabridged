import {walks} from './walk.mjs'
// The ninth line belongs to the light itself. Mix three exposures,
// allowing one age of the street to do work in another. Events
// happen inside the photograph. The eight earlier rescues stand.
const rows=[
  ['Yard',['Children','Fire','Lake'],[
    'A class in three rows. A girl in the front holds a slate with the year on it. Behind her a boy is looking out of the picture, straight at you.',
    'A sheet of white flame. You can see every blade of grass by the black line where the fire hasn’t reached it yet.',
    'Clear water in the hollow where the school used to be. Something pink goes back and forth beneath the surface.']],
  ['School',['Bell','Lens','Pear tree'],[
    'A bronze bell in an open arch. The end of the rope is at hand.',
    'The glass in the assembly hall has run together into one big lens.',
    'A pear tree standing on the stairs, roots down in the kitchen. There is a soot mark on the bark just as high as you can reach.']],
  ['Sky',['Airship','Gun','Moon'],[
    'A little red airship with an observation basket slung under its nose.',
    'The barrel of a gun. Inside the barrel a light has just begun to move.',
    'A moon so low that the wind coming over its mountains is cold on your face.']]
]
const layers=p=>p.layers.map((v,i)=>rows[i][1][v]).join(' / ')
const picture=p=>p.layers.join('')
const title={
  tar:'Lampblack',rope:'Bell rope',slate:'Slate',fruit:'Pear',roll:'Register',name:'Boy’s name',plate:'Silvered glass',pilot:'Pilot',angle:'Bearing',safe:'Gun stopped',image:'Portrait',son:'Reply',ride:'Baskets',door:'Reflection'
}
const has=(p,keys)=>keys.every(k=>p[k])
function missing(p,keys){return keys.filter(k=>!p[k]).map(k=>title[k]).join(', ')}
const edges=[
  // Pattern is yard/school/sky. A dash can be any age.
  ['00-','roll','Call the register',[],'“Farrier?” “Yes, miss.” “Will?” “Yes, miss.” They get all the way down to the last name. One empty space in the middle row. Beside the name is a little mark in red ink. At the pictures.'],
  ['0-0','slate','Borrow the slate',[],'The girl gives you the slate and the little damp sponge she uses to clean it. The year comes off on your fingers. “Put it back when you’re done.”'],
  ['-00','rope','Snare the mooring rope',[],'The airship drags the bell once round the arch. When the rope comes down it keeps coming for a long time.'],
  ['-02','name','Listen to the bell under the moon',['roll'],'In the long decay you hear a name. “Ivo.” His seat was the one in the middle. The picture has caught him as a child on his way to see himself as a grown man.'],
  ['12-','tar','Scrape soot from the tree',[],'The soot comes away in a single fine black skin. You fold it over the back of your hand. The heat goes out of the sun.'],
  ['-22','fruit','Reach up for the moon pear',[],'In the weak gravity the pear comes away with the lightest touch. On one side it’s perfectly round. On the other it has the imprint of a small human hand.'],
  ['2-0','pilot','Haul the pilot out of the water',['rope'],'The little basket dips. You put a rope round the pilot before the lake can get a good grip. She spits out a jet of pink water and points to her mouth. She’s lost her voice.'],
  ['-10','angle','Take a sight through the airship',['pilot','slate'],'The pilot writes two numbers on the slate. “That’s where we live,” Tove says. The pilot puts her finger over the first number. Then, very deliberately, she adds one. The shot is going next door.'],
  ['21-','plate','Silver the underside of the glass',['tar'],'The lake takes the heat from the school glass. A fine film of black floats on the surface. When you lift it out, you can see your face in it.'],
  ['01-','image','Photograph the class',['plate'],'For the length of the exposure, everybody is exactly the age they would like to be. The empty place in the middle row fills up with a man with a burnt hand.'],
  ['0-2','son','Pass the photograph to the boy',['image','name'],'“It’s me,” he says. “I’m there when it happens.” He takes the sponge and very carefully rubs a hole through the sky. “I can put something in the way.”'],
  ['-21','safe','Bind the gun to the growing tree',['rope','angle'],'Each year of growth takes the barrel another inch away from the house next door. In summer a little family of birds moves in. The light is still there. You can decide what to do with it.'],
  ['-11','safe','Turn the beam back on itself',['plate'],'You hold the mirror in the focus of the lens. The light runs back up the barrel, curls up like a sleeping dog and lies still. You can decide what to do with it.'],
  ['001','safe','Let Ivo stand in the way',['son'],'He steps forward from the second row. There’s a gap between the fingers of his upraised hand. The light comes through as a single white thread. It has no heat in it now.'],
  ['220','ride','Weave passenger baskets',['pilot','fruit'],'When you plant the pear its roots grow down through the wicker of the observation basket, deep into the lake. By evening the whole tree is hung with baskets.'],
  ['212','door','Walk on the reflected moon',['safe'],'Your foot goes through the face of the moon and comes out through a little round window in the side of the world. You recognise a boat on the water below.']
]
function fits(line,pat){return [...pat].every((v,i)=>v==='-'||v===line[i])}
function note(p){
  if(!p.safe)return 'Stop the shot. One route needs soot from Fire + Pear tree, silver from Lake + Lens, then Lens + Gun.'
  if(p.final)return 'The beam carries '+p.final+'. Keep mixing exposures for any scenes you missed.'
  return 'The shot has stopped. You can leave the light here, put the class in the beam or send the airship. Only one use of the light.'
}
function develop(c,p){
  const sides=[]
  if(c.done('orbit:mouths'))sides.push('Spirit level · borrow a pilot and rope from Ven.')
  if(c.f.ends.ice)sides.push('The ice reflects the sky. The lake can stand in for the moon.')
  if(c.f.ends.film)sides.push('The cinema can print a class portrait without silver.')
  if(c.f.ends.print)sides.push('The old firing order gives a bearing.')
  if(c.f.ends.phone)sides.push('The night exchange can call the roll.')
  return sides.join(' ')
}
export const plateState=()=>({layers:[0,0,0]})
export function negativeScene(c){
  const p=c.f.negative
  if(c.at==='signalNegative'){
    return [layers(p),...p.layers.map((v,i)=>rows[i][2][v]),
      'On the sill · '+(Object.keys(title).filter(k=>p[k]).map(k=>title[k]).join(', ')||'nothing yet')+'.',
      note(p),develop(c,p)].filter(Boolean).join('\n\n')
  }
  if(c.at==='signalTown')return townScene(c)
}
function award(c,id,report){
  const p=c.f.negative
  p[id]=true;c.log(report)
  if(id==='safe'){
    c.mark('stay','Stopped the second shot in flight');c.xp('lore',3)
  }
  if(id==='son'){c.give('signalPear');c.mark('boy','Introduced Ivo to himself')}
  if(id==='ride'){c.give('signalWicker');c.mark('basket','Grew a fleet in the schoolyard')}
  if(id==='door')c.mark('door','Found the moon road to the Orr')
}
function directory(c){
  const p=c.f.negative
  const options=edges.filter(([,k])=>!p[k]).map(([pat,k,label,req])=>{
    const need=missing(p,req)
    return [...pat].map((v,i)=>v==='-'?'':rows[i][1][v]).filter(Boolean).join(' + ')+' · '+label+(need?' · need '+need:'')
  })
  c.log(options.join('\n')||'Nothing left undeveloped.')
}
function end(c,id){
  const p=c.f.negative
  p.final=id;c.mark('reply','Answered the light from Vanishing Street')
  c.mark(id.split(' ')[1],'Sent '+id+' along the light')
  c.log({
    'a lamp':'You bring the last light home in an upturned jar. Tove puts it over the door. In the morning there is a deep path in the snow from the sea to the hut, and a much shallower one coming back.',
    'a photograph':'Between one blink and the next the whole class goes up in the beam. There is just time to see a woman at a table holding up the picture and showing the person next to her. She turns it over to see if there are names on the back.',
    'an airship':'A basket swings out over the edge of the photograph. The pilot leans down for a last handshake. Far away the people who were about to be struck by a bolt of light look up to see a little red ship approaching under full sail.'
  }[id])
  c.log('Tove takes the headphones off. On the ice, little yellow rectangles of light come on in a row. There is a street out there.')
  c.move('signalTown')
}
function moves(c,add){
  const f=c.f,p=f.negative
  for(const [index,[name,labels]] of rows.entries())for(const [v,label] of labels.entries())if(v!==p.layers[index])
    add('slide'+index+v,name+' · '+label,{group:'Mix exposures',hours:0},()=>{
      p.layers[index]=v;c.log(layers(p)+'.')
    })
  for(const [i,[pattern,k,label,req,line]] of edges.entries()){
    const match=fits(picture(p),pattern)||f.ends.ice&&p.layers[0]===2&&pattern[2]==='2'&&fits(picture(p),pattern.slice(0,2)+'-')
    if(!match||p[k])continue
    const need=missing(p,k==='image'&&f.ends.film?[]:req)
    add('expose'+i,label,{group:'In the picture',hours:0,disabled:need?'Need '+need+'.':''},()=>award(c,k,line))
  }
  const group='Borrowed light'
  if(c.done('orbit:mouths')&&(!p.pilot||!p.rope))add('ven','Pour the little pilot into the picture',{group,hours:0},()=>{
    p.rope=true;award(c,'pilot','A woman the size of a spoon comes in on the tide, towing a long coil of rope behind her. “Isn’t it odd,” she says. “From here you look exactly my size.”')
  })
  if(f.ends.print&&!p.angle)add('usePrint','Read the firing order',{group,hours:0},()=>award(c,'angle','The same address. The same little correction in ink. The person in the next house has no idea.'))
  if(f.ends.phone&&!p.roll)add('usePhone','Ask the exchange for the register',{group,hours:0},()=>award(c,'roll','Nina has the whole school on her books. Most of them have worked at the wire works one time or another.'))
  if(p.safe&&!p.final){
    for(const [id,key,label,hint] of [
      ['a lamp','safe','Hang the light at Sleet Four','The sick can reach you across the ice. Free healing and supplies.'],
      ['a photograph','image','Put the class in the light','Exchange discoveries for ink and gems.'],
      ['an airship','ride','Send the airship','Travel from the street to the Blue Stair and Ninth Borough.']
    ])add('reply'+key,label,{group:'Last exposure',disabled:p[key]?'':'Need '+title[key]+'.',hint:'Permanent. '+hint},()=>end(c,id))
  }
  add('catalogue','Read the darkroom notebook',{group:'Back',hours:0,hint:'See every remaining combination and requirement.'},()=>directory(c))
  add('darkroom','Step out of the picture',{group:'Back',hours:0},()=>{c.move('signalHut');c.log('Your feet have gone to sleep. You have hardly moved.')})
}
function townScene(c){
  const p=c.f.negative
  return ['A town of '+c.f.saved.length+' voices. The houses are made of light. You can walk straight through them but people would rather you used the doors.',
    p.final==='a lamp'?'The lamp shines across the broken ice. At this hour every other house is a ward.':p.final==='a photograph'?'The neighbours are covering the walls with pictures. There are places where the trees have their roots in the sky.':'The red airship puts in twice a day. There is a queue of people waiting for their first flight.',
    p.door?'The moon road goes down to the Orr.':'Try finding the moon in the lake.',
    c.items.orbitSpirit&&p.walks?.length!==8?'Take passengers down to the ballast room under Orr Ferry. On the river between cups each can find a way to walk this street.':''].filter(Boolean).join('\n\n')
}
function town(c,add){
  const p=c.f.negative
  walks(c,add)
  const trip=(id,to,label)=>add(id,label,{group:'Travel'},()=>{c.move(to);c.log('The lights of the street fall away.')})
  trip('hut','signalHut','Walk back to Sleet Four')
  if(p.door)trip('moon','quay','Step through to Orr Ferry')
  if(p.final==='an airship'){
    trip('stair','sky','Ride to the Blue Stair')
    trip('borough','brass','Ride to the Ninth Borough')
  }else if(p.final==='a lamp'){
    add('ward','Rest in the light',{hours:1,hint:'Full health. Take three herbs once a day.'},()=>{
      c.heal(c.maxHp);if(p.visit!==c.day){c.give('herb',3);p.visit=c.day}
      c.log('For a while you lie under a patchwork of old handkerchiefs listening to the light go round.')
    })
  }else if(p.visit!==c.day)add('trade','Exchange photographs',{hours:2,hint:'One gem and two ink each day.'},()=>{
    p.visit=c.day;c.give('gem');c.give('ink',2);c.log('On the back, in a child’s hand, directions to a place you can see from here on very clear nights.')
  })
}
export function negative(c,add){
  const f=c.f,p=f.negative
  if(c.at==='signalHut'&&!f.line&&!f.roster){
    if(p.final)add('town','Walk to the street on the ice',{group:'Travel'},()=>{c.move('signalTown');c.log('The windows tremble as you pass.')})
    if(f.saved.includes('station')||f.saved.length>=2&&c.done('orbit:mouths'))add('enter','Step inside the photograph',{group:'The ninth line',hint:'Mix three moments in the life of a school. The image remembers each change.'},()=>{
      c.move('signalNegative')
      c.log('“That light is still moving,” Tove says. “It’s three centuries between us, and the shot they sent back hasn’t got here yet.”\n\nShe lays three strips of film over a lamp. The yard, the school and the sky. You can move each of them from before the fire to the flash itself to long afterwards. What happened to the street will always have happened. What happens to the light is up to you.')
    })
  }
  if(c.at==='signalNegative')moves(c,add)
  if(c.at==='signalTown')town(c,add)
}
