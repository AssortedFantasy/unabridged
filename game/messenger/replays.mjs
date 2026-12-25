import {sparePlaces,handNote} from './bags.mjs'
const m=(...s)=>s.map(k=>'messenger:'+k)
const carrier=s=>s.split(' ').map(k=>k.startsWith('@')?'go:'+k.slice(1):'fleet:'+k)
const boat=[m('start'),carrier('@green @market @quay desk fleet car0 dest area2 tofree save home express bag0 accept home fleet car0 send1 untilNext untilNext exit @free desk liftBag0')]
const start=m('start')
const sixStops=['go:green','spin','go:market','buy:oil','go:green','go:vine','go:free','go:spire','go:ink','letter:lease','letter:out',
  'go:still','letter:post','go:ink','go:spire','go:free','go:quay','letter:post','go:market','go:green','letter:post',
  'go:market','go:pass','letter:post','go:market','go:green','go:woods','letter:post']
const deskTrip=[start,'go:green','go:market','go:quay',m('book','jobs','take0'),Array(4).fill(['fleet:desk','fleet:exit'])]
const arrival=(n,steps=1)=>[m('bags','bag'+n),Array(steps).fill('messenger:wait'),'messenger:take']
const first=[start,arrival(1),'messenger:reply0',arrival(2,2),'go:green','go:market','go:quay',m('book','meetgilly','act1')]
const window=['go:green','go:market','buy:rope','go:green','helm','go:woods','cut:2','cut:1','wait','wait','wait','window','go:green','tell','go:woods']
export const tests=[
  {name:'An overdue letter does not hide a new deadline',steps:[start,m('jobs','take2'),'rest','go:green','go:market',m('book','jobs','take0')],
    check:c=>handNote(c).includes('1 overdue')&&handNote(c).includes(c.place('green').name)&&c.f.jobs.length===2},
  {name:'A local collection leaves personal mail sealed',steps:[start,'go:green','go:market',
    m('book','bags','routing','set','book','supplies','seller0','lot0','buy','supplies','seller0','lot2','buy'),'wait',m('bags','unpack')],
    check:c=>c.hour===11&&c.has('bread',4)&&c.has('cloth')&&c.f.collected===2&&c.f.mail.length===1&&c.f.mail[0].id==='gilly'},
  {name:'No second copy on the next coach',steps:[boat,'fleet:exit',m('book','jobs','take2'),carrier('desk fleet car0 dest tocourt save send1 untilNext exit @court desk dropBag0')],
    check:c=>{
      const f=c.state.flags.fleet
      return f.cash===33&&f.express[0].paid===18&&f.express[0].walked&&sparePlaces(c)===1&&c.done('fleet:foot')&&!c.done('fleet:connection')
    }},
  {name:'Restore a through bag to the rack',steps:[boat,carrier('restoreBag0 fleet car0 dest tocourt save send1 dayRun')],
    check:c=>!c.done('fleet:foot')&&c.state.flags.fleet.express[0].paid===18&&sparePlaces(c)===2},
  {name:'Walk the middle leg of the nameless issue',steps:[start,
    carrier('@green @market @quay desk accounts bank10 home fleet car0 dest area2 toink save send1 dayRun dest tospire save dest tofree save dest area0 toquay save home express bag3 accept home fleet car0 send1 untilNext untilNext exit @free @spire desk liftBag3 fleet car0 send1 untilNext untilNext exit @free desk dropBag3 fleet car0 send1 dayRun')],
    check:c=>c.done('fleet:foot')&&c.state.flags.fleet.express[3].paid===31&&c.state.flags.fleet.express[3].stage===3},
  {name:'Palm writes when the fifth island counter opens',steps:[start,sixStops],
    check:c=>c.done('messenger:six')&&c.f.chats.palm?.stage==='incoming'},
  {name:'Register with six relays already open',steps:[sixStops,'go:green','go:inn',start],
    check:c=>c.done('messenger:six')&&c.f.chats.palm?.stage==='incoming'},
  {name:'A desk is not a road',steps:deskTrip,check:c=>!c.f.jobs[0].steps&&!c.f.steps&&c.f.incident===-1},
  {name:'The first real crossing after errands',steps:[deskTrip,'go:coast',m('book','deliver1','incident','help0')],
    check:c=>c.f.steps===1&&c.f.helped===1&&c.f.delivered===1},
  // Both advances must produce the same leg dates. A wire arriving at 14
  // shouldn't shorten an order that left Cloth Market earlier that day.
  ...[['rest'],Array(8).fill('wait')].map((advance,i)=>({
    name:'Relay opens behind a rider · '+(i?'hourly':'overnight'),
    steps:[start,m('news','district0','sourcequay','report'),'go:green',m('book','supplies','seller2','lot1','buy'),advance],
    check:c=>c.f.mail.find(b=>b.n===3)?.start===16&&c.f.wires.quay===38
  })),
  {name:'A correction overtaken by events',steps:[start,window,m('book','news','register','comparewoods','public'),'home','rest','rest'],
    check:c=>!c.f.copies.woods&&c.f.mail.some(b=>b.kind==='receipt'&&b.goods.msgWafer===1)},
  {name:'Only the current edition can be signed',steps:[start,m('news','district0','sourcewoods','report'),arrival(2,2),window,
    m('book','news','district0','sourcewoods','clip','compare'),'home', {id:'messenger:private',answer:'The night watch may come in.'},'rest','rest'],
    check:c=>c.f.clippings.woods.edition===0&&c.f.copies.woods.edition===2&&c.f.copies.woods.note==='The night watch may come in.'},
  {name:'Witness the correction by return post',steps:[start,window,'home','go:green','go:inn',m('book','news','register','comparewoods','wire','report'),arrival(3,2),m('compare','public'),'rest','rest'],
    check:c=>c.f.copies.woods.mode==='public'&&c.done('messenger:return')},
  {name:'The key and the locked house',steps:first,check:c=>c.done('messenger:friendgilly')&&c.has('msgSeat',2)&&!!c.f.chats.red},
  {name:'A prepaid loaf travels in both directions',steps:[start,m('supplies','seller0','lot0','rush'),arrival(2,2)],
    check:c=>c.has('bread',4)&&c.f.collected===1},
  {name:'Household changes return address',steps:[start,m('supplies','seller0','lot0','buy'),'go:green',m('book','bags','routing','set','all','bags','bag2','wait','wait','take')],
    check:c=>c.has('bread',4)&&c.f.home==='green'},
  {name:'A family picture',steps:[first,m('book','bags','routing','set','all','bags','bag3','wait','take','reply0'),arrival(4,2),'go:coast',
    m('book','meetred','act0'),'go:quay','rest',m('book'),arrival(5,0),m('reply0'),arrival(6,2),'go:market',m('book','meetsing','act0'),
    'wear:msgSash',m('book','bags','routing','set','book','names','namesing','again'),arrival(7,2)],check:c=>c.done('messenger:friendsing')&&c.wears('msgSash')&&c.trait('mail')>=2&&c.has('msgSheet',4)},
  {name:'A runner at the green',steps:[start,m('jobs','take0','jobs'),'go:green',m('book','deliver1','incident','help0')],check:c=>c.f.delivered===1&&c.f.helped===1},
  {name:'Report and relief on the inn road',steps:['go:green','spin','bake','go:woods','wood','go:green','go:market','buy:oil','buy:rope','buy:salt','buy:salt','go:green','go:inn',start,
    m('post','shift','book','news','district0','sourcegreen','report'),arrival(2,2),m('aid'),arrival(3,2)],check:c=>c.f.help.green&&c.f.wires.green>c.hour&&c.has('msgWaybill')},
  {name:'Clogs, waxed canvas and a weatherproof bag',steps:['go:green','spin','spin','spin','spin','spin','go:woods','wood','go:green','go:market','buy:oil','buy:salt','buy:rope','go:green','go:inn',start,
    m('bench','make1','work','bench','make2','work','bench','make5','work','work','bench','change','make9','work'),'wear:msgCoat',
    m('bench','make10','work'),'wear:msgSoles',m('book','jobs','take0','bind')],
    check:c=>c.trait('rain')>=2&&c.trait('speed')>=2&&c.f.jobs[0].cover},
  {name:'Kit’s little horse',steps:[start,'go:green','helm','go:woods','cut:2','cut:1','wait','wait','wait','window','go:green','tell','go:market','buy:rope','go:green','go:woods','home',
    'go:green','go:inn','rest',m('book'),arrival(2,0),m('reply1'),arrival(3,2),'go:green','go:woods',m('book','meetkit','act0')],
    check:c=>c.done('messenger:friendkit')&&c.has('msgSeat',2)}
]
