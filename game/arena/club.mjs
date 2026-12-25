import {full,nick,build,region,targets,locals,grades,describe,traits,skillLabels,styles} from './people.mjs'
import {box} from './field.mjs'

export function pages(xs,f){return xs.slice(7*f.page,7*f.page+7)}
export function page(add,c,xs){
  const f=c.f
  for(const step of [-1,1]){
    const n=f.page+step
    if(n<0||7*n>=xs.length)continue
    add(step===-1?'prev':'next',(step===-1?'Previous':'Next')+' page · '+(n+1)+'/'+Math.ceil(xs.length/7),{group:'Pages',hours:0},()=>{
      f.page=n;c.log('Page '+(n+1)+'.')
    })
  }
}
export function link(c,add,key,label,screen=key,hint='',group='Clubhouse',action=null,disabled=''){
  add(key,label,{hours:0,group,hint,disabled},()=>{
    c.f.screen=screen;c.f.page=0
    action?.()
    c.log(label+'.')
  })
}
export const back=(c,add)=>link(c,add,'home','Return to clubhouse','home','','Navigation')
export const treasury=f=>f.marks+' club marks · '+f.drills+' drills · '+f.games+' played · '+f.wins+' won'
const row=(f,id)=>full(id)+' '+grades(build(f,id))+(f.sore[id]?' (sore)':'')
export const line=f=>'Four · '+f.line.map(nick).join(' / ')+'\nBench · '+f.bench.map(nick).join(' / ')
const bench=f=>[...f.line,...f.bench]
const roster=f=>[...bench(f),...f.roster.filter(k=>!bench(f).includes(k))]
const missing=f=>Object.keys(region).filter(k=>!f.roster.includes(k))
const experience=(f,id)=>f.lines[id]||box()
function dossier(f,id){
  const x=build(f,id),b=experience(f,id),r=region[id]
  return full(id)+' · '+describe(x)+'\n'+
    [b.games+' games',b.points+' points',b.long+' long goals',b.assists+' assists',b.stops+' stops'].join(' · ')+'\n'+
    'Shots '+b.goals+'/'+b.shots+' · passes '+b.passes+'/'+b.tries+' · '+b.catches+' caught · '+b.runs+' runs\n'+
    b.boards+' rebounds · '+b.lost+' lost · '+b.fouls+' fouls · '+(f.mvp[id]||0)+' times club star'+
    (r?'\n\n'+(f.stories[id]?r.success:r.ambition+' · '+b[r.goal]+'/'+targets[r.goal]):'')
}
function queue(f,k){return f.roster.filter(id=>id!==k&&!bench(f).includes(id)).concat(bench(f).filter(id=>id!==k&&id!=='me'))}
export function clubScene(c){
  const f=c.f
  switch(f.screen){
    case 'squad':return 'Feet / Hands / Arc / Guard. Pick a place in the four or on the bench. The first place takes restarts. Slot assignments persist between fixtures.\n\n'+line(f)
    case 'replace':return 'Replace '+row(f,f.pick)+' · swap positions or call up a reserve.\nFeet / Hands / Arc / Guard.'
    case 'staff':return treasury(f)+'\n\n'+line(f)+'\nStyle · '+styles[f.style]+(Object.keys(f.sore).length?'\nSore · '+Object.keys(f.sore).map(nick).join(', '):'')
    case 'style':return 'The assistant uses this plan when you delegate or trust the carrier. Currently '+f.style+'.'
    case 'training':return f.drills+' drills. Select an athlete for career totals, ambitions and training.\n\nFeet help running and reach, Hands help passing and catching, Arc helps shots, Guard helps defence.'
    case 'athlete':return dossier(f,f.pick)+'\n\n'+f.drills+' drills. Grades stop at 6. Add at most four grades per athlete.'
    case 'scout':return missing(f).length?treasury(f)+'\n\nTravel to a recruit’s home to sign them. Choose their place in the squad when you return. Complete a recruit’s ambition for 3 bonus drills.':'All sixteen travelling athletes signed. Check their ambitions under Training.'
    case 'store':return treasury(f)+'\n\nClub purchases stay through future seasons. Drills and marks come from finished games. Anyone overworked twice starts the next fixture on 3 breath.'+(f.food?' The next team meal is ready.':'')
  }
}
export function signings(c,add){
  const f=c.f
  for(const [id,r] of Object.entries(region)){
    if(c.at!==r.at||f.roster.includes(id))continue
    add('sign'+id,'Sign '+full(id),{group:'Chimneyball',hint:r.ask+'. '+describe(build(f,id))+' · '+r.fee+' marks.',disabled:f.marks<r.fee?'Have '+f.marks+' club marks. Earn more in games.':''},()=>{
      f.marks-=r.fee;f.roster.push(id)
      c.log(r.voice+' '+full(id)+' joins the reserves. Pick a squad place at the Wheel.')
      if(!missing(f).length)c.mark('scouts','Signed a team from sixteen lands')
    })
  }
}
export const profiles={
  runner:['Take the field as a runner',[5,4,3,3],'quick'],
  striker:['Take the field as a striker',[3,3,5,4],'high'],
  captain:['Take the field as a playmaker',[3,5,3,4],'coal'],
  coach:['Coach from the touchline',[4,4,4,3],'scout']
}
export function register(c,add,sign){
  const f=c.f
  for(const [id,[label,stats,trait]] of Object.entries(profiles)){
    add(id,label,{hours:0,hint:id==='coach'?'Control every play and choose runs for your teammates.':stats.join('/')+' · '+traits[trait][1]},()=>{
      f.joined=true;f.profile=stats.slice();f.traits.me=trait;f.role=id==='coach'?'coach':'player'
      f.line=id==='coach'?locals.slice(0,4):['me',...locals.slice(0,3)]
      f.bench=id==='coach'?locals.slice(4):locals.slice(3)
      f.roster=locals.slice()
      c.mark('signed','Joined the Sootwings');c.give('arenaBadge')
      const intro=sign(c)
      if(intro)c.log(intro)
      c.log('Maud Potts signs the contract with a foot in a bucket of ink. “Played the last sixteen years with my hands. This is how we get an extension.” She gives you the sash and six marks from the gate. “Try the Teapot first. Nice people. Not too fast.”')
    })
  }
}
function switchJob(f){
  if(f.role==='player'){
    f.role='coach'
    const all=bench(f).filter(k=>k!=='me')
    f.line=all.slice(0,4);f.bench=all.slice(4)
  }else{
    f.role='player';f.bench.unshift(f.line.pop());f.line.unshift('me')
  }
}
const facilities={
  band:['Buy the bass drum','One extra chant per game.',4,'The band has never had a drum big enough to keep all its instruments in before.'],
  seats:['Build a standing end','Visitors lose another 3% on your ground.',5,'Six new rows of steps. The nearest is so close to the pitch that Oak can borrow a pipe in a lull.'],
  board:['Buy a slate','One more read per match.',3,'A piece of the blackboard from the old schoolhouse, still carrying the marks of a valiant attempt at long division.']
}
export function clubActions(c,add){
  const f=c.f,id=f.pick
  const open=(...args)=>link(c,add,...args)
  switch(f.screen){
    case 'staff':
      open('squad','Pick the squad','squad','Swap starters and reserves.')
      open('training','Training and career stats','training','Improve grades and track ambitions.')
      open('style','Set assistant tactics','style',styles[f.style])
      open('change',f.role==='coach'?'Take the field':'Move to the touchline','staff',f.role==='coach'?describe(build(f,'me')):'Control all four athletes. Change roles freely here.','Clubhouse',()=>switchJob(f))
      open('store','Facilities and care')
      open('scout','Find recruits')
      break
    case 'squad':
      for(const [i,k] of bench(f).entries())open('slot'+i,(i%4+1)+' · '+row(f,k),'replace',traits[build(f,k).trait][1],i<4?'Starting order':'Bench',()=>{f.pick=k})
      break
    case 'replace':{
      const xs=queue(f,id)
      for(const k of pages(xs,f))open('swap'+k,row(f,k),'squad',(bench(f).includes(k)?'Exchange slots. ':'Call up. ')+traits[build(f,k).trait][1],'Available',()=>{
        const change=x=>x===k?id:x===id?k:x
        f.line=f.line.map(change);f.bench=f.bench.map(change)
      },id==='me'&&!bench(f).includes(k)?'Swap with an active runner instead.':id==='me'&&f.bench.includes(k)?'Player must start.':'')
      page(add,c,xs)
      open('squad','Back to squad')
      break
    }
    case 'style':
      for(const [k,hint] of Object.entries(styles))open('style'+k,k[0].toUpperCase()+k.slice(1),'staff',hint,'Team plan',()=>{f.style=k})
      break
    case 'scout':{
      const xs=missing(f)
      for(const k of pages(xs,f)){
        const r=region[k]
        open('look'+k,full(k)+' · '+c.place(r.at).name,'scout',r.fee+' marks. '+describe(build(f,k)),'Scout reports',()=>{f.target=k})
      }
      page(add,c,xs)
      if(f.target)open('clear','Stop tracking recruit','scout','','Clubhouse',()=>{f.target=''})
      break
    }
    case 'training':{
      const xs=roster(f)
      for(const k of pages(xs,f))open('train'+k,row(f,k),'athlete',(f.lines[k]?.points||0)+' points · '+traits[build(f,k).trait][0],'Athletes',()=>{f.pick=k})
      page(add,c,xs)
      break
    }
    case 'athlete':{
      const x=build(f,id),used=(f.work[id]||[]).reduce((a,b)=>a+b,0)
      for(const [i,name] of skillLabels.entries()){
        const price=2+used
        add('drill'+i,name+' · '+x.stats[i]+' → '+Math.min(6,x.stats[i]+1),{
          hint:'Spend '+price+' drills.',disabled:x.stats[i]>=6?'At maximum':used>=4?'Training complete':f.drills<price?'Need '+price+' drills':''},()=>{
          f.drills-=price;f.work[id]??=[0,0,0,0];f.work[id][i]++
          c.log(full(id)+' practises with a wet ball, a cold ball and a ball wrapped in bells. '+name+' improves.')
        })
      }
      if(f.stories[id]){
        const candidates=['nurse','ice','relay',region[id]&&build({...f,traits:{}},id).trait].filter(Boolean)
        for(const t of new Set(candidates))if(t!==x.trait)open('teach'+t,'Adopt '+traits[t][0],'athlete',traits[t][1],'Veteran traits',()=>{f.traits[id]=t})
      }
      open('training','Back to training')
      break
    }
    case 'store':
      for(const [k,[label,hint,n,text]] of Object.entries(facilities))if(!f[k])add(k,label,{hint:hint+' Costs '+n+' marks.',disabled:f.marks<n?'Need '+n+' club marks':''},()=>{
        f.marks-=n;f[k]=true;c.log(text)
      })
      if(!f.food)add('meal','Pack a team lunch',{cost:{bread:1},hint:'No extra breath costs for heat in your next game.'},()=>{
        f.food=true;c.log('Flue cuts the loaf into seven slices. She puts a number on each and hides her own in her cap.')
      })
      if(Object.keys(f.sore).length)add('care','Treat sore legs',{cost:{herb:1},hint:'Full starting breath next game.'},()=>{
        f.sore={};c.log('A green smear on every knee. The soreness passes.')
      })
      add('gate','Work the turnstile',{hours:2,hint:'Add 1 club mark.'},()=>{f.marks++;c.log('A boy ducks under the rail. His mother pays for the two of them and then ducks under it herself.')})
      break
    default:return false
  }
  if(f.screen!=='staff')open('staff','Team office','staff','','Navigation')
  back(c,add)
  return true
}
