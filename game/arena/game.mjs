import {full,clubs,team,styles,region} from './people.mjs'
import {skies,laws,post,total} from './field.mjs'
import {pitchScene,pitchActions,report,boardTitle} from './pitch.mjs'
import {startGame,finish,yard,pitch,next,standings,chart,medals,openLeague,openCup,bracket,locked} from './league.mjs'
import {clubScene,clubActions,link,back,treasury,line,register,signings} from './club.mjs'
import {terraceActions,terraceScene,fans} from './terraces.mjs'
import {gymActions,gymScene,academy} from './gym.mjs'
import {grounds,roadActions,roadScene,tourDoor} from './road.mjs'
import {pit,pitScene,songs,walkIn,sign,looseWhistle,clinic,shadow,verdict} from './pit.mjs'
import {liftState,liftActions,liftScene} from './gantry.mjs'

export const init=()=>({
  lift:liftState(),
  ...academy(),
  ...pit(),
  joined:false,title:'Sootwings',role:'coach',profile:[4,4,4,3],screen:'home',page:0,pick:'',target:'',rival:'',
  roster:[],line:[],bench:[],traits:{},work:{},stories:{},style:'mix',sore:{},mvp:{},lines:{},
  food:false,board:false,seats:false,band:false,marks:6,drills:0,match:null,last:null,headline:'',
  games:0,wins:0,streak:0,best:0,scarves:0,rivals:{},recent:[],revenge:'',
  season:null,year:0,titles:0,ladles:0,history:[],cup:null,cups:{},cupHistory:[],
  verdict:'',rig:0,dock:0,stamp:false,mould:false,pledge:'',mirror:null,released:false,glass:false
})
function ticketText(t){
  return (t.away?'Away':'Home')+' v '+clubs[t.id].name+' · '+skies[t.sky].join(' · ')+' '+styles[clubs[t.id].style]
}
function fixtures(f){
  const season=f.season
  return season.schedule.map((row,i)=>{
    const pair=row.pairs[0],score=row.scores[0],other=pair.find(id=>id!=='us')
    return (i+1)+'. '+(pair[0]==='us'?'Home':'Away')+' · '+clubs[other].name+' · '+(score?(pair[0]==='us'?score:score.slice().reverse()).join('–'):skies[row.sky][0])
  }).join('\n')
}
function scores(f){
  const s=f.season
  if(!s.round)return 'No games played yet.'
  const row=s.schedule[f.round]
  return 'Round '+(f.round+1)+'\n'+row.pairs.map(([a,b],i)=>team(a,f)+' '+row.scores[i].join('–')+' '+team(b,f)).join('\n')
}
function ledger(g){
  return g.chart.map((m,i)=>(i+1)+'. '+full(m.id)+' @'+post(m.from)+' → chimney '+post(m.ring)+' · '+m.m+' v '+m.d+' · '+m.p+'% · '+m.r+(m.pts?' +'+m.pts:'')).join('\n')
}
function pending(f){
  return [!f.verdict&&looseWhistle(f),!f.pledge&&clinic(f),!f.mirror&&!f.released&&shadow(f)].filter(Boolean).length
}
function place(f){
  return f.season?.place?'Year '+f.year+' · place '+f.season.place:'Year '+f.year+' · round '+(f.season.round+1)+'/7'
}
function chamber(c){
  const f=c.f,s=f.season,g=f.last
  switch(f.screen){
    case 'league':return s?place(f)+'\n\n'+standings(f,s)+(s.place?'\n\n'+f.history[0]:'\n\n'+ticketText(next(f,'league'))):'Sorrel League · eight clubs, seven rounds. Win 3 points, draw 1. Ties break on score difference, then points scored, then lots. The rest of the league plays when you do. No deadline.'
    case 'schedule':return fixtures(f)
    case 'results':return scores(f)
    case 'leaders':return 'Golden Ladle · season points, then assists\n\n'+chart(f)
    case 'cups':return f.cup?bracket(f)+'\n\n'+laws[medals[f.cup.key].law][1]+' '+skies[f.cup.sky][1]:'Knockout games. Level scores go to three penalty pairs then sudden death. Enter one draw at a time. League fixtures can be played between rounds.'
    case 'oldcup':return f.cupHistory.join('\n')
    case 'annual':return 'League trophies '+f.titles+' · Golden Ladles '+f.ladles+' · scarves '+f.scarves+'\n'+
      Object.entries(medals).map(([id,m])=>m.label+' ×'+(f.cups[id]||0)).join(' · ')+'\n\n'+f.history.join('\n')
    case 'record':return treasury(f)+' · best run '+f.best+' wins\n\n'+(f.recent.join('\n')||'No fixtures yet.')
    case 'final':return boardTitle(g,f)+(g.pens?' · penalties '+g.pens.score.join('–'):'')+(g.forfeit?' · conceded':'\n'+
      'Star · '+f.headline+'\nPlays '+g.turns.join('–')+' · expected goals '+g.chances.map(v=>(v/100).toFixed(1)).join('–'))+
      (g.pit?'\n'+verdict(g):'')+(g.type==='league'?'\n\n'+place(f):'')+(pending(f)?'\n\nBack room · '+pending(f):'')
    case 'report':return boardTitle(g,f)+'\n\n'+report(g)
    case 'ledger':return ledger(g)||'No plays recorded.'
    default:{
      const lead=next(f,'league'),draw=next(f,'cup')
      return f.title+' · '+f.role+' · '+treasury(f)+'\n'+line(f)+(walkIn(c)?'\n'+walkIn(c):'')+
        (lead?'\n\nLeague · '+ticketText(lead):'')+(draw?'\nCup · '+ticketText(draw):'')
    }
  }
}
export function scene(c){
  const f=c.f
  if(c.at==='arenaLift')return liftScene(c)
  if(c.at===pitch&&f.match)return pitchScene(c)
  if(c.at===grounds)return roadScene(c)
  if(c.at!==yard)return
  if(f.match)return 'Play is suspended. Return to the ring when you’re ready.'
  if(!f.joined)return walkIn(c)+'\n\nMaud Potts needs someone to run the Sootwings. Both teams shoot at the moving chimney. Choose a permanent style. You can switch between playing and coaching. Grades are Feet / Hands / Arc / Guard.'
  return pitScene(c)||gymScene(c)||roadScene(c)||clubScene(c)||terraceScene(c)||chamber(c)
}
function lobby(c,add){
  const f=c.f,s=f.season
  const open=(...args)=>link(c,add,...args)
  const schedule=type=>{
    const t=next(f,type)
    if(t)add('play'+type,'Play '+(type==='cup'?medals[f.cup.key].label:'round '+(s.round+1))+' · '+clubs[t.id].name,{hours:2,hint:ticketText(t)},()=>startGame(c,t))
  }
  switch(f.screen){
    case 'league':
      if(!s||s.place)add('season','Enter year '+(f.year+1),{hours:0,hint:'Draw seven fixtures. A new season replaces the previous table and individual season totals.'},()=>openLeague(c))
      if(s){
        schedule('league')
        open('schedule','Your fixtures')
        if(s.round){
          open('results','Round scores','results','','Clubhouse',()=>{f.round=s.round-1})
          open('leaders','League scoring race')
        }
      }
      open('staff','Team office')
      break
    case 'results':
      for(let n=0;n<s.round;n++)if(n!==f.round)open('show'+n,'Round '+(n+1),'results','','Rounds',()=>{f.round=n})
      open('league','League table')
      break
    case 'schedule':case 'leaders':open('league','League table');break
    case 'cups':
      if(f.cup)schedule('cup')
      else for(const [id,m] of Object.entries(medals))add('enter'+id,'Enter '+m.label,{hours:0,disabled:locked(f,id),hint:m.entrants.length+' teams · '+laws[m.law][1]+' Win '+m.cash+' coin.'},()=>openCup(c,id))
      if(f.cupHistory.length)open('oldcup','Previous draw')
      open('staff','Team office')
      break
    case 'oldcup':open('cups','Cup draws');break
    case 'final':
      open('report','Match stats')
      open('ledger','Play log')
      if(f.last.type==='league'||f.season)open('league','League table')
      if(f.last.type==='cup'||f.cup)open('cups','Cup draws')
      if(pending(f))open('committee','Back room')
      open('staff','Team office')
      break
    case 'report':case 'ledger':open('final','Final score');break
    case 'record':
      if(f.last)open('final','Last fixture')
      open('annual','Honours and seasons')
      open('training','Individual careers')
      break
    case 'annual':open('record','Club records');break
    default:
      add('scrub','Play the Travelling Teapot',{hint:'Eight plays to learn on. A short game earns one mark and one drill.',group:'Fixtures'},()=>startGame(c,{id:'tea',type:'scrub',sky:'clear',law:'scrub'}))
      open('league','Sorrel League','league','Seven games per season. See draw, standings and scores.','Fixtures')
      open('cups','Cup draws','cups','Knockout tournaments with local rules.','Fixtures')
      open('crowds','Rival stands','crowds','Choose a friendly or answer a scarf challenge.','Fixtures')
      open('staff','Team office','staff','Set the squad, train, scout, change jobs and improve facilities.')
      open('committee','Back room'+(pending(f)?' · '+pending(f)+' open':''),'committee','Maud keeps the door locked from inside.')
      open('record','Club records')
      open('tour','Tour office','tour','Travel to rival grounds, recruit their athletes and invite guests.')
      open('gym','Training ground','gym','Develop your physique and make wearable equipment.')
      open('songs','The Pit','songs','Set your chant, team name and terrace name. Track promises and enemies.')
      return
  }
  back(c,add)
}
export function actions(c,add){
  const f=c.f
  if(c.at==='arenaLift')return liftActions(c,add,startGame)
  if(c.at===pitch){
    if(f.match)pitchActions(c,add,finish)
    else add('out','Leave the ring',{hours:0},()=>{c.move(yard);c.log('The last of the steam clears.')})
    return
  }
  if(f.match){
    if(c.at===yard||c.at===f.match.road?.where)add('resume','Resume Chimneyball',{hours:0},()=>{
      if(c.at===yard&&f.match.road)f.match.road.home=true
      c.move(pitch);c.log('The runner uncovers the ball.')
    })
    return
  }
  if(c.at===grounds){roadActions(c,add,startGame);return}
  if(c.at===yard){
    if(!f.joined)register(c,add,sign)
    else if(!songs(c,add)&&!gymActions(c,add)&&!roadActions(c,add,startGame)&&!clubActions(c,add)&&!terraceActions(c,add))lobby(c,add)
  }else if(f.joined){signings(c,add);fans(c,add);tourDoor(c,add)}
}
export function journal(c){
  const f=c.f
  if(f.lift.haul)return 'Under the Wheel · return to the winch on the Sorrel Sea. Play '+(f.lift.haul.g.n+1)+' of '+total(f.lift.haul.g)+'.'
  if(!f.joined)return
  if(f.match)return boardTitle(f.match,f)+' · '+f.match.n+'/'+total(f.match)+' plays. '+(c.at!==pitch?'Resume at the Wheel beyond the Sorrel Sea.':'')
  const k=f.target
  return (k&&!f.roster.includes(k)?'Recruit '+full(k)+' in '+c.place(region[k].at).name+'. ':'')+
    (f.itinerary&&f.roadside?'Visit '+clubs[f.itinerary].name+' at '+c.place(clubs[f.itinerary].at).name+'. ':'')+
    'At the Wheel, Sorrel Sea · '+treasury(f)+(f.season?' · '+place(f):'')+(f.cup?' · '+medals[f.cup.key].label:'')+
    (pending(f)?' · Back room · '+pending(f)+' leads.':'')
}
