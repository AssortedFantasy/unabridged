import { you,sides,world,tab,spend,adj,code,open,give,plus,house,net,hand,name,road,join,count,balance,record,tide,wet,loyal,job,speed } from './basin.mjs'
import { capital,cease,declare,report,lineText,sureties,warWarning } from './front.mjs'
import { sit,realm,seats } from './ground.mjs'
import { forecast } from './powers.mjs'
import { hands } from './people.mjs'

const courts=[null,
  ['Sath-of-Pans','the last water','A woman sets out a supper in a punt. Before anyone eats she turns a cup over on a thwart for those who have gone under the new land. Her grandmother was the last magistrate of a town a mile offshore.',
    'Deliver a shallow boat',{cane:3,salt:1},'The carpenters have put the draught marks on the inside so the steersman can read them over his knee.',
    'Keep the landing','We would like a clear way up to the dry land. You have claimed such excellent sites. We ask for one.','Landing or causeway on any holding.',
    'The first boat comes up the new channel with a load of window frames. There are curtains still hanging in the windows.',
    'fish','Two grain on every roll at high water.'],
  ['Rider Aunt','the road to pasture','Most officers in the Patrol wear old cloaks. A new one means the bearer is recovering from an illness. Rider Aunt has cut the mantle of office in two and wrapped one half around each leg.',
    'Replace the winter feed',{grain:5},'On the upper grazing the men spread your feed on long cloths. Any grain left over will be used again tomorrow.',
    'Mark a drovers’ lane','From our tents to the hill. There is no law in the world that says you cannot put your houses there too.','Four acres in the road network.',
    'The patrol goes through at a walk, two together so each rider can point out the gates to the next. An hour later the herds come through at a run.',
    'herd','One free horse company every third roll.'],
  ['Esek of the West Diggings','the old wage','Esek was elected by the men who turn the drying bricks at the west end of the workings. He keeps a union card from every gang the Diet lost in the last calving. They are the only ones who never vote against him.',
    'Send tools to the gangs',{ore:3},'The weight of each tool goes on the roll beside the name of the person receiving it. Forty years ago they weighed the men as well.',
    'Offer the winter cottages','One in ten a widow’s house. One in ten a house to let. In a small township we have to count by ones.','A Charter house, or a resident digger or gunsmith.',
    'The first family takes the rooms on the ground floor and erects an outhouse for the two men who work nights. No rent on either for the first month.',
    'brick','Gain two lime every roll.'],
  ['Ennit','the sick gates','The gates of Ward were once locked from the outside every night. Prisoners kept the sick in the open air between the two walls. One bad year the warders crept over from the other side and asked for help.',
    'Provision the kitchens',{salt:2,grain:2},'There is a place in the kitchen just for spoiled food. The sisters are studying the mould on some of the bread.',
    'Receive the convalescents','A place in the shade for the first summer and a song to sing when the pain is bad. Almost any song will do.','A Place of names or a resident nurse.',
    'Down the rock steps come the first of the walking patients, picking a way with ash sticks. They are singing a song about a very large fish.',
    'shade','Two health and minus one infamy every roll.']
]
const grounds=['','wet ground','grassland','ochre and scree','old orchards and large villages']
const treaties={peace:'At peace',war:'At war',friend:'Friends',union:'Associated nation'}
const flags={parish:['The Reed Parishes','Small settlements grow an extra grain. Two extra voice each roll.'],
  watch:['The March of Crows','One extra defence on every holding. Extra order each roll.'],
  charter:['The Companies of Noon','Two silver each roll. First-hand evidence counts double in local hearings.']}
