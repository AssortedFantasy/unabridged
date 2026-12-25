import {clamp,metals,countries,stores,loyal,tale,pay,need,has} from './marrow.mjs'
const {min,max}=Math
const lore=[
  'Long plumes of indigo smoke from chimneys in a ring. Newly crowned in Dun Spear, a king takes a single step forward each day towards the gate. They bury him with his shoes against the door.',
  'A forest of antlers comes up from the south. Small red roadside shrines walk along on the backs of the stags. At each house a doe pauses and holds out her neck to be scratched.',
  'A blue glacier carries the last fleet to put out across the Ising Sea. The sailors have sunk wells in the ice. When their buckets come up, they listen to the sound inside before they drink.'
]
const loads=['Exempt','Tithe','Strip']
const dangers=['the Red Treasury','a forest fire','the calves’ migration']
const warning=[
  'Carts on the road from the Red Treasury. All the king’s portraits are looking this way.',
  'A long thin wisp of smoke from the southern pastures. Every stag has a white rind of dry velvet on his horns.',
  'The grey whales are coming through the pass tonight. Your glacier lies across the old route to their calving grounds.'
]
const menace=f=>(f.season+1)%3
const protection=(f,i)=>f.villages[i].ward?'watch posted':f.songs.oath?'guarded by law':f.post===i?'guarded by crest':''
const policy=v=>v.status==='wild'?'independent':(v.status==='friend'?'ally':'subject')+' · '+loads[v.tax]
const brief=(f,i)=>{
  const v=f.villages[i]
  const guard=protection(f,i)
  return countries[i]+' · '+policy(v)+'. Houses '+v.size+'/5 · fear '+v.fear+'/5'+(guard?' · '+guard:menace(f)===i?' · exposed':'')+'.'
}
function forecast(f,i){
  const v=f.villages[i],ally=v.status==='friend',owned=v.status!=='wild'
  const attack=menace(f)===i&&!protection(f,i)
  const strain=Number(v.tax===2)
  let size=clamp(v.size+(v.tax===0||v.tax===1&&ally?1:0)-strain-(attack?2:0))
  let fear=clamp(v.fear+2*strain+Number(attack)-Number(v.tax===0)-Number(v.ward)-Number(f.root.calf==='shore'&&i>0))
  const revolt=owned&&(fear===5||!size)
  const due=revolt||!owned?0:v.tax*min(size,3)+(ally&&v.tax?(f.songs.road?2:1):0)
  if(revolt)fear=3
  return {attack,size,fear,revolt,due}
}
export const report=f=>warning[menace(f)]+'\n'+countries.map((name,i)=>{
  const p=forecast(f,i)
  return name+' · '+(p.revolt?'revolt':p.due+' '+metals[i])+', '+p.size+' houses, '+p.fear+' fear'+(p.attack?' (raid)':'')
}).join('\n')
export function gather(c){
  const f=c.f,out=[]
  countries.forEach((name,i)=>{
    const v=f.villages[i],p=forecast(f,i)
    if(p.revolt){
      v.status='wild';v.tax=0
      out.push(name+' rises against you. The tribute train goes into the nearest river.')
    }else if(p.due)out.push(name+' · '+p.due+' '+metals[i]+'.')
    if(p.attack)out.push(name+' suffers from '+dangers[i]+'.')
    if(!p.attack&&menace(f)===i){
      out.push('Your watchers at '+name+' turn back '+dangers[i]+'.')
      if(v.status!=='wild')tale(c,'save'+i,'Kept watch at '+name)
    }
    v.size=p.size;v.fear=p.fear;v.ward=false
    f.gold[i]+=p.due
  })
  if(f.villages.every(v=>v.tax===2&&v.status!=='wild')){
    c.mark('squeeze','Took the triple levy without a revolt')
    tale(c,'squeeze','A river of tribute')
    if(!f.build.brand){f.build.brand=true;c.log('Three processions meet on the high road. In their tracks your claw mark burns black. Your future threats carry double weight.')}
  }
  if(loyal(f)===3){
    c.mark('accord','Kept faith with king, herd and fleet through a winter')
    if(!f.council){f.council=true;c.give('wyrmRoad');c.log('On waking you find a model of the old sea road in your left ear. Three peoples have put their hands to it.')}
  }
  c.log(out.join(' ')||'For once no tracks lead up to your door.')
}
function ally(c,i,title,text){
  const f=c.f,v=f.villages[i],first=!f.stories[i]
  v.status='friend';v.tax=1;v.size=max(3,v.size);v.fear=0
  c.log(text+' '+countries[i]+' agrees to a tithe. You can change it at will.')
  f.stories[i]=true
  if(first){
    tale(c,'ally'+i,title);c.xp('heart',3)
    f.gold[i]+=2
    c.log('A gift of two '+metals[i]+'.')
  }
}
function king(c,add){
  const f=c.f
  if(!f.throne)add('throne','Enter the succession',{group:'Dun Spear'},()=>{
    f.throne=1
    c.log('A princess in big boots wades up to your knee. “Father’s next step is his last. They’ve fetched the royal executioner. Does a dragon get a say in this?” You recall the way your scales went rigid on the day of his coronation. Once every crown in this country was cut from the same sheet of yellow metal.')
  })
  else if(f.throne===1){
    add('kneel','Kneel before the king',{group:'Dun Spear',hint:'Hear his wishes.'},()=>{
      f.throne=2
      c.log('He is older than you expected. “At your age I was still carrying my father’s basket,” he says. “No, I’ve lived long enough. But I’d dearly like him to come and get me. Will you look?” He shows you a little drawing on the lining of his coat. A white dragon fast asleep. In the hollow of her chest a man in boots.')
    })
    add('kinglet','Take the next step for him',{group:'Dun Spear',hint:'Occupy the throne. Claim the fort and set a heavy levy.'},()=>{
      f.throne=3;f.kinglet=true;f.villages[0].status='subject';f.villages[0].tax=2;f.villages[0].ward=true
      f.gold[0]+=4;c.xp('guile',2)
      tale(c,'step','Ruled Dun Spear for a day')
      c.log('A step forward takes you clear over the gate and well into the next day’s march. By evening they are measuring a road round the earth for your reign. The princess finds her father a job at the mint. Four crowns.')
    })
  }else if(f.throne===2){
    add('hold','Take the gate off its hinges',{group:'Dun Spear',hint:'Move it one pace at a time with him.'},()=>{
      f.kingRoad=true;f.throne=4
      ally(c,0,'Sent a king out walking','The executioner unhooks one hinge. The princess lifts the other. Every morning the king goes out for his step. Behind him the executioner wheels the gate along on a little cart. It is a good office now. There is even a waiting list.')
    })
    add('witness','Accept the old man’s commission',{group:'Dun Spear',hint:'Take his message to the deep vault when the way opens.'},()=>{
      f.witness=true;f.throne=4
      ally(c,0,'Heard the last wish of a king','The king comes to the end of the road with his boots freshly greased. He pulls a letter out of his coat and makes you promise to deliver it. The princess puts her feet in his prints. You leave together.')
    })
  }else if(f.throne===3){
    add('heir','Teach the princess to measure a mile',{group:'Dun Spear',hint:'Surrender the throne to her.'},()=>{
      f.throne=4
      ally(c,0,'Crowned Promise in her father’s boots','A king’s foot equals a king’s length divided by six. The princess measures the kingdom in dragon feet. It leaves her time to make something of the world.')
    })
  }
}
const pasture=[
  ['Hollow Pine','a red cloth flapping in a cleft','Their whiskers twitch in the scent of a hot wind.'],
  ['Rain Gate','a low wall of slate','The old deer slide on the stones. A little snow begins to fall.'],
  ['Dry Well','a long ditch and a dozen bucket ropes','Down in the well a small boy listens for the marching feet.'],
  ['Summer Wood','the first white flowers','The shrine keepers are out with the clean blankets.']
]
const choices=[
  ['jump','Leap the cut',2,-2,1,'Jump two fields. Fatigue costs 2 strength and breaks one shrine.'],
  ['lead','Lead by scent',1,-1,0,'Advance one field. Costs 1 strength.'],
  ['sleep','Let them graze',0,2,0,'Rest for strength while the wind gains.']
]
function herd(c,add){
  const f=c.f,d=f.herd
  if(!d)add('trail','Look for the southern trail',{group:'Walking Wood'},()=>{
    f.herd={x:0,power:2,pots:2,t:0}
    c.log('The stags are carrying shrines too heavy for their shoulders. Inside each, a small live flame that has never been allowed to go out. From the south the wind is coming with a million sparks in it. They want you to lead.')
  })
  else {
    const move=(id,title,dx,energy,loss,hint)=>{
      add(id,title,{group:'The burning grass',hint,disabled:d.power+energy<0?'Not enough strength.':d.x+dx>3?'Outside the wood.':''},()=>{
        d.x+=dx;d.t++;d.power=min(3,d.power+energy);d.pots-=loss
        c.log(pasture[d.x][2]+(loss?' The rearmost shrine strikes a stone.':''))
        if(d.x===3&&d.pots>0){
          f.flames=d.pots
          ally(c,1,'Carried the fire through the grass','The stags file under the trees on their knees. The keepers put their hands out. One old buck stays apart. He bows very low and an egg-shaped coal rolls from his altar into your claw. “This is how our people knew where to follow you.”')
          if(d.pots===2){f.build.lamp=true;c.log('Both lights still burning. A spark catches in your throat. All breath strikes gain 2 damage.')}
        }else if(!d.pots||d.t>=4){
          f.herd=null;c.log('The fire catches the tail of the column. The old does turn back through the flames, taking the youngsters with them. On the far side of the burn the first green shoots mark a new trail. Try again.')
        }
      })
    }
    for(const q of choices)move(...q)
    if((f.breath===1||c.rank('wild')>=2||has(c,'wyrmSilk'))&&!d.fog){
      add('fog','Make a blanket of mist',{group:'The burning grass',hint:'Refresh strength without advancing time.'},()=>{
        d.fog=true;d.power=3;c.log('Tiny cold drops stand on every hair along the path. The fire loses the scent.')
      })
    }
  }
}
const oars=['port','keel','starboard']
function fleet(c,add){
  const f=c.f
  if(!f.well)add('well','Put an ear to the bucket',{group:'Glacier Fleet'},()=>{
    f.well=[1,3,0]
    c.log('The first mate turns the winch with both hands. “We sailed the length of the Ising before the freeze. Last watch of every night the whales would come alongside to talk. Listen.” Two strong knocks. Two more. “The little ones have lost the old route. We must beat it out for them.”')
  })
  else {
    for(let i=0;i<3;i++){
      const after=f.well.map((v,j)=>(v+(i===j?1:j===(i+1)%3?2:0))%4)
      add('oar'+i,'Strike '+oars[i],{group:'Glacier Fleet',hint:'Adds 1 here and 2 to the next, wrapping after 3. Next pattern '+after.join(' ')},()=>{
        f.well=after
        if(after.join('')==='222'){
          f.whale=true
          ally(c,2,'Spoke in the language of the Ising','The old sea under the ice gives a long low answer. You see the curves of a dozen backs far down in the blue. The nearest calf nudges the keel with its nose. For the space of a heartbeat the fleet is sailing.')
        }else c.log('The sound goes away into the blue. The mate counts on his knuckles. '+after.join(' · ')+'.')
      })
    }
    add('reset','Let the echo die',{group:'Glacier Fleet',hours:0},()=>{f.well=[1,3,0];c.log('Ice ticking. The original beat comes through again.')})
    if(f.war.mill)add('tow','Let the warden’s wheel turn',{group:'Glacier Fleet'},()=>{
      f.whale=true
      ally(c,2,'Gave the glacier a rudder','You bring them the last great rib of the Warden. The mate fastens a sail to the end and the glacier heels over. A calf flicks her tail in the new channel.')
    })
  }
}
export function lowScene(f){
  if(f.visit==null)return countries.map((_,i)=>brief(f,i)).join('\n')+'\n\n'+report(f)+'\n\nTithe takes up to three units plus one from allies. Heavy tribute doubles the base and raises fear by 2. Exemption regrows houses and calms fear. At fear 5 or no houses a settlement revolts. Tithing allies grow.'
  const i=f.visit,p=forecast(f,i),a=[lore[i],brief(f,i),stores(f)]
  a.push('Next winter · '+(p.revolt?'revolt':p.due+' '+metals[i])+', houses '+p.size+', fear '+p.fear+'.')
  if(!f.stories[i]){
    if(i===1&&f.herd){const d=f.herd;a.push(pasture[d.x][0]+' · '+pasture[d.x][1]+'. Field '+d.x+'/3, strength '+d.power+'/3, shrines '+d.pots+'/2. Reach field 3 in '+(4-d.t)+' moves with a shrine intact.')}
    if(i===2&&f.well)a.push('Port, keel, starboard · '+f.well.join(' ')+' → 2 2 2.')
  }
  return a.join('\n\n')
}
export function villages(c,add){
  const f=c.f,i=f.visit
  if(i==null){
    countries.forEach((n,j)=>add('visit'+j,n,{group:'Dip under the clouds',hours:0,hint:lore[j]},()=>{
      f.visit=j;c.log(lore[j])
    }))
    return
  }
  const v=f.villages[i]
  const act=(id,label,hint,cb,disabled='')=>add(id,label,{hint,group:'Rule',disabled},cb)
  add('higher','Survey the valleys',{group:'Flight paths',hours:0},()=>{f.visit=null;c.log('Your shadow passes from roof to roof.')})
  if(!f.stories[i])[king,herd,fleet][i](c,add)
  else if(v.status!=='friend'){
    const cost=[1,1,1]
    act('reconcile','Restore the pact','One of each treasure. Rebuild and clear fear.',()=>{
      pay(f,cost);ally(c,i,'','The old promises hold. At your approach the children remember the games their elders taught them.')
    },need(f,cost))
  }
  if(v.status==='wild')act('threaten','Demand their submission','Set a tithe. Take '+(f.build.brand?4:2)+' treasure now. +2 fear.',()=>{
    v.status='subject';v.tax=1;v.fear=clamp(v.fear+2)
    f.gold[i]+=f.build.brand?4:2
    c.log('Your voice comes out very deep and low. From every house a small procession begins to climb the hill. At the foot of it one little figure turns round to look you in the eye.')
    tale(c,'rule','Made your first subjects')
  },v.size?'':'Rebuild a house first. There is no one left to pay.')
  else for(const [j,n] of loads.entries())if(v.tax!==j){
    act('tax'+j,n,[ 'Suspend tribute. −1 fear and restore a house.','Take a regular share. Allies can still grow.','Double the take. Lose one house and gain 2 fear.'][j],()=>{
      v.tax=j
      c.log(['That evening the roads are full of carts going home.','The baskets go back on the hooks, but not the big ones.','A cold reckoning. The old brass weights are brought out and dusted.'][j])
    })
  }
  if(!v.ward)act('watch','Post a watch','Prevent this winter’s raid and reduce fear by 1.',()=>{
    v.ward=true;c.log('You put a white stone on a post. The first to see trouble must knock it off. You will hear it fall.')
  })
  if((v.size<5||v.fear)&&v.hearing!==f.year&&c.rank('heart')+c.trait('speech')>=3){
    act('hearing','Hold an open hearing','Heart and speech 3. Restore one house and reduce fear by 2, once a winter.',()=>{
      v.hearing=f.year;v.size=clamp(v.size+1);v.fear=clamp(v.fear-2)
      c.log([
        'Everyone but the king has to take their shoes off before speaking. By the time you reach the question of food rents he has taken his off too.',
        'One by one the does line up to lay their heads in the crook of your left forearm. The last is very small. You hold perfectly still.',
        'The deckhands would like lamps on both sides of the stair at night. You follow them below. It is so dark that you can hardly see the brass treads yourself.'
      ][i])
    })
  }
  if(v.size<5||v.fear)act('raise','Raise a house','Give one local treasure. +2 houses, −2 fear.',()=>{
    f.gold[i]--;v.size=clamp(v.size+2);v.fear=clamp(v.fear-2)
    c.log('You steady the roof while the whole village crowds in with poles. Somebody kisses the end of your nose.')
  },f.gold[i]?'':'Need one unit of '+metals[i]+'.')
  if(v.year!==f.year&&v.size>=2)act('raid','Raid the winter store','Take '+v.size+' '+metals[i]+'. Lose two houses and gain 3 fear. Once per winter.',()=>{
    f.gold[i]+=v.size;v.size-=2;v.year=f.year;v.fear=clamp(v.fear+3)
    c.log('The taste of cold smoke. On the way back you see your reflection in a little pool and wish you had not.')
    tale(c,'raid','Took a winter’s bread')
  })
}
