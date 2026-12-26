const a=s=>s.split(' ').map(k=>'gryphon:'+k)
const road=['go:green','go:market','go:quay','go:free','go:spire','go:gryphonCote']
const pair=[road,a('rideschool cC2 cE3 ridepair cB3 tD3')]
const free=[pair,a('ridebells bend cB3 bend cC5 cE4 tD3 ridebrine tC2 bend tA3 bend cB3 tB1 bend cC5 bend cA4 tD2 tE4 ridebride cC2 bend cA3 bend tD3 tC5 cC4 tE4 cA3 cB1')]
const crown=[free,a('ridecrown tD3 bend tC5 bend tE4 cB3 tC5 tD3 tE5 cA5')]
const hem=[crown,a('hem hearFM boy boy wood sew hearFW'),c=>'gryphon:blame'+((c.f.hearing.start+1)%3)]
const glass=a('rideVG cB3 bend tC2 bend cC5 cA4 cC3 cA2 tA1 cC1 cB3 cA5')
const wolves=a('rideBG tC2 bend tA3 bend cC2 tC4 cB4 tD2')
const water=a('hearBW lower sink even take even even take haul rise even land')
export default [
  {name:'The tailor’s suit',steps:[crown,a('hem liftV setC3 liftF setC3 hearVM rideVM cB3 tC2 tE3 cC5 cA4 tD5 rideFG tD3 bend tC1 bend tA2 bend tB4 bend tD5')],check:c=>c.f.signed.VM&&c.f.stars.FG},
  {name:'Two signatures',steps:[crown,a('witness hem liftV setC3 liftF setC3 hearVM refuse')],check:c=>c.has('gryphonCoat')},
  {name:'Three cities',steps:[hem,glass,a('liftF setA3 liftF setB5 liftB setD3'),water,a('cut due')],check:c=>c.f.realm==='pairs'&&c.has('gryphonWings')},
  {name:'The heir',steps:[hem,glass,a('liftF setD2 liftB setD3 liftB setC1'),water,wolves,a('sceptre crownboy tC2 bend tA3 bend cC2 tC4 bend tE3 bend cA3 due')],check:c=>c.f.realm==='tree'&&c.has('rope')},
  {name:'Night over Feast',steps:[hem,glass,a('liftB setD3 liftB setB4 liftV setC3 liftV setB5 liftV setD4 hearBM left left left right hearVW lead'),wolves,a('ridering cB3 bend cD4 bend cE2 tC2 tE1 cC3 cA2 tC2 tA1 tB3 tD2 due')],check:c=>c.f.realm==='ring'&&c.has('gem',2)},
  {name:'Gold and hostages',steps:crown,check:c=>c.f.captive&&c.f.lord&&c.has('gryphonBolt')&&c.at==='gryphonCote'},
  {name:'Arms and replays',steps:[free,a('saddle watch bias practice rideschool cC2 cE3 ridecrown dart cA3 quit')],check:c=>c.f.silk&&!c.f.flight&&c.f.brine==='watch'}
]
