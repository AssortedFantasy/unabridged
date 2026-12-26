export const start=['go:green','go:woods','go:fell','go:summerHouse','summer:join']
export const course=k=>['summer:years','summer:year'+k]
const first=course('first')
const grown=[start,'summer:linen',first,'summer:lift','summer:hatch','summer:roost','summer:seerest','go:fell','summer:seeroad',
  'go:woods','summer:forget','wood','summer:seewild','go:fell','go:summerHouse','summer:ride','summer:rideladder',
  'summer:airsky','summer:takesky','summer:airfell']
const fly=path=>path.split(' ').map(id=>'summer:'+id)
const song=fly('ride ridesong airwoods airgreen airvine airorchard takeorchard build perch airvine airsteppe airsun takesun airclock dip airveil takeveil airclock')
const quiet=id=>[course(id),Array(6).fill('rest')]
const wholeYear=[grown,song,quiet('twins'),quiet('deep'),quiet('autumn'),course('mother'),fly('wait wait callwet wetfell wait wait lift'),Array(6).fill('rest')]
export const tests=[
 {name:'Underwrite the snowstorm that saves Houndfell',seed:4,steps:['go:green','go:weatherYard','go:weatherUnder',
   'weather:joinbank','weather:bid1','weather:writefull','weather:breakchit','go:weatherYard','go:green','go:woods','go:fell','go:summerHouse','summer:join',
   first,'summer:wait'],check:c=>c.hour===20&&c.state.flags.weather.mutual.rows[1].claim&&c.f.run.fire.fell===2&&Object.keys(c.f.run.fire).length===1},
 {name:'Carry the mother of summers',steps:[wholeYear,fly('ride ridemother airsky takesky snare airclock snare airsky airclock build perch airbrass snare dip airclock airbrass airspire takespire airfree build perch airvine airsteppe takesteppe airvine build perch airgreen airwoods airfell')],check:c=>c.done('summer:homecoming')&&c.has('summerSun')},
 {name:'Teach it to sleep, walk and gather',steps:grown,check:c=>c.done('summer:ladder')&&c.f.bird.memories.length===3&&!c.f.flight},
 {name:'Frost eggs',steps:[grown,fly('ride rideice airsky takesky airhigh build perch airfrost takefrost airhigh airsky airclock takeclock airbrass')],check:c=>c.has('summerWinter')},
 {name:'First note of the song',steps:[grown,song],check:c=>c.f.bird.song==='timber'},
 {name:'Lift a red kite at the bell',steps:[start,'summer:linen',first,'summer:lift'],check:c=>c.f.egg.home==='fell'&&c.count('summerPin')===1&&c.done('summer:clean')},
 {name:'Put the last spark out by hand',steps:[start,first,'summer:callwet','summer:wetfell','summer:quench'],check:c=>!c.f.run&&c.f.best.first===3},
 {name:'Hands of the bell',steps:[start,first,'summer:callcart','summer:cartfell','summer:detail','summer:wait','summer:wait','rest','rest','rest'],check:c=>!c.f.run&&c.f.land.fell==='meadow'&&c.f.lives===1},
 {name:'Birds can wait while the world turns',steps:[start,first,'summer:pause','rest','rest','go:fell','summer:resume','summer:callwet','summer:wetfell','summer:quench'],check:c=>c.done('summer:clean')&&c.at==='fell'},
 {name:'Ash to foundations',steps:[start,first,'rest','rest','rest','summer:aid','summer:salvage','summer:rebuild'],check:c=>c.f.land.fell==='town'&&!c.f.ruins.fell},
 {name:'Meet the twins',steps:[start,first,'summer:callwet','summer:wetfell','summer:quench','summer:sleep',course('twins'),'summer:march','summer:steppass'],check:c=>c.f.run.id==='twins'&&c.at!=='summerHouse'}
]
