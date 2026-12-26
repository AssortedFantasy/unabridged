import { legacy, end, complete, built, has, title, bit } from './layers.mjs'

const loads=[
  ['A hot mailbag','melts the infirmary windows',[2,0,3,1],
    'A thousand little fires are running about in the bag. Each carries the ashes of a house that has been rebuilt on another site.'],
  ['A delegation of fish','must be indoors',[1,2,1,0],
    'The fish descend a staircase of water, each in a small glass boot. They are the ambassadors of a salt lake that dried up before your grandparents were born.'],
  ['A carriage of sleepers','cannot endure engine noise',[3,2,0,2],
    'Whole families still in their nightclothes. The porters tried to wake them. They began to bleed from the corners of their eyes.'],
  ['Two hundred red letters','need a fireproof depot',[0,0,2,1],
    'Letters addressed in a hand you have seen on notices of execution. Vea touches one with her pencil. Its edge glows red. “If the last king gets these back he’ll know who escaped.”']
]
const names=['office','infirmary','platform','park']
const moves=['into the sorting hall','through the surgery door','under the platform roof','through the park gates']
const first=[2,2,2,1]
function spaces(f,q) {
  let n=first[q]+(f.extra&bit(q)?1:0)+(q===1&&f.wall.includes(0)?1:0)
  for(let i=0;i<f.post.length;i++) if(f.post[i]===q)n-=i===2&&q===3&&f.guard?0:loads[i][2][q]
  return n
}
const total=f=>f.post.filter(n=>n>=0).length
const spaceLine=f=>names.map((n,q)=>n+' '+spaces(f,q)).join(' · ')

export function postScene(c,q) {
  const f=c.f,n=total(f)
  const here=loads.filter((_,i)=>f.post[i]===q&&(!f.sent||i!==3)).map(row=>row[0])
  let text=(here.length?'Here · '+here.join(', ')+'. ':'')
  if(!f.sent) {
    text+='The minute stretches as long as a railway line. At the parcel office route all four arrivals without overfilling a station. Spare berths · '+spaceLine(f)+'.'
    if(q===0)text+='\n'+(n===4?'Vea stands ready to dispatch.':loads[f.cargo][0]+' · '+loads[f.cargo][1]+'. '+loads[f.cargo][3])
  } else text+='You can hear the little bell that means the line is clear. The air has started moving again.'
  if(q===1&&built(f,0,1))text+=f.returnTrain?' Elsel has a postcard propped against the surgical lamp. A row of ash trees.':' A doll in a travelling suit sits up in bed. On her lap lies a ticket for the returning engine on the broken platform.'
  if(q===2&&f.sent)text+=f.returnTrain?' The headboard reads MERIDIAN. Someone has put a small step under the first carriage door.':
    !built(f,0,2)?' One tooth missing from the reversing gear. A lump of ore would do it.':
    built(f,0,1)?' Elsel stands at the barrier with a very small passenger.':' The returning engine is ready. Elsel is still trying to get a patient fit to travel at the infirmary.'
  if(q===3&&!f.boy)text+=' From under the bridge comes the sound of an occasional sob being stifled.'
  if(q===0&&f.sent&&!f.read&&!f.boy)text+=f.wall.includes(1)?' The wheel from the cabinet is going round under the desk.':'Vea has sent the list of missing persons away on the mail cart. Its wheels left two deep ruts in the floor.'
  return text
}

