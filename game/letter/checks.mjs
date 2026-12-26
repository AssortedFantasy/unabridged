// Real routes only. Every trip starts with the lease at the Lettered Coast.
import {travelNote} from './sundayfriends.mjs'
const open=['go:green','go:vine','go:free','go:spire','go:ink','letter:lease']
const m=(...names)=>names.map(k=>'letter:'+k)
const send=m('sort','sail','wait')
const write=(...who)=>who.map(i=>m('letter'+i,'answer'+(i%4<2?1:2)))
const year=[m('tide'),write(0,2,4),send,m('tide','turn','seal','desk')]
const allYear=[m('tide'),write(0,1,2,3,4,5),send,send,m('tide','turn','seal','desk')]
const whole=Array(6).fill(allYear)
const solve=[m('case'),[1,2,0,1,2,0].map((k,i)=>m('packet'+i,'guess'+k))]
const web=(a,k)=>m('web','pal'+a,'join'+k,'desk')
const mainland=verb=>['go:still',verb,'go:ink','go:spire',verb,'go:free','go:quay',verb,'go:market','go:pass',verb,
  'go:market','go:green',verb,'go:woods',verb,'go:green','go:vine',verb,'go:steppe','go:sun','go:clock',verb,
  m('cart','enter','counter')]
const build=Array.from({length:24},(_,i)=>[m('roads','lane'+Math.floor(i/4)),Array(i>=20?5:i>=12?4:3).fill(m('counter','pen','roads','lane'+Math.floor(i/4))),Array(i>=12?3:2).fill('letter:build'+i)])
const ride=sequence=>m('coach',...sequence.split(' ').map(k=>/^\d+$/.test(k)?'toSun'+k:'sun'+k),'sunEnd')
const sunday=[open,m('sunday'),ride('1 2 skiff 1 Wait Wait launch0'),
  ride('9 10 light 9 0 1 2 3 4 Wait Wait Wait match1'),
  ride('5 6 frame 5 la 6 7 rk flip 6 print1'),
  ride('5 6 7 8 buns 7 stove 6 share0'),
  ride('9 10 begin2 9 tag 10 end0'),
  ride('9 red 10 11 Wait race 12 snail1')]
export const tests=[
  {name:'Last two guests on the list',steps:[open,m('sunday'),
    ride('9 10 light 9 0 1 2 3 4 Wait Wait Wait match1'),ride('9 red 10 11 Wait race 12 snail1'),
    m('pictures','mailSun1','mailSun5'),send,m('counter','pen','pen','roads','lane5','build20','build23','crew20','desk',
      'sunday','coach','toSun3','toSun4','guestpick','toSun12','guestpick','toSun4','toSun3','toSun0','guestreturn','toSun3','toSun4')],
    check:c=>c.f.sundayGuests.length===1&&travelNote(c.f).includes('another household')},
  {name:'One for the driver',steps:[sunday,m('pictures','mailSun0','mailSun1','mailSun2','mailSun3','mailSun4','mailSun5'),send,send,
    m('pictures','cartSun1','sunday','coach','seventh','toSun1','sunSeat','toSun0','toSun5','sunSeat','toSun0','toSun9','sunSeat','sunDinner','fold1')],
    check:c=>c.has('letterSun')&&c.has('letterFold')&&c.done('letter:driver')&&c.f.sunday.at===1&&c.f.sundayRoad===1&&c.f.era===0},
  {name:'Don writes back after thirty-nine years of silence',steps:[open,Array(6).fill(year),web(1,0),send,
    m('web','pal1','late0','billl1','hold','sail','wait'),send,m('web','pal1','gift','desk','shelf','lives','life1')],
    check:c=>c.f.forwards[1]===0&&c.f.answers.every(a=>!a[1])&&!c.done('letter:whole')&&c.has('herb',4)},
  {name:'A lending chest pays on returning tides',steps:[open,m('tide','letter0','answer2','letter2','answer2','sort','ordinary','sail','wait','tide','turn','seal','letter4','answer1'),send],
    check:c=>c.f.home[0]&&c.f.cash===19&&c.f.run===2},
  {name:'Clear both bottlenecks without displacing Sal',steps:[open,m('tide'),write(0,1),
    m('sort','billp1','inspect0','crew0','review','inspect0','crew1','review','sort','sail','wait')],
    check:c=>c.f.answers[0][0]===1&&c.f.answers[0][1]===1&&c.f.run===1},
  {name:'Find a bypass on the way to school',steps:[open,m('roads','lane1','ban5','charter','trial0','sort','billt1','inspect1','ban5','review','sort','sail','wait')],
    check:c=>c.f.passed.includes(0)},
  {name:'The overnight post',steps:['go:green',Array(18).fill('bake'),'go:market','buy:rope','go:green','go:inn',open,m('school','shiftpace','desk','tide'),write(0,2),send],
    check:c=>c.f.shift==='pace'&&c.f.training.includes('pace')&&c.f.answers[0][2]===2},
  {name:'Glass stays put while the post travels',steps:[open,m('tide'),write(0,1),m('sort','billp1','first','sail','out'),'rest','letter:enter'],
    check:c=>c.f.bags.length===1&&c.f.answers[0][1]===1&&c.f.era===0},
  {name:'Orla takes the late boat',steps:[open,whole,solve,m('send0','sail','wait','case','grant','bench','desk','shelf','lives','life2')],
    check:c=>c.done('letter:whole')&&c.done('letter:bench')&&c.has('letterSeal')&&c.f.home.every(Boolean)},
  {name:'A name for each old scholar',steps:[open,Array(5).fill(year),solve,m('send1','sail','wait','case','boys','bench')],
    check:c=>c.f.sent===1&&c.done('letter:fund')},
  {name:'A packet returned',steps:[open,Array(5).fill(year),solve,m('send2','sail','wait','case','open','bench')],
    check:c=>c.f.sent===2&&c.f.harbor.includes(15)},
  {name:'Every commission goes',steps:[open,build,m('roads','lane3','crew14'),Array.from({length:8},(_,i)=>[m('charter','trial'+i),send])],
    check:c=>c.has('letterDial')&&c.done('letter:mesh')},
  {name:'A parcel between the lights',steps:[open,m('tide'),write(0,1),send,send,web(0,0),send,
    m('roads','lane0','build2','build3','desk','web','pal0','gift','pair0','trade0','sail','wait')],
    check:c=>c.has('rope',5)&&c.has('oil')},
  {name:'Fifteen exchanges',steps:[open,allYear,
    [0,0,0,0,0,1,1,1,1,2,2,2,3,3,4].map((a,k)=>[web(a,k),send]),m('out'),'go:still',m('post','order')],
    check:c=>c.has('letterBook')&&c.f.pairs.length===15&&c.has('rope',2)},
  {name:'A gold round',steps:['go:green','bake','bake','spin','go:woods','wood','go:green','go:market','buy:rope','buy:oil','buy:ink',
    'go:green','go:inn',open,m('out'),mainland('letter:post'),m('round','out'),mainland('letter:stamp'),m('pay')],
    check:c=>c.done('letter:gold')&&c.f.runners===4},
  {name:'Ferry round',steps:['go:green','spin','go:market','buy:oil','go:green','go:inn',open,m('counter','round','out'),'go:still','letter:post','letter:stamp','go:ink','go:spire','go:free','go:quay','letter:post','letter:stamp','go:market','go:green','letter:post','letter:stamp','go:market','go:pass','letter:post','letter:stamp','letter:cart','letter:enter','letter:counter','letter:pay'],
    check:c=>c.f.round===-1&&c.f.posts.length===4}
]
