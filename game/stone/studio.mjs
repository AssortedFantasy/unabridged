// The composing frame is a temporary escrow. Pieces can be lifted and
// recovered intact until signing. A signed work goes to a named buyer,
// the permanent gallery, or the shared bag (using its portable form).
import {define,raw,items,shades,color} from './ground.mjs'
import {pages} from './workshop.mjs'

const forms={
  relief:['Carved relief','Relief panel','rock slate stone marble block','A scene in low relief. A thin strip is left rough along the bottom to show the stock it was cut from.','art sculpture stone',4],
  mural:['Wall painting','Painted panel','paper plaster tile wood powder','The narrow bands of overlapping brushwork record how much the painter could finish in a single day.','art painting',2],
  mosaic:['Pavement mosaic','Mosaic roundel','rock tile mortar brick stone','There is a small brass plug in the centre where the compass foot rested.','art mosaic tile',5],
  shrine:['Triptych','Folding triptych','sheet metal wood tile','Three leaves on little loops. The middle one bears a figure in a landscape.','art luxury',3],
  window:['Leaded window','Story glass','metal wire glass','The glass varies just enough in thickness to set the picture in motion when the clouds pass.','art glass luxury',3],
}
for(const [key,[,name,,desc,tags]] of Object.entries(forms))define('Art'+key,name,desc,tags,19)
const subjects={
  brothers:['The brothers','Two boys run the same race in opposite directions. The smaller one has closed his eyes.'],
  rider:['The rider','A rider turns in the saddle to look for the last time at a country we cannot see.'],
  empty:['The empty place','There are three chairs, two overturned and one neatly pushed in at a place set for supper.'],
  bird:['The wild goose','A bird with one foot tucked up looks over the curve of its breast at the ice.'],
  work:['The shift','A row of people bends under a beam. Far back in the line a woman still has one hand free.'],
  river:['The ford','The ford is full of people. Two figures have their hands up to catch a child thrown across the gap.'],
  tree:['The pear tree','The trunk is split with age. The two halves meet again high up under the weight of the pears.'],
}
const modes={
  flat:['Lay flat','Regular outlines. No added weight.',0,0],
  raise:['Stand proud','A surface catches raking light. +2 weight, +1 finish.',2,1],
  sink:['Cut away','Cut a shadow. −1 weight, +1 finish with a point or craft 2.',-1,1],
  shine:['Burnish','An extra highlight. +1 weight, +2 finish with focus 2, lore 3 or an abrasive.',1,2],
}
const roles=['Bed','Figure','Distance','Border']
const roleTags=['','stone pigment glass gem metal tile paint dye leaf shell ceramic','stone pigment glass gem metal tile paint dye clay powder wood','wood metal wire slate stone glass gem tile shell bone ceramic']
const bosses={
  nett:['Nett','A face for the pay office',
    '“There’s a little recess between two columns at the gate. They’ve had my husband’s name down wrong above it for seventeen years. Leave a place in the middle for us to put that right.”',
    'The shift, relief, red anywhere.','mine',29,
    'On the day they put it up, Nett gets a brush and goes right along the line of names. There are eleven other mistakes. She puts up your ladder against the gate and calls the families in from the yard to do their own lettering.',
    'Nett will speak for you at the inquest.',a=>a.subject==='work'&&a.form==='relief'&&a.colors.includes('red')],
  kett:['Kett','A threshold for the court',
    'The porter of the Last Court has outlived four kings. For all four he has had to carry the same little bench from gate to gate to sit on. “I want one thing in this place that’ll see me out.”',
    'Pavement mosaic, at least three different colours, depth 2 or more.','court',34,
    'Kett wheels his bench out and puts two wheels on the mosaic. They go to the edges of the picture, all the little brass spokes turning. “Look. It makes a clock.” He lets you in through the ceremonial gate.',
    'The Court archives open at one visit.',a=>a.form==='mosaic'&&new Set(a.colors).size>=3&&a.depth>=2],
  brot:['Brot','The meal we missed',
    'Brot and his sister kept house together until her marriage. He wants to send her a picture of the kitchen. “When she was small she said she’d go hungry if she couldn’t sit beside me.”',
    'The empty place. Wall painting. A light figure against a darker distance.','free',31,
    'His sister sends him a cloth folded in quarters. When he opens it there are two little squares of cake and a drawing of the house where she lives with a long arrow to the door.',
    'A meal waits at the Low Arcade.',a=>a.subject==='empty'&&a.form==='mural'&&a.light[1]>a.light[2]],
  suz:['Suz','The flock at the hospice',
    '“They have to lie still for hours. We’ve only got one window and so far it looks onto the tanner’s yard.” The laundress will pay you out of what the patients leave in their trousers.',
    'The wild goose, leaded window, one blue and a burnished surface.','still',38,
    'You come in the afternoon and find the beds turned crosswise to catch a little more of the flight. A blue goose lies on a woman’s nightdress. When she breathes it opens its wings.',
    'A free warm bed at the Mourning Basin.',a=>a.form==='window'&&a.subject==='bird'&&a.colors.includes('blue')&&a.pieces.some(p=>p.mode==='shine')],
  ivar:['Ivar','Portable orchard',
    'Ivar is on the road eight months of the year selling pins. The other four he spends at the end of a pruning hook. He wants something small that looks like May.',
    'The pear tree, triptych, green and white.','vine',34,
    'It fits under the lid of the sample case. His customers have begun to ask for the pins in all the colours of the picture. When next he opens his case the orchard is in bloom.',
    'Once a day, collect a coil of wire at the Press Beds.',a=>a.subject==='tree'&&a.form==='shrine'&&['green','white'].every(x=>a.colors.includes(x))],
  ada:['Ada','The other bank',
    'Ada rescued a child from the flood. A great many people have praised her courage. “Half of them stood and watched. I want the other half in the picture this time.”',
    'The ford. A blue distance, a contrasting figure and a dark border.','quay',39,
    'She insists it go up at the low water mark. Most of the winter it’s under water. In the spring, boat by boat, the people of the town go out to find themselves in it.',
    'Permanent rights on the Unclaimed Bank.',a=>a.subject==='river'&&a.colors[2]==='blue'&&a.contrast&&a.light[3]===0],
  tina:['Tina','Twins at market',
    'A bootmaker’s widow has lost a pair of bronze door knockers. The thieves were her sons. She says she’d rather have a picture of them anyway.',
    'The brothers. A metal bed. Symmetry and a finish of at least 5.','brass',46,
    'The boys arrive on separate days to ask if she will take them back. Each time she asks the boy to hold one end while she puts a nail through the other. They both stay for supper.',
    'A copper ingot waits daily in the Ninth Borough.',a=>a.subject==='brothers'&&a.metal&&a.symmetric&&a.finish>=5],
  jill:['Jill','Five hundred miles to go',
    'The new keeper of the lantern at the west end used to ride the post with her father. She misses the way the miles opened out at the top of a hill.',
    'The rider. Four distinct colours, depth 3 and finish 6. Use one precious metal or jewel.','coast',60,
    'Jill has you mount it at the top of the stairs. On a bad day when the glass is full of salt she will know from the rider’s expression what lies the other side of it.',
    'The pilots teach you a shortcut between the coast and the Register.',a=>a.subject==='rider'&&a.depth>=3&&a.finish>=6&&new Set(a.colors).size===4&&a.rich],
}
const completed=(f,k)=>f.clients.includes(k)
const tone=h=>['black','blue','purple','brown'].includes(h)?0:['yellow','pink','white','orange'].includes(h)?2:1
const word=c=>id=>c.item(id).name
const has=(tags,any)=>any.split(' ').some(t=>tags.includes(t))
function candidates(c,a){
  const i=a.pieces.length
  const allowed=i?roleTags[i]:forms[a.form][2]
  return Object.keys(c.state.bag).filter(id=>{
    const x=c.item(id)
    return !x.slot&&!x.tags.includes('art')&&has(x.tags,allowed)
  })
}
function dominant(id,c){
  const tags=c.item(id).tags
  if(shades.some(x=>tags.includes(x)))return color(tags)
  return tags.includes('gold')?'yellow':tags.includes('wood')?'brown':tags.includes('silver')?'white':'gray'
}
function piece(c,id,mode){
  const tags=c.item(id).tags,hue=dominant(id,c)
  const tool=mode==='sink'?c.rank('craft')>=2||c.tagged('chisel').length:mode==='shine'?c.rank('lore')>=3||c.trait('focus')>=2||c.tagged('abrasive').length:true
  return {id,mode,hue,score:tool?modes[mode][3]:0,
    metal:tags.includes('metal'),rich:has(tags,'precious jewel'),hard:raw[id]?.hard||(has(tags,'stone glass metal')?5:2),
    load:Math.max(0,(raw[id]?.mass||Number(has(tags,'stone metal'))+1)+modes[mode][2])}
}
function assess(a){
  const ps=a.pieces
  const colors=ps.map(p=>p.hue),light=colors.map(tone)
  const contrast=light.length>2&&Math.abs(light[1]-light[2])>=1
  const symmetric=ps.length===4&&(colors[0]===colors[3]||ps[0].mode===ps[3].mode)
  const rich=ps.some(p=>p.rich)
  const finish=ps.reduce((s,p)=>s+p.score,0)+Number(rich)
  const depth=Number(ps[1]?.mode==='raise')+Number(ps[2]?.mode==='sink')+Number(contrast)+Number(ps[3]?.mode==='sink')
  const capacity=forms[a.form][4]+(ps[0]?.hard||0)+a.pins*4
  const load=ps.slice(1).reduce((n,p)=>n+p.load,0)
  const value=7+finish+depth+Number(symmetric)+new Set(colors).size*2+Number(rich)*4
  return {...a,colors,light,contrast,symmetric,rich,finish,depth,capacity,load,value,metal:ps[0]?.metal}
}
function description(c,a){
  return forms[a.form][0]+', '+subjects[a.subject][0].toLowerCase()+'. '+subjects[a.subject][1]+'\n'+a.pieces.map((p,i)=>roles[i]+': '+word(c)(p.id)+' ('+p.hue+', '+modes[p.mode][0].toLowerCase()+')').join(' · ')
}
const meter=a=>'Load '+a.load+'/'+a.capacity+' · depth '+a.depth+' · finish '+a.finish+(a.symmetric?' · symmetrical':'')+(a.contrast?' · contrast':'')
function requirements(c){
  const f=c.f,k=f.patron
  if(!k)return ''
  const b=bosses[k]
  return b[0]+' will pay '+b[5]+' coin. '+b[3]+' '+b[7]
}
export function atelier(c){
  const f=c.f,a=f.art
  if(f.wall>=0&&f.gallery[f.wall])return description(c,f.gallery[f.wall])+'\n'+meter(f.gallery[f.wall])
  const brief=requirements(c)
  if(!a)return (brief||'Make a portable work, find a patron or hang a picture in your own gallery. Materials can be lifted intact until you sign.')+'\n'+f.gallery.length+' works on the wall · '+f.clients.length+'/8 patrons served.'
  if(!a.subject)return forms[a.form][0]+'. Choose a subject. '+brief
  const i=a.pieces.length
  const next=i<4?'Next: '+roles[i].toLowerCase()+'. Use '+(i?roleTags[i]:forms[a.form][2]).split(' ').join(', ')+'.':'Add pins if needed, then sign.'
  return description(c,a)+'\n'+meter(assess(a))+'\n'+next+' '+brief
}
function board(c,add){
  const f=c.f
  for(const [id,b] of Object.entries(bosses))if(!completed(f,id)){
    add('brief'+id,b[0]+' · '+b[1],{group:'Patrons',hours:0,hint:b[3]+' '+b[5]+' coin.'},()=>{
      f.patron=id;f.briefs=false;c.log(b[2]+'\n\n'+requirements(c))
    })
  }
  add('put','Put down the briefs',{group:'Desk',hours:0},()=>{f.briefs=false;c.log('You leave the papers under a flat stone.')})
}
function artBench(c,add,a){
  const f=c.f,i=a.pieces.length
  if(!a.subject){
    for(const [key,[subject,text]] of Object.entries(subjects))add('subject'+key,subject,{group:'Subject',hint:text,hours:0},()=>{
      a.subject=key;c.log(text)
    })
  }else if(i<4){
    const ids=candidates(c,a)
    if(!ids.length)add('empty','No suitable stock',{group:'Materials',disabled:'Find '+(i?roleTags[i]:forms[a.form][2]).split(' ').join(', ')},()=>c.log('An empty table.'))
    if(!ids.includes(f.part)){
      pages(c,add,ids,id=>{
        const p=piece(c,id,'flat')
        add('part'+id,word(c)(id)+' · '+p.hue,{group:roles[i],hours:0,hint:'Weight '+p.load+', hardness '+p.hard+'. '+c.item(id).desc},()=>{
          f.part=id;f.p=0;c.log('You try the colour of '+word(c)(id)+' against the light.')
        })
      })
    }else{
      const id=f.part
      for(const [key,[label,hint]] of Object.entries(modes)){
        const p=piece(c,id,key)
        const after=assess({...a,pieces:[...a.pieces,p]})
        add('cut'+key,label+' · '+word(c)(id),{group:'Set the piece',hint:hint+' '+meter(after)+'.',cost:{[id]:1}},()=>{
          a.pieces.push(p);f.part=''
          c.log('You lay in the '+roles[i].toLowerCase()+'. '+meter(after)+'.')
        })
      }
      add('chooseagain','Try another material',{group:'Set the piece',hours:0},()=>{f.part='';c.log('You put it back on the rack.')})
    }
  }else sign(c,add,assess(a))
  if(a.pieces.length)add('lift','Lift the last piece',{group:'Frame',hours:0},()=>{
    const {id}=a.pieces.pop()
    f.p=0;f.part='';c.give(id);c.log('You recover '+word(c)(id)+'.')
  })
  add('undo','Clear the frame',{group:'Frame',hours:0,hint:'Recover all unsigned materials, including pins.'},()=>{
    for(const p of a.pieces)c.give(p.id)
    if(a.pins)c.give('iron',a.pins)
    f.p=0;f.art=null;f.part='';c.log('You put the pieces back into their little drawers.')
  })
}
function sign(c,add,a){
  const f=c.f,disabled=a.load>a.capacity?'Overloaded. Add iron or lighten the last piece.':''
  if(disabled)add('pin','Pin a brace behind it',{group:'Frame',cost:{iron:1},hint:'+4 capacity.'},()=>{
    f.art.pins++;c.log('You hide a length of iron under a fold of the frame. It throws the weight back against the wall.')
  })
  function done(){
    f.art=null;f.p=0;f.part='';f.patron=''
    c.xp('craft',2)
  }
  const group='Sign the work'
  const match=Object.entries(bosses).filter(([k,b])=>!completed(f,k)&&b[8](a))
  for(const [k,b] of match)add('present'+k,'Deliver to '+b[0]+' · '+b[5]+' coin',{group:'Patrons',hint:b[7],disabled},()=>{
    done();c.give('coin',b[5]);f.clients.push(k);c.xp('heart',2)
    c.log(b[6]+' '+b[7])
    if(k==='ada'){
      f.quayRight=true
      if(f.plots.quay)f.plots.quay.tenure='open'
    }
    if(f.clients.length===3){c.mark('patrons','Three patrons at the composing frame');c.give('stoneTablet')}
    if(f.clients.length===8){c.mark('guild','All eight commissions at the Stone Register');c.give('coin',80);c.log('Eight people who have never previously met ask you to supper. At the end of the evening you have a pension and every one of them has a sketch of the person opposite.')}
  })
  if(f.patron&&!match.some(([k])=>k===f.patron))add('review','Check the brief',{group:'Patrons',hours:0},()=>c.log('It doesn’t fit yet. '+requirements(c)+' The numbered figures are in the frame. Try lifting a piece.'))
  add('hang','Hang in the gallery',{group,disabled,hint:'Keep a permanent record. Three different subjects earn a gallery endowment.'},()=>{
    done();f.gallery.push(a);c.log('You put your mark in the one place the light misses and move a lamp to the other side of the room.\n\n'+description(c,a))
    if(new Set(f.gallery.map(x=>x.subject)).size>=3&&c.mark('gallery','The long wall at the Register')){c.give('coin',30);c.log('A printer offers thirty coin for the right to copy the gallery in little.' )}
  })
  add('carry','Take it with you',{group,disabled,hint:'Receive '+items['stoneArt'+a.form].name+'. Portable works keep the form only.'},()=>{
    done();c.give('stoneArt'+a.form);c.log('You wrap the piece against the dust of the road.')
  })
  add('dealer','Sell at auction · '+a.value+' coin',{group,disabled,hint:'Price reflects finish, depth, colour variety, jewels and symmetry.'},()=>{
    done();c.give('coin',a.value);c.log('Two brothers buy it between them. They agree to a division into summers and winters.')
  })
}
export function studio(c,add){
  const f=c.f
  if(f.briefs)return board(c,add)
  if(f.clients.length<8)add('briefs','Read the commissions',{group:'Desk',hours:0},()=>{
    f.briefs=true;f.wall=-1;c.log('The agent marks the personal letters with a pin. You can read or change a brief at any time before signing.')
  })
  if(f.art)return artBench(c,add,f.art)
  for(const [key,[label,stock,,,support]] of Object.entries(forms))add('art'+key,label,{group:'Composing frame',hours:0,hint:'Support '+support+' plus bed hardness. Bed: '+stock.split(' ').join(', ')+'.'},()=>{
    f.art={form:key,subject:'',pins:0,pieces:[]};f.p=0;f.wall=-1;c.log('You set out a '+label.toLowerCase()+' with spaces for bed, figure, distance and border. A dry fitting can be undone.')
  })
  if(f.gallery.length)pages(c,add,f.gallery.map((x,i)=>i),i=>{
    const a=f.gallery[i]
    add('show'+i,(i+1)+' · '+subjects[a.subject][0],{group:'Gallery',hours:0},()=>{f.wall=i;c.log(description(c,a))})
  })
}
export function patrons(c,add){
  const f=c.f
  for(const k of ['brot','suz','ivar','tina'])if(bosses[k][4]===c.at&&completed(f,k)&&f.daily[k]!==c.day){
    const [label,id,text]={
      brot:['Call on Brot','bread','Two squares of fruit cake wrapped in a drawing of a house.'],
      suz:['Rest under the wild goose','','The attendants put your coat over your feet. You wake fully restored in an hour.'],
      ivar:['Collect the sample wire','stoneWirecoil','Ivar cuts a coil off the end of the roll and loops it over your wrist.'],
      tina:['Visit the bootmaker’s boys','stoneCopper','The boys have gone into the foundry trade. Your share arrives in a bright clean bar.'],
    }[k]
    add('thank'+k,label,{group:'Patrons'},()=>{
      f.daily[k]=c.day;if(id)c.give(id);else c.heal(c.maxHp);c.log(text)
    })
  }
  if(completed(f,'jill')&&['stoneHall','coast'].includes(c.at))add('pilot','Follow the pilots’ path',{group:'Travel',hint:c.at==='coast'?'Go to the Stone Register.':'Go to Shingle Bay.'},()=>{
    c.move(c.at==='coast'?'stoneHall':'coast');c.log('They show you a track through the old tunnels under the bay. You keep expecting to hear surf.')
  })
}
