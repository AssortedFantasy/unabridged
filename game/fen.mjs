// Exports fenWax, fenPearl, fenBoat. Roads via fenLock, fenRafts, fenWell,
// fenMouth. Milestones fen:run, fen:tower, fen:afloat, fen:compact, fen:choir.
// Tithes: fen:lamps, fen:voices or fen:steps (protected Low Street and skiff to quay).
// Fourth Slip: fen:post (first delivery), :keel (reversible keel),
// :reply, :airmail (grow a main on Basket Row), :moorings and :vigil.
// Slip labor accrues only after opting into that household's work.
import postReplays from './fen/postReplays.mjs'
import {slipScene,slipActions,slipLead} from './fen/slip.mjs'
import {houseWork} from './fen/residents.mjs'
import {banks,notice,dryScene,dividend,settleWater,allGardens,canProtect,charges} from './fen/streets.mjs'
const names = ['Well','Wick','Mouth']
const strokes = [
  ['spring','Admit the spring',-1,0],
  ['east','Well → Wick',0,1], ['west','Wick → Well',1,0],
  ['out','Wick → Mouth',1,2], ['in','Mouth → Wick',2,1],
  ['sea','Mouth → sea',2,3], ['tide','Let the sea in',3,2],
]
const path = ['in','west','east','out','sea']
const guide = [
  'Start with both fresh and salt at Mouth. Send water from Mouth to Wick.',
  'Carry the mothers from Wick to Well. They need at least two measures there, all fresh, after the stroke.',
  'Eggs open. Send the fry from Well to Wick.',
  'Send the fry from Wick to Mouth.',
  'Give the fry to the sea.'
]
const water = f => names.map((n,i)=>n+' '+(f.depth[i]-f.brine[i])+' fresh + '+f.brine[i]+' salt').join(' · ')
const garden = f => f.depth[1]>=2 && f.depth[1]<=3 && f.brine[1]<=1
const safe = f => f.depth[f.town]>=2 && f.depth[f.town]<=3
const signature = f => [...f.depth, ...f.brine].join('')
const ferry = f => f.town===1 ? [0,2] : [1]
function layer(f,a) {
  return a===3 || (a>=0 && f.brine[a]>0 && (f.bottom || f.depth[a]===f.brine[a]))
}
function blocked(f,a,b) {
  if(a>=0 && a<3 && !f.depth[a]) return names[a]+' is dry.'
  if(b<3 && f.depth[b]===4) return names[b]+' is full.'
}
function pump(f,a,b,salty) {
  if(a>=0 && a<3) { f.depth[a]--; if(salty) f.brine[a]-- }
  if(b<3) { f.depth[b]++; if(salty) f.brine[b]++ }
}
const mixed=f=>f.brine[2]>0 && f.brine[2]<f.depth[2]
const hatch=f=>!f.brine[0] && f.depth[0]>=2
function forecast(f,id,a,b) {
  if(blocked(f,a,b)) return ''
  const next={...f,depth:[...f.depth],brine:[...f.brine]}, salty=layer(f,a)
  pump(next,a,b,salty)
  const hints=[salty?'Salt':'Fresh']
  if(id===path[f.stage] && (f.stage || mixed(f)))
    hints.push(f.stage===1&&!hatch(next)?'Eggs won’t hatch':'Eel route')
  if(!safe(next)&&f.lines) hints.push(f.spare?'Uses spare rope':'Breaks a mooring')
  if(!garden(next)&&f.crop) hints.push('Loses a wax row')
  if(f.score?.clean && canProtect(f) && !allGardens(next)) hints.push('Spoils public stair')
  return hints.concat(charges(next)).join(' · ')
}
function run(c,id,a,b) {
  const f=c.f, salty=layer(f,a)
  const start = mixed(f)
  const log = [salty?'A measure of heavy green brine.':'A measure of fresh water, peaty as tea.']
  pump(f,a,b,salty)
  if(f.score) {
    f.score.notes.push(id+(salty?'*':''))
    if(!safe(f) || !garden(f)) f.score.fault=true
    if(!allGardens(f)) f.score.clean=false
  }

  // The eels follow the pressure wave even if the pump draws from below.
  if(f.stage && path[f.stage]!==id) {
    log.push('The pressure trail breaks. The school scatters into the cane. Begin again at Mouth.')
    f.stage=0
  }
  if(id===path[f.stage] && (f.stage || start)) {
    if(f.stage===1 && !hatch(f)) {
      log.push('The mothers turn back. Eggs need two measures of fresh water in Well and absolutely no salt.')
      f.stage=0
    } else {
      log.push([
        'A mile of silver thread unspools into Wick. The old eels have each swallowed a little moon.',
        'They curl about the ironwork at Well. A single knock, like a spoon on a boiled egg, and a hundred moons open.',
        'The little ones ride the backwash into Wick. They have tiny human teeth for scraping the wax.',
        'In Mouth the school spreads like a skirt. A hundred little heads turn towards the one sound that carries through the banks.',
        'The last gates open. The sea has been calling each one by its name.'
      ][f.stage])
      if(++f.stage===5) {
        f.stage=0
        f.runs++
        if(f.watch)f.spare=true
        if(f.score) f.score.ran=true
        f.shells=Math.min(f.shells+1,3)
        c.xp('wild',3)
        c.mark('run','Led the moon eels home')
        log.push('The empty moons catch in the oyster racks at Mouth. Go there to open one.')
      }
    }
  } else if(id==='in') log.push('No silver. Start the run with a mixture of fresh and salt in Mouth.')

  if(garden(f)) {
    if(f.crop<6 && ++f.crop===6) log.push('Candle rushes bow under the weight of their wax. Cut them at the rafts.')
  } else if(f.crop) {
    f.crop--
    log.push('A row of candles goes out. The root beds in Wick need depth 2–3 and at most one salt.')
  }
  if(!safe(f)) {
    if(f.spare&&f.lines) {
      f.spare=false
      log.push('A second rope whips across from the washing stage. The crew saves the mooring, though the strain still spoils a charter stroke.')
    } else if(f.lines) {
      f.lines--
      log.push('At '+names[f.town]+', a mooring parts. '+(f.lines?'One rope still holds.':'The families have taken shelter on the banks. Mend the lines at the rafts.'))
    }
  }
  settleWater(c,log)
  if(f.slip&&++f.slip.cycles===6){f.slip.cycles=0;houseWork(f)}
  c.xp('craft')
  c.log(log.join(' '))
}

