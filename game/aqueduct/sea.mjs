// Lake trips take a snapshot at launch. Weather, crew and water level may
// change ashore without invalidating a crossing. No timed background turns.
// aqueduct:casement opens the second road via Candle Fen. The fourth house
// ultimately anchors here (:sky), at the marsh (:home) or at neither (:run).
const routes={
  knock:{
    name:'A light in the window',path:['B2','F2'],limit:13,
    hint:'Collect the mail at Bell Buoy. Knock on the house door.',
    notes:['A borrowed basket floats at the buoy. Inside it, seven years of unopened letters, the last in a child’s hand.'],
    end:'The woman at the door takes the letters one by one. As she reads them she gets younger. It takes a moment to understand that she is coming out of a stoop.\n\n“Nell Freight. My wife carried the post in Low Street. Where are we?”\n\nHer wallpaper is yellow and her best knife is tied to the table. For seven years a whole house has drifted above Twelve Towers, taking in water and getting rid of it through a window somewhere in Candle Fen. Nell gives you the small inner frame. Find the old slip on Low Street.'
  },
  mother:{
    name:'The journey downstairs',path:['F2','A4'],limit:14,hi:1,
    hint:'Nell wants to step out onto a street. No more than walking speed on the final approach.',
    notes:['Nell comes out in her good coat. It has been let out twice at the waist. She sticks her hands in her pockets so you won’t see them shake. Come into A4 with at most one step of speed in total.'],
    end:'Nell stands for a long time on the landing with her hand on a projection of rough stone. “Would you have a minute?” she asks. You stand with her for the best part of an hour.\n\nShe has dreamed of catching the little boat from Candle Fen and going home to the foot of the steps. Now she wants to buy a ticket. At her feet, inches from real ground, a grasshopper is trying to climb her skirt.'
  },
  chain:{
    name:'A chain for the roof',path:['B6','D4','G5'],limit:18,lo:2,
    hint:'Pick up the chain, thread the eye in mid-lake and take it to the far wall. Heavy from B6.',
    notes:['The chain is wound round a grooved tree stump. Under it a few large white worms are making a passable effort at a second chain. The skiff can move at most one square along each axis while towing.','The eye is a stone circle. You put a loop of the chain through the hole and pull it over the boat, first over your head and then over your feet.'],
    end:'Tace knocks the last pin in with a boot. In every window of Twelve Towers you can see the same thin line stretched across the sky, trembling with the weight of a two-storey house. The roof has an anchor.'
  },
  latch:{
    name:'The door on the water',path:['G5','C1','F2'],limit:19,hi:1,
    hint:'Take a glassworker out to the exposed latch and back to Nell’s door. No jets on this delicate trip.',
    notes:['The glassworker holds out her case. With a penknife she has cut a hole in the side so the large pair of dividers can breathe.','At C1 there is a hole cut in the water with the precision of a keyhole. From one side it smells of rushes. From the other, a room where bread is baking.'],
    end:'The glassworker slips a little brass arm onto the casement. You can now shut the door from either side. It is the first time in many years that anyone has been able to shut out the wet. A route to the reeds is possible.'
  },
  choir:{
    name:'The eels in the parlour',path:['D7','B2','C1','A4'],limit:23,lo:2,
    hint:'Help the mothers escape before their young hatch. Call at four stops without dropping anchor.',
    notes:['An empty copper pot comes up from very deep water. A minute later a second appears. Each has a sleepy eel coiled up under the lid.','The bell rings in the water. Everything inside the skiff goes briefly white, including the insides of your hands.','You point out the hole. One of the mothers knocks on the surface with her nose. Whatever answers from the other side makes her turn back. Take them down to A4.'],
    end:'They will not go home without their young. Together you tip the pots into the nursery tank under the stair. Tiny scraps of wet moonlight cling to your fingers.\n\nA fresh generation of eels will swim between the two towns if you let the house travel. You keep a moon-glass compass.'
  },
  race:{
    name:'The four corners cup',path:['G1','G7','A7','A1','A4'],limit:27,
    hint:'Touch the corners clockwise and come home. A visiting champion has set a time of 19 strokes.',
    notes:['A white handkerchief flutters over the roof.','You turn the second buoy to a great noise of trampling feet.','Looking down is suddenly a bad idea.','There it is again. The little flight of wet steps, the top one occupied entirely by the dog.'],
    end:'Fern catches the painter in her teeth. In the full length of the sky there are people hanging out of windows, stamping and clapping. Someone on a roof gives you the two fingers.'
  }
}
const landmark={A4:'Stair',B2:'Buoy',F2:'House',B6:'Tree',D4:'Eye',G5:'Wall',D7:'Pots',C1:'Latch'}
const oars={north:[0,-1],south:[0,1],east:[1,0],west:[-1,0],coast:[0,0]}
const names={north:'Pull north',south:'Pull south',east:'Pull east',west:'Pull west',coast:'Coast',brake:'Drop anchor',veer:'Turn back',haul:'Haul on the winch'}
const code=(x,y)=>'ABCDEFG'[x]+String(y+1)
const loc=s=>code(s.x,s.y)
const velocity=(x,y)=>(x?Math.abs(x)+(x<0?'W':'E'):'')+(y?Math.abs(y)+(y<0?'N':'S'):'')||'still'
const limit=(n,k)=>Math.min(k,Math.max(-k,n))
export function skiff(k,f,c){
  const web=!!c.state.bag.fenKeel
  return {k,x:0,y:3,u:0,v:0,index:0,t:0,level:f.lake,
    max:routes[k].limit+(f.wind||0)+(c.state.bag.fenBoat||c.trait('sail')>=2?2:0),
    jets:k==='latch'||!f.jets?{}:f.jetMap||{},shoe:web,winch:f.turns>=1?1:0}
}
export function reefs(s){
  return [['C2','F5','D3','C6','E6','F3'],['C2','F5','D3','C6'],['C2','F5'],[]][s.level]
}
export function permitted(s){
  return [...Object.keys(oars),...(s.k!=='choir'&&(s.u||s.v)?['brake']:[]),...(s.shoe&&(s.u||s.v)?['veer']:[]),...(s.winch&&s.index>0?['haul']:[])]
}
export function pull(s,key){
  const t={...s,t:s.t+1},mission=routes[s.k],at=loc(s)
  const [jx,jy]=s.jets[at]||[0,0]
  const cap=s.k==='chain'&&s.index?1:2
  if(key==='brake')t.u=t.v=0
  else if(key==='veer'){t.u=-s.u||0;t.v=-s.v||0}
  else if(key==='haul'){
    const dest=mission.path[s.index]
    t.u=limit(dest.charCodeAt(0)-65-s.x,cap);t.v=limit(Number(dest[1])-1-s.y,cap)
    t.winch=0
  }else{
    const [dx,dy]=oars[key]
    t.u=limit(s.u+dx+jx,cap);t.v=limit(s.v+dy+jy,cap)
  }
  t.x+=t.u;t.y+=t.v
  if(t.x<0||t.y<0||t.x>6||t.y>6)return {error:'Over the edge.'}
  if(reefs(s).includes(loc(t)))return {error:'Rocks at '+loc(t)+'.'}
  if(loc(t)===mission.path[t.index]){
    if(s.k==='mother'&&s.index&&Math.abs(t.u)+Math.abs(t.v)>1)return {error:'Too fast to land Nell.'}
    t.index++;t.u=t.v=0
  }
  return {t}
}
function tideText(r){return r.lo?'Lake '+r.lo+'–3':r.hi!=null?'Lake 0–'+r.hi:'Any level'}
const clear=(s,k)=>s.reached[k]
function jobs(f){
  if(!clear(f,'knock'))return ['knock']
  return ['mother','chain','latch','choir'].filter(k=>!clear(f,k)).concat(['race'])
}
function routeLine(s){
  const r=routes[s.k]
  return r.path.map((p,i)=>(i<s.index?'✓ ':i===s.index?'→ ':'')+p+(landmark[p]?' '+landmark[p]:'')).join(' · ')
}
export function seaScene(c){
  const f=c.f,s=f.trip
  if(!f.open)return 'Behind a little locked door there is a sound like a tide. Tace keeps the key until you have served all four streets at two bells.'
  if(!s){
    const j=Object.entries(f.jetMap||{}).map(([k,v])=>k+' '+velocity(...v)).join(', ')
    return [
      'Lake '+f.lake+'/3 · '+(f.jets?'jets on '+(j||'(no pressure)'):'jets off')+' · '+(f.wind||0)+' extra strokes from the last service. '+(f.turns?'A shaft turn gives a winch pull after the first stop.':''),
      'At the Water Table set the gate under porters. Fill uses a spare clear measure, a burst raises the lake too. Drain sends water to Steps. A horse wheel on Basket Row can move it here.',
      f.reached.knock?'The family on the water · '+(f.end?ending[f.end].after:'Land Nell, then recover the chain or the latch to choose a home for the house. Both and the eels open a third way.'):'Tace has the short end of a long rope. “Suppose the sailors who went over the falls all those years ago are still falling. Do you suppose they get hungry?”',
      f.best?'Cup record '+f.best+' strokes.':''
    ].filter(Boolean).join('\n\n')
  }
  const r=routes[s.k]
  return [
    r.name+' · '+(s.max-s.t)+' strokes left · level '+s.level+'. '+routeLine(s),
    'At '+loc(s)+' · motion '+velocity(s.u,s.v)+'. Grid A–G west to east, 1–7 north to south. Rocks: '+(reefs(s).join(', ')||'none')+'.'+(Object.keys(s.jets).length?' Jets: '+Object.entries(s.jets).map(([k,v])=>k+' '+velocity(...v)).join(', ')+'.':''),
    'Each pull changes your speed by one before you move. Keep speed between strokes. Only landing squares count. Landing on your next stop moors you automatically. '+(s.k==='chain'&&s.index?'Heavy chain caps speed at 1 per axis.':'Speed caps at 2 per axis.')+' '+r.hint
  ].join('\n\n')
}
function land(c,s){
  const f=c.f,k=s.k,r=routes[k]
  f.reached[k]=true;f.trip=null
  c.log(r.end)
  if(k==='race'){
    if(!f.best||s.t<f.best)f.best=s.t
    c.log('Run '+s.t+' · best '+f.best+'.')
    if(s.t<19&&!f.cup){
      f.cup=true;c.give('coin',15);c.mark('cup','Beat the champion above Twelve Towers')
      c.log('The champion lets you keep the purse of fifteen coin. The silver cup, she explains, is in use as a bailer.')
    }
  }else{
    c.xp('wild',2);c.give('coin',4)
    if(k==='knock'){c.mark('casement','Knocked at the fourth door of Low Street');c.give('aqueductFrame')}
    if(k==='choir'){c.give('aqueductGlass');c.mark('nursery','Ran a nursery above the rain')}
    if(k==='chain'){f.shell=true;c.log('The same light shell that holds the chain now makes a pipe that loses no head.')}
    if(k==='latch'){f.iris=true;c.log('The brass catch gives you the pattern for an iris valve.')}
  }
}
const ending={
  sky:{
    label:'Make the house a reservoir',hint:'Needs the chain. Open a fourth source of clear water at H10.',
    text:'Nell signs the roof over to the town and keeps the two floors beneath it. For the first time since the Reversal she invites guests for the night. Rain falls without a sound on the moss laid up there by the carriers. In the morning the house has sunk a little lower and the cups at Cradle are full.',
    after:'Nell keeps a guesthouse in the sky. The Roof supplies four clear measures.'
  },
  home:{
    label:'Bring the house down to the fen',hint:'Needs the latch. The post family joins as a third carrier crew.',
    text:'The front door is open to Low Street. At the kitchen table Nell is peeling an apple with the best knife. It is the first thing she ever did there. Behind her the house settles into its old ruts. The whole of the street has turned out to watch. For a moment the air smells of smoke and the hot fruit trees of home.',
    after:'A third crew carries mail and water between Low Street and the cliff.'
  },
  run:{
    label:'Put the house on the eel run',hint:'Needs chain, latch and nursery. Each service recovers two clear measures for the barrel.',
    text:'The movers take the chimney down and put it up at the other end. There. It is a ship. On the first crossing Nell brings up an entire garden, with the birds still in it. The eel mothers come in her wake. On the return she takes down a load of children who have never seen the sea.',
    after:'The house voyages with the eels. Two fresh measures join the reserve every bell.'
  }
}
export function sea(c,add){
  const f=c.f,s=f.trip
  if(!f.open)return
  if(s){
    for(const k of permitted(s)){
      const {t,error}=pull(s,k)
      add('oar'+k,names[k]+(t?' · '+loc(t)+' '+velocity(t.u,t.v):''),{hours:0,group:'Skiff',disabled:error,
        hint:t?.index>s.index?'Make the stop at '+loc(t)+'.':k==='haul'?'Spend your one winch pull toward the target.':k==='brake'?'Stay put and kill all speed.':k==='veer'?'Reverse speed on both axes.':'One stroke.'},()=>{
        if(k==='haul')f.turns=Math.max(0,f.turns-1)
        const r=routes[t.k]
        if(t.index===r.path.length)return land(c,t)
        if(t.index>s.index)c.log(r.notes[s.index])
        else c.log(loc(t)+' · '+velocity(t.u,t.v)+'.')
        if(t.t>=t.max){
          f.trip=null;c.log('A tug on the rope. The carriers reel you back to the stair. Try another course.')
        }else f.trip=t
      })
    }
    add('recall','Haul back to the stair',{hours:0,hint:'Abandon this crossing. Keep all completed trips.'},()=>{
      f.trip=null;c.log('Tace and the others wind you in by hand.')
    })
    return
  }
  for(const k of jobs(f)){
    const r=routes[k],v=skiff(k,f,c)
    add('launch'+k,r.name,{group:'Crossings',hours:1,hint:tideText(r)+' · '+r.path.join(' → ')+' · '+v.max+' strokes. '+r.hint,disabled:f.lake<(r.lo||0)||f.lake>(r.hi??3)?tideText(r)+' required.':''},()=>{
      f.trip=v;c.log('From A4 you can see all the way to G1, where water falls over the edge and comes up underneath. A thin rope runs out behind you.')
    })
  }
  add('jets',f.jets?'Cap the jets':'Open the pressure jets',{hours:0,group:'On the stair',hint:'P2 or more at a running tap adds a kick at its window. Inspect the list before launching.'},()=>{
    f.jets=!f.jets;c.log('Tace signals to the watch at each window.')
  })
  if(f.project[3]==='weir')for(const j of [-1,1])if(f.lake+j>=0&&f.lake+j<=3)add(j<0?'lower':'raise',j<0?'Drain one lake level':'Lift one lake level',{group:'On the stair',hint:'Use the horse wheel at Steps.'},()=>{
    f.lake+=j;c.log('The mare shakes her mane. The wet mark on the stair moves one step.')
  })
  if(f.reached.mother&&!f.end)for(const [k,e] of Object.entries(ending)){
    const r=f.reached
    add(k,e.label,{hours:3,group:'Nell’s decision',hint:e.hint+' Permanent. You can still sail every remaining crossing.',disabled:(k==='sky'?r.chain:k==='home'?r.latch:r.chain&&r.latch&&r.choir)?'':e.hint},()=>{
      f.end=k;c.log(e.text);c.xp('heart',3);c.mark(k,e.label)
    })
  }
  if(f.reached.knock&&c.items.fenWax&&c.state.flags.fen?.slipway)add('through','Step through to Low Street',{group:'On the stair',hint:'Use the door at the fourth slip.'},()=>{
    c.move('fenLane');c.log('The last step is soft with mud. You leave prints all the way up Low Street.')
  })
}
export function wake(f,d){
  f.wind=Math.max(0,d.served-3)
  f.jetMap={}
  const jets=[['B4',1,0],['E2',0,1],['C5',0,-1],['E4',-1,0],['D2',1,0],['E6',-1,0]]
  d.w.forEach((r,i)=>{
    const [key,...v]=jets[i]
    if(r.p>=2&&r.raw>0)f.jetMap[key]=v
  })
}
