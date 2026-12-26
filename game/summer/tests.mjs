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
const wire=[start,first,'summer:pause','go:fell','go:woods','go:green','summer:resume','go:weatherYard','go:weatherUnder','weather:joinbank','weather:bid2']
const escort=[first,fly('callcart cartfell'),Array(5).fill('rest')]
export const tests=[
 {name:'Teach the chick a weather warning and call three crews',steps:[
   start,'summer:linen',first,fly('lift hatch roost seerest'),'go:fell','summer:seeroad','go:woods','summer:forget','go:green','summer:forget',
   'go:weatherYard','summer:forget','weather:sign','go:green','summer:forget','weather:watch','weather:warn','summer:seeheart',
   'go:woods','go:fell','go:summerHouse',escort,escort,fly('team hirepilot enough'),course('twins'),fly('callcart cartfree callcart cartpass callwet wetpass')],
   check:c=>c.f.run.orders.length===3&&c.f.run.fire.pass===1},
 {name:'Leave the chart folded on Black Shale without joining the weather watch',steps:[
   start,first,'summer:pause','go:fell','go:woods','go:green','go:weatherYard','go:weatherUnder','weather:joinbank',
   'weather:bid0','weather:writefull','weather:chits','go:weatherYard','go:green','go:market','go:quay','go:coast',
   'summer:resume','summer:small','go:giantShale','giant:first','giant:build','giant:launch','giant:shore','giant:long'],
   check:c=>!c.f.run&&c.f.ruins.fell&&c.f.next===58&&c.state.flags.weather.mutual.record.length===1&&!Object.keys(c.state.flags.weather.damage).length},
 ...[0,2].map(lead=>({name:'Stake the bridge on a storm '+lead+' hours early',seed:3,steps:[
   wire,Array(lead).fill('weather:advancewire'),'weather:writebet','weather:breakchit','weather:chits','weather:closebank'],
   check:c=>c.hour===29&&c.f.run.n===3&&c.f.run.fire.fell===(lead?2:3)&&c.state.flags.weather.mutual.rows[2].claim})),
 {name:'Unpick the flag after releasing the first kite',steps:[start,fly('retire join'),first,fly('linen lift')],
   check:c=>c.f.egg.home==='fell'&&c.count('summerWhistle')===1&&c.count('summerPin')===1},
 {name:'Put the chart away through two flights',steps:[start,first,'summer:small','rest'],
   check:c=>c.f.menu===''&&c.f.run.n===2&&c.f.run.burn.fell},
 {name:'Restring the snow ladders on the bell in a rebuilt fire district',seed:14,steps:[
   'go:green','go:weatherYard','weather:sign','go:green','go:market','buy:oil','buy:cloth','buy:wood','buy:wood',
   'go:green','go:woods','go:fell','go:summerHouse','summer:join',first,'go:fell','go:sky','go:high',
   fly('backfire callwet wetfell wait callwet wetfell wait callwet wetpass wait callwet wetsun aid salvage rebuild'),
   'weather:watch','weather:gang','wait','wait','weather:repair'],
   check:c=>c.hour===48&&c.state.flags.weather.works.high===48&&c.state.flags.weather.damage.high===1},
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
