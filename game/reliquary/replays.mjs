const path=['go:green','go:woods','go:fell','go:red','go:reliquaryArms']
const play=s=>s.split(' ').map(id=>'reliquary:'+id)
const bell=[path,play('arm doorstair fireR edit fitcuff back doorlaundry fireR stepR fireR patch doortower fireR fireR')]
const night=[bell,play('shop glove back edit fitink back root doormill fireR fireR doordove fireR fireR fireR patch doordrum fireR fireR fireR brace fireR patch edit fitcoal rotate back doorsleep fireR fireR')]
const convoy=[night,play('convoy doortow fireR fireR swapL coast patch doortrain fireR fireR fireR swapL coast patch doorroad fireR fireR fireR swapL coast')]
export default [
  {name:'shatter the hounds together, bring a wider grip to the mirror ward',steps:night,
    check:c=>c.done('reliquary:night')&&c.has('reliquarySplint')&&c.f.known.includes('coal')},
  {name:'make a path straight through the attendants',steps:convoy,
    check:c=>c.done('reliquary:home')&&c.has('reliquaryCoat')&&!c.f.run},
  {name:'bank a bed instead of chasing the bell',steps:[path,play('arm doorstair fireR edit fitcuff save1 back doorasylum fireR fireR leave')],
    check:c=>c.done('reliquary:awake')&&c.has('reliquarySlip',4)&&!c.f.pin},
  {name:'a grip fitted backwards can kill you',steps:[path,play('arm doorstair fireR edit clear fitcuff back doorlaundry fireL fireL fireL brace')],
    check:c=>!c.f.run&&!c.has('reliquarySlip')&&c.f.known.includes('cuff')&&c.hp===20},
]
