import {league,clubs,team,full,region,targets} from './people.mjs'
import {kick,skies,laws,stars,box,merge,worth} from './field.mjs'
import {fixture,autoShots,winner,prepare} from './tactics.mjs'
import {fitRoad,tourResult} from './road.mjs'
import {prelude,noiseResult,developments} from './pit.mjs'
import {drumFinish} from './gantry.mjs'

export const yard='arenaYard',pitch='arenaRing'
export const medals={
  fry:{label:'Frying Pan',law:'sparks',entrants:['us','tea','post','salt'],cash:6,
    prize:'A very heavy pan. Every school dinner since the founding of the league has left a little of itself on the bottom.'},
  wire:{label:'High Wire Cup',law:'long',entrants:['us','eels','ice','glass','crown','law','post','bones'],cash:12,
    prize:'The prize comes down on a string. A little boy halfway up the tallest ladder you’ve ever seen waves as he lets go.'},
  works:{label:'Foundry Shield',law:'gale',entrants:['us','brass','bones','law'],cash:10,
    prize:'At the foot of the shield, four thousand signatures. The entire night shift paid a penny each to have it made.'},
  past:{label:'Cup of Yesterday',law:'plain',entrants:['us','night','glass','crown'],cash:20,
    prize:'You turn the cup over. Under your new inscription, a hollow just the shape of a smaller hand. Your great-grandchild held this cup first.'}
}
export const weathers=Object.keys(skies)
export function locked(f,k){
  if(k==='wire'&&f.games<2)return 'Play two fixtures.'
  if(k==='works'&&!f.verdict)return 'Settle with the whistle maker in the back room.'
  if(k==='past'&&!f.titles&&!f.cups.wire)return 'Win the league or the High Wire Cup.'
  return ''
}
function shuffle(c,arr){
  const a=arr.slice()
  for(let i=a.length-1;i>0;i--){const j=c.rand(i+1);[a[i],a[j]]=[a[j],a[i]]}
  return a
}
export const points=x=>3*x.w+x.d-x.penalty
export function table(s){
  return Object.values(s.clubs).sort((a,b)=>points(b)-points(a)||(b.for-b.against)-(a.for-a.against)||b.for-a.for||a.lot-b.lot)
}
export function standings(f,s){
  return 'Pts · W D L · scored–allowed\n'+table(s).map((x,i)=>(i+1)+'. '+team(x.id,f)+' '+points(x)+' · '+[x.w,x.d,x.l].join(' ')+' · '+x.for+'–'+x.against+(x.penalty?' (−'+x.penalty+')':'')).join('\n')
}
export function chart(f){
  const season=f.season
  const scorers=Object.entries(season.lines).sort((a,b)=>b[1].points-a[1].points||b[1].assists-a[1].assists)
  return scorers.slice(0,8).map(([id,b],i)=>(i+1)+'. '+full(id)+' · '+team(season.affiliation[id],f)+' · '+b.points+' points, '+b.goals+' goals, '+b.assists+' assists').join('\n')||'The first results will appear here.'
}
export function openLeague(c){
  const f=c.f
  const order=['us',...shuffle(c,league.slice(1))],schedule=[]
  // Fixed pivot and rotating partners generate the seven perfect matchings.
  for(let i=0;i<7;i++){
    const pairs=[]
    for(let j=0;j<4;j++){
      const pair=[order[j],order[7-j]]
      if((i+j+f.year)%2)pair.reverse()
      pairs.push(pair)
    }
    schedule.push({pairs,sky:c.pick(weathers),scores:[]})
    order.splice(1,0,order.pop())
  }
  f.year++
  const rows=shuffle(c,league).map((id,lot)=>[id,{id,lot,w:0,d:0,l:0,against:0,for:0,penalty:0}])
  f.season={clubs:Object.fromEntries(rows),schedule,round:0,lines:{},affiliation:{},place:0,forfeits:0}
  if(f.dock){f.season.clubs.us.penalty=f.dock;f.dock=0}
  c.log('Year '+f.year+'. The fixture clerk lifts eight boots from the drum. One by one, a pair of folded socks in each. “The boy who usually brings the balls has gone to get married.”')
}
export function openCup(c,key){
  const f=c.f,m=medals[key]
  const rivals=key==='past'?m.entrants.slice(1):shuffle(c,m.entrants.slice(1))
  f.cup={key,bracket:['us',...rivals],played:[],sky:c.pick(weathers)}
  c.log(m.label+'. The cards for each round go under glass, face up. Whoever beats you takes your place in the draw.')
}
export function next(f,type){
  if(type==='league'){
    const s=f.season
    if(!s||s.place)return
    const now=s.schedule[s.round]
    return {type,away:now.pairs[0][1]==='us',id:now.pairs[0].find(k=>k!=='us'),law:'plain',sky:now.sky,playoff:false}
  }
  if(type==='cup'&&f.cup){
    const r=f.cup
    return {type,away:false,id:r.bracket[1],sky:r.sky,law:medals[r.key].law,playoff:true}
  }
}
function collect(s,g){
  const win=winner(g)
  for(const i of [0,1]){
    const club=s.clubs[g.ids[i]]
    club[win<0?'d':win===i?'w':'l']++
    club.for+=g.score[i];club.against+=g.score[1-i]
    if(!g.forfeit)for(const x of g.teams[i])if(x.box.games){
      merge(s.lines[x.id]??=box(),x.box)
      s.affiliation[x.id]=g.ids[i]
    }
  }
}
function endSeason(c){
  const f=c.f,s=f.season,rows=table(s)
  s.place=1+rows.findIndex(x=>x.id==='us')
  const champion=rows[0].id,lead=Object.entries(s.lines).sort((a,b)=>b[1].points-a[1].points||b[1].assists-a[1].assists)[0]
  const top=full(lead[0])+' · '+lead[1].points
  f.history.unshift('Year '+f.year+' · '+team(champion,f)+' · finished '+s.place+' · top scorer '+top)
  f.history.length=Math.min(12,f.history.length)
  c.log('Year '+f.year+' ends. '+team(champion,f)+' win the league. You finish '+s.place+' of eight. Golden Ladle to '+top+'.')
  const played=7-(s.forfeits||0),purse=Math.floor((12-s.place)*played/7),marks=Math.floor(3*played/7)
  if(purse)c.give('coin',purse)
  f.marks+=marks
  c.log('League dividend for '+played+' completed fixtures · '+purse+' coin and '+marks+' club marks.')
  if(s.affiliation[lead[0]]==='us'){
    c.mark('ladle','Brought the Golden Ladle home')
    c.give('arenaLadle');f.ladles++
    c.log('The top scorer gets the first taste of soup for the next year. The dressing room applauds much louder than it did for the champions.')
  }
  if(champion==='us'){
    f.titles++;c.give('gem');c.mark('champion','Won the Sorrel League')
    c.log('A wheelwright takes the smallest wheel off your travelling house. On the inside, where it will meet the road, he cuts the names of the champions. There will be a match report in every puddle on the steppe.')
  }else{
    f.revenge=champion
    c.log('At the next social the champions leave a white glove on your seat. They’ll come for a challenge whenever you send it back.')
  }
}
function leagueResult(c,g){
  const s=c.f.season,row=s.schedule[s.round]
  if(g.forfeit)s.forfeits=(s.forfeits||0)+1
  collect(s,g)
  row.scores.push(g.away?g.score.slice().reverse():g.score.slice())
  for(const pair of row.pairs.slice(1)){
    const other=fixture(c,c.f,pair,{sky:row.sky})
    collect(s,other)
    row.scores.push(other.score)
  }
  s.round++
  if(s.round===7)endSeason(c)
}
export function bracket(f){
  const r=f.cup
  const pairs=[]
  for(let i=0;i<r.bracket.length;i+=2)pairs.push(team(r.bracket[i],f)+' v '+team(r.bracket[i+1],f))
  return medals[r.key].label+' · '+(pairs.length===1?'Final':pairs.length===2?'Semifinals':'Quarterfinals')+'\n'+pairs.join('\n')+
    (r.played.length?'\n\nPrevious rounds\n'+r.played.join('\n'):'')
}
function cupResult(c,g){
  const f=c.f,r=f.cup,m=medals[r.key]
  const lost=winner(g)!==0
  const makeRound=(draw,ours)=>{
    const next=[]
    for(let i=0;i<draw.length;i+=2){
      const match=i===0&&ours?ours:fixture(c,f,draw.slice(i,i+2),{sky:r.sky,law:m.law,playoff:true})
      if(winner(match)<0)autoShots(c,match)
      next.push(match.ids[winner(match)])
      r.played.push(team(match.ids[0],f)+' '+match.score.join('–')+' '+team(match.ids[1],f)+(match.pens?' · pens '+match.pens.score.join('–'):''))
    }
    r.sky=c.pick(weathers)
    return next
  }
  r.bracket=makeRound(r.bracket,g)
  if(!lost&&r.bracket.length>1)return
  while(r.bracket.length>1)r.bracket=makeRound(r.bracket)
  f.cupHistory=[m.label+' · '+team(r.bracket[0],f),...r.played]
  f.cup=null
  if(lost){c.log('Your run ends. '+team(r.bracket[0],f)+' lift the '+m.label+'.');return}
  f.cups[r.key]=(f.cups[r.key]||0)+1;f.marks+=3
  c.give('coin',m.cash);c.mark(r.key,'Lifted the '+m.label);c.log(m.prize)
  if(r.key==='works')c.give('arenaBoots')
  if(r.key==='past'){c.give('arenaWatch');c.give('gem')}
}

