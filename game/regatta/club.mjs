import {waters,hulls} from './pitch.mjs'

export const crew={
  pike:'Jorry',crab:'Din',gull:'Hen',dace:'Olive',bell:'Matel',flea:'Cask'
}
export const lineup=boats=>boats.map((h,i)=>(i+1)+' '+crew[h]+' ('+hulls[h][0]+')').join(' · ')
export const sides=[
  {name:'Small Nails',pitch:'pen',style:'rush',boats:['gull','gull','gull'],first:0,
    intro:'The bath children put their washing in the pockets of the life belts. The littlest one has three shirts on. She calls an order through cupped hands. You get to move first.',
    win:'The littlest Nail comes for a handshake and stays to wring the water out of your sleeve. “We get meat if you take the cup. Last year it was boiled eggs.”',
    lose:'A little girl hangs off your gunwale. “I’m sure you’d make a good bathman.”'},
  {name:'Black Puddings',pitch:'wash',style:'bash',boats:['pike','gull','crab'],first:0,
    intro:'The slaughtermen bring an ugly black pudding in a wooden cradle. Each time one of their boats hits somebody a man in a clean apron rocks it.',
    win:'The pudding comes over on a stretcher. A little knife for each of you. Din keeps hers. “I used to have to rent one of these off them. Sharpen it on my own time.”',
    lose:'There is a funeral procession for you. Three men carry a sprig of parsley solemnly out to the middle of the bridge and drop it.'},
  {name:'Wick Ends',pitch:'mill',style:'relay',boats:['crab','gull','bell'],first:1,
    intro:'“Watch the short boat,” says Hen. “That bell on the bow adds a yard to their reach.” The lamplighters put a taper to the wick on each mooring bollard. Off in the city every street goes briefly dark.',
    win:'The lamplighters float a little city of lights out between the boats. Matel wants you to see it from the bridge. From thirty feet up it’s your face. He has caught the ears particularly well.',
    lose:'Matel holds his lantern up for each of you in turn as you climb the slippery steps. For weeks afterward you see that hand in your dreams, always just above you.'},
  {name:'The Rent',pitch:'shoal',style:'guard',boats:['flea','dace','pike'],first:1,
    intro:'The owner of the Rent puts a stool on the footbridge, rests her chin on the rail and quietly eats a peach. She will move her head just four times. The buoys follow her eyes.',
    win:'The stool comes hurtling into the water. Cask catches it in the bow of his spring boat. “Mine now, I think.” He turns it over. There is a price under the seat.',
    lose:'From upstairs, a peach stone. It goes right where the goal was, a moment ago.'},
  {name:'Madder Silk',pitch:'lock',style:'rush',boats:['bell','pike','dace'],first:1,
    intro:'In the last two minutes before the gun, all the way along the bridge the dyers unroll their red silk. Wind takes it up into a single great lung. On the far bank old Siro takes off his spectacles to kiss his dog. Hen, watching, misses the salute.',
    win:'The bolt of silk comes down in the water. A moment of terrible thrashing and then the two ends rise, and under it six people, holding it up like the roof of a tent. Under here even Hen looks young.',
    lose:'The dyers hoist the cup up the stairs on a bolt of silk. Old Siro, red to the shoulders, turns from the crowd and bows to Hen so low his bald head touches his knees.'},
  {name:'Six O’Clock Bath',pitch:'eye',style:'relay',boats:['dace','bell','flea'],first:0,
    intro:'Six o’clock. Three geese come out of the building in a file. Three old men in swimming drawers come after. At the horn they fall forward into their boats with such ease you can see how long they’ve been doing this.',
    win:'One by one the men remove the silver teeth they had wagered and offer them to you. Hen makes you turn them down. “They’re the same three every year. You’ll only have to clean them.”',
    lose:'The geese are waiting on the slip. Your side gets bitten too. “They get like that if they sleep in.”'}
]

