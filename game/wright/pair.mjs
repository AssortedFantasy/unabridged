// Older family records know only the name and mass of a machine. Survey
// a working first-order plan at the client's own site to reconstruct the
// old pattern without giving, taking or supplying an extra machine.
// New records keep a private copy of the actual delivered parts. Once a
// family settles, the mechanism and conditions at its due hour determine
// how a second intermittent drive can share its work. Deed pair<client>.
import {weather} from '../weather/climate.mjs'
import {prove,title,forms,waveText} from './model.mjs'
import {active,open} from './bench.mjs'
import {fitted} from './stock.mjs'
const requests={
  saw:['hood','fan',1,'Het has made a very fair drawing of the cowl she wants at the upstairs window. It must open as the dinner comes through and shut behind it. “If that’s too much to ask, can it at least blow the flies off?”',
   'The lid lifts with the tray. A small blue tit has learned to sit on it to look through the window as it goes up.',
   'For the whole of a hot afternoon two women eat in front of the fan. Their hair lifts and settles with each mouthful.'],
  tow:['stamp','fan',2,'A laundress wants water out of the linen before she lifts it. The first machine raises the tub. Can the second press or blow the water through the mesh just as it drains?',
   'Linnet turns out a stiff tablet of white shirts. The pikemen have to break them off the pile like pieces of a sugar loaf.',
   'The first shirt dries in the shape of a man standing up. Off to one side a pair of empty sleeves is doing its best to applaud.'],
  mill:['mirror','pen',4,'Behind Venn’s chair, on the far side of the wall, the wheel is out of sight. Would you flash a light on every blow? Or make the blows leave a mark where the next man on shift can see it?',
   'Every worker in the shed can see the warning. Venn waits for someone to try to start the wheel early. Nobody does.',
   'A line of tiny regular marks across the long sheet. Venn checks the start of his shift and draws a dog’s face under the first dot.'],
  ink:['stamp','hood',3,'Ansel wants to work on somebody’s kitchen table. A line of type comes in upside down. He could have each letter stamped on the return, or cover the nib so nothing goes in the soup.',
   'The first page comes out blind, entirely in relief. Ansel has his eyes shut as he reads the letters with a thumb.',
   '“Try it now,” he says. A very large drop of ink runs off the little roof and into the bottle. The cook takes a tentative mouthful.'],
  ore:['gong','mirror',5,'Pell wants a warning when the basket is coming round the corner. A hammer on a brass plate would do. Better still, a band of light along the top of the tunnel.',
   'The overman puts his hand on his heart. “I could have sworn there were bells in heaven.” The boy says there are, but they won’t be hearing those.',
   'A thin bar of light crosses a thousand cracks in the slate. The sky at the top is almost an anticlimax.'],
  salt:['fan','glass',2,'Cove wants the strap to lift a shade over his horse each time the cart rocks into the sun. A moving screen would do or a disc of smoked glass in a fork.',
   'The horse begins following the stripe of shade from one side of the road to the other. The cart makes a wandering seam in the sand.',
   'Through the disc at the horse’s eye the world is green. The poor thing makes several attempts on a very dusty patch of road.'],
  silk:['tine','stamp',6,'The sweepings are worth more separated. Ayo thinks a rake through the moving air will catch long fibres. Her sister wants to press them into felt as they pass.',
   'Ayo eases a lustrous hank out of the teeth. It will fetch a week’s rent. The second hank she keeps.',
   'Grey felt an inch thick comes down into the alley in the early hours of the morning. A cat refuses to be moved off it.'],
  tide:['gong','pen',3,'The signals bounce off the cave wall out of order. A pilot at the back wants a bell in exact time with the flashes, or a long slip of paper he can read later.',
   'The bell rings once in the dark. Before the echo, an answering lamp across the water. The pilot turns his boat round in the space between the two sounds.',
   'A ribbon of inky sound curls up in the pilot’s lap. He has already given orders to turn upstream.'],
  elm:['glass','stamp',1,'A year on either side of a furrow. Eightfold needs a bead of sunlight on the instant the seam opens, or a blunt punch to leave his mark on both sides.',
   'Fruit swells on the old side and the new side of the tree at once. One branch breaks clean through under the double crop.',
   'On both sides of the field a shoe print appears in the soil. For a moment two people are standing face to face in the same boots.'],
  spur:['hood','mirror',7,'Ro has marked the place in the stride where the harness goes slack. A soft catch over the buckle would keep it from striking. Or a bright wink could tell her when to tighten the reins.',
   'A brisk walk down the pay-office steps and not a jingle. Ro does it twice more for the pleasure of finding nobody at the window.',
   'Sunlight in Ro’s eye. A hand comes down on the strap exactly as the buckle lifts. The red line on the shoulder begins to fade.']
}
const work={
  wet:['skin',6,'water is getting round the edges','Give the new case better weather protection. Oil, wax or an apron.'],
  rattle:['sound',4,'the knocks are loosening the joints','Keep the second half quiet. Lag more than one part or add a soft collar.'],
  heavy:['mass',10,'the mounting is folding under the weight','A light countershaft. A yoke, small sections or textile stock.'],
  slack:['clarity',8,'a chalk mark on the end comes back double','Use a true bearing. Lap the working end with salt or fit a tracing cord.'],
  bite:['pull',9,'the drive is slipping under load','Add pull before the working end or try a stronger driver.']
}
const trades={
 ward:['heavy','Take the weight on a shield sling'],wolf:['heavy','Fit a saddle girth'],edge:['bite','Set a longer handle'],
 folio:['slack','Rule a check line along the shaft'],oracle:['slack','Set a knuckle in the socket'],glass:['slack','Grind a better sight'],
 waste:['rattle','Pack strips of old shirt'],join:['heavy','Fit a low stretcher'],clock:['rattle','Dress the escapement teeth'],
 palm:['rattle','Fit velvet under the moving parts'],barter:['bite','Trade for a longer lever'],salt:['wet','Fit a false floor'],
 field:['heavy','Twist a cradle from straw'],bear:['rattle','Lay the frame on the old fur'],ford:['wet','Pay the seams with pitch'],
 hand:['slack','Close the gap with a blanket stitch'],house:['wet','Hang an eave over the case'],oath:['bite','Set two hands to the crank']
}
export function report(c,j,rig){
  const d=c.f.done[j.id],m=prove(rig),w=weather(c,j.at,d.due)
  const frame=rig.parts[0],x=fitted(frame)
  const strain={wet:7-m.skin+Number(w.wet)*3,rattle:m.sound-4+Number(w.frost)*2,heavy:Math.floor((m.mass-6)/2),slack:7-m.clarity+m.shake,bite:9-m.pull}
  const mode=Object.keys(strain).sort((a,b)=>strain[b]-strain[a])[0]
  // The change of draw follows the site, the size of the old end and
  // the frame's actual grain. Delay is to the next tooth after a pull.
  const lag=(requests[j.id][2]+x.b+rig.parts[4].size)%8
  d.original=structuredClone(rig);d.fault={mode,lag,phase:0,ratio:1,weather:w.kind}
  d.note='On the '+frame.mat.name+' frame in '+w.kind+' weather, '+work[mode][2]+'. '+(m.loss.length?'Under load the '+m.loss.at(-1)+'.':'The bearings still take the full pull.')+' '+work[mode][3]
}
function compare(c,j,rig,phase){
  const d=c.f.done[j.id],{fault}=d,[a,b]=requests[j.id]
  const old=prove(d.original),m=prove(rig)
  const wanted=old.wave.map((_,i)=>Math.abs(old.wave[(i+8-fault.lag)%8]))
  const have=m.wave.map((_,i)=>Math.floor(Math.abs(m.wave[(i+8-phase)%8])*[.5,1,2][fault.ratio]))
  const err=have.reduce((n,x,i)=>n+Math.abs(x-wanted[i]),0)
  const [metric,n]=work[fault.mode],lower=metric==='mass'||metric==='sound'
  const bonus=Number(trades[c.job]?.[0]===fault.mode)*2+(fault.shim||0)
  const need=n+(lower?bonus:-bonus)
  const fit=lower?m[metric]<=need:m[metric]>=need
  const head=m.head===a||m.head===b
  const allowance=c.job==='clock'||c.trait('focus')>=3?2:1
  return {wanted,have,err,fit,head,allowance,ok:err<=allowance&&fit&&head,match:forms[a][0]+' or '+forms[b][0]+(head?' ✓':' ×')+' · '+metric+(lower?' ≤':' ≥')+need+' ('+m[metric]+(fit?' ✓':' ×')+').'}
}
export function pairText(c,j,rig,compact=false){
  const d=c.f.done[j.id],fault=d.fault
  if(!fault)return 'This older order has no tracing. Match the original letter on paper and survey the mounting here.'
  if(d.pair)return title(d.pair)+' coupled. All working installations here earn an extra turn per productive shift.'
  const first=prove(d.original)
  const goal=first.wave.map((_,i)=>Math.abs(first.wave[(i+8-fault.lag)%8]))
  const [a,b,,story]=requests[j.id]
  const line=compact?'Pair · ':story+'\n\n'+d.note+'\n'+(trades[c.job]?.[0]===fault.mode?trades[c.job][1]+' · requirement eased by 2. ':'')
  const g='Target ['+waveText(goal)+']'
  if(!rig)return line+g+'. '+forms[a][0]+' or '+forms[b][0]+'. Pin and trace the first machine to see the target while drawing.'
  const t=compare(c,j,rig,fault.phase)
  return line+g+' · '+t.match+'\n'+title(rig)+' ['+waveText(t.have)+'] · delay '+fault.phase+', ratio '+['½','1','2'][fault.ratio]+', total error '+t.err+'/'+t.allowance+'.'
}
export function pairActions(c,add,j,away,originalFit){
  const f=c.f,d=f.done[j.id],r=active(f)
  const a=(id,label,hint,cb,opt={})=>add(id,label,{group:'Second shaft',hours:0,hint,...opt},cb)
  if(d.pair)return
  if(!d.original){
    a('survey','Survey the old mounting','Older records lack the pattern. Bring a matching drawing. No stock spent.',()=>{
      report(c,j,f.rig);c.log('A full-size tracing of the old drive goes into the order book.')
    },{disabled:away||(!originalFit?'Match the original letter on your drawing board.':''),hours:1})
    return
  }
  const x=d.fault
  a('traceOld','Pin and trace the original','Replaces your drawing only. The family keeps the first machine.',()=>{
    f.pin=f.client;f.undo=f.rig;f.rig=structuredClone(d.original)
    open(c,'board','You trace the first mechanism. Leave the drive alone for a simple match. Change the working end and address the new fault.')
  })
  a('pairPin',f.pin===f.client?'Remove the second request':'Pin this second request','Keep the drawing as it is.',()=>{
    f.pin=f.pin===f.client?-1:f.client
    open(c,'board','A second drawing goes up next to the first.')
  })
  a('phase','Delay by one tooth','Wraps after seven. Changes the time of the second machine only.',()=>{
    x.phase=(x.phase+1)%8;c.log('You slip the belt along one notch. Delay '+x.phase+'.')
  })
  a('ratio','Change transmission to '+['½','1','2'][(x.ratio+1)%3],'Half rounds down on each beat. Speed only, never pull.',()=>{
    x.ratio=(x.ratio+1)%3;c.log('The belt now turns the second machine at '+['half','normal','double'][x.ratio]+' speed.')
  })
  a('chalk','Find best alignment','Compare all eight delays on the machine in hand, or on the sketch with an empty rack.',()=>{
    const trials=Array.from({length:8},(_,i)=>compare(c,j,r||f.rig,i).err)
    x.phase=trials.indexOf(Math.min(...trials))
    c.log('Chalk strokes on the table, starting at delay 0. '+trials.join(' / ')+'. You set the delay to '+x.phase+'. Both strokes count. Add the absolute difference at each beat. A clock maker or focus 3 allows a second tooth of error.')
  },{hours:c.job==='clock'||c.rank('craft')>=4?0:1})
  if(r){
    const t=compare(c,j,r,x.phase)
    if(t.head&&t.err<=t.allowance&&!t.fit){
      const fitting={wet:['Add a drip edge','oil'],rattle:['Line the pit with felt','cloth'],heavy:['Shore up the mounting','wood'],slack:['Lap the lower guide','salt'],bite:['Pin a lever to the frame','iron']}[x.mode]
      a('shim',fitting[0],'For unusually difficult drives. Work on site eases the property test by 2 more. Timing still has to match.',()=>{
        x.shim=(x.shim||0)+2;c.log('You run it once more on the old mounting. '+compare(c,j,r,x.phase).match)
      },{disabled:away,hours:2,cost:{[fitting[1]]:1}})
    }
  }
  a('pair','Join the two machines','Give the family your second machine. 18 coin and an extra turn per active shift at this site.',()=>{
    d.pair=f.pack.shift();f.workmates[j.at]=c.hour+3
    c.mark('pair'+j.id,'Coupled a drive for '+j.name.split(' · ')[0]);c.give('coin',18);c.xp('craft',2)
    c.log(requests[j.id][d.pair.parts[4].form===requests[j.id][0]?4:5])
    if(f.pin===f.client)f.pin=-1
    if(Object.keys(f.workmates).length===3){
      c.mark('paired','Built three double drives')
      c.give('wrLatch');c.log('Three envelopes contain three pieces of a single catch. You snap them together and turn an empty hand. At the far end of the room the case shuts itself.')
    }
  },{hours:3,disabled:away||(!r?'Bring a second machine.':!compare(c,j,r,x.phase).ok?'Match the new end, property and timing.':'')})
}
