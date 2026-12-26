const enter=['go:green','go:market','go:quay','go:free','go:regattaSlip']
const play=str=>str.split(' ').map(s=>'regatta:'+s)
const round=(i,str)=>['regatta:round'+i,...str.split(' ').map(s=>'regatta:mouse'+s)]
const cup=[
  enter,play('play1 1u1 2b1 3u1 2p3 3l1 1u1 2u1 1d2 2l1 3u1 1u2'),
  play('play2 3u1 2u1 3u1 1u1 3l1 1u2 3u1 1r2 2u1 1u2 3r1 1d1'),
  play('play3 3u1 1u2 2a1 1u1 2r1 1r1 1u2 2a1 1r2 2u1 1u1'),
  play('play4 3l1 1u2 3d1 1r1 3p2 3l1 1u2 3d1 1r1 3p2')
]
const echo=play('fly echo copy1u1 copy2u1 copy1u2 copy2u1 copy1u2 copy2b1 copy1p2 copy2a1 down')
const whistle=play('leadpike leadcrab leadgull')
export default [
  {name:'Division by the bathers',steps:[cup,
    play('room olive matel cask out bench year gatebet'),whistle,
    play('sub0 sendbell sub1 sendflea sub2 senddace gatekids leadbell leadflea leaddace'),
    play('sub0 sendpike sub1 sendcrab sub2 sendgull gatekids'),whistle,
    play('gatebox'),whistle,play('leaveBank guest1 inviteeye')
  ],check:c=>c.done('regatta:school')&&c.done('regatta:stand')&&c.has('regattaWhistle')&&c.f.match.p.field==='eye'},
  {name:'Four upstairs windows',steps:[enter,cup[1],play('bench year'),Array.from({length:4},()=>['regatta:gatebox',whistle]),play('leaveBank bath')],check:c=>c.done('regatta:boiler')&&c.f.bankYears===1},
  {name:'Aboard, ashore and back',steps:[
    'go:green','go:market','go:quay','go:coast','sail:board','sail:packet','sail:packetE3','sail:packetE','sail:packetN','sail:packetW','sail:packetN','sail:packetSend','sail:packetOut','sail:land',
    'go:quay','go:free','go:regattaSlip',play('mouse'),round(0,'fan0 fan0 fan0 fan0'),play('mouseOut'),cup[1],
    echo,
    'go:free','go:quay','go:coast','sail:board','sail:packet','sail:packetDrum','sail:packetplay','sail:holdPacket1','sail:packetN'
  ],check:c=>c.has('sailPilot')&&c.f.mails.length===1&&c.state.flags.sail.post.path[0]==='N2'},
  {name:'The spare drive and five rounds',steps:[enter,cup[1],
    echo,play('mouse'),
    round(0,'fan0 fan0 fan0 fan0'),
    round(1,'fan0 fan3 fan0 2p3 fan1 fan3 fan2'),
    round(2,'fan3 fan3 fan2 3p2 2p1 1p3 fan3 fan1 fan0 fan2 fan3'),
    round(3,'fan2 fan3 2p3 fan1 fan1 3p1 line1 fan3 fan3 3p1'),
    round(4,'fan0 line1 fan3 fan0 2p1 line1 fan1 1p2 line3')
  ],check:c=>c.done('regatta:echo')&&c.has('regattaReel')&&c.has('regattaBag')},
  {name:'Two audiences',steps:[cup,
    play('fly reel0 clue punch3p2 undo punch3p2 punch1r1 punch2p1 punch1u2 print'),
    play('reel1 punch2b1 punch3d1 punch2u1 punch3u1 punch2d1 print'),
    play('reel2 punch2d1 punch1d1 punch2l1 punch3r1 punch1r1 punch2r1 print'),
    play('reel2 punch2d1 punch1d1 punch2l1 punch3r1 punch1r1 punch3l1 print down')
  ],check:c=>c.done('regatta:both')&&c.has('regattaReel')&&c.has('regattaPuppet')},
  {name:'Throw-in and relief shift',steps:[enter,play('rules play0 1r1 2p1 1u1 room olive seat1 usedace out play2 ask back ask quit')],check:c=>c.f.line[1]==='dace'&&c.f.wins===1&&c.f.games===2&&!c.f.match},
  {name:'W recovers while Olive cuts the pass',steps:[enter,play('room olive seat2 usedace out play2 3u1 3u1 3l1')],check:c=>c.f.match.p.ball===2&&c.f.match.p.spent[1]===-1},
  {name:'Six before breakfast',steps:[cup,play('play5 3u1 2p1 1p2 1r1 3u1 1u2 3u1 1u1 room cask matel seat0 usebell seat2 useflea out')],check:c=>c.done('regatta:eye')&&c.f.wins===5&&c.has('regattaStrip')&&c.has('regattaCup')&&c.f.line.join()==='bell,crab,flea'}
]