export function startGame(c,ticket){
  const f=c.f,{id,type}=ticket,r=clubs[id]
  const g=f.match=kick(c,f,['us',id],ticket)
  g.type=type;f.food=false
  if(f.verdict==='alarm'&&type==='league')g.read++
  if(['band','both'].includes(f.pledge))g.surge[0]++
  if(type==='benefit')g.score[1]=2
  if(f.verdict==='rig'&&f.rig>0&&type!=='scrub'){
    g.crowd[0]+=10;f.rig--
    c.log('The bandmaster’s man has switched the whistle. Their attacks lose another 10%.')
  }
  if(type==='duel'){g.surge[0]++;g.crowd[1]+=5}
  if(type==='road')fitRoad(c,g)
  prepare(c,g);c.move(pitch)
  const welcome=prelude(c,g)
  if(welcome)c.log(welcome)
  c.log((ticket.away?r.ground+' ':'')+r.song+' '+laws[ticket.law][0]+'. '+skies[ticket.sky][1]+' '+(g.side?r.name:f.title)+' open.')
}
function record(f,g){
  const rival=g.ids[1],won=winner(g)===0,draw=winner(g)<0
  const r=f.rivals[rival]??={w:0,d:0,l:0,for:0,against:0,feud:0,bond:false,crown:false,run:0}
  r[draw?'d':won?'w':'l']++
  r.for+=g.score[0];r.against+=g.score[1]
  r.run=draw?0:won?Math.max(0,r.run)+1:Math.min(0,r.run)-1
  r.feud=Math.min(9,r.feud+1+Number(Math.abs(g.score[0]-g.score[1])<=2)+Number(g.teams[0].some(x=>x.box.fouls>0)))
  f.recent.unshift(clubs[rival].name+' · '+g.score.join('–')+(g.pens?' p '+g.pens.score.join('–'):'')+' · '+g.type)
  f.recent=f.recent.slice(0,8)
  f.streak=won?f.streak+1:0
  f.best=Math.max(f.best,f.streak)
  return r
}
function updatePlayers(c,g){
  const f=c.f
  f.sore={}
  for(const x of g.teams[0]){
    if(!x.box.games)continue
    const k=x.id,b=f.lines[k]??=box()
    merge(b,x.box)
    if(x.wear>1&&!['clinic','both'].includes(f.pledge))f.sore[k]=1
    const r=region[k]
    if(r&&!f.stories[k]&&b[r.goal]>=targets[r.goal]){
      f.stories[k]=true;f.drills+=3
      c.log(r.success+' Three extra drills.')
    }
  }
  const m=stars(g.teams[0])[0]
  f.mvp[m.id]=(f.mvp[m.id]||0)+1
  if(m.id==='me')c.mark('captain','Player of the day at the wheel')
  return full(m.id)+' · '+m.box.points+' points, '+m.box.assists+' assists, '+m.box.stops+' stops'
}
export function finish(c){
  const f=c.f,g=f.match,won=winner(g)===0,draw=winner(g)<0,vs=clubs[g.ids[1]]
  const r=record(f,g)
  f.last=g;f.match=null;f.screen='final'
  if(!g.road)c.move(yard)
  f.headline=''
  if(!g.forfeit){
    f.headline=updatePlayers(c,g)
    f.games++;f.wins+=Number(won)
    const exhibition=g.type==='scrub'
    const gates=exhibition?1:won?3:2
    f.marks+=gates;f.drills+=exhibition?1:2
    if(!exhibition)c.give('coin',won?3:draw?2:1)
    c.xp(f.role==='player'?'heart':'guile',won?2:1)
    c.log((won?'Win':draw?'Draw':'Loss')+' against '+vs.name+' · '+g.score.join('–')+(g.pens?' · penalties '+g.pens.score.join('–')+(g.pens.fair!=null?' · fair play decides':''):'')+'. '+gates+' club marks. '+(exhibition?1:2)+' drills.')
    if(g.type==='duel'&&won&&!r.crown){
      r.crown=true;f.scarves++
      c.give('arenaScarf');c.log('A runner from the rival terrace ties the end of a scarf to your wrist, tight enough to feel a heartbeat on the other side.')
      if(f.scarves>=4)c.mark('derby','Four rival ends sang your name')
    }
    if(g.type==='duel'&&f.revenge===vs.id&&won){f.revenge='';f.drills+=4;c.log('The white glove goes back. Four extra drills for beating the league holders.')}
    if(r.feud>=3&&!r.crown&&g.type!=='duel')c.log(vs.name+' challenge you to a scarf match. Look under Rival stands.')
    developments(c,g)
  }else c.log('The club surrenders the match. No gate receipts.')
  noiseResult(c,g)
  if(g.type==='league')leagueResult(c,g)
  if(g.type==='cup')cupResult(c,g)
  if(g.road)tourResult(c,g)
  if(g.type==='drum'&&!g.forfeit)drumFinish(c,g,won)
}