export function post(c,q,a) {
  const f=c.f,n=total(f)
  if(!f.sent) {
    if(q===0&&n<4) {
      const i=f.cargo
      if(i===2&&(has(c,'hsCollar')||has(c,'trTicket')))a('escort','Escort the sleepers through the park','The carriage passes without taking up berths.',()=>{
        f.guard=true;f.post[2]=3;f.cargo=f.post.indexOf(-1)
        c.log(has(c,'hsCollar')?'The first sleeper stirs when you hold the strip of linen to her nose. A grey dog with three white feet is waiting for her on the far side of the gate.':'The guard is willing to take your double ticket as evidence of passage. “Always up and down the line, those two. Never see them together.”')
      },0,'Route the arrival')
      for(let k=0;k<4;k++) {
        const need=loads[i][2][k]
        if(!need)continue
        a('route'+k,'To '+names[k]+' · '+need+' berth'+(need>1?'s':''),title(0,k)+' has '+spaces(f,k)+' free. Change your mind before dispatch.',()=>{
          f.post[i]=k
          f.cargo=f.post.indexOf(-1)
          c.log('Vea rules a thin line from “'+loads[i][0]+'” to “'+names[k]+'”. Down on the track, a set of points swings over.')
        },0,'Route the arrival',spaces(f,k)<need?'Too little room':'')
      }
      for(let j=0;j<4;j++)if(f.post[j]<0&&i!==j)a('next'+j,'Consider '+loads[j][0].toLowerCase(),loads[j][1],()=>{
        f.cargo=j; c.log(loads[j][3])
      },0,'Waiting')
    }
    if(q===0) {
      for(let j=0;j<4;j++)if(f.post[j]>=0)a('recall'+j,'Recall '+loads[j][0].toLowerCase(),'From '+names[f.post[j]]+'.',()=>{
        f.post[j]=-1;f.cargo=j
        if(j===2)f.guard=false
        c.log('The line fades. Your ears pop as a whole carriage reverses out of the minute.')
      },0,'Change the order')
      if(n===4)a('send','Release the four trains','Make the assignments permanent. Where you send the letters decides the fate of the old warrants.',()=>{
        f.sent=true
        c.log('The first whistle is for the living. The second for the dead. The next two are pitched for ears you do not have. '+loads.map(([name],j)=>name+' '+moves[f.post[j]]+'.').join(' '))
        if(f.post[3]===2) {
          c.log('The fire eats the king’s warrants. Two hundred soldiers step out of hiding, look each way and run, whooping, into the clean new snow.')
          c.mark('warrants','Fed the fire two hundred warrants')
          legacy(c,0,2)
        } else {
          c.log('In the park the head porter directs the letters to the old king’s grave. When he wakes he will have to dig his way out through twenty feet of frozen ink.')
          c.give('ink',3)
          legacy(c,0,3)
        }
        legacy(c,0,0)
        end(c,0,'minute','Dispatched four trains inside a minute')
      },1,'Dispatch')
      if(!f.read)a('ledger','Read the list of missing persons',f.boy?'Tell Vea who came out from under the bridge.':'Look for the boy in the park.',()=>{
        f.read=true
        c.log(f.boy?'TAN. Vea writes FOUND beside the name, presses hard and peels the page away. On every sheet below it, in faint relief, FOUND.':'The last name entered is TAN. “The porter’s boy,” says Vea. “Took his bucket out to put the fire out all by himself. His mother has gone the length of the line with a lantern.”')
      })
    }
    if(!(f.extra&bit(q))) {
      const old=built(f,1,q)||built(f,2,q)||built(f,3,q)||built(f,4,q)
      const titles=['Break open the strongroom','Move the iron beds','Free a wheelset','Thaw the duck pond']
      const hints=['The old foundations have a vault here.','Borrow dollies from the old city.','A sunken rail comes to light.','There is heat under the ice.']
      a('expand'+q,titles[q],'+1 berth in the '+names[q]+'. '+(old?hints[q]:'Bring supplies or build on an older foundation.'),()=>{
        f.extra|=bit(q); c.log(['The glass wall drops into the ground, opening on a room full of dead letters.','A neat row of empty beds rolls out into the snow.','One last wheel turns at your touch. The engine draws forward half its length.','The thin ice parts like a sheet of paper. The head porter has a small boat ready.'][q])
      },1,'Make room','',old?{}:[{iron:1},{wood:1},{oil:1},{salt:1}][q])
    }
  }
  // Dispatch takes the roll away. Its sound remains in the cart wheel.
  if(q===0&&f.sent&&!f.read&&!f.boy&&f.wall.includes(1))a('ledger','Listen to the last roll call','Recover a missing name from the wheel’s echo.',()=>{
    f.read=true
    c.log('Vea takes the little circle of air from you. She runs a pencil round the inside. With every turn of the rim a voice says “Here.”\n\nA silence, a quarter of the way round. Vea stops the pencil. “Tan?” From under the bridge in Winter park, very faintly, comes the beat of a stick on a bucket.')
  },1,'The missing boy')
  if(q===3&&!f.boy) {
    if(!f.track)a('track','Track the footprints','Learn who is hiding here.',()=>{
      f.track=true
      c.log('A small boot print beneath the bridge and a second one in the middle of your palm. The hand of a child, projecting through a little window in the sky. You can hear the sound of digging.')
    })
    const named=f.read||complete(f,0)
    if(named||f.track||has(c,'knBell'))a('boy',named?'Call Tan by name':has(c,'knBell')?'Ring the supper bell':'Reach through the window',named?'Stop the bucket falling through.':has(c,'knBell')?'Every child knows this call.':'Pull him free with a rope.',()=>{
      f.boy=true
      c.log('A small body lands on you, completely winding you. Tan has both hands clenched so tight around the handle of his bucket that when at last you prise them loose you can see the family name embossed on each palm. A lantern is coming quickly along the bank.')
      legacy(c,0,3); c.mark('boy','Saved the boy who hired you')
    },1,'Under the bridge','',named||has(c,'knBell')?{}:{rope:1})
  }
  if(q===1&&!built(f,0,1)) {
    const easy=f.sent&&f.post[1]===1
    a('eyes','Repair the glass eyes','Let Elsel find the road home for her patients. '+(easy?'The little ambassadors left their boots.':'Use a gem or bring the ambassadors here.'),()=>{
      c.log('Elsel grinds two new lenses for a doll dressed in a travelling suit. When the doll opens her eyes a long straight avenue lined with ash trees appears in the air. Beyond the trees an old woman is rising from her chair.')
      legacy(c,0,1); c.heal(8)
    },2,'The patients','',easy||has(c,'sailLens')?{}:{gem:1})
  }
  if(q===2&&f.sent&&!built(f,0,2))a('wheels','Restart the returning engine','The wheels run faster backwards.',()=>{
    c.log('The engine leaps backwards out of its bed. Deep in the fire you see the slow stirring of a very large foot.')
    legacy(c,0,2)
  },2,'Repair','',{ore:1})
  if(q===2&&f.sent&&built(f,0,1)&&built(f,0,2)){
    if(!f.returnTrain)a('firstTrain','See the doll home','Ride to the Meridian. Open a permanent return service to this platform.',()=>{
      f.returnTrain=true
      c.mark('passage','Opened the returning line for Elsel’s patients')
      c.log('Elsel hands you the doll through the window. “You have to tell her when it’s her stop.”\n\nThe stations go by too fast to read. Then you feel a stir inside your fist. Ash trees. You pull the cord. On the platform an old woman has got out of her chair.\n\n“You were only going in for your eyes,” she says. “I’ve been so long without you.” The doll sets one foot on the step and reaches up for your hand.')
      c.move('clock')
      c.log('The guard calls the Meridian. They’ll keep the line open for the hospital.')
    },1,'The returning engine')
    else a('ride','Take the returning train to the Meridian','The hospital service runs both ways.',()=>{c.move('clock');c.log('A carriage full of freshly mended passengers. One has a new painted smile.')},1,'The returning engine')
  }
}
