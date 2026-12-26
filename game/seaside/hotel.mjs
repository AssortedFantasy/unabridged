// The hotel is lying on its side. The direction letters are shared with
// surf.mjs. resolved() is also used for previews. Only the chosen step commits.
import {boards,words,strokes,reverse} from './surf.mjs'
const room = [
  ['The purse of air','A4','D1',
    'Meet your salt copy on any square. Touching it lends you the breath to open the inner doors.',
    'The concierge is a very old skate. She has let down a little web of vessels from her belly, every one filled with warm air. She draws the line at giving it away.'],
  ['Flying cake','A4','D4',
    'Your copy must pick up the cake at B4 and bring it to B1. Hold the oven lever at A3 when it steps into B3. Finish at A1 while it stands at B1. C3 is brick.',
    'The bakery smells astonishingly of Sundays. A very old sponge cake floats against the ceiling, restrained by a hair net.'],
  ['The painted guests','A4','D4',
    'Pose in pairs. Cover both squares of each colour at the same time, either way round. Rose B4 + C4, gold B3 + C3, sky A1 + D1. Poses stick.',
    'There are three couples in the frames on the wall. Rainwater has got at them. You can see just the outlines, the six paired hands still held firmly together.'],
  ['The wedding bell','A4','D4',
    'Touch both clappers at B2 and C2 together. You and your copy trade places ONCE, immediately after beat 3. Finish yourself at A1 and the copy at D1.',
    'The bell is a great overturned glass. There are still two little glass cherries on a stick inside it. At the third stroke, each of you will find yourself inside the other.'],
  ['The sheet of ice','A4','D1',
    'Slide all the way to a wall on each move. Cover A1 + D4 together, then C3 + B2 together. Obstacles at A3, B3, C2 and D2 stop you short. Either of you can take either target.',
    'There is a season for everything, including ice. This is where the hotel kept winter. A man could skate straight down the wall and into a lady’s pocket.'],
  ['The umbrella garden','A1','D4',
    'Open all four parasols at B1, A3, D2 and C4. Either of you can do it. Every visit flips one open or shut. Finish together at one of the four central squares.',
    'All summer they wore the rain from the mountain on their soft blue backs. Underneath, a satin lining painted with a different kind of weather.'],
  ['The runaway bed','A4','D4',
    'Move the bed from B3 to C1. Bump it to push it one square. Your copy moves first. Landings outside the room or on either swimmer block a push. C2 is a wardrobe.',
    'The honeymoon bed has a mind like a stray dog’s. It wants to go upstairs. It will not go alone.']
]
const coord=(p,k)=>{
  const x='ABCD'.indexOf(p[0])+(k==='R')-(k==='L'), y=+p[1]+(k==='D')-(k==='U')
  return x>=0&&x<=3&&y>=1&&y<=4?'ABCD'[x]+y:p
}
const both=(a,b,x,y)=>a===x&&b===y||a===y&&b===x
const fresh=(n,s,extra=false)=>({n,s,i:0,you:room[n][1],salt:room[n][2],track:'',flags:[],bed:'B3',extra})
const on=(v,k)=>{if(!v.flags.includes(k))v.flags.push(k)}
function resolved(v,k) {
  const {n,you,salt,i,s}=v
  const t={...v,i:i+1,flags:[...v.flags],track:v.track+k}
  let msg='',win=false
  const move=(p,dir,other)=>{
    let q=coord(p,dir)
    if(n===1&&q==='C3')return p
    if(n===4){
      let last=p
      while(q!==last&&!['A3','B3','C2','D2'].includes(q)) {
        last=q
        q=coord(q,dir)
      }
      return last
    }
    if(n===6) {
      if(q==='C2')return p
      if(q===t.bed) {
        const to=coord(q,dir)
        if(to===q||to===other||to==='C2')return p
        t.bed=to
      }
    }
    return q
  }
  t.salt=move(salt,s[i],you)
  t.you=move(you,k,t.salt)
  const a=t.you,b=t.salt
  if(n===0)win=a===b
  if(n===1) {
    if(b==='B4'&&!t.flags.length){on(t,'cake');msg='Your double has the cake.'}
    if(b==='B3'&&salt!==b&&a!=='A3'){t.salt=salt; msg='Oven shut. Stand at A3 on the entry beat.'}
    win=t.flags.length>0&&a==='A1'&&b==='B1'
  }
  if(n===2) {
    if(both(a,b,'B4','C4'))on(t,'rose')
    if(both(a,b,'B3','C3'))on(t,'gold')
    if(both(a,b,'A1','D1'))on(t,'sky')
    win=t.flags.length===3
    if(t.flags.length>v.flags.length)msg='You have the '+t.flags.at(-1)+' pair.'
  }
  if(n===3) {
    if(both(a,b,'B2','C2'))on(t,'clappers')
    if(t.i===3) {t.you=b;t.salt=a;msg='Places exchanged.'}
    win=t.flags.length>0&&t.you==='A1'&&t.salt==='D1'
  }
  if(n===4) {
    if(both(a,b,'A1','D4'))on(t,'corners')
    win=t.flags.length>0&&both(a,b,'C3','B2')
  }
  if(n===5) {
    for(const p of [a,b])if(['B1','A3','D2','C4'].includes(p))
      t.flags=t.flags.includes(p)?t.flags.filter(q=>q!==p):[...t.flags,p]
    win=t.flags.length===4&&a===b&&['B2','B3','C2','C3'].includes(a)
  }
  if(n===6)win=t.bed==='C1'
  return {t,win,msg}
}
function arrival(c,n) {
  const f=c.f
  f.rooms.push(n)
  c.xp(n%2?'craft':'lore',2)
  c.mark('room'+n,['Drew a breath at the Hotel Kiss','Brought down the flying cake','Restored the wedding portraits','Let the honeymooners out','Stole a day of winter','Bloomed the umbrella garden','Put a bed to bed'][n])
  if(!n) {
    c.log('You touch noses with yourself. Air goes through you in a hot rush. For a few seconds you have two hearts. Neither seems to mind the company.')
    c.log('The doors fly open. In the ballroom, two people made of seawater are getting married. They take six steps, the woman opens her mouth to say something and there they are at the door again. Clary’s hand goes to her own throat. The woman has her face.')
    c.log('“We did that show for the guests,” says Tonio. “Clary and me. Every night at seven, demonstration of a perfect wedding. We thought we’d seen the last of it when the hotel rolled over.” Try the kitchens and the gallery.')
  }
  if(n===1) {
    c.give('seasideSponge')
    c.log('Clary eases the cake down. The top rises straight off it, warm and alive. Underneath are seven years of very fine writing in burnt sugar.')
    c.log('My dear lady, would you be so kind as to lend me a voice? Every time I come to the part where you opened your mouth to say Yes, I have the most extraordinary desire to say SOMETHING. Your very good friend, Lolo.')
    c.log('“Lolo,” Clary says. “That was the name I had picked for my first girl.” She is quiet for a while. Then she warms her hands and gives the icing a voice by breathing into it. You get the trimmings. She’ll show you the recipe on the dunes.')
  }
  if(n===2) {
    c.give('seasideBrush')
    c.log('The gold pair emerge. Tonio in a terrible hat, Clary carrying a live eel because the florist was late. The rose pair are two men with the same terrible hat. In the blue frame there is a woman made of water dancing with a man in a dress of sea grapes.')
    c.log('“Someone else has been painting down here.” Tonio rubs a patch of blue clean. In his own round hand, a dedication. For Lolo, on our two millionth wedding. I have taken the liberty of designing my own costume. Yours always, Nip.')
    c.log('He takes off the painted hat and sticks his head through the gap. “Nip? Will you have a word with me when you’ve got a minute?” From the ballroom, very distinctly, a sigh. He gives you the brush. On the dunes he can show you what to do with it.')
  }
  if(n===3) {
    c.log('Underwater, the bell sounds exactly like a pair of scissors snipping thread. Lolo gets as far as “I” before the sixth step. On the seventh she trips over the hem of her dress and says “Bollocks.”')
    c.log('Nip is beside himself. He keeps testing the new dimensions of the room by running up one side and down the other. “Get me out of this confounded suit. Oh, my love. You said a word. Say it again.”')
    c.log('It takes some time for the four of them to sort out who is who. They do it by taste. The two made of saltwater take a lick each of the other two. Then Lolo asks you to arrange a day out. “We have been having the wedding for seven years. We should like to go on the honeymoon.” Find them at the front desk.')
    c.give('seasideBell')
  }
  if(n===4) {
    c.give('seasideSnow',3)
    c.log('A secret shelf tips over. Three snowballs come rolling down. The first has an inscription in tiny currants. TO KEEP KISSES FRESH ON LONG JOURNEYS. Clary can use these to freeze her desserts.')
  }
  if(n===5){
    c.give('seasideParasol')
    c.log('The umbrellas turn inside out and bloom. Under a small blue one, the rain is falling upwards in the most delightful way. Tonio’s little theatre could do with a bit of that.')
  }
  if(n===6){
    f.bath=true
    c.log('The bed nestles in a sunny alcove under the water. It yawns once and gives you a little invitation with its pillows. You have the use of the bridal suite, including a hot bath that will run in any direction you care to name. You can now turn any ribbon a quarter turn.')
  }
  if((n===1||n===2)&&[1,2].every(k=>f.rooms.includes(k)))c.log('The two doubles fall into step with you. What they want is clear. Where the dance always ends, ring the wedding bell.')
  f.dive=null
  c.move('seasideKiss')
}
function diveScene(v){
  const [name,,,goal]=room[v.n]
  return name+' · '+goal+'\n\nYou '+v.you+' · copy '+v.salt+(v.n===6?' · bed '+v.bed:'')+(v.flags.length?' · '+v.flags.join(', '):'')+
    '. Beat '+(v.i+1)+' of '+v.s.length+'. Copy now and next · '+words(v.s.slice(v.i))+
    '.\n\nA to D run left to right. 1 is the top row, 4 the bottom. A blocked move stands still. Both of you can share a square.'
}
// The concierge searches only the six (occasionally seven) remaining beats,
// never during a view. A suggested first stroke assumes no further ticket flips.
const sample=['DLLHHH','LLUUUH','LUUURH','UULURR','LDRHHH','LUURLL','LLUUHH']
function findStep(v){
  const misses=new Set()
  function search(a){
    if(a.i>=a.s.length)return ''
    const key=a.i+a.you+a.salt+a.bed+a.flags.join('/')
    if(misses.has(key))return ''
    for(const k of Object.keys(strokes)){
      const {t,win}=resolved(a,k)
      if(win||search(t))return k
    }
    misses.add(key)
    return ''
  }
  return search(v)
}
export function diveActions(c,add) {
  const f=c.f,v=f.dive
  if(v) {
    add('concierge','Ask the skate for a hint',{group:'Ribbon',hours:0,hint:'Checks whether this ribbon can still work. Reveals one swimming move or a useful ribbon.'},()=>{
      const k=findStep(v)
      if(k)c.log('The skate writes on the fogged glass with the tip of her wing. “'+strokes[k][0]+' now. The ribbon can do the rest if you swim well.”')
      else if(v.i&&findStep(fresh(v.n,v.s,v.extra)))c.log('“This ribbon can do it from the beginning. Swim back a beat and ask again.”')
      else c.log('“There’s no way through on this line.” At the desk, change the ribbon. In the bath try '+words(sample[v.n])+'.')
    })
    if(c.state.bag.letterSun&&v.i>0&&v.s.slice(v.i).match(/[UDLR]/)){
      const s=v.s.slice(0,v.i)+[...v.s.slice(v.i)].map(reverse).join('')
      add('ticket','Turn the Sunday ticket over',{group:'Ribbon',hours:0,hint:'Reverse each remaining direction here. '+words(s.slice(v.i))},()=>{
        v.s=s
        c.log('Orla’s ticket has the road printed on both sides. Your copy takes the other way home.')
      })
    }
    for(const [k,[name]] of Object.entries(strokes)) {
      const {t,win,msg}=resolved(v,k)
      add('swim'+k,name+' to '+t.you,{hours:0,hint:'Copy → '+t.salt+(v.n===6?' · bed → '+t.bed:'')+(t.flags.length?' · '+t.flags.join(', '):'')+(msg?' · '+msg:'')+(win?' · solves this room':'')},()=>{
        if(win){arrival(c,v.n);return}
        f.dive=t
        c.log('You '+t.you+' · copy '+t.salt+'. '+msg)
        if(t.i===t.s.length){
          c.log('Your copy unravels in a long stream of bubbles. You can try the same ribbon again or go back to the desk to change it.')
          f.dive=fresh(v.n,v.s,v.extra)
        }
      })
    }
    if(v.i)add('undo','Swim back one beat',{hours:0,group:'Ribbon'},()=>{
      let t=fresh(v.n,v.s,v.extra)
      for(const k of v.track.slice(0,-1))t=resolved(t,k).t
      f.dive=t
      c.log('The concierge reels in a little breath.')
    })
    add('retie','Make another ribbon for this room',{hours:0,group:'Ribbon',hint:'Restart the room with a fresh ribbon after a bath ride.'},()=>{
      f.practice=v.n
      f.dive=null;f.desk=true
      c.move('seasideKiss')
      c.log('The skate pulls a hot bath up to the door. '+room[v.n][3])
    })
  }
  add('desk','Back to the desk',{hours:0,group:'Ribbon',hint:'Keep the ribbon. Restart this room later.'},()=>{
    c.move('seasideKiss');f.dive=null
    c.log('The skate files your room key under T for Temporarily Out.')
  })
}
const extra=c=>c.trait('sail')>=2||c.state.bag.sailMug||c.f.long
const quarter=k=>({U:'R',R:'D',D:'L',L:'U',H:'H'})[k]
export function bathGoal(f){
  if(f.practice==null)return ''
  const [name,you,salt,goal]=room[f.practice]
  return '\n\n'+name+' · You '+you+' · copy '+salt+'. '+goal
}
export function hotelScene(c) {
  const f=c.f
  if(c.at==='seasideRoom')return f.dive?diveScene(f.dive):'Your double has slipped away.'
  if(!f.rides)return 'Something like a person is waving through the water. Go back to Sugar Sand and finish one ride so you can bring a copy in here.'
  return (!f.rooms.length?'Take a ribbon through the purse of air. It plays your gestures here as directions. Meet your copy to get inside.':f.trip?'The two of you in the flask are inspecting their rooms.':f.rooms.includes(3)?'In a bowl on the front desk two little people have made themselves quite at home. They are conducting experiments with a fork.':'In the ballroom the two figures draw together. They are a hand’s breadth apart when the dance begins again.')+
    '\n\nRibbon · '+words(f.ribbon)+'. '+(extra(c)?'Extra air gives your copy a seventh beat of Hold.':'For a seventh beat of Hold use a covered water can, 2 sail or a local air bag.')+
    (f.desk?' Store up to three favourites. Ride Little Spoon in the bath for any six moves.':' Choose a room or change the ribbon at the desk.')+
    (f.desk?bathGoal(f):'')
}
export function hotelActions(c,add) {
  const f=c.f
  if(!f.rides)return
  if(f.desk){
    boards(c,add,true)
    for(const [i,s] of f.book.entries())if(s!==f.ribbon)add('read'+i,'Use '+words(s),{group:'Ribbons',hours:0},()=>{f.ribbon=s;c.log('The pattern comes back to you.')})
    if(!f.book.includes(f.ribbon)){
      const slots=f.book.length<3?[f.book.length]:[0,1,2]
      for(const i of slots)add('write'+i,f.book[i]?'Replace '+(i+1)+' · '+words(f.book[i]):'Keep in slot '+(i+1),{group:'Ribbons',hours:0,hint:'Store the current ribbon.'},()=>{
        f.book[i]=f.ribbon;c.log('The skate punches a new strip of kelp.')
      })
    }
    const ops=[['opposite','Reverse each direction',s=>[...s].map(reverse).join('')],['back','Read from the end',s=>[...s].reverse().join('')],['shift','Move first beat to last',s=>s.slice(1)+s[0]]]
    if(f.bath)ops.push(['turn','Turn clockwise',s=>[...s].map(quarter).join('')])
    for(const [k,label,fn] of ops) {
      const s=fn(f.ribbon)
      if(s!==f.ribbon)add('edit'+k,label,{group:'Alter the current ribbon',hours:0,hint:words(s)},()=>{f.ribbon=s;c.log('Your copy now knows '+words(s)+'.')})
    }
    if(f.practice!=null)add('retry','Return to '+room[f.practice][0],{hours:0,hint:'Enter with this ribbon.'},()=>{
      const air=!!extra(c)
      f.dive=fresh(f.practice,f.ribbon+(air?'H':''),air)
      f.desk=false;f.practice=null
      c.move('seasideRoom')
      c.log('A fresh bubble of air goes up to the ceiling.')
    })
    add('finish','Keep this ribbon and choose a room',{hours:0},()=>{f.desk=false;f.practice=null;c.log('The skate slips your ribbon on like a bracelet.')})
    return
  }
  room.forEach(([name,a,b,goal,text],n)=>{
    if(f.rooms.includes(n)||n&&!f.rooms.includes(0)||n===3&&(!f.rooms.includes(1)||!f.rooms.includes(2)))return
    add('room'+n,name,{hours:0,group:'Hotel Kiss',hint:'You '+a+' · copy '+b+'. '+goal},()=>{
      const air=!!extra(c)
      f.dive=fresh(n,f.ribbon+(air?'H':''),air)
      c.log(text)
      c.move('seasideRoom')
    })
  })
  add('ribbons','Change the ribbon',{hours:0,hint:'Make, turn or recall a sequence at the desk.'},()=>{
    f.desk=true;c.log('Even underwater the desk has a little pot of pens on it.')
  })
  if(!extra(c))add('bag','Blow a spare air bag',{cost:{cloth:1},hint:'Permanent seventh beat of Hold.'},()=>{f.long=true;c.log('The skate shows you how to seal cloth with a little of the warm wax from the bridal chamber.')})
  if(f.bath&&c.hp<c.maxHp)add('nap','Nap in the bridal suite',{hours:2,hint:'Recover all health.'},()=>{c.heal(c.maxHp);c.log('The pillow chases your head about until at last you give in and sleep.')})
}


