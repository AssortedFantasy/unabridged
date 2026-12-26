// Twin carts share a jet and tank. They carry independently. A clutch
// disconnects one runner for one step. The east cart can host a brass
// copy from the Ninth Borough. One report records both halves together.
import {create,hose,step,spray,move} from './pump.mjs'

const west={
  id:4,name:'Mother’s parlour',spots:[1,6,8],objects:['glass plate','tools','blue skirt'],
  heat:[3,2,0,1,0,3,2,1,2],wind:'WNSSE',sparks:[4,3,8,2,6,7,9,6,8,4,1]
}
const east={
  id:5,name:'Private darkroom',spots:[3,4,2],objects:['negative','cash box','letter'],
  heat:[1,3,2,1,0,2,3,1,2],wind:'SWNEE',sparks:[6,3,1,2,8,4,9,4,6,1,8]
}
const flip={N:'N',S:'S',E:'W',W:'E'}
const names={N:'North',E:'East',S:'South',W:'West',hold:'Hold both'}
const possible=p=>p.won.length>=2
const done=q=>possible(q.a)&&possible(q.b)
export function mobilise(f,g){
  const water=g.water+1
  return {
    a:create(west,{...g,trot:null,water}),b:create(east,{...g,water}),
    clutch:2+g.recall+Number(f.brigade.verdict==='cart')+Number(f.resolution==='hinge'),
    limit:10+g.extra+Number(f.brigade.verdict==='guild')+Number(f.resolution==='journey'),
    lock:'',jet:''
  }
}
const layout=(q,p,site)=>{
  const h=spray(p,q.jet)
  const row=i=>[i,i+1,i+2].map(k=>k+':'+(k===5?'base':h[k])+(k===p.at?'@':'')+(p.spots.includes(k)?'*':'')).join('   ')
  return site.name+' · '+p.won.length+' landed · '+(p.hand.map(i=>site.objects[i]).join(', ')||'empty')+
    ' · wind '+site.wind[p.turn%site.wind.length]+(site.sparks[p.turn]?' · spark '+site.sparks[p.turn]:'')+'\n'+
    [1,4,7].map(row).join('\n')+'\n'+site.objects.map((s,i)=>p.spots[i]?s+' '+p.spots[i]:p.won.includes(i)?s+' safe':s+' aboard').join(' · ')
}
export function both(q){
  return 'Two banks · '+(q.limit-q.a.turn)+' moves left · '+q.a.water+' water · jet '+(q.jet||'off')+' · '+q.clutch+' clutch uses · '+(q.lock?q.lock+' held':'coupled')+
    '\n\n'+layout(q,q.a,west)+'\n\n'+layout(q,q.b,east)+(q.b.trot?'\n'+q.b.trot.name+' in '+q.b.trot.at+'.':'')+
    '\n\nLand two at each base. @ cart · * parcel · number after room is heat. The east cart mirrors left and right. A blocked cart waits. The same jet cools both maps.'
}
export function command(q,d){
  const advance=(p,site,side,direction)=>{
    const model={...p,jet:q.jet}
    const dest=direction&&side!==q.lock?step(p.at,direction):0
    return (dest&&move(model,site,dest))||move(model,site,p.at)
  }
  const a=advance(q.a,west,'west',d==='hold'?'':d),b=advance(q.b,east,'east',flip[d])
  return {next:{...q,a:a.next,b:b.next,jet:'',lock:'',clutch:q.clutch-Number(!!q.lock)},text:'West · '+a.text+' East · '+b.text}
}
const report=q=>q.a.won.map(i=>west.objects[i]).concat(q.b.won.map(i=>east.objects[i]))
function finish(c,q){
  const f=c.f
  f.twins=null
  if(!done(q)){
    c.log('The carts come back to the landing. Too little saved for a claim. Ise offers to go over the two rooms again on the sand table.')
    return
  }
  const n=q.a.won.length+q.b.won.length
  c.log('On the landing · '+report(q).join(', ')+'.')
  if(!c.done('fire:banks')){
    c.mark('banks','Brought two handcarts through the same fire')
    c.give('fireClutch');c.xp('craft',2)
    c.log('Ise’s mother is waiting in a chair between the two houses. “Don’t look so cross, dear. He came back for me after all.” She keeps one foot on the axle. The little brass clutch is yours. Carry it to take one free recall on future single calls.')
  }
  if(q.a.won.includes(0)&&q.b.won.includes(0)&&!c.done('fire:portrait')){
    c.mark('portrait','Developed the last picture of Sawyers’ Lane')
    c.give('firePortrait')
    c.log('Ise lays the negative against the plate. At the top of a ladder stands her father with a woman on his back. It is a photograph of the fire her mother survived. There is a second figure in the window behind them. “That’s me,” Ise says. “He went down past me.”')
  }
  if(n===6&&!c.done('fire:both')){
    c.mark('both','Saved every parcel on both banks in one run')
    c.give('gem',2)
    c.log('The cash box has a false bottom holding two stones. The letter sewn into the skirt says they belong to the first person who gets the whole family into the same room.')
  }
  f.bankBest=Math.max(f.bankBest,n)
}
export function twins(c,add){
  const f=c.f,q=f.twins
  if(done(q))add('bankStop','Land both carts now',{hours:0,hint:report(q).join(', ')+'. Keep this result.'},()=>finish(c,q))
  for(const [d,name] of Object.entries(names)){
    const r=command(q,d)
    add('bank'+d,name,{group:'West controls',hours:0,hint:r.text},()=>{
      c.log(r.text)
      if(r.next.a.turn>=q.limit||r.next.a.won.length+r.next.b.won.length===6)finish(c,r.next)
      else f.twins=r.next
    })
  }
  if(q.clutch)for(const lock of ['west','east','']){
    if(lock===q.lock)continue
    add('brake'+(lock||'off'),lock?'Brake '+lock+' for one move':'Release the brake',{hours:0,group:'Clutch',hint:lock?'Spend one clutch use on the next step. The fire spreads on both banks.':'Reconnect the carts.'},()=>{
      q.lock=lock;c.log(lock?'A pin slips through the '+lock+' wheel.':'The carts turn together.')
    })
  }
  if(q.a.water)for(const [k,v] of [...Object.entries(hose),['',[]]]){
    if(k===q.jet)continue
    const preview=p=>v.map(j=>j===5?'base':spray(p,k)[j]).join(' ')
    add('pipe'+(k||'off'),k?'Cool '+v.join('–')+' on both banks':'Shut both jets',{group:'Shared pump',hours:0,hint:k?'Heat after jet · west '+preview(q.a)+' · east '+preview(q.b)+'. One water on stepping.':''},()=>{
      q.jet=k;c.log(k?'The jet divides in two.':'Both pumps fall silent.')
    })
  }
  if(!done(q))add('bankQuit','Bring the carts back',{hours:0,hint:'End this attempt. Try again from the beginning.'},()=>finish(c,q))
}
export function alarm(c,add,g){
  const f=c.f
  if(!f.brigade.verdict)return
  const q=mobilise(f,g)
  add('banks',f.bankBest?'Run both banks again · best '+f.bankBest+'/6':'Take the alarm across the river',{group:'Both banks',hint:q.limit+' moves · '+q.a.water+' water · '+q.clutch+' clutch uses. Land two parcels per bank. Recover the two pieces of a photograph together.'},()=>{
    f.twins=q
    c.log('Two calls at once. The river is low enough for a single shaft to turn a cart on either bank. Ise runs to the west controls. “My mother lives there.”\n\n'+({
      main:'The new public main runs under the bed. Ise opens it for an extra tank of water.',
      guild:'The private brigade lend you a minute of their time. One extra move.',
      cart:'A little part from Cobb’s cart fits the wheel exactly. One extra use of the clutch.'
    })[f.brigade.verdict]+'\n\nNorth and south move both alike. East and west move them apart or together. Brake one to steer the other alone. Your jets always point to the same numbered rooms.')
  })
  if(c.done('fire:portrait')&&!f.reunion)for(const [id,label,reward,text] of [
    ['wall','Hang the picture on the pump house wall','The workers keep the evidence. Gain a town watch advantage.','A little note goes up beneath the picture. “Please remember to look behind everybody you save.” A new recruit studies it for a very long time and then looks behind Ise. She laughs for the first time since the fire.'],
    ['pocket','Give Ise both pieces','Ise can choose who sees it. She teaches you to work by feel.','Ise keeps one half of the picture and gives the other to her father. On Sundays they meet in the corner of the public room. Their hands come up at the same time to hold the glass against the light.']
  ])add('family'+id,label,{group:'The photograph',hint:'Permanent. '+reward+(id==='wall'?' City watches need just one valve.':' Extra water on every single call.')},()=>{
    f.reunion=id;c.xp('heart',2);c.log(text)
  })
}
