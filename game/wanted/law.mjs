// Six courts exchange papers. Their circuits include every original atlas hub.
// Private properties are outside the searches. Returning to a different hub
// always counts as an arrival, even by extraordinary means.
import {weather} from '../weather/climate.mjs'
import {ally} from '../heist/ledger.mjs'
export const wards=[
 {name:'Orr hundred',seat:'market',posts:['market','quay','green','inn','woods','fen'],colour:'a white stave',
  witness:'Joss Linn',occupation:'ferry clerk',wants:'fish',watch:'Reeve Moat',
  scene:'Joss sleeps under a counter in summer. In winter the river comes up and he is promoted to the counter itself.',
  story:'He is saving up to have his daughter’s teeth straightened. He would be satisfied with just the two in front.',
  sign:'On the reeve’s stave a little brass hook for lifting your collar to see the cut of your hair.'},
 {name:'Free towns',seat:'free',posts:['free','vine','orchard','steppe','glass'],colour:'the yellow band',
  witness:'Fill',occupation:'scavenger',wants:'cloth',watch:'Captain Prother',
  scene:'Fill collects the sweepings of the linen market and binds them into dolls. All day her hands are at somebody’s plaits.',
  story:'At the last election they stopped her in the booth. One of the candidates had been found in the bottom of her cart, in miniature, with a pin through his head.',
  sign:'The captain sits on the top step under a striped umbrella. He’s been through every hat on the stairs.'},
 {name:'King’s bench',seat:'court',posts:['court','ruin','pass','mine','still','under'],colour:'a royal dog',
  witness:'Walt Smeed',occupation:'sick visitor',wants:'herb',watch:'Mistress Silver',
  scene:'Walt travels to court on the last hearse of the day. Always has the latest news of a vacancy in chambers.',
  story:'He keeps half his money rolled inside the bell of his trumpet. He doesn’t play any more since he got the first coin stuck.',
  sign:'They keep the royal hound on a long lead of plaited warrants. His nose is too dry for the work.'},
 {name:'Upper stations',seat:'high',posts:['high','fell','frost','red','sky','clock'],colour:'an ice axe',
  witness:'Gail Aunt',occupation:'wool grader',wants:'oil',watch:'The twins',
  scene:'Gail can run up a stair in full winter kit and have breath left for a long argument. Does it every morning to settle the price of a wash.',
  story:'She goes to bed in her boots. Twice in her lifetime the roof has fallen in with the weight of the snow. Twice she’s had to put her feet on ice.',
  sign:'Two men in white jackets speak softly to one another across the road, with impressive pauses for the most part filled by wind.'},
 {name:'Salt coast',seat:'rim',posts:['rim','coast','sun','jade','bone'],colour:'a seal of red wax',
  witness:'Pin Marra',occupation:'barrel cooper',wants:'wood',watch:'Brother Deck',
  scene:'Pin works the hammer left-handed. The iron band rings a little truer that way. With his good hand he’s lost two front teeth.',
  story:'His sister sent him a polished stave to show him the colour of the wood where she lives. He is building a big picture frame to put round it.',
  sign:'The coast men have made a fire on the road and in the red glare of it every sack seems to be crawling.'},
 {name:'Tower states',seat:'spire',posts:['spire','brass','ink','veil'],colour:'a blue stripe',
  witness:'Jane Mast',occupation:'chain tender',wants:'salt',watch:'Officer Fey',
  scene:'Jane is taking the kinks out of a lift chain with her little dog on her lap. If you have the patience for it, she can talk about either subject for hours.',
  story:'When her father died she promised him she’d keep the old boy alive so long as the sun came up in the city. It’s taken a lot of liver.',
  sign:'Fey sends the blue cloth up in a basket and the shutters close above your head. Narrow strip of daylight left between the houses.'}
]
const district=Object.fromEntries(wards.flatMap((w,i)=>w.posts.map(k=>[k,i])))
export const ward=at=>district[at]??-1
export const hub=c=>c.at==='wantedRoom'?'market':c.at
export const here=c=>ward(hub(c))
export const place=(c,k)=>c.place(k).name
export const seen=(c,k)=>!!c.state.bag[k]
export const skill=(c,k,t)=>c.rank(k)+Math.max(0,Math.floor(c.trait(t)))
export const heart=c=>skill(c,'heart','speech')
export const study=c=>skill(c,'lore','focus')
export const work=c=>skill(c,'craft','focus')
export const sneak=c=>skill(c,'guile','stealth')
export const trail=c=>skill(c,'wild','sight')
export const fight=c=>skill(c,'blade','might')
export const foot=c=>Math.max(0,Math.floor(c.trait('speed')))
export const score=(n,cap)=>Math.min(cap,Math.max(0,n))
export const nick=(c,n)=>{const k=Math.min(n,c.count('coin'));if(k)c.take('coin',k);return k}
export const influence=(f,i,n)=>{f.trust[i]=Math.max(-4,Math.min(6,f.trust[i]+n))}
export const risk=(f,i,n)=>{f.heat[i]=score(f.heat[i]+n,9)}
export const sponsor=c=>Number(c.done('bar:admitted'))+Number(seen(c,'barRibbon'))
export const get=(f,id=f.selected)=>f.cases.find(x=>x.id===id)
export const weight=f=>f.loads.reduce((n,x)=>n+x.bulk,0)
export const cargo=c=>4+score(Math.floor(c.trait('haul')),8)+2*Number(ally(c,0)||c.done('heist:returned0'))
export const hiding=(f,k)=>!!f.houses[k]
export const home=(c,i=here(c))=>hub(c)===wards[i]?.seat
export const local=(c,i=here(c))=>hiding(c.f,hub(c))||home(c,i)
export const weatherAt=(c,at=hub(c),h=c.hour)=>weather(c,at,h)
export const open=(f,page='home')=>{f.page=page;f.index=0}
export function tab(c,add,k,name,hint='',group='The Hue and Cry'){
  add('view'+k,name,{hours:0,group,hint},()=>{
    open(c.f,k)
    c.log(name+'.')
  })
}
export function pager(c,add,list,size=6){
  const f=c.f,pages=Math.ceil(list.length/size),p=f.index%Math.max(1,pages)
  if(pages>1)add('more','More · '+(p+1)+'/'+pages,{group:'Pages',hours:0},()=>{
    f.index=(p+1)%pages;c.log('You turn the page.')
  })
  return list.slice(p*size,p*size+size)
}
export const selected=(c)=>get(c.f)
export function offer(c,add,group){
  return (key,label,hint,fn,opts={})=>add(key,label,{group,hint,...opts},fn)
}
export function award(c,id,title,item){
  if(c.mark(id,title)&&item){c.give(item);c.log('You receive '+c.item(item).name+'.')}
}
// Gate positions change every four hours. The two posts on a beat are
// neighbours on the board, not necessarily on the road map.
export function beat(i,now){
  const r=wards[i].posts,j=(Math.floor(now/4)+i)%r.length
  return [r[j],r[(j+1)%r.length]]
}
export const chargeTime=(x,i)=>x.due+(i===x.ward?0:i===2?4:12)
export const known=(x,i,t)=>chargeTime(x,i)<=t
// Sending a witness away and directing the watch to an alias run on
// independent clocks. Ending either arrangement leaves the other intact.
export const stayedUntil=(f,x)=>Math.max(x.hold,f.cast?.writ===x.id?f.cast.until:0)
export const posted=(f,i,now=f.now)=>f.cases.filter(x=>known(x,i,now)&&stayedUntil(f,x)<=now)
export const price=x=>x.severity*4+2*x.strikes
export const reward=(f,i,now=f.now)=>posted(f,i,now).reduce((s,x)=>s+price(x),0)
export const value=(c,k)=>Math.min(24,Math.max(1,Math.floor(c.item(k).value||3)))
export function initial(){
  return {
    active:false,page:'',index:0,now:0,anchor:'market',started:false,history:{},next:0,cases:[],selected:0,closed:0,
    heat:wards.map(()=>0),trust:wards.map(()=>0),cover:0,shade:0,pursuit:0,
    houses:{},loads:[],impound:[],delivered:[],earned:0,record:0,
    hunt:-1,outcomes:{},traces:{},escort:null,badges:0,hosted:[],casesWon:0,
    gang:[],job:null,scores:{},partners:{},ends:{},tags:{},remote:[],notices:[]
  }
}
export function note(c,line){
  const f=c.f
  f.notices.unshift(line)
  if(f.notices.length>6)f.notices.length=6
  c.log(line)
}
// External acts are registered once. This table doubles as a list of prior
// allegations shown before taking the oath. A new trial never edits old marks.
const entries=[
  ['heist:sold0',0,'Selling Pike’s stride',2,'market','Pike','A cavalry receipt bears a hoof print and a boy’s green stocking is pinned to the corner.'],
  ['heist:sold1',1,'Trafficking in likenesses',3,'market','Liska','The sitter in a new coin appears to have signed away her face. A veil with the pinholes still in it says otherwise.'],
  ['heist:sold2',0,'Selling a man’s voice',2,'quay','Kett','It cost the man eightpence to have the statement read out for him. He’s put in a claim for that too.'],
  ['heist:crown',2,'Receiving the price of seven lives',4,'court','The testing gang','There are seven separate thumbprints. The men can only give evidence when the bell is still.'],
  ['heist:cut',0,'Private division of wage money',3,'market','Ris','A talon missing from the bottom of a pay packet fits the corner of a receipt for two hundred men.'],
  ['spy:reward',5,'Selling the whereabouts of a guest',3,'spire','Dory','Nobody used the front stairs the whole night. They found the correct door without a lamp.'],
  ['spy:double',5,'Arranging a false arrest',2,'brass','A paymaster','The first warrant went to the wrong house and the second, it is said, went where you told it to.'],
  ['spy:trade',5,'Trading in another life',2,'spire','Pell','A deposition from the foot of a ladder, written in a hand the court cannot put to a face.'],
  ['gaol:escape',2,'Leaving the Hundredweight in irons',2,'court','Keeper Voss','A page torn out of the return book shows the weight of the prison just before the wind got up.'],
  ['gaol:rescue',2,'Assisting a prison breach',2,'court','The bridge men','Three entries made on one travel document. One unusually large dinner charged to the captain.']
]
const applies=(c,key)=>{
  if(key==='gaol:escape')return c.state.flags.gaol?.hot
  if(key==='gaol:rescue')return Object.values(c.state.flags.gaol?.claims||{}).some(Boolean)
  return true
}
const filing=(c,k)=>k==='gaol:escape'?c.state.flags.gaol?.breaks||1:k==='gaol:rescue'?c.state.flags.gaol?.aided||1:1
export const oldCases=c=>entries.filter(([k])=>c.done(k)&&Number(c.f.history[k]||0)<filing(c,k)&&applies(c,k))
export function issue(c,i,title,severity=1,site=hub(c),source='',person='',testimony=''){
  const f=c.f,w=wards[i]
  risk(f,i,1)
  const old=f.cases.find(x=>x.ward===i&&x.title===title)
  if(old){
    old.severity=Math.min(4,old.severity+1);old.strikes=Math.min(6,old.strikes+1)
    old.due=Math.min(old.due,f.now+2);old.hold=0;f.selected=old.id
    c.log('A second sheet goes on the file for '+title+'. '+price(old)+' coin on your head now.')
    return old
  }
  const x={id:++f.next,ward:i,title,severity,site,source,person:person||w.witness,testimony:testimony||w.scene,
    strikes:0,due:f.now+6+2*Number(c.done('bar:law5')),hold:0,work:{},pressure:0}
  f.cases.push(x);f.selected=x.id
  c.log(x.person+' makes a complaint. '+title+' · '+w.name+'. '+(x.due-f.now)+'h to answer before it goes up. Meet the witness at '+place(c,site)+'.')
  if(new Set(f.cases.map(y=>y.ward)).size>=3)award(c,'outlaw','Wanted in three jurisdictions','wantedSpur')
  return x
}
export function ingest(c){
  for(const x of [...c.f.cases])if(x.source.startsWith('gaol:')&&!applies(c,x.source))close(c,x,'The prison withdraws its complaint.')
  for(const [k,i,title,n,site,person,text] of oldCases(c)){
    c.f.history[k]=filing(c,k)
    issue(c,i,title,n,site,k,person,text)
  }
}
export function close(c,x,desc){
  const f=c.f
  f.cases=f.cases.filter(y=>y.id!==x.id)
  if(f.selected===x.id)f.selected=f.cases[0]?.id||0
  f.closed++;risk(f,x.ward,-2);f.pursuit=0
  if(f.page)open(f,'cases')
  c.log(desc+' The clerk crosses off “'+x.title+'”.')
}
export function receipt(c,prev){
  const id=prev.flags.gaol?.writ,served=id&&get(c.f,id)
  if(served)close(c,served,'The receipt is as good as payment in full.')
}
export function external(c,a,prev){
  const k=a.id
  if((c.state.flags.heist?.reports||0)>(prev.flags.heist?.reports||0)){
    const house=c.state.flags.heist.lastHouse
    const x=issue(c,0,'Breaking and entering',1,'market','heist:breaking','Nat Hob',
      'The relief watchman from '+house+' has filed a claim for the reward. He says he can put a name to every face he sees on his rounds.')
    // Repeats go on the first witness’s file. Keep the first house as the
    // place to find that watchman, even after a raid on a different house.
    if(!x.house){
      x.house=house
      c.log('The receiver knows Nat. “Always puts in for the money before anybody’s been robbed. Go back to '+house+' and get his watch book.”')
    }
  }
  if(k.startsWith('gaol:')||k.startsWith('spy:')||k.startsWith('heist:')){
    ingest(c)

    if(/^spy:copy\d+$/.test(k)&&ward(prev.at)>=0){
      const r=ward(prev.at)
      if(!c.done('spy:law'+prev.flags.spy?.board?.[Number(k.slice(8))]?.owner))issue(c,r,'Copying a sealed dispatch',1,prev.at)
    }
  }
}