export function dressingRoom(c,add){
  const f=c.f
  const seats=f.line
  const pick=f.seat
  const group='Call up a player'
  if(pick>=0){
    for(const h of f.hired)if(h!==seats[pick]){
      const i=seats.indexOf(h)
      add('use'+h,(i<0?'Bring in ':'Switch with ')+crew[h]+' · '+hulls[h][0],{hours:0,hint:hulls[h][1],group},()=>{
        const off=seats[pick]
        if(i>=0)seats[i]=off
        seats[pick]=h
        f.seat=-1
        c.log(crew[h]+' takes number '+(pick+1)+'. '+crew[off]+(i>=0?' pulls on number '+(i+1)+'.':' takes the bench.'))
      })
    }
    add('keep','Keep this side',{hours:0,group},()=>{f.seat=-1;c.log('Shirts back on.')})
    return
  }
  seats.forEach((h,i)=>add('seat'+i,'Change '+(i+1)+' · '+crew[h]+' ('+hulls[h][0]+')',{hours:0,group:'Starting three',hint:hulls[h][1]},()=>{
    f.seat=i;c.log('Who gets the '+(i+1)+' shirt?')
  }))
  add('name','Name the club',{group:'Starting three',hours:0,input:{label:'Name on the washing bag',initial:f.club,limit:26}},answer=>{
    f.club=answer||'Bath House'
    c.log('Jorry goes over the name in chalk on a swatch of linen. “I’ll get it on a curve.”')
  })
  if(!f.hired.includes('dace')){
    const free=c.state.bag.angCompass||c.done('sail:inquest')||c.rank('heart')>=3
    add('olive','Find Olive a relief shift',{hours:free?1:4,group,hint:(free?'A friend can help. ':'Cover the baths yourself or enlist a Warden, naval reserve or Heart 3. ')+hulls.dace[1]},()=>{
      f.hired.push('dace')
      c.log((c.state.bag.angCompass?'Olive sees the brass rose. The river wardens send a clerk who knows all the bathers by their laundry marks.':c.done('sail:inquest')?'A former torpedo groom comes in to help. The baths are spotless when she leaves.':free?'You get fifteen people on the rota in half an hour.':'You scrub bottoms. Boat bottoms for an hour and copper bath bottoms for three.')+' Free at last, Olive walks into the water in her trousers and sets off at a steady pace to tow her little Dace down to the bridge. The pace never varies. Give her a shirt here.')
    })
  }
  if(!f.hired.includes('bell')&&f.won.includes(2)){
    add('matel','Sign Matel and his Bell',{group,hint:hulls.bell[1]},()=>{
      f.hired.push('bell')
      c.log('“Our lot sign with whoever beats us. Keeps the tricks circulating.” Matel insists on paying his own dues. Three pennies, on a hairpin through their middles. Give him a shirt here.')
    })
  }
  if(!f.hired.includes('flea')&&f.won.includes(3)){
    add('cask','Help Cask cut down the stool',{group,hours:c.rank('craft')>=2?1:2,hint:hulls.flea[1]},()=>{
      f.hired.push('flea')
      c.log('An oak stool in the hands of a determined cooper makes three good springs and a terrible whistle. Cask lets his old boss know by way of a little tune, then brings his Flea round. Give him a shirt here.')
    })
  }
  add('out','Back to the slip',{group:'Starting three',hours:0},()=>{f.room=false;c.log('The three go out to the boats.')})
}
export function clubScene(f){
  const seats=lineup(f.line)
  if(f.room)return 'Your '+f.club+' skiffs. Number 1 at A2. Number 2 at B1, taking your kickoffs. Number 3 at C2.\n'+seats+'\nReserves · '+(f.hired.filter(h=>!f.line.includes(h)).map(h=>crew[h]+' ('+hulls[h][0]+')').join(', ')||'none yet')+'.'
  const next=f.won.includes(4)?'You hold the cup.':f.won.includes(1)&&f.won.includes(2)&&f.won.includes(3)?'Take on Madder Silk for the cup.':
    'For a shot at the cup beat '+[1,2,3].filter(i=>!f.won.includes(i)).map(i=>sides[i].name).join(', ')+'.'
  return f.club+' · '+seats+'\n'+next+(f.games?'  Record '+f.wins+' won, '+f.draws+' drawn, '+(f.games-f.wins-f.draws)+' lost.':' Try the Small Nails for a short first game.')
}
export function fixtures(c,add,start){
  const f=c.f
  for(let i=0;i<sides.length;i++){
    if(i===4&&![1,2,3].every(n=>f.won.includes(n))||i===5&&!f.won.includes(4))continue
    const s=sides[i],w=waters[s.pitch]
    const b=f.won.includes(i)
    add('play'+i,(i===0?'Practice':i===4?'Cup final':b?'Rematch':'Play')+' · '+s.name,{group:'Fixtures',hint:(i===0?'First goal or 8 beats. ':s.first?'They start. ':'You start. ')+w.name+'. '+w.text+(b&&i?' Fresh tide and shuffled rivals.':'')},()=>start(i))
  }
}
