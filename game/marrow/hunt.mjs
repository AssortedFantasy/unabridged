import {stats,has,menu,learn,shock,warm,fever} from './common.mjs'

// A hunt takes place across three bands. Foe actions target the band you
// end on, so one move can avoid a blow and prime the following action.
// pattern: attack key, damage, bands (0 = in reach), current after impact
const beasts=[
  ['The Reed Widow','A fly on twelve long stilts comes striding through the blood. On her back is a saddle with the straps still fastened around a clean little skeleton.',
    'There is a fishhook in her tongue.',12,5,'One great leg kneels at a time. The last she holds out to shake your hand.',
    [['Parade',4,'12',-1],['Reaping hook',6,'01',1],['Sigh',0,'',0]],'mrScar','Saddle'],
  ['Mother of Pins','A reef of teeth stands up on its roots. A child cries from somewhere deep in the briar.',
    'A ring of wedding gold binds her roots.',16,7,'One by one the teeth fold up. In the middle a little girl riding a tame white fox waves her mitten over her head.',
    [['Prickle',5,'02',0],['Cough',4,'12',1],['Swallow',7,'01',-1],['Rattle',2,'1',0]],'mrPearl','Ivory'],
  ['Old Number','A monk in a coat of scabs counts every person going through the breach. He has scratched the total in the tip of his spear.',
    'A length of red tape strangles his wrist.',18,8,'The monk drops his spear. “So many people,” he says. “I thought there was an end to them.”',
    [['Census',7,'2',-1],['Correction',6,'01',1],['Roll call',4,'012',-1],['Sign here',8,'0',1]],'mrWhite','Tally'],
  ['King Thirst','A locust so large there are small red waterfalls falling from her wings. A village has pitched its tents in her shade.',
    'A pearl has grown over the hinge of one wing.',24,10,'The waterfall stops. In the cleared air washing hangs between the beautiful veins of her wings.',
    [['Shade',4,'12',-1],['Rending',9,'0',1],['Rain',6,'12',0],['Noon',7,'01',-1]],'mrSea','Cloud'],
  ['Otter of the Bell','A ragged black mouth in the sky, the body trailing after it like a sleeve. The bell swings on dry blue lips.',
    'A cord cuts into the soft palate.',21,11,'The note narrows to a whistle. At last he can close his mouth. He washes his face over and over again.',
    [['Alarm',6,'012',1],['Snap',9,'01',-1],['Roll',4,'2',1],['Dive',8,'12',-1]],'mrMeadow','Gong'],
  ['Her Majesty’s Hand','The missing hand of the elder sovereign has come home from the wars. A village has been bulldozed to make room for the wedding ring.',
    'The ring has sunk half an inch into the flesh.',28,14,'The ring rolls down the beach to the red. The hand opens. Against your palm, with absolute care, it draws the outline of a door.',
    [['Wag a finger',8,'01',1],['Beckon',5,'12',-1],['Read a palm',4,'012',1],['Applause',12,'0',0]],'mrEar','Ring']
]
export const startHunt=()=>({hunt:null,results:{},brood:[],stock:[],garden:false,pet:-1,trial:0,book:false})
const pos=['close','middle','far']
const names=xs=>xs.map(i=>beasts[i][8]).join(', ')||'none'
const foe=f=>beasts[f.hunt.id]
const move=f=>{const choices=foe(f)[6];return choices[f.hunt.turn%choices.length]}
// These bindings can be removed without a song. Tell the player what
// opening to work toward before they start spending focus or taking blows.
const openings={
  0:['Watch the hook. At middle range on Sigh, two focus lets you lift it with the butt of a spear.',
    'Sigh',1,2,'Ease the hook out backwards',
    'The shaft shakes so hard you feel it in your molars. Then the barb clears. A rider takes the spear back, very gently, by the point.'],
  2:['The red tape has a counterfoil. Bring ink right up to him when he calls “Sign here”.',
    'Sign here',0,0,'Sign for the last traveller',
    'In the little space left on the roll you write your own name. He looks behind you, out over the road. You turn the page for him. It is blank.',{ink:1}],
  4:['The bell outruns its cord. Muffle Alarm with lung fleece, stay far for Snap, then catch the slack cord from the middle on Roll.',
    'Roll',1,0,'Slip the cord over his lip',
    'The bell falls into your hand. For a moment you and the otter stand quite still waiting for the clang. He gives a tiny experimental bark.'],
  5:['She is giving you directions. Move far when she wags a finger, then move to the middle when she beckons. The current will carry you into her palm.',
    'Read a palm',0,0,'Show her where your ring used to be',
    'First the little finger, then the thumb. You let the knuckles open one at a time. She copies you. The ring slips off and lands with a sound like a gate falling flat.']
}
export function huntText(c) {
  const f=c.f,h=f.hunt
  if(h?.active && h.at===c.at) {
    const b=foe(f),[name,n,bands,pull]=move(f)
    return b[0]+' · '+h.hp+' vigor · '+h.trust+'/'+b[4]+' trust · '+pos[h.range]+' · '+h.focus+' focus. '+b[2]+'\n\nNext · '+name+' hits '+(bands?[...bands].map(k=>pos[Number(k)]).join(' / ')+' for '+(n+Number(fever(f))*2):'no one')+(pull?'. Then drift one step '+(pull>0?'out': 'in'):'')+'. Win by reducing vigor to zero, or reach full trust and free the creature up close.'+
      (has(f,'mirror')?' Mirror scales return 2 on an unblocked hit and can kill.':'')+
      (openings[h.id]?'\n\n'+openings[h.id][0]:'')
  }
  if(c.at==='mrScar') return 'Captain Bairn guards the wound. “Kill if you like. But look under the collar first.”\n\n'+beasts.map((b,i)=>b[0]+' · '+(f.results[i]||c.place(b[7]).name)).join(' / ')
  if(c.at==='mrNursery') return 'Growing · '+names(f.brood)+' · Adult stock · '+names(f.stock)+'. Three different adults restore the nursery. Resolve hunts to collect casts. A friend gives twice the sap of a carcass.'
}
function end(c,free) {
  const f=c.f,h=f.hunt,b=foe(f)
  h.active=false
  c.log(free?b[5]:'You wait for the last movement. The blood takes everything that isn’t tied down. The riders are silent as they cut out your share.')
  c.give('mrSap',free?4:2)
  c.give(free?'mrSilk':'iron',free?1:2)
  c.xp(free?'heart':'blade',3)
  if(!f.results[h.id]) f.brood.push(h.id)
  f.results[h.id]=free?'released':'slain'
  warm(c,free?-2:2)
  if(!f.known.includes('scythe')) learn(c,'scythe')
  if(free) c.mark('mercy','Got close enough to cut the collar')
  if(Object.keys(f.results).length===beasts.length) {
    c.mark('warden','Completed the Red Hunt')
    if(Object.values(f.results).every(x=>x==='released')) c.mark('fullmoon','Took all six collars without taking a life')
    c.log('The flags come down from the breach. The Red Hunt is over. The horses go back to ploughing.')
  }
}
function fight(c,add) {
  const f=c.f,h=f.hunt,b=foe(f),s=stats(f)
  const [name,n,bands,pull]=move(f)
  const act=menu(c,add,b[0])
  const opening=openings[h.id]
  if(opening&&name===opening[1]){
    const [,,band,focus,label,line,cost]=opening
    act('release',label,'Free the creature before it moves. No trust required.',()=>{
      c.log(line)
      end(c,true)
    },{cost,disabled:h.id===4&&!h.muffled?'Muffle the bell during Alarm.':h.id===5&&h.invited!==h.turn?'Follow both gestures first.':h.range!==band?'Start this beat at '+pos[band]+' range.':h.focus<focus?'Need '+focus+' focus.':''})
  }
  function respond(block=0) {
    if(h.hp<=0) return end(c,false)
    const strike=bands.includes(String(h.range)), dmg=strike?Math.max(0,n+2*Number(fever(f))-block):0
    h.range=Math.min(2,Math.max(0,h.range+pull))
    h.turn++
    if(!dmg) c.log(name+' finds nothing.')
    else {
      if(has(f,'mirror')) {
        h.hp-=2
        c.log('The mirrored light bites back for 2.')
        if(h.hp<=0) return end(c,false)
      }
      shock(c,dmg)
    }
    if(c.hp>0 && has(f,'twin')) c.heal(1)
  }
  if(h.id===4&&name==='Alarm'&&!h.muffled)act('muffle','Catch the clapper in lung fleece','Spend one fleece from the meadow. Mute this blow and drift out one band.',()=>{
    h.muffled=true
    c.log('The note goes into the wool. Even through two layers your fingers tingle. The otter snaps at the place where the sound should be.')
    respond(n+2)
  },{cost:{mrWool:1}})
  const price=h.range===2 && !has(f,'spool')?1:0
  const hit=Math.max(1,3+s.fang+Math.floor(c.rank('blade')/4)+h.focus-h.range*2)
  act('bite','Strike for '+hit,'Consumes all focus. Adds one fever.',()=>{
    h.hp-=hit
    h.focus=0
    c.log('You feel the shock of the stroke all the way down your spine.')
    warm(c)
    respond()
  })
  const calm=1+Math.floor((s.song+s.sight)/3)+Number(h.range===1)+Number(f.pet===2)+Math.floor((c.rank('heart')+c.trait('speech'))/5)
  act('charm','Call softly · +'+calm+' trust','Gain focus. Song, sight, heart and speech all help.',()=>{
    h.trust=Math.min(b[4],h.trust+calm)
    h.focus=Math.min(4,h.focus+1)
    c.log('You call it by the name its mother must have used.')
    respond()
  })
  if(h.trust>=b[4]) act('cut','Remove the binding','End the hunt without injury. Close range, or use threaded legs from the middle.',()=>end(c,true),{disabled:h.range===0 || h.range===1 && has(f,'spool')?'':'Move closer'})
  act('guard','Brace and study','Block '+(4+s.sight)+' and gain two focus (max 4).',()=>{
    h.focus=Math.min(4,h.focus+2)
    c.log('You brace against the gust before the blow.')
    respond(4+s.sight)
  })
  for(const j of [0,1,2]) if(h.range!==j && (Math.abs(h.range-j)===1 || s.spring>=2 || h.focus>=1)) {
    const jump=Math.abs(h.range-j)>1 && s.spring<2
    act('step'+j,'Move '+pos[j],(jump?'Spend one focus. ':'')+'Move before the blow. Block '+s.spring+'.',()=>{
      h.range=j
      if(jump) h.focus--
      c.log('You change ground while the creature draws breath.')
      if(h.id===5&&name==='Wag a finger'&&j===2){
        h.waved=h.turn
        c.log('From here you can see all five fingers. The first one crooks. A little closer, now.')
      }
      if(h.id===5&&name==='Beckon'&&j===1&&h.waved===h.turn-1){
        h.invited=h.turn+1
        c.log('The other fingers open. In the cup of the hand a little white track leads to the ring.')
      }
      respond(s.spring)
    })
  }
  if(h.range) act('snare','Pull in close','Ignore the strike and the drift. One spool from far range unless you have threaded legs.',()=>{
    h.range=0; h.turn++
    c.log('You throw a loop, pull, and slide under the blow.')
  },{cost:price?{mrSilk:1}:{}})
  act('retire','Drop out of the hunt','Safe. The beast recovers.',()=>{
    h.active=false
    c.log('A white rider takes you up behind her and gallops clear.')
  })
}
const habits=[
  'The calf straightens into the wind. Its saddle is still a little big for it.',
  'The first tooth comes out without a sound. There is another one underneath, polished to a shine.',
  'A pale man raises two fingers, then three. You can almost see him working it out.',
  'The little king flaps her wings until the gardener is soaked to the waist.',
  'A whiskered face breaks the thin white skin and yawns.',
  'You feel five little fingers close around your thumb.'
]
const talents=['+1 barge space','Free armor plate in races','+1 trust on calls','+1 lift at launch','+1 listening in the orchard','An extra hand in the pulse house']
export function hunt(c,add) {
  const f=c.f
  if(f.hunt?.active && f.hunt.at===c.at) return fight(c,add)
  const id=beasts.findIndex(b=>b[7]===c.at)
  if(id>=0 && !f.results[id]) {
    const b=beasts[id]
    add('hunt','Track '+b[0],{group:'The Red Hunt',hint:b[3]+' vigor. Set your body before a hunt. Withdraw at any time.'},()=>{
      f.hunt={id,at:c.at,active:true,turn:0,hp:b[3],trust:0,range:1,focus:0}
      c.log(b[1])
    })
  }
  if(c.at==='mrNursery') {
    const tend=menu(c,add,'The cast garden')
    for(const i of f.brood) tend('raise'+i,'Raise '+beasts[i][8],talents[i]+'.',()=>{
      f.brood=f.brood.filter(k=>k!==i)
      f.stock.push(i)
      f.pet=i
      c.log(habits[i]+' It will follow you. '+talents[i]+'.')
      c.xp('wild',2)
      learn(c,'seed')
      if(f.stock.length===3) {
        f.garden=true
        c.mark('garden','Raised a new generation in the White Nursery')
        c.log('The gardeners come out to see the little procession. Bairn leaves an old saddle and a sack of oats at your door. Body capacity +1.')
      }
    },{cost:{mrSap:2}})
    for(const i of f.stock) if(f.pet!==i) tend('pet'+i,'Bring '+beasts[i][8],talents[i],()=>{
      f.pet=i
      c.log(habits[i])
    })
    if(f.pet!==-1) tend('stay','Leave your companion here','',()=>{
      f.pet=-1
      c.log('The children of the garden chase each other between the beds.')
    })
  }
}
