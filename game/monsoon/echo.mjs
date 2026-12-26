// The Pigeon House, an optional joint voyage with tide. On the red side
// one order of lag and a reversal of east and west. A shutter tests the
// opposite swimmer's START position. Preserve only the active two swimmers.
export const pairPlace={name:'The two sides of May',links:[],desc:'A vertical sheet of red water divides the passage. On one side, Pigeon. On the other, a white dolphin keeping beautiful time, exactly one stroke late.'}
export const twinItem={name:'Button from the other May',tags:'button metal red',slot:'charm',traits:{speed:1,luck:2},value:20,desc:'Taken off the floating cuff of a little red coat. Casts a shadow to the east at sunrise.'}
const dir={n:'North',s:'South',e:'East',w:'West',o:'Wait'}
const reverse={n:'n',s:'s',e:'w',w:'e',o:'o'}
// Start, exit, brass button, stone ribs, then optional gate and opposite pad.
export const passes=[
  ['The pin rail',10,['A4','C1','B3','A2 D3'],['D4','B1','C2','D2 A3'],
    'A row of identical red coats hanging on pins. The cuffs trail in the current from the right on your side, from the left on hers. The two animals touch beaks across a wall thinner than a leaf.'],
  ['The screw yard',14,['B1','D4','A3','B3 C2'],['A2','A4','D2','B1 B3 C4'],
    'A diver in a brass pot turns the screw on the far side of May. On this side a daughter in her sixties goes on turning it. The pressure in the line must be kept up at all times.'],
  ['The hatching gate',17,['A1','D3','A4','C1 C2 C4','C3','B2'],['C4','A1','D1','A3 B3'],
    'The gate is a hollow rib. A foot of white polished bone stands up from the mud. All around it, the beaks of infant dolphins have made marks very like the indentations in the wax of the court.'],
  ['Open sea',20,['D4','A1','B3','A2 B2 D2','C2','D2'],['C1','A4','A1','A3 C3 D3','B3','B1'],
    'Pigeon reaches the clean water first. The white one goes back twice before she believes in it. When she comes out, her skin turns slowly pink. She comes from the same litter. You have seen the two scars matching across their noses.']
]
const move=(a,d,side,other)=>{
  const x='ABCD'.indexOf(a[0])+(d==='e'?1:d==='w'?-1:0)
  const y=Number(a[1])+(d==='s'?1:d==='n'?-1:0)
  if(x<0||x>3||y<1||y>4)return a
  const b='ABCD'[x]+y
  if(side[3].includes(b)||b===side[4]&&other!==side[5])return a
  return b
}
export const launchPair=r=>({r,p:passes[r][2][0],s:passes[r][3][0],q:'o',blue:false,red:false,left:passes[r][1]})
export function duet(a,d){
  const [,,b,r]=passes[a.r]
  const p=move(a.p,d,b,a.s),s=move(a.s,a.q,r,a.p)
  return {r:a.r,p,s,q:reverse[d],blue:a.blue||p===b[2],red:a.red||s===r[2],left:a.left-1}
}
export const done=a=>a.p===passes[a.r][2][1]&&a.s===passes[a.r][3][1]
const note=(a,side,got)=>a+' → '+side[1]+(got?' · button aboard':' · button '+side[2])+'. Stone '+side[3]+'.'+(side[4]?' Enter '+side[4]+' only if the OTHER starts that stroke on '+side[5]+'.':'')
export function pairScene(c){
  const a=c.f.pair
  const [title,,b,r]=passes[a.r]
  return title+' · '+a.left+' strokes. Bring both to their exits together.\n\nPigeon '+note(a.p,b,a.blue)+'\n\nSalt '+note(a.s,r,a.red)+
    '\n\nSalt copies your previous move with east and west reversed. Next · '+dir[a.q]+'. Stone and edges stop a swimmer. A–D west to east, 1–4 north to south. Optional · bring both buttons out together.'
}
export function pairedDoor(c,add){
  const f=c.f
  if(!c.done('tide:pen'))return
  if(c.at==='monsoonLake'&&f.dive.n!==6)return
  if(c.at==='monsoonSink'&&!f.twinPass)return
  const r=f.twinWins.length
  const open=(i)=>{
    f.twinPass=true;f.pair=launchPair(i);f.dive=null;f.echo=0;c.move('monsoonPair')
    c.log('The cast fits over Pigeon’s right flipper. When she turns it in the lock something on the far side turns too. The old red line of the Knife Tide comes streaking up the tunnel. A white dolphin swims alongside her, just out of reach. An inscription on her collar reads SALT.')
  }
  if(r<passes.length)add('duet'+r,'Swim with Salt · '+passes[r][0],{group:'Pigeon House',hint:'Match two swimmers one stroke apart. Resurface at the Sink. Resume here or on shore.'},()=>open(r))
  for(const i of f.twinWins)if(!f.twinButtons.includes(i))add('duet'+i,'Return for the buttons · '+passes[i][0],{group:'Pigeon House'},()=>open(i))
}
const ashore=c=>{c.f.pair=null;c.move('monsoonSink')}
export function pairActions(c,add){
  const f=c.f,a=f.pair
  for(const [d,name] of Object.entries(dir)){
    const b=duet(a,d),r=a.r
    if(a.p===b.p&&a.s===b.s&&a.q===b.q)continue
    const text='Pigeon '+b.p+' · Salt '+b.s+(b.blue&&!a.blue?' · blue button':'')+(b.red&&!a.red?' · red button':'')
    add('pair'+d,name+' · '+b.p+' / '+b.s,{group:'Signal Pigeon',hint:done(b)?'Both out. '+text:!b.left?'Last stroke. Start over.':text+'. Then Salt will '+dir[b.q].toLowerCase()+'.'},()=>{
      f.pair=b
      if(done(b)){
        ashore(c)
        if(!f.twinWins.includes(r)){
          f.twinWins.push(r);c.xp('wild',2)
          c.log(passes[r][4])
        }else c.log('Two backs break water together. No gap now between the ripples.')
        if(b.blue&&b.red&&!f.twinButtons.includes(r)){
          f.twinButtons.push(r);c.give('coin',6)
          c.log('Tima buys the buttons for six coin a pair. Every coat with one back on it is a sailor she can name.')
          if(f.twinButtons.length===passes.length){
            c.mark('buttons','Brought all eight buttons across the red line')
            c.give('monsoonButton')
            c.log('Tima finds a ninth button lodged in a seam. The little engraving on it shows you as a baby. It comes away between her fingers.')
          }
        }
        if(r===passes.length-1&&!f.twins){
          f.twins=true;c.mark('twins','Brought Salt across the red line')
          c.log('Pigeon and Salt pull a little wicker basket between them all the way to the caisson barge at Rimhaven. In it, a letter of introduction. You can follow their trail both ways and call them to turn a current under the barge.')
        }
      }else if(!b.left){
        f.pair=launchPair(r);c.log('The water flashes red. Back to the start of this passage. Your earlier crossings stand.')
      }else c.log(text+'. Salt turns for the next signal.')
    })
  }
  add('pairAgain','Start this passage over',{hours:0},()=>{
    f.pair=launchPair(a.r);c.log('You swim back to the first pair of posts. The water stills on both sides of May.')
  })
  add('pairOut','Return to the Sink',{hours:0,hint:'Leave this attempt. Keep completed passages.'},()=>{
    ashore(c);c.log('The red wall thins. You can hear the squeak of the laundry cart again.')
  })
}
export function ferry(c,add){
  if(!c.f.twins||!c.state.flags.tide?.signed||!c.items.tideSounder)return
  const out=c.at==='monsoonSink'
  if(!out&&c.at!=='tideDredge')return
  add('basket',out?'Ride to the caisson barge':'Ride to the Blue Sink',{group:'Pigeon House',hint:'Cross with Pigeon and Salt. No sea turn.'},()=>{
    c.move(out?'tideDredge':'monsoonSink')
    c.log('For one terrible instant you are certain you have put your left leg in the wrong day. Salt catches you by the ankle and brings you smartly through.')
  })
}
