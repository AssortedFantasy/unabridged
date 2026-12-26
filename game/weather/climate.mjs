// No imports, ticks, gear reads or RNG draws. Safe in focused replays without
// weather and in bonuses(). Prefer an explicit neighbouring atlas ID when a
// private location could be anywhere. Wind direction is where the air GOES.
// season(c[, absoluteHour]) = spring | summer | autumn | winter, 14 days each.
// weather(c[, placeId, absoluteHour]) => {kind,region,season,temp (°C),wind
// (0..5),direction (N/E/S/W),rain,snow,wet,storm,fog,frost,heat}. Flags are
// booleans. Storm includes blizzard. Wet includes snow. Names below are stable.
export const seasons=['spring','summer','autumn','winter']
export const season=(c,h=c.hour)=>seasons[(Math.floor(h/336)%4+4)%4]
export const kinds=['clear','cloud','fog','rain','storm','snow','blizzard','heat']
// Place, public title, hours east of landfall, warmth, moisture bias, wind.
export const zones={
  shore:['coast','Western shore',0,1,9,1],
  jade:['jade','Mangrove belt',3,10,16,0],
  marsh:['fen','Low water',4,0,13,-1],
  orr:['green','Orr valley',6,0,1,0],
  court:['court','Eastern towns',9,2,-3,0],
  high:['high','Windward range',12,-8,3,1],
  sky:['sky','Cloud country',10,-5,2,1],
  frost:['frost','Pale Reach',15,-16,-2,1],
  steppe:['steppe','Grass sea',18,3,-12,1],
  sun:['sun','Red desert',21,14,-28,1],
  deep:['under','Below ground',0,0,0,0]
}
const explicit={
  coast:'shore',rim:'shore',ink:'shore',jade:'jade',bone:'jade',fen:'marsh',still:'marsh',
  inn:'orr',green:'orr',market:'orr',woods:'orr',quay:'orr',vine:'orr',orchard:'orr',
  court:'court',ruin:'court',brass:'court',spire:'court',free:'court',veil:'court',glass:'court',
  high:'high',pass:'high',fell:'high',summerHouse:'high',red:'high',sky:'sky',clock:'sky',frost:'frost',steppe:'steppe',
  sun:'sun',under:'deep',mine:'deep'
}
const families={
  kite:'sky',wyrm:'frost',weather:'orr',sail:'shore',tide:'shore',reef:'jade',crag:'high',nomad:'steppe',
  winter:'frost',fen:'marsh',below:'deep',deep:'deep',spy:'court',mask:'court',silk:'court',
  void:'sky',hs:'sky',arena:'steppe',wheel:'shore',press:'shore',mr:'jade',song:'jade',moth:'court',
  bar:'court',dm:'court',ox:'court',gaol:'court',host:'court',lg:'court',rat:'court',mi:'court',wd:'court',
  sh:'court',brew:'marsh',lib:'marsh',after:'marsh',fire:'high',ha:'high',hunt:'high',mk:'high',road:'high'
}
export const region=at=>explicit[at]||families[at.match(/^[a-z]+/)?.[0]]||'orr'
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const mix=(key,n)=>{
  let a=Math.imul(n+107,1597334677)^key
  a=Math.imul(a^(a>>>16),2246822519)
  return (a^(a>>>13))>>>0
}
const tempWave=[-4,-5,-3,1,4,5,2,-2]
const dirs=['N','E','S','W']
// One exceptional event per three days, travelling through all ten surface
// regions before repeating. Calendar pressure is natural, even if nobody
// takes a watch. Subsequent player interventions can weaken or displace it.
const order=['shore','jade','orr','court','high','steppe','sun','marsh','sky','frost']
export const eventKind={shore:'storm',jade:'rain',orr:'storm',court:'fog',high:'blizzard',steppe:'heat',sun:'heat',marsh:'rain',sky:'storm',frost:'blizzard'}
export function hazard(c,n){
  const z=order[(((c.state.seed>>>0)%10+3*n)%10+10)%10]
  const start=n*72+24+zones[z][2]
  return {n,z,start,peak:start+12,end:start+18,kind:eventKind[z]}
}
function current(list,z,h){
  // A courier can set a wick before another pot is opened immediately.
  // Compare opening times, keeping the last order only for equal starts.
  let latest
  if(list)for(let i=list.length-1;i>=0;i--){
    const a=list[i]
    if(a.region===z&&h>=a.start&&h<a.end&&(!latest||a.start>latest.start))latest=a
  }
  return latest
}
// Neither campaign writes the other's flags. The latest active intervention
// wins across campaigns, with a tied hour going to the local pot.
export function spell(c,z,h=c.hour){
  const a=current(c.state.flags?.weather?.shifts,z,h)
  const b=current(c.state.flags?.wyrm?.outflow,z,h)
  return !a||b&&b.start>a.start?b:a
}
export function weather(c,at=c.at,h=c.hour){
  if(at==='wildsBlind')at=c.state.flags?.wilds?.range||'woods'
  const z=region(at),s=season(c,h),flags=c.state.flags?.weather,seed=c.state.seed>>>0
  if(z==='deep')return {region:z,season:s,kind:'cloud',temp:11,direction:'N',wind:0,rain:false,snow:false,wet:false,storm:false,fog:false,frost:false,heat:false}
  const [,,lag,warm,bias,breeze]=zones[z],hour=(h%24+24)%24
  // A new air mass arrives from the west every 36 hours. Its shoulder,
  // rain band and trailing cold air reach the inland stations in order.
  const local=h-lag+(seed%13),front=Math.floor(local/36),phase=local-front*36
  const v=mix(seed,front),power=(v%100)+bias,core=5+((v>>>8)%7)
  const band=phase>=core&&phase<core+8
  const cold=phase>=core+8&&phase<core+19
  const stormBand=band&&power>=67&&phase<core+5
  const day=Math.floor(h/24),d=(day%56+56)%56
  const climate=flags?.belts?.[z]
  let temp=Math.round(11+13*Math.cos((d-21)*Math.PI/28))+warm+tempWave[Math.floor(hour/3)]+((v>>>12)%11)-5-(cold?4:0)+(climate?.temp||0)
  let wind=clamp(((v>>>20)%3)+breeze+(band?1:0)+(stormBand?2:0)+(climate?.wind||0),0,5)
  let direction=band?'E':dirs[(v>>>24)%4]
  let wet=band&&power>=20||power>=88&&cold&&phase<core+13
  let storm=stormBand
  let fog=!wet&&wind<=2&&(hour<8||hour>20)&&(power>=47||z==='marsh')
  let cloudy=power>=42&&phase<core+14||power>=83
  const event=hazard(c,Math.floor(h/72))
  if(h>=0&&event.z===z&&h>=event.start&&h<event.end){
    const k=event.kind
    storm=k==='storm'||k==='blizzard'
    wet=storm||k==='rain'
    cloudy=wet;fog=k==='fog'
    wind=storm?5:fog?0:3
    if(k==='blizzard')temp=Math.min(-7,temp)
    else if(k==='heat')temp=Math.max(36,temp)
    else if(wet)temp=Math.max(4,temp)
  }
  const a=spell(c,z,h)
  if(a){
    const k=a.kind
    wet=k==='rain'||k==='snow'||k==='storm'||k==='blizzard'
    storm=k==='storm'||k==='blizzard'
    fog=k==='fog';cloudy=k==='cloud'
    if(k==='rain'||k==='storm')temp=Math.max(3,temp)
    if(k==='snow'||k==='blizzard')temp=Math.min(-2,temp)
    if(k==='heat')temp=Math.max(33,temp)
    if(k==='clear')temp=Math.min(27,temp)
    wind=a.wind??(storm?5:fog?0:Math.min(3,wind))
    direction=a.direction||direction
  }
  const frost=temp<=0,heat=temp>=30,rain=wet&&!frost,snow=wet&&frost
  const kind=storm?(snow?'blizzard':'storm'):snow?'snow':rain?'rain':fog?'fog':cloudy?'cloud':heat?'heat':'clear'
  return {region:z,season:s,kind,temp,wind,direction,rain,snow,wet,storm,fog,frost,heat}
}
