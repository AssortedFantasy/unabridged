import {weather} from '../weather/climate.mjs'
import {districts,send,depart,route,summary,title,onDay} from './roads.mjs'
import {read,fast} from './bench.mjs'
import {version,issue} from './editions.mjs'
import {outOfDate} from './returns.mjs'

// A report both sends the local bulletin outward and commissions news from
// the far stop. The recipient can send a second bag in response to an appeal.
// Each ordinary notice gives a verifiable lead into another adventure.
const ordinary={
  inn:['The door upstairs has started to splinter. Enquiries concerning the knight to the innkeeper.'],
  green:['The price of day labour at Beck’s oven holds at three pennies and two loaves. Only seven-year-olds may draw steel on the green.','Rue has pointed out a stand of trees where the hours show in the wood. Another hand on each harvest.','core:home'],
  market:['Cloth Market stays open through the night. Ring the bell for service. Prices of bread, salt, herbs and common timber alike, two pennies each.'],
  woods:['Cutters ask that the marks of a bell, a spoon and a drum be left legible on the young trees. Enquire on the green.','The post to the old wood is open. A horn of ink will be needed at the collection. Beck still pays eight.','core:post'],
  fen:['Sluice workers are to look out for a change in the light at the Mouth. There is a run of moon eels at the lock.'],
  quay:['The run at the steps is best at five in the morning and five in the evening. Bring no tackle.','The lost tributary has returned and three fish can be had from the steps at any hour.','deep:river'],
  coast:['Salt pans hiring all hours. New pilots are to ask for the Magpie.'],
  pass:['The linseed men will pay two bottles for a turn at the press.'],
  mine:['Bar iron may be made at the adit. Bring your own timber. For the flooded workings ask for the cage.'],
  ruin:['There are thirteen stone knights in the keep and one is looking down at his hand. A watch is asked to keep young birds off it.','Three ore and two bunches of herbs per loaf delivered to the mouse cavalry. No stamps accepted.','key:house'],
  high:['The road divides at the snow line. The southern party goes by Ibis Gate and travellers for the Blue Stair go up.'],
  fell:['The wall road to Kettle Country is clear. Anyone hearing a pack in the heather is advised to look at their hands before going farther.'],
  red:['There are patches of moving ground on the road to the Pale Reach. Walk in single file where the steam comes through.'],
  frost:['Two roads still open to the south. Steam from Kettle Country is plainly visible from the ice falls.'],
  sky:['No freight is to be set down on the moving portion of the stair. The Meridian reached on foot by this road.'],
  glass:['Visitors to the shrine report seeing their own footprints a little ahead of them on the glass. No cause for alarm.'],
  free:['Passengers for the Last Court may change here.'],
  court:['The bench of three kings is hearing cases. Meals for the new prisoners are being put up by the support kitchen at the steps.'],
  still:['There are new arrivals on the far bank. State your business plainly when you come to the Eastern Register.'],
  ink:['Letters collected under the pier should be surrendered to Orla with as much sand as is still adhering.','The post to the Banks has opened. A life on the islands may be followed from the writing table on the pier.','letter:office'],
  spire:['A basket was cut down from the fourth tower yesterday. Jem Low gives notice that a fee is due for the contents regardless of the means of descent.'],
  clock:['The guards take no responsibility for watches left on the platform.','Edie Venn has been accounted for. Her father asks anyone who has taken down her description to cross it off the missing list.','loop:reunion'],
  brass:['Office workers on the surface at noon only. Inquiries for the foundries should be directed downstairs.'],
  veil:['Early travellers have carried the street curtain away with them on their hats. There will be a delay at the border until it is returned.'],
  vine:['An order at the White Apron may be filled by taste. Apprentice cooks have been seen running all over the cantons for ingredients.'],
  sun:['The western turn out of the gate is for Shingle Bay. Travellers may also reach the Windward Steps in a single day.'],
  under:['The diving chamber is taking passengers. Travellers going directly to Stillwater should keep to the upper shore.'],
  steppe:['The whole of a long street has passed out of sight over the grass. Please give both old and new sites when sending notices of marriage.'],
  rim:['Landships hauled up at the wheel yard for the season. The postal road is to be run under racing rules.','The road list is good for free passage on the post ships. Ask for the Wheel Yard.','wheel:post'],
  jade:['The streams are being numbered at their mouths. Drivers for the Rib Roads should keep the white arches to their front.'],
  bone:['Toll collectors are to measure a wheel at its widest part. The arches are narrower on the way to the Lantern Sea.'],
  orchard:['New visiting hours at the surgery. The Damson School asks that very young children keep a hand inside the gate where it can be seen.']
}
const trouble={
  frost:['The pump lever has frozen to the shaft. The first family up in the morning sits on it to get it moving.',{oil:1},'A small child is in charge of keeping the new joint greased. We have had water before breakfast.'],
  wet:['A drip over the cash drawer has turned the first hour’s takings into a book of little wet leaves.',{cloth:1},'Drawer dry and receipts hung on the line in order of value. The smallest are blowing about a good deal.'],
  fog:['Fog across the landings. We’ve been tying the smaller schoolchildren end to end with anything we can lay hands on.',{rope:1},'Now they follow the line round to the door themselves, except for one little boy who goes round twice.'],
  heat:['The butter will run out of the cask. We’ll be keeping the fresh fish down the well tonight.',{salt:2},'Fish packed. No flies. One man down the well to put back the bucket.'],
  storm:['Half the roof is off the post room. We have put boards over the pigeonholes. The last of it will go at the next big gust.',{wood:2},'New battens up. Nineteen deeply offended pigeons have been given their room back.'],
  clear:['A family arrived on the last carrier. The children have not eaten since the second change of horses.',{bread:2},'All three asleep in the bed at the back. The youngest had a heel of bread still tucked in a fist.'],
  cloud:['Twelve applications for a single bed in the school. Will you let us have some writing materials? We have to say no in eleven different ways.',{msgSheet:2},'Eleven letters of refusal duly written and torn up. We will try two shifts of six.']
}
const predicament=w=>w.storm?'storm':w.frost?'frost':w.wet?'wet':w.fog?'fog':w.heat?'heat':w.kind==='cloud'?'cloud':'clear'
function bulletin(c,k,h) {
  const w=weather(c,k,h),[first,then,key]=ordinary[k]
  // Only current market conditions are observable. A long action might have
  // advanced the yard past the time the carrier actually took this sheet.
  const t=h===c.hour&&c.state.flags.exchange?.towns?.[k]
  const market=t?'\nThe Twelve Yards ledger reads '+t.health+'/8. '+(t.need.length?'Short of '+t.need.join(', ')+'.':'No household shortage recorded.'):''
  const changed=key&&(c.state.marks[key]?.hour??Infinity)<=h
  const detailed=version(c,k,h)>0
  const main=detailed?issue(c,k,h):changed?then:first
  const extra=detailed&&k==='clock'&&changed?' '+then:''
  return title(c,k)+' · '+onDay(h)+' · '+w.kind+', '+w.temp+'°C, wind '+w.direction+' '+w.wind+'.\n'+main+extra+market
}
const horizon=c=>c.done('weather:network')||c.trait('weather')?48:read(c)>=4?36:24
const fee=c=>c.done('press:issue')||read(c)>=5?{}:{msgSheet:1}
export function report(c,b,h) {
  const f=c.f
  if(b.aid){
    const won=h<=b.until
    b.kind='receipt'
    b.name='From '+title(c,b.dst)
    b.text=won?trouble[b.aid][2]:'We have it safe. It arrived too late for the first need. We’ll put the rest by till next time.'
    b.goods=won?{coin:6,msgWaybill:1}:{coin:2}
    if(won) {
      f.help[b.dst]=true
      if(Object.keys(f.help).length>=6)c.mark('relief','Got relief to six post stops in time')
      f.wires[b.dst]=Math.max(f.wires[b.dst]||0,h+72)
    }
  } else {
    const k=b.dst, w=weather(c,k,h)
    b.kind='bulletin'
    b.edition=version(c,k,h)
    b.name='Bulletin · '+title(c,k)
    b.trouble=predicament(w)
    b.text=b.sent+'\n\nExchanged for\n\n'+bulletin(c,k,h)+'\n\n'+trouble[b.trouble][0]
    b.until=h+b.span
    f.wires[k]=Math.max(f.wires[k]||0,b.until)
    f.published[k]=true
    if(Object.keys(f.published).length===32)c.mark('all','Exchanged road reports with every public post')
  }
  depart(c,b,b.dst,b.returnTo,h,b.swift)
}
export function clipping(c,b) {
  c.f.clippings[b.place]={text:b.text,trouble:b.trouble,until:b.until,used:false,edition:b.edition??0}
  c.f.source=b.place
  c.f.page='clip'
  c.xp('lore')
  c.log('You unpin the local copy. The other copy is up at '+title(c,b.place)+'.')
}
function projection(c,k){
  if(!c.trait('weather')&&!c.done('weather:network')&&read(c)<3)return ''
  return [3,6,12].map(n=>n+'h '+weather(c,k,c.hour+n).kind).join(' · ')
}
export function newsScene(c) {
  const f=c.f
  if(f.page==='news'||f.page==='region')return bulletin(c,c.at,c.hour)+'\n\nExchange with another post to get fast service there for '+horizon(c)+' hours from the moment the report lands. Return copies include requests for help. Read '+Object.keys(f.clippings).length+' places, reached '+Object.keys(f.published).length+'/32, aided '+Object.keys(f.help).length+'.'
  if(f.page==='wire')return 'To '+title(c,f.source)+' · '+(projection(c,f.source)||'Forecasts require Lore + reading 3, a forecaster’s tablet or the weather network.')+'\n\n'+(f.wires[f.source]>c.hour?'Reports in force for another '+(f.wires[f.source]-c.hour)+'h.':'A new report puts a fresh horse on the road.')+' A news exchange needs a sheaf of bank paper unless you have printed an issue or have Lore + reading 5.'
  if(f.page==='clip'){
    const x=f.clippings[f.source]
    const warning=outOfDate(c,f.source,x)
    return (warning?warning+'\n\n':'')+x.text+'\n\n'+(x.used?'Help sent.':x.until<c.hour?'The appeal has closed.':'Need '+summary(c,trouble[x.trouble][1])+' by '+onDay(x.until)+'.')
  }
}
export function news(c,add,show) {
  const f=c.f
  if(f.page==='news')districts.forEach(([name,keys],i)=>add('district'+i,name,{hours:0,group:'Exchange reports',hint:keys.map(k=>title(c,k)).join(', ')},()=>{
    f.region=i;show('region','Each card has a date stamp in the bottom corner.')
  }))
  if(f.page==='region'){
    for(const k of districts[f.region][1])add('source'+k,title(c,k),{hours:0,group:'Stops',hint:(f.clippings[k]?'Clipping on file. ':'')+(f.wires[k]>c.hour?'Fast service. ':'')+(f.help[k]?'Aided. ':'')},()=>{
      f.source=k;show('wire','Two envelopes, one going and one for an answer.')
    })
    add('news','Other districts',{hours:0,group:'Reports'},()=>show('news','The records lie under a carved wooden bird.'))
  }
  if(f.page==='clip'){
    const x=f.clippings[f.source],[,cost]=trouble[x.trouble]
    const travel=route(c,c.at,f.source,c.hour,true).hours||1
    if(!x.used&&x.until>=c.hour)add('aid','Send a relief parcel',{group:'Answer the appeal',cost,hours:0,
      hint:'Express, '+travel+'h. On time pays 6 coin and a warrant, extends service to 72h. Late pays 2.'},()=>{
        x.used=true
        send(c,{kind:'report',aid:x.trouble,until:x.until,name:'Relief',returnTo:f.home},c.at,f.source,true)
        c.xp('heart',2)
        show('book','The seal of the parish lets this bag go through without delay.')
    })
    add('wire','Back to the wire',{hours:0,group:'Reports'},()=>show('wire','You put the sheet back under the glass.'))
  }
  if(f.page==='wire'){
    const k=f.source
    if(f.clippings[k])add('clip','Read the latest exchange',{group:'Reports',hours:0},()=>show('clip','The type has bitten right through the page.'))
    add('report','Send this stop’s report',{group:'Reports',hours:0,cost:fee(c),
      disabled:c.at===k?'Choose a different stop':f.wires[k]>c.hour&&!outOfDate(c,k,f.clippings[k])?'Still in force':f.mail.some(b=>b.place===k)?'Report already in the post':'',
      hint:'Reply goes to '+title(c,f.home)+'.'},()=>{
      send(c,{kind:'report',name:'Local news',place:k,returnTo:f.home,span:horizon(c),sent:bulletin(c,c.at,c.hour)},c.at,k,fast(c))
      show('book','In exchange for the news from here, the correspondent at '+title(c,k)+' will send a little of their own.')
    })
    add('region','Other stops',{hours:0,group:'Reports'},()=>show('region','The whole sheet is laid open.'))
  }
}
