export const run=s=>s.split(' ').map(x=>x.startsWith('@')?'go:'+x.slice(1):x.startsWith('!')?x.slice(1):'curse:'+x)
export const home=run('@green @woods @fen @under @still @curseRookery')
export const table=[home,'go:curseTable']
const clean={
  dog:'fly1 bury2 fly3',hare:'turn0 fly1 bury2 fly0',eel:'fly3 bury0 bury2 fly3',
  goat:'fly3 bury2 fly3 fly1',bell:'turn0 turn0 bury0 bury4',rook:'turn0 fly5 fly5 bury3 fly0'
}
const cut={
  dog:'fly0 fly2 bury3 fly4',hare:'turn0 fly1 fly2 fly2',eel:'fly1 bury0 bury0 bury2 fly1',
  goat:'fly5 bury0 fly0 fly1 fly1',bell:'turn0 turn0 bury2 bury4 bury4',rook:'turn2 fly4 bury2 bury0 fly4'
}
export const hunt=(k,loose=false)=>run('read'+k+' hunt '+(loose?cut:clean)[k]+' seal')
export const family=loose=>[table,...Object.keys(clean).map(k=>hunt(k,loose)),'go:curseRookery']
const dog=[table,hunt('dog'),run('@curseRookery @curseDesk write formdog whenroad untilrest !wear:curseBook')]
const wager=[dog,run('@curseRookery @still @under @fen @woods follow track fly2 fly3 bury4 fly5 @fen @woods @fen @woods stake')]
const bowl=(k,seq)=>[run('enter'+k+' sink'),...[...seq].map(x=>'curse:sow'+(x===x.toUpperCase()?'Forward':'Back')+'ABCDEF'.indexOf(x.toUpperCase()))]
const dreams=loose=>[family(loose),'curse:below',
  ...(loose?['bFC','FBD','EDd','cAEe','cBEFB','DfDFE']:['bfE','eDc','ADFB','cbEC','DcBAC','EfdFD'])
    .map((seq,i)=>bowl(['pot','yard','boat','mint','hour','nest'][i],seq)),
  run('rise !wear:curseFace @still @under listen')]
const maze=['1123322','100100','3001123230','01122003223','00021121101','133102112'].map((s,i)=>['curse:door'+i,...[...s].map(d=>'curse:step'+d)])
const pursuit=(k,path,item,then='',check=()=>true)=>({
  name:'Recover the '+k+' in the field',
  steps:[family(false),run('@curseDesk write form'+k+' whenroad untilrest !wear:curseBook @curseRookery @still '+path+' !wear:'+item+(then?' '+then:''))],
  check:c=>c.wears(item)&&!c.f.broken&&c.done('curse:catch'+k)&&check(c)
})
export const tests=[
  {name:'The Dog takes its fang back',steps:[wager,run('@fen @woods follow track fly2 fly3 bury4 fly5')],check:c=>c.count('curseFang')===1&&!c.f.broken&&!c.f.power},
  {name:'The Dog pays back the stake even after a gift',steps:['rest','rest',wager,run('!rest @fen @woods @fen @woods stake !rest')],check:c=>c.count('curseFang')===1&&c.count('curseWax')===1&&!c.f.power},
  {name:'Sixteen silver heads',steps:[family(false),run('@curseDesk write formgoat whenroad untilrest !wear:curseBook @curseRookery @still @under @mine follow track fly1 bury0 fly0 fly5 fly5 @under @mine @under @mine stake !rest')],check:c=>c.count('curseCoin')===1&&c.count('coin')===52&&c.f.proved.goat},
  pursuit('dog','@under @fen @woods follow track fly2 fly3 bury4 fly5','curseFang'),
  pursuit('hare','@court @free @vine @orchard follow track turn0 fly3 fly4 bury0 fly4','cursePad'),
  pursuit('eel','@court @free @quay @coast follow track fly0 bury3 bury1 bury0 fly0','curseFin'),
  pursuit('goat','@under @mine follow track fly1 bury0 fly0 fly5 fly5','curseCoin','@pass @market !buy:cloth',c=>c.has('coin',36)),
  pursuit('bell','@under @mine @pass @high @sky follow track turn0 turn0 bury5 bury3 fly1','curseClapper','!rest',c=>c.trait('craft')>=2),
  pursuit('rook','@court @ruin follow track turn0 turn1 fly0 bury0 fly0','curseQuill','@pass !oil',c=>c.f.lesson>c.hour),
  {name:'Two houses and a wish for bread',steps:[dreams(false),run('@still @curseRookery pair door0 step3 unstep outdoor'),maze,run('bridge @curseDesk write formgoat whenroad untilrest !wear:curseBook !wear:curseHem @curseRookery !rest')],check:c=>c.done('curse:bless')&&c.has('coin',45)},
  {name:'Two names on one sheet',steps:[dreams(false),run('promise @still @curseRookery @curseDesk write formdog whenroad untilrest margingoat !wear:curseBook @curseRookery @still @under !rest')],check:c=>c.done('curse:remember')&&c.has('curseWax')&&c.has('coin',45)},
  {name:'Her own nesting boxes',steps:[dreams(true),run('@fen @woods @fell listen promise @woods @fen @under @still @curseRookery @curseDesk write formrook whenroad untilrest !wear:curseBook @curseRookery @still @under @mine')],check:c=>c.done('curse:sisterfell')&&!c.f.broken&&!c.f.power&&c.done('curse:remember')},
  {name:'Carve and spend every cut',steps:[family(false),run('carvehook carvecomb carvemirror below enterpot sink comb mirror rise below surface')],check:c=>c.has('curseHook')&&c.f.room==='pot'},
  {name:'Six clean hunts',steps:family(false),check:c=>c.done('curse:clean')&&c.has('curseIvory',6)&&Object.values(c.f.results).every(x=>x==='tight')},
  {name:'Six severed knots',steps:family(true),check:c=>!c.has('curseIvory')&&Object.values(c.f.results).every(x=>x==='loose')},
  {name:'Break a line and glue it back',steps:[dog,run('@curseRookery @still @curseRookery @curseDesk patch')],check:c=>!c.f.power&&!c.f.broken},
  {name:'Wear the words out in the country',steps:[dog,run('@curseRookery @still @under !rest')],check:c=>c.has('curseWax')&&c.f.proved.dog&&!c.f.power},
  {name:'Leave the room in the middle of a hunt',steps:[table,run('readdog hunt fly1 @curseRookery !rest @curseTable bury2 fly3 melt hunt fly0 fly2 bury3 fly4 seal')],check:c=>c.has('curseIvory')&&c.f.results.dog==='loose'},
  {name:'Release wins a tie and the Hare copies iron',steps:[table,hunt('dog'),hunt('hare'),run('@curseRookery @curseDesk write formhare whenroad untilstock !wear:curseBook @curseRookery @still @under !remove:curseBook @mine @pass @market !wear:curseBook !buy:iron')],check:c=>c.has('iron',3)&&!c.f.power}
]
