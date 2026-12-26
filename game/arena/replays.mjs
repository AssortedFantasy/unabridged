const go=['go:green','go:vine','go:steppe','go:arenaYard']
const act=text=>text.split(' ').map(k=>'arena:'+k)
const cards=text=>text.split(' ').map(k=>'cards:'+k)
export const tests=[
  {name:'coach debut',steps:[go,act('coach scrub manage rules back manage delegate report final ledger final home')],check:c=>c.f.games===1&&c.f.last.n===8}
]

const home=act('coach')
const crewNight=(i,s)=>[
  act(i?'nights shift'+i:'learnrail'),
  s.split(' ').flatMap(x=>{
    const trim=x.startsWith('d')?'trim1':x.startsWith('u')?'trim-1':''
    return act((trim?trim+' ':'')+'pull'+(trim?x.slice(1):x))
  })
]
const under=[go,home,'go:arenaLift']
const railDebut=crewNight(0,'1 1 1 1 1 1 1 1')
const lamps=s=>s.split(' ').map(x=>'masters:'+x)
tests.push({
  name:'the drum goes to Lorn and returns with a glass pulley',
  steps:[under,railDebut,'go:arenaYard','go:steppe','go:vine','go:free','go:mastersSmoke',
    lamps('parade wagon9 hit-4 hit2 hit-4 hit3 hit-2 hit-2 wagon10 hit1 hit-1 hit1 hit-1 hit-2 hit-2 unhook'),
    'go:mastersBench',lamps('carve press1 rain fairs pair2 pin2 pin4'),'go:mastersSmoke','go:free','go:vine','go:steppe','go:arenaYard','go:arenaLift',
    act('railcrew lorndie crewbell raildoor nights shift1 pull3')],
  check:c=>c.done('masters:rail')&&c.f.lift.haul.pulley&&c.f.lift.haul.velocity===3&&c.f.lift.rail.ports.join()==='2,4'
})
tests.push({
  name:'all seven winch contracts and a drum exhibition',
  steps:[under,railDebut,
    crewNight(1,'1 1 1 1 1 1 -1 1 1 1 1 1'),
    crewNight(2,'0 2 2 -2 -2 -2 2 1 1 1 1 1'),
    crewNight(3,'1 1 1 1 d1 1 -2 1 1 1 1 1 1 1 1 1'),
    crewNight(4,'d1 1 0 1 1 1 0 d1 1 0 1 1'),
    crewNight(5,'-2 1 1 1 1 d-1 1 u1 1 1 1 1 1 1 1 d-1'),
    crewNight(6,'1 2 -2 -1 -2 -1 d-2 d-1 -2 -2 -2 1 1 1 1 1'),
    act('press keeper face2 exhibit nextcard drumtea manage delegate')],
  check:c=>c.done('arena:fifth')&&c.f.lift.cleared.length===7&&c.f.lift.tours===1&&c.f.games===1&&c.f.last.drum[0]===-1&&c.f.drills===3
},{
  name:'neutral steam is independent of the club',
  steps:[go,'go:arenaLift',act('paper closepaper learnrail trim-1 pull1 yieldrail pull0'),'go:arenaYard','go:arenaLift',act('yieldrail yieldrail')],
  check:c=>!c.f.joined&&!c.f.lift.haul&&!c.f.lift.record
})
const week=act('playleague manage delegate league')
const rounds=Array(7).fill(week)
tests.push({
  name:'an empty season earns no dividend',steps:[go,home,act('league season'),Array(7).fill(act('playleague manage retire yield league'))],
  check:c=>c.f.season.forfeits===7&&c.f.season.clubs.us.l===7&&c.f.marks===6&&c.count('coin')===12
})
const short=act('scrub manage delegate home')
const shootout=[go,home,act('cups enterfry playcup pass1 pass2 wrap mark1 pass1 goal mark1 goal mark1 mark3 mark0 block goal mark2 block goal')]
tests.push(
  {name:'player cuts',steps:[go,act('runner scrub sing pass2 cut offnext trust cut offnext trust goal mark2 pass2 cut offnext trust cut offnext trust')],
    check:c=>c.f.lines.me.games===1&&c.f.lines.me.passes>0},
  {name:'coach cuts and substitutes',steps:[go,home,act('scrub direct choose2 offnext manage sub choose3 on0 pass2 run1 run1 goal mark2 pass2 run1 goal')],
    check:c=>c.f.wins===1&&c.f.lines.nan.games===1&&c.f.last.subs[0]===2},
  {name:'cup shootout',seed:29,steps:[shootout,act('pen0 pen1 pen2')],
    check:c=>c.f.last.pens.over&&c.f.last.pens.n===3},
  {name:'assistant picks Evening over a stronger guard',seed:29,steps:[shootout,act('delegate')],
    check:c=>c.f.last.pens.used[0][0]==='evi'&&c.f.last.pens.used[1][0]==='post2'},
  {name:'league and frying pan',seed:2,steps:[go,home,act('league season'),rounds,
    act('schedule league results show0 league leaders league home cups enterfry playcup manage delegate cups playcup manage delegate cups oldcup')],
    check:c=>c.f.season.place===1&&c.f.games===9&&c.f.cups.fry&&Object.values(c.f.season.clubs).every(x=>x.w+x.d+x.l===7)},
  {name:'scout and hearing',steps:[go,act('coach staff scout lookpip home'),'go:steppe','go:vine','arena:signpip','go:green','go:market','buy:ink','buy:ore','go:green','go:vine','go:steppe','go:arenaYard',
    act('staff squad slot1 swappip home'),short,short,act('committee case cast copy alarm home staff training trainpip drill0 training home cups enterworks playcup manage retire yield')],
    check:c=>c.f.lines.pip.games===2&&c.f.work.pip[0]===1&&c.done('arena:witness')&&!c.f.cup},
  {name:'a reflection and her own hook',steps:[go,home,Array(6).fill(short),act('committee carefund concert home'),
    'go:steppe','arena:fanstea','go:vine','go:orchard','go:glass','arena:glass','go:orchard','go:vine','go:steppe','go:arenaYard',
    act('committee mirror echo home staff squad slot0 swapecho home crowds next fanstea derby manage delegate')],
    check:c=>c.done('arena:echo')&&c.f.lines.echo.games===1&&c.f.rivals.tea.bond}
)

