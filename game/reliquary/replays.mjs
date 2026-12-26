const path=['go:green','go:woods','go:fell','go:red','go:reliquaryArms']
const play=s=>s.split(' ').map(id=>'reliquary:'+id)
const bell=[path,play('arm doorstair fireR edit fitcuff back doorlaundry fireR stepR fireR patch doortower fireR fireR')]
const night=[bell,play('shop glove back edit fitink back root doormill fireR fireR doordove fireR fireR fireR patch doordrum fireR fireR fireR brace fireR patch edit fitcoal rotate back doorsleep fireR fireR')]
const convoy=[night,play('convoy doortow fireR fireR swapL coast patch doortrain fireR fireR fireR swapL coast patch doorroad fireR fireR fireR swapL coast')]
export default [
  {name:'Trade places with the bow, pick the till, punch out the urchin',
    steps:[path,play('arm doorbowl fireR fireR doorasylum fireR fireR fireR doorpublic fireR fireR fireR brace fireR'),
      play('root doormill fireR fireR fireR brace fireR leave arm doorstair fireR doorlaundry edit clear fiteye fitthumb back fireR stepL pickL jabL jabL leave')],
    check:c=>c.count('coin')===18&&c.count('reliquarySlip')===14&&!c.f.run},
  {name:'four living statements and the right to fit a double knuckle',steps:[bell,
    play('court trial take0 runR brace runR brace stepR statement patch take1 runL brace fireL statement patch'),
    play('take0 stepL brace fireL fireL runL statement patch take0 fireR fireR runR brace runR statement'),
    play('court wages transcript back edit fitknuckle back')],
    check:c=>c.done('reliquary:pay')&&c.done('reliquary:sweep')&&c.f.hand.join(' ')==='needle knuckle cuff knuckle'&&c.f.escort.length===5},
  {name:'withdraw with one signature, keep the original grip',steps:[bell,play('court trial take0 runR brace runR brace stepR statement leave')],
    check:c=>c.f.testimony.includes(0)&&c.f.hand.join(' ')==='needle knuckle cuff'&&!c.done('reliquary:jury')},
  {name:'a dog in the rafters and a new heart for Smallbeer',
    steps:['go:green','go:market','go:pass','go:mine','vault:enter','vault:kennel','vault:tinKey',
      [...'SSEWNN'].map(d=>'vault:tin'+d),'vault:leave','go:pass','go:ruin','go:glass','go:red','go:reliquaryArms',
      play('dogs arm doorbowl dogLift0 aim1 fireL leave collars'),
      'go:red','go:glass','go:ruin','go:pass','go:mine','vault:enter','vault:kennel','vault:tinPair','vault:tinHeart','vault:tinbrass',
      [...'WSSESSWWSSEEEE'].map(d=>'vault:tin'+d),'vault:tinpull'],
    check:c=>c.done('reliquary:catch')&&c.done('vault:tinHeart')&&c.has('vaultValve')},
  {name:'shatter the hounds together, bring a wider grip to the mirror ward',steps:night,
    check:c=>c.done('reliquary:night')&&c.has('reliquarySplint')&&c.f.known.includes('coal')},
  {name:'make a path straight through the attendants',steps:convoy,
    check:c=>c.done('reliquary:home')&&c.has('reliquaryCoat')&&!c.f.run},
  {name:'bank a bed instead of chasing the bell',steps:[path,play('arm doorstair fireR edit fitcuff save1 back doorasylum fireR fireR leave')],
    check:c=>c.done('reliquary:awake')&&c.has('reliquarySlip',4)&&!c.f.pin},
  {name:'a grip fitted backwards can kill you',steps:[path,play('arm doorstair fireR edit clear fitcuff back doorlaundry fireL fireL fireL brace')],
    check:c=>!c.f.run&&!c.has('reliquarySlip')&&c.f.known.includes('cuff')&&c.hp===20},
]
