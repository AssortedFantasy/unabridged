const run=str=>str.split(/ +/).map(x=>x[0]==='@'?'go:'+x.slice(1):'truce:'+x)
const start=run('@green @vine @steppe @truceCamp begin')
const standard=run('rights pass0 pass1 pass2 table staff marshal1 table vote seal muster')
const tour=run('@truceBit promise parade walk cross @truceBit @truceComb balloon heat vent float vent heat dock @truceBanner dance lake sister0 sister1 sister2 bride2 dowry0 wedding @truceBanner @truceCamp')
const full=run('march00 march21 meet march10 march21 meet march10 march01 meet march00 march11 meet march00 march21 meet march20 march11 meet')
const depart=run('cradle choose0 set3 choose4 set3 choose1 set2 choose2 set2 choose3 set0 choose5 set0 warrants writ3x2 patron0 writ0x0 houses ratify depart')
const houses=run('@steppe office open3 repair5 open5 outside @sun office open1 open2 outside @coast @quay @market @pass @mine @under office repair0 open0 repair4 open4 home')
const post=run('foal start0 on5 on3 fly3 on0 on4 fly2 on1 on2 fly3 fly0')
export const tests=[
  {name:'three ministries',steps:[start,tour],check:c=>c.has('truceDance')&&c.has('truceSail')&&c.has('trucePony')},
  {name:'three passages',steps:[start,standard,full,'truce:wild'],check:c=>c.done('truce:wild')},
  {name:'a four-ride apprenticeship',steps:[start,standard,full,'truce:aunt',depart,houses,post],check:c=>c.f.record===4&&c.f.kin==='bell founder'&&c.done('truce:chorus')&&c.has('truceWhistle')},
  {name:'rally',steps:[start,standard,run('meet meet meet amend')],check:c=>!c.f.signed&&!c.f.failed}
]
