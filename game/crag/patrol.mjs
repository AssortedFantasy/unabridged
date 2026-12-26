import {den,dogRoom,underScene,dreams,noseActions,stash} from './buttons.mjs'
// crag:week, crag:street and crag:ashroad are stable cross-adventure deeds.
// f.dogs persists the patrol, f.sled only the current descent.
// Runs 6–7 join actual expedition ledges. Their -1 trail deliberately gives
// no retrace bonus on foot. Helpers never set first, home, school or top.
import {routes,flipGates,drivers,next,state,chart,lanes} from './runner.mjs'
export const kennel='cragKennel', slide='cragSnow'
export const dogPlaces={
  [den]:dogRoom,
  [kennel]:{name:'The old patrol house',desc:'Three iron cots, three mess tins and an enormous dog bed under the stove. The maps pinned to the door all have the word DOWN at both ends.',links:[]},
  [slide]:{name:'On the white road',desc:c=>routes[c.f.sled?.line??0].lead,links:[]}
}
export const dogItems={
  cragRunner:{name:'White road runners',desc:'A pair of very long curved skis. At Reeve’s Ladder they run on ash as well as snow.',slot:'feet',traits:{speed:2,warmth:2},tags:'wood tool ski',value:18},
  cragLens:{name:'Yole’s snow spectacles',desc:'Split lenses show the world as a mountain dog sees it. Clear on either side of a whiteout.',slot:'head',traits:{sight:2,focus:1},tags:'glass lens tool',value:14},
  cragHearth:{name:'Pocket stove',desc:'A little warm weight with a silver lid. Supplies hot tea on an expedition and keeps ice alive for the Table.',slot:'offhand',traits:{fire:2,warmth:3},tags:'metal tool fire',value:24},
  cragRime:{name:'Live frost',desc:'A nest of hardy ice crystals that spreads across hot ground. Carry it to Reeve’s Ladder.',tags:'ice seed water',value:5},
}
export const dogInit=()=>({stage:0,stories:[],gear:'basket',prizes:[],races:0,marks:{},cold:0})
const gears={
  basket:['Willow basket','Two frame points. Four dog turns.'],
  steel:['Iron shoe','Four frame points. Two dog turns.'],
  trace:['Soft trace','One frame point. Seven dog turns.'],
}
const labels=['Yole','Musk','Week']
const names=['The medic','The sapper','The captain']
const unique=(a,v)=>{if(!a.includes(v))a.push(v)}
const hint=x=>routes[x].length+' poles. '+routes[x].time+' strokes. '+routes[x].lead
const lower=f=>f.dogs
export function dogScene(c){
  if(c.at===den)return underScene(c)
  const f=c.f,y=lower(f),x=f.sled
  if(c.at===kennel)return (y.stage===0?'Buttons is trying to drag a medicine case out of a picture pinned to the wall.':y.stage<5?'Rescue road '+y.stage+'/5. Next · '+routes[y.stage].name+'.':'The white road is open. Buttons sleeps with the tip of his tail in the tea tray.')+'\n'+gears[y.gear][0]+' · '+gears[y.gear][1]+(y.ash?' · Ash Road open.':'')+(y.races?' · Yellow Mile wins '+y.races+'.':'')
  if(c.at===slide&&x)return state(x)+'\n'+(chart(x)||'Open snow to the finish.')+'\nGates show pole, lanes and safe speed. Cross in a listed lane at that speed. Pushes follow the gate. Collect all loads.'+(x.missed?' A load was missed.':'')
}
export function dogNote(c){
  const f=c.f,y=f.dogs
  if(c.at===slide&&f.sled)return routes[f.sled.line].name+' · '+state(f.sled)
  if(!y?.started)return ''
  return y.stage<5?'At Broom Hut follow Buttons to the patrol house. Next · '+routes[y.stage].name+'.':!y.ash&&c.done('plateau:rise')?'Take the Ash Road at the patrol house, Broom Hut.':''
}
function start(c,line,to=-1){
  const f=c.f,y=f.dogs,r=routes[line]
  const downhill=to>=0&&to<f.path.length
  const mirror=downhill||line===5&&y.races%2===1
  const gates=mirror?flipGates(r.gates):r.gates
  const hp=line===5?1:y.gear==='steel'?4:y.gear==='trace'?1:2
  const dog=(y.gear==='steel'?2:y.gear==='trace'?7:4)+Number(c.has('cragBook'))+Number(c.trait('speed')>=2)+Number(!!c.state.bag.plateauSkein)+Number(to>=0&&f.team.includes('pip'))
  const limit=r.time+Number(line!==5&&!!f.school)+Number(line===3&&f.end==='well')+Number(to>=0&&f.team.includes('vel'))
  f.sled={line,to,at:0,speed:2,lane:2,picked:0,used:0,dog,hp:hp+Number(to>=0&&f.team.includes('sef')),limit,gates}
  c.move(slide)
  c.log('Buttons puts his nose to the snow. His one back foot starts the sled with a little kick.\n\nTurn before moving. Advance by your new speed, crossing each gate on the way. A miss or a wall costs a frame point and drops speed to one. Dog turns change speed and lane together. Finish before the snow catches you.')
}
function back(c){
  const f=c.f,x=f.sled
  f.sled=null
  c.move(x.to<0?kennel:'crag'+f.path.length)
}
function winner(c,x){
  const f=c.f,y=f.dogs,n=x.line
  const old=y.marks[n]
  if(!old||old>x.used)y.marks[n]=x.used
  if(x.to>=0){
    const h=f.path.length
    if(x.to<h)f.path.length=x.to
    else while(f.path.length<x.to)f.path.push({route:-1,when:c.hour})
    f.lead='you';f.style='free'
    c.log('Buttons heaves all three of you over the last ridge. Ledge '+x.to+'. The snow closes behind you without leaving a single handhold.')
    c.mark('bypass','Crossed three pitches in a dog sled')
    back(c);return
  }
  back(c)
  if(n===5){
    const prize=x.used<=10?14:8
    y.races++;c.give('coin',prize);c.xp('wild',2)
    c.log('You come flying into the empty sleeves of the old army coats hung up across the finish. '+x.used+' strokes. '+prize+' coin. Best '+y.marks[5]+'. The flags move to the other side.')
    if(y.races===2){c.mark('yellow','Won the Yellow Mile both ways');c.give('cragLens');c.log('Yole takes off her snow spectacles and passes them to you.')}
    return
  }
  if(n===8){
    y.ash=true;c.mark('ashroad','Carried a pair of slate fawns over Mount Tod')
    c.give('cragRime',3);c.log(routes[n].win+' Each time a hoof lifts, bright white crystal grows in the print. You take three nests of live frost back for the Table. More grows at the Horse.')
    return
  }
  if(n!==y.stage){c.log('A clean delivery. Best '+y.marks[n]+' strokes.');return}
  y.stage++;c.xp('wild',2);c.log(routes[n].win)
  if(n===0){c.mark('honey','Found the medic under the Horse');c.give('cragRunner');c.log('“Yole. Formerly of the king’s high patrol.” She hands you a pair of spare runners. “We still have a bit of a job on. I’ll show you at the house.”')}
  if(n===1){c.give('iron',2);c.log('Musk shows you a road from the Horse to Camp Kettle. Your climbing party can take it up or down. He brings a set of iron shoes for the sled.')}
  if(n===2){c.mark('week','Recovered Captain Week in a chair');c.log('Week draws the crossing from Camp Kettle to Slippery Acre. You can now take the whole party either way. She unpacks a soft trace for racing.')}
  if(n===3){c.mark('windows','Counted the lamps of a buried street');c.log('Week spreads a paper over the table. “Our rescuers can get in now. The trouble will be getting those people back out.”')}
  if(n===4){
    c.mark('street','Brought a street out of the snow');c.give('cragHearth');c.give('coin',12)
    c.log('The hull of the sled settles on three square yards of fresh roof. Fifty pairs of arms reach up to take you. Two families were on the far side of the cut. All the rest got out on the ropes.\n\nWeek owns up to having drawn a captain’s pay for seven years on a dead man’s warrant. You take twelve coin and her little stove. It will boil tea once per expedition. The patrol have another job for you at the house.')
  }
}
function run(c,add){
  const f=c.f,x=f.sled
  if(!x)return
  for(const cmd of drivers){
    const [id,label,turn,acc,price=0]=cmd
    if(price&&!x.dog||turn+x.lane<0||turn+x.lane>4||x.speed+acc>4||x.speed+acc<1)continue
    const {n,hint}=next(x,cmd)
    add('sled'+id,label+' · '+lanes[x.lane+turn]+' ×'+(x.speed+acc),{group:price?'Spend one dog turn':'Runners',hours:0,hint},()=>{
      f.sled=n
      if(n.picked>x.picked)c.log(routes[x.line].found)
      if(n.fail){
        c.log(n.hp<=0?'You lose a runner. The sled turns on its side and a line pays out behind it. You come to a stop upside down, caught in the safety drag.':'The front catches up with you. A wall of snow goes past and there you are, stuck fast like a raisin in a cake.')
        back(c)
      }else if(n.finish){
        if(n.missed){
          back(c);c.log('You cross the line with an empty place on the sled. The relief dogs take over. Try again from the start.')
        }else winner(c,n)
      }else c.log(hint)
    })
  }
  add('drag','Throw out the safety drag',{hours:0,group:'Retreat',hint:'Return to the start. No injuries or losses.'},()=>{
    back(c);c.log('The iron teeth cut deep grooves in the snow. You turn round with Buttons on your lap.')
  })
}
const stories=[
  'Yole heats a spoonful of something blue over the stove. “That snow up there grows from underneath. First we heard was a chimney going up past the post on its own. They sent us up to count the bodies. There were people inside those houses, making breakfast.”',
  '“Week wanted to leave the service,” says Musk. “Simply walk in and write our names. I made her look at the bottom of the form. Write your names and they send somebody else up the mountain. So we gave them three nice clean nameplates instead.”',
  '“Seven years I lived under the Kettle drawing dogs for him to find.” Week lays a hand flat on Buttons’ ribs. “He could take a message under there. Couldn’t get back. What I forgot was he could climb the other way.”'
]
function yard(c,add){
  dreams(c,add)
  const f=c.f,y=f.dogs
  if(c.done('plateau:winterroad'))add('totable','Follow the winter road to Reeve’s Ladder',{hours:2,group:'Way out'},()=>{
    c.move('plateauSteps');c.log('Two sets of hoofprints ahead of you. At the end of the white road the old woman is washing out a cup.')
  })
  if(y.stage<5)add('call','Take the sled · '+routes[y.stage].name,{group:'Patrol',hours:2,hint:hint(y.stage)},()=>start(c,y.stage))
  if(y.stage>=2)add('raceDog','Race the Yellow Mile',{group:'Patrol',hours:2,hint:'13 strokes. No collisions. Win in 10 for 14 coin, otherwise 8. Win both ways for Yole’s prize.'},()=>start(c,5))
  if(!y.ash&&y.stage>=1&&c.done('plateau:rise'))add('ashRoad','Hitch up for the Ash Road',{group:'Patrol',hours:3,hint:hint(8)},()=>start(c,8))
  for(let n=0;n<Math.min(3,y.stage);n++)if(!y.stories.includes(n))add('veteran'+n,'Hear '+labels[n]+'’s story',{group:'By the fire',hours:0},()=>{
    y.stories.push(n);c.log(stories[n]+(f.plates.includes(1+n*3)?' You recognise the lettering on the tin cup. It matches one of your plates.':''))
  })
  if(y.stories.length===3&&f.paid.includes('rescue')&&!y.book)add('wages','Bring out Week’s field book',{group:'By the fire',hours:2,hint:'Get the corporal’s help without exposing the deserters.'},()=>{
    y.book=true;c.mark('pension','Set up a pension for a very old dog')
    c.log('In the last picture Buttons has his feet up by the stove. The iron dog on the door has the corporal’s unmistakable smile. You take the picture down to her.\n\nThe following week an official parchment appoints the dog acting captain of a mountain patrol. Pay and arrears to be left at the Horse. Week puts a little seal on it in the shape of a paw. You can claim two suppers there on every expedition.')
  })
  for(const [j,[id,[name,desc]]] of Object.entries(gears).entries())if(y.gear!==id&&(j===0||y.stage>j))add('gear'+id,'Fit the '+name,{group:'Sled',hours:0,hint:desc},()=>{
    y.gear=id;c.log('Musk runs an oily rag over the wood. '+desc)
  })
  if(y.stage)add('practice',y.pick?'Fold the course book':'Repeat a delivery',{group:'Sled',hours:0,hint:'Improve a time. No second payment.'},()=>{
    y.pick=!y.pick;c.log(y.pick?'You lay the course book out flat.':'Buttons lays his chin on your knee.')
  })
  if(y.pick)for(let n=0;n<y.stage;n++)add('repeat'+n,routes[n].name+' · best '+y.marks[n],{group:'Repeat a delivery',hours:2,hint:hint(n)},()=>start(c,n))
  add('unhitch','Walk back to Broom Hut',{hours:0,group:'Way out'},()=>{
    c.move('cragHut');c.log('The dog pulls the door shut behind you.')
  })
}
export function dogActions(c,add){
  const f=c.f,y=f.dogs
  if(c.at===den){noseActions(c,add);return true}
  if(c.at===slide){run(c,add);return true}
  if(c.at===kennel){yard(c,add);return true}
  if(c.at==='cragHut')add('buttons','Follow the three-legged dog',{group:'Snow patrol',hours:0,hint:'Take a rescue sled down both sides of Mount Tod. No climbing party needed.'},()=>{
    c.move(kennel)
    if(!y.started){y.started=true;c.log('The dog has a hoarse little bark. There is a harness on his back. Behind him on the harness a sled a dozen times his size. His last back leg goes round like a windmill as he runs down the chimney. You go after him.')}
    else c.log('A hoarse bark from the chimney. Buttons has heard you coming.')
  })
  if(!f.active||f.fall||c.at!=='crag'+f.path.length)return false
  const h=f.path.length,group='Snow patrol'
  stash(c,add,h)
  if(h===1&&y.ash&&y.cold<c.day)add('frost','Gather live frost at the hive',{group,hint:'Once a day. Carry to the Table.'},()=>{
    y.cold=c.day;c.give('cragRime',2);c.log('You collect two little nests of frost before they can freeze the honey.')
  })
  if(h===1&&y.book&&!f.dogRations)add('pension','Draw the dog’s rations',{group,disabled:f.food+f.iron+Number(f.mail)>10?'Need two spaces.':'',hint:'Two suppers once per expedition.'},()=>{
    f.food+=2;f.dogRations=true;c.log('Two rolls in a paper collar. Somebody has made little holes for the brass studs.')
  })
  if(c.has('cragHearth')&&!f.dogTea&&f.team.some(k=>f.energy[k]<5))add('pocket','Boil tea on Week’s stove',{group,hint:'Restore three stamina each, once per expedition.'},()=>{
    f.dogTea=true;for(const k of f.team)f.energy[k]=Math.min(5,f.energy[k]+3)
    c.log('One little flame in all that cold. Even after the tea is gone the three of you sit round it with your hands out.')
  })
  for(const [a,b,line] of [[1,4,6],[4,7,7]])if(y.stage>=line-4&&(h===a||h===b)&&f.goal!=='race'){
    const end=h===a?b:a
    add('ride'+end,'Take the sled to ledge '+end,{group,hours:2,hint:'Run '+routes[line].name+' with your party. Skip three pitches. No retrace bonus. A spill returns here.'},()=>start(c,line,end))
  }
  return false
}



