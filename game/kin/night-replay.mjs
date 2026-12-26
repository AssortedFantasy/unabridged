const door=['go:green','go:vine','go:orchard','go:kinPost','kin:bag','go:kinNight']
const walks=['3/412140','3/4/512150','3/451260','34..3/51260','36...3/47...4/512150','3.6..3/4.7.474/.581290']
const path=s=>[...s].map(k=>'kin:'+({'.':'nightWait','/':'nightRecord','?':'nightMap','-':'nightUndo'}[k]||'step'+k))
const all=walks.map((s,i)=>['kin:dream'+i,path(s),'kin:wake'+(i%2)])
export const nightTests=[
 {name:'The unseen shift',steps:[door,all,'kin:dorm'],check:c=>c.done('kin:night')&&c.f.night.kept.length===6&&c.has('kinSlippers')},
 {name:'Keep an echo while out',steps:[door,'kin:dream0',path('3/4??'),'go:kinPost','go:kinNight',path('1-140'),'kin:wake0'],check:c=>c.f.night.results[0]===0&&!c.f.night.kept.length}
]
