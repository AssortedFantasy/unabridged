// The ten posts move with the world seed. A solved post keeps its practical
// use even when the political boundary runs over it.
import { ix,code,name,sides,you,world,wet,spend,tab,list,record,move,balance,speed,plus,give } from './basin.mjs'

export const wonders={
  bells:['The fishermen’s bells','A row of five brass skulls like the backs of human teeth. Each clapper shares a wire with its immediate neighbours. The mouths of all five are turned to the water.'],
  mouth:['Horse in the bank','The jaws are set sideways in the hillside. There is no room for the back of the skull. Inside the mouth a tongue of blue stone lies perfectly still under running water.'],
  fur:['The dry seal','A small grey seal lies under an overturned barrow. He licks your salt hand with a tongue like a rasp. When you move toward the water he bares his teeth.'],
  vault:['The winter cupboard','Three shelves have been cut in the black peat wall. Something white is pressed between them, the thickness of a long summer.'],
  white:['The white parliament','A gang of human bones have propped themselves up in a circle. The big thighbones carry a vote. The small bones go from one to the next carrying cups of tea.'],
  port:['Halfpenny Port','An entire pier is folded away inside an iron money box. The ticket man leans out of a split in the side and beckons. His cuffs are salt-stiff.'],
  skin:['The pelt','A complete map of the Mere hangs by the hind legs from a pair of posts. On the other side of it you can hear a small animal breathing.'],
  boat:['The threshing boat','The old boat is high and dry. In its hold a heavy wooden roller rocks slowly from side to side, crushing the grain sewn into the floor.'],
  oven:['Warm wall','The back of a public bread oven. A hot blue light shines out between the bricks. Someone has been baking here for a very long time.'],
  noon:['Six minutes to noon','A six-sided tower with three narrow shadows. One sweeps the ground to the east; the second stands on edge like a fin. You are standing inside the third.']
}
const truth={
  bells:'When the great lake fell the fishers rang warning of a country coming up underneath. The five bells imitated the five calls of the drowned oxen.',
  mouth:'The hills are the turned-out sides of an immense trough. To draw water the builders pushed the tongues down with long pale hands.',
  fur:'The seal remembers a beach so crowded that the pups were passed inland from flipper to flipper.',
  vault:'In the lease book the entire basin is listed as a single holding. The rent is one mouthful of warm water in the first frost.',
  white:'By a vote of eleven to eight the dead consider themselves tenants of the upland in summer and of the lake in winter.',
  port:'The tickets show that people could buy passage the short way round the lake or the long way round, through the spout and along the river of the sky.',
  skin:'You are looking at the belly of a beast that moults once in seven hundred years. Each time the colour of the country changes.',
  boat:'There used to be a deep-water harvest. They scattered the grain on the high lake. It rooted as the ground came up under it.',
  oven:'There is a little sun in the hearth. With a touch of the poker you can set the height of the lake for the whole country.',
  noon:'There were six minutes between the first crack and the opening of the ice. The whole story of your arrival fits into the same six minutes on the tower.'
}
const grants={
  bells:'Signals show every black post on the map.',
  mouth:'Turn the jaw to fill a granary once each roll.',
  fur:'Extra food in flooded settlements.',
  vault:'Read evidence here for free each roll.',
  white:'The bone judges can forgive infamy.',
  port:'Sail to any known landing from here.',
  skin:'The map shows every acre.',
  boat:'The hold grows three grain every roll.',
  oven:'Set the next and all subsequent floods from here.',
  noon:'Return to any of the three gates through a shadow.'
}
const state=c=>c.f.secrets
const wkey=c=>world(c).wonder
const names=['hind foot','neck','back','ear','belly']
const crown=(f)=>f.secrets.tone.map(n=>n?'ring':'mute').join(' / ')
const pegs=['left','middle','right']
const shape=(f)=>f.secrets.cargo.map((n,i)=>pegs[i]+' ['+n.join(' ')+']').join(' · ')
export function legend(f) {
  const h=f.land[f.i],k=h.wonder,a=f.secrets
  const [title,text]=wonders[k]
  let detail=''
  if(f.boons[k])detail=truth[k]+' '+grants[k]
  else switch(k) {
    case 'bells':detail=crown(f)+'. Pulling one toggles that bell and its immediate neighbours. Silence them all.';break
    case 'mouth':detail='A worn inscription · “In the year of ice I stopped drinking after my third mouthful. By the year of grass I had forgotten how to speak.” Mouthfuls '+a.water+'/3.';break
    case 'fur':detail=a.trail?'Lead the seal inland to dry scree or chalk. Use Inspect acre to let him go.':'He tries to climb a dry bank and slips back. He needs food and a sling.';break
    case 'vault':detail='Put the three layers in order, oldest first. Read the basin history on the survey map. Correct layers · '+a.layer+'/3.';break
    case 'white':detail='Eleven hands held out. Each finger bends for a favour done to a particular court. Two courts speaking for you will carry the motion.';break
    case 'port':detail='The short ticket has the outline of a loading stage on it. The other carries an almost illegible number in a dark oval.';break
    case 'skin':detail='A line runs from '+names[a.start]+' to '+names[(a.start+2)%5]+', passing over the next limb each time. Only three stitches are missing. Sewn · '+a.thread+'/3.';break
    case 'boat':detail=shape(f)+'. Transfer the three stones to the right. Move only a top stone (last in its list) onto a larger stone or an empty cradle.';break
    case 'oven':detail='Red draft '+a.heat+'/8 · damper '+a.valve+' · bellows '+(a.bellows?'open':'closed')+'. Leave both closed at exactly five. Opening the damper adds three. Opening the bellows doubles the current draft. Each closure loses one.';break
    case 'noon':detail='The shadow of a mason points '+['east','west','up'][a.shadow]+'. On the floor the mason has drawn the sign for the '+['morning','evening','high sun'][a.shadow]+'. Be here at the hour indicated or make a light that deceives the masonry.';break
  }
  return title+'. '+text+'\n\n'+detail
}
export const puzzles=()=>({tone:[1,0,1,1,0],water:0,layer:0,start:0,thread:0,cargo:[[3,2,1],[],[]],heat:0,valve:'closed',shadow:0,trail:false})
function finish(c,k,text) {
  const f=c.f,h=world(c)
  f.boons[k]=true
  if(!f.solved.includes(k))f.solved.push(k)
  if(k==='bells')for(const v of f.land)if(v.wonder)v.known=true
  if(k==='skin')for(const v of f.land)v.known=true
  c.log(text+' '+truth[k]+' '+grants[k]);give(f,{clues:2})
  c.mark(k,wonders[k][0]);c.xp('lore',2)
  const tile=f.land.findIndex(v=>v.wonder===k)
  record(f,'At '+name(f,tile)+' · '+truth[k],tile)
  if(f.solved.length===6)c.log('Six witnesses. Listen at the lake centre, E5, through Inspect acre.')
  if(f.solved.length===10){c.mark('witnesses','Heard all ten accounts of the old lake');c.give('frontSpur')}
}
function hole(c,add) {
  const f=c.f,k=wkey(c),a=state(c),h=world(c)
  if(f.boons[k]) {
    if(['vault','mouth'].includes(k)) {
      const mouth=k==='mouth'
      add('draw',mouth?'Turn the tongue':'Read the old lease',{group:'Post',hours:1,disabled:h.lastStory===f.turn?'Once a roll':''},()=>{
        h.lastStory=f.turn;give(f,mouth?{grain:4}:{clues:3})
        c.log(mouth?'Fish tumble out in an avalanche of white foam. Four grain in provisions.':'Each time you unfold the vellum there is a different route to the well. Three clues.')
      })
    }
    if(k==='oven')for(const n of [-1,0,1])if(f.sluice!==n)
      add('sun'+(n+1),['Lower water by one','Restore the old levels','Raise water by one'][n+1],
        {group:'Oven',hint:'Permanent until changed. Future high waters are '+(2+n)+'.'},()=>{
          f.sluice=n;c.log('Outside on the bank a little wave draws itself up to the exact height of the fire.')
        })
    if(k==='white'&&f.infamy)spend(c,add,'pardon','Hear a charge','Court of bone',{voice:1},'Erase two infamy.',()=>{
      f.infamy=Math.max(0,f.infamy-2);c.log('The chair rules that the eyes of the living cannot be admissible evidence when all the members of the panel have long since lost their own.')
    })
    if(k==='noon')for(const key of ['E1','I5','A5'])add('return'+key,'Walk to '+name(f,ix(key)),{group:'Shadows',hours:0},()=>{
      c.log('The land rolls away from under your feet. Only the last inch of the shadow is cold.');move(c,ix(key))
    })
    if(k==='port')for(const [j,v] of f.land.entries())if(j!==f.i&&v.known&&(v.site==='boat'||wet(f,j)))
      add('ferry'+code(j),'Sail to '+name(f,j),{group:'Sail · row '+code(j)[1]},()=>{
        c.log('The money box shuts. It is quite dark for the whole of the crossing.');move(c,j)
      })
    return
  }
  switch(k) {
    case 'bells':
      for(const n of [0,1,2,3,4])add('pull'+n,'Pull '+(n+1),{hours:0,group:'Wire'},()=>{
        for(let j=Math.max(0,n-1);j<=Math.min(4,n+1);j++)a.tone[j]=1-a.tone[j]
        if(!a.tone.some(Boolean))finish(c,k,'The silence rings once, on its own.')
        else c.log(crown(f)+'. A man two miles off shuts his window.')
      })
      break
    case 'mouth':
      add('water','Fill the stone mouth',{group:'Tongue',hint:'The spring runs freely.'},()=>{
        a.water=(a.water+1)%4;c.log(a.water?'A draught of icy water goes down.':'It coughs the whole lot up in your face.')
      })
      add('wedge','Prop open the jaw',{group:'Tongue',disabled:a.water!==3?'Listen to the inscription':'',hours:2},()=>{
        finish(c,k,'The tongue turns over and you see the old road running in miniature along its underside.')
      })
      break
    case 'fur':
      if(!a.trail)spend(c,add,'carry','Make a sling','Seal',{cane:1,grain:1},'Carry him to dry scree or chalk.',()=>{
        a.trail=true;c.log('His whiskers tremble as you lift him. The rest of him sags into the sling with astonishing relief.')
      })
      break
    case 'vault':
      for(const [n,title] of f.eras.map((a,i)=>[i,a[0]]).sort((a,b)=>a[1].localeCompare(b[1])))
        add('layer'+n,title,{group:'Layers',hours:0},()=>{
          if(n!==a.layer){a.layer=0;c.log('The whole column slips half a yard down the face. Start again.') }
          else if(++a.layer===3)finish(c,k,'A long white roll comes out of the peat with the suck of a pulled tooth.')
          else c.log('A layer of peat peels off in your hand. '+f.eras[n][1])
        })
      break
    case 'white': {
      const speakers=sides.filter(id=>f.courts[id].faith>=3).length
      add('plead','Ask two courts to speak',{group:'Parliament',hint:'Trust 3 with each.',disabled:speakers===0?'Two voices needed':speakers===1?'One more voice needed':''},()=>{
        finish(c,k,'There is the most protracted counting of fingers imaginable.')
      })
      spend(c,add,'writ','Produce a lost writ','Parliament',{clues:3},'Challenge the quorum with a record of the great flood.',()=>{
        finish(c,k,'A small bone produces the second half of the same writ from the hollow in an ankle. The signatures match.')
      })
      break
    }
    case 'port':
      add('landing','Present the short ticket',{group:'Pier',hint:'A Landing anywhere on your land saves the voyage.',disabled:f.land.some(v=>v.site==='boat'&&v.flag===you)?'':'Build a Landing in Works'},()=>{
        finish(c,k,'The box snaps shut on a little puff of spray.')
      })
      add('longway','Take the long way round',{group:'Pier',hours:6,hint:'Lose up to five health. Sail and Wild reduce the cost.'},()=>{
        c.hurt(Math.max(0,5-speed(c,'wild','sail')))
        finish(c,k,'You remember very little of the voyage except that the stars were always underneath you.')
      })
      break
    case 'skin':
      for(const [n,limb] of names.entries())add('needle'+n,'Stitch the '+limb,{hours:0,group:'In order · repeat from foot'},()=>{
        if(n!==(a.start+a.thread)%5){a.thread=0;c.log('The creature flinches and the last three loops spring open.')}
        else if(++a.thread===3)finish(c,k,'A thin line of fur grows over the repair.')
        else c.log('The thread slips neatly through a pair of old holes.')
      })
      break
    case 'boat':
      for(let j=0;j<3;j++)for(let i=0;i<3;i++)if(i!==j&&a.cargo[j].length&&a.cargo[j].at(-1)<(a.cargo[i].at(-1)||4))
        add('lift'+j+i,pegs[j]+' → '+pegs[i]+' · '+a.cargo[j].at(-1),{hours:0,group:'Counterweights'},()=>{
          a.cargo[i].push(a.cargo[j].pop())
          if(a.cargo[2].length===3)finish(c,k,'The hull floats half an inch off the ground and a trickle of grain comes out of the scupper.')
          else c.log('A wooden thump. '+shape(f)+'.')
        })
      add('reset','Reset the roller',{hours:0,group:'Counterweights'},()=>{a.cargo=[[3,2,1],[],[]];c.log('Three stones settle on the left.')})
      break
    case 'oven': {
      const damper=a.valve==='open'
      for(const [id,label,opened,next] of [['valve','damper',damper,a.heat+3],['bellows','bellows',a.bellows,a.heat*2]]){
        const n=opened?a.heat-1:next
        add(id,(opened?'Close ':'Open ')+label+' · draft '+n,{hours:0,group:'Hearth',
          disabled:n>8?'Over eight would split the wall.':!opened&&!n?'Light the fire with the damper first.':''},()=>{
          a.heat=n
          if(id==='valve')a.valve=damper?'closed':'open'
          else a.bellows=!opened
          if(n===5&&a.valve==='closed'&&!a.bellows)finish(c,k,'The light falls away from the stones, leaving them perfectly ordinary. Each brick is stamped with the print of a thumb.')
          else c.log('Draft '+n+'. The back of the oven ticks.')
        })
      }
      if(a.heat)add('rake','Rake the hearth cold',{hours:0,group:'Hearth',hint:'Close both vents and start at zero.'},()=>{
        a.heat=0;a.valve='closed';a.bellows=false;c.log('A ribbon of blue ash curls off the teeth of the rake.')
      })
      break
    }
    case 'noon': {
      const hour=[6,18,12][a.shadow]
      add('stand','Stand in the third shadow',{scheduled:true,hours:(hour-c.time+24)%24,group:'Tower',hint:'Remain until '+hour+':00.'},()=>{
        finish(c,k,'In the short hour of the shadow your hands are larger than the basin and you can see your own hat on the road below.')
      })
      if(c.has('oil'))add('torch','Hold a lamp against the wall',{group:'Tower',cost:{oil:1}},()=>{
        finish(c,k,'The shadow of the mason follows the flame.')
      })
    }
  }
}
export function mysteries(c,add) {
  const f=c.f,h=world(c),i=f.i
  if(f.page==='post'){hole(c,add);return}
  if(h.wonder)tab(add,f,'post',wonders[h.wonder][0],f.boons[h.wonder]?grants[h.wonder]:'Investigate the black and white post.','Landmarks')
  if(f.secrets.trail&&!f.boons.fur&&['scree','chalk'].includes(h.kind)&&!wet(f,i))
    add('free','Release the grey seal',{group:'Landmarks'},()=>{
      f.secrets.trail=false
      finish(c,'fur','The seal dives into the scree, comes up under a boulder and rolls over on his back.')
    })
  if(i===ix('E5')&&f.solved.length>=6&&!f.lastWord) {
    for(const [id,label,hint,line] of [
      ['returnmere','Promise the lake its turn','One more high water level. Keep flooded settlements fed.','A thin sheet of water passes noiselessly over your boots. Under the surface for a moment is a whole new crowd, carrying their children on their shoulders.'],
      ['reside','Read out the new leases','Restore two trust everywhere. Gain five voice.','The answer comes low and distant, like an ox on the other side of a field. The people on the new land may stay. The rent is the same as before.'],
      ['carrymere','Take the lake to the sea','Take a portable spring. Permanently dry one step until the oven is used.','You take a full mouthful before the first frost. For the rest of your life, whenever you speak by the sea a little current will start up in the shallows.']
    ])add(id,label,{group:'The rent',hours:3,hint:hint+' Choose once.'},()=>{
      f.lastWord=id
      if(id==='returnmere'){f.sluice=1}
      if(id==='reside'){for(const k of sides)balance(f,k,2);plus(f.bag,'voice',5)}
      if(id==='carrymere'){f.sluice=-1;c.give('frontCup')}
      c.log(line);c.mark('rent','Paid the old rent of Plover Basin');c.xp('lore',3)
    })
  }
  add('walk','Read the old stones',{group:'History',hours:0,hint:'The history of '+h.name+'.'},()=>c.log(h.past.join('\n\n')))
  if(f.solved.length)add('statements','Read the witnesses',{group:'History',hours:0},()=>c.log(f.solved.map(k=>truth[k]).join('\n\n')))
  if(!h.known)return
  const unknown=f.land.map((h,i)=>i).filter(i=>f.land[i].wonder&&!f.land[i].known)
  if(unknown.length)spend(c,add,'chart','Identify a black post','Landmarks',{clues:1},'Reveal a landmark on the survey.',()=>{
    const j=c.pick(unknown),v=f.land[j];v.known=true
    c.log(wonders[v.wonder][0]+' at '+name(f,j)+'.')
  })
}
