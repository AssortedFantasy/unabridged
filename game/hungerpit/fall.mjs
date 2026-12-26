import {lanes,terrain,tileName,skill,stock,gain,cross} from './field.mjs'
import {calfInfo,nursingStep,broodJobs,settle,explain} from './brood.mjs'
import {finish,wireJob,reachTown,townTalk,lineStatus} from './family.mjs'
import {raceScene,raceOptions,raceStep,raceInfo,shore} from './race.mjs'

export const lip='hungerpitLip',fall='hungerpitFall',back='hungerpitBack'
export function abandon(c){
  const f=c.f,r=f.r
  if(!r)return
  if(r.ring>1){
    // One castaway pasture can be found and grafted back on a future run.
    f.drift={at:r.ring,lane:r.lane,root:r.root,grass:r.grass,herd:r.herd,cats:r.cats,shell:r.shell,
      // Nine stars without a weigh-in leave a shoal in the ray's eye.
      shoal:!!(r.race&&!r.judged&&r.share===9&&!f.awake)}
    c.log('One corner of the old pasture turns up like the ear of a dog. You can still pick it out at ring '+r.ring+', '+lanes[r.lane]+'. A shell can hook it from one ring above.')
    if(f.drift.shoal)c.log('Three stars still circle beneath the wreck, in the wet glass of an eye. Salvage it in another race to count them toward Goodwife’s nine.')
  }
  f.r=null
}
export function cash(c){
  const f=c.f,r=f.r
  if(r.chair&&r.ring===12||r.nurseryBoat&&r.ring===24){
    if(r.reserve)f.supply=r.reserve
    f.r=null
    c.move(lip)
    c.log('You leave the borrowed pasture tied up at the quay. The chair takes you and your unopened provisions back to the rim.')
    return
  }
  const cut=Math.floor(r.herd/2)
  if(cut)c.give('hungerpitPearl',cut)
  if(r.gold)c.give('hungerpitAmber',r.gold)
  if(r.shell>=2)c.give('hungerpitHorn',Math.floor(r.shell/2))
  if(r.cow){
    f.home=true
    c.give('coin',9)
    c.mark('home','Brought Lark up from the pit')
    c.xp('heart',3)
    if(f.reunion==='visit')c.log('The winch hands have orders in Gilly’s writing. Put Lark on the unfenced pasture. Take down the old wicket so nobody can shut it on her again. Nine pennies for you and a drink of milk at each departure.')
    else c.log('Gilly lets the winch run free for the last six feet. Lark has made the jump a hundred times in the milking yard. She lands with her head already turned to the left, as if the trough were still there. Gilly puts her forehead against the ridge between the horns. For a long time neither moves. Nine pennies, and as much milk as you can drink.')
  }
  c.log('Up on the great warm wind, folded into the roots. A hand counts out '+r.gold+' pieces of bee amber, '+cut+' snail pearls and '+Math.floor(r.shell/2)+' plates of shell. The living part goes back into the stream.')
  f.returns++
  f.r=null
  c.xp('wild',2)
  c.mark('wind','Rode the kiln wind home')
  c.move(lip)
}
function option(c,l){
  const r=c.f.r,x=skill(c)
  return cross(r,l,x,r.race?raceStep(r,l):r.nurse?nursingStep(r,l):null)
}
// A Shield-bearer's watch pays for the rescue in mud.after, after the
// steering action. Finish the landing here or a rescued player misses town.
const watched=c=>c.state.flags.mud?.guard>0
function summary(c,p){
  const a=[p.delta]
  if(p.damage)a.push('−'+p.damage+' health')
  if(!p.r.root||p.damage>=c.hp)a.push(watched(c)?'Uses a Shield-bearer’s watch':'FATAL')
  return a.filter(Boolean).join(', ')||'no change'
}
function advance(c,l){
  const f=c.f,p=option(c,l),r=f.r=p.r
  f.record=Math.max(f.record,r.ring)
  const delta=summary(c,p)
  c.log('Ring '+r.ring+' · '+lanes[l]+'. '+p.line+' '+delta+'.')
  for(const n of p.hits)c.hurt(n)
  if(!r.root)c.hurt(c.hp+5)
  if(!c.hp){
    if(!watched(c))return
    if(!r.root){
      r.root=1
      c.log('A shield catches the broken turf. One long root curls round the strap and takes your weight.')
    }
  }
  if(r.ring===9&&r.guest==='pip'){
    finish(c,'son')
    cash(c)
    return
  }
  if(r.ring===12){
    reachTown(c)
    c.mark('town','Set foot on the Goodwife')
    if(!f.city)c.log('The ground under the sheets begins to roll. It takes ten minutes for the ripple to get from one end to the other. The houses roll with it. Six hundred people, on the back of a hornray the size of Kettle Country. They call her Goodwife. There is a milk churn on the quay with Gilly’s name on it.')
    f.city=true
    c.move(back)
  }else if(r.ring===24&&r.race){
    c.move(back)
    c.log('The finish bell rings in your ears. You have fallen so fast that the sea of flags is still catching up.')
  }else if(r.ring%12===0&&r.ring>24){
    c.move(back)
    settle(c)
    c.log('Goodwife catches you in a mouthful of broken trees. Her passengers haul you out.')
  }else if(r.ring===9)c.log('Above you the smoke stands perfectly still. A way up! Ride it now or fall on to the moving town at twelve.')
  else if(r.ring===6&&l===1&&!r.found)c.log('You have one ring to bring Lark aboard. Keep two clover for every supper.')
}
function returnOptions(c,add){
  const r=c.f.r
  if(c.at===back||r.ring===9||r.ring>24&&r.ring%6===0)
    add('land','Ride the kiln wind home',{hint:(r.chair&&r.ring===12||r.nurseryBoat&&r.ring===24)?'Return the borrowed pasture. No cargo.':'Keep amber, one pearl per pair of snails and one plate per pair of shells. Bring any cow with you.'},()=>cash(c))
  add('cut','Cut loose to the rim',{hours:0,hint:'Return safely without cargo or packed provisions.'+(r.cow?' Release Lark.':'')+(r.ring>1?' This pasture replaces any earlier wreck.':'')},()=>{
    abandon(c);c.move(lip)
    c.log('You wrench the buckle across your chest. The little linen mushroom in your collar opens with a crack.')
  })
}
export function scene(c){
  const r=c.f.r,d=c.f.drift
  if(!r)return 'The basket is tied off. Haul yourself up.'
  const next=Math.ceil((r.ring+1)/3)*3
  const sight=c.trait('sight')||c.rank('lore')>=3
  const ahead=[r.ring+2,...(sight?[r.ring+3]:[])].filter(n=>n<=12||r.ring>=12).map(n=>'Ring '+n+' · '+terrain(r,n).map(tileName).join(' / ')).join('. ')
  return [
    'Ring '+r.ring+' · '+lanes[r.lane]+' · '+stock(r)+'.'+(r.coal?' Live coal.':'')+(r.cow?' Lark '+(r.hungry?'will jump without two clover at supper.':'aboard.'):''),
    c.at===back?raceScene(c):[
      r.race?raceInfo(r):'Supper at '+next+'. '+(r.guest==='pip'?'Ascent to 9. ':r.ring<6&&!r.found?'Lark in the Shaft at 6. ':r.ring===9?'Lift open now. ':r.ring<9?'Lift at 9. ':r.ring<12?'Town at 12. ':'Lift every six rings. '),
      r.task?'Work done · '+r.task.replace(/[.?]$/,'')+'.':'One job total before steering. Other hours cause drift, even rest.',
      ahead
    ].join(' '),
    calfInfo(r),!r.nurse&&!r.race&&lineStatus(c),
    d&&d.at>=r.ring?'Castaway pasture at '+d.at+' · '+lanes[d.lane]+'.'+(d.at===r.ring+2?' A shell can hook it from one ring above, within one lane.':''):''
  ].filter(Boolean).join('\n\n')
}
function work(c,add){
  const f=c.f,r=f.r,d=f.drift
  if(r.task)return
  const job=(id,label,hint,run,cost={})=>add(id,label,{group:/^(?:sprint|pole|light|decoy|feed|room.)$/.test(id)?'Racing job':/^(?:lure.|chorus)$/.test(id)?'Nursery job':'Pasture job',hint,hours:0,cost},()=>{
    r.task=label
    run()
    c.log(label.replace(/[.?]$/,'')+'. '+stock(r)+'.')
  })
  if(r.ring===6&&r.lane===1&&!r.found){
    const fee=c.rank('heart')>=3||r.rig==='herder'||f.whistle?0:2
    add('lark','Lead Lark through the gate',{hours:0,disabled:r.grass<fee?'Needs two clover. Herding rig or heart 3 waives it.':'',hint:(fee?'Spend two clover. ':'Free. ')+'She eats two at every supper for +2 fullness. Uses this job.'},()=>{
      r.grass-=fee;r.cow=true;r.task='Lark aboard'
      c.log('The gate swings into empty space. Lark puts one hoof on your raft, takes it off again, then commits her entire weight with a small grunt. There is a second name scratched into her bell. “Pip.”')
    })
  }
  const splice=(keys,hook=false)=>{
    if(hook)r.shell--
    for(const k of keys)gain(r,k,d[k])
    f.drift=null
    c.mark('drift','Caught up with a deserted pasture')
    if(hook)c.log('You cut a hook from the thick lip of a shell. One sharp tug, and the two meadows come together hard enough to knock you off your feet. The roots begin to knit at once.')
    if(d.shoal&&r.race&&r.share<9){
      r.share=Math.min(9,r.share+3)
      c.log('Goodwife rolls her eye to follow you. Three little fish swim out from under the wreck and join this run’s catch in her eye. Fed '+r.share+'/9.')
    }
  }
  const eye=d?.shoal&&r.race&&r.share<9?' Goodwife remembers up to three stars.':''
  if(d&&d.at===r.ring+1&&Math.abs(d.lane-r.lane)<=1&&r.shell){
    const all=['root','shell','grass','herd','cats']
    job('hook','Hook the whole wreck before landing','Spend one shell. Take '+d.root+' roots, '+d.shell+' shells, '+d.grass+' clover, '+d.herd+' snails and '+d.cats+' stoats now, up to the usual limits. Steer freely.'+eye,()=>splice(all,true))
  }
  if(d&&d.at===r.ring&&d.lane===r.lane) {
    for(const [key,label,keys] of [['splice','Splice in the wreck',['root','shell']],['flock','Take its livestock',['herd','cats']],['seed','Strip the castaway meadow',['grass']]]){
      if(keys.some(k=>d[k]))job(key,label,keys.map(k=>'+'+d[k]+' '+({root:'roots',shell:'shells',herd:'snails',cats:'stoats',grass:'clover'})[k]).join(', ')+'. Release the rest.'+eye,()=>splice(keys))
    }
  }
  if(r.herd)job('soup','Boil a snail','−1 snail, +4 fullness, +1 shell.',()=>{r.herd--;gain(r,'belly',4);r.shell++;r.kills++})
  if(r.grass>=2)job('salad','Eat clover','−2 clover, +2 fullness.',()=>{r.grass-=2;gain(r,'belly',2)})
  if(f.whistle&&!r.whistled&&r.cats<3)job('call','Whistle in a stoat','Once per fall. +1 stoat.',()=>{r.cats++;r.whistled=true})
  if(r.cats)job('release','Set a stoat loose','−1 stoat. Avoid its bite or protect your snails.',()=>r.cats--)
  if(r.root<6&&r.shell)job('patch','Patch with a shell','−1 shell, +'+(c.rank('craft')>=3?4:3)+' roots.',()=>{r.shell--;gain(r,'root',c.rank('craft')>=3?4:3)})
  if(r.root>1&&r.grass<10)job('dig','Split a root','−1 root, +3 clover.',()=>{r.root--;gain(r,'grass',3)})
  if(r.grass>=3&&r.herd<6)job('hatch','Wake buried eggs','−3 clover, +2 snails.',()=>{r.grass-=3;gain(r,'herd',2)})
  if(r.reserve)job('pack','Open the '+r.reserve,r.reserve==='flood loaf'?'Once. Restore all roots, +4 clover and +3 fullness.':r.reserve==='hay chest'?'Once. Fill your belly, +3 clover, heal 5.':'Once. +4 fullness, +2 roots.',()=>{
    if(r.reserve==='flood loaf'){r.root=6;gain(r,'grass',4);gain(r,'belly',3)}
    else if(r.reserve==='hay chest'){r.belly=8;gain(r,'grass',3);c.heal(5)}
    else {gain(r,'belly',4);gain(r,'root',2)}
    r.reserve=''
  })
  broodJobs(c,job)
  wireJob(c,job)
  if(r.race)raceOptions(c,add,job)
}
export function actions(c,add){
  const r=c.f.r
  if(!r){add('out','Climb out',{},()=>{c.move(lip);c.log('You pull yourself clear.')});return}
  if(c.at===back){
    townTalk(c,add);shore(c,add)
    returnOptions(c,add)
    return
  }
  for(let l=0;l<3;l++){
    const skip=Math.abs(l-r.lane)>1
    if(skip&&!c.wears('hungerpitSail')&&!r.sprint&&r.escort!==3)continue
    const p=option(c,l)
    add('lane'+l,lanes[l]+' · '+p.label,{group:'Steer to ring '+p.r.ring,hint:(summary(c,p)+'. '+p.hint+(r.race||r.nurse?p.r.report:'')).trim()},()=>advance(c,l))
  }
  work(c,add)
  if(r.nurse)explain(c,add)
  returnOptions(c,add)
  add('rules','Read the shepherd’s sleeve',{hours:0,hint:'Hunger, food chains and survival. Only pasture food fills you here.'},()=>{
    c.log('You may work once before steering. Stay or shift one lane. Forecasts read Wall, Shaft, Plume. Food from outside heals but does not fill you unless you pack it at the Shears. Steering previews include the whole next ring. Fullness falls by one each ring. If already empty, take 8 damage. No roots means death, whatever your armour.\n\nEvery third ring, after landing and before hunger, Lark takes two clover to give milk. Each stoat eats a snail and leaves a shell or bites and jumps. Each snail left needs one clover or takes a root as it falls. Two fed hatch another, four hatch two. Finally clover grows by two, plus two per stoat kill. Maximum ten clover, six snails, three stoats.')
  })
}
export function after(c,a,prev){
  if(!c.f.r)return
  if(c.at!==fall&&c.at!==back){abandon(c);return}
  if(prev.at!==fall||a.module==='hungerpit'||!a.hours)return
  const n=Math.min(a.hours,12)
  c.log('The pasture keeps falling while you are busy.')
  for(let i=0;i<n&&c.at===fall&&c.hp;i++)advance(c,c.f.r.lane)
}
