import {cells,light,route,names,hues,neighbors} from './optics.mjs'
import {lands,original} from './lands.mjs'
import {title,field,map,crop,year,forecast,preview,labels,townCount} from './year.mjs'

export const shop='mirrorlandShop',sea='mirrorlandSea',lens='mirrorlandLens'
const forks=f=>f.third?3:f.busy?2:f.welcome?1:0
const forksLeft=f=>forks(f)-f.board.filter(v=>v>=3).length
const current=f=>f.tiles[f.pick]
function options(f){
  return f.album.filter(id=>!f.tiles.includes(id)).concat(f.tiles.filter(id=>id&&id!==current(f)))
}
function other(f,id){
  const j=f.tiles.indexOf(id)
  return j<0?'From the drawer':'Swap with '+cells[j]
}
function swap(f,id){
  const j=f.tiles.indexOf(id),ar=f.tiles.slice()
  if(id&&j>=0)ar[j]=current(f)
  ar[f.pick]=id
  return ar
}
const regions=[
  ['Ida’s plates',original],
  ['The Orr','quay woods fen pass mine coast ruin'.split(' ')],
  ['Old survey poles','free vine high sun fell'.split(' ')],
  ['Far survey poles','under court sky still clock'.split(' ')],
  ['Through the Marches','glass red orchard frost steppe jade rim'.split(' ')],
  ['Beyond the stair','spire ink brass veil bone'.split(' ')],
  ['Antler wood','miStair miLodge miFruit miBank miBar'.split(' ')]
]
function catalogue(c){
  const f=c.f
  const [name,ids]=regions[f.page]
  return name+' · '+(f.page+1)+'/'+regions.length+'\nWear the glass at the source to catch the landscape. A star means you’ve seen it flower.\n\n'+
    ids.map(id=>{
      const where=original.includes(id)?'':c.place(id).name+' · '
      const i=f.tiles.indexOf(id)
      return (f.bloom.includes(id)?'★ ':'')+lands[id].name+' · '+(i>=0?cells[i]:f.album.includes(id)?'in drawer':'uncaught')+'\n'+where+crop(c,id)
    }).join('\n\n')
}
function atlasActions(c,add){
  const f=c.f,limit=c.done('mirror:appeal')?regions.length:regions.length-1
  if(f.menu==='atlas'){
    for(const id of regions[f.page][1])if(f.album.includes(id)){
      add('place'+id,'Place '+lands[id].name,{hours:0,hint:f.bloom.includes(id)?lands[id].story:'Choose a pane to fit this landscape.'},()=>{
        f.selected=id;f.menu='choose'
      })
    }
    if(f.page)add('prevRegion','Previous · '+regions[f.page-1][0],{hours:0},()=>{f.page--})
    if(f.page+1<limit)add('nextRegion','Next · '+regions[f.page+1][0],{hours:0},()=>{f.page++})
    return
  }
  const id=f.selected
  for(let i=0;i<9;i++)if(f.tiles[i]!==id){
    const tiles=swap({...f,pick:i},id),sim=forecast({...f,tiles})
    tab(add,f,'set'+i,cells[i]+' · '+title(f,i)+(sim.fit[i]?' ✓':''),'map',
      {hint:preview(sim),group:'Set '+lands[id].name},()=>{
        f.tiles=tiles;f.selected=''
        c.log('You unfold the map across the glass. '+lands[id].name+' settles into '+cells[i]+'.')
      })
  }
  add('keep','Keep looking through the plates',{hours:0},()=>{f.menu='atlas'})
}
export function start(){
  return {
    country:'',from:shop,album:[...original],bloom:[],year:0,welcome:false,busy:false,
    board:Array(9).fill(0),tiles:['','ice','','oat','pot','','pit','',''],
    pop:[0,1,0,1,1,0,1,0,0],names:Array(9).fill(''),ark:1,
    council:[],seats:[],basket:[],shores:[],menu:'map',pick:4,page:0,patterns:[null,null],
    heard:false,tale:false,crew:'',voyage:null,saved:[],graze:-1,third:false,selected:''
  }
}
export function tab(add,f,id,label,to,opts={},extra=()=>{}){
  add(id,label,{hours:0,...opts},word=>{
    f.menu=to; f.page=0; extra(word)
  })
}
const horseGates={miStair:'appeal',miLodge:'stampPike',miBar:'stampReed',miBank:'stampVeil',miFruit:'stampFig'}
export function eligible(c){
  if(horseGates[c.at])return c.done('mirror:'+horseGates[c.at])&&!c.state.flags.mirror?.tue&&!c.state.flags.mirror?.ball
  return Object.hasOwn(lands,c.at)&&!original.includes(c.at)
}
export function enter(c){
  c.f.from=c.at
  c.f.menu=c.f.voyage?'keel':'map'
  c.move(sea)
  c.log('You press a thumb to the glass. A flock of geese takes fright at the moon-sized whorls. When you lift your thumb you are standing ankle deep in their marsh.')
}
export function outside(c,add){
  const f=c.f
  if(c.at===shop){
    if(!f.country){
      add('found','Silver a mirror for the pilot',{hours:1,input:{label:'Name the country inside',initial:'Sloe',limit:24},hint:'Make a pocket world. A year inside takes four hours out here, only when you set the lights going.'},word=>{
        f.country=word||'Sloe'
        c.give(lens)
        c.log('Ida breathes a fine mist across a pane. A white sail tacks along the crease of your palm. “Spray from the king’s mint,” she says. “They’re scraping the silver off all the old glasses to make small change. These four families got out. The pilot’s people make five. They’ll stay aboard till you find them a berth.”')
        c.log('“It has to have a name,” the pilot calls up. “Otherwise my feet go straight through.” You say '+f.country+' and four parcels of land come out of the sea, glistening like the insides of oysters. Her name is Linnet. She asks for a year of decent weather.')
        enter(c)
      })
      return
    }
    if(!c.has(lens))add('replace','Fit the country to another handle',{hours:0},()=>{
      c.give(lens)
      c.log('Ida sets the glass into a spare handle. It feels much the same, except for the heat coming up from the thumbpiece.')
    })
    add('enter','Step back into '+f.country,{hours:0},()=>enter(c))
    return
  }
  if(!f.country||!c.wears(lens)||!eligible(c))return
  const fresh=!f.album.includes(c.at)
  add('focus',fresh?'Catch '+c.place(c.at).name+' in the glass':'Open '+f.country,{hours:0,
    hint:fresh?'New landscape · '+lands[c.at].name+' · '+crop(c,c.at)+'. Stay here.':'Enter the mirror. You can return here at once.'},()=>{
    if(!fresh)return enter(c)
    f.album.push(c.at)
    c.log('You stand with your back to '+c.place(c.at).name+' until the tiniest detail comes clear. '+lands[c.at].name+' slides into the drawer under the glass. Fit it to any pane in '+f.country+'.')
  })
}
export function shopScene(c){
  if(!c.f.country)return 'Ida has her eye to a jeweller’s loupe. Inside a flake of silver, four families are standing in the bottom of a boat. The pilot has put on a red coat to make herself more visible.'
  return 'Ida has a new bucket of yellow dust. “Everywhere you can see with the naked eye from the old survey roads,” she says. “Wear your handglass and stand still for a second. It’ll remember.”'
}
export function boardScene(c,sky){
  const f=c.f,i=f.pick,id=current(f)
  const heading=f.country+' · Year '+f.year+' · Ark '+f.ark+'/9'+(forks(f)?' · Spare forks '+forksLeft(f):'')
  const panel=heading+'\n'+map(f,sky)
  if(f.menu==='atlas')return catalogue(c)
  if(f.menu==='choose')return panel+'\n\n'+lands[f.selected].name+' · '+crop(c,f.selected)+' · '+other(f,f.selected)+'. Choose a pane. The tick previews fertility after placing the land.'
  if(f.menu==='map')return panel+'\n\n'+(!f.year?'The four lands are fertile already. Give them a year. ':
    !f.busy?'Grow three towns in one year to earn a second fork. ':'')+
    '✓ fertile. Numbers show families now → next year. Three in a fertile pane make a town.'+
    (f.tiles.includes('miStair')?'\nChoose a pane beside the Pasture. Gown can make one neighbouring land fertile in any light.':'')+
    (sky.drift.length?'\nMigration   '+sky.drift.join(' · '):'')+
    (f.year&&!f.album.some(id=>!original.includes(id))?'\nWear the handglass in the Glass Marches or on the old survey roads to collect new landscapes.':'')
  if(f.menu==='pane')return panel+'\n\n'+cells[i]+' · '+(id?lands[id].name+' · '+crop(c,id):'Open sea')+
    (f.names[i]?' · '+f.names[i]:'')+'\n'+(sky.fit[i]?'Fertile.':sky.r.tones[i]?'A family will try to move away if any live here.':'Families can sleep here indefinitely.')+
    ' People stay on the pane when you move the land.'
  if(f.menu==='plates')return panel+'\n\n'+cells[i]+' · '+hues[sky.r.tones[i]]+' · Choose a landscape for '+(id?lands[id].name:'the open sea')+'. People and mirrors stay where they are.'
  if(f.menu==='roads')return heading+'\nLast year’s towns   '+(f.council.map(id=>lands[id].name).join(', ')||'none')+
    '\nWhile the handglass is equipped   '+([...new Set(f.council.map(id=>lands[id].aspect+' +1'))].join(' · ')||'no gifts yet')+
    '\n\nAny town under blue light opens a road to the place you caught it. A surveyor’s chain or Friday’s bell opens every town road. The four starter lands have no outside counterpart.'
  if(f.menu==='book')return heading+'\n\nGold enters A2 from the west. Blue enters B1 from the north. Plain glass lets light pass. A rising mirror / sends eastbound light north and southbound light west. A falling mirror ＼ does the reverse. A fork also lets light through. Wherever a ray hits the edge it leaves the world.\n\nA fertile landscape in an occupied pane gains a family. At three it sends a new family down the light to the closest fertile opening. They can change colours at crossings. In wrong light, one existing family leaves by the same rule. Dark never forces a move. If there’s no opening, the ark takes them. If it’s full too, they stay put. You can ferry people yourself or rotate the mirrors freely.\n\nTowns grant their gifts at year’s end. Wear the glass outside to use them and collect more landscapes. All four starter lands are fertile on plain glass. No time passes here while you’re out.'
  if(f.menu==='plans')return panel+'\n\nSave or recall the nine mirrors and landscapes. People, town names and time stay put. The old arrangement remains until you overwrite it.'
}
function roadActions(c,add){
  const f=c.f
  for(const id of f.basket)add('gift'+id,'Bring out '+c.item(id).name,{group:'One crop this year',hours:0,hint:'Closes the other offers this year.'},()=>{
    c.give(id);f.basket=[]
    c.log('A hundred porters climb the side of the world in a line to bring you one '+c.item(id).name.toLowerCase()+'. You give them a lift home in your cupped hands.')
  })
  for(const id of f.council)if(!original.includes(id)&&id!==f.from){
    const late=!f.shores.includes(id)
    add('land'+id,'Cross to '+c.place(id).name,{group:'Town roads',disabled:late&&!c.has('mirrorlandKeel')&&!c.state.bag.atPass&&!c.state.bag.miBell?'Grow under blue or bring a chain, Friday’s bell or the cutter whistle.':''},()=>{
      c.move(id)
      c.log(late?'The little chain of silver lights catches your weight. You step onto dry land.':'A lock opens at the top of the sky. You climb through and find the old familiar ground, damp underfoot.')
    })
  }
}
function plateActions(c,add,sky){
  const f=c.f,j=f.pick,all=options(f),start=6*f.page
  for(const id of all.slice(start,start+6)){
    const tiles=swap(f,id),sim=forecast({...f,tiles},sky.r)
    tab(add,f,'fit'+id,lands[id].name+(sim.fit[j]?' ✓':''),'pane',{group:'Landscapes',hint:other(f,id)+' · '+crop(c,id)+' · '+townCount(sim.towns.length)+' next year.'},()=>{
      f.tiles=tiles
      c.log('You set '+lands[id].name+' down in '+cells[j]+'. The geese go up in a wheel.')
    })
  }
  if(start)add('prev','Previous landscapes',{hours:0},()=>{f.page--})
  if(start+6<all.length)add('next','More landscapes',{hours:0},()=>{f.page++})
  if(current(f))tab(add,f,'sea','Put this land in the drawer','pane',{hint:'Leave open sea. The families keep their boats.'},()=>{
    f.tiles=swap(f,'')
    c.log('The waters close over the land.')
  })
  tab(add,f,'cancel','Keep this landscape','pane')
}
function paneActions(c,add,sky){
  const f=c.f,i=f.pick
  for(let k=0;k<5;k++){
    if(k===f.board[i]||k>=3&&!forks(f))continue
    const board=f.board.slice()
    board[i]=k
    const sim=forecast({...f,board})
    add('turn'+k,'Set '+names[k]+' · '+hues[sim.r.tones[i]],{group:'Mirror at '+cells[i],hours:0,
      disabled:k>=3&&!forksLeft(f)&&f.board[i]<3?'Take a fork off another pane.':'',
      hint:'Fertile   '+(labels(sim.grown)||'none')+' · '+townCount(sim.towns.length)+'.'},()=>{
      f.board=board
      c.log('You tip the sky over '+cells[i]+'.\n'+route(sim.r))
    })
  }
  tab(add,f,'plates','Change the landscape','plates',{hint:'Fit a plate from the drawer or trade places with another pane.'})
  if(current(f)&&neighbors[i].includes(f.tiles.indexOf('miStair'))){
    const remove=f.graze===i
    add('graze',remove?'Lead Gown home':'Put Gown to grass here',{hours:0,hint:'One pane beside the Pasture can flower in any light.'},()=>{
      f.graze=remove?-1:i
      c.log(remove?'You lead the mare home by the forelock.':'A hoof comes down on the marsh. Up between the spatter of black mud come a thousand points of green.')
    })
  }
  if(f.pop[i]<3)add('land','Ferry a family here',{hours:0,disabled:!f.ark?'Take a family aboard elsewhere.':''},()=>{
    f.pop[i]++;f.ark--
    c.log('First off the ark is the brindled cow. Then the cow’s people.')
  })
  if(f.pop[i])add('lift','Take a family aboard',{hours:0,disabled:f.ark===9?'The ark is full.':''},()=>{
    f.pop[i]--;f.ark++
    c.log('A feather mattress passes down a line of arms into the hold.')
  })
  if(f.pop[i])add('name','Name the settlement',{hours:0,input:{label:'Name on the ferry ticket',limit:16,initial:title(f,i)}},word=>{
    f.names[i]=word
    c.log('The pilot prints a fresh book of tickets for '+title(f,i)+'.')
  })
}
function plans(c,add){
  const f=c.f
  for(const [j,plan] of f.patterns.entries()){
    if(plan)tab(add,f,'recall'+j,'Recall '+plan.name,'map',{hint:route(light(plan.board))},()=>{
      f.tiles=plan.tiles.slice()
      f.board=plan.board.slice()
      f.graze=plan.graze??-1
      c.log('The nine skies and their nine reflections fall into place.')
    })
    tab(add,f,'save'+j,plan?'Overwrite '+plan.name:'Draw plan '+(j+1),'map',
      {input:{label:'Name the plan',limit:18,initial:'Map '+(j+1)}},word=>{
        f.patterns[j]={name:word||'Map '+(j+1),tiles:f.tiles.slice(),board:f.board.slice(),graze:f.graze}
        c.log('Ida’s old tracing paper takes the print perfectly.')
      })
  }
}
export function boardActions(c,add,sky){
  const f=c.f
  if(f.menu==='map'){
    add('year','Let a year pass',{hours:4,hint:preview(sky)+(f.basket.length?' Replaces the unclaimed crop.':'')},()=>year(c,sky))
    for(let i=0;i<9;i++){
      const id=f.tiles[i]
      tab(add,f,'pick'+i,field(f,sky.r,i),'pane',{group:'Choose a pane',hint:id?crop(c,id)+(sky.fit[i]?' ✓':''):'Open sea. Fit a landscape or turn the light.'},()=>{f.pick=i})
    }
    if(f.year)tab(add,f,'roads','Town roads and gifts'+(f.basket.length?' · crop ready':''),'roads')
    tab(add,f,'atlas','Find a landscape','atlas',{hint:'Look up sources, crops, growing conditions and gifts. Place a landscape directly.'})
    if(f.welcome)tab(add,f,'plans','Keep or recall a map','plans')
    tab(add,f,'book','Read the pilot’s notes','book')
  }else if(!f.voyage){
    tab(add,f,'back','See all nine panes','map')
    if(f.menu==='pane')paneActions(c,add,sky)
    if(f.menu==='plates')plateActions(c,add,sky)
    if(f.menu==='roads')roadActions(c,add)
    if(f.menu==='plans')plans(c,add)
    if(f.menu==='atlas'||f.menu==='choose')atlasActions(c,add)
  }
  add('out','Return to '+(f.from===shop?'the burnisher’s shed':c.place(f.from).name),{group:'Through the glass',hours:0,
    hint:f.voyage?'Pause the dive. Enter the glass to resume.':''},()=>{
    c.move(f.from)
    c.log('You tap the other side of the glass. Your feet find the ground you left.')
  })
}
