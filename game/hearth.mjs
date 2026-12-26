// hearth:whole (six rested workers), neighbours (fifteen door stories).
// f.map uses room letters, f.inn the current residents. Only day moves the hill.
import {who,keys,start,names,pos,chart,wants,drapes,result,forecast,slip,swap,changes} from './hearth/plan.mjs'
import {neighbours,neighbourText,meetings,paired} from './hearth/doors.mjs'
import {hall,hallInit,hallItems,hallLane,hallMove,hallText} from './hearth/hall.mjs'
import {nance,nanceInit,nanceItems,nanceText} from './hearth/nance.mjs'
import {tob,tobInit,tobItems,tobText,tobLane,tobBonus} from './hearth/tob.mjs'
import {cherry,cherryInit,cherryItems,cherryGrow,cherryText} from './hearth/cherry.mjs'
import {midge,midgeInit,midgeItems,midgeText} from './hearth/midge.mjs'
import {fair,fairInit,fairItems,fairText} from './hearth/fair.mjs'
import {stair,stairInit,stairItems,stairText,canDescend} from './hearth/stair.mjs'
import {visitInit,visitAvailable,visitText,guestStatus,visitDay,visit,lesson} from './hearth/visits.mjs'
import {keyInit,keyItems,keyText,keyActions} from './hearth/keys.mjs'
const sections={h:[hallText,hall],n:[nanceText,nance],t:[tobText,tob],c:[cherryText,cherry],m:[midgeText,midge],f:[fairText,fair]}
const pins=f=>f.max+ +(f.finishH==='learn')+(f.meet||f.backdoor==='room'?2:0)
const title='The Crooked End'
function day(c){
  const f=c.f,r={},lines=[],goods=[],talk=[]
  for(const k of f.inn){
    const p=who[k],a=r[k]=result(f,k)
    if(a.work){
      const extra=['n0','c0','f0'].includes(f.rule)&&f.rule[0]===k
      c.give(p.makes,extra?2:1);goods.push(c.item(p.makes).name+(extra?' ×2':''))
    }
    if(a.easy&&a.work||a.close){
      if(f.trust[k]<10){f.trust[k]=Math.min(10,f.trust[k]+(f.rule==='f1'?2:1));talk.push(p.name)}
    }
    if(a.close||!a.easy)lines.push(a.easy?p.good:p.bad)
    if(a.work&&a.close)lines.push(p.work)
  }
  if(goods.length)lines.push('By the door · '+goods.join(', ')+'.')
  if(talk.length)lines.push('Closer to you · '+talk.join(', ')+'.')
  meetings(c,r,lines)
  visitDay(c,lines)
  cherryGrow(c,lines)
  if(f.inn.length===6&&Object.values(r).every(a=>a.work&&a.easy)){
    c.mark('whole','A good day for everyone at the Crooked End')
    if(f.max<4)lines.push('Six clean plates. A stillness in the ground as if, for a moment, the hill had got what it wanted. Four anchor pins now.')
    f.max=4
  }
  const s=slip(f)
  f.map=s.map;f.day++
  hallMove(c,lines)
  c.heal(f.rule==='t0'?c.maxHp:5)
  if(f.rule==='t1'&&f.until>c.hour)f.until+=8
  c.log(lines.join(' ')+'\n\nThe sheep lift their heads one by one. A long shudder through '+s.text+' and the house settles into the new hill.')
}
function house(f){
  return f.name+' · day '+(f.day+1)+' · shifts '+slip(f).text+' after work.'+(f.rule?' '+lesson(f)+'.':'')+'\n'+chart(f.map,f.pins)+'\n\n'+forecast(f)+(f.guest?'\n\n'+guestStatus(f):'')
}
function scene(c){
  if(c.at!=='hearthEnd')return
  const f=c.f,k=f.person,p=who[k]
  if(!f.name)return '“There’s a mark by your bed,” says Nance, handing you a plan. “It says YOU. I put it there last night. Nobody has been you in quite some time.”'
  switch(f.page){
    case 'keybox':return keyText(c)
    case 'guests':return visitText(c)
    case 'below':return stairText(c)
    case 'doors':return neighbourText(f)
    case 'rooms':return house(f)+'\n\n'+(f.pick?'Swap '+names[f.pick]+' with any room, including one with a pin. Pins travel with their room.':
      'Pick two rooms to swap. Only shared walls count. A bed beside its workshop earns goods. Rest plus work builds friendship. A bed beside yours always builds friendship. Pins (•) sit out a shift. Other rooms wrap around.')
    case 'pin':return chart(f.map,f.pins)+'\n\n'+f.pins.length+'/'+pins(f)+' pins · next shift '+slip(f).text+'\n'+chart(slip(f).map,f.pins)
    case 'people':return 'Anyone can move in free. Names on the floor plan reserve their rooms. Trust grows to 10 through good workdays or nights beside you.\n\n'+chart(f.map,f.pins)
    case 'visit':return p.name+' · '+p.job+' · trust '+f.trust[k]+'/10\n'+p.shop+' makes '+p.makes+' · sleeps well '+wants[p.need]+'.\n\n'+(f.trim[k]?'Fitted with '+drapes[p.need][0]+'.':('Fit a permanent '+drapes[p.need][0]+' for rest anywhere. Bring wood and cloth, or a furnishing tagged '+drapes[p.need][1]+' from the Draper’s Yard.'))+(sections[k]?'\n\n'+sections[k][0](c):'')
    default:return house(f)+(f.day?'':'\n\nSpend the day to collect goods and move the hill. Invite the other four under Household. Swap rooms to put beds next to their workshops or let friends meet across a wall.')
  }
}
function actions(c,add){
  if(c.at==='fell'){hallLane(c,add);tobLane(c,add);return}
  if(c.at!=='hearthEnd')return
  const f=c.f
  if(!f.name){
    add('name','Take the spare room',{hours:0,input:{label:'Name your house',initial:'The Crooked End',limit:30}},s=>{
      f.name=s||title
      c.log('Hall cuts '+f.name+' into the gate. “The hill moves once each day you spend here. If you’re going to be away we’ll put the big stakes in.”\n\n'+who.n.arrives+' '+who.h.arrives)
    })
    return
  }
  if(f.apple==='clinic'&&c.has('hearthPear'))add('round','Take Cherry on her rounds',{group:'Clinic',cost:{hearthPear:1},hint:'Heal fully and bring back 2 herbs.'},()=>{
    c.heal(c.maxHp);c.give('herb',2);c.log('The new hand closes round a spoon. The mother opens it again with infinite care. On the way home Cherry shows you where the bitter herbs grow.')
  })
  const tab=(id,label,hint)=>add(id,label,{hours:0,hint},()=>{f.page=id;f.pick='';f.pair='';c.log(label+'.')})
  if(f.page)add('home','Back to the kitchen',{group:'House',hours:0},()=>{f.page='';c.log('A little chain of wet footprints from the sink to the door.')})
  switch(f.page){
    case 'keybox':return keyActions(c,add)
    case 'guests':return visit(c,add)
    case 'below':return stair(c,add)
    case 'doors':return neighbours(c,add)
    case 'rooms':
    case 'pin':{
      const pin=f.page==='pin'
      if(pin)tab('rooms','Swap rooms')
      else tab('pin','Anchor rooms',f.pins.length+'/'+pins(f)+' pins in use.')
      if(pin&&c.state.bag.deedsSkid&&f.skidDay!==f.day){
        for(const i of [0,2,3,1,4,5,7,8]){
          const next=slip({...f,day:i})
          add('skate'+i,'Skate '+next.text,{hours:0,group:'House skate · once per day',hint:chart(next.map,f.pins)},()=>{
            f.map=next.map;f.skidDay=f.day;if(f.hall===1)f.walk='K';c.log('The castors lock as you reach the end of the run.')
          })
        }
      }
      for(const [i,k] of [...f.map].entries()){
        const held=f.pins.includes(k),pick=f.pick,j=f.map.indexOf(pick)
        const label=pin?(held?'Free ':'Pin '):k===pick?'Cancel · ':''
        const map=swap(f.map,i,j)
        add('r'+k.replace('@','you'),label+pos(i)+' '+names[k],{group:['North','Middle','South'][Math.floor(i/5)],hours:pin||!pick||k===pick?0:1,
          disabled:pin&&!held&&f.pins.length>=pins(f)?'Pull another pin first':'',
          hint:!pin&&pick&&pick!==k?changes(f,map):''},()=>{
          if(pin){f.pins=held?f.pins.replace(k,''):f.pins+k;c.log(label+names[k]+'.')}
          else if(pick&&pick!==k){f.map=map;f.pick='';if(f.hall===1)f.walk='K';c.log(names[pick]+' slides to '+pos(i)+', '+names[k]+' to '+pos(j)+'.')}
          else{f.pick=pick?'':k;c.log(f.pick?'Which room should trade places with '+names[k]+'?':'You roll up the plan.')}
        })
      }
      return
    }
    case 'people':
      for(const k of keys){
        const p=who[k],here=f.inn.includes(k)
        add('see'+k,(here?'Visit ':'Invite ')+p.name+(here?' · '+f.trust[k]+'/10':''),{hours:here?0:1,group:here?'At home':'Down the lane',hint:p.job+' · '+p.shop+' produces '+p.makes+'. Wants a bed '+wants[p.need]+'.'},()=>{
          if(!here){f.inn+=k;c.log(p.arrives)}
          else{f.page='visit';f.person=k;c.log(p.name+' makes room on the bed.')}
        })
      }
      return
    case 'visit':{
      const k=f.person,p=who[k],[fit,tag]=drapes[p.need]
      if(sections[k])sections[k][1](c,add)
      tab('people','Visit someone else')
      if(!f.trim[k]){
        const build=(item,cost)=>add('fit'+item,'Fit '+fit+(item?' with '+c.item(item).name:''),{cost,hours:item?1:3,hint:item?'Recoverable. First furnishing for this person adds one trust.':'Rest anywhere. Uses up the materials.'},()=>{
          f.trim[k]=item||'made'
          if(item&&!f.first.includes(k)){f.first+=k;f.trust[k]=Math.min(10,f.trust[k]+1)}
          c.log('You spend the last little while on the parts nobody sees. '+p.good);c.xp('craft',1)
        })
        build('',{wood:1,cloth:1})
        for(const item of c.tagged('furnishing').filter(id=>c.items[id].tags.includes(tag)))build(item,{[item]:1})
      }else if(f.trim[k]!=='made')add('lift','Recover '+c.item(f.trim[k]).name,{hint:'Remove the fitting. Keep the trust.'},()=>{
        c.give(f.trim[k]);delete f.trim[k];c.log('You undo the tacks and fold it inside out.')
      })
      return
    }
    default:
      add('day','Spend the day at home',{hours:f.rule==='m0'?6:8,hint:'Take the listed goods, heal '+(f.rule==='t0'?'fully':'5')+' and build trust. The hill then shifts '+slip(f).text+'.'},()=>day(c))
      tab('rooms','Arrange the rooms','Swap any two. Pin rooms against a shift.')
      tab('people','Household · '+f.inn.length+'/6','Invite residents and furnish bedrooms.')
      tab('doors','Neighbours · '+paired(f)+'/15'+(Object.values(f.pairs).includes('open')?' · new':''),'Give two people adjoining bedrooms for a day to unlock their story.')
      if(canDescend(c))tab('below',f.stair?'The other stair · '+f.stops.length+'/6':'A knock under the wash house','Someone is trying to reach you through the floor.')
      if(visitAvailable(c))tab('guests','Guests · '+f.lessons.length+' house rules','Welcome a guest, choose visits and learn a new way to keep house.')
      if(Object.values(f.trust).some(n=>n>=5))tab('keybox',f.keyholder?'Key with '+names[f.keyholder]:'Leave a key','Ask someone to keep house for a day or more.')
  }
}
import {tests} from './hearth/tests.mjs'
export default {
  id:'hearth',title,guide:{at:'fell',text:'Keep house on a moving hill. Put two beds against the same wall and listen.'},
  places:{hearthEnd:{name:title,links:['fell'],desc:'Fifteen rooms in three straight rows. Across the pasture a woman is pushing at the end of her cottage with a long pole.'}},
  needs:['deeds'],
  items:{...hallItems,...nanceItems,...tobItems,...cherryItems,...midgeItems,...fairItems,...stairItems,...keyItems},bonuses:tobBonus,
  init:()=>({...hallInit(),...nanceInit(),...tobInit(),...cherryInit(),...midgeInit(),...fairInit(),...stairInit(),...visitInit(),...keyInit(),name:'',day:0,map:start,inn:'hn',pins:'',max:2,trim:{},first:'',trust:{h:0,n:0,t:0,m:0,c:0,f:0},pairs:{},used:[],pair:'',pick:'',page:'',person:''}),
  scene,actions,journal(c){const f=c.f;if(f.name)return f.name+' on Houndfell · '+f.inn.length+' in residence. '+paired(f)+' shared walls. Next shift '+slip(f).text+'.'+(f.keyholder?' Key with '+names[f.keyholder]+(c.hour-f.entrusted>=24?' · ready to collect.':'.'):'')},
  tests
}
