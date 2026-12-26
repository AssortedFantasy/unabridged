/*
 * One score, all lofts. A bird's song is a permutation of U(p), D(own),
 * S(print), W(heel) in iron, copper, silver, gold order. Each mark in a
 * course describes a thermal (0-2), a net (a-c), a split (.) or a race
 * through a window (=). Pure simulator shared by tote, derby and post.
 */
export const bells=['Iron','Copper','Silver','Gold'], bands=['low','mid','high']
export const moves={U:'rise',D:'dive',S:'sprint',W:'wheel'}
export const gifts=[
  ['Tiler','+2 low'],
  ['Starling','+2 in company'],
  ['King','+2 high'],
  ['Hermit','+2 alone'],
  ['Dancer','+2 when changing height'],
  ['Letter','+6 on the last two calls'],
  ['Burglar','steals one yard from each companion'],
  ['Echo','+3 when any other bird makes the same move'],
  ['Turncoat','+3 when starting behind the sole leader'],
  ['Scissors','+4 when crossing another bird going the other way'],
  ['Barley','+3 when another bird wheels']
]
export const lofts=[
  ['Thimble','UDSW',0,'A mop of white feathers down each leg. She walks on hot tiles in the very considerable shade of her own feet.'],
  ['Pepper','SWDU',1,'The oven boy taught him to land on the paddle. You can make out the curve of the paddle in every landing.'],
  ['Cuff','DUSW',2,'Once belonged to a tightrope dancer. Won three sprints on his own the week she died.'],
  ['Sultan','UWDS',3,'Sefa, a chimney sweep, slept on his old coat three nights to get the smell right. No other bird will come near it.'],
  ['Jack Straw','SDUW',4,'Owned in twenty-sevenths by the women who pick over the pea crop. The women themselves cannot agree who has the beak.'],
  ['June','WSUD',5,'An ordinary red post hen, missing a claw. Her rider swears she can tell a birth notice from a bill by the weight.'],
  ['Old Money','DWSU',6,'Before a race Crook brings him a pair of real silver buttons. What he does with them in there is his business.'],
  ['Bannock','WUSD',7,'Whistles through a hole in his cere. Only bird in the union with an employment card. Spends his days calling in strays.'],
  ['Calico','SUWD',8,'She had a partner all last year, a dark bird with one white eyelid. She still gives him a start.'],
  ['Onion','DSWU',9,'Snow white with the blackest feet you ever saw. A slip of writing round one ankle in the cramped hand of a man working in a hurry.'],
  ['Soot','USWD',10,'When the dog whistles sound at Cross Sticks, she will turn to look at the sky. A bird turning circles in the air means a dog is coming up fast.']
].map(([name,song,gift,desc])=>({name,song,gift,desc}))
export const tracks=[
  ['Laundry Day','201021','Strung out in the sun down a hundred yards of line. Catch the hot air over the sheets.',[1,2]],
  ['The Opera','1..2=00','Two balconies and the pit. At a split (apart) each lone bird takes five yards. Share a window for five.',[3,4]],
  ['The Blue Market','ca10b22','The net menders shake out their work. A net takes five yards at that height.',[5,6]],
  ['Under the Clocks','0=cc.1=2','A pair of hawks hunt together above the dials. The bells are timed by a judge in a racing bathchair.',[7,8]],
  ['Pea Cup • bread ovens','21.1=a20','Cold roofs give way to four furnaces in a row. No room here for a full spread of wings.',[3,5,7]],
  ['Pea Cup • the gutters','00cb22.=','Paper coracles in the gutters, candles in the paper. Every bird that flies over has a little gold belly.',[3,5,7]],
  ['Pea Cup • back stairs','=1.a=c.0','The people who clean the houses get one day off a month. They spend it hanging over the rails for this.',[3,5,7]],
  ['All Souls • the glazing','a2b10=2.','A glazier holds the sun in a pane of green glass. You can see the birds twice as far off in it.',[4,6,8]],
  ['All Souls • salt road','.0c=2b0.','A white scar where the porters walk under their wet sacks. Even the dogs have gone to the windows.',[4,6,8]],
  ['All Souls • whale oil','2=10.1b=','They douse the lamps one by one as the flock goes over. Anybody can follow this race from bed.',[4,6,8]],
  ['All Souls • last light','ba.=02c1','The last house on Oyster Street puts out a stool for the small boy who has to pull the bell.',[4,6,8]]
].map(([name,road,desc,field])=>({name,road,desc,field}))
export const sign=x=>x>0?'+'+x:String(x)
export const signal=s=>Array.from(s,b=>bells[b]).join(' ')
export const read=s=>Array.from(s,b=>moves[b]).join(' / ')
export const terrain=x=>x==='='?'together':x==='.'?'apart':'abc'.includes(x)?'net '+bands['abc'.indexOf(x)]:bands[x]
export const course=s=>Array.from(s,terrain).join(' · ')
export const newWing=b=>({name:b.name,gift:b.gift,song:b.song,h:1,y:0,move:'',gain:0})
export const standing=w=>w.map((_,i)=>i).sort((a,b)=>w[b].y-w[a].y||a-b)
export const counts=history=>bells.map((_,i)=>2-history.split(i).length+1)
export const card=b=>gifts[b.gift].join(' ')+' · '+read(b.song)
export const table=wing=>wing.map(b=>b.name+' '+b.y+' '+bands[b.h]+(b.move==='W'?' ↻':'')).join(' · ')

export function fly(wing,road,bell) {
  const x=road[0], front=Math.max(...wing.map(b=>b.y))
  const sole=wing.filter(b=>b.y===front).length===1
  const birds=wing.map(b=>{
    const move=b.song[bell]
    const h=Math.max(0,Math.min(2,b.h+({U:1,D:-1,S:0,W:0}[move])))
    const gain=(move==='S'?6:move==='W'?1:h===b.h?1:3)+(b.move==='W'?5:0)
    return {...b,h,move,gain}
  })
  return birds.map((b,i)=>{
    const old=wing[i], mates=birds.filter(a=>a!==b&&a.h===b.h)
    const pack=mates.length>0
    const crossed=birds.some((a,j)=>i!==j&&(old.h-wing[j].h)*(b.h-a.h)<0)
    const gift=[b.h===0?2:0,pack?2:0,b.h===2?2:0,pack?0:2,old.h!==b.h?2:0,
      road.length<=2?6:0,mates.length,birds.some(a=>a!==b&&a.move===b.move)?3:0,
      old.y<front&&sole?3:0,crossed?4:0,birds.some(a=>a!==b&&a.move==='W')?3:0][b.gift]
    const weather=x===String(b.h)?4:x==='abc'[b.h]?-5:(x==='='&&pack||x==='.'&&!pack)?5:0
    const gain=b.gain+weather+gift-mates.filter(a=>a.gift===6).length
    return {...b,gain,y:b.y+gain}
  })
}
export function play(wing,road,calls) {
  for(let i=0;i<calls.length;i++)wing=fly(wing,road.slice(i),calls[i])
  return wing
}
export const preview=wing=>wing.map(b=>b.name+' '+moves[b.move]+' '+bands[b.h]+' '+sign(b.gain)+' → '+b.y).join(' · ')
export const rules='Every pigeon hears your bell. Rise or dive 3 yards (1 at a limit), sprint 6, wheel 1 and add 5 next call. Hit the named height for 4 more. Nets take 5. Together pays 5 with company at your height, apart pays 5 alone. Each metal rings twice at most. Ties favour basket order.'
