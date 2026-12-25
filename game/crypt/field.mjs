import {here,atlas,title,tier,code,ages} from './atlas.mjs'
import {buried,on,relic,token,hints,grant,wake,awake} from './goods.mjs'
import {camp,around,stateText} from './stone.mjs'
import {join,section,put,fort,pressure,page,menu,extinguish,dark,mood,bury} from './base.mjs'

const checks={
  free:['Lift it clear.',()=>true],
  ear:['Lore plus focus 3, or a piece of ivory.',c=>c.rank('lore')+c.trait('focus')>=3||c.has('ctIvory')],
  heart:['Heart plus speech 3, or bury a stranger.',c=>c.rank('heart')+c.trait('speech')>=3||c.f.buried.length],
  lock:['Guile 3 or a bronze nail.',c=>mood(c,'guile')>=3||c.has('ctPin')],
  night:['Hood the lamp away from daylight.',(c,x)=>dark(c,x)],
  sky:['Speed 3, a rope or an escape line.',c=>c.trait('speed')>=3 || c.has('rope')||c.has('ctLine')],
  coin:['Show clipped gold or a pouch of new coins.',c=>c.has('ctLeaf')||c.has('ctTin')],
  light:['Daylight. A lamp won’t do.',(c,x)=>x.sun],
  strong:['Might plus dig 4 or a sapper’s beak.',c=>c.trait('might')+c.trait('dig')>=4||c.has('ctPick')],
  wet:['Bring water into this room.',(c,x)=>x.water],
  copper:['Ground the current and wear no iron, or show a bronze nail.',(c,x)=>c.has('ctPin')||!x.volt&&!Object.values(c.state.gear).some(i=>c.item(i).tags.includes('iron'))],
  hot:['A fire or a pocket of steam.',(c,x)=>x.fire||x.steam],
  soft:['Offer a touch of cloth or silk.',c=>c.tagged('cloth').length||c.tagged('silk').length],
  cold:['Fill this room with frost.',(c,x)=>x.ice]
}
const bodies={
  2:'The crutch comes apart in two pieces. Beside it the legs of a boy in a pair of man’s trousers, the bottoms turned up three times.',
  8:'She died holding on to the rail and the ring on her finger has gone right into the wood.',
  15:'Both men have been put on the same stretcher. The canvas sags. I can see where a corner of it has dragged on the steps.',
  24:'A groom in the hay. The bones of a mouse between his cheek and the ground.',
  36:'One end of the tow rope is tied around a wrist with a double loop. There is room in it for another hand.',
  51:'A cook asleep in the shadow of the knee. His face has gone in where it was pressed against the ground.',
  66:'Under the pump a small thin dog with a silver tooth. I know the animal. He was looking at me a little while ago.'
}
export function study(c,add,field,guarded) {
  const n=here(c),f=c.f,r=buried[n],x=field[n]
  const g=section(add,'Close at hand')
  if(!f.scored.includes(n))g('look','Search the room','One loose object, and a close look at the walls. '+(guarded?'The guardian keeps the relic.':''),()=>{
    put(f.scored,n)
    const [,,line,item]=atlas[n]
    const qty=c.trait('sight')>=4||mood(c,'lore')>=6?2:1
    c.give(item,qty);c.xp('lore')
    c.log(line+' '+qty+' × '+c.item(item).name+'.')
    if(r)c.log('Something else is here. '+r.name+'. '+checks[r.test][0])
    if(bodies[n])c.log(bodies[n])
    if(f.scored.length===80)c.mark('account','Wrote an account of every chamber')
  })
  else {
    if(r&&!f.found.includes(r.key)) {
      const [test,ok]=checks[r.test]
      g('take','Recover '+r.name,test+' '+r.desc,()=>{
        grant(c,r.key)
        pressure(c,1)
      },{disabled:guarded?'Deal with the guardian first':!ok(c,x)?test:''})
    }
    if(bodies[n]&&!f.buried.includes(n))g('grave','Lay the dead to rest','Lower Dread by three. Remember this place.',()=>{
      bury(c,n)
      c.log('I pick a place high enough for the water to pass below. I have no name for the marker. I cut the number of the room.')
    })
  }
  if(n===0 && !f.read.includes('rules'))g('read','Read the sapper’s handbook','Finding food, opening paths and getting out.',()=>{
    f.read.push('rules')
    c.log('“Mark rooms touched by light. Dig in any direction but remember what may come through. The wooden screens burn and the brass ones can be picked. Cap a source at its mouth, or shut a sluice in its path. The five left-hand hoists share a chain. A refuge is safe even when the walls are burning.\n\nFind the cook east of the postern. The barracks are to the south. If a foe has the stair, go under the stair. If you fear the dark, bring more oil.”')
  },{hours:0})
}
export function useText(c,field) {
  const f=c.f,n=here(c)
  if(f.panel==='camp')return 'Work in this room · '+join(Object.keys(f.forts[n]||{}))+'. A refuge absorbs every environmental hazard on entry. Guard against enemies yourself. Refuges do not stop flow into the next room.'
  if(f.panel==='cache')return 'A loose find can be gathered again by sifting the spoil. Noise builds Dread. The original find is in my notes.\n\n'+(f.scored.includes(n)?atlas[n][2]:'I haven’t searched this room yet.')
  if(f.panel==='relics') {
    const q=Object.values(relic).slice(6*f.page,6*f.page+6)
    return f.found.length+' recovered · '+f.awake.length+' awake · '+(f.page+1)+'/6\n\n'+q.map(r=>{
      const known=f.found.includes(r.key)
      return r.name+' · '+(known?(awake(f,r.key)?r.power:'Equip. '+hints[r.event]):r.site!==undefined?'At '+title(r.site)+' · '+checks[r.test][0]:'A gift or a prize.')
    }).join('\n')
  }
  if(f.panel==='travel')return 'Recorded chambers in '+ages[tier(n)][0]+'. Movement follows the blue cord through existing passages. The cord takes no account of hazards, obstructions or enemies.'
  if(f.panel==='pack')return 'Hood the lamp to save fuel. Darkness costs 2 health on an unprotected crossing. Light from the surface, refuges and sight 4 keep you safe. At 8 Dread guardians hit harder. At 12 the dark follows you even into the light.'
}
export function shelf(c,add) {
  const f=c.f,n=here(c),g=section(add,'Relic book')
  for(const d of [-1,1])g('leaf'+(d+1),d<0?'Earlier relics':'Later relics','Six per page.',()=>{
    f.page=(f.page+6+d)%6
    c.log('A little more of the gold comes off on my thumb.')
  },{hours:0})
  if(on(c,'Bell')&&f.pressure)g('bell','Ring the little bell','Lower Dread by three.',()=>{
    pressure(c,-3)
    c.log('Out of the walls a faint and quite distinct reply. I am glad of the company.')
  })
  if(on(c,'Hands')&&f.heal&&c.hp<c.maxHp)g('hands','Take the offered hands','Full health. Rest at a refuge to refresh.',()=>{
    f.heal=false;c.heal(c.maxHp)
    c.log('I can feel the weight of another person’s forearm against my wrist.')
  })
  // Ways to reawaken items whose original event can be exhausted. This is
  // particularly important after a memory has been spent at the hill.
  const rite=(key,label,ability,done,words)=>{
    if(c.wears(token(key))&&!awake(f,key)&&done)g('recall'+key,label,'Repeat a deed you remember.',()=>{
      c.log(words)
      wake(c,ability)
    })
  }
  rite('PinOfKings','Read the articles aloud','oath',f.treaty,'I put my thumb next to each of the names on the old treaty. The pin pricks each time I come to the end of a line.')
  rite('Word','Read the survey','vision',f.scored.includes(n),'I read my own writing on the underside of the stone. It seems to be written by someone very young.')
  rite('Fly','Read the survey','vision',f.scored.includes(n),'Each line of the old survey comes out bold and clear under the wings.')
  rite('Gown','Remember the last beast','beast',f.kills.length+f.paroles.length,'I kneel and listen. The beating in the fabric slows as I put my face against the wall.')
  rite('Claw','Remember the last beast','beast',f.kills.length+f.paroles.length,'I feel for the tooth marks in the tender part of my hand.')
  rite('Hook','Remember a blow','duel',f.kills.length+f.paroles.length,'I go through the last encounter carefully in my head.')
  rite('Hands','Name the dead','mercy',f.buried.length,'I read the names and the descriptions of the nameless.')
  rite('Hoof','Trace a breach','break',Object.keys(f.breaches).length,'The half horse puts a foot through the old gap. On the other side the weight comes down.')
  if(n===78)g('dawn','Greet the first sunrise','Wake a relic of the last battle.',()=>{
    wake(c,'dawn')
    c.log('I watch long enough to see a green blade force its way through the turf.')
  })
}
export function kits(c,add) {
  const f=c.f,n=here(c)
  const g=section(add,'Equipment')
  if(f.panel==='pack') {
    g('hood',f.hood?'Lift the lamp hood':'Hood the lamp','Conserve fuel. Darkness is dangerous.',()=>{
      f.hood=!f.hood
      c.log(f.hood?'The wick folds into the dark.':'The wick shows through a little panel of horn.')
    },{hours:0})
    for(const [k,u] of [['ctOil',16],['oil',12],['ctFlax',5],['deepPitch',18],['afterCandle',24]])if(c.state.bag[k])g('fuel'+k,'Light '+c.item(k).name,'Add '+u+' lamp turns up to 36. Open the hood.',()=>{
      f.light=Math.min(36,f.light+u)
      f.hood=false
      c.log('At first my hand makes a little circle of shadow. Then the flame comes up clean.')
    },{hours:0,cost:{[k]:1}})
    g('quiet','Spend a pinch of starlight','No hazard damage during the next crossing, even in the Lower Sky.',()=>{
      f.quiet=true
      c.log('Around my toes a loop of cold fire. The next step is safe.')
    },{hours:0,cost:{ctLime:1},disabled:f.quiet?'Already protected':''})
    if(f.pressure)g('calm','Chew smokewort','Lower Dread by six.',()=>{
      pressure(c,-6)
      c.log('For a few moments my mouth belongs to someone less frightened than I am.')
    },{cost:{ctMoss:1}})
    return
  }
  if(f.panel==='cache') {
    if(f.scored.includes(n)) {
      const resource=atlas[n][3]
      g('sift','Sift for '+c.item(resource).name,'Another sample. +2 Dread, or +1 with dig 2.',()=>{
        c.give(resource);pressure(c,c.trait('dig')>=2?1:2)
        c.log('I work the old layers over a piece of sacking. Another '+c.item(resource).name+'.')
      },{hours:2})
    }
    const plans=[
      ['ctPick',{wood:1,ore:1},1,'I heat the head and let it cool on the haft.'],
      ['ctLine',{rope:1,ctPin:1},1,'The knot holds with my weight on it.'],
      ['ctBoats',{wood:1,cloth:1,oil:1},1,'I feel for draughts with a wet hand and daub the last holes shut.'],
      ['ctLime',{ctSlate:1,ctGlass:1},3,'The two powders stick together in the bowl. In the middle a bright point of light.'],
      ['ctGuard',{ctBlock:1,wood:1,ctFlax:1},1,'The oldest design is a moving piece of wall.'],
      ['ctSpike',{iron:1,ctFlint:1},1,'The edge casts little white stars off the sharpening stone.'],
      ['ctWrap',{cloth:1,ctRoot:1,salt:1},1,'I pack a little hay into the toes where the water gets in.'],
      ['ctMoss',{herb:1,ctRoot:1},2,'I lay the roots under a carpet of dark leaves.'],
      ['ctOil',{fish:1},2,'The fat comes away in a single thick sheet.']
    ]
    for(const [k,cost,count,line] of plans) {
      const t=c.item(k)
      if(c.has(k)&&t.slot)continue
      add('make'+k,'Make '+t.name,{group:t.slot?'Field kit':'Refills',cost,hours:c.rank('craft')>=3?1:2,hint:count+' × '+t.desc},()=>{
        c.give(k,count);c.log(line);c.xp('craft')
      })
    }
  }
}
export function workcamp(c,add,field) {
  const n=here(c),f=c.f,g=section(add,'Refuge')
  function markRefuge(){
    put(f.camped,n)
    if(f.camped.length>=5)c.mark('rest','Kept five houses in the Long Funeral')
  }
  if(camp(f,n)) {
    g('sleep','Sleep behind a closed door','Restore health, clear Dread, refresh bandages and keep at least 12 lamp turns.',()=>{
      extinguish(c)
      c.log('For a long time I lie with the cord between my fingers. I wake with an empty hand.')
    },{hours:6})
    if(on(c,'Oar'))g('feed','Serve the long spoon','Full recovery in one hour.',()=>{
      extinguish(c)
      c.log('There is enough for everyone. A little circle on the floor where the pot stood is warm through the night.')
    },{cost:{fish:1}})
    if(!f.camped.includes(n))g('name','Mark a refuge','Record this room for returning to the sky.',()=>{
      markRefuge()
      c.log('I write a name on the warm inside of the door.')
    })
  } else g('cot','Build a permanent refuge','Stops all terrain damage in this room. Sleep here for light and quiet.',()=>{
    fort(f,n).cot=true
    markRefuge()
    c.log('I dry the floor, close the cracks and make a low door that I can bar from inside.')
    c.xp('craft',3)
  },{hours:3,cost:{ctBlock:2,wood:1,cloth:1}})
  if(!f.forts[n]?.filter)g('filter','Fit a charcoal screen','Filter fumes for you and for caravans.',()=>{
    fort(f,n).filter=true
    c.log('For a while the room smells of a wet dog. Then the air clears.')
  },{cost:{ctCoal:1,cloth:1}})
  if(!f.forts[n]?.walk)g('walk','Lay a raised path','Negate water damage. Barges can use the rollers on dry land.',()=>{
    fort(f,n).walk=true
    c.log('I grease each log with the tallow left on my hands.')
  },{cost:{wood:c.rank('craft')>=3?1:2}})
  if(!f.forts[n]?.garden)g('garden','Plant a walking root','Gather herbs in light or water.',()=>{
    fort(f,n).garden=true;wake(c,'grow')
    c.log('The little tendrils take hold of the place where my fingers have been.')
    c.xp('wild')
  },{cost:{ctRoot:1}})
  else if(field[n].sun||field[n].water)g('harvest','Shake the walking root','Two herbs and a bite of smokewort.',()=>{
    c.give('herb',2);c.give('ctMoss')
    wake(c,'grow')
    c.log('I coax each foot from the crack and put it back when I have finished.')
  },{hours:3})
  g('shout','Call down the stair','Wake sound relics. +1 Dread.',()=>{
    wake(c,'voice');pressure(c,1)
    c.log('Somebody gives the call back in a voice almost like mine.')
  })
}
