const yard=['go:green','go:market','go:quay','go:free','go:ratYard']
const play = words=>words.split(' ').map(id=>'rat:'+id)
const go = n=>Array(n).fill('rat:cw')
const clock = play('choose ward0')
const cook = play('kits kitcook back')
const punch=answer=>({id:'rat:punch',answer})
const two=[yard,clock,play('rise duet duetOn paired ward0 cw cw cw ccw ccw ccw rise choose ward5 cw cw cw cw ccw ccw ccw ccw rise')]
const production=(n,script)=>[play('hour'+n+' stage'),[...script].map(v=>'rat:'+({R:'right',L:'left','.':'stay',B:'short',F:'long'})[v]),'rat:thirteen']
const allSix=[two,
  play('duet strip'),punch('RLR'),play('duet paired ward1 pace cw ccw rise'),
  play('duet strip'),punch('LLLL..LL'),play('duet paired ward2 cw cw cw cw pace pace cw cw cw cw cw cw cw cw rise'),
  play('duet strip'),punch('D'),play('duet paired ward3 pace pace pace pace pace pace cw ccw rise'),
  play('duet strip'),punch('L'),play('duet paired ward4 cw cw cw cw cw cw ccw ccw ccw ccw ccw ccw rise')
]

const train = [
  yard,cook,clock,go(6),'rat:seal',go(6),play('rise works build0 back'),
  play('kits kitrun back'),clock,go(3),play('job0 leapBack deliver leap cw cw bag readysilk use5 deliver'),go(7),'rat:rise',
  clock,play('ccw ccw ccw job1 ccw ccw bag readyink use7 deliver'),go(6),play('deliver ccw rise'),
  play('stairs ask0 promise01 stairs ask1 promise10 kits kittorch back choose ward1'),go(6),
  play('dodge cut dodge cut dodge cut dodge cut cut seal'),go(6),play('rise kits kitcut back choose ward2'),go(6),
  play('bag readypin use6 bag readypin use6 cut seal'),go(6),play('rise kits kitrun back train'),
  go(3),'rat:hitch',go(3),play('bag readysilk use6 hitch'),go(3),play('bag readypin use9 hitch'),go(3),play('brake rise assembly roof'),
]

export const tests = [
  {name:'Rook tunes the line',steps:[train,
    play('choose ward2 cw cw cw job2 ccw ccw ccw rise stairs ask2 promise21 stairs ally2 back'),
    play('choose ward2 bag readyink drop bag readysilk drop cw cw cw local2 carstop bag readyrain use2 bag readyrain use4 pace caron ccw ccw ccw rise')],
    check:c=>c.done('rat:local2')},
  {name:'The dining car and the mail',steps:[train,
    clock,go(3),'rat:local0','rat:carback',go(3),'rat:seal',go(6),'rat:rise',
    clock,play('ccw ccw ccw local1 carstop ccw carback cw caron pace carstop pipe carpipe pipe cw cw cw rise')],
    check:c=>c.done('rat:local0')&&c.done('rat:local1')},
  {name:'Two wax people',steps:two,check:c=>c.done('rat:duet0')&&c.done('rat:duet5')&&c.f.trace==='RRRRLLLL'},
  {name:'A double peace',steps:[two,play('duet thirteen'),production(0,'RRRRRRLBBL'),
    play('back kits kitrun packmilk back street axle first2 second0 underclock close'),go(6),
    play('bag readymilk use6 turnover bag readysilk use6 seal turnover seal'),go(6),'rat:rise'],
    check:c=>c.done('rat:peace0')&&c.done('rat:peace2')&&c.f.crossings.includes(2)},
  {name:'The thirteenth street',steps:[allSix,play('duet strip'),punch('M'),play('duet thirteen'),
    production(0,'RRRRRRLBBL'),production(1,'LLLBLLLLLB'),production(2,'LLLB'),production(3,'RR.F.F.R'),
    production(4,'RRRRBBRRRRLLLL'),play('choice bed1'),production(5,'LLB..LLLRFRR'),
    play('back choose ward0 cw duetspring rise')],check:c=>c.f.rescued.length===6&&c.has('ratHands')&&c.has('ratFork')},
  {name:'Borrow a coat and mix curds',steps:[yard,cook,clock,play('bag readybite use12 bag readymilk use12')],
    check:c=>c.f.run.rooms[0].pool==='curds' && c.f.run.hp===8},
  {name:'Leave a cache',steps:[yard,clock,go(2),'rat:bail',clock],
    check:c=>c.f.run.rooms[2].wreck.goods.length===2 && c.hp===17},
  {name:'An empty dive cannot mint trade goods',steps:[yard,clock,'rat:bail',clock,play('recover rise')],
    check:c=>!c.has('fish')&&!c.has('salt')&&c.count('bread')===2},
  {name:'Salvage after the wash',steps:[yard,clock,play('cw cw pipe bag readyspark use8 pry loot bail'),clock,
    play('ccw ccw ccw ccw recover'),go(4),'rat:rise'],check:c=>c.count('fish')===1&&!c.f.lost&&c.f.bank===0},
  {name:'An empty round',steps:[yard,clock,Array(24).fill('rat:pace')],
    check:c=>c.at==='ratYard' && c.hp===17 && !c.f.run},
  {name:'The city train',steps:train,check:c=>c.done('rat:roof') && c.has('ratTable')},
  {name:'Return after the vote to help the cat',steps:[train,'rat:paw',go(6),play('bag readysilk use6 release'),go(6),'rat:rise'],
    check:c=>c.done('rat:kindpaw')&&c.has('ratClaw')&&c.count('ratTable')===1&&c.f.ending==='roof'},
  {name:'Cheese for the coiner but no pay for an empty launch',steps:[yard.slice(0,2),'buy:ore',yard.slice(2),cook,
    play('choose ward5 ccw ccw ccw ccw ccw ccw bag readymilk use6 bag readybite use6 pace seal ccw ccw rise works build5 back choose ward5 rise')],
    check:c=>c.done('rat:peace5')&&c.f.bank===4&&c.count('coin')===11},
]

