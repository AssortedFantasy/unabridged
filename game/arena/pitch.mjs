import {clubs,full,nick,traits,grades} from './people.mjs'
import {
  skies,laws,total,remaining,left,post,nextPost,wrap,approach,has,boost,skill,effort,
  goalValue,runners,carrier,own,guards,attacks,odds,guardMove,heatAfter,swap,
  resolve,label,shotChance,worth,endPos,dist
} from './field.mjs'
import {bestAttack,bestGuard,sees,refresh,prepare,simBeat,startShots,autoShots,shots,keeper,taker,readPattern} from './tactics.mjs'
import {pitActions,pressure,startNoise,chant,turnNoise} from './pit.mjs'

const progress=g=>Math.min(remaining(g),left(g))
const hero=g=>runners(g.teams[0]).find(x=>x.id==='me')
const starRow=x=>nick(x.id)+' · rating '+worth(x.box)+' · '+x.box.points+'pt · shots '+x.box.goals+'/'+x.box.shots+
  ' · pass '+x.box.passes+'/'+x.box.tries+' · '+x.box.assists+' assists · '+x.box.stops+' stops'
const card=x=>full(x.id)+' · '+grades(x)+' · '+traits[x.trait].join(' · ')
const half=g=>g.n===g.half?'Second half':g.n<g.half?'First half':'Second half'
export const boardTitle=(g,f)=>f.title+' '+g.score.join(' – ')+' '+clubs[g.ids[1]].name
export function report(g){
  return g.teams.map(t=>t.filter(x=>x.box.games).sort((a,b)=>worth(b.box)-worth(a.box)).map(starRow).join('\n')).join('\n\n')
}
const tutorial=[
  'Posts form a ring. From 8 the next post is 1. Both teams shoot at the same moving chimney. It travels after every play. In a normal match each half lasts eight plays. The other side opens the second half.',
  'Start with four plays per possession. A shot from anywhere is worth two, plus one for each new receiver up to two, plus one for a shot from three or four posts away. The first carrier already counts as visited. Shots end possession. Misses go to the nearest opposing rebounder. Fail a pass or a run and the active defender takes it.',
  'Each name shows post @ and breath in parentheses, with * on the carrier. Feet helps runs and reach. Hands helps passes and catches. Arc helps shots. Guard strengthens defensive plays. Acting costs one breath. Long runs and wraps cost two. At 0–1 breath lose two from every grade. Idle runners regain one and drift toward the next goal.',
  'Attacking chances include the rival’s declared cover. One off-ball order per beat can move an ally, set a screen or rest. On defence, two possible attacks are shown unless the exact play is known. The rival has committed to one. Lower their success chance. A wrap risks a one-point foul and resets the attacking clock.',
  'A player controls their own defence. Off the ball, call for a pass, screen for the carrier or leave the play to your teammates. A coach controls every attack and gets the best available marker for each defensive call. Use the touchline to replace tired legs. No substitutions for the carrier or your own character.',
  'Beyond full time, tied cup games go to three pairs of penalties, then sudden death. All four must shoot before repeating. After eight level pairs the side with fewer fouls plus lost balls wins, then the side that took the second opening throw.'
]
function field(g){
  const row=t=>runners(t).map(x=>(x===carrier(g)?'*':'')+nick(x.id)+' @'+post(x.pos)+' ('+x.breath+')').join(' · ')
  return 'Us  '+row(g.teams[0])+'\nThem  '+row(g.teams[1])
}
export function pitchScene(c){
  const f=c.f,g=f.match
  const title=boardTitle(g,f)
  if(g.pens){
    const other=taker(g,1),goal=keeper(g.teams[0])
    return title+'\n\n'+(g.pens.n>=3?'Sudden death':'Penalty pair '+(g.pens.n+1)+'/3')+' · '+g.pens.score.join('–')+
      '\nShoot against '+full(keeper(g.teams[1]).id)+'. '+full(other.id)+' shoots against '+full(goal.id)+' at '+shotChance(other,goal)+'%.\n\n'+tutorial.at(-1)
  }
  const panel=g.menu
  if(panel==='pit')return startNoise(c,g)
  if(panel==='rules')return tutorial.join('\n\n')
  if(panel==='stats')return title+'\n\n'+report(g)
  if(panel==='cards')return 'Feet / Hands / Arc / Guard\n\n'+g.teams.map(t=>runners(t).map(card).join('\n')).join('\n\n')
  if(panel==='line')return title+'\n\n'+g.log.slice(-8).join('\n')
  if(panel==='retire')return 'Concede the fixture? The other side is awarded at least a 6–0 win. Results already recorded in the season stand.'
  const basic=title+' · '+half(g)+' · play '+(g.n+1)+'/'+total(g)+'\n'+
    'Chimney '+post(g.ring)+' → '+post(nextPost(g))+' · '+skies[g.sky][0]+' · '+laws[g.law][0]+
    ' · '+(g.side?'Their':'Our')+' ball · '+progress(g)+' plays · heat '+g.heat+'/2'+
    (g.drum?'\nDrum, next four · '+Array.from({length:4},(_,i)=>g.drum[(g.n+i)%g.drum.length]).map(n=>n>0?'+'+n:String(n)).join(' '):'')
  if(panel==='manage')return basic+'\n\n'+field(g)+'\n\n'+laws[g.law][1]+' '+skies[g.sky][1]+
    ' Rival defence '+g.crowd[1]+'%, ours '+g.crowd[0]+'%. '+g.subs[0]+' substitutions left.'
  if(panel==='sub'||panel==='replace')return basic+'\n\n'+field(g)+'\n\n'+(panel==='sub'?'Choose who comes off.':'Replace '+full(g.teams[0][g.selected].id)+'. New runner takes the same post.')
  if(panel==='direct'||panel==='move')return basic+'\n\n'+field(g)+'\n\nOne support order per play. The carrier still acts.'
  const plan=g.side?(sees(g)?'Read · '+label(g,g.plan.move):'Watch for '+g.plan.pair.map(m=>label(g,m)).join(' or ')):
    full(guardMove(g,g.plan.cover).y.id)+' · '+label(g,g.plan.cover)
  const tape=readPattern(g)
  const habit=g.side?(tape.guess?' They are planning for your repeated '+tape.guess.kind+'.':''):
    (tape.cover?' They expect another '+({block:'shot',check:'run',mark:'pass'}[tape.cover.kind])+'.':'')
  return basic+pressure(g)+'\n\n'+field(g)+'\n\n'+plan+'.'+habit+(g.screen?' Crowd and screens '+(g.screen>0?'+':'')+g.screen+'% attack.':'')+
    (g.period?' Half-time recovery applied.':'')+(g.sky!=='clear'?' '+skies[g.sky][1]:'')+(g.law!=='plain'?' '+laws[g.law][1]:'')
}
function difficulty(g,m){
  const {p,foul}=odds(g,m,g.plan.cover)
  const detail=m.kind==='pass'?'Heat → '+heatAfter(g,m)+(has(own(g)[m.i],'air')&&!g.extra?' · buys one play':''):
    m.kind==='goal'?'Range '+dist(carrier(g).pos,g.ring)+' · ends possession':'Next range '+dist(endPos(g,m),nextPost(g))
  return p+'% · '+detail+(foul?' · '+foul+'% foul checked first':'')
}
function play(c,m,d,done){
  const f=c.f,g=f.match,before=g.n
  g.period=false
  const text=resolve(c,g,m,d)
  const noise=turnNoise(g)
  refresh(g,1)
  c.log(text)
  if(noise)c.log(noise)
  if(g.chart[before].r==='goal'){
    const club=clubs[g.ids[1]]
    if(g.chart[before].s)c.log(club.cheer)
    else if(c.rand(3)===0)c.log(club.jeer)
  }
  if(g.n===total(g)){
    if(g.playoff&&g.score[0]===g.score[1]){startShots(g);c.log('Level at the bell. The chimney stops for penalties.')}
    else done(c)
  }else prepare(c,g)
}
function handOver(c,done){
  const g=c.f.match
  while(g.n<total(g))simBeat(c,g)
  if(g.playoff&&g.score[0]===g.score[1])autoShots(c,g)
  c.log('The assistant takes the clipboard. '+g.log.at(-1))
  done(c)
}
function penalties(c,add,g,done){
  const p=g.pens
  for(const [i,x] of runners(g.teams[0]).entries()){
    const chance=shotChance(x,keeper(g.teams[1]))
    add('pen'+i,'Send '+nick(x.id)+' · '+chance+'%',{hours:0,disabled:p.used[0].includes(x.id)?'Already taken this cycle':''},()=>{
      const {other,results}=shots(c,g,x)
      c.log([x,other].map((v,j)=>nick(v.id)+(results[j]?' scores.':' misses.')).join(' ')+' '+p.score.join('–')+'.')
      if(p.over)done(c)
    })
  }
  add('delegate','Let the assistant finish',{hours:0,hint:'Send the best available shooter each time, starting with '+full(taker(g,0).id)+'.'},()=>handOver(c,done))
}
const screenValue=x=>(has(x,'ox')?17:10)+(x.staff==='orris'?6:0)
function support(c,g,i,op){
  const x=g.teams[0][i]
  let text=nick(x.id)
  g.support=x.id
  if(op==='sit'){boost(x,3);text+=' takes three deep breaths.'}
  else if(op==='screen'){
    x.pos=carrier(g).pos
    g.screen+=screenValue(x);effort(g,x,1)
    text+=' sets a screen at '+post(x.pos)+'.'
  }else{
    x.pos=approach(x.pos,op==='here'?g.ring:op==='next'?nextPost(g):wrap(x.pos+op),2)
    effort(g,x)
    text+=' cuts to '+post(x.pos)+'.'
  }
  g.menu='';g.selected=-1
  c.log(text)
}
export function pitchActions(c,add,done){
  const g=c.f.match,our=g.teams[0]
  if(g.pens){penalties(c,add,g,done);return}
  if(pitActions(c,add))return
  const button=(id,text,hint,fn,disabled='',group='Touchline')=>add(id,text,{hours:0,hint,group,disabled},fn)
  function go(id,text,hint='',screen=id){
    button(id,text,hint,()=>{g.menu=screen;c.log(text+'.')})
  }
  if(g.menu){
    const back=()=>go('back','Return to play','','')
    switch(g.menu){
      case 'manage':
        go('sub','Substitute · '+g.subs[0]+' left','Bring on a reserve for one of your four.')
        go('cards','Read the players')
        go('stats','Box score')
        if(g.n)go('line','Previous plays')
        go('rules','How to play')
        button('delegate','Delegate to full time','Assistant plays the rest, including penalties.',()=>handOver(c,done))
        go('retire','Discuss conceding')
        break
      case 'retire':
        button('yield','Concede fixture','No gate money.'+(g.type==='league'?' Lose this fixture’s share of the season dividend.':g.type==='cup'?' Cup run ends.':''),()=>{g.forfeit=true;g.score=[0,Math.max(6,g.score[1])];done(c)})
        break
      case 'direct':
      case 'sub':
        runners(our).forEach((x,i)=>{
          const sub=g.menu==='sub'
          button('choose'+i,full(x.id)+' · '+x.breath+' breath',card(x),()=>{
            g.selected=i;g.menu=sub?'replace':'move';c.log('You signal to '+nick(x.id)+'.')
          },x===carrier(g)?'Has the ball':x.id==='me'&&sub?'Player captain':sub&&!g.subs[0]?'No substitutions left':'')
        })
        break
      case 'replace':
        our.slice(4).forEach((x,j)=>button('on'+j,'Send '+nick(x.id)+' · '+x.breath+' breath',card(x),()=>{
          swap(g,0,g.selected,j+4);g.menu='';g.selected=-1;c.log(nick(x.id)+' comes on. '+g.subs[0]+' changes left.')
        }))
        break
      case 'move':{
        const x=our[g.selected]
        for(const [op,text] of [['here','Cut toward the chimney'],['next','Meet its next post'],[-2,'Cut two posts back'],[2,'Cut two posts on'],['sit','Catch breath'],['screen','Set a screen']]){
          const screen=op==='screen'
          const target=op==='here'?g.ring:op==='next'?nextPost(g):typeof op==='number'?wrap(x.pos+op):x.pos
          button('off'+op,text,screen?'Move to carrier. +'+screenValue(x)+'% attack for 2 breath.':op==='sit'?'Recover 3 breath.':'End at '+post(approach(x.pos,target,2))+' for 1 breath.',
            ()=>support(c,g,g.selected,op),screen&&dist(x.pos,carrier(g).pos)>2?'Need within two posts of carrier':'')
        }
        break
      }
    }
    back();return
  }
  const off=g.captain&&!g.side&&carrier(g).id!=='me'
  if(g.side){
    const watch=sees(g)?[g.plan.move]:g.plan.pair
    for(const d of guards(g)){
      const {y,spot}=guardMove(g,d),{foul}=odds(g,watch[0],d)
      const chance=watch.map(m=>odds(g,m,d).p+'%').join(' / ')
      button(d.kind+(d.i??''),label(g,d),nick(y.id)+' → '+post(spot)+' · Rival '+chance+(foul?' · foul '+foul+'% first':''),
        ()=>play(c,g.plan.move,d,done),'','Defend · lower their odds')
    }
    if(!sees(g))button('read','Read their call · '+g.read+' left','Reveal the committed play before responding.',()=>{
      g.read--;g.focus=true;c.log('The assistant traces the run on your palm.')
    },!g.read?'No reads left':'')
  }else if(off){
    const i=our.indexOf(hero(g)),ask={kind:'pass',i},shot={kind:'goal'}
    const cpu=bestAttack(g,g.plan.cover)
    button('call','Call for the ball',difficulty(g,ask),()=>play(c,ask,g.plan.cover,done),progress(g)===1&&!has(hero(g),'air')?'Time for a shot only':'','Off the ball')
    button('fire','Signal a shot for '+goalValue(g),difficulty(g,shot),()=>play(c,shot,g.plan.cover,done),'','Off the ball')
    button('trust','Trust '+nick(carrier(g).id)+' · '+label(g,cpu),difficulty(g,cpu),()=>play(c,cpu,g.plan.cover,done),'','Off the ball')
    if(!g.support)button('cut','Move or screen','Make one supporting move before the pass.',()=>{g.selected=i;g.menu='move';c.log('You look for space.')})
  }else{
    for(const m of attacks(g)){
      const shot=m.kind==='goal',pass=m.kind==='pass',extra=pass&&has(own(g)[m.i],'air')&&!g.extra&&remaining(g)>1
      button(m.kind+(m.i??m.step??''),label(g,m),difficulty(g,m),()=>play(c,m,g.plan.cover,done),
        progress(g)===1&&!shot&&!extra?'Clock expires · shoot now':'',m.kind==='run'?'Carry':'Throw')
    }
    if(!g.support&&!g.captain)go('direct','Move a teammate','Choose one off-ball run, screen or rest first.')
    if(!g.support&&carrier(g).aim>=2)button('plant','Set your feet','Spend one breath and your support move. +12% if you shoot now.',()=>{
      const x=carrier(g)
      boost(x,-1);g.support=x.id;g.aiming=true;c.log(nick(x.id)+' lines up the shot.')
    },carrier(g).breath<1?'Out of breath':'')
  }
  if(g.surge[0]&&!g.sung)button('sing','Lead the chant · '+g.surge[0]+' left','Swing attack odds 14 points your way for this play.',()=>{
    g.surge[0]--;g.sung=true;g.screen+=g.side?-14:14;c.log(chant(c,g))
  })
  go('manage','Touchline','Substitutes, rules, stats, hand over or concede.')
}