const start=['go:green','go:woods','go:fen','go:fenLock']
const play=(...ids)=>ids.map(id=>'fen:'+id)
const cycle=play(...path,'spring','east','out')
const dry=play('east','out','sea','east','out','sea')
function valid(f) {
  const s=f.score
  if(s.fault) return 'A stroke harmed the beds or strained a mooring. Start a new strip.'
  if(!s.ran) return 'Complete an eel run entirely on this strip.'
  if(!s.notes.includes('spring')) return 'Admit the spring at least once.'
  if(f.stage) return 'Finish the migration first.'
  if(s.base!==signature(f)) return 'Restore the starting water, salt included.'
}
// The washing stage supplies dressed reed for other textile trades.
// A permanent night watch (fen:watch) intercepts one broken line per run.
function washing(c,add) {
  const f=c.f
  if(c.at==='fenRafts') {
    if(!f.wash) {
      add('bank','Help the flood laundresses',{group:'The washing stage',hours:2,hint:'Meet Enid on the floating drying ground.'},()=>{
        f.wash=true
        c.give('fenTow',2)
        c.xp('heart')
        c.log('Enid pulls a length of wet twill across a pole. Three thin brown lines cross the face of the cloth. “That’s three houses since the trees went under. Not ours. Our customers.” The last of the drying platforms broke up this morning. She offers you two bundles of reed tow to help her get a new stage moored.')
      })
      return
    }
    if(!f.stageBuilt) {
      const alt=c.tagged('cord').find(k=>!c.item(k).slot)
      const cost=c.rank('craft')+c.trait('focus')>=4?{wood:1}:c.has('fenTow',2)?{wood:1,fenTow:2}:{wood:1,[alt||'rope']:1}
      add('stage','Anchor the drying stage',{group:'The washing stage',hours:2,cost,hint:'Craft and focus 4 save a rope or cord.'},()=>{
        f.stageBuilt=true
        c.xp('craft',2)
        c.log('The first stakes lean over under the weight of the washing. You cut a second set at an angle. When the tide tugs at the stage the two sets bite into one another. Enid hangs the heavy things first.')
      })
      return
    }
    if(!f.cover) {
      const choices=[...new Set([...c.tagged('curtain'),...c.tagged('canvas'),...c.tagged('waterproof')])].filter(k=>!c.item(k).slot)
      const cover=(k,shortcut)=>add('cover'+k,'Rig a roof of '+c.item(k).name.toLowerCase(),{group:'The washing stage',hours:2,cost:{[k]:1,...(shortcut?{}:{oil:1})},hint:'Provide cover for the night crew. A curtain or canvas saves the oil.'},()=>{
        f.cover=true
        c.xp('craft')
        c.log('Rain hisses on the roof. At the far end of the stage two women are sharing a dinner out of a blue pot. The boatmen want someone on watch here at night to look after their moorings. Enid will do it if the families agree to pay a second crew.')
      })
      cover('cloth',false)
      for(const k of choices.filter(k=>k!=='cloth').slice(0,4))cover(k,true)
    } else if(!f.watch) {
      const close=c.done('cloth:ibb')||c.done('silk:free')||c.rank('heart')+c.trait('speech')>=5
      add('watch','Settle the night wages',{group:'The washing stage',cost:close?{}:{coin:5},hours:2,hint:'Heart and speech 5, Ibb’s fitting or a free ninth ward covers the five-coin bond.'},()=>{
        f.watch=true;f.spare=true
        c.mark('watch','Kept a night crew on the drying stage')
        c.xp('heart',3)
        c.log('Hobb reads out the pay scale twice. One copy goes to the crew and another under the lid of the blue pot. The night crew can save one parting line. Each completed eel run brings new rope. If the charter is sealed they make extra tow instead.')
      })
    }
    const safeWork=c.trait('rain')>=2||f.cover
    add('comb','Strip the long reeds',{group:'The washing stage',hours:safeWork?1:3,hint:'Two reed tow. Rain protection 2 or a roof saves two hours.'},()=>{
      c.give('fenTow',2);c.xp('wild')
      c.log('You split the foot of the stem and pull the outer skin down in long white strips. The water stings every little cut on your hands.')
    })
    if(c.has('fenTow',2))add('line','Lay up a reed rope',{group:'The washing stage',hours:2,cost:{fenTow:2}},()=>{
      c.give('rope');c.xp('craft')
      c.log('Enid walks backwards down the stage with the ends of the fibres tucked into her belt. The twist runs after her.')
    })
  }
  if(c.at==='fenMouth'&&f.wash&&!f.book) {
    add('marks','Identify the three flood lines',{group:'The washing stage',hint:'Compare stains with Netty’s tide marks. Lore and sight 4 save two hours.',hours:c.rank('lore')+c.trait('sight')>=4?1:3},()=>{
      f.book=true
      c.give('fenGauge')
      c.xp('lore',2)
      c.log('The smallest stain is the oldest. Netty takes you along the bank to the stump where the first customer used to live. The wood still bears the mark of a hinge. She gives you the short plumb line she uses for finding old doorsteps.')
    })
  }
}
export default {
  id:'fen', title:'The Parliament of Wicks',
  needs:['path'],
  guide:{at:'fen',text:'Guide the moon eels through a floating parliament or grow a travelling post office on Low Street.'},
  places:{
    fenSlip:{name:'Fourth Slip',links:['fenLane'],desc:'Six green poles are pushing up through the boards. At the top of each, still folded, there is a tiny roof. The woman watering them has a post horn sewn to the front of her coat.'},
    fenLane:{name:'Low Street',links:['fenLock','fenRafts'],desc:c=>c.done('aqueduct:home')?'The fourth house is back. Under its yellow windows two fresh ruts mark the bank all the way down to the water.':'There were four houses on this bank. The marks where the fourth was dragged down to the water are deep enough to catch the heel of your boot.'},
    fenLock:{name:'The Seven Handles',links:['fen'],desc:'Seven ash handles stick out of the pump house like the legs of a widow spider. Beyond the windows, embankments divide the fen into three great pans. A hoop of carved bone hangs above the levers.'},
    fenRafts:{name:'The Lashings',links:['fenLock'],desc:c=>c.f.lines?
      'A flotilla of kitchens, courts, hen houses and small disagreeable gardens rides the water at '+names[c.f.town]+'. Each house has its own little mast. In a good wind the town can tack.' :
      'Brass pots, folded houses and an enormous hen sulk on the bank. The Parliament meets on a borrowed rug.'},
    fenWell:{name:'Drowned Belfry',links:['fenLock'],desc:c=>[
      'Mud stairs lead down to a market square. The stalls have shut like clams. There is no bell in the tower.',
      'The cross on the butter market stands up to its neck in water. One more measure out would bare the square.',
      'The bell windows stare across the water. Deep inside the tower a lamp swings.',
      'A cormorant unfolds itself above the steeple. It is as large as a woman.',
      'A perfectly smooth lake. Now and then a bubble rises, sounding very like a word.'
    ][c.f.depth[0]]},
    fenMouth:{name:'The Oyster Steps',links:['fenLock'],desc:'At the last arch of the sea wall a very thin woman in a very broad hat is picking human teeth out of a net. A line of broken shells shows the highest tide on record. It goes up and over the hill.'},
    fenBelow:{name:'Kitchen of the Bell',links:[],desc:'Every stair in the belfry winds down to a stove. A great copper bell hangs mouth up over the flame. Someone has cut finger holes in the wall, from the inside.'}
  },
  items:{
    fenSeed:{name:'Seed of the first house',desc:'Two green doors, still folded together. The very first house never put down roots.',slot:'charm',traits:{wild:2,vigor:5,spirit:1},tags:'seed reed plant',value:27},
    fenFlag:{name:'Flowering post flag',desc:'Each of the little seed heads is a letter to a place where there are no houses yet.',slot:'charm',traits:{speech:2,heart:2,luck:1},tags:'seed flower reed',value:31},
    fenKeel:{name:'Switch keel',desc:'A living length of reed. Carry it in the skiff on the Wet Stair to reverse both axes of motion.',slot:'offhand',traits:{sail:2,haul:1},tags:'reed wood tool',value:16},
    fenAwl:{name:'Silver dibber',desc:'A tiny seed travels in the handle. It can wait for good conditions.',slot:'tool',traits:{wild:2,dig:2,craft:1},tags:'metal silver tool',value:24},
    fenWick:{name:'Wick of the seven bells',desc:'The light floats a little way above the tip, ready to fly.',slot:'offhand',traits:{sight:3,spirit:2,warmth:2},tags:'wax light reed',value:28},
    fenRent:{name:'Notched rent strip',tags:'reed debt',value:3,desc:'A transferable charge against one of the houses in Low Street.'},
    fenLatch:{name:'Bronze latch',tags:'relic bronze key',slot:'charm',value:5,traits:{guile:1},desc:'A sign of possession. You only need to take the door off the hinges once.'},
    fenWax:{name:'Candle rush wax',tags:'wax reed plant waterproof',value:4,desc:'A cake of green wax. Floats alight. Useful at the Lashings and in the belfry at Well.'},
    fenBoat:{name:'Folding coracle',tags:'boat vessel reed',value:11,slot:'mount',traits:{sail:2,haul:1},desc:'A boat no bigger folded than a fat book. The name on the prow is Elsewhere. Use at Orr Ferry or to move the Lashings.'},
    fenPearl:{name:'Talking pearl',tags:'pearl jewel shell',slot:'charm',traits:{spirit:1,speech:1},value:8,desc:'The nursery of a moon eel. In a warm hand it begins to tell you a story about the sea. Valuable at the Lashings and in the belfry.'},
    fenGauge:{name:'Netty’s plumb line',tags:'tool lead cord marine',slot:'tool',traits:{sight:2,sail:1},value:6,desc:'A weighted string, knotted every hand. Sensitive enough to find a sill in the mud.'},
    fenTow:{name:'Reed tow',tags:'fiber reed plant nettle',value:2,desc:'Split and scraped for twisting into line. Handles like nettle on a spindle.'}
  },
  init:()=>({
    depth:[2,2,2],brine:[0,0,1],bottom:false,lines:2,crop:2,town:1,
    stage:0,runs:0,shells:0,score:null,learned:false,visited:false,
    tower:false,choir:false,tribute:'',due:0,stock:0,heard:0
  }),
  scene(c) {
    const f=c.f
    if(c.at==='fenSlip')return slipScene(c)
    if(c.at==='fenLane')return [dryScene(c),!f.slip&&'Valla Freight is looking for someone to run a travelling post office. Try the Fourth Slip. No entry in the bank book required.'].filter(Boolean).join('\n\n')
    if(c.at==='fen') return f.tribute?
      'From under the banks comes the measured clack of the water charter. The Lashings ride at '+names[f.town]+'.':
      'A string of lit candles comes drifting through the reeds. Each is folded about a scrap of paper. “Wanted. One pair of hands at the Seven Handles. Either sex. Any species. Must come together.”'
    if(c.at==='fenLock') {
      if(f.tribute) return 'The bone hoop turns of its own accord. The first children born under the new charter will learn its rhythm before they learn to talk. '+f.stock+' parcel(s) waiting at the Lashings.'
      const s=f.score
      return water(f)+'. Capacity 4 each. Drawing from the '+(f.bottom?'bottom, salt first.':'surface, fresh first.')+
        '\n\nRafts at '+names[f.town]+' · '+f.lines+'/2 lines · Wick crop '+f.crop+'/6. Keep rafts and crop at depth 2–3, Wick at ≤1 salt. Only strokes change the water.'+
        '\n\nMoon eels '+f.stage+'/5. '+guide[f.stage]+(f.stage?' Use consecutive strokes.':'')+notice(f)+
        (s?'\n\nStrip '+s.notes.length+'/12 · '+(s.notes.join(' ')||'blank')+' (* salt). Restore '+s.legend+'. '+(valid(f)||'Ready for Parliament.'):'')
    }
    if(c.at==='fenRafts') return 'Speaker Hobb wears a skirt of keys to houses carried off by storms. “We elect a speaker every time a child is born. I have high hopes of my niece.”\n\nMoorings '+f.lines+'/2 at '+names[f.town]+'. Wick has '+f.crop+'/6 rows of wax. '+(f.tribute?'Charter stores '+f.stock+'/4.':water(f)+'.')
    if(c.at==='fenMouth') return water(f)+'. '+(f.shells?f.shells+' spent moon(s) glitter in the racks.':'The oyster racks hang empty. The netter whistles the five strokes of the run.')
    if(c.at==='fenWell' && f.tower && !f.choir) return f.tribute?
      'The charter keeps the sea off the roof. The market voices will stay in the stove. '+(c.done('fen:plate')?'The smell of hot bread drifts inland.':'You can still call down the chimney. A talking pearl might know what to say.'):
      'The copper cook’s directions come back to you. “Cover the roof in pure sea water. Then come down by boat with a moon in your fist.” '+water(f)+'.'
  },
  actions(c,add) {
    const f=c.f
    slipActions(c,add)
    banks(c,add)
    washing(c,add)
    if(c.at==='fenLock' && !f.tribute) {
      add('lesson','Read the lock keeper’s slate',{hours:0,group:'Pump house'},()=>{
        f.visited=true
        c.log('“Sea pours salt into Mouth. Spring pours fresh into Well. Move a measure at a time. The pressure holds until you touch a handle again, even if you go away for a year. Don’t ask me how. A town went under the first time it happened.”\n\n“Send the eels in and out again. Then make up the lost water from the spring, all the way down the line. If you can do it without a single bad stroke, Hobb at the Lashings can put you in charge of the charter.”\n\nIn small writing at the bottom, “If you ever get Well dry, tell the cook I kept the last plate warm.”')
      })
      for(const [id,label,a,b] of strokes) add(id,label,{
        group:'Pump one measure',disabled:blocked(f,a,b)||(f.score?.notes.length===12?'Strip full. Seal it or start over.':undefined),
        hint:forecast(f,id,a,b)
      },()=>{f.visited=true;run(c,id,a,b)})
      add('draw',f.bottom?'Skim fresh water first':'Draw salt first',{group:'Pump house',hours:0},()=>{
        f.bottom=!f.bottom
        c.log(f.bottom?'The intakes sink into the cold green layer.':'The intakes bob among the coots.')
      })
      if(f.learned) {
        if(!f.stage && garden(f) && safe(f) && f.lines===2)
          add('strip',f.score?'Restart the strip':'Record a water charter',{group:'Bone hoop',hours:0,hint:'Up to 12 strokes. Run the eels, admit the spring and restore all levels without damage.'},()=>{
            f.score={base:signature(f),legend:water(f),notes:[],ran:false,fault:false,clean:true}
            c.log('A blank length of whalebone feeds into the teeth. Each handle will punch its own pattern, deep or shallow according to the water it takes.')
          })
        else if(!f.score) add('strip','Record a water charter',{group:'Bone hoop',disabled:'Start between runs, both lines mended, beds and village at safe levels.'},()=>{})
        if(f.score) {
          add('tear','Discard the strip',{group:'Bone hoop',hours:0},()=>{
            f.score=null
            c.log('A snap and a shower of white splinters. The water stays as you left it.')
          })
          for(const [id,title,hint] of [
            ['lamps','Endow the lamplighters','Each day brings two wax and a fish.'],
            ['voices','Endow the school of tongues','Each day brings a talking pearl.'],
            ...(canProtect(f)?[['steps','Free the public stair','Clear all three accounts forever. Free skiff to Orr Ferry. One fish and one reed tow each day.']]:[])
          ]) add(id,title,{group:'Seal the charter',hint:hint+' Permanently hand the pumps to the village.'+(!f.choir?' This ends the search at the belfry.':''),disabled:id==='steps'&&!f.score.clean?'Start a new strip. Keep Well and Mouth at 1–2, Wick at 2–3, at most one salt each on every stroke.':valid(f)},()=>{
            f.tribute=id; f.due=c.hour+24; f.score=null
            c.mark('compact','Wrote a living water charter')
            c.mark(id,title)
            c.xp('heart',3); c.give('coin',12)
            if(id==='steps'){
              for(const p of f.banks.lots)Object.assign(p,{owner:'house',bad:0,watch:false})
              c.log('Hobb joins the strip and takes both hands off the wheel. Nobody moves. The water comes up to the first onion and goes down again.\n\nPask takes her page out of the book. Tern takes hers. Bite has brought a pot of paste. Between them they paper over the list of landing fees with three sheets of the very best writing paper, blank side out.\n\nTwelve coins for you. The skiff runs free between Low Street and Orr Ferry. Pick up fish and tow at the Lashings.')
              return
            }
            c.log('Hobb fits the ends together and slips the hoop over its spindle. Every house puts out a flag, even the little ones no bigger than a mitten, where the mice live. The first free election in seventy years lasts until the soup gets cold.'+
              (id==='voices'?' They vote to teach the children the language of eels. One child, consulted, says she speaks it already.':' They vote to keep a light on every shoal between here and the open sea.')+
              ' Your fee is twelve coins and a share of the harvest at the Lashings.')
          })
        }
      }
    }
    if(c.at==='fenRafts') {
      if(!f.learned) add('hobb','Ask Hobb for a seat',{hours:0},()=>{
        f.learned=f.visited=true
        c.log('“We tried leaving the pumps to the king. He left them to his brother. His brother left them to a racehorse. She was good, actually. Then she died.” Hobb leans over the rail and spits.\n\n“Find us a pattern of strokes worth repeating forever. Give the eels passage, let the spring breathe, keep our homes afloat and the candle beds wet, put every drop back where you found it. Punch it into a strip at the Seven Handles. We’ll seat the strip.”')
      })
      if(f.crop>=2) add('cut','Cut candle rushes',{hint:'Two rows give one cake of wax.'},()=>{
        f.crop-=2;c.give('fenWax');c.xp('wild')
        c.log('You draw a linen bag over each white spike and wring it out like a sponge. Your wrists shine dark green.')
      })
      if(f.lines<2) {
        for(const [id,cost,hours] of [['splice',{rope:1},1],['plait',{},4]]) add(id,id==='splice'?'Splice a new mooring':'Plait a rush mooring',{hours,cost,disabled:!safe(f)?'Bring the rafts to depth 2–3 first.':undefined},()=>{
          f.lines++; c.xp('craft',2)
          c.log(f.lines===1?'One by one the families put their houses back into the water. The hen comes last, sitting perfectly still in a ladle.':'Two lines at last. Hobb takes her boots off for the first time in days.')
        })
      }
      if(!c.has('fenBoat')) add('boat','Fold a book boat',{hours:2,cost:{fenWax:1},hint:'Move the town, dive in Well or ferry travellers on the Orr.'},()=>{
        c.give('fenBoat');c.xp('craft',2)
        c.log('Aunt Ibb shows you the trick of the corners. “Fold the same piece of skin enough times and it forgets what shape the cow was.” She names the boat Elsewhere.')
      })
      if((c.has('fenBoat')||c.done('cloth:ibb')) && !f.tribute) for(const i of ferry(f)) {
        add('tow'+i,'Tow the town to '+names[i],{hours:3,hint:'The candle beds stay in Wick. Rafts only care about depth.',
          disabled:f.score?'Discard the strip before moving.':f.lines!==2?'Mend both lines.':!safe(f)||f.depth[i]<2||f.depth[i]>3?'Both ends need depth 2–3.':undefined},()=>{
          f.town=i; c.xp('wild',2);c.mark('afloat','Moved a whole town by coracle')
          c.log('You take the towrope between your teeth and paddle through the little pilot gate. Behind you the court passes a motion to lower the jibs, defeats it, takes tea, then passes it again. By then you have arrived.'+
            [' The pulley of the old belfry rises through a kitchen floor.',' The children rush to count the candles.',' Salt freckles the roofs before sunset.'][i])
        })
      }
      if(f.lines && f.town===0 && !f.pulley) add('pulley','Haul on the belfry rope',{},()=>{
        f.pulley=true;c.give('iron',2);c.xp('lore',2)
        c.log('You haul up a pair of enormous iron shoes. “Those are our weights,” says Ibb. “Every town has a pair. When the king orders us to stay put we show him the receipt.”')
      })
      if(f.lines && f.town===2 && f.brine[2]) add('pan','Rake the roof pans',{hours:3},()=>{
        c.give('salt',2);c.xp('wild')
        c.log('Salt dries on the copper roofs in lacy maps of places the sea once covered. You put a little continent under your tongue.')
      })
      if(f.stock) add('share','Collect charter stores',{hint:'Stores hold four days of your share.'+(c.done('fen:plate')?' The cook packs a roll in each parcel.':'')},()=>{
        const n=f.stock
        if(c.done('fen:plate')) c.give('bread',n)
        if(f.watch)c.give('fenTow',n)
        dividend(c,n)
        houseWork(f,n)
        if(f.tribute==='voices') c.give('fenPearl',n)
        else { if(f.tribute==='steps')c.give('fenTow',n);else c.give('fenWax',2*n); c.give('fish',n) }
        f.stock=0
        c.log('Hobb hands over '+n+(n===1?' parcel':' parcels')+' wrapped in the minutes of Parliament. The ink comes off on your hands. A motion to grant the hen a vote has passed by one.')
      })
      if(c.has('fenPearl')) add('sell','Sell a pearl to the nursery',{cost:{fenPearl:1},hint:'Earn 8 coins.'},()=>{
        c.give('coin',8)
        c.log('The night nurse gives you eight coins. She measures the pearl against a row of little ears until she finds one it fits. For a moment the baby’s breathing falls into step with the surf.')
      })
    }
    if(c.at==='fenMouth') {
      if(f.shells) add('open','Open a spent moon',{},()=>{
        f.shells--; c.give('fenPearl'); c.xp('lore')
        c.log('With a fingernail you part two translucent lids. Out rolls a talking pearl. It tells you very quietly how to float in your sleep.')
      })
      add('net','Help Netty sort the catch',{hours:2},()=>{
        c.give(f.brine[2]?'salt':'herb')
        if(f.depth[2]) c.give('fish')
        c.xp('wild')
        c.log((f.depth[2]?'Netty sets aside a fat flounder for you. ':'You walk out across the flats to mend the torn lead line. ')+
          (f.brine[2]?'Salt flakes off the corks.':'A sprig of bonewort clings to the mesh.')+' “I wore my grandmother’s teeth for years,” she confides. “Then I saw a fish laugh with them.”')
      })
      if(!f.whistle) add('whistle','Learn the migration whistle',{hours:0},()=>{
        f.visited=f.whistle=true
        c.log('“In, west, east, out, sea. Five in a row. They start where two waters meet, hatch in two or more measures of pure fresh. The mothers won’t mind if you stop between strokes. They can wait a long time.” Netty takes off her hat. Her scalp is covered with silver scales.')
      })
    }
    if(c.at==='fenWell') {
      if(f.heard===3 && !c.done('fen:plate')) add('plate','Tell the cook what became of the lock keeper',{hint:'Call down the chimney. You can keep the pearl.'},()=>{
        c.mark('plate','Found a place at the cook’s table')
        c.xp('heart',2);c.give('bread')
        c.log('You cup your hands and call down to the cook. You get as far as the horse.\n\n“Ah,” says a voice like a spoon in a pot. “I wondered why she’d stopped tapping on the pipe.”\n\nSomething warm bumps against your ankle. A butter roll on a blue plate. “You’ll have to help me eat these. I only know the recipe for two.” The cook promises a roll in every charter parcel at the Lashings.')
      })
      if(!f.depth[0]) add('down','Go down the kitchen stairs',{},()=>{
        c.move('fenBelow');f.visited=true
        c.log('The mud tries politely but firmly to keep your shoes. Behind a pantry door someone is singing a marching song out of time.')
      })
      if(f.tower && !f.choir && !f.tribute)
        add('dive','Lower the pearl into the chimney',{cost:{fenPearl:1},disabled:f.brine[0]!==4?'Fill Well with four measures of salt.':!c.has('fenBoat')?'Fold a coracle at the Lashings.':undefined},()=>{
          f.choir=true
          c.xp('lore',3);c.give('gem',2)
          c.mark('choir','Returned the voices of the drowned')
          c.log('From your rocking coracle you watch the moon go down the chimney on the end of a hair. In the heat of the stove it begins to speak. The water has the right weight at last. You can hear every word.\n\n“One butter roll. A long walk when the rain stops. For the baby to sleep. To see my sister.” The last wishes of the old market rise through the water and go out on the wind. Two very small hard wishes roll about under your feet.')
        })
    }
    if(c.at==='fenBelow') {
      add('up','Return to Well',{hours:0},()=>{
        c.move('fenWell')
        c.log('Gnats and sunlight swarm on the upper steps.')
      })
      if(!f.tower) add('cook','Keep the cook company',{},()=>{
        f.tower=true;c.xp('lore',2);c.give('fenWax')
        c.mark('tower','Walked the drowned butter market')
        c.log('The cook is made of copper, with a dark round hole for a mouth. It mimes holding a plate. You sit and mime eating. You go back twice for more.\n\nAt last it speaks. “When we sank they ordered me to make soup of the sea. I got as far as the stock. I still have all the voices. Bring me salt water over the roof and a moon from the eels. Come by boat.” It slips you a cake of wax wrapped in the king’s order.')
      })
      if(f.tower && !f.recipe) add('read','Read the royal order',{hours:0},()=>{
        f.recipe=true
        c.log('“We decree a general fast, to be observed by the sea, the river and all the lower orders of water. All debts to the Crown shall remain payable in full.”\n\nOn the back a pupil cook has written, “To bring up the sea, draw salt first. Make space by pumping the fresh out the far gate. Three strokes per measure, sea to Mouth to Wick to Well. Keep Wick wet.”')
      })
      if(f.tower) add('stock','Ladle out the king’s stock',{cost:{fenWax:1},hint:'Seal hot broth in wax. Heal 8 and recover a lump of salt.'},()=>{
        c.heal(8); c.give('salt')
        c.log('The broth is so hot that you have to drink it through a wax funnel. For the rest of the day your cough sounds like a little bell.')
      })
    }
    if(c.at==='quay' && c.has('fenBoat')) add('ferry','Ferry a passenger to Shingle Bay',{hours:2,hint:'Earn 3 coins. Cross to the coast.'},()=>{
      c.move('coast');c.give('coin',3);c.xp('wild')
      c.log('Elsewhere pops open with a sigh of relief. Your passenger is '+c.pick(['a young bull in a straw hat','a dressmaker carrying a wedding dress far too large for any human bride','a knight travelling incognito under a blanket'])+'. Three coins clink in the bilge.')
    })
    if(c.at==='coast' && c.has('fenWax')) add('lamp','Float a rush lamp for wreckers',{cost:{fenWax:1},hours:2,hint:'Recover a piece of flotsam.'},()=>{
      const loot=c.pick(['rope','cloth','wood','oil','ink'])
      c.give(loot);c.xp('wild')
      c.log('The green flame bobs where two currents meet. You wade out and catch a drifting cask. Inside, dry as bone, you find '+c.item(loot).name+'.')
    })
    if(c.has('fenPearl') && f.heard<3 && ['fenMouth','fenRafts','coast'].includes(c.at))
      add('listen','Warm a pearl in your palm',{hours:1,hint:'Listen without spending the pearl.'},()=>{
        c.xp('lore')
        c.log([
          '“Under the sea there is a school with one window. Through it the children see a world with no water. They draw pictures of you breathing. They always get the gills wrong.”',
          '“We carry our moons inland to hatch because the moon in the sky is very jealous. A little black water and the shadow of a tower are enough to hide a hundred births.”',
          '“The last cook in the drowned market left a plate out for a lock keeper. We found the keeper’s bones in the belly of a horse. Tell the cook there is no hurry. They are both so very patient.”'
        ][f.heard++])
      })
  },
  tick(c,from,to) {
    const f=c.f
    if(f.tribute && to>=f.due) {
      const n=1+Math.floor((to-f.due)/24)
      f.due+=24*n
      f.stock=Math.min(4,f.stock+n)
    }
  },
  journal(c) {
    const f=c.f
    if(f.slip?.trip)return 'Post boats at the Fourth Slip.'+slipLead(c)
    const lead=slipLead(c)
    if(f.tribute) return 'The charter runs the pumps. Collect your daily share at the Lashings ('+f.stock+'/4).'+lead
    if(f.visited || f.runs) return (f.learned?'Punch a repeating strip at the Seven Handles.':'Ask Speaker Hobb at the Lashings about the bone hoop.')+
      ' '+guide[f.stage]+(f.tower&&!f.choir?' Before sealing, fill Well with four salt and bring a boat and pearl.':'')+lead
    if(lead)return lead.trim()
  },
  tests:[
    ...postReplays,
    {name:'the other place at the table',steps:[start,'go:fenRafts','fen:hobb','go:fenLock',dry,'go:fenWell',play('down','cook','up'),'go:fenLock',play('spring','spring','strip'),cycle,'fen:voices','go:fenMouth',play('open','listen','listen','listen'),'go:fenLock','go:fenWell','fen:plate','rest','rest','rest','go:fenLock','go:fenRafts','fen:share'],check:c=>c.done('fen:plate')&&!c.done('fen:choir')&&c.has('bread',4)&&c.has('fenPearl',2)},
    {name:'An inch below the onions',steps:[start,'go:fenLane','fen:rates','go:fenRafts','fen:hobb','go:fenLock',play('strip'),cycle,play('tear','east','out','sea','strip'),cycle,'fen:steps','go:fenLane',play('skiff','skiff'),'rest','rest','rest','go:fenRafts','fen:share'],check:c=>c.done('fen:steps')&&c.f.banks.lots.every(p=>p.owner==='house'&&!p.bad)&&c.has('fish')&&c.has('fenTow')&&!c.has('fenWax')},
    {name:'one stroke three doors',steps:['path:past','path:pastsiege',start,'go:fenLane','fen:rates','go:fenLock','fen:spring','fen:out','go:fenLane',play('door0','claim','door1','claim','door2','claim'),'go:fenRafts','fen:demand'],check:c=>c.done('fen:rack')&&c.has('fenLatch',3)},
    {name:'harvest mark',steps:['path:past','path:pastfield',start,'go:fenLane',play('rates','door1','shield','street'),'go:fenLock','fen:out'],check:c=>c.f.banks.lots[1].bad===0&&c.f.banks.lots[2].bad===1},
    {name:'move the entry',steps:['path:past','path:pastcell',start,'go:fenLane','fen:rates','go:fenLock','fen:out','go:fenLane',play('door1','carry2','street','door2','cutters')],check:c=>c.f.banks.lots[2].owner==='sale'},
    {name:'the laundresses',steps:['go:green','spin','go:market','buy:oil','go:green','go:woods','wood','go:fen','go:fenLock','go:fenRafts',play('bank','stage','comb','line','covercloth','watch'),'go:fenLock','fen:out','go:fenMouth','fen:marks','wear:fenGauge'],check:c=>c.done('fen:watch')&&c.f.lines===2&&!c.f.spare&&c.trait('sight')===2},
    {name:'a fare on the Orr',steps:[start,cycle,'go:fenMouth',play('net','open'),'go:fenLock','go:fenRafts',play('sell','cut','boat','cut'),'go:fenLock','go:fen','go:woods','go:green','go:market','go:quay','fen:ferry','fen:lamp'],check:c=>c.at==='coast'&&c.has('coin',23)&&!c.has('fenWax')},
    {name:'torn charter',steps:['go:green','go:market','buy:rope','go:green','go:woods','go:fen','go:fenLock','go:fenRafts','fen:hobb','go:fenLock',play('strip','out','tear','in'),'go:fenRafts','fen:splice','go:fenLock',dry,'go:fenWell',play('down','cook','stock')],check:c=>c.has('salt')&&c.f.lines===2&&!c.f.score},
    {name:'an elected strip',steps:[start,'fen:lesson','go:fenRafts','fen:hobb','go:fenLock','fen:strip',cycle,'fen:voices','rest','rest','rest','go:fenRafts','fen:share'],check:c=>c.done('fen:compact')&&c.has('fenPearl')&&c.f.stock===0},
    {name:'floating court',steps:[start,'go:fenRafts',play('cut','boat','tow0','pulley','tow1','tow2','pan')],check:c=>c.done('fen:afloat')&&c.has('iron',2)&&c.has('salt',2)},
    {name:'a very patient cook',steps:[start,cycle,'go:fenMouth',play('whistle','open','listen'),'go:fenLock',dry,'go:fenWell',play('down','cook','read','up'),'go:fenLock','go:fenRafts','fen:boat','go:fenLock','fen:draw',
        ...Array.from({length:4},()=>play('tide','in','west')),'go:fenWell','fen:dive'],check:c=>c.done('fen:choir')&&c.has('gem',2)},
    {name:'broken lines',steps:[start,play('out','out','in','in'),'go:fenRafts',play('plait','plait')],check:c=>c.f.lines===2},
    {name:'shoal lights',steps:[start,'go:fenRafts','fen:hobb','go:fenLock','fen:strip',cycle,'fen:lamps',...Array(15).fill('rest'),'go:fenRafts','fen:share'],check:c=>c.has('fenWax',8)&&c.has('fish',4)}
  ]
}