export function statecraft(f) {
  const connected=Object.keys(net(f)).length
  const unities=sides.filter(k=>f.courts[k].terms==='union').length
  return [count(f)+' acres · '+realm(f)+' households · '+connected+' on the road · '+unities+' associates · '+f.infamy+' infamy · '+f.refugees+' waiting for a croft.',
    f.charter?f.name+' · '+flags[f.charter][1]+' Tax · '+f.tax+'.':'Found a nation of three holdings and five households. A capital can be moved to any Moot barn.',
    'For a lasting settlement of the basin, associate all four nations, hold all four old seats, or build a league of twelve connected acres with six tenured residents.',
    f.crisis?petitions[f.crisis-1][0]+'. '+petitions[f.crisis-1][1]:''].filter(Boolean).join('\n\n')
}
export function courtText(f) {
  const id=f.side,q=f.courts[id],g=capital(f,id),[speaker,cause,line,,,,,request,hint]=courts[id]
  return [house(f,id)+' · '+treaties[q.terms]+' · trust '+q.faith+' · '+count(f,id)+' acres · '+(g<0?'in exile':'seat '+name(f,g))+
    '. Seeks '+grounds[q.goal]+'. '+report(f,id)+'.',
    lineText(f,id),speaker+' on '+cause+'. '+line,
    q.stage===1?'“'+request+'” '+hint:q.stage===2?'Accord · '+courts[id][11]:'A gift to their cause opens a personal request.'
  ].filter(Boolean).join('\n\n')
}
function demand(f,id) {
  return [false,f.land.some(h=>h.flag===you&&(h.bridge||h.site==='boat')),
    Object.keys(net(f)).length>=4,f.land.some(h=>h.flag===you&&h.site==='hostel')||hands(f,'delver')+hands(f,'smith'),
    f.land.some(h=>h.flag===you&&h.site==='chapel')||hands(f,'healer')][id]
}
export function courtsMenu(c,add) {
  const f=c.f,id=f.side,q=f.courts[id],t=courts[id]
  if(f.page==='diplomacy') {
    for(const k of sides) {
      const r=f.courts[k]
      add('meet'+k,house(f,k)+' · '+r.faith,{hours:0,group:'Embassies',hint:treaties[r.terms]+' · '+report(f,k)},()=>{
        f.side=k;f.page='audience'
      })
    }
    return
  }
  tab(add,f,'diplomacy','Other embassies')
  tab(add,f,'tactics','Trade talks',forecast(c,id),'Embassy')
  sureties(c,add,id)
  const seat=capital(f,id)
  if(seat>=0&&!f.land[seat].known)add('seat','Locate the council',{hours:0,group:'Embassy'},()=>{
    f.land[seat].known=true
    c.log('The envoy draws the place where the country road crosses a much older one. '+name(f,seat)+'.')
  })
  if(q.terms==='war') {
    const fee=Math.max(0,3+f.infamy-Math.floor(speed(c,'heart','speech')/3))
    spend(c,add,'truce','Exchange white rods','Embassy',{voice:1,silver:fee},'End the war. Lift all sieges between you. Reset trust to zero.',()=>{
      cease(f,id);q.faith=0;q.terms='peace'
      record(f,'Peace with '+house(f,id)+'.')
      c.log('For a full afternoon both sides keep their weapons trained on each other while the men go out with stretchers.')
      c.xp('heart',2)
    })
    if(count(f)>0)spend(c,add,'armistice','Buy a day’s grace','Embassy',{voice:1},'Cancel a posted manoeuvre. Sieges continue.',()=>{
      q.plan=null;c.log('The clerk holds the order just short of the seal. You are given until the next muster.')
    },{disabled:q.plan?'':'No intention posted'})
  } else {
    if(q.stage===0)spend(c,add,'gift',t[3],'Accord',t[4],'Opens a personal request. Gain two trust.',()=>{
      q.stage=1;balance(f,id,2);c.log(t[5]+' “'+t[7]+'”')
    })
    if(q.stage===1)spend(c,add,'sponsor',t[6],'Accord',{orders:1},t[11],()=>{
      q.stage=2;balance(f,id,3);q.oath=t[10]
      c.log(t[9]);c.mark('accord'+id,'Kept faith with '+t[0]);c.xp('heart',2)
    },{disabled:demand(f,id)?'':t[8]})
    if(q.terms==='peace')spend(c,add,'treat','Exchange road rights','Embassy',{voice:1},'Build on each other’s roads and share supply routes.',()=>{
      q.terms='friend';q.plan=null
      c.log('Both sides are allowed a width of eighteen running feet, with an extra yard each side for a ditch.')
    },{disabled:q.faith<3?'Trust 3':''})
    if(q.terms==='friend')spend(c,add,'league','Invite to association','Embassy',{voice:2},'End this nation’s expansion. They retain land and send an annual delegation.',()=>{
      q.terms='union';q.plan=null
      c.log('They arrive wearing the dress of their own country. Only the guards at the door have put on your colours.')
      record(f,house(f,id)+' sit in the assembly of '+f.name+'.')
      c.xp('heart',3)
    },{disabled:!f.charter?'Found your nation':q.stage!==2||q.faith<6?'Finish the accord and reach trust 6':f.infamy>=4?'Lower infamy below four':''})
    if(q.faith<9)spend(c,add,'listen','Hear private grievances','Embassy',{orders:1},'One trust. Two with Heart + speech at five or as a Witness.',()=>{
      balance(f,id,speed(c,'heart','speech')>=5||job(c)==='oath'?2:1)
      c.log(c.pick(['The old market fence runs half a pace across the neighbour’s grave. An afternoon with the sexton settles the matter.',
        'An extra week on the wage bill. The crew give every detail of the work and you find the missing week in the wrong year.',
        'A small child has been crossing the border twice a day to attend two different schools. Both want credit for the handwriting.']))
      c.xp('heart')
    })
    if(seat>=0&&q.terms!=='union'&&q.friend===undefined) {
      for(const k of sides)if(k!==id&&capital(f,k)>=0&&f.courts[k].friend===undefined)
        spend(c,add,'mediate'+k,'Broker peace · '+house(f,k),'Other borders',{voice:2,clues:1},'Stop both attacking each other. One trust each. Permanent. Either can witness your peace with the other.',()=>{
          q.friend=k;f.courts[k].friend=id
          balance(f,id,1);balance(f,k,1)
          for(const h of f.land)if(h.siege&&(h.flag===k&&h.siege.id===id||h.flag===id&&h.siege.id===k))h.siege=null
          for(const side of [id,k]){
            const r=f.courts[side]
            if(r.plan?.type==='ride'&&f.land[r.plan.at].flag===r.friend)r.plan=null
          }
          c.log('Two small stools separated by a strip of white sand. The two elders scratch a boundary between their feet, and in the evening a clerk copies it onto the county map.')
          record(f,'Settlement of the '+house(f,id)+' and '+house(f,k)+' line.')
        },{disabled:q.faith<2||f.courts[k].faith<2?'Trust 2 with both':''})
    }
    if(q.terms!=='union'&&q.terms!=='friend')add('war','Declare war',{group:'Embassy',hours:1,hint:warWarning(f,id)+'They may target your holdings. You can also start a siege directly.'},()=>{
      declare(c,id);c.log('You wait for the envoy to clear the gate and order the bridges watched.')
    })
  }
}
export function claims(c,add) {
  const f=c.f,h=world(c),i=f.i
  if(h.flag===you) {
    for(const id of sides)if(h.native===id||adj[i].some(j=>f.land[j].flag===id)||capital(f,id)<0)
      add('return'+id,'Cede to '+house(f,id),{group:'Transfer',hours:1,hint:'They take this acre. Gain three trust. Restore one reputation.',disabled:h.siege?'Under siege':f.home===i?'Move the seat first':''},()=>{
        h.flag=id;h.loyal=6;balance(f,id,3)
        f.infamy=Math.max(0,f.infamy-1)
        record(f,'The keys to '+h.name+' returned to '+house(f,id)+'.',i)
        c.log('The old stone is put back at the corner. One of the witnesses remembers sitting on it as a boy.')
      })
  }else if(!h.flag) {
    if(h.claim<=f.turn)spend(c,add,'common','Establish winter common','Borders',{voice:1},'Protect this plot from new national claims for four rolls.',()=>{
      h.claim=f.turn+4;loyal(h,1);record(f,'A four-roll common declared at '+h.name+'.',i)
      c.log('Three piles of loose branches. Any household that can show one of the old grazing marks may take a share.')
    })
  }else {
    const id=h.flag,q=f.courts[id],neighbour=adj[i].some(j=>f.land[j].flag===you)
    if(q.terms!=='war'&&!h.siege) {
      const weight=hands(f,'clerk')+hands(f,'singer')+Math.floor(speed(c,'lore','focus')/4)
      const evidence=Math.max(1,(h.saved?2:4)-weight-(f.charter==='charter'?2:0))
      spend(c,add,'annex','Hear a local vote','Borders',{orders:1,voice:2,clues:evidence},
        'Peaceful transfer. Costs three trust. Preserve population and walls.',()=>{
          sit(c,i);h.loyal=6;balance(f,id,-3);q.plan=null
          c.log('Voters file through one gate or the other. In the evening half a dozen men go over to the losing gate to carry a neighbour home.')
          c.xp('heart',2);c.mark('vote','Changed a border by public vote')
        },{disabled:!neighbour?'Borders must meet':capital(f,id)===i?'A national seat cannot vote itself out':q.faith<4?'Trust 4':''})
      if(q.terms!=='union'&&q.plan)spend(c,add,'fraud','Confuse the patrol orders','Intrigue',{clues:1,orders:1},'Cancel their next move. Lose two trust unless Guile + stealth reaches five.',()=>{
        q.plan=null
        if(speed(c,'guile','stealth')<5)balance(f,id,-2)
        c.log('You send the east clerk west, each with a signed receipt for a mule neither remembers borrowing.')
        c.xp('guile')
      })
    }
    tab(add,f,'audience','Envoy of '+house(f,id),'','Borders',{side:id})
  }
}
const petitions=[
  ['The gleaning','The harvest has brought strangers who have a right to gather the fallen ears. The owners of the new threshers say no ears fall any more.',
    ['Cut a strip by hand',{orders:1},'glean','Two grain each roll.','Once you see how many hands assemble at the end of the row it is very hard to argue that there was nobody to do the work.'],
    ['Compensate in land',{voice:1},'settle','Two new families await crofts.','They choose the strip nearest the water and put up a boundary of plaited rushes.']],
  ['Children of two shores','An oath administered on a boat has no force on the shore. A marriage made on land carries no right to a boat. A considerable number of children have been born neither here nor there.',
    ['Bind the courts',{clues:2},'ties','Earn one extra voice each roll.','Two seals are affixed to the paper. A grandmother has been waiting three years for it. She folds it away in a leather pocket on her belt.'],
    ['Recognise the boat',{cane:2},'boat','Flooded acres provide extra food.','The ferry master is assigned a little square of red ink on the map. It goes right across two established boundaries.']],
  ['The missing receipts','Someone has been taking the company pay on behalf of a regiment that was cut off on the ice thirty years ago. In the old quarter a whole street lives on it.',
    ['Employ the street',{grain:3},'street','Extra shot each roll.','There are forty people on the first gang. A few are still wearing what is left of the uniforms.'],
    ['Hold a public inquiry',{voice:1},'records','Gain three clues and restore reputation.','The old order is read aloud. For the first time in thirty years somebody is allowed to ask why those men were on the ice.']]
]
export function government(c,add) {
  const f=c.f
  if(!f.charter)for(const [k,[title,hint]] of Object.entries(flags))
    spend(c,add,'crown'+k,title,'Found a nation',{voice:2},hint+' Permanent.',()=>{
      f.charter=k;f.name=title
      c.log('They lift the old door from its hinges and lay it across two barrels. You sign your name beside the mark of a mason who died before the lake fell. By common agreement this is the first act of '+title+'.')
      record(f,title+' founded at '+name(f,f.home)+'.',f.home)
      c.mark(k,'Founded '+title);c.mark('nation','Founded a nation in Plover Basin')
    },{disabled:count(f)<3||realm(f)<5?'Need three holdings and five households':''})
  for(const [k,hint] of Object.entries({ordinary:'One silver per prosperous holding.',heavy:'Two extra silver, lose two trust from every connected holding.',holiday:'No tax receipts. Connected holdings gain trust.'}))
    if(f.tax!==k)add('tax'+k,'Tax · '+k,{hours:0,group:'Revenue',hint},()=>{f.tax=k;c.log('Two stamps on the circular. '+hint)})
  if(!f.charter)return
  if(f.crisis)for(const [title,bill,id,hint,text] of petitions[f.crisis-1].slice(2))
    spend(c,add,'act'+id.trim(),title,'Before the house',bill,hint,()=>{
      f.acts[id.trim()]=true;f.crisis=0
      if(id==='settle')f.refugees+=2
      if(id==='records'){plus(f.bag,'clues',3);f.infamy=Math.max(0,f.infamy-3)}
      c.log(text);record(f,title+'.')
    })
  const missingSeats=sides.map(k=>f.courts[k].seat).filter(i=>f.land[i].flag!==you)
  const connected=Object.keys(net(f)).length,tenures=f.people.filter(p=>p.sworn&&!p.gone).length
  for(const [key,title,why,line,item] of [
    ['concord','Join the four seals',sides.some(k=>f.courts[k].terms!=='union')?'Need four associates':'','This time the two men from Ward come in their old prison coats. With the other delegations they carry a model of the basin into the square. All the tiny border gates swing on the same wire.','frontSeal'],
    ['league','Unite the road towns',connected<12||tenures<6?'Acres on the supply road '+connected+'/12 · resident tenures '+tenures+'/6':'','Once a year the whole assembly walks the road from one end to the other. The older members ride in the bread carts. All petitions are heard outdoors.','frontWheel'],
    ['dominion','Hold the four seats',missingSeats.length?'Original seats still to occupy · '+missingSeats.map(code).join(', '):'','For the next ten years no letter arrives here without a ribbon on it. Inside each one is a petition to release a brother, restore a field or send back the piece of the gate with the family name on it.','frontRod']
  ])if(!f.ends.includes(key))add('finish'+key,title,{group:'Settlement of the basin',hours:3,hint:'A lasting achievement. You may play on.',disabled:why},()=>{
    f.ends.push(key);c.give(item);c.log(line+' Received '+c.item(item).name+'.');c.mark(key,title)
  })
}
export function diplomacyTick(c) {
  const f=c.f,notes=[]
  if(f.charter==='parish')plus(f.bag,'voice',2)
  if(f.charter==='charter')plus(f.bag,'silver',2)
  if(f.acts.street)plus(f.bag,'shot')
  if(f.acts.glean)plus(f.bag,'grain',2)
  if(f.acts.ties)plus(f.bag,'voice')
  const heard=petitions.filter(p=>p.slice(2).some(t=>f.acts[t[2]])).length
  if(f.charter&&!f.crisis&&heard<3&&f.turn%2===0) {
    f.crisis=heard+1;notes.push('Council · '+petitions[f.crisis-1][0]+'.')
  }
  for(const id of sides) {
    const q=f.courts[id]
    if(q.terms==='union'&&f.turn%4===0)plus(f.bag,'voice')
    if(q.stage!==2||q.terms==='war')continue
    if(id===1&&tide(f)>=2)plus(f.bag,'grain',2)
    if(id===2&&f.turn%3===0&&Object.values(f.arm).reduce((a,b)=>a+b,0)<12)plus(f.arm,'horse')
    if(id===3)plus(f.bag,'lime',2)
    if(id===4){c.heal(2);f.infamy=Math.max(0,f.infamy-1)}
  }
  return notes
}
