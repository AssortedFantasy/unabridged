import {works} from '../wright/local.mjs'
// Three orders become permanent on passage. engineer:stay / drive / loose
// concern Clover, engineer:remain / descend / both concern settlement,
// engineer:house / common / shore concern the land. The shadow vote and
// the other ox do not require any particular constitution.
export const count=f=>f.bridges.filter(Boolean).length+f.motors.filter(Boolean).length+f.ships.filter(Boolean).length+f.services.filter(Boolean).length+['food','fen','orchard','dust','melt'].filter(k=>f[k]).length+Number(f.trials?.length>=3)

// Delegates in order below. A positive margin votes aye. Public works
// supply one point each, capped at two, and the chair votes twice.
const clauses=[
 [
  ['stay','Offer Clover another winter',[2,0,-1,1,-1,-2],
   'Sink cool piles into the deep hair and run water under the ribs. Needs the ram or the marsh.',
   f=>f.motors[0]||f.fen,
   'The great flat stone under the city rises a yard. A mile of soil slides into the loop beneath it. Then the water you have put there finds the heat of the long summer and comes up in vapour. Clover turns his nose to the wind. He puts his head back down. The city lives on borrowed time, which is how it has always lived.'],
  ['drive','Renew the drovers’ yoke',[1,-1,2,0,1,-2],
   'Keep the bridle, follow the old grazing circuit. Needs a train in service or two engines.',
   f=>f.tickets||f.motors.filter(Boolean).length>=2,
   'Outside the yoke house the youngest drover steps into an old pair of leather breeches, pulls the knee straps tight and cups her hands around her mouth. Clover rises to that little sound, the ground falling away for half a day. A black road appears below, cut with the tracks of hooves.'],
  ['loose','Slip the yoke',[-2,1,-2,0,0,3],
   'Clover chooses the road. Needs the Unbuckling by road, the horizon glass, or two barge orders.',
   f=>f.bridges[3]||f.motors[4]||f.ships.filter(Boolean).length>=2,
   'The brass falls in sections like the skins of an onion. Beneath the buckle, a square of untouched hair, as black as the day he was born. Clover licks his shoulder. You are thrown flat. When you get up you can see straight down the empty road and out across the high red grass where he has chosen to go.']
 ],
 [
  ['remain','Gimbal the towns',[0,-1,1,2,1,-1],
   'Keep every town on the hide. Needs a bridge or an engine.',
   f=>f.bridges.some(Boolean)||f.motors.some(Boolean),
   'Beneath every house a pair of wheels turns. You see coffee rise to the rim of a cup and go back again. A young man who has spent his whole life holding the table level takes his hands off it and puts them in his pockets.'],
  ['descend','Build on solid ground',[2,1,-1,-2,-1,2],
   'Move town councils and schools to the plain. Needs a bridge or a barge.',
   f=>f.bridges.some(Boolean)||f.ships.some(Boolean),
   'They pack the assembly in sixty bales and leave the roof. On the plain the crowd gathering for the first session falls silent as the sound of their own walking dies away. The earth here has no pulse.'],
  ['both','Give every house a landing',[-1,2,-1,0,1,1],
   'Paired streets and walking viaducts. Needs two bridges or a train and a barge.',
   f=>f.bridges.filter(Boolean).length>=2||(f.tickets&&f.ships.some(Boolean)),
   'At the end of Spindle Lane you step through a kitchen and come out on Spindle Lane, with the same wet dog and a different sky. The dog has discovered the hinge between the worlds and has been running circles around the two kitchens since dawn.']
 ],
 [
  ['house','Recognise the bondholders',[3,-1,1,-1,-1,-1],
   'House Thole keeps title. Collect one dividend of 24 coin.',
   ()=>true,
   'The bankers carry the enormous patent back to the safe on their shoulders. The last to pass you is also the smallest. She says, quite distinctly, “Thank you for the house.” She and her sisters own one share.'],
  ['common','Divide rents between tenants',[-2,0,-1,2,2,0],
   'The leaseholders take title. Free supplies at the canteen.',
   ()=>true,
   'Ink runs out after the fourth thousand signatures. A deputation fetches dye from the river. From this day all deeds of title in the country will be written half in black and half in blue.'],
  ['shore','Keep the land in trust',[-1,1,0,-1,0,2],
   'A trust holds title for future residents. Opens a direct route to the grasslands.',
   ()=>true,
   'Without the right to sell, the wardens have little to do but take in strangers. It becomes possible to walk from one end of the country to the other without spending the night alone.']
 ]
]
const delegates=[
 ['Thole','the Mortgage House',f=>Number(!!f.fund)+Number(f.cheap.some(Boolean)),
  'Buy track bonds and earn a bridge medal.',
  'Lady Thole is sewing the lining back into a child’s coat. “My grandfather used to say the whole country was in his pocket. If you mended as many pockets as I do, you’d understand how frightening that is.”',
  '“This is my youngest son’s inheritance. The elder gets the ice fields. The youngest, if we foreclose, gets every roof from here to the hoof and the obligation to keep the rain off.”',
  'Lady Thole sets the needle down. “When we counted the roofs below the yoke there were two sets of numbers, one going each way. Our deed is for the wrong beast. I’ve been praying every night that it doesn’t matter.”'],
 ['Reed','the pilots',f=>f.ships.filter(Boolean).length,
  'Complete two different orders on the stair.',
  'Reed wears a coat with six brass buttons down the back. The last man to hold his office went overboard buttoned up to the neck, and the next crew insisted upon a way to get him out of it.',
  '“Do you know what we use for a plumb line? A pitcher of water. Leave it on deck and let the sun set in it. If you can see the bottom of the sun at noon, it’s time to get off.”',
  '“Yesterday a boat came in from the horn. Piled up under a sheet were forty men and women. No eyes, no mouths, no arms below the elbow. Wax people. The other team’s asking us to make their dead whole again.”'],
 ['Dove','the hereditary drivers',f=>f.motors.filter(Boolean).length,
  'Fit two different engines.',
  'Dove is thirteen years old. She cannot sit without help, owing to the stiff leather trousers of her office. “No, you can’t take my place. I’ve spent all year practising the shout.”',
  '“The song has six verses. First you say hallo, then you tell him where we’re going. The fifth is for when someone falls under his feet. I don’t want to know the sixth.”',
  '“Mum knew it. She said you only sing it when you’ve buried someone in a place that keeps moving. It’s so the other one can find him again.” She sings a little for you, about the taste of salt.'],
 ['Pol','the terraces',f=>+!!f.food+Number(!!(f.fen||f.orchard)),
  'Feed the towns, then restore the marsh or all the old crops.',
  'Pol has a row of small burn scars down her forearm. One for each husband, she tells you. On further acquaintance each turns out to have been a variety of hot pepper.',
  '“We’ve carried the soil up here in our aprons for eighteen generations. You tell me which part is ground and which part is us.”',
  '“Do you smell smoke? The next country is burning its fields all at once. Ripe or green. I think somebody’s cold.”'],
 ['Kitto','the free hands',f=>f.bridges.filter(Boolean).length+f.services.filter(Boolean).length,
  'Complete two bridges, two train contracts or one of each.',
  'Kitto has brought a little dog full of sawdust to keep the draught from coming in under the door. He lavishes a good deal of attention on getting its tail straight.',
  '“When I was at school, if you signed your drawing you got a beating. Bosses wouldn’t pay for a signed drawing. Said the signature made people look for the engineer when it fell down.”',
  '“I found the signature under the yoke. It’s my mother’s. That’s how I know there’s a weak pin somewhere in it. They couldn’t beat that trick out of her.”'],
 ['Etta','the knuckle parish',f=>+!!f.eye+Number(!!(f.testimony||f.motors[4])),
  'Learn to watch through the horn. Hear a witness or fit the Quiet.',
  'Behind three empty chairs sits a lean girl in the cast skin of a tick. There are little pearl buttons at the throat and a kind of window in the chest. She is making notes by the light that comes through it.',
  '“We live where the hoof turns under. When he walks we have to keep moving. There’s room to take a breath on the upstroke, if you remember.”',
  '“There were two of us under there. A little girl from the other hoof. We passed notes in the mud. She stopped writing last winter. I can’t read, but we had a way of counting.”']
]
export function councilInit(){return {proposals:[0,0,0],chair:0,committee:-1,reading:-1,heard:[0,0,0,0,0,0],talk:-1}}
const select=f=>clauses.map((list,i)=>list[f.proposals[i]])
function vote(f,plans=select(f)){
  const score=delegates.map((d,i)=>plans.reduce((n,p)=>n+p[2][i],Math.min(2,d[2](f))+Number(f.patron===i)))
  const ayes=score.filter(x=>x>0).length+Number(score[f.chair]>0)+Number(!!f.tube?.supper&&f.tube.charter==='roots')
  const blocked=plans.filter(p=>!p[4](f))
  return {score,ayes,blocked}
}
export function councilScene(c){
  const f=c.f
  if(f.act)return 'The orders on the wall bear the thumbprints of six people, one in black wax twice. '+select(f).map(p=>p[1]).join('. ')+'. '+(f.contact?'At the horn, the passage is open.':'A letter from the horn station lies unanswered. Someone has lit a fire on the other side of the sky.')
  if(f.talk>=0)return delegates[f.talk][0]+' speaks for '+delegates[f.talk][1]+'. '+delegates[f.talk][3]
  const v=vote(f)
  return 'First reading · '+count(f)+'/3 works needed. Four of seven votes carry. Positive margins vote aye. The chair votes twice.'+(f.tube?.supper&&f.tube.charter==='roots'?' The house at Thirty-eight adds a bonus aye.':'')+'\n\n'+
   select(f).map(p=>p[1]+(p[4](f)?'':' (needs works)')).join(' · ')+'. '+v.ayes+' ayes.\n'+
   delegates.map(([name,,trust],i)=>name+(i===f.chair?' ×2':'')+' '+(v.score[i]>0?'+':'')+v.score[i]+' (trust '+(Math.min(2,trust(f))+Number(f.patron===i))+')').join(' · ')+'.'
}
export function councilActions(c,add){
  const f=c.f,v=vote(f)
  function a(id,label,hint,run,group='Assembly',opts={}){add(id,label,{group,hours:0,hint,...opts},run)}
  if(f.talk>=0){
    const i=f.talk,d=delegates[i]
    a('hear','Listen to '+d[0],d[3],()=>{
      c.log(d[4+f.heard[i]])
      if(f.heard[i]<2)f.heard[i]++
      else{
        if(!f.testimony)c.log('On the way out you look up. At the tip of the near horn a second point of light winks into existence.')
        f.testimony=true
      }
    })
    if(!f.act&&f.patron!==i&&f.heard[i])a('patron','Pledge to speak for '+d[0],'One extra point for this delegate. Replaces your last pledge.',()=>{
      f.patron=i;c.log('“You may tell them what you heard here,” says '+d[0]+'.')
    },'Assembly',{disabled:c.rank('heart')>=3||c.trait('speech')>=2||works(c,'shelter')?'':'Heart 3, speech 2 or a field kitchen here.'})
    a('return','Return to the floor','',()=>{f.talk=-1;c.log('A glass of water is waiting at your elbow.')})
    return
  }
  if(f.reading>=0){
    const n=f.reading
    clauses[n].forEach((p,i)=>{
      const preview=vote(f,select(f).map((x,j)=>j===n?p:x))
      a('clause'+i,p[1]+' · '+preview.ayes+' ayes',p[3],()=>{
        f.proposals[n]=i;f.reading=-1;c.log(p[1]+'. '+p[3])
      })
    })
    return
  }
  if(f.committee>=0){
    const talk=f.committee===1
    delegates.forEach(([name,who,,help],i)=>{
      a('member'+i,(talk?'Approach ':'Seat ')+name+' · '+who,help,()=>{
        f.committee=-1
        if(!talk){f.chair=i;c.log(name+' takes the carved seat at the end of the bench.')}
        else {f.talk=i;c.log('You find '+name+' in the lobby.')}
      })
    })
    return
  }
  a('lobby','Speak to the delegates','Hear their stories and find out how to earn trust.',()=>{f.committee=1;c.log('The doors of the lobby are thrown open.')})
  if(f.act){
    a('orders','Read back the orders','',()=>c.log(select(f).map(p=>p[5]).join('\n\n')))
    if(f.proposals[2]===1)a('canteen','Ask for a union hamper','A loaf and a fish for the road.',()=>{c.give('bread');c.give('fish');c.log('The cook winks. “Just what I’d have packed for myself.”')},'Assembly',{hours:1})
    if(f.proposals[2]===2)a('rights','Walk the trust road to the Sorrel Sea','',()=>{c.move('steppe');c.log('The wardens give you a sprig of grass for the journey.')},'Assembly',{hours:1})
    if(!f.contact)a('envoy','Take the petition to the horn','Travel straight to the observatory.',()=>{
      c.move('oxHorn');c.log('On the folded paper is a map of a body you have never seen, and beside it the six black prints of a hand.')
    },'Assembly',{hours:1})
    return
  }
  ;['Clover','Settlement','Title'].forEach((name,i)=>a('read'+i,name+' · '+select(f)[i][1],select(f)[i][3],()=>{
    f.reading=i;c.log('The clerks take down the amendments to the order on '+name.toLowerCase()+'.')
  },'Draft orders'))
  a('chair','Choose a chair','Any delegate. The second vote follows the first.',()=>{f.committee=0;c.log('A pair of steps is set by the high seat.')})
  a('seal','Pass all three orders','Permanent. The works remain open for new commissions.',()=>{
    f.act=true
    const plans=select(f)
    c.log('Dove stands with her hands behind her back so that nobody will see them tremble. Pol reaches round and takes them. In the sudden quiet you can hear seventy thousand plates rattling on their shelves.')
    for(const [id,label,,,,story] of plans){c.mark(id,label);c.log(story)}
    if(f.proposals[2]===0)c.give('coin',24)
    c.give('oxSeal');c.xp('heart',3);c.mark('act','Settled a country on the back of an ox')
    c.log('Late that night as you sit in the dark with a cup of untouched tea, a messenger passes you a paper still wet with snow. A country has drawn alongside. It begs assistance at the horn.')
  },'Assembly',{hours:6,disabled:count(f)<3?'Commission three different works.':v.blocked.length?v.blocked[0][3]:v.ayes<4?'Need four ayes. Try other orders or build trust.':''})
}
