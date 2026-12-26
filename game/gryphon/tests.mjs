const a=s=>s.split(' ').map(k=>'gryphon:'+k)
const road=['go:green','go:market','go:quay','go:free','go:spire','go:gryphonCote']
const pair=[road,a('rideschool cC2 cE3 ridepair cB3 tD3')]
const free=[pair,a('ridebells bend cB3 bend cC5 cE4 tD3 ridebrine tC2 bend tA3 bend cB3 tB1 bend cC5 bend cA4 tD2 tE4 ridebride cC2 bend cA3 bend tD3 tC5 cC4 tE4 cA3 cB1')]
const crown=[free,a('ridecrown tD3 bend tC5 bend tE4 cB3 tC5 tD3 tE5 cA5')]
const mourning=[pair,a('ridebells bend cB3 bend cD4 cB5 ridebrine tD3 cB3 bend tC1 bend cD2 tA2 cE4 tB4 ridebride cC2 bend cA3 bend cC4 cD2 cB1 witness ridecrown tD3 tE5 tC4 bend tE5 bend cB3 cA5')]
const hem=[crown,a('hem hearFM boy boy wood sew hearFW tone0 tone1'),c=>'gryphon:blame'+((c.f.hearing.start+1)%3)]
const glass=a('rideVG cB3 bend tC2 bend cC5 cA4 cC3 cA2 tA1 cC1 cB3 cA5')
const wolves=a('rideBG tC2 bend tA3 bend cC2 tC4 cB4 tD2')
const water=a('hearBW lower sink even take even even take haul rise even land')
const pier=['go:spire','go:free','go:quay','go:market','go:pass','go:high','go:sky','kite:pier']
const kite=s=>s.split(' ').map(k=>'kite:'+k)
const sing=[0,1,2].map(i=>c=>'kite:call'+((c.state.flags.kite.belly.key[i]+[1,0,2][i])%3))
const cub=[pair,a('roost'),{id:'gryphon:foster',answer:'Sloe'},a('riderookery tD3 tE5 follow tC4 bend follow tA5 bend cB3 cD2 cB1 cC3 ridejesses follow tC2 bend follow tE3 bend follow cB3 follow cA5 cB3 bend tD5 bend tB4 cD4 ridewhitewing cB3 tC2 bend tE3 bend cD2 tD5 bend follow tB4 bend follow tA2 tC3 tA4')]
const harbour=[crown,a('hem liftB setD3'),water,a('out'),pier,kite('ward bellDive inside tochapel tomart shift tochapel saw tobeach pump toletter totown pump toarch directions toear topier toear'),sing,kite('cord inside tochapel tomart topear fellWood cord wakeWhale')]
export default [
  {name:'Letter from a dead knight',steps:[mourning,a('hem liftV setC3 liftF setC3 hearVW walk hearVM ghost')],check:c=>!c.f.captive&&c.f.freed&&c.has('gryphonCoat')},
  {name:'Park the cub on an outside crane',steps:[pair,a('roost'),{id:'gryphon:foster',answer:'Regent'},a('riderookery tD3 tE5 follow tD3 follow tB2 tD1 tC3 cB3 cA5')],check:c=>c.f.won.rookery&&c.f.stars.rookery},
  {name:'Teach a white cub to draw fire',steps:[cub,a('wild catch leaveCub stairs')],check:c=>c.f.pet.name==='Sloe'&&c.has('gryphonDown',2)&&c.has('fish',2)},
  {name:'A whale lifts the night country',steps:[harbour,a('dock hem liftM setC4 out barge')],check:c=>c.at==='kiteDeck'&&c.f.map.M==='C4'&&c.f.map.G==='B2'},
  {name:'Return the fishing line by gryphon',steps:[pair,pier,kite('ward net leaveWard knight launch cast cw1 in birdTurn spur0cc')],check:c=>c.has('kiteDoctor')&&c.state.flags.kite.n===5},
  {name:'The tailor’s suit',steps:[crown,a('hem liftV setC3 liftF setC3 hearVM rideVM cB3 tC2 tE3 cC5 cA4 tD5 rideFG tD3 bend tC1 bend tA2 bend tB4 bend tD5')],check:c=>c.f.signed.VM&&c.f.stars.FG},
  {name:'Two signatures',steps:[crown,a('witness hem liftV setC3 liftF setC3 hearVM refuse')],check:c=>c.has('gryphonCoat')},
  {name:'Three cities',steps:[hem,glass,a('liftF setA3 liftF setB5 liftB setD3'),water,a('cut due')],check:c=>c.f.realm==='pairs'&&c.has('gryphonWings')},
  {name:'The heir',steps:[hem,glass,a('liftF setD2 liftB setD3 liftB setC1'),water,wolves,a('sceptre crownboy tC2 bend tA3 bend cC2 tC4 bend tE3 bend cA3 due')],check:c=>c.f.realm==='tree'&&c.has('rope')},
  {name:'Night over Feast',steps:[hem,glass,a('liftB setD3 liftB setB4 liftV setC3 liftV setB5 liftV setD4 hearBM left left left right hearVW lead'),wolves,a('ridering cB3 bend cD4 bend cE2 tC2 tE1 cC3 cA2 tC2 tA1 tB3 tD2 due')],check:c=>c.f.realm==='ring'&&c.has('gem',2)},
  {name:'Gold and hostages',steps:crown,check:c=>c.f.captive&&c.f.lord&&c.has('gryphonBolt')&&c.at==='gryphonCote'},
  {name:'Arms and replays',steps:[free,a('saddle watch bias practice rideschool cC2 cE3 ridecrown dart cA3 quit')],check:c=>c.f.silk&&!c.f.flight&&c.f.brine==='watch'}
]
