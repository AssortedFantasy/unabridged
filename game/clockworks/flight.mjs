// Coordinates are cell indices in reading order. Avoid maintaining hidden state
// between edits. Replay all 24 teeth of the movement from a fresh winding.
export const flowers='RBY', arrows='NESW', colors={R:'red',B:'blue',Y:'yellow',P:'violet',G:'green',O:'orange'}
export const pos=i=>'ABCDE'[i%5]+(1+Math.floor(i/5))
export const at=s=>s.charCodeAt(0)-65+5*(Number(s[1])-1)
export function mix(a,b){
  if(a===b)return a
  return !a?b:!b?a:!(''+a+b).includes('B')?'O':!(''+a+b).includes('R')?'G':'P'
}
export function flight(g,plan,stop=24){
  let team=g.gates.map((r,i)=>({i,r:Math.floor(r),t:Math.round((r%1)*10),d:1,p:-1,c:''}))
  const live={},cool={},yielded={},dust=[],gaze=[],wreck=[],route=[],path=[],touched=new Set()
  let reflex=0,returns=0
  for(let n=1;n<=Math.min(g.n||24,stop);n++){
    const cells={},events=[]
    for(const b of team){
      if(n<=b.t||b.dead)continue
      const p=b.p
      b.p=p<0?5*(b.r-1):p+[-5,1,5,-1][b.d]
      if(b.p<0||b.p>24||(p>=0&&b.d%2&&Math.floor(p/5)!==Math.floor(b.p/5))){
        b.dead=true;returns++;events.push((b.i+1)+' out');continue
      }
      ;(cells[b.p]??=[]).push(b)
    }
    const smash=(b,reason)=>{
      wreck.push(pos(b.p));b.dead=true
      events.push((b.i+1)+' '+pos(b.p)+' '+reason)
    }
    for(const b of team){
      if(n<=b.t||b.dead)continue
      const p=b.p,a=plan[p]
      if(cells[p].length>1||a==='#'){smash(b,a==='#'?'wall':'collision');continue}
      touched.add(p)
      let note=''
      if(arrows.includes(a)) b.d=arrows.indexOf(a)
      if('TLF'.includes(a)){
        b.d=(b.d+(a==='L'||live[p]?3:1))%4
        if(a==='F')live[p]=!live[p]
      }
      if(flowers.includes(a)){
        if(cool[p]>n)note=' shut'
        else{
          if(b.c){
            const col=mix(b.c,a)
            dust.push(col); yielded[col]=(yielded[col]||0)+1;note=' +'+col
          }
          b.c=a;cool[p]=n+4
        }
      }
      events.push((b.i+1)+' '+pos(p)+arrows[b.d]+(b.c||'–')+note)
    }
    const eye=g.eye?.[(n-1)%g.eye.length]
    if(eye){
      let report='eye '+eye+' clear'
      for(let p=eye*5-1;p>=(eye-1)*5;p--){
        if(plan[p]==='#')break
        const b=team.find(x=>x.p===p&&!x.dead)
        if(!b)continue
        if(b.d===1&&b.c){
          gaze.push(b.c);report='eye '+eye+' ← '+b.c
          b.c=''
        }else{
          smash(b,'stone');reflex++;report='eye '+eye+' strikes'
        }
        break
      }
      events.push(report)
    }
    route.push(n+' · '+events.join(' / '))
    path.push(team.map(x=>x.dead||x.p<0?'–':pos(x.p)).join('/'))
    if(team.every(b=>b.dead))break
  }
  const seq=dust.join(''),eyes=gaze.join(''),steps=route.length
  return {seq,eyes,wreck,yielded,route,path,reflex,touched:touched.size,returns,steps,
    pass:(!g.dyes||Object.entries(g.dyes).every(([k,v])=>yielded[k]>=v))&&
      (!g.seq||seq.includes(g.seq))&&(!g.eyes||eyes.includes(g.eyes))&&
      (!g.safe||!wreck.length)&&(!g.out||returns>=g.out)&&(!g.cover||touched.size>=g.cover)}
}
export const gardens=[
  {name:'Suse’s windowsill',map:'A3R C3B D5Y',gates:[3],dyes:{P:1,G:1},
    tip:'Follow the numbers down. The bee already flies through red and blue. Set D3 south to reach yellow. Turning happens as she lands.',
    start:'A striped thing with the weight of a peach sleeps in the sugar bowl. A girl cranks its hind leg. “Mum made this one for the pears. Will you do her spring work? She can’t bend any more.”',
    end:'The pears open, from windowsill to hedge, like a line of white laundry snapping out on a rope. At the far end a woman stands under a falling ladder. The ladder is stone. So is the woman.'},
  {name:'The long beds',map:'B2Y D2R B4B D4Y C3#',gates:[2],dyes:{G:2,O:2},safe:true,
    tip:'A flower opens every four beats at most. Put an east vane at the entry corner. At the other three corners turn right to fly a rectangle all day.',
    start:'Suse pulls on two purses hanging from the same string. She keeps the pollen in one and the family money in the other. “If it’s left till sundown the dyers dock a half. That’s why we need a machine.”',
    end:'A spoonful of green to a skein of lambswool. Suse demonstrates on a little bag of grey curls. “From Mum’s brush,” she says. “To see if she’d take a colour when we get her back.”'},
  {name:'Double wedding',map:'B1R D1B C2Y B5Y D5R C4B C3#',gates:[1,5],n:10,dyes:{P:2,O:2},out:2,
    tip:'Double back from the E column with west vanes. Two bees fly together. Passing head on is fine. Landing together wrecks both.',
    start:'Jack is marrying the cowman. Jack’s father is marrying the cowman’s mother. The inn sends for rosettes in the two family colours. Both bees must be back in time to go in the buttonholes.',
    end:'The older bride puts the orange bee in her hat and lets it walk round the brim. It makes one trip to each verse of the song. After the old couple leave, the singing changes considerably.'},
  {name:'The blank pages',map:'B2B D2Y C3R B4Y D4B B1# E1#',gates:[2],cover:18,safe:true,out:1,
    tip:'Visit eighteen distinct cells, then get out. A fork turns right the first time and left the next. Or snake across the beds.',
    start:'A scent like pepper and damp bed ticking. With a pin Suse lifts a skin as long as your arm from a bare patch on the ground. “Check all the grass. If you find it in there, don’t look up.”',
    end:'In the margins of your rubbing a little trail goes backwards into the kitchen. You check the crack over the lintel. A small eye shuts. The hinges begin to turn white.'},
  {name:'The pantry',map:'B2R D2B B3# D4Y',gates:[2],eye:[4,1,2,2],eyes:'RB',safe:true,
    tip:'Each beat the cockatrice looks west along the listed row. The first bee it sees must face east with fresh pollen. A reflection spends that pollen. Let this one fly straight.',
    start:'“It came to eat the mice. There were so many when Dad left. We used to leave the door open for it.” Two little stone tails poke out of the flour bin.',
    end:'The crockery shakes. From the larder explodes a ball of feathers the size of a plum pudding. In its wake a butter knife comes softly to rest on the boards, steel again. The woman’s hand opens an inch.'},
  {name:'Three eyes of the well',map:'B1Y D1B C3# E3R A4B',gates:[1],eye:[2,1,4,1,3,5,1,4],eyes:'YBR',safe:true,
    tip:'The gaze repeats. Find a corner to take you down to row 4 and another to face east. Read the flight record to see when each colour goes.',
    start:'The gardeners draw a bucket. Three suns are rising in it. The creature is drinking at the bottom of the well and taking all three reflections for mates.',
    end:'The sun comes loose from its throat in three little coughs. All the fingers are moving now. As if writing on the air. Suse holds up a slate. The first line says THERE IS A NEST.'},
  {name:'The stair under the hive',map:'B2B B4R D1Y D5B C3#',gates:[2,4.2],eye:[3,2,1,4,1,2,5],eyes:'BRYB',safe:true,
    tip:'The second bee leaves two beats later. Turn the bees at C2 and C4, then east again one row away. Mind the two-beat delay.',
    start:'You take a lamp down. Little feet scud away from the light. The floor of the nursery is the back of an enormous bird. It opens one eyelid. Behind the other are the ends of a dozen iron needles.',
    end:'An egg splits in your pocket. A velvet beak presses against your thumb. The old hen heaves. Far above you a ladder falls and breaks with a most reassuring wooden noise.'}
]
export const blank=g=>{
  const a=Array(25).fill('.')
  for(const t of g.map.split(' ').filter(Boolean))a[at(t)]=t[2]
  return a.join('')
}





