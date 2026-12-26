import {body,figures,hot,places,line} from './body.mjs'

// Each judge watches a point on the living horse, not necessarily its head.
// The chalk course saves the player's own choice of judges, one per figure.
export const courses=[
  ['The four corners','h0 h2 h8 h6 h3',8,'Kit cups your ears for that first terrific crash. By the time you get back to Bed she is riding hands free.','bonfireRibbon'],
  ['The bishop’s backwards hunt','t1 h6 t5 h0 t8 h3',13,'Three men run straight through a privet hedge to see us come in forwards. The bishop who gave his name to the race had his saddle on the wrong way round.','bonfireSpur'],
  ['The girdle of fire','f5 f1 b8 f6 t0 h3',16,'With the wet skirt steaming on our backs we roar the short distance home. “We were beautiful,” Kit says. “Aren’t we beautiful?”','bonfireGirdle'],
]
export const post=k=>({h:'teeth',t:'tail',b:'belly',f:'teeth, hot belly'}[k[0]]+' at '+places[k[1]])
export const clears=(p,r)=>r[0]==='h'?p[0]===r[1]:r[0]==='t'?p.at(-1)===r[1]:r[0]==='b'?p.slice(1,-1).includes(r[1]):hot(p)&&p[0]===r[1]
export function raceScene(f){
  const r=f.race
  if(!r)return ''
  return (r.idx===3?'Kit’s chalk course':courses[r.idx][0])+' · '+r.n+' of '+r.par+' figures\n'+r.rest.map(post).join(' → ')+(r.jump?'\nOne flying diagonal left.':'')
}
export function judge(c){
  const f=c.f,r=f.race
  if(!r)return
  r.n++
  if(clears(f.path,r.rest[0])){
    r.rest.shift()
    c.log(r.rest.length?'A white cloth goes up. Next · '+post(r.rest[0])+'.':'The last white flag!')
  }
  if(!r.rest.length||r.n>=r.par){
    const j=r.idx
    if(r.rest.length)c.log('They drop the tape. The children have to clear the crowd from the track for another attempt. You can run again straight away.')
    else {
      const first=!f.best[j]&&(j!==3||!c.done('bonfire:chalk'))
      const record=!f.best[j]||r.n<f.best[j]
      c.log('Home in '+r.n+' figures.'+(record?' A new record.':' Record · '+f.best[j]+'.'))
      if(record)f.best[j]=r.n
      if(j===3&&first){
        c.log('Kit holds up your chalk plan. “Now I want you to teach me how to beat you.” You ride back to the start in the barrow together.')
        c.give('coin',6)
        c.mark('chalk','Won a race on a course of your own')
      } else if(first){
        c.log(courses[j][3])
        c.give(courses[j][4])
        c.xp('wild',2)
        if(f.best.slice(0,3).every(Boolean)){
          c.mark('races','Rode all three races with Kit')
          c.log('A curl of paper tied with a ribbon. Kit’s will. She leaves the Bed to the dog, the dog to three families in succession and the village racecourse to you. You can draw your own track in chalk.\n\n“Now?”\n\n“When I’m dead, you bloody fool. But you can practise now.”')
        }
      }else if(record&&j!==3){c.give('coin',2);c.log('Two pennies from the judge.')}
    }
    finish(f)
  }
}
function finish(f){
  f.path=f.race.before; f.race=null
}
export function chalkScene(f){
  return 'Write a course with one judge per figure. Land and choose whether they watch teeth, tail or belly. Finish writing after 4 to 12 judges. In the actual race you will have as many moves as you took, plus one.\n\n'+(f.chalk.notes.map(post).join(' → ')||'No judges yet.')
}
function draw(c,add){
  const f=c.f,s=f.chalk,opts={hours:0,group:'Chalk'}
  if(s.mark){
    const p=f.path
    for(const code of ['h'+p[0],'t'+p.at(-1),...[...p.slice(1,-1)].map(i=>'b'+i),...(hot(p)?['f'+p[0]]:[])]){
      add('note'+code,'Watch '+post(code),opts,()=>{
        s.notes.push(code); s.mark=false
        c.log('Kit chalks a cross for '+post(code)+'.')
      })
    }
  }else{
    if(s.notes.length<12)for(const [id,q,label] of figures(f.path)){
      add(id,label,{...opts,hint:line(q)},()=>{
        s.mark=true; f.path=q
        c.log('You move the wooden horse. Kit taps the edge of the board. “Where do you want the judge?”')
      })
    }
    if(s.notes.length>=4)add('post','Post this course',{...opts,hint:'Replace any earlier chalk course and its time.'},()=>{
      f.custom=s.notes; f.best[3]=0
      f.path=s.before; f.chalk=null
      c.log('The judges run out into the street to take their places.')
    })
  }
  add('erase','Put away the chalk',opts,()=>{f.path=s.before; f.chalk=null;c.log('You wipe the slate with your cuff.')})
}
export function races(c,add){
  const f=c.f,r=f.race
  if(f.chalk){draw(c,add);return true}
  if(!f.rider)return false
  if(r){
    if(r.jump){
      const p=f.path,h=Number(p[0])
      for(let n=0;n<=8;n++){
        if(Math.abs(n%3-h%3)!==1||Math.abs(Math.floor(n/3)-Math.floor(h/3))!==1||p.slice(0,-1).includes(String(n)))continue
        const q=n+p.slice(0,-1)
        add('fly'+n,'Jump to '+places[n],{hours:0,group:'Flying cows',hint:'Once per race. '+line(q)},()=>{
          r.jump=false; f.path=q
          c.log('We go over the rooftops. A hairy underside, a star of pale milk, the shrill cry of somebody’s uncle.')
          judge(c)
        })
      }
    }
    add('stop','Leave the track',{hours:0},()=>{finish(f);c.log('Kit whistles for the dog and you go back to the dance.')})
    return false
  }
  if(f.path[0]!=='3'||f.menu)return false
  const opts={group:'Ride with Kit'}
  const tracks=f.custom?[...courses,['Kit’s chalk course',f.custom.join(' '),f.custom.length+1]]:courses
  for(const [i,[name,route,par]] of tracks.entries()){
    const posts=route.split(' ')
    add('race'+i,name+(f.best[i]?' · best '+f.best[i]:''),{...opts,hint:par+' figures. '+posts.map(post).join(' → ')},()=>{
      f.race={idx:i,n:0,rest:posts,par:par+Number(f.goose==='above'),before:f.path,jump:f.fly||false}
      f.path='341'; f.pair=''; f.steps=[]
      if(f.goose==='above')c.log('Goose will hold the tape an extra figure for luck.'); c.log('Kit spits into her palms and grips the bone. Each move counts, even turning about. Clear one flag per figure in order. Belly means between the ends. Hot means the Pyre under the belly. Your dance resumes when you finish.')
    })
  }
  if(f.best.slice(0,3).every(Boolean))add('chalk','Draw your own race',{...opts,hours:0},()=>{
    f.chalk={before:f.path,notes:[],mark:false}; f.path='341'
    c.log('Kit sets out a slate, a piece of chalk and an articulated horse of boxwood.')
  })
  return false
}

