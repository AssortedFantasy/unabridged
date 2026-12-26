// Both skiffs can share water with catches. A box includes its corners.
// All positions are on the same seven by seven tide table, 0..48.
const dd={n:[0,-1],s:[0,1],w:[-1,0],e:[1,0]}
export const arrows={n:'↑',s:'↓',w:'←',e:'→'}
const x=i=>i%7,y=i=>Math.floor(i/7)
export const xy=i=>'ABCDEFG'[x(i)]+(1+y(i))
const place=(u,v)=>u+7*v
const room=(n,p)=>x(p)>=Math.min(x(n.a),x(n.b))&&x(p)<=Math.max(x(n.a),x(n.b))&&y(p)>=Math.min(y(n.a),y(n.b))&&y(p)<=Math.max(y(n.a),y(n.b))
export const area=n=>(1+Math.abs(x(n.a)-x(n.b)))*(1+Math.abs(y(n.a)-y(n.b)))
export const snag=(n,key)=>n[key].filter(p=>room(n,p))
const caught=n=>['young','purse','anchors','shears'].map(k=>snag(n,k).length)
export const cap=n=>9+(n.wide?7:0)
export function catchText(n){
  const [boats,purses,hooks,shears]=caught(n)
  return area(n)+'/'+cap(n)+' · '+[boats+' young',purses&&purses+' purse',hooks&&hooks+' anchor',shears&&shears+' shear'].filter(Boolean).join(' · ')
}
export function tow(n,k,d){
  const [u,v]=dd[d],i=n[k],speed=n.dash?2:1
  const a=x(i)+speed*u,b=y(i)+speed*v
  if(a<0||a>=7||b<0||b>=7)return -1
  return place(a,b)
}
const move=(d,i,t=1)=>place((7+x(i)+dd[d][0]*t)%7,(7+y(i)+dd[d][1]*t)%7)
const dist=(i,j)=>Math.abs(x(i)-x(j))+Math.abs(y(i)-y(j))
function pursue(i,young){
  if(!young.length)return i
  const to=young.reduce((u,v)=>dist(i,u)<=dist(i,v)?u:v)
  if(x(i)!==x(to))return i+Math.sign(x(to)-x(i))
  return i+7*Math.sign(y(to)-y(i))
}
export const flow=n=>n.reverse?'reverse':n.stop?'slack':arrows[n.wind[n.turn%n.wind.length]]
export function castIssue(n){
  if(area(n)>cap(n))return 'Too much water'
  return caught(n).some(Boolean)?'':'Empty net'
}
function drift(n){
  const d=n.wind[n.turn%n.wind.length]
  if(!n.stop){
    n.young=n.young.map(i=>move(d,i,n.reverse?-1:1))
    n.purse=n.purse.map(i=>move(d,i,n.reverse?1:-1))
    if(n.turn%2===1)n.shears=n.shears.map(i=>pursue(i,n.young))
  }
  n.turn++
  n.steam-=Number(n.stop||n.reverse)+Number(n.wide||n.dash)
  n.stop=n.reverse=n.dash=n.wide=false
}
// All choices resolve against clones, including the forecasts in move labels.
export function advance(n,k,d){
  const b={...n}
  const events=[]
  if(k==='cast'){
    const [a,p,h,s]=caught(n)
    b.saved+=a
    b.coin+=p
    b.net-=h*2+s
    b.steam+=p
    if(a)events.push(a+' aboard')
    if(p)events.push(p+' purse and steam')
    if(h||s)events.push('Tears · '+(2*h+s))
    for(const id of ['young','purse','anchors','shears'])b[id]=n[id].filter(i=>!room(n,i))
  }else if(k!=='wait')b[k]=tow(n,k,d)
  drift(b)
  let bitten=0
  b.shears=b.shears.filter(i=>{
    const j=b.young.indexOf(i)
    if(j<0)return true
    b.young=b.young.filter((_,k)=>k!==j)
    bitten++
    return false
  })
  if(bitten){b.lost+=bitten;events.push('Shears take '+bitten)}
  const done=!b.young.length
  const failed=b.net<=0?'Net split':b.lost>n.spare?'Too many young lost':!done&&b.turn>=b.limit?'Tide out':''
  const hint=[...events,failed||(done?'Home':'Next · '+catchText(b))].filter(Boolean).join(' · ')
  return {b,failed,done,hint}
}
export function table(n){
  const rows=['　ＡＢＣＤＥＦＧ']
  const glyph=t=>String.fromCharCode(t.charCodeAt(0)+0xfee0)
  const at=Array.from({length:49},(_,i)=>room(n,i)?'+':'.')
  const subs=[]
  for(const [k,t] of [['anchors','O'],['purse','$'],['shears','F'],['young','S'],['a','A'],['b','B']]){
    for(const i of Array.isArray(n[k])?n[k]:[n[k]]){
      if(!'.+'.includes(at[i]))subs.push(at[i]+' under '+t+' at '+xy(i))
      at[i]=t
    }
  }
  for(let j=0;j<7;j++)rows.push(glyph(String(j+1))+at.slice(7*j,7*j+7).map(glyph).join(''))
  rows.push('A B boats · + net · S young · $ purse · O anchor · F shears')
  if(subs.length)rows.push(subs.join(' · '))
  return rows.join('\n')
}

