import {ice,house,ids,short,flow,other} from './river.mjs'
export const valleyState=()=>({
  cut:{},crop:{},passenger:'',stops:[],will:false,
  hired:false,knot:false,debt:false,bell:false,called:[],safe:[],report:false,
})
export const items={
  taigaCloud:{name:'Cloud wool',desc:'A warm white cloud from a mammoth’s first moult. Wear it loose or wet it into felt at the Birch Hospice.',slot:'back',tags:'wool fiber fur',traits:{warmth:2},value:7},
  taigaSki:{name:'Crane skis',desc:'The tips bend up like the bills of storks. Less time on foot on the mammoth road.',slot:'feet',tags:'wood tool',traits:{speed:2,wild:1},value:14},
  taigaCall:{name:'Horn of the long road',desc:'Call a ride between the Birch Hospice and the Navel of the Ice.',tags:'tool bark',slot:'offhand',traits:{heart:1,spirit:1}},
  taigaCoat:{name:'Ear coat',desc:'Two great flaps of felt fold up over the head in bad weather.',tags:'wool felt garment',slot:'body',traits:{warmth:4,rain:2,guard:1},value:18},
  taigaCone:{name:'Candle cone',desc:'Fat spruce seeds closed in resin. Plant with Marda’s spade.',tags:'seed nut resin',value:2},
  taigaQuince:{name:'Mammoth quince',desc:'The crushed fruit leaves the smell of an entire orchard on your sleeve. Restores three wind to a mammoth file.',tags:'fruit food seed',value:3},
  taigaRoe:{name:'Sunback roe',desc:'Each little amber ball is bigger than a cherry. Trade at the Net House.',tags:'food fish bait egg',value:5},
  taigaLens:{name:'Eye of the sunback',desc:'You can see the flow of air through an empty room. Take it to Drum Head to find the Walking Ice.',tags:'tool lens',slot:'tool',traits:{sight:2,focus:1}},
  taigaFin:{name:'Gloves of running silver',desc:'Webs as thin as the air between two fingers.',tags:'fish silver',slot:'hand',traits:{sail:2,speed:1,stealth:1}},
  taigaIvory:{name:'Ivory flea comb',desc:'With this you can get under the matted hair to the skin. Just the right width for a mammoth’s small ear.',slot:'tool',traits:{heart:2,sight:1},tags:'bone ivory tool',value:8},
  taigaWax:{name:'Coal honey',desc:'The last wild bees of the Burn feed on red fireweed. There is charcoal on the wax.',tags:'food honey wax',value:6},
}
export function signs(c,i){
  const f=c.f
  if(i===house){
    if(!f.herd.length&&!f.journeys)return 'Ul needs a pair of eyes for a blind cow. Lead her north through five rows of country, then call the others in.'
    if(c.done('taiga:redds')&&!f.bell)return 'Ul has laid a little bundle of bear bells by the door.'
    if(f.bell&&!f.report)return 'Bears · '+f.safe.length+'/3 villages safe. '+(f.called.length?'Bells at '+f.called.map(short).join(', ')+'.':'Set bells on living red gravel.')
  }
  if(i===ice&&f.journeys&&!f.lens)return 'Ul kneels under the blue cliff with one ear to the ice.'
  if(i===10)return {tied:'The blue net hangs across the low channel.',cut:'The square mesh has been cut. Nobody has picked up the pieces.',shared:'A clear road under the fish ropes. The pot on the stove is new.'}[f.net]
  if(i===13&&f.debt)return 'The bone mill belongs to the women of the Net House. The sacks go out by the other door now.'
  return ''
}
function bears(c,add,i){
  const f=c.f,group='The bear road'
  if(i===house&&c.done('taiga:redds')&&!f.bell)add('bells','Ask about the bundle of bells',{group,hint:'Lay a scent trail to keep the bears off the inhabited banks.'},()=>{
    f.bell=true
    c.log('“Bears where we haven’t had bears in my lifetime.” Ul turns up the bottom of her skirt. A line of green stitches goes halfway round it. “Fine for me. The children need to get up the path to school.”\n\nHang bells over the red gravel. Ul can call one bear from each of the Burn, Mill and Cradle Wood to a separate feeding place. A bell must lie within two rows and at least one column away from home. Test the paths here as often as you like.')
  })
  if(!f.bell||f.report)return
  if(f.redds.includes(i)){
    const on=f.called.includes(i)
    add('hang',on?'Take down the bear bell':'Hang a bear bell',{group,hint:'One bear can feed here. Test all the paths at the Hospice.'},()=>{
      if(on)f.called=other(f.called,i);else f.called.push(i)
      c.log(on?'You stop the bell with a twist of grass.':'The current pulls the tongue against the bell. The sound goes out into the forest so softly that you hardly hear it.')
    })
  }
  if(i!==house)return
  const source=[6,8,13],choices=source.map(p=>f.called.filter(j=>Math.abs(Math.floor(j/3)-Math.floor(p/3))<=2&&j%3!==p%3))
  // Work backwards through the three families. A matching, not a greedy
  // nearest choice, lets a player change one bad path without spoiling two.
  function best(k,open){
    if(k===3)return []
    let answer=best(k+1,open)
    for(const j of choices[k])if(open.includes(j)){
      const trial=[[source[k],j],...best(k+1,other(open,j))]
      if(trial.length>answer.length)answer=trial
    }
    return answer
  }
  const plan=best(0,f.called)
  add('ring','Ring up the bears',{group,hint:plan.length+'/3 possible. A different column within two rows of each village.'},()=>{
    f.safe=plan.map(pair=>pair[0])
    c.log(source.map((p,k)=>{
      const pair=plan.find(a=>a[0]===p)
      return short(p)+' → '+(pair?short(pair[1]):choices[k].length?'all feeding places taken':'no bell in reach')
    }).join('\n'))
    if(plan.length===3){
      f.report=true;c.give('taigaWax',3);c.xp('wild',4);c.mark('bears','Gave the school road back to the children')
      c.log('In the morning the children come down the road six abreast. They have brought a gift of honey. It is a week before Ul admits she is the one learning to read.')
    }
  })
}
function netHouse(c,add,i){
  const f=c.f,group='A blue thread'
  if(i===10){
    if(f.net==='tied'&&!f.will)add('woman','Ask about the seventh knot',{group},()=>{
      f.will=true
      c.log('“Every seventh fish went straight up for breeding. On my mother’s river.” Ire wears a ring of braided thread where a finger should be. “Here there’s only this one run a year. Send two whole runners ahead of the shoal. I’ll lift the net before the rest get here. Or persuade Verd to split the bone flour. Catch him at the mill when the water’s up.”')
    })
    if(f.net==='tied'&&f.will)add('cut','Cut the net in two',{group,hint:'Open the bottom channel immediately. The family loses its winter catch until you arrange flour or bring roe.'},()=>{
      f.net='cut';c.log('She takes up an armful of the fallen net. Nearly all of it is blue thread by now.')
    })
    if(c.has('taigaRoe'))add('roe',f.net!=='shared'?'Fill Ire’s winter pot':'Sell a jar of roe for 7 coin',{group,cost:{taigaRoe:1},hint:f.net!=='shared'?'Open the net and secure the winter food.':''},()=>{
      if(f.net!=='shared'){
        f.net='shared';c.log('Ire heats her knife in the fire and runs it round the rim. The little pot is enough to seed a whole cove. The ropes come up.')
      }else{c.give('coin',7);c.log('She lays the silver on a little folding table, her wet thumb on each head in turn.')}
    })
    if(f.net==='shared'&&!f.knot)add('comb','Sit by the mending barrel',{group,hint:'Learn how to work old ivory.'},()=>{
      f.knot=true;c.give('taigaIvory');c.xp('craft',3)
      c.log('A broken tusk makes six combs. You spend an hour on yours before you notice the children all working with their eyes shut. Ire laughs. “Try it. Only way to know if it pulls.”')
    })
  }
  if(i===13){
    const level=flow(f).water[i]
    if(f.will&&f.net!=='shared')add('rent','Ask Verd for a share of the flour',{group,disabled:level<2?'Turn water into the Mill. Depth 2 or more.':'',hint:'Give Ire a living. Verd needs a new axle, unless you took him across the valley.',cost:c.done('taiga:cart')||c.rank('heart')>=4?{}:{wood:1}},()=>{
      f.debt=true;f.net='shared';c.xp('heart',2)
      c.log('“If only someone would take the late shift.” Verd gives you a set of keys worn down to the thickness of nails. The same evening the Net House women march through carrying their own kettle. In the dark you hear the ropes coming up.')
    })
    if(level>=2)add('grind','Work a shift at the mill',{group,hours:4,hint:'Earn '+(f.debt?2:3)+' coin and a loaf.'},()=>{
      c.give('coin',f.debt?2:3);c.give('bread');c.log(f.debt?'The women send you home with a warm loaf. Your palms are white as bone.':'The stampers almost put you to sleep. Verd pays you out of a trouser pocket full of bone buttons.')
    })
  }
}
export function valleyActions(c,add,i){
  const f=c.f,group='Along the bank'
  if(i===house||i===ice){
    if(c.has('taigaCall'))add('horn','Call a ride to '+short(i===ice?house:ice),{group,hours:1,hint:'The herd stays on its trail.'},()=>{
      c.move(ids[i===ice?house:ice]);c.log('Through the gap in the trees a line of riders. By the time the note dies away you are up behind the last of them.')
    })
    if(c.has('taigaCloud'))add('felt','Felt an ear coat',{group,cost:{taigaCloud:1,...(c.state.bag.ranchFleece?{ranchFleece:1}:c.rank('craft')>=3?{}:{cloth:1})},hours:3,hint:'Warmth 4, rain 2 and guard 1. Wear on the body.'},()=>{
      c.give('taigaCoat');c.xp('craft',2);c.log('Roll the wet fleece back and forth in a skin. When you open it again you hold a whole animal’s worth of warmth between your hands.')
    })
    if(i===house&&!f.hired)add('stores','Help Ul open the spring store',{group,hours:2,hint:'Take two wood for log roads and a loaf for the herd.'},()=>{
      f.hired=true;c.give('wood',2);c.give('bread');c.log('There is an axe stuck in the door. There is an identical axe in the inner door. It takes half the morning to split the ice between them.')
    })
  }
  if(i===12||f.land[i]==='wood'){
    if(f.cut[i]!==f.journeys)add('cone','Pick a candle cone',{group,hint:'One per stand per crossing.'},()=>{
      f.cut[i]=f.journeys;c.give('taigaCone');c.log('You take a cone from the squirrel’s high store. Sun on the scales, pitch on your thumbs.')
    })
  }
  if(f.land[i]==='grove'&&f.crop[i]!==f.journeys)add('fruit','Shake down the quinces',{group,hint:'Two fruit per crossing. Each restores three wind to all the herd.'},()=>{
    f.crop[i]=f.journeys;c.give('taigaQuince',2);c.log('Each fruit bears the imprint of two blunt teeth. Something in the seed remembers being eaten.')
  })
  if(c.done('taiga:ash')&&['ash','grass','glade'].includes(f.land[i]))add('plant','Plant a stand of spruce',{group,cost:{taigaCone:1},hint:'Put timber here for cover or forage.'},()=>{
    f.land[i]='wood';c.log('When you pull the spade up, the ground comes with it. You have to shake the first sapling off.')
  })
  if(c.done('taiga:echo')&&[0,2,4,7].includes(i)){
    const j={0:7,7:0,2:4,4:2}[i]
    add('crypt','Cross under the hills to '+short(j),{group,hours:0},()=>{c.move(ids[j]);c.log('The faithful make room in the passage. You leave a wet black print on the flagstones.')})
  }
  netHouse(c,add,i);bears(c,add,i)
}

