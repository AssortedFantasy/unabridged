const go='green market quay free spire brass chromeKnee'.split(' ').map(id=>'go:'+id)
const seq=s=>s.split(' ').map(id=>'chrome:'+id)
const edit=answer=>({id:'chrome:edit',answer})
const film=(id,...tracks)=>['chrome:cut'+id,tracks.map((t,i)=>[...(i?['chrome:track'+i]:[]),edit(t)]),'chrome:live']
const fare=[go,'chrome:meet',film('fare','SNEE','EE..EE')]
const full=[fare,film('rain','EEN.SEEN','EE.SNEES'),film('dentist','ES.NEEE','EEE.EWE'),film('nerve','SSEEEE..','.SEEEE.N','NNEESNEE')]
const sweep=[full,seq('chute rail0 playnerve snag weave back chute snag weave snag weave snag jet'),
 seq('rail1 playnerve glide glide stall glide echo0 echo2 echo2 jet echo0 glide'),
 seq('rail2 playnerve glide snag glide stall glide echo0 weave echo2 glide echo0 stall echo0 glide')]
const spy=s=>s.split(' ').map(id=>id.startsWith('@')?'go:'+id.slice(1):'spy:'+id)
const rose=[fare,'chrome:train',spy('@spyWash bell @spyDesk @spyPress foldL2 model foldL3 bind @spyDesk @spyWash @spire'),
 seq('train cutshadow insert'),edit('SNEFFFN'),'chrome:track1',edit('NNEFWSE'),seq('live train'),
 spy('@spyWash @spyDesk @spyPress supper meetRose0 meetRose1 mole')]
export default [
 {name:'The seventh portrait',steps:[rose,spy('living @spyDesk @spyWash @spire paperFace1')],check:c=>c.done('spy:living')&&c.state.flags.spy.face===1&&c.f.films.shadow.star},
 {name:'A substitute in the van',steps:[rose,spy('troupe @spyDesk @spyWash @spire @free copy3 copy3 @spire @spyWash staff agent1 hard @spyDesk post3 pick1 dotake map doubleRole1 commit wait')],check:c=>c.state.flags.spy.report.some(line=>line.includes('A double went'))},
 {name:'Feet first',steps:[go,seq('meet cutfare stepE stepE track1 stepE stepE stepE stepE live')],check:c=>c.done('chrome:fare')&&!c.has('chromeTeeth')},
 {name:'A city without cameras',steps:[full,seq('train train chute rail0 playfare snag weave snag weave snag weave snag glide glide')],check:c=>c.has('chromeEye')&&c.done('chrome:spoons')},
 {name:'Vertical',steps:sweep,check:c=>c.has('chromeBike')&&c.has('chromeHands')&&c.done('chrome:sweep')},
 {name:'Double exposure',steps:[sweep,seq('back court face0 face1 screen face2 face5 face4 face3 screen wear1 foyer')],check:c=>c.done('chrome:free')&&c.trait('speed')>=1&&c.f.gifts[5]===2},
 {name:'Editing out the gun',steps:[fare,film('rain','EEN.SEEN','.EE..EES'),c=>{
   if(c.f.films.rain.debt<1)throw Error('Expected a sighting')
   return 'chrome:cutrain'
 },'chrome:track1',edit('EE.SNEES'),'chrome:live'],check:c=>c.f.films.rain.debt===0&&c.f.films.rain.star},
]
