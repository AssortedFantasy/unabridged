import {species,names,hearts,frames,blushes,moves,stats} from './book.mjs'

export const box='mothHouse'
export const size=f=>Object.keys(f.album).length
export const pet=(f,id=f.eye)=>f.pets[id]
export const row=p=>species[p.kind].frame
export const note=p=>species[p.kind].heart
export const tag=p=>p.name+' · '+species[p.kind].name
export const party=f=>f.team.map(id=>pet(f,id))
export const home=f=>{f.page='house'}
export const studs=f=>Object.values(f.pets).filter(p=>!p.away)
export const life=p=>stats[row(p)][0]+2*p.rank+2*p.drill[0]+(p.blush===2?4:0)
export const speed=p=>stats[row(p)][1]+p.drill[2]+Number(p.blush===4)
export const pedigree=p=>frames[row(p)]+' ('+frames[p.hidden[0]]+') / '+hearts[note(p)]+' ('+hearts[p.hidden[1]]+')'
export const book=p=>[...new Set(['f'+row(p),'a'+note(p),'s'+p.kind,...(p.lesson?[p.lesson]:[])])]
export const appraise=p=>tag(p)+' · rank '+p.rank+' · '+hearts[note(p)]+' '+frames[row(p)]+' · '+life(p)+' life, '+p.drill[1]+' power, '+speed(p)+' speed'
export const program=['Vitality','Power','Speed']
const thresholds=[2,5,9,14,20]
export function learn(c,p,n) {
  p.growth+=n
  while(p.growth>=thresholds[p.rank]){
    p.rank++
    c.log(p.name+' grows into rank '+p.rank+'. '+(p.rank===5?'An old hand now.':'') )
  }
}
export const fatigue=(c,p)=>Math.max(0,p.sleep-c.hour)
export function addPet(c,kind,blush,extra={}) {
  const f=c.f,s=species[kind],id=++f.serial,name=c.pick(names[blush])+' '+id
  const p=f.pets[id]={id,name,kind,blush,growth:0,rank:0,hidden:[s.frame,s.heart],
    drill:[0,0,0],sleep:0,lesson:'',parents:[],generation:0,away:'',origin:'wild',...extra}
  f.eye=id
  if(f.team.length<3)f.team.push(id)
  const novel=!f.album[kind]
  f.album[kind]=(f.album[kind]||0)+1
  if(novel){
    c.xp('lore')
    c.log(s.name+' joins the field book. '+s.study)
    if(size(f)===12)c.mark('twelve','Knew a dozen ways of dreaming')
    if(size(f)===36){c.give('mothHour');c.mark('album','Completed the thirty-six portraits of sleep')}
  }
  c.log('Welcome, '+name+'. '+blushes[blush]+'.'+(f.team.includes(id)?' Joins your team.':' Waiting in the loft.'))
  return p
}
export function wake(c,add,p) {
  if(!fatigue(c,p))return
  add('wake','Wake '+p.name,{group:'Care',hours:0,cost:{bread:1},hint:'Refresh immediately.'},()=>{
    p.sleep=c.hour;c.log('A small, urgent nose appears from under the sheet. The rest follows the smell of toast.')
  })
}
export function show(f,where){f.page=where;f.leaf=0}
export function option(c,add,id,label,to,fn=null,hint='',disabled='',group='Moth House') {
  add(id,label,{group,hours:0,hint,disabled},()=>{
    show(c.f,to)
    if(fn)fn()
    c.log(label+'.')
  })
}
export function list(c,add,xs,draw) {
  const f=c.f,n=Math.min(Math.max(0,xs.length-1),f.leaf),start=n-n%6
  for(const item of xs.slice(start,start+6))draw(item)
  const turn=(label,page)=>add('leaf'+page,label,{group:'Pages',hours:0},()=>{
    f.leaf=page;c.log('You turn to page '+(page/6+1)+'.')
  })
  if(start)turn('Previous six',start-6)
  if(xs.length>start+6)turn('Next six',start+6)
}
export const nap=(c,p,h)=>{p.sleep=c.hour+h}
export function bedroom(c,add) {
  const f=c.f,p=pet(f)
  if(f.page==='loft'){
    const xs=studs(f).filter(a=>f.filter<0||row(a)===f.filter).reverse()
    list(c,add,xs,a=>option(c,add,'pet'+a.id,tag(a),'care',()=>{f.eye=a.id},
      appraise(a)+(f.team.includes(a.id)?' · team':'')+(fatigue(c,a)?' · sleeps '+fatigue(c,a)+'h':''),'','Loft'))
    for(let i=-1;i<6;i++)if(i!==f.filter)
      option(c,add,'line'+i,i===-1?'Show all':frames[i]+'s','loft',()=>{f.filter=i},'','','Filter by frame')
  }
  if(f.page==='care'){
    wake(c,add,p)
    const active=f.team.includes(p.id)
    if(!active)for(let i=0;i<Math.min(3,f.team.length+1);i++){
      if(f.team.length<3&&i>0)continue
      const old=pet(f,f.team[i]),append=f.team.length<3
      option(c,add,'take'+i,append?'Join the team':'Replace '+old.name,'care',()=>{
        if(append)f.team.push(p.id)
        else f.team[i]=p.id
      },'Team order sets the opening battler.')
    }
    if(active&&f.team.length>1){
      if(f.team[0]!==p.id)option(c,add,'lead','Lead the team','care',()=>{f.team=[p.id,...f.team.filter(i=>i!==p.id)]})
      option(c,add,'bench','Leave the team','care',()=>{f.team=f.team.filter(i=>i!==p.id)})
    }
    option(c,add,'train','Visit the exercise yard','train')
    option(c,add,'lessons','Copy a signature','lessons',null,'Study a species already in the field book. Replaces the extra lesson only.')
    option(c,add,'parent','Choose a partner','partner',null,'Both parents must be awake and at least rank 1.',f.egg?'An egg is already on the quilt':'')
    if(p.blush!==4)add('polish','Polish a bright scale',{hours:1,cost:{mothDust:1},hint:'Change temperament to Bright (+1 speed).'},()=>{
      p.blush=4;c.log('A speck of silver gains six long legs. It trots across the bridge of the nose and stops just between the eyes.')
    })
    option(c,add,'nextpet','Choose another familiar','loft',()=>{f.filter=-1})
  }
  if(f.page==='train'){
    wake(c,add,p)
    const wait=fatigue(c,p)?'Sleeping '+fatigue(c,p)+'h':''
    for(const [i,name]of program.entries()){
      const n=p.drill.reduce((s,k)=>s+k,0)
      add('drill'+i,name+' · '+p.drill[i]+'/2',{hours:2,disabled:wait||(n===4?'Four lessons assigned':p.drill[i]===2?'At limit':''),
        hint:['+2 life','+1 damage on each direct hit','+1 speed'][i]+'. Earn 2 growth. Sleeps 2h afterwards.'},()=>{
        p.drill[i]++;learn(c,p,2);nap(c,p,4);c.xp(['heart','blade','guile'][i])
        c.log([
          'You follow the milk cart at a steady trot, greeting each householder by name. At the last door the two of you are still breathing easily.',
          'You make little targets out of yesterday’s bad news. By noon the yard is knee deep in confetti.',
          'The dogleg between the drying sheets proves the hardest. On the last pass you have to let go of the lead.'
        ][i])
      })
    }
    add('picnic','Walk to the toll gate',{hours:3,hint:'Two growth, no drill or fatigue.',disabled:wait||(p.rank===5?'Fully grown':'')},()=>{
      learn(c,p,2);c.xp('wild')
      c.log('You count the twilight wagons going by. '+p.name+' counts the sandwiches. There is a small difference of opinion about the last one.')
    })
    if(p.drill.some(Boolean))add('reset','Unlearn exercises',{hours:1,hint:'Clear all four exercise slots. Keep rank.'},()=>{
      p.drill=[0,0,0];c.log('You let the lead go slack and walk wherever the little feet decide to take you.')
    })
    option(c,add,'care','Back to '+p.name,'care')
  }
  if(f.page==='lessons'){
    list(c,add,species.filter(s=>f.album[s.id]&&p.kind!==s.id&&p.lesson!=='s'+s.id),s=>{
      const id='s'+s.id
      add('copy'+s.id,moves[id].name+' · '+s.name,{hours:c.rank('lore')>=5?1:2,cost:s.heart===4&&f.imprints.includes(4)?{}:{mothDust:1},group:'Copy a signature',hint:describeMove(id)},()=>{
        p.lesson=id;show(f,'care');c.xp('lore',2)
        c.log('A portrait climbs out of the field book and goes through the movements slowly, with pauses for your pupil to catch up.')
      })
    })
    option(c,add,'care','Back to '+p.name,'care')
  }
}
export function profile(c) {
  const f=c.f,p=pet(f)
  if(f.page==='loft')return studs(f).length+' in residence. '+(f.filter<0?'All frames':frames[f.filter]+'s')+'. Choose a familiar to train, breed or change your team.'
  if(f.page==='lessons')return 'Copy a fourth move from a species in your field book. Get dust by visiting wild dreams or working at the house.'
  return appraise(p)+'. '+blushes[p.blush]+'. '+(fatigue(c,p)?'Sleeping '+fatigue(c,p)+'h. ':'Awake. ')+
    (p.rank<5?p.growth+'/'+thresholds[p.rank]+' growth. ':'Fully grown. ')+
    'Exercises '+p.drill.reduce((a,b)=>a+b,0)+'/4.\n\n'+
    (f.page==='train'?'Each rank adds 2 life. Exercises also work on fully grown familiars.':
    pedigree(p)+' · hidden traits in brackets. '+(p.stamped?'Patent blocks breeding. Petition in the Pattern Rooms. ':'')+
    (p.parents.length?'Generation '+p.generation+' from '+p.parents.map(i=>pet(f,i).name).join(' and ')+'. ':p.origin+'. ')+
    species[p.kind].study+'\n\n'+book(p).map(id=>moves[id].name+' · '+describeMove(id)).join('\n'))
}

// Keep move labels and resolver in agreement. No saved closures.
export const effects=line=>[...line.matchAll(/([a-z])(\d*)/g)].map(([,k,n])=>[k,+n||1])
const text={h:'hit',p:'pierce',b:'venom',a:'sweep',m:'heal',w:'ward',r:'heal team',t:'thorns',d:'drain',q:'focus',x:'pin',z:'daze'}
export const gloss=line=>effects(line).map(([k,n])=>({f:'force swap',c:'cleanse'}[k]||text[k]+' '+n)).join(', ')
export function describeMove(id) {
  const m=moves[id]
  return m.cost+' focus · speed +'+m.speed+' · '+gloss(m.base)+'. Eat '+hearts[m.eat]+' for '+gloss(m.bonus)+'. Leave '+hearts[m.emit]+'.'
}

