import {ally} from '../heist/ledger.mjs'
import {wards,ward,beat,here,hub,risk,seen,sneak,heart,trail,posted,weight,weatherAt,score,reward,nick,place,issue,offer,hiding,work,foot,selected} from './law.mjs'

// One forecast function for travel hints and customs. It consumes nothing.
// Forecasts use the final duration available when the hint is drawn. Special
// journeys can change equipment or weather en route, so arrival is authoritative.
const calm=(f,i,now)=>Math.max(0,f.heat[i]-Math.floor(now/8)+Math.floor(f.now/8))
export function forecast(c,k,h=0){
  const f=c.f,i=ward(k)
  if(i<0||k===f.anchor)return
  const now=f.now+h,foreign=ward(f.anchor)!==i,guest=f.escort?.mode==='hide'
  const papers=posted(f,i,now),amount=reward(f,i,now),load=f.loads.length
  // The bill comes before inspection. Its two heat can trigger a check or
  // tip a close one, even when this arrival happens on reopening the roll.
  const bill=f.rival?.where===k&&!f.rival.met
  const heat=Math.min(9,calm(f,i,now)+(bill?2:0)),seeking=amount||heat>=5
  const inspect=guest||seeking||(foreign&&load)
  if(!inspect&&!bill)return
  const patrol=beat(i,now).includes(k),w=weatherAt(c,k,c.hour+h),night=(c.hour+h)%24<6||(c.hour+h)%24>=20
  const duty=load&&(foreign||seeking)?2+weight(f)-f.loads.filter(x=>x.lined).length:0
  const hunt=amount?Math.min(9,2+Math.ceil(amount/5)):0
  const strength=duty+hunt+2*Number(patrol)+Number(wards[i].seat===k)+Math.floor(heat/2)+3*Number(guest)+f.pursuit
  const road=score(Math.floor((sneak(c)+foot(c))/2),4)
  const assistance=(hiding(f,k)?3:0)+Number(ally(c,1))+Number(c.done('heist:returned1'))+Number(f.trust[i]>=3)+Number(seen(c,'spyBlue')&&i===5)
  const weather=Number(w.fog||w.storm)+Number(night)
  const evasion=5+road+assistance+weather+Number(f.shade>=now&&f.shade>0)*3
  const check=!inspect?'hotel':f.cover>0?'pass':strength>=evasion?'seize':strength===evasion-1?'close':'clear'
  return {i,k,foreign,check,bill,patrol,amount,heat,load,duty,guest,strength,evasion,papers,weather,road,assistance}
}
export function explain(x){
  if(!x)return ''
  const amount=x.amount?' · bounty '+x.amount:''
  const text={pass:'Papers cover this check',clear:'Clear',close:'Seen · +1 heat',
    seize:[x.load?'Impound top parcel':'',x.amount?'Lose up to 2 coin':'',x.guest?'Passenger seen':'',!x.load&&!x.guest&&!x.amount?'Questioned':''].filter(Boolean).join(' · ')}
  const bill='Rival’s bill · lose up to 2 coin and gain 2 heat'
  if(x.check==='hotel')return bill
  return (x.bill?bill+' · ':'')+text[x.check]+' · watch '+x.strength+' vs cover '+x.evasion+amount
}
export function modify(c){
  const f=c.f
  if(!f.active)return
  const busy=f.cases.length||f.escort||f.loads.length||f.heat.some(x=>x>=5)||f.rival&&!f.rival.met
  return a=>{
    let extra=''
    if(busy&&a.id.startsWith('go:'))extra=explain(forecast(c,a.id.slice(3),a.hours))
    else if(a.id==='heist:sell'||a.id==='heist:crown'||a.id==='heist:cut'||a.id==='spy:turn'||/^spy:copy\d+$/.test(a.id))extra='May open a writ in The Hue and Cry.'
    if(extra)a.hint=[a.hint,extra].filter(Boolean).join(' · ')
  }
}
export function cross(c,k){
  const x=forecast(c,k),f=c.f
  f.anchor=k
  if(!x)return
  const {check,i,amount,guest}=x,w=wards[i]
  if(x.bill){
    f.rival.met=true;risk(f,i,2)
    c.log('Someone has been living here under the name of '+f.rival.alias+'. There is a little matter of a hotel bill. '+nick(c,2)+' coin, +2 heat. Open Writs and witnesses to get even.')
    x.bill=false
    if(check==='hotel')return
  }
  if(check==='pass'){
    f.cover--
    c.log('The pass goes on the spike in the sentry box. '+f.cover+' covered inspections left.')
    return
  }
  if(check==='clear'){
    if(x.foreign&&x.load)c.log('Over the line in '+w.name+'. '+(x.patrol?'The patrol misses you by inches.':'The parcels are safe.'))
    f.pursuit=Math.max(0,f.pursuit-1)
    return
  }
  if(check==='close'){
    risk(f,i,1)
    c.log(w.watch+' takes down a good description. +1 heat here.')
    return
  }
  risk(f,i,1);f.pursuit=score(f.pursuit+1,3)
  c.log(w.sign+' '+explain(x)+'.')
  if(x.load){
    const load=f.loads.shift()
    const town=wards[i].seat
    if(f.impound.length===6){
      const lost=f.impound.shift()
      c.log('The oldest parcel in bond goes to auction. You lose '+c.item(lost.item).name+'.')
    }
    f.impound.push({...load,court:i})
    issue(c,i,'Running unentered goods',Math.min(3,load.bulk),k)
    c.log('You can redeem the parcel in '+place(c,town)+'. The warehouses hold six seizures between them.')
  }
  if(guest){
    f.escort.seen++
    issue(c,i,'Harbouring a fugitive',2,k)
    if(f.escort.seen>=2){
      f.escort.mode='caught';f.escort.lock=i
      c.log('At the second sighting, the officer takes your passenger by the arm. Stand bail or arrange an exchange at '+place(c,w.seat)+'.')
    }
  }
  if(amount){
    const n=nick(c,2),x0=x.papers[0]
    x0.strikes=Math.min(x0.strikes+1,6)
    c.log(w.watch+' takes '+n+' coin for the journey and adds a witness to the oldest posted writ. Shift your trail under Cover.')
  }
}
export const checkScene=c=>{
  const f=c.f,i=here(c),w=wards[i],x=selected(c),b=beat(i,f.now)
  return w.watch+' works '+b.map(k=>place(c,k)).join(' and ')+'. Change in '+(4-f.now%4)+'h. Heat drops every eight active hours. A tie goes to the watch.\n\nPatrol +2, court seat +1, passenger in hiding +3. The watch adds heat, pursuit, posted bounties and parcel bulk. Cover starts at 5. Guile, stealth and speed add up to 4. Night, fog, storms, friends and refuges help. Travel hints forecast the check. Passes are spent only on checks.\n\n'+
    'Pursuit '+f.pursuit+'/3 · '+f.cover+' passes · disguise '+Math.max(0,f.shade-f.now)+'h'+(x?' · selected writ for '+x.title:'')
}
export function cover(c,add){
  const f=c.f,i=here(c)
  const act=offer(c,add,'Cover')
  if(f.pursuit||f.heat[i]){
    const quick=trail(c)>=3||hiding(f,hub(c))
    act('lose','Break the trail','Reset pursuit and take 3 heat off this district.',()=>{
      f.pursuit=0;risk(f,i,-3)
      c.log('A seat by an open window, your cap hanging where anyone can see it. There’s another door behind the flour sacks.')
    },{hours:quick?1:4})
  }
  const mask=work(c)>=3||seen(c,'stageMask')||seen(c,'spyCherry')
  act('coat','Change your appearance','+3 cover for eight hours after changing. Does not stack.',()=>{
    f.shade=f.now+9
    c.log('For half a mile you concentrate on your shoulders, holding one a little higher than the other. A man with a sack comes up and asks after your mother.')
  },{cost:mask?{}:{cloth:1}})
  const pay=heart(c)>=4||c.done('bar:law2')?2:4
  act('fee','Pay a crossing guard','One pass, accepted at any inspection.',()=>{
    f.cover++;c.log('“If he wants to know who signed this,” says the guard, “tell him I had my orders.”')
  },{cost:{coin:pay}})
  if(seen(c,'gaolPaper'))act('van','Travel with the prison van','One pass',()=>{
    f.cover++;c.log('The turnkey has cut the bottom off the warrant and uses it for a bookmark.')
  },{cost:{gaolPaper:1},hours:0})
  if(seen(c,'wantedInk'))act('paste','Wash a customs mark onto your bags','One pass. A careful hand gets a second.',()=>{
    const n=work(c)>=4?2:1
    f.cover+=n;c.log('A damp impression, neat as cattle in a pen. '+n+' inspections covered.')
  },{cost:{wantedInk:1}})
  const paid=(f.tags['escort'+i]??-1)===Math.floor(f.now/24)
  if(c.done('spy:accord')||seen(c,'hostPass')||c.done('exchange:charter')||c.done('bar:law5')){
    act('escort','Claim a treaty escort','A pass from this district once per active day.',()=>{
      f.cover++;f.tags['escort'+i]=Math.floor(f.now/24)
      c.log('The letters are enough. A very young officer marches you across town, stops to buy a pastry and gives you the other one.')
    },{disabled:paid?'Already called on this office today':''})
  }
  if(f.heat[i]>=3&&heart(c)>=2){
    act('alms','Feed the watch at the end of shift','Remove 2 heat and gain one local friend.',()=>{
      risk(f,i,-2);f.trust[i]=Math.min(6,f.trust[i]+1);c.xp('heart')
      c.log('You sit on the overturned tub with the worst coat of the lot, eating your bread in the sun. When he goes back up he takes your name off the slate.')
    },{cost:{bread:1}})
  }
  for(const [j,w] of wards.entries()){
    const at=w.seat,res=forecast(c,at,1)
    if(!res)continue
    act('plan'+j,'Forecast '+place(c,at),explain(res),()=>{
      const b=beat(j,f.now+1)
      c.log('If you arrived in an hour · '+explain(res)+'. Posts at '+b.map(k=>place(c,k)).join(' and ')+'. Bonus cover from movement '+res.road+', friends '+res.assistance+', light and weather '+res.weather+'.')
    },{group:'Court seats',hours:0})
  }
}
