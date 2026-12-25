import {paths} from './stations.mjs'
// The Road Meeting has eight delegates, one per district. Twelve rented
// hearths elect each. Others can live, worship and work here without a vote.
// Keep state under f.towns. Never write another adventure's decisions.
export const parties=['Kneelers','Six Houses','Threshers','Thursday','New congregation']
export const faces=['Mother Dain','Sal','Garen','Nelly Gray','Maya']
export const founding=[
  ['Kneelers','At the first of the three old toll bars a woman cut the strap of the officer’s shield and took him by the wrist. They knelt there till the wool convoy went through unmolested. Ask a Kneeler her name and you’ll get Orra or Orra’s maid, according to which edge of the country you’re on.\n\nThe Crown pays the stipends now. There is a free burial, a reading at dawn, the distribution of meat from the lord’s kitchen. A promise to defend the road. They mean it.','A majority keeps a watch that reduces fear. The levy can make a hungry district go short.'],
  ['Six Houses','The porters never did get back to the bier. On the sites where they had put the pieces of the City Boy down there arose six companies of bearers. In a few towns you still see an empty stretcher borne round the parish at night. The sick can climb on and ride.\n\nThey have their own scales, their own loans, their own law of maintenance. They married my sister to a man who gave her everything he earned, and wouldn’t give her a separation when she asked.','Their stores take the edge off want. A house founded through the Division rallies them, unless the founder’s own congregation is standing.'],
  ['Threshers','After the last bad harvest several families arrived at the conclusion, separately, that the dead return to the field they last worked in. For this reason there have been cases of men asking to carry out a single day’s labor beside their wives on the point of death.\n\nThey won’t swear on a book. You lay a hand in soil to make a promise. They’ll give you seed without surety. They’ll turn you out for employing a bailiff.','In poor districts they recruit for redistribution. Given the chair they can reduce both want and fear where either runs high.'],
  ['Thursday','There’s a room above the cooper’s, paid out of stop money on every barrel. On Thursday afternoons anyone can get up and propose a use for the funds. The one thing they can’t spend it on is worship. A good many keep a votive shelf at home. Others know, with the steadiness of a person who’s come through a fever, that they will never see their dead again.\n\nThey keep figures. They do occasionally let a man go under while they check them.','A majority opens the district books. Public accounts save food and slow the spread of violence when help reaches town.'],
  ['New congregation','Maya has your rule copied on the back of a prospectus for a brick kiln. She goes out on her own time to read it at other people’s doors. “You can tell the ones that always vote the same way. They want to know who wrote it. The ones who might change, they want to know who’s paying my fare.”','Offer your own church to the Road Meeting at the hospice. Your party can stand for either side of each question. A parish or a saint in office helps support it.']
]
// Name, links, rents (want, fear), oldest delegate for breaking ties, rolls,
// chronic burden (0 food, 1 intimidation), one older milestone that alters it,
// elective witness. Authority comes from the person who pays the hearth rent.
export const districts={
  green:['Well ward',['vine','quay','pass'],[2,0],2,[2,3,5,2,0],0,'core:home',
    'The bailiff carries a rod with twelve notches in it. The stove in the schoolroom has been cold since the Reversal. They would have to cut the rod for fuel to get the bailiff to notice.'],
  quay:['Ropemakers',['green','free','mine'],[2,2],1,[1,5,2,4,0],1,'deep:river',
    'Two shifts rent the same houses. At the bell the mattresses are turned over and the wash things passed hand to hand on the doorstep. It’s hard to get both shifts together for a meeting.'],
  pass:['Toll bar',['green','court','mine'],[1,2],0,[6,2,3,1,0],1,'road:reckoning',
    'The Kneelers stand the night watch here. At each change of guard they count the sleepers in the ditch and put the number in the book under Weather.'],
  mine:['Shaft end',['pass','quay','steppe'],[3,1],3,[2,3,1,6,0],0,'deep:refuge',
    'All through the miners’ cottages there are lamps burning, and all through the little chapel too. When a shift gets stuck down there the children are allowed to sleep in their boots.'],
  vine:['Press lane',['green','free','steppe'],[1,2],2,[2,4,5,1,0],0,'school:graduate',
    'At the end of an alley that smells of hot sour grapes stands an inn whose best room is let to an old revolutionary. She is always out when the visitors call. The washing on the line is very fine.'],
  free:['West stair',['quay','court','vine'],[2,1],3,[3,3,1,5,0],0,'silk:union',
    'A different guild to each landing, with its own rules for the admission of daughters. All seven have to carry the same water up the same hill.'],
  court:['Gate ward',['pass','free','steppe'],[0,3],0,[6,4,1,1,0],1,'heist:trial',
    'The guards live on one side of the gate and the families of their prisoners on the other. For the greater part of the day the gate is open. You see them holding it for one another.'],
  steppe:['Outer camps',['vine','court','mine'],[3,1],1,[1,5,4,2,0],1,'atlas:finish',
    'An entire settlement has come and gone and left its marks on the grass since the last count of hearths. The district clerk can take a horse at full gallop and come back with a signature.']
}
export const places=Object.keys(districts)
export const members= f => f.admit ? [0,1,2,3,4]:[0,1,2,3]
export const clamp=n=>Math.min(5,Math.max(0,n))
export const lead=d=>d.roll[d.chair]===Math.max(...d.roll)?d.chair:d.roll.indexOf(Math.max(...d.roll))
export const current=(c,k=c.at)=>c.f.towns[k]
export const name=k=>districts[k][0]
export const districtSetup=()=>Object.fromEntries(places.map(k=>{
  const [,,[want,fear],chair,roll]=districts[k]
  return [k,{want,fear,chair,roll:[...roll],fed:false,peace:false,voice:-1,worker:-1,kitchen:false,school:false,watch:false,report:'',loan:0}]
}))
export function support(d,i,n=1) {
  for(let j=0;j<n;j++) {
    const high=Math.max(...d.roll.filter((_,k)=>k!==i))
    if(!high)break
    // Draw from the largest other party. Prefer incumbent on a tie.
    const other=i!==d.chair&&d.roll[d.chair]===high ? d.chair:d.roll.findIndex((x,k)=>x===high&&i!==k)
    d.roll[other]--
    d.roll[i]++
  }
  d.chair=lead(d)
}
export function compact(f,k) {
  const d=f.towns[k]
  return name(k)+' · '+parties[d.chair]+' · want '+d.want+' · fear '+d.fear+(d.kitchen?' · oven':'')+(d.watch?' · patrol':'')+(d.school?' · school':'')+(d.voice>=0?' · pledged':'')
}
// Two researched stops on one walk put that road's findings on the roll.
// A school, an outside deed and a finding in the same ward count only once.
const records=Object.fromEntries(Object.entries(paths).map(([k,p])=>[p.ward,'pilgrim:living'+k]))
export const standing=(c,k)=>c.done(districts[k][6])||!!records[k]&&c.done(records[k])
export function witnesses(c) {
  const f=c.f
  return places.filter(k=>f.towns[k].school||standing(c,k)).length
}
export const over=f=>f.bills.length
export const law=(f,key)=>f.enacted.includes(key)
export function solidarity(c,k) {
  return !!(c.state.flags.shrine?.houses?.includes(k))
}
// A term is deliberately convened. Neither waiting, sleeping, travel nor
// playing other modules advances this clock. Use a simultaneous snapshot
// of the outgoing chairs for all missionary pressure.
export function forecast(c,k) {
  const f=c.f,d=f.towns[k],[,edges,,, ,risk]=districts[k],seat=d.chair
  const protectedHere=standing(c,k)
  const strained=d.want>=3||d.fear>=3
  const lawWatch=law(f,'warrant')
  let want=d.want, fear=d.fear
  // Districts need food and peace, mitigated by the chosen form of relief.
  want+=Number(!d.fed)
  fear+=Number(!d.peace && (strained || risk===1))
  if(!protectedHere && (f.term+places.indexOf(k))%3===0) {
    if(risk===0)want++
    else fear++
  }
  if(d.kitchen||law(f,'granary')&&d.fed)want--
  if(d.watch||law(f,'jury')&&d.peace)fear--
  if(seat===0){fear--;if(!d.fed&&want>=3)want++}
  if(seat===1)want--
  if(seat===2){if(want>=3)want--;if(fear>=3)fear--}
  if(seat===3 && (d.fed||d.peace)){want--;fear--}
  if(seat===4 && (solidarity(c,k)||c.done('shrine:saint'))){want--;fear--}
  if(law(f,'common')&&d.school)want--
  if(lawWatch){fear--;if(seat!==0&&!d.peace)fear+=2}
  if(law(f,'cottages')&&risk===0)want--
  if(d.loan){want++;fear++}
  want=clamp(want);fear=clamp(fear)
  const weight=[fear*2,want+1,want>=3?6:1,d.school?4:1,0]
  weight[seat]+=2
  for(const n of edges)weight[f.towns[n].chair]+=d.school?1:2
  if(d.worker>=0)weight[d.worker]+=5
  if(solidarity(c,k))weight[f.admit?4:1]+=3
  if(f.admit&&c.done('shrine:church'))weight[4]+=2
  if(fear>=4)weight[0]+=2
  if(law(f,'printing'))weight[3]+=2
  if(law(f,'glean'))weight[2]+=2
  if(law(f,'endow'))weight[1]+=2
  if(lawWatch)weight[0]+=2
  const active=members(f)
  const best=Math.max(...active.map(i=>weight[i]))
  const winner=weight[seat]===best?seat:active.find(i=>weight[i]===best)
  const swing=Number(winner!==seat||d.roll[seat]<7)*(d.worker===winner&&d.fed&&d.peace?2:1)
  const next={...d,want,fear,roll:[...d.roll]}
  support(next,winner,swing)
  return {...next,swing,winner,weight}
}
export function nextTerm(c) {
  const f=c.f,changes=places.map(k=>forecast(c,k))
  const flipped=[],riot=[]
  for(const [i,k] of places.entries()) {
    const d=f.towns[k],n=changes[i]
    const line=[]
    if(n.chair!==d.chair) {
      flipped.push(name(k)+' to '+parties[n.chair])
      line.push('The delegate’s seat passes from '+parties[d.chair]+' to '+parties[n.chair]+'.')
    }
    if(n.want===5||n.fear===5) {
      riot.push(name(k))
      f.harm++
      line.push(n.fear===5?'Two doors broken in last night. A family is sleeping at the cart shed.':'The poor box is empty. Names have been struck off the register to shorten the queue.')
    }
    if(!line.length)line.push(n.swing?'A canvass in the yards brought a shift to '+parties[n.winner]+'.':'The ward held its ground.')
    Object.assign(d,{want:n.want,fear:n.fear,roll:n.roll,chair:n.chair,
      fed:false,peace:false,voice:-1,worker:-1,loan:0,report:line.join(' ')})
  }
  f.term++
  f.shifts=4+Number(law(f,'fund'))+Number(c.done('pilgrim:hearth'))
  f.leaflet=false;f.floor=-1;f.motion=-1
  if(!riot.length)c.mark('quiet','Brought all eight wards through a quiet term')
  if(places.every(k=>f.towns[k].want<=1&&f.towns[k].fear<=1))c.mark('enough','Left no ward in serious want or fear')
  c.log((flipped.length?'Seats changed · '+flipped.join(', ')+'.':'The same eight delegates come up the road.')+' '+(riot.length?'Reports of hunger or violence · '+riot.join(', ')+'. See the roll before the next vote.':'No district reports an eviction or empty poor box.')+' You have '+f.shifts+' commissions this term.')
}
export function rollText(c,k) {
  const f=c.f,d=f.towns[k],n=forecast(c,k)
  const seats=members(f).map(i=>parties[i]+' '+d.roll[i]).join(' · ')
  return compact(f,k)+'. '+seats+'.\n\n'+districts[k][7]+' '+d.report+'\n\n'+(d.fed?'Fed. ':'')+(d.peace?'Protected. ':'')+(d.worker>=0?parties[d.worker]+' campaigning. ':'')+'If the term closed now · '+n.want+' want, '+n.fear+' fear, '+parties[n.chair]+' take the seat. '+(n.swing?parties[n.winner]+' gain up to '+n.swing+' hearths.':'No swing.')+(standing(c,k)?' Your earlier work prevents the local shock.':'')
}
