import {freshReed,parse,read,editor,run,show,ink,lanes} from './reed.mjs'
import {stack,roof,windows,rain,diagram,cascade,merge} from './drop.mjs'

// Streets are open-ended puzzles. The old hands keep one witness per site
// in case someone wants a guided drop. All can be done in two gates a turn.
export const streets=[
  {
    id:'door',name:'The corner shop',layout:'X/11/2/3',weather:'2.31/1...',cut:'C',star:4,
    note:'Catch the shop window X. The two 1s need a third 1 touching them. Try C to bring it next door.',
    story:'You hear a shop bell and a cry of “One minute!” A boy comes through with an armful of loose change. He has both feet on the floor of his shop. The shop is still falling.\n\n“The sill will stay where you put it,” he tells you. “That’s how we do business.” His name is Florin. His sister was the last porter to go down after the street.'
  },{
    id:'soap',name:'The barber’s pole',layout:'4c/43/32/X2',weather:'2321 1443/3412 1122/3211 2243',cut:'C',star:24,
    note:'Open both windows. A little c needs a group of 3s. Try for a chain. When weights go, everything above them settles again.',
    story:'Nin sits in her own chair sharpening a razor. Until her window opens, the cut ends of seven years of hair have been falling at exactly the same speed she has. A chestnut cloud with white streaks billows into the Drop House.\n\nShe knows the faces of most of the missing. In free fall a good barber works with both knees round your ears.'
  },{
    id:'broth',name:'Stepping Pot',layout:'a1/2/1/2b',weather:'1234 4312/2341 1324/2121 1423',cut:'B/A',star:20,
    note:'A small a needs 1s. A small b needs 2s. Catching both in one fall is fine. Refit freely between falls.',
    story:'“Chickens first!” A hot bird hurtles past Daude and lands in a bowl. Half the porters start laughing at once. It’s a trick they’d forgotten along with the name of the man who does it.\n\nBarley comes through on his hands and knees, very old suddenly in the new weight of his body. The porters sit down on the floor to eat with him.'
  },{
    id:'class',name:'The glass school',layout:'b*/21/12/*a',weather:'3214 4321/2211 3124/1134 2234',cut:'HD~C/+B',star:21,
    note:'A star is glass. Touch it with a vanishing group and it takes that number. The smallest wins a tie.',
    story:'Florin’s sister Midge appears at the sill in a pair of vast round goggles. She’s spent six of her seven years teaching the young folk how to go past a window sideways. Some of her pupils had never before seen a person standing still.'
  },{
    id:'ring',name:'The wheelwright',layout:'12/b32/1d/4',weather:'1223 4311/3243 2124/1442 1224',cut:'AB/:A',star:24,law:'ring',
    note:'The edges touch. A group can reach right across the diagram, even to catch a window.',
    story:'Emery makes wheels here for the sheer pleasure of touching something that goes back round again. She drives a pin into each spoke she finishes and hangs her washing up to dry. From any distance it looks like a mill.'
  },{
    id:'well',name:'Rain Well',layout:'a1/2c/43/4d',weather:'2314 2241/1324 3234/4123 4111',cut:'+BC/+B',star:24,law:'rise',
    note:'The world turns over. After each load lands, reverse each whole shaft before checking for matches. Later chains settle normally.',
    story:'The well has been draining upwards the whole time. An old brass tube connects it to the baths above. Daude puts a hand under the jet. Water so cold it hurts. A glassful will buy a person a bed for the night up there.'
  },{
    id:'chapel',name:'The fourth choir',layout:'c2/31/3*/2a',weather:'1324 3122/1334 2124/3314 2131',cut:'C-A/HB~B/C',star:25,law:'fours',
    note:'Here it takes four equal weights to vanish. The glass star takes the smallest number that touches it in a match.',
    story:'They come and go by holding onto the long embroidered cloth that runs over the altar. Each kneeler adds a little more. A girl unpicks the first panel for you. In it a flock of pale gulls balances on a flight of stairs.'
  },{
    id:'bell',name:'Number Fourteen',layout:'a2/1b/3c/1d',weather:'4231 1234/1234 3421/2314 2143/1243 1423',cut:'A/B-C',star:30,
    note:'Four windows in the same house. Daude asks you to open every one before she steps inside.',
    story:'It’s a house the size of Daude, all the shelves within her reach. Through the lowest window you see a leg of mutton hanging on a hook. She looks at it a very long time.\n\nShe takes a rolled plan out of the cutlery drawer. It shows where the other end of every downpipe in the city ought to run. They all stop just short of Gull Lane.\n\n“Now we know how to give them a choice,” she says. “Where to put their feet.”'
  }
]
const site=id=>streets.find(s=>s.id===id)
export const settled=f=>['soap','broth','class','ring'].filter(id=>f.routes[id]).length
export function unlocked(f,s){
  if(s.id==='door')return true
  if(!f.routes.door)return false
  return s.id==='bell'?settled(f)>=3:s.id==='well'||s.id==='chapel'?settled(f)>=1:true
}
function begin(s){
  return {id:s.id,cols:stack(s.layout),reed:freshReed(),cuts:[],loads:[0,0,0,0],combo:0,help:'',audit:false}
}
const wave=p=>site(p.id).weather.split('/')
const mass=p=>p.loads.reduce((a,b)=>a+b,0)
const lose=(cols,n,waves)=>roof(cols)>6?'Over the sixth sill.':windows(cols)&&n>=waves.length?'The street has gone past.':''
const explain='Adjacent groups of at least three equal weights vanish. Sides touch, corners don’t. Catch X beside any vanishing group, a beside 1s, b beside 2s, c beside 3s, d beside 4s. Keep every shaft at six or lower after the chains stop.'
function project(p){
  const s=site(p.id),waves=wave(p),n=p.cuts.length,input=waves[n].split(' ')
  const feed=p.side===n?[...lanes].map((_,i)=>input.map(row=>row[i]).join('').padEnd(4,'.')):input
  const out=run(feed,p.reed.tape),result=rain(p.cols,out,s.law)
  return {s,waves,n,feed,out,result,bad:lose(result.land,n+1,waves)}
}
export function frameScene(f){
  const p=f.drop
  if(!p)return !f.routes.door?'For seven years now everything dropped from the upper city has been raining down on Gull Lane. Daude has a diagram of the wreckage. “Clear the weights by threes and I can catch the windows.”':
    'Catch windows to open shops on the landing. '+settled(f)+'/4 trades · Number Fourteen needs three. '+Object.keys(f.routes).length+'/8 addresses. '+streets.filter(s=>f.routes[s.id]?.star).length+' gold pins. Revisit a street to beat your haul.'
  const {s,waves,n,feed,out,result,bad}=project(p)
  const texts=[
    s.name+' · Fall '+(n+1)+'/'+waves.length+' · '+windows(p.cols)+' windows left · haul '+mass(p)+'/'+s.star+' for gold. '+s.note,
    'Now　　 After\n'+diagram(p.cols,result.land),
    'In   '+show(feed)+'\n'+read(p.reed,feed,6)+'\nOut   '+show(out)+(waves[n+1]?'\nNext   '+show(waves[n+1].split(' ')):''),
    cascade(result.stages)+' · +'+result.mass+' haul · '+result.caught+' caught. '+(bad||(!windows(result.land)?'Street clear!':''))
  ]
  if(p.help)texts.push('Used '+p.help+'.')
  if(p.audit){
    texts.push('On landing\n'+diagram(result.raw))
    result.stages.forEach((st,i)=>texts.push('After '+(i+1)+' · '+st.groups.join(' + ')+'\n'+diagram(st.land)))
  }
  return texts.join('\n\n')
}
function finish(c,p){
  const {f}=c,s=site(p.id),old=f.routes[p.id],star=mass(p)>=s.star
  if(!old){
    c.xp('heart',2);c.give('coin',4)
    c.mark(s.id,'Caught '+s.name+' in the fall')
    if(s.id==='chapel')c.give('loomGulls')
    if(s.id==='well')c.give('loomGlass')
    if(s.id==='bell')c.give('loomPipe')
    c.log(s.story)
  }else c.log('In the reflection the street goes by again. You pin up the new figures.')
  if(star&&!old?.star){c.give('coin',6);c.xp('craft',2);c.log('Daude adds a gold pin by the name of the street. Six coins from the porters.')}
  const high=!old||mass(p)>old.mass
  f.routes[s.id]={mass:high?mass(p):old.mass,star:star||!!old?.star,combo:Math.max(p.combo,old?.combo||0),
    cuts:!p.help&&high?p.cuts:(old?.cuts||null)}
  if(streets.every(st=>f.routes[st.id]?.star)&&c.mark('pins','Took gold at all eight windows')){
    c.give('loomMedal');c.log('Eight pins make a star. The porter who fits it to your hat has to stand on a stool.')
  }
  f.drop=null;f.undo=[]
}
function snapshot(f) {
  f.undo.push(JSON.parse(JSON.stringify(f.drop)))
}
// All tactics are optional and reversible. No carried goods consumed.
function help(c,add,p){
  const {f}=c
  if(p.help)return
  function option(id,label,hint,fn){
    add(id,label,{group:'One intervention per street',hours:0,hint},()=>{
      snapshot(f);p.help=label;fn();p.reed.panel=''
    })
  }
  if(f.routes.soap||c.done('mask:washer')||c.rank('craft')>=4)for(let i=0;i<4;i++){
    const v=p.cols[i].at(-1)
    if(!v||!('1234*'.includes(v)))continue
    option('shave'+i,'Shave '+v+' from '+lanes[i],f.routes.soap?'Nin’s razor.':c.done('mask:washer')?'Window washer’s trick.':'Craft 4.',()=>{
      p.cols[i]=p.cols[i].slice(0,-1);c.log('The top of the shaft comes away as cleanly as a curl of butter.')
    })
  }
  if(f.routes.broth)option('flip','Turn the pot over','Invert all four stacks before the rain.',()=>{
    p.cols=p.cols.map(col=>[...col].reverse().join(''));c.log('Barley shows you how to toss a house in the air and catch it by the handle.')
  })
  if(f.routes.ring)option('wheel','Roll all shafts right','D becomes A. The others shift one place to the right.',()=>{
    p.cols.unshift(p.cols.pop());c.log('Emery moves the catch one tooth round.')
  })
  if(f.routes.class||c.state.bag.maskHook)option('hook','Pull windows up a place','Each window rises through one weight or star.',()=>{
    p.cols=p.cols.map(s=>s.replace(/([Xabcd])([1234*])/g,'$2$1'));c.log('A wire twangs. You hear a chair fall over.')
  })
  if(c.state.bag.clothGlider)option('wing','Turn this fall sideways','Kit’s long wings turn shafts A through D into four rows read from the left.',()=>{
    p.side=p.cuts.length;c.log('You hold the wing crosswise under the mouths of the chutes. Instead of falling through it, the weights slide off the left edge.')
  })
}
export function frame(c,add){
  const {f}=c,p=f.drop
  if(!p){
    for(const s of streets){
      if(!unlocked(f,s))continue
      const result=f.routes[s.id]
      add('street'+s.id,s.name+(result?.star?' · gold':''),{hours:0,group:result?'Revisit':'Falling streets',
        hint:result?'Best '+result.mass+'/'+s.star+' · longest chain '+result.combo+'. '+(result.star?'Practice only.':'6 coin for gold.'):
          s.note},()=>{
        f.drop=begin(s);f.undo=[];c.log(s.note)
      })
    }
    return
  }
  const {s,n,feed,result,bad}=project(p)
  add('drop','Let the weights fall',{disabled:bad?bad+' Change the cut or wind back.':'',hint:'The whole load settles before matching. Keep the cut for the next fall.'},()=>{
    snapshot(f)
    p.cuts.push([...p.reed.tape]);p.cols=result.land;p.combo=Math.max(p.combo,result.depth)
    p.loads=merge(p.loads,result.loads);p.reed.panel=''
    c.log(cascade(result.stages)+'. '+result.caught+' caught. Haul '+mass(p)+'.')
    if(!windows(p.cols))finish(c,p)
  })
  if(f.undo.length)add('wind','Wind back one move',{hours:0,hint:'Undo a fall or intervention. Time stays spent.'},()=>{
    f.drop=f.undo.pop();c.log('You bring the window back under the chalk mark.')
  })
  add('quit','Leave this attempt',{hours:0,hint:'Discard this layout. Use the stairs to keep it for later.'},()=>{
    f.drop=null;f.undo=[];c.log('The houses go round again. They will be here when you come back.')
  })
  editor(c,add,p.reed,feed,6)
  if(p.reed.panel)return
  help(c,add,p)
  add('diagram',p.audit?'Fold away the landings':'Show every landing',{hours:0,group:'Underframe',hint:'Preview the whole chain one match at a time.'},()=>{
    p.audit=!p.audit;c.log(p.audit?'You unroll the section through the street.':'You roll up the section.')
  })
  add('rules','Read the chalk marks',{group:'Underframe',hours:0},()=>c.log(explain+'\n\nWeights stack from the bottom in their own shaft. Dots drop out. The full delivery lands before any groups go. The haul counts all weights cleared this visit. For a gold pin you may need to delay catching the last window.'))
  add('hand','Study an old rescue',{group:'Underframe',hours:0,hint:'Show a complete route from the original layout.'},()=>{
    const list=path=>path.map((t,i)=>(i+1)+'. '+ink(t)).join(' / ')
    c.log('Replace the whole cut at each step. From the beginning, without help: '+list(s.cut.split('/').map(parse))+
      (f.routes[p.id]?.cuts?'\nYour saved rescue: '+list(f.routes[p.id].cuts):''))
  })
}
