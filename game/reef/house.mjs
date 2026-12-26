import {active} from './port.mjs'
import {weight,tenantsCrown} from './banner.mjs'
import {bar,captains,clans,clanNames,favor,has,needs,panel,pay,politics,title,totem} from './common.mjs'

const trades={
  carver:'Reduce most building costs by one wood.',
  grower:'Two rice per tide. Roots tolerate water one step off.',
  gunner:'Two extra crew per muster. Chaser shots gain one damage.',
  pilot:'No damage from wind. Launch with an extra wind.',
  factor:'Two coins per tide.',
  tongue:'Pass galley tolls. Easier settlements with rival heirs.'
}
const names=[
  ['Imbelt','Moth','Cassia','Nello','Perpetua','Sonnet','Green Rain'],
  ['Spar','Woundwort','Jaff','Bardo','Summer','Ginger','Pace'],
  ['Quiet','Six Fathoms','Dogfish','Pennyroyal','Milk Eye','Bell','Pillow']
]
const pasts=[
  ['was born over a sail loft and still sleeps best under the noise of shears.','knows which bodies the tide brings back twice.','kept a death watch through the longest afternoon on record.'],
  ['owns a millstone in a country without grain.','served two years in prison for the future crime of a cousin.','won a ship at dice and returned it after a single night.'],
  ['remembers how the red wall looked when it was a row of fresh stakes.','breathes through lips cut into the heels of both feet.','was sold out of a fish trap for a piece of clear glass.']
]
const laws={
  eldest:'First name on the roll has the lawful claim.',
  crews:'Most support from houses and sponsors. Ties go to the oldest.',
  ebb:'Lowest standing clan. Ties go to the youngest.'
}
const changes=[
  ['The carpenter’s petition','The royal stair goes down exactly seventeen steps. A carpenter has offered to make it eighteen and give the lower city a door. The priest insists the last step must hang in air.'],
  ['The house with no doors','A family sleep inside the root of the longhouse. They enter through a hole in the water. The tax collectors have been unable to find them at home.'],
  ['The foster debt','A line of foster mothers stands at the rail. Each has raised a child of the crown. The law says they must give up even the names they used at home.'],
  ['A warrant for the tide','The old king’s seal turns up on a warrant ordering the flood to come an hour early. The clerk has asked whether to hang the document over the water or burn it.']
]
const answers=[
  [
    ['Build the last step',{wood:3},0,'The extra step rests against something soft and warm. By morning there is a little stall on it selling bowls of bitter tea to customers from below.'],
    ['Keep the hanging stair',{},2,'The priest has the last step polished so smooth that a child looking down sees a perfect small copy of the sky.']
  ],
  [
    ['Register the house',{rice:2},1,'You write down the names of every sleeper, including the baby. At dawn a man in an expensive coat and a pair of fins comes to collect.'],
    ['Protect the hidden entrance',{},2,'The assessor puts his ear to the bark. You drum your heels on the boards until he goes away.']
  ],
  [
    ['Put both names on the roll',{honor:2},0,'The first person to sign with both names is a very old tax collector. He has carried the second name under his tongue for sixty years.'],
    ['Settle the debt in food',{rice:4},1,'The mothers go home with enough food for a month. When you turn the page the last line is still wet from someone trying to rub it out.']
  ],
  [
    ['Serve the warrant',{pitch:1},2,'You pitch the document to the crown of a floating log. Nothing happens for an hour. Then every clock in the town begins to run fast.'],
    ['Retire the old seal',{},1,'The seal goes into the melting pot with a dozen spoons. There is enough for a bell just large enough to call a household to supper.']
  ]
]
const defaultTrade=['grower','gunner','pilot']
const owner=(f,i)=>f.candidates[i]
function kin(f,house,skill) {
  const id=++f.seal
  const n=f.reigns.length
  // Temple guests can put more than one member of a clan on the same roll.
  const issued=f.namesIssued??=[0,0,0]
  const index=issued[house]++,first=names[house][index%names[house].length]
  return {name:first+(index>=names[house].length?' '+id:''),id,skill,house,back:0,lesson:false,pledge:false,from:f.crown.name,
    text:pasts[house][n%3]}
}
export function present(f) {
  // A generation is a term of office. Heirs are grown members of a
  // matrilineal house and can be adopted. Ordinary time never kills them.
  f.candidates=defaultTrade.map((s,i)=>kin(f,i,f.reigns.length?Object.keys(trades)[(f.reigns.length+i+1)%6]:s))
  f.selection=-1
  f.handoff=''
  f.heard=false
  f.order=-1
}
const votes=(f,x)=>x.back+Math.max(0,f.rep[x.house])+Number(x.house===f.crown.house)+Number(totem(x.house,f))*2+weight(f,x.house)
function first(f) {
  if(f.law==='eldest')return 0
  const a=f.candidates
  // A recalled rival joins the end of the roll but can be older than everyone on it.
  return a.reduce((best,x,i)=>{
    const y=a[best],crews=f.law==='crews'
    const edge=crews?votes(f,x)-votes(f,y):f.rep[y.house]-f.rep[x.house]
    return edge>0||(!edge&&(crews?x.id<y.id:x.id>y.id))?i:best
  },0)
}
const skills=x=>[x.skill,...x.line]
const capacity=f=>1+Number(active(f,'college'))+Number(f.grove==='tame')+Number(f.below==='share')+Number(!!f.foster)
function inheritance(f,chosen) {
  const old=f.crown
  return [...new Set([f.handoff||old.skill,...skills(old)])].filter(k=>k!==chosen.skill).slice(0,capacity(f))
}
const claimCost=(f,i)=>i===first(f)?0:Math.max(1,3+votes(f,owner(f,first(f)))-votes(f,owner(f,i)))
const roll=f=>f.candidates.map((x,i)=>{
  const n=votes(f,x)
  return (i===first(f)?'★ ':'')+x.name+' · '+clanNames[x.house]+' · '+x.skill+' · '+n+(n===1?' hand':' hands')+(x.id===f.banners?.heir?' · backed':'')
}).join('\n\n')
export function kinScene(f) {
  if(!f.founded)return 'The royal mask hangs over an empty table.'
  const x=owner(f,f.selection),e=f.feud[0]
  return 'Reign '+(f.reigns.length+1)+' · '+title(f)+' · '+skills(f.crown).join(', ')+'. '+bar(f)+'.\n\n'+
    (f.pending?'Succession is due. ':'Choose a successor after Black wind. ')+laws[f.law]+'\n\n'+roll(f)+
    (x?'\n\n'+x.name+' '+x.text+' '+trades[x.skill]+(x.id===f.banners?.heir?' Will rebel if passed over.':x.pledge?' Will stand down peacefully.':'')+
      (f.pending?' Inherits '+(inheritance(f,x).join(', ')||'no other trade')+'.':''):'')+
    (e?'\n\n'+e.name+' keeps a rival court. Each rival adds one strength to raids.':'')
}
function coronation(c,i) {
  const f=c.f,chosen=owner(f,i),old=f.crown,lawful=first(f)
  const cost=claimCost(f,i)
  f.honor-=cost
  const retain=inheritance(f,chosen)
  const rivals=f.candidates.filter((x,j)=>i!==j&&!x.pledge&&(j===lawful||votes(f,x)>votes(f,chosen)+1))
  f.feud.push(...rivals)
  const crown={name:chosen.name,house:chosen.house,skill:chosen.skill,line:retain,id:chosen.id}
  f.reigns.push({...old,law:f.law,choice:f.order,heir:chosen.name})
  f.crown=crown
  favor(f,crown.house,1)
  if(old.house!==crown.house&&!f.twins)favor(f,old.house,-1)
  f.pending=false
  c.xp('heart',3)
  c.mark('throne','Passed on the royal mask')
  if(new Set([...f.reigns,crown].map(x=>x.house)).size===3)c.mark('circuit','Passed the crown through all three clans')
  if(f.reigns.length>=3&&f.reigns.slice(-3).every(x=>x.house===crown.house))c.mark('dynasty','Kept one house on the stair for four reigns')
  if(skills(crown).length>=4)c.mark('memory','Held four lifetimes in a royal mask')
  const m=f.order<0?'A clerk slips the unanswered petition under the cushion. ':['The carpenter and the priest stand ankle deep in water, counting the steps aloud. ','A baby begins to cry somewhere in the roots of the longhouse. ','Two foster mothers lift the train. Each mouths a different name. ','The clerk waits for the tide to turn before entering the hour. '][f.reigns.at(-1).choice>>1]
  c.log(old.name+' kneels only long enough for the cords to come loose. '+m+chosen.name+' takes the mask and draws the first breath of a new reign. The old trade comes into the fingers before the face has settled. Inherited — '+(retain.join(', ')||'no second trade')+'. '+
    (rivals.length?rivals.map(x=>x.name).join(' and ')+(rivals.length===1?' sets':' set')+' up a rival court on the Bar.':f.banners?.heir&&chosen.id!==f.banners.heir?'One chair stands empty.':'The family eat from a single bowl.')+
    (old.house!==crown.house&&!f.twins?' The old house loses one regard.':''))
  tenantsCrown(c,old,chosen)
  present(f)
}
function rivalry(c,add) {
  const f=c.f,r=f.feud[0]
  if(!r)return
  const act=panel(add,'Rival court')
  const solve=(story,standing)=>{
    f.feud.shift()
    favor(f,r.house,standing)
    c.log(r.name+' '+story)
  }
  const n=has(f,'tongue')?1:4
  act('feast','Invite '+r.name+' to dinner',n+' rice. Settle peacefully and gain one regard.',()=>{
    f.rice-=n
    solve('comes armed, but the weapon is made of sugar. The youngest guests eat it before the soup arrives.',1)
  },needs(f,{rice:n}))
  act('drive','Expel the rival court','Requires four crew. Lose two regard with the '+clans[r.house]+'. Recover two renown.',()=>{
    f.honor+=2
    solve('goes over the bar in a little grey boat. The family gather the abandoned robes into a bundle to keep for the next claimant.',-2)
  },f.crew<4?'Muster four crew.':'')
  if(!f.pending&&f.candidates.length===3)act('recall','Restore '+r.name+' to the roll','Add this rival as a fourth candidate with two extra hands.',()=>{
    f.feud.shift()
    r.back+=2
    f.candidates.push(r)
    c.log(r.name+' walks up the stair with a guard of honour chosen from among the people who first chased them down it.')
  })
}
function petitions(c,add) {
  const f=c.f,n=f.reigns.length%4
  if(f.order!==-1)return
  const act=panel(add,changes[n][0])
  if(!f.heard)act('hear','Hear the household petition','A new decision each reign.',()=>{
    f.heard=true
    c.log(changes[n][1])
  },'',0)
  else answers[n].forEach(([label,cost,clan,text],i)=>act('answer'+i,label,(Object.keys(cost).length?Object.values(cost)[0]+' '+Object.keys(cost)[0]+'. ':'')+'Two regard with '+clans[clan]+'.',()=>{
    pay(f,cost)
    favor(f,clan,2)
    f.order=2*n+i
    if(n===0&&!i)f.door=true
    if(n===1&&i&&f.door)f.under=true
    if(n===2&&!i)f.foster=f.twins=true
    if(n===3&&i)f.freeLaw=true
    c.log(text+(n===2&&!i?' The foster line can leave an extra trade. A change of house no longer costs regard.':'')+(f.under&&n===1?' A key made of wet bark arrives at the royal steps.':''))
  },needs(f,cost)))
}
function succession(c,add) {
  const f=c.f,i=f.selection,x=owner(f,i),act=panel(add,'Royal roll')
  if(x) {
    act('kin','See all candidates','',()=>{
      f.selection=-1
      c.log('You smooth the corners of the family roll.')
    },'',0)
    if(!f.pending) {
      if(!x.pledge&&f.banners?.heir!==x.id)act('peace','Obtain a promise to stand down','Two rice. Prevent a rival court even if passed over.',()=>{
        f.rice-=2;x.pledge=true
        c.log(x.name+' makes a mark in oil. The promise will hold even if someone overturns the law.')
      },needs(f,{rice:2}))
      if(x.back<6)act('canvass','Bring in two hands','Two rice. Add two supporters to this candidate.',()=>{
        f.rice-=2;x.back+=2
        c.log('Two more hands for '+x.name+'. They ask whether they have to stay until the speeches are over.')
      },needs(f,{rice:2}))
      if(!x.lesson)for(const [k,hint] of Object.entries(trades))if(x.skill!==k)
        panel(add,'One apprenticeship')('teach'+k,'Train as '+k,'Two wood. '+hint,()=>{
          f.wood-=2;x.skill=k;x.lesson=true
          c.xp('lore',2)
          c.log(x.name+' studies for a long afternoon in a room full of old tools. At last the shape of a working life begins to show.')
        },needs(f,{wood:2}),3)
    } else {
      for(const k of skills(f.crown))if(k!==x.skill&&k!==f.handoff)act('pass'+k,'Preserve '+k+' first',trades[k],()=>{
        f.handoff=k
        c.log('The inner mask turns a little on its hinges. '+k+' will be inherited before any other trade.')
      },'',0)
      const cost=claimCost(f,i)
      act('crown','Crown '+x.name,cost?'Override for '+cost+' renown. A bypassed heir may rebel.':'Follow the law. Inherit up to '+capacity(f)+' other trades. A much stronger rival may break away.',()=>coronation(c,i),needs(f,{honor:cost}))
    }
    return
  }
  f.candidates.forEach((cand,j)=>act('heir'+j,'Call '+cand.name,clans[cand.house]+'. '+trades[cand.skill],()=>{
    f.selection=j
    c.log(cand.name+' '+cand.text+' '+(f.pending?'The mask is ready.':'A place is clear at the family table.'))
  },'',0))
  if(f.reigns.length)act('history','Read the succession roll','Last six transfers of power.',()=>{
    c.log(f.reigns.slice(-6).map((r,j)=>'Reign '+(Math.max(0,f.reigns.length-6)+j+1)+'. '+r.name+' of the '+clans[r.house]+', '+r.skill+', passed the mask to '+r.heir+' by the law of '+r.law+'.').join('\n\n'))
  },'',0)
  if(!f.pending) {
    if(active(f,'shrine')&&f.candidates.length===3)act('guest','Adopt a temple guest','Two rice. Offer a fourth place to the least favoured clan.',()=>{
      f.rice-=2
      const x=kin(f,f.rep.indexOf(Math.min(...f.rep)),'tongue')
      f.candidates.push(x)
      c.log(x.name+' arrives wrapped in a sail still wet from the crossing. A guest under this roof has all the rights of a child of the house.')
    },needs(f,{rice:2}))
    for(const [key,desc] of Object.entries(laws))if(key!==f.law)panel(add,'Succession law')('law'+key,'Adopt the law of '+key,(f.freeLaw?'':'One renown. ')+desc,()=>{
      if(!f.freeLaw)f.honor--
      f.law=key
      c.log('The clerk moves the shell to the head of the new line. '+owner(f,first(f)).name+' has the first claim.')
    },!f.freeLaw&&!f.honor?'Need one renown.':'')
    petitions(c,add)
  }
  rivalry(c,add)
}
export function house(c,add) {
  const f=c.f
  if(!f.founded)return
  if(c.at==='reefMask')succession(c,add)
  if(c.at==='reef'&&f.under&&!f.below)panel(add,'Eighteenth step')('below','Open the door below water','Carry a royal name down into the lower city.',()=>{
    c.move('reefUnder')
    c.log('The wet key fits over your tongue. You walk down the last step and say the name of the house. A door opens in the mud.')
  })
  if(c.at==='reefUnder') {
    const act=panel(add,'Lower city')
    if(!f.below)for(const [id,name,hint,story] of [
    ['share','Join the two courts','Spend six renown. Gain twelve rice and one inheritance slot. Changing houses costs no regard.',
        'The two regents meet on the line between air and water. The one above looks down at her own face. The one below has been waiting so long that it takes her a moment to remember to smile.'],
      ['hide','Hide the stairs from both crowns','Protect the city below. Its masked singers teach you to still three storms.',
        'The key melts in your mouth, leaving a taste of wet bark. The top step slips into deep water. The masked singers put a song into your ear that will last for three black winds.']
    ])act(id,name,hint,()=>{
      f.below=id
      if(id==='share'){f.honor-=6;f.twins=true;f.rice+=12}
      else f.songs=3
      c.mark('below','Found the court below the stair')
      c.move('reef')
      c.log(story)
    },id==='share'?needs(f,{honor:6}):'')
    act('top','Swim back up','Leave the matter open.',()=>{
      c.move('reef')
      c.log('Two strokes and your head is out of the water.')
    })
  }
}
