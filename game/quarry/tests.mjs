const q=s=>s.split(' ').map(v=>v[0]==='@'?'go:'+v.slice(1):v==='wait'||v==='rest'?v:'quarry:'+v)
const yard=q('@green @woods @fell @quarryYard')
const s=words=>words.split(' ').map(k=>k[0]==='@'?'go:'+k.slice(1):'stone:'+k)
const model=s('@green @market @pass @mine join visit book section @stoneHall @stoneBell bellviewcounty drill@mine bellm6 bellm12 bellw0 bellswap bellm11 bellm17 bellm16 bellm22 bellp0 bellw0 bellSign')
const houses=q('cut12 cut03 gang cut11 gang aim4 cut02 aim5 cut04 cut13 cut enter')
const settle=q('tenant0 seat0 tenant1 seat1 tenant2 seat2 tenant3 seat3 tenant4 seat4 tenant5 seat5 tenant6 leaf seat6 tenant7 leaf seat7')
const parish=[yard,houses,settle,q('fires lightstarter pass2 pass3 witness lightbathing pass6 pass3 pass2 pass0 witness lightcensus pass1 tend backstep pass1 pass0 pass2 pass5 pass4 witness lightcharter pass0 pass1 pass3 pass2 pass4 pass5 pass6 pass7 witness')]
const piers=q('toface toseams bed1 toplates formpiers toqueue load1')
const bars=q('toface toseams bed3 toplates formbars toqueue load1')
export const tests=[
  {name:'Repeat a mixed drum with a refitted crew',steps:[yard,q('lesson toqueue load1'),piers,q('drums'),{id:'quarry:copy0',answer:'Monday'},q('toqueue cancel toface torig crew5 toqueue drums play0x3 brake rest rest rest rest rest rest')],check:c=>c.f.total===6&&c.f.clean===6&&c.f.bins.B4===6&&c.f.bins.C6===6},
  {name:'Three mixed deliveries without touching the yard',steps:[yard,q('lesson toqueue load1'),piers,bars,q('totrains signfirst rest brake wait brake rest rest totrade toauto best toface toseams bed0 toplates formfold cut totrade collect')],check:c=>c.has('coin',50)&&c.f.loads===4&&c.f.foreman==='best'},
  {name:'A turning staircase',steps:[yard,q('toseams bed2 cut12 cut03 aim1 cut05 aim3 cut03 toqueue track load3 totrains signsteeple rest rest rest')],check:c=>c.f.trains.includes('steeple')},
  {name:'Every pebble needed in the library',steps:[yard,q('toqueue totrains brieflibrary'),piers,bars,q('load1 drop toface toseams bed0 gang cut01 cut02 cut03 cut04 cut05 toqueue load1 totrains signlibrary rest rest rest rest')],check:c=>c.f.till===48},
  {name:'Six pieces in six hours',steps:[yard,q('toseams bed5 torig crew4 toface cut12 cut03 aim2 cut02 aim3 cut04 cut13 toqueue load1 toface toseams bed2 toplates formfold toqueue load1 toface toseams bed0 toqueue load1 totrains signsilence rest rest rest')],check:c=>c.f.trains.includes('silence')},
  {name:'Return a full-sized model in two pieces',steps:[model,q('@stoneHall @mine @pass @market @green @woods @fell @quarryYard toseams maps surveymine toplates formfold cut enter yard @fell @woods @green @market @pass @mine @stoneHall @stoneBell'),s('drill@mine bellf0 bellswap bellf0 bellm11 bellm17 bellm16 bellm22 bellw0 bellswap bellm6 bellm12 bellw0 bellSign')],check:c=>c.f.home.site==='mine'&&c.state.flags.stone.bell.won['@mine'].book},
  {name:'The missing box on the census',steps:[parish,q('hall archive keep0 yard page aim7 cut03 cut enter recast'),settle,q('fires lighttent pass0 pass1 pass3 pass2 pass4 pass5 pass6 pass8 pass7 witness hall archive recall0 yard toseams bed6 tintR toplates formfold cut')],check:c=>c.done('quarry:tent')&&c.has('quarryComb')&&c.has('quarryLamp')&&c.f.bins.R6===4&&c.f.home.plan.length===8},
  {name:'Working the Fold with individual cuts',steps:[yard,q('cut12 cut03 aim2 cut03 cut totrade sellcanal collect')],check:c=>c.has('coin',20)&&c.f.clean===1},
  {name:'Copy the second deck, send the carts in our absence',steps:[yard,q('toseams bed1 toplates formpiers totrade toauto autocage toqueue track load6 brake @fell @woods rest rest rest rest rest rest @fell @quarryYard totrade collect')],check:c=>c.f.total===6&&c.f.loads===6&&c.f.till===0&&c.has('coin',66)},
  {name:'Brake, change drawings and hold a full set',steps:[yard,q('lesson toqueue until limitcanal load6 brake wait brake toface toplates formbars toqueue brake rest')],check:c=>c.f.clean===1&&!c.f.active&&c.f.bins.C6===2},
  {name:'Rig, flip, store and recover the old drawing',steps:[yard,q('lesson toplates'),{id:'quarry:save0',answer:'Hearth'},q('toseams bed2 cut toplates formbars toplates read0 toqueue track load6 brake rest rest rest rest rest torace prizeturn')],check:c=>c.done('quarry:turn')},
  {name:'Two cutting competitions',steps:[yard,q('toseams bed4 cut03 cut12 aim1 cut04 cut12 aim2 cut13 cut torace prizestar toface toseams bed3 toplates formbars gang cut02 cut04 cut torace prizefirst')],check:c=>c.has('quarryHooks')&&c.has('quarrySmock')},
]
