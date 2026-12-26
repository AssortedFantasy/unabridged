const q=s=>s.split(' ').map(v=>v[0]==='@'?'go:'+v.slice(1):v==='wait'||v==='rest'?v:'quarry:'+v)
const yard=q('@green @woods @fell @quarryYard')
export const tests=[
  {name:'Working the Fold with individual cuts',steps:[yard,q('cut12 cut03 aim2 cut03 cut totrade sellcanal collect')],check:c=>c.has('coin',20)&&c.f.clean===1},
  {name:'Copy the second deck, send the carts in our absence',steps:[yard,q('toseams bed1 toplates formpiers totrade toauto autocage toqueue track load6 brake @fell @woods rest rest rest rest rest rest @fell @quarryYard totrade collect')],check:c=>c.f.total===6&&c.f.loads===6&&c.f.till===0&&c.has('coin',66)},
  {name:'Brake, change drawings and hold a full set',steps:[yard,q('lesson toqueue until limitcanal load6 brake wait brake toface toplates formbars toqueue brake rest')],check:c=>c.f.clean===1&&!c.f.active&&c.f.bins.C6===2},
  {name:'Rig, flip, store and recover the old drawing',steps:[yard,q('lesson toplates'),{id:'quarry:save0',answer:'Hearth'},q('toseams bed2 cut toplates formbars toplates read0 toqueue track load6 brake rest rest rest rest rest torace prizeturn')],check:c=>c.done('quarry:turn')},
  {name:'Two cutting competitions',steps:[yard,q('toseams bed4 cut03 cut12 aim1 cut04 cut12 aim2 cut13 cut torace prizestar toface toseams bed3 toplates formbars gang cut02 cut04 cut torace prizefirst')],check:c=>c.has('quarryHooks')&&c.has('quarrySmock')},
]