tests.push(
  {name:'training ground to school and transfer',seed:2,steps:[
    'go:green','go:market','buy:cloth','go:green','go:vine','go:steppe','go:arenaYard',
    act('captain gym gym2 reppans repbreathe reppans repbreathe reppans repbreathe forms form2 tour toggle home'),
    'go:steppe',act('standtea admit dealschool formation planpairs away manage delegate away manage delegate school outgate'),
    'go:arenaYard',act('tour transfers agenttea buytea0 home staff squad slot2 swaptea0 home scrub manage delegate')],
    check:c=>c.f.stands.tea.school&&c.f.last.teams[1].some(x=>x.id==='youngtea')&&c.f.last.teams[0].some(x=>x.id==='tea0')&&c.trait('focus')>=1},
  {name:'stitched kit at kick off',steps:['go:green','go:market','buy:iron','buy:cloth','go:green','go:vine','go:steppe','go:arenaYard',
    act('runner gym equipment makearenaKicks choosecloth cutiron home'),'wear:arenaKicks',act('tour toggle home'),'go:steppe',act('standtea away')],
    check:c=>c.f.match.teams[0][0].stride>=2&&c.wears('arenaKicks')},
  {name:'Rue helps the travelling team',steps:['go:green','helm','go:woods','cut:2','cut:1','wait','wait','wait','window','go:green','tell',
    'go:market','buy:rope','go:green','go:woods','home','go:green','go:vine','go:steppe','go:arenaYard',
    act('coach tour guests inviterue staffer deputyrue toggle home'),'go:steppe',act('standtea away manage delegate')],
    check:c=>c.f.last.road.id==='rue'&&c.done('arena:guest')},
  {name:'open decks pay for the programme',steps:[go,act('coach tour toggle home'),'go:steppe','go:vine','go:green','go:cardsParlour',
    cards('join press work work back studio block engrave open seat0 take0 file studio back'),'go:green','go:vine','go:steppe',
    cards('circle supply bundle0 free leave'),act('standtea admit dealpress away manage delegate')],
    check:c=>c.f.last.road.deal==='press'&&c.f.last.road.readers>0&&c.f.crowdTotal>0}
)

tests.push({
  name:'twelve qualifying circuits',seed:5,steps:[go,act('captain gym'),
    ['dash rope dash breathe dash wrestle','rope pans rope breathe pans rope','pans breathe pans breathe pans mile','mile rope mile breathe mile pace']
      .map((drill,i)=>Array(3).fill(['arena:gym'+i,drill.split(' ').map(k=>'arena:rep'+k)])),
    act('forms form3'),'wear:arenaBelt'],
  check:c=>c.done('arena:allround')&&c.trait('vigor')>=10
})

const names=[act('songs'),{id:'arena:writebanner',answer:'Bring it home!'},{id:'arena:writeheadlineName',answer:'Usher'},act('home')]
const boast=act('sing pass2 run1 run1 goal mark2 pass2 run1 goal')
tests.push(
  {name:'a called duel',steps:[go,home,names,act('scrub pit duel0'),boast],check:c=>c.f.kept===1&&c.f.slights.tea0.wins===1&&c.f.banner==='Bring it home!'},
  {name:'Oak binds Tinker to a return match',seed:2,steps:[go,home,act('scrub pit duel0 manage delegate home scrub pit nominate1 ribbon0 manage delegate')],
    check:c=>c.f.last.pit.ours==='oak'&&c.f.last.pit.ribbons[0]===2&&c.f.slights.tea0.loss===1&&c.f.slights.tea0.ribbon},
  {name:'the ribbon rests on the bench',seed:2,steps:[go,home,act('scrub pit duel0 manage delegate home scrub pit nominate1 ribbon0 manage sub choose1 on0 manage delegate')],
    check:c=>c.f.last.pit.ours==='oak'&&c.f.last.pit.ribbons[0]===0&&!c.f.slights.tea0.ribbon},
  {name:'a win that tastes like a loss',steps:[go,home,names,act('scrub pit promiseFour'),boast],check:c=>c.f.wins===1&&c.f.thunder===-2&&c.f.burns.tea.score==='3–0'},
  ...[['cell','guile','barter'],['chart','lore','glass']].map(([past,skill,job])=>({
    name:job+' in the pit',steps:['path:past','path:past'+past,'path:train'+skill,'path:take'+job,go,home,act('scrub pit promiseClean')],
    check:c=>c.f.match.pit.job===job&&(past==='cell'?c.f.stamp&&!c.f.board:c.f.board&&!c.f.stamp)
  })),
  {name:'sting at the works',steps:[go,home,short,short,act('committee case sting manage delegate')],check:c=>c.f.mould&&c.f.last.type==='sting'}
)

tests.push({name:'the Brine Barrels learn to block',seed:1,steps:[go,home,
  act('crowds fanssalt friendly goal check check check check goal check check check check check check goal check')],
  check:c=>c.f.match.plan.cover.kind==='block'&&c.f.match.chart.filter(x=>!x.s&&!x.forced&&x.m==='goal').length>=2})
