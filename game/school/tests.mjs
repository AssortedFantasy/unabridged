export const sc=words=>words.split(' ').map(k=>'school:'+k)
export const door=['go:green','go:vine','go:scHall']
export const tests=[{name:'accept a bed and sit',steps:[door,sc('enter0 class gaol quit hall board')],check:c=>c.f.bond[1]===1&&!c.f.game}]
export const escapes=[
  'swingA2 walkA1 walkA2 doseA3 walkB3 walkC3 walkC2 walkC1 walkD1 walkE1',
  'walkB4 walkA4 walkA3 walkA2 doseB2 swingD2 walkE2 walkE1 walkD1 walkC1',
  'walkA3 walkA3 walkA2 doseA1 walkB1 walkC1 walkD1 walkE1 walkE2 swingE4'
]
tests.push({name:'debtors’ bath with rescue',steps:[door,sc('enter2 class gaol '+escapes[0])],check:c=>c.f.grades.gaol===3&&c.f.leads.includes('laundry')})
