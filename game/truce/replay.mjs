const run=str=>str.split(/ +/).map(x=>x[0]==='@'?'go:'+x.slice(1):'truce:'+x)
const start=run('@green @vine @steppe @truceCamp begin')
const standard=run('rights pass0 pass1 pass2 table staff marshal1 table vote seal muster')
const tour=run('@truceBit promise parade walk cross @truceBit @truceComb balloon heat vent float vent heat dock @truceBanner dance lake sister0 sister1 sister2 bride2 dowry0 wedding @truceBanner @truceCamp')
const full=run('march00 march21 meet march10 march21 meet march10 march01 meet march00 march11 meet march00 march21 meet march20 march11 meet')
export const tests=[
  {name:'three ministries',steps:[start,tour],check:c=>c.has('truceDance')&&c.has('truceSail')&&c.has('trucePony')},
  {name:'three passages',steps:[start,standard,full,'truce:wild'],check:c=>c.done('truce:wild')},
  {name:'rally',steps:[start,standard,run('meet meet meet amend')],check:c=>!c.f.signed&&!c.f.failed}
]
