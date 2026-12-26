const go='green market quay free spire brass chromeKnee'.split(' ').map(id=>'go:'+id)
const seq=s=>s.split(' ').map(id=>'chrome:'+id)
const edit=answer=>({id:'chrome:edit',answer})
const film=(id,...tracks)=>['chrome:cut'+id,tracks.map((t,i)=>[...(i?['chrome:track'+i]:[]),edit(t)]),'chrome:live']
const fare=[go,'chrome:meet',film('fare','SNEE','EE..EE')]
const full=[fare,film('rain','EEN.SEEN','EE.SNEES'),film('dentist','ES.NEEE','EEE.EWE'),film('nerve','SSEEEE..','.SEEEE.N','NNEESNEE')]
export default [
 {name:'Feet first',steps:[go,seq('meet cutfare stepE stepE track1 stepE stepE stepE stepE live')],check:c=>c.done('chrome:fare')&&!c.has('chromeTeeth')},
 {name:'A city without cameras',steps:[full,seq('train train chute rail0 playfare snag weave snag weave snag weave snag glide glide')],check:c=>c.has('chromeEye')&&c.done('chrome:spoons')},
]
