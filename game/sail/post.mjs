import {charts,compass,pulse,launch,home,open,swell,reefs,scoreLine} from './packet.mjs'

// Accessed on the Magpie. The installed paper drive comes from either
// regatta:play or regatta:echo (item regattaReel) or seven local seals.
// sail:packet lends sailPilot for keelball. sail:show brings back the line
// boats. sail:post and sail:night are the two charter milestones.
export const service=()=>({atDesk:false,chart:'',path:[],brake:0,best:{},drum:false})
const ports=['E3','D2','E5','B1','C4','A3','A5']
const seals=g=>ports.filter(k=>g.best[k])
const turn=['as called','right','opposite','left']
const routeText=r=>r.slice(2).join(' then ')
const chapters={
  E3:[
    'A brass mouse runs off your chart and straight over the gunwale. There’s a knock at the waterline. An elderly lady in a pilot coat, with her boat alongside, holds the mouse up by its tail. “There’s the pilot of the east packet. Now where’s my other one?”',
    'Pilot Boll puts a penny, heads up, in each little boat. “Both to land dry, please. Those are my references.”',
    'Two pennies arrive in cloth envelopes, both dry. One has been polished. Boll gives you the first mouse, who is called Mrs Hay. The price of a passenger licence in each of the ports is one good run. Get two and they’ll sling the Magpie between them on a moving line.'
  ],
  D2:[
    'The school has been trying to take a photograph since Wednesday. The children who can’t glide have to walk around the long way and by then the sun has gone.',
    'Pick up the children, collect their shoes, take the teacher’s head out of his hands. Two of these boats will have to exchange islands.',
    'The picture arrives in a stiff envelope. On the back in an adult hand are twenty-six names. Every one has been corrected in the same red crayon. Boll picks out a gap in the front row. “That’s for me. I promised I’d come back when I was tall enough for the camera.”'
  ],
  E5:[
    'Thirty potters on a beach and not one piece of broken pottery. Boll is very impressed. “Watch where you put your feet,” says a potter. The whole beach is one piece of pottery.',
    'Send for a glazier in a pair of felt slippers. The vents kick north every third stroke. Call at both stops in order.',
    'The glazier puts on the slippers and walks slowly to the edge of the world. Crouches. Makes a single scratch. The beach comes to pieces in neat six-inch tiles. Everybody cheers. The potters wade out to stack them.'
  ],
  B1:[
    'There’s a small pavilion halfway up the column of basalt. Boll waves. A hand appears at the window, one finger up. “Come up one stair each time, he said. I thought that meant he wanted me to go away.”',
    'Take a winding key out for a spin and bring it back to King’s Wick. Watch for the west and east swell. The other boats only need to go one way.',
    'The keeper turns the key. Slowly the entire staircase lifts a step. The pavilion comes down to meet you. Boll and the keeper sit for an hour with their feet dangling in space. Neither speaks. Afterwards she says, “That’s our longest conversation.”'
  ],
  C4:[
    'There’s a parcel for the last house in the street. The postman has been chasing it since dawn. There are leaves on his hat.',
    'Watch the tide. The packet boats float right over the reefs on even strokes. If caught above one when it dries, they can still leave it.',
    'A wedding cake in a stiff pyramid of boxes. The family tips the whole pier on its side so the postman can sit down. When he takes off his hat you can see that the leaves are growing out of it.'
  ],
  A3:[
    'Something in the water can read. You see the long white side of an eye pass under the address label on the largest parcel.',
    'Take the heavy boat north first, then east. There’s a reason the address of the island has never been more exact than A3.',
    'Boll dips a quill in the foamy wake and lets the water move her arm. When she holds the sheet up to dry there’s an address in a great looping hand. No town or port. Only an instruction to keep going until the water under you gets dark.'
  ],
  A5:[
    'The landlord of the upside-down inn hands you a dripping bag. “Letters from the previous tenants.” Someone has made a nest of the stamps.',
    'Four packets. The blind bag must come back to the Anchorage after calling at Long Acre. The others are free to tie up as they arrive.',
    'For years the inn has been sending undeliverable letters to itself. The last envelope contains a bill for twenty-three years of board for a single passenger. There’s a description. Sharp nose, brass feet. Mrs Hay has a very small room upstairs.'
  ],
  play:[
    'A boatload of athletes from Lorn has arrived to play on the sea. They are lying very still on the floor of the boat.',
    'Boll will cut the tickets if you’ll run the boats. Three sections of a model theatre have to be playing at the same time, on different islands. Don’t mix up the audiences.',
    'The last night of the tour the wings come off in a gale. For a few seconds every audience on the water can see every other audience. Someone waves, someone waves back and suddenly there’s cheering all the way from here to the Navel.'
  ],
  dark:[
    'Seven licences. All the mice in a ring on the deck. A letter from the bottom of the sea in the middle of them. The front is still wet. The back says RETURN.',
    'Deliver the letters sent to sea. Four crews in pairs of slippers, eight calls, no shore to follow. Watch the swell. It starts north.',
    'There’s a knock on the keel. Boll makes you wait. A second knock, a third. Then, in a tiny space in the planking, the brass nose of a mouse. Behind her nine more, each with a sack of letters. All the little pilots who went overboard before Boll learnt to put wax in the joints. They’ve been down there working all this time.'
  ]
}
function afterword(c,k){
  const f=c.f
  if(k==='A3')return f.end==='escape'?'From the flotilla comes an answering wave of branches. The children have got the miniature whale to swim at last.':f.end==='accord'?'The calves know that handwriting. They follow the packet all the way home.':f.end==='orchard'?'Two pear growers sign for the island. The great eye closes before they can finish.':'Boll says the keeper at B1 knows how to reach the addressee.'
  if(k==='A5')return f.verdict==='public'?'The reserve have made up the room. The door has her rank in brass letters.':f.verdict==='sealed'?'The navy have paid the bill in full. There is a curious little pile of grey ash on the pillow.':'The pay chest is still a subject on which the landlord has nothing to say.'
  if(k==='D2'&&f.yards?.includes(k))return 'The flying school sends a group portrait taken from above. The whole island has combed its hair.'
  if(k==='play')return c.done('regatta:both')?'Old Hen writes on the bill. “Both houses, first time they’ve seen each other. Well played.”':'A green-capped puppet bows towards Lorn. Take the spare rudder to the baths at Nine Nails.'
  return ''
}
const manual='Cut a strip before launching. One signal moves every packet one square. Right and left turn YOUR signal a quarter turn. Right of north is east. Left of north is west. Opposite means south.\n\nEdges and exposed reefs stop a boat. Two boats trying to share a square both stop. They can trade places. A swell then moves all boats one more step. Every stop counts when touched, even before the swell. Boats disappear at their last stop.\n\nWind back as much as you like. Only sending the strip takes time. Leave the table to keep sailing. Your strip waits.'
const card=(chart,boats)=>boats.map(({at,leg},i)=>{
  const r=chart.routes[i]
  return (i+1)+'. '+(at?at+' → '+r.slice(leg).join(' then ')+' · '+turn[r[1]]:'home')
}).join('\n')
export function postScene(c){
  const g=c.f.post
  if(!g.chart){
    const s=seals(g)
    return c.f.p+' · Packet table · '+s.length+' of seven licences'+(s.length?' ('+s.join(', ')+')':'')+'.\n'+(!s.length?'Try the two pennies. Then take the Magpie to the other ports for their local runs.':'Run local trials at each landing. The sling carries the Magpie between licensed ports, freight aboard.')+(g.drum?' Two-house drive fitted.':'')
  }
  const b=charts[g.chart],n=g.path.length,boats=launch(b,g.path)
  const sea=t=>(open(b,t)?'reefs covered':'reefs block')+(swell(b,t)==='-'?'':', swell '+swell(b,t))
  return b.name+' · '+(home(boats)?'ready to send':'stroke '+(n+1)+' · '+sea(n)+(b.flood||b.swells?' · next '+sea(n+1):''))+
    '\n'+card(b,boats)+'\nA–E west to east, 1–5 north to south. Reefs '+reefs.join(' ')+'.'+
    (g.brake?' Packet '+g.brake+' skips the next stroke, still takes swell.':'')+(n?'\n'+g.path.join(' '):'')
}
function send(c){
  const f=c.f,g=f.post,k=g.chart,n=g.path.length,last=g.best[k]
  if(!last||last>n)g.best[k]=n
  g.chart='';g.path=[];g.brake=0
  if(last){
    if(last>n){c.give('coin',2);c.log('A new short run of '+n+' strokes. Boll pays two coin for the saved paper.')}
    else c.log('The packet clocks tick down. Your shortest strip is still '+last+' strokes.')
    return
  }
  c.give('coin',k==='dark'?24:7)
  c.xp('lore',2)
  c.log(chapters[k][2]+' '+afterword(c,k))
  if(k==='E3'){
    c.give('sailPilot')
    c.mark('packet','Sent the penny packets')
    c.log('Mrs Hay likes a game of keelball. Show her at Nine Nails in Lorn. Try another packet table at any port.')
  }
  if(k==='play'){c.mark('show','Floated the two-house theatre');c.give('sailVane')}
  if(k==='dark'){c.mark('night','Brought up the lost undersea post');c.give('sailMice')}
  if(seals(g).length===7&&!c.done('sail:post')){
    c.mark('post','Licensed the seven packet landings')
    g.drum=true
    c.log('All seven landing stamps. Boll fits an extra paper drive. You can now skip a stroke for one packet at a time. At the bottom of the box there’s one undelivered letter.')
  }
}
function cut(c,add){
  const g=c.f.post,b=charts[g.chart],boats=launch(b,g.path),t=g.path.length
  if(home(boats)){
    add('packetSend','Launch the packets · '+t+' strokes',{group:'Paper drive',hint:'First delivery pays '+(g.chart==='dark'?24:7)+' coin. Improve an old strip for two.'},()=>send(c))
  }else{
    for(const d of compass){
      const strip=d+(g.brake||''),dest=pulse(b,boats,t,strip)
      add('packet'+d,'Signal '+d+' · '+scoreLine(dest),{group:'Paper drive',hours:0,disabled:t>=40?'Paper full. Back up or start again.':''},()=>{
        g.path.push(strip);g.brake=0
        const landed=dest.flatMap(({leg},i)=>leg>boats[i].leg?[i+1]:[])
        c.log(landed.length?'Bell for '+landed.join(' and ')+'. Stop reached.':'A hole in the paper. The little boats turn.')
      })
    }
    if(g.drum)boats.forEach(({at},i)=>{
      if(!at)return
      add('holdPacket'+i,(g.brake===i+1?'Release':'Skip a stroke for')+' packet '+(i+1),{group:'Two-house drive',hours:0},()=>{
        g.brake=g.brake===i+1?0:i+1
        c.log(g.brake?'The idle feed is on packet '+g.brake+'.':'The two feeds turn together again.')
      })
    })
  }
  if(t){
    add('packetUndo','Wind back one signal',{group:'Pilot',hours:0},()=>{g.brake=0;c.log('Lifted '+g.path.pop()+'.')})
    add('packetReset','Cut a fresh strip',{group:'Pilot',hours:0},()=>{g.path=[];g.brake=0;c.log('Every boat goes back to its starting mark.')})
  }
  add('packetHelp','Read the pilot’s card',{group:'Pilot',hours:0},()=>c.log(manual))
  add('packetStop','Put this trial away',{group:'Pilot',hours:0,hint:'Discard this attempt. Keep all licences.'},()=>{g.chart='';g.path=[];g.brake=0;c.log('The practice strip goes into the stove.')})
}
export function entrance(c,add,ports){
  const f=c.f,g=f.post
  if(!ports[f.p]||f.p!=='E3'&&!g.best.E3)return
  add('packet','Open the packet table',{hours:0,group:'On deck',hint:g.best.E3?'Cut clockwork courses or take the packet sling.':'Find the brass mouse. Pilot two little boats with one compass.'},()=>{
    g.atDesk=true
    c.log(g.chart?'The strip is just as you left it.':g.best.E3?'Boll gets out the brass ships.':chapters.E3[0])
  })
}
export function post(c,add,places,arrive){
  const f=c.f,g=f.post
  if(g.chart)cut(c,add)
  else{
    const s=seals(g)
    const available=[f.p]
    if(s.length>=3||g.best.E3&&c.done('regatta:strip'))available.push('play')
    if(s.length===7)available.push('dark')
    for(const k of available){
      const b=charts[k]
      add('packet'+k,b.name+(g.best[k]?' · best '+g.best[k]:''),{group:'Clockwork post',hours:0,hint:b.routes.map(r=>r[0]+' to '+routeText(r)).join(' · ')},()=>{
        g.chart=k;g.path=[];g.brake=0
        c.log((k==='E3'?'':chapters[k][0]+' ')+chapters[k][1]+(k==='E3'?' Each signal moves both. Packet 2 turns your call right, so north sends it east. A blocked boat stays put.':''))
      })
    }
    if(!g.drum&&c.state.bag.regattaReel)add('packetDrum','Fit the two-house drive',{group:'Clockwork post',hours:0,hint:'Skip one boat in each order. Keep the drive.'},()=>{
      g.drum=true;c.log('Boll fits the paper drive from Nine Nails. “Look here, you can rest one engine without stopping the rest.”')
    })
    if(s.includes(f.p))for(const p of s)if(p!==f.p){
      const fast=f.yards?.includes(p)&&f.yards.includes(f.p)
      add('sling'+p,'Sling to '+p+' · '+places[p][0],{group:'Packet sling',cost:c.state.bag.regattaBag?{}:{coin:2+f.hold.length},hours:fast?1:2,hint:'Safe, with freight. No water needed. Two improved yards cut the journey to one hour.',disabled:f.towline?'Deliver or release your tow first.':''},()=>{
        g.atDesk=false
        c.log('Webbing closes under the keel. The Magpie slides between the lines at the speed of a gull.')
        arrive(c,p)
      })
    }
  }
  add('packetOut','Return to the Magpie’s deck',{hours:0,group:'Pilot',hint:g.chart?'Keep the strip.':''},()=>{g.atDesk=false;c.log('You close the lid on the pilot box.')})
}
